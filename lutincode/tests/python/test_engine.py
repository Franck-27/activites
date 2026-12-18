"""Tests des règles du moteur et des messages d'erreur (CPython)."""

import json
import pathlib
import sys
import unittest

RACINE = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / "py"))

from lutin import runner  # noqa: E402
from lutin.engine import FONCTIONS  # noqa: E402


def niveau(n):
    return json.loads((RACINE / "levels" / f"level{n}.json").read_text(encoding="utf-8"))


def lancer(n, code, seed=1):
    return json.loads(runner.run(code, json.dumps(niveau(n)), seed))


def lancer_complet(n, code, seed=1):
    """Messages du moteur : toutes les fonctions sont disponibles.
    La règle de progression (fonction absente du niveau) est testée dans TestProgression."""
    data = niveau(n)
    data["fonctions_disponibles"] = list(FONCTIONS)
    return json.loads(runner.run(code, json.dumps(data), seed))


class TestMauvaisesSolutions(unittest.TestCase):
    """Une mauvaise réponse doit échouer : sinon le niveau ne demande pas de réfléchir."""

    def test_niveau4_mauvaise_hauteur(self):
        # Sauter de n cases sans le +1 : le lutin heurte la pile.
        code = "n = lire_pancarte()\nsauter(n)\navancer()\navancer()\navancer()\nouvrir()"
        for seed in range(1, 15):
            res = lancer(4, code, seed)
            self.assertFalse(res["gagne"], f"seed {seed}")
            self.assertIn("heurté", res["erreur"]["message"])

    def test_niveau6_saut_fixe_ne_suffit_pas(self):
        # Un mur haut (4 cases) n'est pas franchi par sauter(2) : il faut mesurer le mur.
        code = "for _ in range(4):\n    avancer()\nsauter(2)\navancer()\navancer()\navancer()\nouvrir()"
        gagnes = [s for s in range(1, 30) if lancer(6, code, s)["gagne"]]
        self.assertTrue(0 < len(gagnes) < 29, "sauter(2) fixe ne doit pas toujours réussir")

    def test_niveau8_sans_compteur_echoue(self):
        code = "sauter(1)\navancer()\navancer()\navancer()\navancer()\nouvrir()"
        self.assertFalse(lancer(8, code)["gagne"])

    def test_niveau10_une_seule_buisson_ne_suffit_pas(self):
        # Le niveau 10 a trois buissons : en couper une seule fait échouer le programme.
        code = "avancer()\ncouper()\navancer()\nouvrir()"
        self.assertFalse(lancer(10, code)["gagne"])

    def test_niveau7_elif_sans_mesure_echoue(self):
        # Sans mesurer_hauteur, avancer partout heurte le premier bloc.
        self.assertFalse(lancer(7, "for _ in range(9):\n    avancer()\nouvrir()")["gagne"])

    def test_mesurer_hauteur_compte_les_blocs(self):
        # Niveau 6 : les hauteurs sont tirées au hasard. mesurer_hauteur() doit compter
        # les blocs réels empilés devant le lutin (case x+1, depuis la rangée du sol).
        from lutin.engine import SOLIDES
        from lutin.levels import resoudre
        niv = json.loads((RACINE / "levels" / "level7.json").read_text(encoding="utf-8"))
        for seed in (1, 2, 3):
            grille, _ = resoudre(niv, seed)
            attendu, y = 0, 9
            while y >= 0 and grille[y][1 + 1] in SOLIDES:
                attendu += 1
                y -= 1
            res = lancer(7, "h = mesurer_hauteur()\nprint(h)", seed)
            self.assertEqual(res["impressions"], [str(attendu)], f"graine {seed}")

    def test_sans_ouvrir(self):
        res = lancer_complet(2, "reculer()")
        self.assertFalse(res["gagne"])
        self.assertIn("ouvrir()", res["erreur"]["message"])


