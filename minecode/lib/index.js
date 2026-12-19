/**
 * Bibliothèque unifiée de Mine Code.
 *
 * Point d'entrée unique : `import { ... } from "./lib/index.js"`.
 *
 * - Effets 2D (canvas) : Effets, animationsReduites, decalageSecousse, positionParticule
 * - Rendu 3D (Three.js) : Scene3D
 * - Chargement de modèles GLB : chargerGlb, lireGlb
 * - Catalogue des ressources (modèles, teintes, licences) : ressources.js
 *
 * Les fichiers restent séparés pour être testés et lus facilement ; ce fichier ne fait
 * que les regrouper.
 */
export {
  Effets,
  animationsReduites,
  decalageSecousse,
  positionParticule,
} from "./effets.js";
export { Scene3D } from "./scene3d.js";
export { chargerGlb, lireGlb } from "./glb.js";
export * as ressources from "./ressources.js";
