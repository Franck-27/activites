# Héroïne Mine Code — références et modèles 3D

Branche : `three-version`. Direction artistique : **Anime / cartoon 3D soigné**.

## Référence artistique V1 validée

Le design de la première version est désormais sans casque :
- personnage féminin, style Anime, morphologie de départ Athletic ;
- cheveux roux cuivrés en Warrior Tail ;
- chemise bleue à carreaux ;
- jupe brune ;
- gants jaunes ;
- bottes brunes ;
- aucun casque ni lampe frontale.

La planche conceptuelle générée le 21/12/2026 présente les vues avant, arrière et profil ainsi que des expressions du visage. Elle sert de référence artistique et non de modèle 3D.

**Fichier image cible :** `heroine-v1-reference.png` dans ce dossier. Le fichier binaire de l'image générée reste à ajouter ; pour l'instant, il est disponible dans la conversation ChatGPT. Ne pas considérer l'image comme publiée tant que le PNG n'est pas visible dans le dépôt.

## Documents de pilotage

- Guide opératoire : `minecode/docs/etudes/guide-creation-heroine-mazat-opencode.md`
- Fiche technique : `minecode/docs/etudes/fiche-technique-heroine-v1.md`

## Modèles produits précédemment

- v0.2 : blockout statique composé de primitives.
- v0.3 : `minecode-heroine-cartoon3d-v03.glb`, 148 géométries, axe vertical Y, modèle statique. Livré en pièce jointe dans une conversation précédente, pas encore committé en binaire dans GitHub.
- Aperçu v0.3 : `minecode-heroine-cartoon3d-v03-preview.png`, également livré en pièce jointe.

Ces modèles antérieurs ne sont pas la nouvelle héroïne V1 basée sur Mazat et ne doivent pas être présentés comme modèles finaux.

## Évaluation honnête de v0.3

v0.3 reste une base de travail : volumes encore séparés, mains et vêtements simplifiés, absence de textures PBR et de détails sculptés, aucun rig ni animation. Le lecteur `lib/glb.js` ne gère pas les skins.

## Reprise

Lire `minecode/docs/etudes/guide-creation-heroine-mazat-opencode.md` avant de lancer les étapes. Procéder une étape à la fois et attendre la validation de chaque rapport.

Ne pas présenter un blockout ou une première génération comme un personnage final.


## Ressource d'animations humanoïdes

- [Humanoid Clips — dépôt GitHub](https://github.com/IAFahim/humanoid-clips) : bibliothèque open source de clips d'animation humanoïde (marche, course, saut, nage, actions et interactions), publiée sous licence CC0.
- **Pourquoi la conserver :** une fois l'héroïne dotée d'un squelette et de poids de skinning, ces mouvements pourraient servir de base à son animation et éviter de créer chaque mouvement de zéro.
- **Limites importantes :** le dépôt fournit des animations et des mannequins FBX, pas un outil d'auto-rigging. Il ne transforme donc pas le GLB Meshy statique en personnage animé, ne fournit pas le rig de l'héroïne ni ses expressions faciales, et ne produit pas directement un VRM. Le package vise Unity ; l'extraction des clips FBX, leur conversion éventuelle en glTF/GLB et leur retargeting vers le rig de l'héroïne devront être validés séparément avant toute intégration dans Three.js.
- **Licence :** CC0-1.0 selon le dépôt ; vérifier les fichiers et notices de la version effectivement récupérée avant redistribution.
- **Décision :** ressource à garder en réserve pour la phase animation, après le choix du rig et la validation du modèle VRM. Ne pas ajouter Unity comme dépendance au moteur Mine Code.
- [Évaluation technique et pistes d'intégration](../../docs/etudes/ressource-humanoid-clips.md).
