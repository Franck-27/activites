"""
Vérifie que chaque niveau est résoluble avec sa solution d'exemple,
sur plusieurs graines, en exécutant le VRAI code Python de l'élève.

Lancer depuis la racine du projet :  python3 -m unittest discover -s tests/python -v
"""

import json
import pathlib
import sys
import unittest

RACINE = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / "py"))

from lutin import runner  # noqa: E402

NIVEAUX = sorted((RACINE / "levels").glob("level*.json"))
GRAINES = range(1, 41)


def charger(chemin):
    return json.loads(chemin.read_text(encoding="utf-8"))


class TestNiveaux(unittest.TestCase):
    def test_huit_niveaux(self):
        self.assertEqual(len(NIVEAUX), 8)

    def test_structure_et_dimensions(self):
        for chemin in NIVEAUX:
            with self.subTest(niveau=chemin.name):
                niv = charger(chemin)
                self.assertEqual(len(niv["map"]), 10)
                self.assertTrue(all(len(l) == 16 for l in niv["map"]))
                self.assertTrue(niv["solution_exemple"].strip())
                self.assertEqual(len(niv["indices"]), 3)
                self.assertIn("solution_exemple", niv)

    def test_solutions_gagnent_sur_toutes_les_graines(self):
        for chemin in NIVEAUX:
            niv = charger(chemin)
            solutions = [niv["solution_exemple"]] + niv.get("solutions_alternatives", [])
            for code in solutions:
                for seed in GRAINES:
                    with self.subTest(niveau=niv["id"], seed=seed, code=code):
                        res = json.loads(runner.run(code, json.dumps(niv), seed))
                        self.assertIsNone(res["erreur"], res["erreur"])
                        self.assertTrue(res["gagne"])

    def test_n_jamais_expose(self):
        """Anti-triche : la valeur n et le sens du panneau ne sortent jamais de Python."""
        niv = charger(RACINE / "levels" / "level4.json")
        for seed in GRAINES:
            prep = json.loads(runner.prepare(json.dumps(niv), seed))
            self.assertLessEqual(set(prep.keys()), {"grille", "titre", "pancartes", "dangers"})
            res = json.loads(runner.run(niv["solution_exemple"], json.dumps(niv), seed))
            # La grille préparée ne contient que les tuiles, jamais la valeur tirée.
            self.assertNotIn("n", prep)
            self.assertNotIn("sens", prep)
            self.assertGreaterEqual(len(res["lectures"]), 1)  # la solution lit la hauteur de chaque pile

    def test_etoiles(self):
        niv = charger(RACINE / "levels" / "level2.json")
        res = json.loads(runner.run(niv["solution_exemple"], json.dumps(niv), 1))
        self.assertEqual(res["etoiles"], 3)


if __name__ == "__main__":
    unittest.main()
