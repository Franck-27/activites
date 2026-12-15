"""Tests des règles du moteur et des messages d'erreur (CPython)."""

import json
import pathlib
import sys
import unittest

RACINE = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / "py"))

from lutin import runner  # noqa: E402


def niveau(n):
    return json.loads((RACINE / "levels" / f"level{n}.json").read_text(encoding="utf-8"))


def lancer(n, code, seed=1):
    return json.loads(runner.run(code, json.dumps(niveau(n)), seed))


class TestMauvaisesSolutions(unittest.TestCase):
    """Une mauvaise réponse doit échouer : sinon le niveau ne demande pas de réfléchir."""

    def test_niveau3_mauvaise_hauteur(self):
        # Sauter de n cases sans le +1 : le lutin heurte la pile.
        code = "n = lire_pancarte()\nsauter(n)\navancer()\navancer()\navancer()\nouvrir()"
        for seed in range(1, 15):
            res = lancer(3, code, seed)
            self.assertFalse(res["gagne"], f"seed {seed}")
            self.assertIn("heurté", res["erreur"]["message"])

    def test_niveau4_saut_fixe_ne_suffit_pas(self):
        # Un mur haut (4 cases) n'est pas franchi par sauter(2) : il faut mesurer le mur.
        code = "for _ in range(4):\n    avancer()\nsauter(2)\navancer()\navancer()\navancer()\nouvrir()"
        gagnes = [s for s in range(1, 30) if lancer(4, code, s)["gagne"]]
        self.assertTrue(0 < len(gagnes) < 29, "sauter(2) fixe ne doit pas toujours réussir")

    def test_niveau5_sans_compteur_echoue(self):
        code = "sauter(1)\navancer()\navancer()\navancer()\navancer()\nouvrir()"
        self.assertFalse(lancer(5, code)["gagne"])

    def test_niveau7_une_seule_guirlande_ne_suffit_pas(self):
        # Le niveau 7 a trois guirlandes : en détruire une seule fait échouer le programme.
        code = "avancer()\ndetruire()\navancer()\nouvrir()"
        self.assertFalse(lancer(7, code)["gagne"])

    def test_niveau6_elif_sans_mesure_echoue(self):
        # Sans mesurer_hauteur, avancer partout heurte le premier bloc.
        self.assertFalse(lancer(6, "for _ in range(9):\n    avancer()\nouvrir()")["gagne"])

    def test_mesurer_hauteur_compte_les_blocs(self):
        # Niveau 6 : les hauteurs sont tirées au hasard. mesurer_hauteur() doit compter
        # les blocs réels empilés devant le lutin (case x+1, depuis la rangée du sol).
        from lutin.engine import SOLIDES
        from lutin.levels import resoudre
        niv = json.loads((RACINE / "levels" / "level6.json").read_text(encoding="utf-8"))
        for seed in (1, 2, 3):
            grille, _ = resoudre(niv, seed)
            attendu, y = 0, 9
            while y >= 0 and grille[y][1 + 1] in SOLIDES:
                attendu += 1
                y -= 1
            res = lancer(6, "h = mesurer_hauteur()\nprint(h)", seed)
            self.assertEqual(res["impressions"], [str(attendu)], f"graine {seed}")

    def test_sans_ouvrir(self):
        res = lancer(1, "reculer()")
        self.assertFalse(res["gagne"])
        self.assertIn("ouvrir()", res["erreur"]["message"])


class TestMessagesFrancais(unittest.TestCase):
    def test_fonction_inconnue(self):
        res = lancer(1, "voler()\nouvrir()")
        self.assertIn("La fonction `voler()` n'existe pas", res["erreur"]["message"])
        self.assertEqual(res["erreur"]["ligne"], 1)

    def test_variable_inconnue(self):
        res = lancer(3, "sauter(n)\nouvrir()")
        self.assertIn("La variable `n` n'a pas encore été définie", res["erreur"]["message"])

    def test_deux_points_manquant(self):
        res = lancer(1, "for _ in range(3)\n    sauter()\nouvrir()")
        self.assertIn("deux-points", res["erreur"]["message"])
        self.assertEqual(res["erreur"]["ligne"], 1)

    def test_indentation(self):
        res = lancer(1, "for _ in range(3):\nsauter()\nouvrir()")
        self.assertIn("indentées", res["erreur"]["message"])

    def test_limite_de_lignes(self):
        code = "\n".join(["avancer()"] * 6 + ["ouvrir()"])
        res = lancer(1, code)
        self.assertIn("limite de lignes", res["erreur"]["message"])
        self.assertEqual(res["evenements"], [], "le programme ne doit pas s'exécuter")

    def test_boucle_infinie_interrompue(self):
        res = lancer(8, "while True:\n    attendre()\nouvrir()")
        self.assertIn("trop d'actions", res["erreur"]["message"])

    def test_saut_hauteur_invalide(self):
        res = lancer(1, "sauter(0)\nouvrir()")
        self.assertIn("entier au moins égal à 1", res["erreur"]["message"])

    def test_lire_pancarte_absente(self):
        res = lancer(1, "n = lire_pancarte()\nouvrir()")
        self.assertIn("pas de pancarte", res["erreur"]["message"])


class TestRegles(unittest.TestCase):
    def test_gravite_apres_avancer(self):
        # Niveau 2 : après sauter(3) puis avancer, le lutin retombe sur le sol.
        res = lancer(2, "sauter(3)\navancer()\navancer()\navancer()\nouvrir()")
        dernier = [e for e in res["evenements"] if e["type"] == "avancer"][-1]
        self.assertEqual(dernier["y"], 9)

    def test_print_redirige_vers_console(self):
        res = lancer(8, "print('bonjour')\navancer()\nwhile devant_est_guirlande():\n    detruire()\n    avancer()\nouvrir()")
        self.assertIn("bonjour", res["impressions"])

    def test_detruire_sans_guirlande(self):
        res = lancer(1, "detruire()\nouvrir()")
        self.assertIn("aucune guirlande", res["erreur"]["message"])

    def test_detruire_coupe_toute_la_colonne(self):
        # Une guirlande fait deux cases : detruire() enlève aussi la case du dessus,
        # pour qu'il ne reste pas de guirlande flottante au-dessus du chemin.
        from lutin.engine import World
        from lutin.levels import resoudre
        niveau = json.loads((RACINE / "levels" / "level7.json").read_text(encoding="utf-8"))
        grille, valeurs = resoudre(niveau, 1)
        monde = World(grille, valeurs)
        monde.x, monde.y = 1, 9
        monde.detruire()
        self.assertEqual(monde.grille[9][2], ".")
        self.assertEqual(monde.grille[8][2], ".")


if __name__ == "__main__":
    unittest.main()
