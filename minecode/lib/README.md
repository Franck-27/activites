# Bibliothèque de Mine Code

Un seul point d'entrée : `lib/index.js`.

```js
import { Effets, Scene3D, chargerGlb, ressources } from "./lib/index.js";
```

## Contenu

| Fichier | Rôle |
|---|---|
| `effets.js` | Effets 2D sur canvas : secousse, flash, anneau, particules (poussière, étincelles, fumée). Respecte « réduire les animations ». Voir `docs/effets.md`. |
| `scene3d.js` | Rendu 3D Three.js en vue orthographique : blocs, héros, lumière, ombres. Interface proche de `Scene` (`js/render.js`). |
| `glb.js` | Lecteur GLB minimal (sans GLTFLoader) : géométrie, UV, textures, matériaux PBR de base, animations. |
| `ressources.js` | Catalogue : modèle de chaque case, teintes, échelle, personnage, licences. |
| `index.js` | Regroupe les exports ci-dessus. |

## Utilisation du rendu 3D

```js
const scene = new Scene3D(canvas);
await scene.chargerModeles();          // charge les GLB (blocs et personnage)
scene.setNiveau({ map: niveau.map });  // construit le niveau
scene.setPose({ x, y });               // place le héros (déclenche « walk » si déplacement)
requestAnimationFrame((t) => scene.dessiner(t)); // boucle de rendu
```

## Changer de style (version finale réaliste)

Tout ce qui décrit le visuel est dans `ressources.js` :
- `MODELES_CASES` : quel fichier 3D pour chaque lettre de la carte ;
- `TEINTES_CASES` : teinte de chaque type de case ;
- `PERSONNAGE` et `DOSSIERS` : emplacements des fichiers.

Les lettres de la carte (`G`, `M`, `Z`…) ne changent pas. Le lecteur `glb.js` ne lit pas
encore les cartes de normales, de rugosité et d'occlusion : il faudra l'étendre pour un rendu réaliste.

## Tests

```
npm run test:effets   # effets 2D
npm run test:lib      # catalogue (fichiers présents, licences) et lecteur GLB
npm test              # tous les tests
```
