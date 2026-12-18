"""Outils communs aux tests Python : niveaux, exécution d'un programme, graines."""

import json
import pathlib
import sys

RACINE = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / "py"))

from minecode import runner  # noqa: E402
from minecode.engine import FONCTIONS  # noqa: E402

NIVEAUX = sorted(RACINE.glob("levels/level*.json"), key=lambda p: int(p.stem[len("level"):]))
GRAINES = range(1, 41)


def niveau(n):
    """Données du niveau n, comme elles sont lues dans levels/."""
    return json.loads((RACINE / "levels" / f"level{n}.json").read_text(encoding="utf-8"))


def lancer(n, code, seed=1, complet=False):
    """Exécute `code` sur le niveau n. complet=True : toutes les fonctions sont disponibles
    (utile pour tester un message du moteur sans dépendre de la progression)."""
    donnees = niveau(n)
    if complet:
        donnees["fonctions_disponibles"] = list(FONCTIONS)
    return json.loads(runner.run(code, json.dumps(donnees), seed))


def jouer(code, niveau_json, seed=1):
    """Exécute `code` sur un niveau déjà en texte JSON (ou en dictionnaire)."""
    texte = niveau_json if isinstance(niveau_json, str) else json.dumps(niveau_json)
    return json.loads(runner.run(code, texte, seed))
