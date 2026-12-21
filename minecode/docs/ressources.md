# Inventaire des ressources de Mine Code

Mis à jour le 21/12/2026. Deux parties : ce qui est dans le dépôt (et donc versionné), et les
ressources de référence hors dépôt (clones d'étude, dans `/home/claude/`).

## 1. Dans le dépôt (`minecode/`)

| Dossier | Contenu | Statut |
|---|---|---|
| `lib/` | Bibliothèque unifiée : effets 2D, rendu 3D, lecteur GLB, catalogue | En service (point d'entrée `lib/index.js`) |
| `assets/kenney/platformer/` | Blocs et objets 3D (Kenney Platformer Kit 4.1), GLB + textures + licence | Prototype 3D (style cartoon) |
| `assets/kenney/blocky/` | Personnage 3D (Kenney Blocky Characters 2.0), GLB + texture + licence | Prototype 3D (style cartoon) |
| `assets/generes/` | Accessoires générés par script (coffre en 3 pièces, caisse), GLB | Prototype, généré avec Sculta |
| `tools/textures/` | Vérification du raccord des textures (test 2×2, `verifier_raccord.py`), sans service externe | Outil de contrôle |
| `tools/sculta/` | Sources `.sculta` des accessoires et script `generer.sh` (nécessite un clone de Sculta, `SCULTA_DIR`) | Outil de génération |
| `tools/blender/` | Script de conversion FBX vers GLB avec Blender | Mis de côté pour l'instant (non testé) |
| `vendor/three/` | Three.js r187 (`three.module.min.js`, `three.core.min.js`), licence MIT | En service |
| `js/` | Jeu : interface, moteur d'exécution, blocs Blockly, rendu 2D (`render.js`) | En service (canvas 2D) |
| `py/minecode/` | Moteur Python des niveaux et règles d'étoiles | En service |
| `levels/` | 11 niveaux (JSON) | En service |
| `css/`, `data/`, `index.html`, `corriges.html` | Interface, données, page de test des corrigés | En service |
| `three-test.html` | Page de test du rendu 3D (`?niveau=N`) | Prototype |
| `docs/` | `effets.md` (effets), `brief-assets.md` (cahier des assets), ce fichier | En service |
| `hors_jeu/` | Anciens graphismes mis de côté (voir son README) | Archive, non chargée |
| `tests/` | Tests Python, blocs, effets, ressources | En service |
| `tools/` | Vérificateur des niveaux (`verifier_niveaux.py`) | En service |

### Licences des ressources du dépôt

| Ressource | Licence | Fichier de licence |
|---|---|---|
| Kenney Platformer Kit | CC0 | `assets/kenney/platformer/License.txt` |
| Kenney Blocky Characters | CC0 | `assets/kenney/blocky/License.txt` |
| Three.js r187 | MIT | `vendor/three/LICENSE.txt` |
| Effets adaptés de SunneV/Eteru-ThreeJS-VFX | Apache 2.0 (idées reprises, voir `docs/effets.md`) | — |

### Branches du dépôt

- `main` : version de référence.
- `mine-version` : version canvas 2D du jeu (Mine Code).
- `three-version` : prototype 3D (en cours).
- `audit/graine-fonctions` : branche d'audit existante, non examinée ici.

## 2. Ressources de référence (hors dépôt)

Clones d'étude dans `/home/claude/`. Ils ne sont pas versionnés avec le projet.

| Dossier | Contenu | Licence | Utilité pour Mine Code |
|---|---|---|---|
| `kenney/` | Packs Kenney extraits (Platformer Kit, Blocky Characters) | CC0 | Source des modèles du prototype |
| `review/valley-ride` | Cheval 3D, animations, workflow GitHub Pages | MIT | Workflow `pages.yml` à adapter pour `three-version` |
| `review/ex-baron` | Avion 3D, panneau de réglage `?debug`, tests | BSD-2-Clause | Panneau de réglage ; mention de copyright à garder |
| `review/the-lost-storm` | RPG isométrique, `src/three-kit/` (ombres) | MIT | Optimisation des ombres si besoin |
| `review/sculta` | Moteur de modélisation Rust (WASM, CLI, MCP), testé avec Node | GPL-3.0 | Accessoires par script ; ne pas copier son code dans le projet (licence GPL) |
| `review/ThreeJS-modeling-skill` | Génération procédurale d'assets Three.js | MIT | Objets manquants, plus tard |
| `review/openassets-3d` | Composants 3D en code | MIT | Décors procéduraux, plus tard |
| `sunnev/eteru-threejs-vfx` | Effets Three.js (Apache 2.0, NOTICE) | Apache 2.0 | Source de `vendor/three/` et des idées d'effets |
| `baylel-games/susuki` | Moteur Rust/WebGPU | MIT | Idées seulement |
| `majidmanzarpour/threejs-game-skills` | Compétences Three.js (lumière, QA) | MIT | Bonnes pratiques |
| `cayden970207/nb3-pixel-character-craft` | Pipeline de sprites du personnage 2D | À vérifier | Pipeline du personnage 2D (`heroine/`) |
| `gamedev-skills/awesome-gamedev-agent-skills` | 82 compétences pour agents de codage (Apache 2.0, NOTICE : contenu original) | Apache 2.0 | Lecture de référence : `skills/web-engines/threejs-*` (chargement GLB, matériaux, lumières, mise en scène), `web-game-playtest`, `disciplines/level-design`, `game-feel`, `game-ui-ux`. Pas de code à copier ; pas d'assets |
| `jayspiffy/gameassetstudio` | Génération d'assets (GPU/Docker) | À vérifier | Peu probable (matériel requis) |
| `selimagirel/opensprite` | Éditeur de sprites 2D | MIT | Peu probable (on garde les sprites actuels) |
| `lukasdias/oh-my-sprite` | Studio de pixel art (Docker) | Pas de fichier LICENSE | Abandonné (Docker non disponible) |
| `zeikar/dotomata` | Pipeline de sprites rigués | MIT | Peu probable |

### Personnages et modélisation 3D (étudiés, non intégrés)

Règle retenue : on n'intègre une ressource qu'après avoir vérifié sa licence **par élément**. Le code d'un dépôt ne suffit pas.

| Dossier | Contenu | Licence | Utilité pour Mine Code |
|---|---|---|---|
| `review/mazat` | Éditeur de personnages anime (VRM 1.0), export glTF | Code MIT ; personnages créés autorisés en commercial (README) ; éléments importés (vêtements VRoID, démo) à vérifier un par un ; crédits sur mazat.maravilla.fun/docs/license | Candidat **retenu** pour les personnages (rendu jugé suffisamment réaliste par l'enseignant). Styles proposés : anime, chibi, PS2, manga, Hoyo. Le dépôt recommande MetaHuman (Epic) pour l'humain photoréaliste. Chargeur VRM à ajouter à `lib/glb.js`. Éléments importés à vérifier un par un |
| `review/humanoit` | Génération de personnages humanoïdes | Code MIT ; assets sous conditions de l'éditeur (Epic) ; cartes Soft Porcelain MIT | Code utilisable ; assets à vérifier avant usage |
| `review/MHR` | Modèle de corps (facebookresearch) | Code Apache 2.0 ; licence des assets non précisée | En attente. Export nécessite PyMomentum. Licence des assets à clarifier avant tout usage |
| `review/SkinTokens` | Skinning automatique | MIT | Nécessite une carte NVIDIA d'au moins 14 Go : hors de portée pour l'instant |
| `review/WHAM` | Estimation de mouvement à partir de vidéo | Code MIT ; modèle SMPL non commercial | Exclu pour un usage commercial |
| `review/scenario-labs-skills` | Pilotage du service payant Scenario | MIT | Non retenu (service payant) |
| `review/UltraGameStudio` | Application de bureau agentique | MIT | Non utilisable comme bibliothèque |

Piste en attente : **MakeHuman** (corps paramétrables) associé à SkinTokens. Sa licence n'a pas encore été vérifiée.

### Rendu Three.js et modélisation (étudiés)

| Dossier | Contenu | Licence | Utilité pour Mine Code |
|---|---|---|---|
| `review/Skills` (MengTo) | Fiches agents pour Three.js : bois, métal, tissu, lumière, objets (consoles, livres), personnages | MIT | **Retenu pour le rendu réaliste** : `agent-skills/3d/3d-wood-material`, `3d-metal-material`, `3d-cloth-material`, `light-a-threejs-workspace`, `3d-high-resolution-textures`. Code écrit pour Three.js r169 : à adapter à r187 avant reprise. Citer l'auteur si du code est repris |
| `review/img2threejs` | Reconstruction d'un objet à partir d'une photo, en code Three.js procédural | Apache 2.0 | **À tester plus tard** pour les objets sans texture. Le mode procédural ne demande pas de service payant ; le mode texturé utilise Tripo (payant) et Blender : exclu. Nécessite un agent et un état de suivi (`forge/`) |
| `review/UltraGameStudio` | Agent de bureau pour le jeu, génération d'assets | MIT | Inchangé : application et non bibliothèque ; génération via services payants ou à faible coût, incompatible avec la contrainte gratuite |

### Ressources graphiques et anciennes versions

| Dossier | Contenu | Statut |
|---|---|---|
| `heroine/` | Sprites 2D de l'héroïne (marche, saut, idle, victoire) et QC | Marche et saut à corriger (balancement trop fort) |
| `deliverables/` | Graphismes LutinCode v2 (zip, décors, sprites), notes Grok | Archive |
| `lutincode/` | Ancienne version LutinCode v2 (commit b076735) | Remplacée par Mine Code ; à supprimer si confirmé |

### Supprimé (19/12/2026)

- `review/cayley-flight-simulator` : simulateur de vol, sans rapport avec la grille.
- `google-research/harness2` : écarté à la revue, hors sujet.
