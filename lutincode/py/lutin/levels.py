"""
Résolution du hasard d'un niveau.

Un niveau contient une carte avec des marqueurs ('?', '#', '%', '!'...) et une
section "aleatoire" qui dit quoi faire de ces marqueurs selon la valeur tirée.
Le tirage utilise `random.Random(seed)` : la même seed donne toujours la même partie.

Trois formes de tirage :
- "pile"  : les marqueurs d'une colonne deviennent des paquets K, du bas vers le haut ;
- "ligne" : les k premiers marqueurs d'une rangée deviennent des guirlandes D,
            le suivant devient le coffre P (il apparaît juste après les guirlandes) ;
- "table" : chaque marqueur est remplacé selon la valeur tirée (ex. "haut" / "bas") ;
- "colonnes" : les marqueurs de la rangée du sol deviennent k guirlandes de deux cases.
"""

import random

from .engine import COLONNES, LIGNES


class NiveauInvalide(Exception):
    pass


def _tirer(rng, spec):
    if "choix" in spec:
        return rng.choice(spec["choix"])
    return rng.randint(spec["min"], spec["max"])


def _cases_du_symbole(grille, symbole):
    cases = []
    for y in range(LIGNES):
        for x in range(COLONNES):
            if grille[y][x] == symbole:
                cases.append((x, y))
    return cases


def _appliquer_pile(grille, symbole, n):
    cases = _cases_du_symbole(grille, symbole)
    colonnes = {}
    for x, y in cases:
        colonnes.setdefault(x, []).append(y)
    for x, ys in colonnes.items():
        ys.sort(reverse=True)  # du bas vers le haut
        for i, y in enumerate(ys):
            grille[y][x] = "K" if i < n else "."


def _appliquer_ligne(grille, symbole, k):
    cases = sorted(_cases_du_symbole(grille, symbole), key=lambda c: (c[1], c[0]))
    for i, (x, y) in enumerate(cases):
        if i < k:
            grille[y][x] = "D"
        elif i == k:
            grille[y][x] = "P"
        else:
            grille[y][x] = "."


def _appliquer_colonnes(grille, symbole, k):
    """Marqueurs posés sur la rangée du sol : les k premières colonnes deviennent
    des guirlandes D de deux cases de haut, la suivante reçoit le coffre P."""
    sol = LIGNES - 1
    marques = sorted(x for x, y in _cases_du_symbole(grille, symbole) if y == sol)
    for x, y in _cases_du_symbole(grille, symbole):
        grille[y][x] = "."
    for i, x in enumerate(marques):
        if i < k:
            grille[sol][x] = "D"
            grille[sol - 1][x] = "D"
        elif i == k:
            grille[sol][x] = "P"


def _appliquer_table(grille, valeur, table):
    """Remplace chaque symbole de la table selon la valeur tirée."""
    for symbole, remplacement in table[str(valeur)].items():
        for x, y in _cases_du_symbole(grille, symbole):
            grille[y][x] = remplacement


def resoudre(niveau, seed):
    """
    Renvoie (grille, valeurs) :
    - grille : 10 chaînes de 16 caractères, sans marqueur aléatoire ;
    - valeurs : {"n": ..., "sens": ..., "k": ...} selon les tirages du niveau.
    """
    lignes = niveau["map"]
    if len(lignes) != LIGNES or any(len(l) != COLONNES for l in lignes):
        raise NiveauInvalide(f"La carte du niveau {niveau.get('id')} doit faire {LIGNES} lignes de {COLONNES} caractères.")

    grille = [list(l) for l in lignes]
    rng = random.Random(seed)
    valeurs = {}

    for nom, spec in niveau.get("aleatoire", {}).items():
        valeur = _tirer(rng, spec)
        valeurs[nom] = valeur
        if "table" in spec:
            _appliquer_table(grille, valeur, spec["table"])
            continue
        symbole = spec["symbole"]
        if spec.get("forme") == "pile":
            _appliquer_pile(grille, symbole, valeur)
        elif spec.get("forme") == "ligne":
            _appliquer_ligne(grille, symbole, valeur)
        elif spec.get("forme") == "colonnes":
            _appliquer_colonnes(grille, symbole, valeur)
        else:
            raise NiveauInvalide(f"Forme de tirage inconnue pour {nom!r}")

    restants = {c for ligne in grille for c in ligne} - set(".SPGFMB|DKCT")
    if restants:
        raise NiveauInvalide(f"Marqueurs non résolus dans le niveau {niveau.get('id')} : {sorted(restants)}")

    return ["".join(l) for l in grille], valeurs


def cases_cachees(niveau):
    """Positions [x, y] des marqueurs aléatoires : elles sont voilées à l'écran.

    Comme dans Pyrates, une information tirée au hasard ne se voit pas : l'élève doit la
    lire avec une fonction (lire_carte, mesurer_hauteur...). Le moteur, lui, connaît la vraie grille.
    """
    symboles = set()
    colonnes = set()  # forme "colonnes" : chaque guirlande occupe aussi la case du dessus
    for spec in niveau.get("aleatoire", {}).values():
        if "table" in spec:
            for remplacements in spec["table"].values():
                symboles.update(remplacements.keys())
        else:
            symboles.add(spec["symbole"])
            if spec.get("forme") == "colonnes":
                colonnes.add(spec["symbole"])
    cases = set()
    for y, ligne in enumerate(niveau["map"]):
        for x, c in enumerate(ligne):
            if c in symboles:
                cases.add((x, y))
                if c in colonnes and y > 0:
                    cases.add((x, y - 1))
    return [[x, y] for x, y in sorted(cases, key=lambda p: (p[1], p[0]))]

