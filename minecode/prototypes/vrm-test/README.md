# Prototype VRM isolé — Mine Code

Prototype temporaire pour vérifier le chargement et le rendu du VRM `heroine-v1.vrm` dans Three.js, **sans toucher au jeu Mine Code ni au dépôt Mazat**.

## Versions utilisées

| Élément | Version |
|---|---|
| Three.js | **0.187.0** (r187), build npm non minifié |
| `GLTFLoader` | addon Three.js 0.187.0 |
| `OrbitControls` | addon Three.js 0.187.0 |
| `@pixiv/three-vrm` | **3.7.0** (`three-vrm.module.min.js`) |
| VRM | `heroine-v1.vrm`, VRM 1.0 |

## Fichier VRM

- Source : `E:\Perso\minecode\mazat\exports\heroine-v1-dUuGF1\heroine-v1.vrm`
- Copie : `E:\Perso\minecode\.tmp\vrm-test\heroine-v1.vrm`
- Taille : **27 656 576 octets**
- SHA-256 : `7C024329C6888C11D863F4D365B913BCFF02123E5BBAD788EBAE243DE5AEE133`

## Lancement

Depuis PowerShell :

```powershell
cd E:\Perso\minecode\.tmp\vrm-test
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

Puis ouvrir :

```
http://127.0.0.1:8773/vrm-test.html
```

Alternative manuelle :

```powershell
py -m http.server 8773 --bind 127.0.0.1 --directory E:\Perso\minecode\.tmp\vrm-test
```

Le serveur HTTP est nécessaire : les modules ES et le `fetch` du VRM ne fonctionnent pas en `file://`.

## Contenu

| Fichier | Rôle |
|---|---|
| `vrm-test.html` | Page de test, import map |
| `main.js` | Scène, chargement VRM, caméra orbitale, diagnostics |
| `styles.css` | Interface du prototype |
| `serve.ps1` | Serveur local Python |
| `heroine-v1.vrm` | Copie de travail du VRM |
| `vendor/three/` | Three.js 0.187.0 + addons + licence MIT |
| `vendor/three-vrm/` | three-vrm 3.7.0 + licence MIT |
| `.deps/` | Archives npm et paquets extraits (peut être supprimé après test) |

## Contraintes respectées

- `vrm.update(delta)` appelé à chaque image.
- `frustumCulled = false` sur tous les maillages skinnés.
- Pas de `rotateVRM0` (VRM 1.0, orientation +Z).
- Aucune optimisation destructive (`removeUnnecessaryVertices`, `combineSkeletons` non appelés).
- Matériaux MToon conservés.
- Aucun branchement à `lib/index.js`, `lib/scene3d.js`, `js/app.js` ou au dépôt Mazat.

## Contrôles

- Souris : orbite, molette de zoom, clic droit de déplacement.
- Boutons : Face, Trois-quarts, Profil, Dos, Réinitialiser.
- Cases : rotation automatique, grille, axes.
- Le panneau de diagnostic affiche les versions, le temps de chargement, les meshes, matériaux, sommets, triangles, la boîte englobante et les statistiques GPU.

## Notes

- Le VRM ne contient **aucune animation intégrée**. Le prototype ajoute un idle procédural léger : respiration discrète du torse et clignements via l’expression VRM `blink`. Il peut être désactivé dans les contrôles.
- La pose des bras reste celle du VRM source (T-pose) : leur abaissement sera traité séparément après inspection des axes et amplitudes des os, pour éviter une torsion incorrecte du rig.
- Les textures sont embarquées dans le GLB ; aucun fichier de texture externe n'est nécessaire.
- Le prototype est isolé sous `E:\Perso\minecode\.tmp\vrm-test`. Les dépôts `activites` et `mazat` ne sont pas modifiés.
