# Reprise — Héroïne Mine Code v0.3

Date : 21 décembre 2026  
Branche : `three-version`  
Dépôt : `Franck-27/activites`

## Livrable de cette session

Fichiers livrés dans la conversation :
- `minecode-heroine-cartoon3d-v03.glb`
- `minecode-heroine-cartoon3d-v03-preview.png`
- Générateur local : `build_heroine_v03.py`

Le modèle est une nouvelle construction 3D statique, avec axe vertical Y compatible avec le repère utilisé par `Scene3D`. Il comporte 148 géométries : corps, visage, yeux, cheveux et queue-de-cheval, casque et lampe, chemise à carreaux stylisés, jupe, gants et bottes.

## Comparaison avec la planche de référence

Conservé : identité féminine, cheveux roux attachés, casque jaune avec lampe ronde, chemise bleue à carreaux, jupe brune, gants jaunes et bottes brunes.

Écart encore important : la planche représente un personnage sculpté, organique et très fini, tandis que le GLB v0.3 reste une construction procédurale de volumes lisses séparés. Les mains sont simplifiées, les plis et coutures ne sont pas sculptés, les cheveux sont en volumes groupés, le visage n'a pas encore la qualité de la référence. Le rendu d'aperçu matplotlib affiche les arêtes de maillage et ne représente pas exactement le rendu Three.js final.

## Limites techniques

- modèle statique : aucun rig, skinning, squelette ou animation ;
- matériaux de couleur vertex, pas de textures UV peintes ;
- pas encore testé dans le navigateur avec Three.js r187 ;
- pas encore testé avec le lecteur maison `minecode/lib/glb.js` ;
- le chargeur maison actuel ne gère pas les skins ; une voie glTF/VRM standard sera nécessaire pour le personnage animé.

## Référence artistique

La planche conceptuelle générée est un guide de style, pas une source de géométrie fiable. La référence utilisateur originale reste le sprite : mineuse rousse, casque jaune, chemise à carreaux bleus, jupe brune, gants et bottes.

## Étapes obligatoires avant intégration

1. Vérifier le GLB dans un visualiseur glTF et dans `three-test.html`.
2. Comparer face, profil, dos, silhouette et proportions à la planche.
3. Refaire le maillage en surfaces organiques, vêtements ajustés, mèches et bottes détaillées.
4. Ajouter textures PBR et UV.
5. Ajouter rig et animations idle, marche, saut, victoire.
6. Choisir et intégrer un chargeur glTF/VRM compatible avec Three.js r187.
7. Mesurer poids, nombre de matériaux et performances sur la grille.

## Règles

- Ne pas appeler v0.3 « version parfaite » ou « personnage final ».
- Ne pas remplacer le sprite d'origine.
- Garder des outils gratuits et des licences d'assets vérifiées.
- Ne pas intégrer le code GPL de Sculta.
- Préserver le fonctionnement hors ligne.
- Les binaires GLB/PNG sont joints à la conversation ; ils ne sont pas committés dans le dépôt à ce stade.
