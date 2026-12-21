# Héroïne Mine Code — références et premier blockout

Branche de travail : `three-version`.

## Références artistiques
Les références validées dans la conversation sont :
- sprite source : héroïne de mineuse rousse, casque jaune avec lampe, chemise à carreaux bleus, jupe brune, gants jaunes et bottes brunes ;
- planche de turnaround / expressions / animations ;
- planche pack visuel du niveau 1.

**État du dépôt :** les images de référence ne sont pas encore stockées dans ce dossier. Elles doivent être ajoutées en WebP lors du transfert des fichiers binaires. Ne pas considérer les descriptions ci-dessus comme des fichiers image.

## Modèle 3D v0.1
Le fichier `minecode/assets/generes/heroine_blockout_v01.glb` est un blockout statique assemblé à partir de volumes simples. Il sert à valider l'échelle, la silhouette et la palette.

Limites connues :
- pas de rig / squelette ;
- pas d'animations ;
- détails du visage et chemise simplifiés ;
- pas encore optimisé ni validé dans le chargeur GLB de Mine Code.

## Suite
1. Valider silhouette et proportions dans Three.js.
2. Remplacer les volumes par une modélisation détaillée.
3. Ajouter UV / textures et détails de tenue.
4. Créer le rig et les animations idle, marche, saut, victoire.
5. Exporter GLB et tester avec le chargeur maison.

Le modèle est un prototype de travail, pas un asset final.
