"""Tests du vérificateur de raccord de texture (tools/textures/verifier_raccord.py)."""
import os
import sys
import unittest

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "tools", "textures"))
from verifier_raccord import SEUIL, rapport_raccord  # noqa: E402


def bruit_periodique(taille=128, graine=1):
    """Bruit filtré en fréquence : périodique, donc répétable sans raccord."""
    rng = np.random.default_rng(graine)
    bruit = rng.standard_normal((taille, taille))
    spectre = np.fft.fft2(bruit)
    fx = np.fft.fftfreq(taille)[None, :]
    fy = np.fft.fftfreq(taille)[:, None]
    filtre = np.exp(-((fx ** 2 + fy ** 2) * (taille / 4) ** 2))
    lisse = np.real(np.fft.ifft2(spectre * filtre))
    lisse = (lisse - lisse.min()) / (lisse.max() - lisse.min())
    return np.stack([lisse * 255] * 3, axis=-1).astype(np.float32)


def degrade(taille=128):
    """Dégradé horizontal : le bord droit ne rejoint pas le bord gauche."""
    ligne = np.linspace(0, 255, taille, dtype=np.float32)
    return np.stack([np.tile(ligne, (taille, 1))] * 3, axis=-1)


class TestRaccord(unittest.TestCase):
    def test_bruit_periodique_passe(self):
        rapports = rapport_raccord(bruit_periodique())
        for sens, valeur in rapports.items():
            self.assertLessEqual(valeur, SEUIL, f"jointure {sens} trop visible : {valeur:.2f}")

    def test_degrade_echoue(self):
        rapports = rapport_raccord(degrade())
        self.assertTrue(any(v > SEUIL for v in rapports.values()), rapports)


if __name__ == "__main__":
    unittest.main()
