# Évaluation de la ressource Humanoid Clips

Date : 22/12/2026  
Dépôt étudié : https://github.com/IAFahim/humanoid-clips

## Verdict

**À conserver comme bibliothèque potentielle de mouvements, après le rigging de l'héroïne.** Ce dépôt ne constitue ni un outil de rigging automatique, ni un convertisseur de GLB statique en VRM.

## Ce que contient le dépôt

Humanoid Clips est un package Unity qui regroupe des clips d'animation humanoïde associés à des mannequins FBX. Les mouvements couvrent notamment la locomotion (marche, course, sprint), les sauts, les déplacements accroupis ou la nage, ainsi que des actions et interactions (combat, outils, danse, escalade, etc.).

Le dépôt annonce 84 ou 86 clips selon les fichiers de documentation consultés : cette incohérence de comptage devra être vérifiée sur les FBX eux-mêmes avant de figer un inventaire.

## Pourquoi c'est utile à Mine Code

Le modèle Meshy actuellement étudié est un maillage statique : il ne contient ni squelette, ni skinning, ni animation. Humanoid Clips pourrait devenir une source de mouvements une fois que l'héroïne disposera d'un rig humanoïde exploitable.

La chaîne envisagée serait :

1. Géométrie de l'héroïne (modèle Meshy ou reconstruction/retouche).
2. Rigging automatique ou autre création du squelette et des poids de skinning.
3. Export du personnage riggé vers un format compatible avec la chaîne VRM.
4. Extraction et conversion des animations Humanoid Clips, puis retargeting vers le squelette de l'héroïne.
5. Lecture des animations dans Three.js, avec le VRM et le système d'animation de Mine Code.

Cette ressource peut donc réduire le travail de création des mouvements, mais seulement après résolution du problème distinct du rigging.

## Limites et précautions

- Le dépôt est conçu comme un package Unity ; il ne s'agit pas d'une bibliothèque Three.js prête à importer.
- Les FBX d'animation devront être extraits, convertis si nécessaire en glTF/GLB, puis retargetés.
- La compatibilité des noms d'os, orientations, proportions, root motion et conventions d'animation reste à tester.
- Les clips ne créent pas les os ni les poids de skinning du modèle Meshy.
- Ils ne fournissent pas les expressions faciales, les morph targets, ni les spring bones nécessaires aux cheveux et accessoires.
- Les résultats de tests de retargeting publiés par l'auteur concernent son environnement Unity et ne garantissent pas le même résultat dans Three.js.
- La documentation consultée présente un écart entre 84 et 86 clips annoncés ; ne pas reprendre un chiffre unique sans vérification.
- Le dépôt indique une licence CC0-1.0 pour le contenu ; conserver la référence à Quaternius et vérifier les notices des fichiers récupérés.

## Décision pour le projet

Conserver le dépôt dans les ressources documentaires, sans l'intégrer aux dépendances de Mine Code à ce stade. Ne pas installer Unity uniquement pour cette ressource.

La prochaine expérimentation utile, une fois le rig de l'héroïne choisi, sera un test isolé sur un seul clip simple (marche ou idle) : extraction FBX, conversion glTF, retargeting, puis lecture dans le prototype Three.js. N'intégrer la bibliothèque au projet qu'après validation de cette chaîne.

## Sources consultées

- Dépôt : https://github.com/IAFahim/humanoid-clips
- README du package : https://github.com/IAFahim/humanoid-clips/blob/main/com.humanoid.clips/README.md
- Rapport de parité du retargeting : https://github.com/IAFahim/humanoid-clips/blob/main/docs/phase3-retarget-parity.md
- Licence : https://github.com/IAFahim/humanoid-clips/blob/main/LICENSE.md
