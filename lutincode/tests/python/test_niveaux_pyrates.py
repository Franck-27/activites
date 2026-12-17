"""Les niveaux Pyrates (levels/pyrates/) : la solution gagne sur 30 tirages, et chaque carte est valide."""

import json
import sys
import unittest
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / "py"))

from lutin.engine import COLONNES, LIGNES  # noqa: E402
from lutin.runner import run  # noqa: E402


def charger(n):
    return json.loads((RACINE / "levels" / "pyrates" / f"level{n}.json").read_text(encoding="utf-8"))


class TestNiveauxPyrates(unittest.TestCase):
    def test_cartes_de_la_bonne_taille(self):
        for n in (1, 2, 4, 6, 7):
            carte = charger(n)["map"]
            self.assertEqual(len(carte), LIGNES, f"niveau {n}")
            self.assertTrue(all(len(l) == COLONNES for l in carte), f"niveau {n}")

    def test_solutions_gagnent_sur_30_tirages(self):
        for n in (1, 2, 4, 6, 7):
            niveau = charger(n)
            for seed in range(1, 31):
                resultat = json.loads(run(niveau["solution_exemple"], json.dumps(niveau), seed))
                self.assertTrue(resultat["gagne"], f"niveau {n}, seed {seed} : {resultat['erreur']}")


if __name__ == "__main__":
    unittest.main()
