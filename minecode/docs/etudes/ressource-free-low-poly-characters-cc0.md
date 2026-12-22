# Ressource — Free Low-Poly Characters CC0 (Vuena)

- Dépôt : https://github.com/Vuena/free-low-poly-characters-cc0
- Auteur : Vuena
- Licence annoncée : CC0 1.0 Universal pour les fichiers de ce dépôt
- État de la revue : 22/12/2026

## 1. Contenu vérifié

Le dépôt fournit huit personnages low-poly stylisés : Hero, Knight, Wizard, Pirate, Astronaut, Robot, Zombie et Princess.

Pour chaque personnage :
- un fichier GLB dans `GLB/` ;
- un fichier FBX dans `Unity/` ;
- un squelette humanoïde commun de 22 os, avec noms compatibles Mixamo ;
- dix clips d'animation à 30 fps : `idle`, `walk`, `run`, `jump`, `fall`, `wave`, `cheer`, `dance`, `punch`, `death`.

Les modèles font environ 2 466 à 4 628 triangles, utilisent un matériau commun et une texture palette 256 × 256. L'échelle annoncée est de 1 unité = 1 mètre, environ 1,8 m de haut, origine aux pieds, personnage orienté vers +Z.

Le README indique explicitement une utilisation Three.js via `GLTFLoader` et `AnimationMixer`. Les fichiers GLB sont annoncés comme validés avec le Khronos glTF Validator.

## 2. Intérêt pour Mine Code

**Intérêt élevé comme ressource de test et bibliothèque de mouvements directement exploitable dans Three.js.**

Par rapport à Humanoid Clips, cette ressource a un avantage pratique important : les animations sont déjà embarquées dans des GLB et peuvent être chargées par Three.js sans passer par Unity ni convertir des FBX.

Usages recommandés :
1. tester le chargement de modèles humanoïdes animés avec le `GLTFLoader` ;
2. tester `AnimationMixer`, les actions, les transitions, les boucles et les animations ponctuelles ;
3. disposer d'un personnage témoin léger pour développer le contrôleur d'animation de Mine Code ;
4. étudier les noms et la structure du squelette Mixamo comme référence pour le futur rig de l'héroïne ;
5. évaluer ultérieurement le retargeting des clips vers le rig de l'héroïne VRM.

Le personnage Princess peut servir de témoin féminin pour des essais, sans être considéré comme modèle artistique de l'héroïne.

## 3. Limites importantes

- Direction artistique low-poly cubique, très éloignée du style anime détaillé recherché pour l'héroïne.
- Skinning rigide : chaque partie suit un os sans mélange progressif des influences. Les articulations ont donc un rendu de jouet et peuvent présenter des chevauchements.
- Pas d'animation faciale ni de morph targets faciaux annoncés.
- Les dix animations sont des mouvements généraux ; elles ne constituent pas un système complet de locomotion ou de combat.
- Ces modèles ne permettent pas de rigguer automatiquement le GLB Meshy. Ils ne transfèrent pas leur squelette ni leurs poids de skinning sur un autre maillage.
- Un squelette aux noms Mixamo facilite les correspondances, mais ne garantit pas un retargeting parfait : proportions, pose de repos, axes locaux et hiérarchie doivent être contrôlés.
- Le dépôt fournit des GLB, pas des avatars VRM. Il ne faut pas les confondre avec une solution d'export VRM 1.0.

## 4. Licence et précautions

Le dépôt contient le texte CC0 1.0 Universal et annonce que la dédicace couvre les fichiers présents dans ce dépôt, y compris pour un usage commercial, sans attribution obligatoire. Conserver néanmoins le fichier de licence avec toute copie archivée et ne pas étendre cette licence au pack payant complet lié depuis le README, qui possède sa propre licence.

Le code, les modèles et les ressources de ce dépôt sont à considérer séparément des dépendances éventuellement utilisées dans un projet intégrateur.

## 5. Décision pour Mine Code

**À conserver et à exploiter comme banc d'essai Three.js**, sans intégrer les personnages dans la direction artistique finale.

Priorité pratique proposée :
1. récupérer un seul GLB témoin (par exemple Princess ou Hero) dans un espace de test séparé ;
2. afficher la liste de ses clips dans le prototype Three.js ;
3. tester idle, walk, run, jump, wave et dance avec `AnimationMixer` ;
4. vérifier les transitions et le retour à idle ;
5. seulement ensuite étudier le retargeting vers l'héroïne.

Cette étape peut être réalisée sans Blender et sans GPU dédié. Le retargeting du Meshy vers un rig VRM reste un chantier séparé.

## 6. Comparaison avec Humanoid Clips

| Critère | Vuena Free Low-Poly Characters | Humanoid Clips |
|---|---|---|
| Format livré | GLB + FBX | FBX dans un package Unity |
| Utilisation directe Three.js | Oui, via GLTFLoader / AnimationMixer | Non, conversion/extraction à prévoir |
| Squelette | 22 os, noms Mixamo | Humanoïde Unity |
| Animations du pack gratuit | 10 par personnage | Bibliothèque annoncée de 84/86 clips, incohérence documentaire relevée |
| Rigging du GLB Meshy | Non | Non |
| Style adapté à l'héroïne | Non | Sans objet |
| Usage recommandé | Banc d'essai et clips GLB | Réserve d'animations à explorer après rigging |

## Sources examinées

- README : https://github.com/Vuena/free-low-poly-characters-cc0
- Notes du pack : https://github.com/Vuena/free-low-poly-characters-cc0/blob/main/PACK-NOTES.txt
- Changelog : https://github.com/Vuena/free-low-poly-characters-cc0/blob/main/CHANGELOG.txt
- Notes Unity : https://github.com/Vuena/free-low-poly-characters-cc0/blob/main/Unity/README_Unity.txt
- Licence : https://github.com/Vuena/free-low-poly-characters-cc0/blob/main/LICENSE
