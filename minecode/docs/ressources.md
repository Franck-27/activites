# Inventaire des ressources de Mine Code

Mis à jour le 19/12/2026. Deux parties : ce qui est dans le dépôt (et donc versionné), et les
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
| `gamedev-skills/awesome-gamedev-agent-skills` | Liste de compétences gamedev | À vérifier | Référence |
| `jayspiffy/gameassetstudio` | Génération d'assets (GPU/Docker) | À vérifier | Peu probable (matériel requis) |
| `selimagirel/opensprite` | Éditeur de sprites 2D | MIT | Peu probable (on garde les sprites actuels) |
| `lukasdias/oh-my-sprite` | Studio de pixel art (Docker) | Pas de fichier LICENSE | Abandonné (Docker non disponible) |
| `zeikar/dotomata` | Pipeline de sprites rigués | MIT | Peu probable |

### Ressources graphiques et anciennes versions

| Dossier | Contenu | Statut |
|---|---|---|
| `heroine/` | Sprites 2D de l'héroïne (marche, saut, idle, victoire) et QC | Marche et saut à corriger (balancement trop fort) |
| `deliverables/` | Graphismes LutinCode v2 (zip, décors, sprites), notes Grok | Archive |
| `lutincode/` | Ancienne version LutinCode v2 (commit b076735) | Remplacée par Mine Code ; à supprimer si confirmé |

### Supprimé (19/12/2026)

- `review/cayley-flight-simulator` : simulateur de vol, sans rapport avec la grille.
- `google-research/harness2` : écarté à la revue, hors sujet.
