# Passation Mine Code : prototype 3D et ressources (21/12/2026)

Document de reprise pour toute IA ou personne qui doit continuer le projet. Il décrit le projet, les contraintes, l'état technique, le classement des ressources et les décisions ouvertes.

## 1. Projet et contraintes

- **Jeu** : Mine Code (anciennement LutinCode). Jeu de grille 16×10, 11 niveaux, le joueur programme son personnage en Python ou avec des blocs Blockly.
- **Dépôt** : `Franck-27/activites`. Le jeu est dans le dossier `minecode/`.
- **Branches** :
  - `main` : version de référence.
  - `mine-version` : jeu 2D sur canvas, jouable.
  - `three-version` : prototype 3D orthographique, branche de travail courante.
  - `audit/graine-fonctions` : branche d'audit existante, non examinée.
- **Contraintes de l'enseignant** :
  - Solutions gratuites uniquement. La recherche web est possible sur autorisation.
  - Pas d'ordinateur local relié pour l'instant. Blender est installé sur sa machine (CachyOS), mais il est mis de côté. L'app Claude Linux n'est pas compatible CachyOS. Il exécute les commandes et renvoie les fichiers.
  - Le rendu final sera plus réaliste que Kenney (cartoon). Kenney CC0 sert au prototypage uniquement.
- **Règles de travail** :
  - Ne jamais committer ni pousser sans « oui » explicite.
  - Étudier les dépôts, ne supprimer que ceux qui n'ont aucune chance de servir.
  - Ne pas copier de code sous GPL dans le projet.
- **Environnement de session** : les installations npm et pip sont bloquées. Les CDN (kenney.nl, jsdelivr, raw.githubusercontent) sont bloqués. Les clones GitHub fonctionnent.

## 2. État technique

### Tests (lancés le 21/12/2026, tous verts)
- `cd minecode && npm test` enchaîne : Python (65 tests, dont 2 pour le raccord des textures), blocs (16), effets (7), lib (8).
- `npm run verifier` valide les 11 niveaux.

### Jeu 2D
- `js/render.js` utilise `lib/effets.js`.
- Le worker Pyodide charge `minecode` depuis `/home/pyodide/minecode`. Une régression de renommage a été corrigée (commit `0ee9ebf`).

### Bibliothèque `minecode/lib/` (point d'entrée `index.js`, voir `lib/README.md`)
- `effets.js` : classe `Effets` (secouer, flasher, anneau, émettre, poussière, étincelles, fumée, décalage, dessiner, vider). Respecte `prefers-reduced-motion`. Doc : `docs/effets.md`.
- `scene3d.js` : classe `Scene3D` (chargerModeles, setNiveau, setPose, dessiner, jouer). Caméra orthographique. Lumières : Hemisphere 1.6, directionnelle 2.8, exposition 1.15. La lampe du héros suit le héros. Animations : idle en boucle, walk joué une fois au déplacement.
- `glb.js` : lecteur GLB maison (`lireGlb`, `chargerGlb`, `projectionBoite`). Supporte accessors, hiérarchie TRS/matrix, primitives triangles, textures, matériaux PBR et unlit, animations. **Ne gère pas les skins.** Si un primitive n'a pas de TEXCOORD_0 mais a des NORMAL, la projection boîte calcule les UV.
- `ressources.js` : catalogue (DOSSIERS, MODELES_CASES, PERSONNAGE, ECHELLE_BLOC, LICENCES).

### Rendu 3D
- Three.js r187 vendoré dans `vendor/three/` (`three.module.min.js` + `three.core.min.js`, MIT). Le fichier `three.core` est indispensable, sinon la scène est noire. `PCFSoftShadowMap` n'existe plus en r187 : utiliser `PCFShadowMap`.
- Page de test : `minecode/three-test.html?niveau=N`. Serveur local : `python3 -m http.server 8772 --directory /home/claude/activites/minecode`.

### Assets
- `assets/kenney/platformer/` et `assets/kenney/blocky/` : GLB, textures, licences CC0. Le personnage a 27 animations, dont `idle` et `walk`.
- `assets/generes/` : coffre en 3 pièces et caisse, générés avec Sculta à partir de `tools/sculta/*.sculta`. Pas d'UV ni de matériaux dans ces GLB.

