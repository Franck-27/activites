"""
Point d'entrée appelé par le Web Worker (et par les tests).

- prepare(niveau_json, seed) -> grille résolue (sans révéler n ni le sens du panneau).
- run(code, niveau_json, seed) -> journal des actions, résultat, erreur éventuelle.

Les deux fonctions renvoient une chaîne JSON : c'est la forme la plus simple à
échanger avec JavaScript.
"""

import ast
import contextlib
import io
import json

from .engine import FONCTIONS, LutinError, Victoire, World
from .errors import ligne_du_programme, traduire
from .levels import objets, pancartes, resoudre

# Fonctions Python ordinaires : elles ne sont pas des notions de niveau.
_BUILTINS_AUTORISES = {"print"}


def _nb_lignes_utiles(code):
    """Compte les lignes non vides et non commentées (règle des lignes max)."""
    return sum(1 for l in code.split("\n") if l.strip() and not l.strip().startswith("#"))


def fonction_non_disponible(arbre, disponibles):
    """
    Renvoie (nom, ligne) du premier appel à une fonction du jeu qui n'est pas
    disponible dans ce niveau, sinon None. Les fonctions que l'élève définit
    lui-même (def) ne sont jamais refusées.
    """
    definies = {n.name for n in ast.walk(arbre) if isinstance(n, ast.FunctionDef)}
    interdites = set(FONCTIONS) - set(disponibles) - _BUILTINS_AUTORISES - definies
    for noeud in ast.walk(arbre):
        if isinstance(noeud, ast.Call) and isinstance(noeud.func, ast.Name):
            if noeud.func.id in interdites:
                return noeud.func.id, noeud.lineno
    return None


def _etoiles(niveau, code, gagne):
    if not gagne:
        return 0
    lignes = _nb_lignes_utiles(code)
    refs = [niveau["solution_exemple"]] + list(niveau.get("solutions_alternatives", []))
    compacte = min(_nb_lignes_utiles(s) for s in refs)
    if lignes <= compacte:
        return 3
    if lignes <= compacte + 2:
        return 2
    return 1


def prepare(niveau_json, seed):
    niveau = json.loads(niveau_json)
    grille, valeurs = resoudre(niveau, int(seed))
    return json.dumps({
        "grille": grille,
        "titre": niveau.get("titre", ""),
        "pancartes": [[x, y, str(v)] for x, y, v in pancartes(niveau, valeurs)],
    })


def run(code, niveau_json, seed):
    niveau = json.loads(niveau_json)
    grille, valeurs = resoudre(niveau, int(seed))
    max_lignes = niveau.get("max_lignes")

    resultat = {
        "grille_depart": grille,
        "gagne": False,
        "etoiles": 0,
        "evenements": [],
        "impressions": [],
        "lectures": [],
        "erreur": None,
        "lignes": _nb_lignes_utiles(code),
    }

    if max_lignes is not None and resultat["lignes"] > max_lignes:
        resultat["erreur"] = {
            "message": (
                "Tu as dépassé la limite de lignes autorisée pour ce niveau "
                f"({max_lignes} lignes maximum). Essaie d'utiliser une boucle !"
            ),
            "ligne": None,
        }
        return json.dumps(resultat)

    monde = World(
        grille,
        valeurs,
        pancartes={(x, y): v for x, y, v in pancartes(niveau, valeurs)},
        objets=objets(niveau, valeurs),
    )
    espace = dict(monde.api())
    sortie = io.StringIO()

    try:
        objet = compile(code, "<programme>", "exec")
        arbre = ast.parse(code, "<programme>")
    except (SyntaxError, IndentationError) as exc:
        resultat["erreur"] = traduire(exc, code)
        return json.dumps(resultat)

    # Une fonction vue plus tard dans la progression n'est pas utilisable ici.
    interdite = fonction_non_disponible(arbre, niveau.get("fonctions_disponibles", []))
    if interdite is not None:
        nom, ligne = interdite
        resultat["erreur"] = {
            "message": f"La fonction {nom}() n'est pas encore disponible dans ce niveau. Utilise seulement les fonctions de l'aide.",
            "ligne": ligne,
        }
        return json.dumps(resultat)

    try:
        with contextlib.redirect_stdout(sortie):
            exec(objet, espace)
    except Victoire:
        pass
    except LutinError as exc:
        resultat["erreur"] = {"message": exc.message, "ligne": ligne_du_programme(exc)}
    except Exception as exc:  # noqa: BLE001 - on traduit toute erreur de l'élève
        resultat["erreur"] = traduire(exc, code)

    texte_sortie = sortie.getvalue()
    if texte_sortie:
        monde.impressions.extend(l for l in texte_sortie.split("\n") if l)

    resultat["gagne"] = monde.gagne and resultat["erreur"] is None
    resultat["etoiles"] = _etoiles(niveau, code, resultat["gagne"])
    resultat["evenements"] = monde.evenements
    resultat["impressions"] = monde.impressions
    resultat["lectures"] = [{"fonction": f, "valeur": v} for f, v in monde.lectures]

    if resultat["erreur"] is None and not monde.gagne:
        resultat["erreur"] = {
            "message": "Ton programme s'est terminé sans ouvrir le coffre. Continue jusqu'au coffre et appelle ouvrir() !",
            "ligne": None,
        }
    return json.dumps(resultat)
