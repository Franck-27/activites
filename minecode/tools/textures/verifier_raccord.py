"""
Vérifie qu'une texture se répète sans raccord visible (test « 2×2 »).

Principe (méthode du skill scenario-textures, réécrite ici sans service externe) :
on compare la différence moyenne entre les bords opposés de l'image (là où deux copies
se touchent quand on répète la texture) à la différence moyenne entre colonnes ou lignes
voisines à l'intérieur de l'image. Un rapport proche de 1 signifie une jointure invisible.

Usage :
  python3 verifier_raccord.py texture.png [--apercu apercu_2x2.png]

Sortie : rapport texte, code de retour 0 si la texture passe le seuil, 1 sinon.
"""
import argparse
import sys

import numpy as np
from PIL import Image

SEUIL = 1.5  # au-delà, la jointure est jugée visible


def charger(chemin):
    return np.asarray(Image.open(chemin).convert("RGB"), dtype=np.float32)


def rapport_raccord(image):
    """Renvoie un dict avec les rapports horizontal et vertical (jointure / intérieur)."""
    # Différences entre colonnes voisines (intérieur) et entre la dernière et la première colonne (jointure).
    inter_h = np.abs(np.diff(image, axis=1)).mean()
    joint_h = np.abs(image[:, 0, :] - image[:, -1, :]).mean()
    # Idem pour les lignes.
    inter_v = np.abs(np.diff(image, axis=0)).mean()
    joint_v = np.abs(image[0, :, :] - image[-1, :, :]).mean()
    eps = 1e-6
    return {
        "horizontal": joint_h / max(inter_h, eps),
        "vertical": joint_v / max(inter_v, eps),
    }


def apercu_2x2(image):
    """Répète la texture 2×2 pour une vérification visuelle."""
    return np.tile(image, (2, 2, 1))


def verifier(chemin, apercu=None):
    image = charger(chemin)
    rapports = rapport_raccord(image)
    passe = all(r <= SEUIL for r in rapports.values())
    lignes = [
        f"Texture : {chemin}",
        f"Dimensions : {image.shape[1]} x {image.shape[0]} px",
        f"Jointure horizontale : {rapports['horizontal']:.2f} (seuil {SEUIL})",
        f"Jointure verticale : {rapports['vertical']:.2f} (seuil {SEUIL})",
        "Résultat : " + ("PASSE, la texture se répète sans raccord visible." if passe else "ÉCHEC, jointure visible : régénérer ou retoucher les bords."),
    ]
    if apercu:
        Image.fromarray(apercu_2x2(image).astype(np.uint8)).save(apercu)
        lignes.append(f"Aperçu 2×2 : {apercu}")
    return passe, "\n".join(lignes) + "\n"


def main():
    parseur = argparse.ArgumentParser(description="Vérifie le raccord d'une texture (test 2×2).")
    parseur.add_argument("image")
    parseur.add_argument("--apercu", help="chemin d'un PNG d'aperçu 2×2")
    args = parseur.parse_args()
    passe, texte = verifier(args.image, args.apercu)
    print(texte, end="")
    return 0 if passe else 1


if __name__ == "__main__":
    sys.exit(main())