### Outils
- `tools/textures/verifier_raccord.py` : vérifie les coutures horizontales et verticales d'une texture. Seuil 1.5. Marge faible sur l'axe vertical (1.37 sur le bruit périodique). **Non validé avec de vraies textures.**
- `tools/sculta/` : sources `.sculta` et `generer.sh` (nécessite `SCULTA_DIR`). Sculta est sous GPL-3.0. On utilise son outil, sans copier son code. Système de coordonnées Z-up. Bug connu : avec `--scene`, la 3e pièce référence le mauvais maillage. Workaround : exporter pièce par pièce. Ne pas utiliser `| bevel(0.02)` sans arguments (erreur de syntaxe).
- `tools/blender/convertir_glb.py` : FBX vers GLB via Blender en ligne de commande. **Non testé.** Commit `3e9d2ab`, pour référence uniquement.

### Personnage 2D (`/home/claude/heroine/`, hors dépôt)
- Idle et victoire validés (contrôle qualité OK).
- Marche et saut échouent le contrôle : le balancement est trop fort (4 px et 3 px). Non intégrés.

### Points ouverts techniques
- Lier les textures aux objets (table texture dans `lib/ressources.js` + tests) : non implémenté.
- Seuil vertical du contrôle de raccord à valider avec de vraies textures.
- Rendre le prototype 3D visible : GitHub Pages doit être activé à la main par l'enseignant (Settings → Pages). Le workflow `pages.yml` de `valley-ride` peut servir de modèle.
- Connecter la 3D au jeu (`app.js`, `render.js`) et vérifier les 11 niveaux en 3D : non fait.
- Bug Sculta `--scene` : non signalé en amont.

## 3. Reclassement des ressources

Critères : pas d'ordinateur local, génération automatique ou sans action manuelle lourde, gratuit.

Légende : ✅ utilisable maintenant · 🟡 utilisable après vérification ou action manuelle · ⛔ exclu pour l'instant · 📚 référence seulement

### Rendu, objets et environnement
| Ressource | Licence | Approche | Verdict |
|---|---|---|---|
| Kenney Platformer Kit | CC0 | GLB prêts, dans le dépôt | ✅ prototype (style cartoon, pas le rendu final) |
| Three.js r187 | MIT | vendoré | ✅ |
| Eteru VFX (effets) | Apache 2.0 | porté en 2D dans `lib/effets.js` | ✅ (port 3D à faire) |
| Sculta (outil CLI WASM) | GPL-3.0 | scripts `.sculta` exécutés dans le cloud, automatique | ✅ accessoires simples ; ne pas redistribuer son code |
| Projection UV par boîte (`glb.js`) | maison | automatique | ✅ |
| Contrôle des raccords (`verifier_raccord.py`) | maison | automatique | ✅ (seuil à valider) |
| MengTo/Skills (fiches Three.js : bois, métal, tissu, lumière, textures) | MIT | code à adapter de r169 vers r187 | ✅ **priorité pour le rendu réaliste** |
| ThreeJS-modeling-skill (génération procédurale) | MIT | génération de code, automatique | ✅ pour les objets manquants (à évaluer) |
| openassets-3d (composants 3D en code) | MIT | automatique | ✅ décors procéduraux (à évaluer) |
| the-lost-storm (ombres) | MIT | extraction de code | 🟡 plus tard |
| valley-ride (workflow GitHub Pages) | MIT | à adapter | ✅ pour publier `three-version` |
| ex-baron (panneau de réglage `?debug`) | BSD-2 | idée | 🟡 |
| img2threejs (objet procédural à partir d'une photo) | Apache 2.0 | mode procédural sans service payant ; nécessite un agent et une photo | 🟡 à tester plus tard. Mode texturé exclu (Tripo payant, Blender) |
| UltraGameStudio | MIT | application de bureau, génération via services payants ou à faible coût | ⛔ |
| Poly Haven, ambientCG (textures réalistes) | à confirmer par ressource (CC0 annoncé) | téléchargement manuel | 🟡 vérifier la licence de chaque texture |
| Blender (+ script de conversion) | GPL | application de bureau, sur machine locale | ⛔ pour l'instant (script en référence) |

### Personnages et animations
| Ressource | Licence | Approche | Verdict |
|---|---|---|---|
| Kenney Blocky Characters | CC0 | GLB prêt, 27 animations | ✅ prototype |
| Mazat (éditeur de personnages VRM 1.0) | MIT ; personnages créés autorisés en commercial ; éléments importés (VRoID) à vérifier | éditeur manuel, pas automatique ; export VRM 1.0 | 🟡 retenu par l'enseignant pour le rendu jugé suffisant. Chargeur VRM à ajouter à `lib/glb.js` (non fait) |
| humanoit | code MIT ; assets sous conditions de l'éditeur | génération de personnages | 🟡 vérifier les assets |
| MHR (corps paramétrique) | code Apache 2.0 ; licence des assets non précisée | export nécessite PyMomentum | 🟡 clarifier la licence des assets |
| MakeHuman | **non vérifié** | application de bureau | 🟡 vérifier la licence ; ⛔ si application de bureau seulement |
| SkinTokens (skinning automatique) | MIT | nécessite une carte NVIDIA d'au moins 14 Go | ⛔ |
| WHAM (mouvement depuis vidéo) | code MIT ; modèle SMPL non commercial | | ⛔ usage commercial |
| Mixamo (animations) | conditions Adobe | téléchargement manuel avec compte | 🟡 à vérifier |
| scenario-labs/skills | MIT | service payant Scenario | ⛔ |
| Sprites 2D héroïne (`/home/claude/heroine/`) | maison | idle et victoire OK ; marche et saut à corriger | 🟡 |

### Référence et archives
| Ressource | Statut |
|---|---|
| `review/awesome-gamedev-agent-skills` (Apache 2.0, NOTICE : contenu original) | 📚 fiches de bonnes pratiques (`skills/web-engines/threejs-*`, `web-game-playtest`, `level-design`, `game-feel`). Aucun asset |
| `review/cayley-flight-simulator`, `google-research/harness2` | supprimés (aucune utilité) |
| `/home/claude/lutincode/` (ancienne copie LutinCode v2) | à supprimer si l'enseignant confirme |
| `/home/claude/kenney/` (packs Kenney extraits) | conservé |
| Autres clones dans `/home/claude/review/` | conservés pour référence (voir `minecode/docs/ressources.md`) |

## 4. Piste sans ordinateur local, automatique et gratuite

Ce qui est possible aujourd'hui sans action lourde de l'enseignant :
1. **Objets** : génération procédurale en code Three.js (ThreeJS-modeling-skill, openassets-3d) et accessoires Sculta en script dans le cloud. Export GLB à faire via un script ou via `GLTFExporter` des addons Three.js (MIT, à vendoriser avec sa licence).
2. **Matériaux réalistes** : fiches MengTo/Skills (bois, métal, tissu) et lumières, adaptées à r187.
3. **Textures** : textures procédurales en code, ou textures CC0 téléchargées par l'enseignant (une action manuelle), à contrôler avec `verifier_raccord.py`.
4. **Personnage** : deux options. Kenney Blocky pour le prototype. Pour un personnage réaliste, aucune piste n'est encore vraiment automatique et gratuite sans ordinateur local (MakeHuman est un logiciel de bureau, MHR et humanoit demandent des vérifications de licence, Mazat demande de l'édition manuelle).

