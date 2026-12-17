"""Fonctions et sanctions reprises du guide Pyrates (moteur seul, sans niveau)."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "py"))

from lutin.engine import COLONNES, LIGNES, LutinError, Victoire, World  # noqa: E402


def monde(cases=None, depart=(0, 9), valeurs=None, pancartes=None, objets=None):
    """Grille vide avec le départ, puis les cases données : {(x, y): symbole}."""
    grille = [["."] * COLONNES for _ in range(LIGNES)]
    grille[depart[1]][depart[0]] = "S"
    for (x, y), symbole in (cases or {}).items():
        grille[y][x] = symbole
    return World(["".join(l) for l in grille], valeurs or {}, pancartes=pancartes, objets=objets)


class TestDeplacements(unittest.TestCase):
    def test_droite_et_gauche_deplacent_d_une_case(self):
        m = monde(depart=(5, 9))
        m.droite()
        self.assertEqual((m.x, m.y), (6, 9))
        m.gauche()
        m.gauche()
        self.assertEqual((m.x, m.y), (4, 9))

    def test_droite_heurte_un_obstacle(self):
        m = monde({(6, 9): "X"}, depart=(5, 9))
        with self.assertRaises(LutinError):
            m.droite()


class TestCoup(unittest.TestCase):
    def test_coup_detruit_un_pot(self):
        m = monde({(1, 9): "Q"})
        m.coup()
        self.assertEqual(m.grille[9][1], ".")

    def test_tonneau_resiste_selon_sa_solidite_puis_laisse_la_dynamite(self):
        m = monde({(1, 9): "K"}, objets={"solidite": {(1, 9): 2}})
        m.coup()
        self.assertEqual(m.grille[9][1], "K")
        m.coup()
        self.assertEqual(m.grille[9][1], "Z")

    def test_frapper_la_dynamite_fait_perdre(self):
        m = monde({(1, 9): "Z"})
        with self.assertRaises(LutinError) as cm:
            m.coup()
        self.assertEqual(cm.exception.code, "collision")

    def test_coup_sans_rien_devant_est_une_erreur(self):
        m = monde()
        with self.assertRaises(LutinError):
            m.coup()


class TestSauts(unittest.TestCase):
    def test_sauter_hauteur_equivaut_a_sauter(self):
        m = monde(depart=(2, 9))
        m.sauter_hauteur(2)
        self.assertEqual(m.y, 7)

    def test_sauter_haut_monte_de_trois_cases(self):
        m = monde(depart=(2, 9))
        m.sauter_haut()
        self.assertEqual(m.y, 6)


class TestPlanchesDangereuses(unittest.TestCase):
    """Niveau 5 : la pieuvre (bas) se passe en sautant, la mouette (haut) en rampant."""

    def test_pieuvre_passee_en_sautant(self):
        m = monde(depart=(2, 9), objets={"danger": {2: "bas"}})
        self.assertEqual(m.ecouter_chaine(), "bas")
        m.sauter()
        m.avancer()
        self.assertEqual(m.x, 3)

    def test_pieuvre_sans_saut_fait_perdre(self):
        m = monde(depart=(2, 9), objets={"danger": {2: "bas"}})
        with self.assertRaises(LutinError) as cm:
            m.avancer()
        self.assertIn("pieuvre", cm.exception.message)

    def test_mouette_passee_en_rampant(self):
        m = monde(depart=(2, 9), objets={"danger": {2: "haut"}})
        self.assertEqual(m.ecouter_chaine(), "haut")
        m.ramper()
        m.avancer()
        self.assertEqual(m.x, 3)

    def test_mouette_sans_ramper_fait_perdre(self):
        m = monde(depart=(2, 9), objets={"danger": {2: "haut"}})
        with self.assertRaises(LutinError) as cm:
            m.avancer()
        self.assertIn("mouette", cm.exception.message)

    def test_la_posture_ne_vaut_que_sur_sa_planche(self):
        m = monde(depart=(2, 9), objets={"danger": {3: "bas"}})
        m.sauter()  # saut sur la planche 2, sans danger
        m.avancer()  # on quitte la planche 2 : rien à passer
        self.assertEqual(m.x, 3)
        with self.assertRaises(LutinError):
            m.avancer()  # planche 3 : il faut sauter à nouveau

    def test_ecouter_chaine_sans_danger_est_une_erreur(self):
        m = monde(depart=(2, 9))
        with self.assertRaises(LutinError):
            m.ecouter_chaine()


class TestNombres(unittest.TestCase):
    def test_cadenas_ouvert_avec_le_bon_code(self):
        m = monde({(3, 9): "A"}, depart=(2, 9), objets={"cadenas": {(3, 9): 314}})
        m.entrer_nombre(314)
        self.assertEqual(m.grille[9][3], ".")

    def test_cadenas_mauvais_code_fait_perdre(self):
        m = monde({(3, 9): "A"}, depart=(2, 9), objets={"cadenas": {(3, 9): 314}})
        with self.assertRaises(LutinError) as cm:
            m.entrer_nombre(315)
        self.assertEqual(cm.exception.code, "collision")

    def test_ecouter_nombre_renvoie_le_nombre_du_perroquet(self):
        m = monde(valeurs={"perroquet": 42})
        self.assertEqual(m.ecouter_nombre(), 42)

    def test_lire_nombre_lit_la_bouteille_devant(self):
        m = monde({(3, 9): "C"}, depart=(2, 9), pancartes={(3, 9): 4})
        self.assertEqual(m.lire_nombre(), 4)

    def test_entrer_nombre_refuse_un_texte(self):
        m = monde({(3, 9): "A"}, depart=(2, 9), objets={"cadenas": {(3, 9): 1}})
        with self.assertRaises(LutinError):
            m.entrer_nombre("1")


class TestDetection(unittest.TestCase):
    def test_detecter_obstacle_devant_un_mur(self):
        m = monde({(3, 9): "X"}, depart=(2, 9))
        self.assertTrue(m.detecter_obstacle())

    def test_detecter_obstacle_devant_un_trou(self):
        m = monde({(3, 9): "V"}, depart=(2, 9))
        self.assertTrue(m.detecter_obstacle())

    def test_pas_d_obstacle_devant(self):
        m = monde(depart=(2, 9))
        self.assertFalse(m.detecter_obstacle())


class TestTir(unittest.TestCase):
    def test_tirer_detruit_une_noix_de_coco(self):
        m = monde({(4, 9): "O"}, depart=(2, 9))
        m.tirer(2)
        self.assertEqual(m.grille[9][4], ".")

    def test_tourner_inverse_le_sens_de_tir(self):
        m = monde({(0, 9): "O"}, depart=(2, 9))
        m.tourner()
        m.tirer(2)
        self.assertEqual(m.grille[9][0], ".")

    def test_tirer_sur_le_second_pirate_fait_perdre(self):
        m = monde({(4, 9): "R"}, depart=(2, 9))
        with self.assertRaises(LutinError) as cm:
            m.tirer(2)
        self.assertEqual(cm.exception.code, "collision")

    def test_ouvrir_refuse_tant_qu_il_reste_des_noix(self):
        m = monde({(4, 9): "O", (3, 9): "P"}, depart=(2, 9))
        with self.assertRaises(LutinError):
            m.ouvrir()

    def test_distance_invalide(self):
        m = monde(depart=(2, 9))
        with self.assertRaises(LutinError):
            m.tirer(0)


if __name__ == "__main__":
    unittest.main()


class TestCle(unittest.TestCase):
    def test_ouvrir_refuse_sans_la_cle(self):
        m = monde({(1, 9): "P", (3, 9): "Y"}, depart=(0, 9))
        with self.assertRaises(LutinError):
            m.ouvrir()  # le coffre est à côté, mais la clé n'est pas ramassée

    def test_la_cle_se_ramasse_en_passant(self):
        m = monde({(1, 9): "Y", (2, 9): "P"}, depart=(0, 9))
        m.avancer()
        self.assertTrue(m.cle)
        self.assertEqual(m.grille[9][1], ".")
        m.avancer()
        with self.assertRaises(Victoire):
            m.ouvrir()
        self.assertTrue(m.gagne)

    def test_sans_cle_dans_le_niveau_ouvrir_suffit(self):
        m = monde({(1, 9): "P"}, depart=(0, 9))
        with self.assertRaises(Victoire):
            m.ouvrir()


