"""Vérifie les niveaux de la copie « mine » (niveaux 1 à 8) : cartes, solutions, programmes fixes."""
import json
import pathlib
import sys
import unittest

RACINE = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / "py"))

from lutin import runner  # noqa: E402

NIVEAUX = sorted(RACINE.glob("levels/level*.json"), key=lambda p: int(p.stem[5:]))


def charger(chemin):
    texte = chemin.read_text(encoding="utf-8")
    return json.loads(texte), texte


class TestNiveauxMine(unittest.TestCase):
    def test_nombre_de_niveaux(self):
        self.assertEqual(len(NIVEAUX), 9)

    def test_cartes_de_la_bonne_taille(self):
        for chemin in NIVEAUX:
            niveau, _ = charger(chemin)
            with self.subTest(niveau=chemin.name):
                self.assertEqual(len(niveau["map"]), 10)
                self.assertTrue(all(len(l) == 16 for l in niveau["map"]))

    def test_solutions_gagnent_sur_30_tirages(self):
        for chemin in NIVEAUX:
            niveau, texte = charger(chemin)
            gagnes = sum(
                json.loads(runner.run(niveau["solution_exemple"], texte, s)).get("gagne", False)
                for s in range(30)
            )
            with self.subTest(niveau=chemin.name):
                self.assertEqual(gagnes, 30, f"{chemin.name} : {gagnes}/30")

    def test_limite_de_lignes_respectee_par_la_solution(self):
        for chemin in NIVEAUX:
            niveau, texte = charger(chemin)
            resultat = json.loads(runner.run(niveau["solution_exemple"], texte, 0))
            with self.subTest(niveau=chemin.name):
                self.assertNotIn("dépassé la limite", str(resultat.get("message", "")))

    def test_programme_fixe_echoue_sur_les_niveaux_aleatoires(self):
        """Un programme qui n'écoute rien ni ne mesure rien doit perdre sur une partie au moins."""
        fixe = "avancer()\nouvrir()"
        for chemin in NIVEAUX:
            niveau, texte = charger(chemin)
            if not niveau.get("aleatoire"):
                continue
            with self.subTest(niveau=chemin.name):
                gagnes = sum(json.loads(runner.run(fixe, texte, s)).get("gagne", False) for s in range(30))
                self.assertLess(gagnes, 30)


if __name__ == "__main__":
    unittest.main()
