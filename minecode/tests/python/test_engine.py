"""Tests des règles du moteur et des messages d'erreur (CPython)."""

import json
import pathlib
import sys
import unittest

from aide import RACINE, lancer, niveau, runner  # noqa: E402


class TestMauvaisesSolutions(unittest.TestCase):
    """Une mauvaise réponse doit échouer : sinon le niveau ne demande pas de réfléchir."""

    def test_niveau4_mauvaise_hauteur(self):
        # Sauter de n cases sans le +1 : le héros heurte la pile.
        code = "n = lire_pancarte()\nsauter(n)\navancer()\navancer()\navancer()\nouvrir()"
        for seed in range(1, 15):
            res = lancer(4, code, seed)
            self.assertFalse(res["gagne"], f"seed {seed}")

    def test_niveau6_saut_fixe_ne_suffit_pas(self):
        # Un mur haut (4 cases) n'est pas franchi par sauter(2) : il faut mesurer le mur.
        code = "for _ in range(3):\n    avancer()\n    sauter(2)\n    avancer()\n    avancer()\nouvrir()"
        gagnes = [s for s in range(1, 30) if lancer(6, code, s)["gagnes"]] if False else [s for s in range(1, 30) if lancer(6, code, s)["gagne"]]
        self.assertLess(len(gagnes), 10, "une hauteur fixe ne doit pas réussir sur la plupart des tas")

    def test_niveau8_sans_compteur_echoue(self):
        code = "sauter(1)\navancer()\navancer()\navancer()\navancer()\nouvrir()"
        self.assertFalse(lancer(8, code)["gagne"])

    def test_couper_sans_buisson_echoue(self):
        code = "avancer()\ncouper()\navancer()\nouvrir()"
        self.assertFalse(lancer(1, complet=True, code=code)["gagne"])

    def test_niveau7_elif_sans_mesure_echoue(self):
        # Sans mesurer_hauteur, avancer partout heurte le premier bloc.
        self.assertFalse(lancer(7, "for _ in range(9):\n    avancer()\nouvrir()")["gagne"])

    def test_mesurer_hauteur_compte_les_blocs(self):
        # Niveau 6 : les hauteurs sont tirées au hasard. mesurer_hauteur() doit compter
        # les blocs réels empilés devant le héros (case x+1, depuis la rangée du sol).
        from minecode.engine import SOLIDES
        from minecode.levels import resoudre
        niv = json.loads((RACINE / "levels" / "level7.json").read_text(encoding="utf-8"))
        for seed in (1, 2, 3):
            grille, _ = resoudre(niv, seed)
            attendu, y = 0, 9
            while y >= 0 and grille[y][2 + 1] in SOLIDES:
                attendu += 1
                y -= 1
            res = lancer(7, "avancer()\ncoup()\navancer()\nh = mesurer_hauteur()\nprint(h)", seed)
            self.assertEqual(res["impressions"], [str(attendu)], f"graine {seed}")

    def test_sans_ouvrir(self):
        res = lancer(2, "reculer()")
        self.assertFalse(res["gagne"])
        self.assertIn("reculer", res["erreur"]["message"])


class TestRegleDeChute(unittest.TestCase):
    """Un saut doit avoir la hauteur de l'obstacle devant : sinon le héros tombe dans un trou."""

    def test_saut_trop_bas_ou_trop_haut_fait_tomber(self):
        # Niveau 5 : la première planche de caisses fait 1 bloc. Un saut de 3 tombe.
        res = lancer(5, "avancer()\nsauter(3)\navancer()\navancer()\nouvrir()")
        self.assertFalse(res["gagne"])

    def test_saut_a_la_bonne_hauteur_passe(self):
        res = lancer(5, "avancer()\nsauter(1)\navancer()\navancer()\nh = 2\nsauter(h)")
        self.assertNotIn("trou", (res.get("erreur") or {}).get("message", ""))

    def test_saut_sans_obstacle_devant_est_libre(self):
        res = lancer(1, "sauter(3)\nfor _ in range(12):\n    avancer()\nouvrir()")
        self.assertNotIn("trou", (res.get("erreur") or {}).get("message", ""))


class TestEtoiles(unittest.TestCase):
    """Le nombre d'étoiles compare le code à la solution de référence (marge par niveau)."""

    def test_code_optimal_trois_etoiles(self):
        self.assertEqual(lancer(2, niveau(2)["solution_exemple"])["etoiles"], 3)

    def test_marge_de_deux_lignes_deux_etoiles(self):
        code = "x = 1\ny = 2\n" + niveau(2)["solution_exemple"]
        self.assertEqual(lancer(2, code)["etoiles"], 2)

    def test_au_dela_de_la_marge_une_etoile(self):
        code = "x = 1\ny = 2\nz = 3\n" + niveau(2)["solution_exemple"]
        self.assertEqual(lancer(2, code)["etoiles"], 1)

    def test_marge_reglable_par_niveau(self):
        donnees = niveau(2)
        donnees["marge_etoiles"] = 0
        from aide import jouer
        code = "x = 1\n" + donnees["solution_exemple"]
        self.assertEqual(jouer(code, donnees)["etoiles"], 1)


