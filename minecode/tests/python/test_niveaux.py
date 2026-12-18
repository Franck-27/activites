"""
Vérifie les neuf niveaux : structure, solutions sur 40 graines, programmes fixes perdants.
Les tests de messages et de règles sont dans test_engine.py.
"""

import json
import unittest

from aide import GRAINES, NIVEAUX, RACINE, jouer, lancer, niveau


def charger(chemin):
    return json.loads(chemin.read_text(encoding="utf-8")), chemin.read_text(encoding="utf-8")


class TestNiveaux(unittest.TestCase):
    def test_onze_niveaux(self):
        self.assertEqual(len(NIVEAUX), 11)

    def test_structure(self):
        for chemin in NIVEAUX:
            with self.subTest(niveau=chemin.name):
                donnees, _ = charger(chemin)
                self.assertEqual(len(donnees["map"]), 10)
                self.assertTrue(all(len(ligne) == 16 for ligne in donnees["map"]))
                self.assertTrue(donnees["solution_exemple"].strip())
                self.assertEqual(len(donnees["indices"]), 3)

    def test_solutions_gagnent_sur_40_graines(self):
        for chemin in NIVEAUX:
            donnees, texte = charger(chemin)
            solutions = [donnees["solution_exemple"]] + donnees.get("solutions_alternatives", [])
            for code in solutions:
                for seed in GRAINES:
                    with self.subTest(niveau=donnees["id"], seed=seed, code=code):
                        res = jouer(code, texte, seed)
                        self.assertIsNone(res["erreur"], res["erreur"])
                        self.assertTrue(res["gagne"])

    def test_solution_respecte_la_limite_de_lignes(self):
        for chemin in NIVEAUX:
            donnees, texte = charger(chemin)
            with self.subTest(niveau=chemin.name):
                res = jouer(donnees["solution_exemple"], texte, 1)
                self.assertNotIn("dépassé la limite", str(res.get("erreur") or ""))

    def test_programme_fixe_perd_sur_les_niveaux_aleatoires(self):
        """Un programme qui ne lit rien ni ne mesure rien doit perdre sur au moins une partie."""
        fixe = "avancer()\nouvrir()"
        for chemin in NIVEAUX:
            donnees, texte = charger(chemin)
            if not donnees.get("aleatoire"):
                continue
            with self.subTest(niveau=chemin.name):
                gagnes = sum(jouer(fixe, texte, s)["gagne"] for s in range(30))
                self.assertLess(gagnes, 30)

    def test_n_jamais_expose(self):
        """Anti-triche : la valeur tirée et le sens des pancartes ne sortent jamais de Python."""
        from minecode import runner
        donnees = niveau(4)
        for seed in GRAINES:
            prep = json.loads(runner.prepare(json.dumps(donnees), seed))
            self.assertLessEqual(set(prep), {"grille", "titre", "pancartes", "dangers"})
            res = jouer(donnees["solution_exemple"], donnees, seed)
            self.assertNotIn("n", prep)
            self.assertNotIn("sens", prep)
            self.assertGreaterEqual(len(res["lectures"]), 1)

    def test_etoiles(self):
        res = lancer(2, niveau(2)["solution_exemple"])
        self.assertEqual(res["etoiles"], 3)


if __name__ == "__main__":
    unittest.main()