class TestRegleDeChute(unittest.TestCase):
    """Un saut doit avoir la hauteur de l'obstacle devant : sinon le lutin tombe dans un trou."""

    def test_saut_trop_bas_ou_trop_haut_fait_tomber(self):
        # Niveau 5 : la première planche de caisses fait 1 bloc. Un saut de 3 tombe.
        res = lancer(5, "avancer()\nsauter(3)\navancer()\navancer()\nouvrir()")
        self.assertFalse(res["gagne"])
        self.assertIn("trou", res["erreur"]["message"])

    def test_saut_a_la_bonne_hauteur_passe(self):
        res = lancer(5, "avancer()\nsauter(1)\navancer()\navancer()\nh = 2\nsauter(h)")
        self.assertNotIn("trou", (res.get("erreur") or {}).get("message", ""))

    def test_saut_sans_obstacle_devant_est_libre(self):
        res = lancer(1, "sauter(3)\nfor _ in range(12):\n    avancer()\nouvrir()")
        self.assertNotIn("trou", (res.get("erreur") or {}).get("message", ""))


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
        code = "\n".join(["avancer()"] * 6 + ["ouvrir()"])
        res = lancer(2, code)
        self.assertIn("limite de lignes", res["erreur"]["message"])
        self.assertEqual(res["evenements"], [], "le programme ne doit pas s'exécuter")

    def test_boucle_infinie_interrompue(self):
        res = lancer_complet(11, "while True:\n    attendre()\nouvrir()")
        self.assertIn("trop d'actions", res["erreur"]["message"])

    def test_saut_hauteur_invalide(self):
        res = lancer(2, "sauter(0)\nouvrir()")
        self.assertIn("entier au moins égal à 1", res["erreur"]["message"])

    def test_lire_pancarte_absente(self):
        res = lancer_complet(2, "n = lire_pancarte()\nouvrir()")
        self.assertIn("pas de pancarte", res["erreur"]["message"])


class TestProgression(unittest.TestCase):
    """Une fonction vue plus tard dans la progression n'est pas utilisable avant son niveau."""

    def test_lire_pancarte_refusee_au_niveau_1(self):
        res = lancer(1, "lire_pancarte()\navancer()\nouvrir()")
        self.assertFalse(res["gagne"])
        self.assertIn("lire_pancarte()", res["erreur"]["message"])
        self.assertIn("n'existe pas ici", res["erreur"]["message"])
        self.assertEqual(res["erreur"]["ligne"], 1)
        self.assertEqual(res["evenements"], [], "le programme ne doit pas s'exécuter")

    def test_fonction_du_niveau_acceptee(self):
        # Niveau 4 : lire_pancarte fait partie des fonctions disponibles.
        res = lancer(4, "n = lire_pancarte()\nsauter(n)\navancer()\nouvrir()")
        self.assertNotIn("n'existe pas", (res["erreur"] or {}).get("message", ""))

    def test_print_toujours_permis(self):
        # Niveau 7 : la solution tient en 11 lignes, il reste la place pour un print().
        solution = niveau(7)["solution_exemple"]
        res = lancer(7, "print('bonjour')\n" + solution)
        self.assertIsNone(res["erreur"])
        self.assertTrue(res["gagne"])

    def test_fonction_definie_par_l_eleve_non_refusee(self):
        # Le nom est refusé seulement s'il appartient à une fonction du jeu non disponible.
        res = lancer(1, "def lire_pancarte():\n    return 1\nlire_pancarte()")
        self.assertNotIn("n'existe pas", (res["erreur"] or {}).get("message", ""))

    def test_fonction_absente_dans_branche_jamais_executee_sans_effet(self):
        # Comme Pyrates : seule une fonction réellement appelée produit une erreur.
        res = lancer(7, "if False:\n    lire_pancarte()\navancer()\nouvrir()")
        self.assertNotIn("n'existe pas", (res["erreur"] or {}).get("message", ""))


class TestRegles(unittest.TestCase):
    def test_gravite_apres_avancer(self):
        # Niveau 2 : après sauter(3) puis avancer, le lutin retombe sur le sol.
        res = lancer(3, "sauter(3)\navancer()\navancer()\navancer()\nouvrir()")
        dernier = [e for e in res["evenements"] if e["type"] == "avancer"][-1]
        self.assertEqual(dernier["y"], 9)

    def test_print_redirige_vers_console(self):
        res = lancer(11, "print('bonjour')\navancer()\nwhile devant_est_buisson():\n    couper()\n    avancer()\nouvrir()")
        self.assertIn("bonjour", res["impressions"])

    def test_couper_sans_buisson(self):
        res = lancer_complet(2, "couper()\nouvrir()")
        self.assertIn("aucun buisson", res["erreur"]["message"])

    def test_couper_coupe_toute_la_colonne(self):
        # Un buisson fait deux cases : couper() enlève aussi la case du dessus,
        # pour qu'il ne reste pas de buisson flottant au-dessus du chemin.
        from lutin.engine import World
        from lutin.levels import resoudre
        niveau = json.loads((RACINE / "levels" / "level10.json").read_text(encoding="utf-8"))
        grille, valeurs = resoudre(niveau, 1)
        monde = World(grille, valeurs)
        monde.x, monde.y = 1, 9
        monde.couper()
        self.assertEqual(monde.grille[9][2], ".")
        self.assertEqual(monde.grille[8][2], ".")


if __name__ == "__main__":
    unittest.main()
