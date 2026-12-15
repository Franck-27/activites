# Blockly (mode Blocs)

Ce dossier doit contenir **Blockly 11.2.2**, pour que le mode Blocs fonctionne
sans aller chercher la bibliothèque sur un site externe.

## Fichier à placer ici

`blockly.min.js` (un seul fichier suffit).

Pour l'obtenir : ouvrir dans un navigateur
`https://cdn.jsdelivr.net/npm/blockly@11.2.2/blockly.min.js`, puis enregistrer la page
sous le nom `blockly.min.js` dans ce dossier.

Si le fichier est absent, le jeu essaie le CDN (`cdn.jsdelivr.net`), comme avant.

Licence : Blockly est distribué sous licence Apache-2.0.

## Images de Blockly (zoom et corbeille)

Blockly a besoin du dossier `media/` pour afficher les boutons de zoom et la corbeille.
Placer dans `vendor/blockly/media/` le fichier `sprites.png`, pris dans le dossier
`media/` du dépôt officiel de Blockly (https://github.com/google/blockly, dossier `media`).

Sans ce fichier, les boutons de zoom et la corbeille apparaissent déformés.
Les sons (`click.mp3`, `delete.mp3`, `disconnect.wav`) sont facultatifs.
