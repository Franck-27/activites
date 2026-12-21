# Héroïne Mine Code — références et blockout 3D

Branche de travail : `three-version`. Direction artistique validée : **Cartoon 3D soigné**.

## Référence artistique
Sprite source fourni par l'utilisateur : mineuse rousse avec queue-de-cheval, casque jaune et lampe ronde, chemise à carreaux bleus, jupe brune, gants jaunes et bottes brunes. Deux planches conceptuelles existent dans la conversation : turnaround / expressions / animations et pack visuel du niveau 1.

**Images binaires :** le sprite et les planches ne sont pas encore committés dans ce dossier. Les ajouter lors du transfert des pièces jointes.

## Modèle 3D v0.2
Un blockout GLB statique a été généré :
- fichier livré dans la conversation : `minecode-heroine-cartoon3d-v02.glb` ;
- 99 géométries, hauteur approximative 3,45 unités ;
- casque, lampe, cheveux, visage simplifié, chemise, jupe, gants et bottes.

Le binaire GLB est livré en pièce jointe, mais n'est pas encore committé dans le dépôt. Le script reproductible est versionné dans `minecode/tools/build_heroine_cartoon3d_v02.py`.

## Limites
- pas de rig, squelette ou animations ;
- maillage composé de volumes primitifs, à détailler ;
- pas de textures UV peintes ;
- compatibilité avec `minecode/lib/glb.js` non encore testée.

## Reprise
Lire `minecode/docs/etudes/reprise-mine-code-heroine-2026-12-21.md` pour l'état livré, les chemins, les commandes et les prochaines étapes.

Ne pas présenter ce blockout comme un personnage final ou animé.
