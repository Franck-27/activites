"""
Point d'entrée appelé par le Web Worker (et par les tests).

- prepare(niveau_json, seed) -> grille résolue (sans révéler n ni le sens du panneau).
- run(code, niveau_json, seed) -> journal des actions, résultat, erreur éventuelle.

Les deux fonctions renvoient une chaîne JSON : c'est la forme la plus simple à
échanger avec JavaScript.
"""

import contextlib
import io
import json

from .engine import LutinError, Victoire, World
from .errors import ligne_du_programme, traduire
from .levels import objets, pancartes, resoudre

# Fonction Python ordinaire, toujours disponible (pas une notion de niveau).
_BUILTINS_AUTORISES = {"print"}


def _nb_lignes_utiles(code):
    """Compte les lignes non vides et non commentées (règle des lignes max)."""
    return sum(1 for l in code.split("\n") if l.strip() and not l.strip().startswith("#"))


def _etoiles(niveau, code, gagne):
    if not gagne:
        return 0
    lignes = _nb_lignes_utiles(code)
    refs = [niveau["solution_exemple"]] + list(niveau.get("solutions_alternatives", []))
    compacte = min(_nb_lignes_utiles(s) for s in refs)
    # Marge par niveau (« marge_etoiles », 2 lignes par défaut) : au-delà, le code est réussi mais peu optimal.
    marge = niveau.get("marge_etoiles", 2)
    if lignes <= compacte:
        return 3
    if lignes <= compacte + marge:
        return 2
    return 1


def prepare(niveau_json, seed):
    niveau = json.loads(niveau_json)
    grille, valeurs = resoudre(niveau, int(seed))
    return json.dumps({
        "grille": grille,
        "titre": niveau.get("titre", ""),
        "pancartes": [[x, y, str(v)] for x, y, v in pancartes(niveau, valeurs)],
        "dangers": [[x, str(v)] for x, v in objets(niveau, valeurs)["danger"].items()],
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
    # Filtrage comme dans Pyrates : une fonction absente du niveau n'existe pas pour le programme.
    disponibles = set(niveau.get("fonctions_disponibles", [])) | _BUILTINS_AUTORISES
    espace = {nom: f for nom, f in monde.api().items() if nom in disponibles}
    sortie = io.StringIO()

    try:
        objet = compile(code, "<programme>", "exec")
    except (SyntaxError, IndentationError) as exc:
        resultat["erreur"] = traduire(exc, code)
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