class TestVide(unittest.TestCase):
    """Une case V sur la ligne de marche est un vide : on y tombe, on ne le traverse qu'avec un pont."""

    def _niveau(self, rangees):
        return {"id": 99, "titre": "test", "map": rangees, "fonctions_disponibles": ["avancer", "sauter", "ouvrir"], "max_lignes": 10, "solution_exemple": "avancer()"}

    def _lancer(self, rangees, code):
        return json.loads(runner.run(code, json.dumps(self._niveau(rangees)), 1))

    def _carte(self, pont):
        rangees = ["." * 16 for _ in range(10)]
        def poser(r, c, s):
            rangees[r] = rangees[r][:c] + s + rangees[r][c + 1:]
        poser(9, 1, "S")
        poser(9, 14, "P")
        poser(9, 5, "V")
        poser(9, 6, "V")
        if pont:
            poser(7, 5, "N")
            poser(7, 6, "N")
        return rangees

    def test_marche_dans_le_vide_fait_perdre(self):
        code = "for _ in range(4):\n    avancer()\nfor _ in range(9):\n    avancer()\nouvrir()"
        res = self._lancer(self._carte(pont=False), code)
        self.assertFalse(res["gagne"])
        self.assertIn("vide", res["erreur"]["message"])

    def test_pont_de_blocs_permet_de_traverser(self):
        code = "for _ in range(3):\n    avancer()\nsauter(3)\nfor _ in range(9):\n    avancer()\nouvrir()"
        self.assertTrue(self._lancer(self._carte(pont=True), code)["gagne"])


class TestMessagesFrancais(unittest.TestCase):
    def test_fonction_inconnue(self):
        res = lancer(2, "voler()\nouvrir()")
        self.assertIn("La fonction `voler()` n'existe pas", res["erreur"]["message"])
        self.assertEqual(res["erreur"]["ligne"], 1)

    def test_variable_inconnue(self):
        res = lancer(4, "sauter(n)\nouvrir()")
        self.assertIn("La variable `n` n'a pas encore été définie", res["erreur"]["message"])

    def test_deux_points_manquant(self):
        res = lancer(2, "for _ in range(3)\n    sauter()\nouvrir()")
        self.assertIn("deux-points", res["erreur"]["message"])
        self.assertEqual(res["erreur"]["ligne"], 1)

    def test_indentation(self):
        res = lancer(2, "for _ in range(3):\nsauter()\nouvrir()")
        self.assertIn("indentées", res["erreur"]["message"])

    def test_limite_de_lignes(self):
        code = "\n".join(["avancer()"] * 10 + ["ouvrir()"])
        res = lancer(1, code)
        self.assertIn("limite de lignes", res["erreur"]["message"])
        self.assertEqual(res["evenements"], [], "le programme ne doit pas s'exécuter")

    def test_boucle_infinie_interrompue(self):
        res = lancer(7, complet=True, code="while True:\n    attendre()\nouvrir()")
        self.assertIn("trop d'actions", res["erreur"]["message"])

    def test_saut_hauteur_invalide(self):
        res = lancer(2, "sauter(0)\nouvrir()")
        self.assertIn("entier au moins égal à 1", res["erreur"]["message"])

    def test_lire_pancarte_absente(self):
        res = lancer(2, complet=True, code="n = lire_pancarte()\nouvrir()")
        self.assertIn("pas de pancarte", res["erreur"]["message"])


class TestRegles(unittest.TestCase):
    def test_gravite_apres_avancer(self):
        # Niveau 2 : après sauter(3) puis avancer, le héros retombe sur le sol.
        res = lancer(3, "sauter(3)\navancer()\navancer()\navancer()\nouvrir()")
        dernier = [e for e in res["evenements"] if e["type"] == "avancer"][-1]
        self.assertEqual(dernier["y"], 9)

    def test_print_redirige_vers_console(self):
        res = lancer(1, "print('bonjour')\nfor _ in range(13):\n    avancer()\nouvrir()")
        self.assertIn("bonjour", res["impressions"])

    def test_couper_sans_buisson(self):
        res = lancer(1, complet=True, code="couper()\nouvrir()")
        self.assertIn("aucun buisson", res["erreur"]["message"])


if __name__ == "__main__":
    unittest.main()