Problème ouvert : **le personnage réaliste automatique et gratuit**. Il faut trancher entre Mazat (manuel, style stylisé), MHR/humanoit (licences à clarifier) ou un personnage procédural simple.

## 5. Décisions ouvertes (à poser à l'enseignant)

1. Pour le personnage : retenir Mazat (rendu jugé suffisant), ou explorer une voie procédurale simple ?
2. Vérifier les licences de MakeHuman, humanoit, MHR et Mixamo avant tout usage.
3. Activer GitHub Pages sur `three-version` (action manuelle).
4. Supprimer `/home/claude/lutincode/` ?
5. Héroïne : relancer la génération de la marche et du saut, ou garder seulement idle et victoire ?
6. Lier les textures aux objets (table + tests) : on le fait ?
7. Commit de `three-version` : **uniquement sur « oui »**.

## 6. Consignes pour une IA qui reprend

- Lire dans cet ordre : ce document, `minecode/docs/ressources.md`, `minecode/lib/README.md`, `minecode/docs/effets.md`.
- Ne jamais committer ou pousser sans « oui » explicite.
- Ne pas copier de code GPL (Sculta) dans le projet.
- Ne pas utiliser de service payant ou de téléchargement depuis un CDN bloqué.
- Blender est mis de côté. Le script est en référence seulement.
- Tests : `cd minecode && npm test`. Niveaux : `npm run verifier`.
- Pièges connus : `three.core.min.js` requis ; `PCFSoftShadowMap` retiré en r187 ; les pistes d'animation doivent utiliser `position`, `quaternion`, `scale` ; les GLB ne gèrent pas les skins ; Sculta est en Z-up ; `--scene` a un bug.
- Études liées dans ce dossier : `revue-repos-3d-2026-12-19.md`, `audit-lutincode-2026-12-18.md`, `recreation-niveaux-pyrates-2026-12-17.md`, `pyrates-guide-analyse-niveaux-2026-12-16.md`, `lutincode-progression-vs-pyrates-2026-12-16.md`.
