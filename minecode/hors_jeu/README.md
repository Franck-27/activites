# Hors jeu

Fichiers mis de côté : ils ne sont chargés par aucun écran du jeu (vérifié dans le navigateur sur l'accueil,
les 9 niveaux en mode Python et en mode Blocs). Ils gardent leur arborescence sous `hors_jeu/assets/`.

- `kenney/` : planches Kenney (CC0) de référence, utilisées pour choisir le graphisme ;
- `sprites/obstacles/`, `sprites/pyrates/`, `sprites/coffre/` : anciens décors et objets du premier thème ;
- `sprites/mine/` (fichiers à plat, `gemini/` test) : versions remplacées par les sprites `gemini/` du jeu ;
- `sprites/faune/araignee.png`, `canari.png`, `sprites/mine/mouette.png`, `pieuvre.png` : faune non utilisée.

Pour remettre un fichier dans le jeu, déplace-le vers `assets/` au même endroit, puis vérifie qu'il est chargé.
