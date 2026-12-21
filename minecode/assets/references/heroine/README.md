# Héroïne Mine Code — références et modèles 3D

Branche : `three-version`. Direction artistique : **Cartoon 3D soigné**.

## Référence artistique
Sprite original : mineuse rousse avec queue-de-cheval, casque jaune et lampe ronde, chemise à carreaux bleus, jupe brune, gants jaunes et bottes brunes. Les planches conceptuelles de turnaround et du niveau 1 sont des guides visuels. Les images source restent à transférer en binaires dans ce dossier.

## Modèles produits
- v0.2 : blockout statique composé de primitives, remplacé comme base de travail par v0.3.
- v0.3 : `minecode-heroine-cartoon3d-v03.glb`, 148 géométries, axe vertical Y, modèle statique. Livré en pièce jointe dans la conversation, pas encore committé en binaire dans GitHub.
- Aperçu : `minecode-heroine-cartoon3d-v03-preview.png`, également livré en pièce jointe.

## Évaluation honnête
v0.3 est une nouvelle base de travail, pas le modèle final. Il reprend les éléments identitaires, mais reste en dessous de la planche : volumes encore séparés, mains et vêtements simplifiés, absence de textures PBR et de détails sculptés. Aucun rig ni animation. Le lecteur `lib/glb.js` ne gère pas les skins.

## Reprise
Lire `minecode/docs/etudes/reprise-mine-code-heroine-v03-2026-12-21.md` pour l'inventaire exact, les limites et les contrôles requis.

Ne pas présenter v0.3 comme « parfait » ou prêt à intégrer sans tests.
