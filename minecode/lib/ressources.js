/**
 * Catalogue des ressources graphiques de Mine Code.
 *
 * Un seul endroit pour savoir quel modèle, quelle teinte et quelle licence correspondent
 * à chaque élément. Les fichiers eux-mêmes sont dans `assets/`.
 *
 * Pour changer le style final (réaliste), il suffit de remplacer les chemins ici
 * et de garder les mêmes clés (lettres de la carte, noms des objets).
 */

/** Dossiers des assets, relatifs à la page qui charge la bibliothèque. */
export const DOSSIERS = {
  blocs: "assets/kenney/platformer/",
  personnage: "assets/kenney/blocky/",
};

/**
 * Modèle 3D utilisé pour chaque lettre de la carte (lettres du moteur Python).
 * Les valeurs sont des noms de fichiers GLB, sans extension, dans DOSSIERS.blocs,
 * sauf le personnage (fichier complet dans DOSSIERS.personnage).
 */
export const MODELES_CASES = {
  G: "block-grass", // terre
  F: "block-grass", // terre foncée
  A: "block-grass", // bloc spécial
  M: "block-snow", // pierre
  B: "block-snow", // roche sombre
  "|": "block-snow", // mur
  D: "block-snow", // terre à casser
  N: "block-snow", // bloc spécial
  X: "block-snow", // bloc spécial
  Q: "block-snow", // rocher friable
  O: "rocks", // rocher
  Z: "bomb", // dynamite
  K: "key", // clé
};

/** Modèles de petite taille : posés au sol, sans réduction. */
export const PETITS_MODELES = new Set(["rocks", "bomb", "key"]);

/** Teinte appliquée au modèle pour distinguer les types de case (0xRRGGBB). */
export const TEINTES_CASES = {
  F: 0x9a7a5a,
  D: 0xffb070,
  B: 0x8a8a9a,
  "|": 0x777788,
  Q: 0xc8c8c8,
  A: 0x9fd08a,
  N: 0x9aa0aa,
  X: 0xd8c6a0,
};

/** Fichier du personnage (chemin relatif à la page). */
export const PERSONNAGE = "assets/kenney/blocky/character-a.glb";

/** Réduction des blocs complets : leur emprise fait environ 1,08 case, on laisse un liseré. */
export const ECHELLE_BLOC = 0.925;

/** Licences des ressources utilisées (à conserver avec les fichiers). */
export const LICENCES = [
  {
    ressource: "Platformer Kit (Kenney), blocs et objets",
    dossier: "assets/kenney/platformer/",
    licence: "CC0 (domaine public)",
    fichier: "assets/kenney/platformer/License.txt",
  },
  {
    ressource: "Blocky Characters (Kenney), personnage",
    dossier: "assets/kenney/blocky/",
    licence: "CC0 (domaine public)",
    fichier: "assets/kenney/blocky/License.txt",
  },
  {
    ressource: "Three.js r187 (moteur 3D)",
    dossier: "vendor/three/",
    licence: "MIT",
    fichier: "vendor/three/LICENSE.txt",
  },
];
