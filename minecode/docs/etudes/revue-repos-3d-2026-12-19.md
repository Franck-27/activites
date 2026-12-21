# Revue de dépôts 3D (Three.js) pour Mine Code — 19/12/2026

Objectif : repérer ce qui peut servir à la branche `three-version` de Mine Code (rendu 3D orthographique, modèles gratuits CC0 Kenney).

**Décision importante (19/12/2026) : la version finale de Mine Code utilisera un style plus réaliste que Kenney.** Kenney (style cartoon) ne sert qu'au prototypage. Les assets finaux devront être réalistes, gratuits, et compatibles avec les textures PBR (normal, roughness, occlusion), que `js/glb.js` ne lit pas encore.

## Licences

| Dépôt | Licence | Remarque |
|---|---|---|
| marginsystems/the-lost-storm | MIT | three 0.186.1 |
| dai-studio/ex-baron | BSD-2-Clause | three ^0.170.0 ; garder la mention de copyright si on copie du code |
| StarKnightt/valley-ride | MIT | three ^0.187.0 (même version que notre `vendor/three`) |
| lauramionel/cayley-flight-simulator | MIT | JS pur, pas de Three.js dans package.json |
| Luciansvon/ThreeJS-modeling-skill | MIT | génération procédurale d'assets |
| WhyTan00/openassets-3d | MIT | registre de composants 3D en code, three ^0.187.0 |

## Sélection

### À utiliser maintenant
1. **valley-ride — `.github/workflows/pages.yml`** : workflow GitHub Pages qui build et déploie `dist/` à chaque push. C'est ce qu'il faut pour que la branche `three-version` soit testable dans un navigateur (et pour l'accès direct demandé pour `corriges.html`). Déploiement à adapter : branche `three-version` au lieu de `main`.
2. **valley-ride — approche animation** : `AnimationMixer` et pistes par nœud, comme dans notre lecteur GLB (`js/glb.js`). Même version de Three.js que la nôtre.
3. **ex-baron — panneau de réglage `?debug`** (lil-gui, retiré en production via `import.meta.env.DEV`) : pratique pour régler la lumière et les effets sans republier. Tests vitest de déterminisme : idée reprise pour tester la bibliothèque `js/effets.js`.

### À garder pour plus tard
4. **the-lost-storm — `src/three-kit/`** (ombres, optimisation des passes d'ombre, tests dédiés) : utile seulement si le rendu ralentit (beaucoup de blocs ou plusieurs personnages). Trop lourd pour un prototype.
5. **ThreeJS-modeling-skill** : génération procédurale d'objets low-poly. Intéressant si Kenney ne fournit pas un objet précis (par exemple une porte ou un coffre). Pas nécessaire maintenant.

### Non retenus pour l'instant
- **cayley-flight-simulator** : simulateur de vol physique, sans rapport avec la grille de Mine Code.
- **openassets-3d** : composants 3D en code, style différent de Kenney ; pourrait servir plus tard pour des décors procéduraux.
- **the-lost-storm** (jeu complet) et **ex-baron** (jeu complet) : trop grands pour être repris tels quels ; on n'en prend que les idées ci-dessus.

## Prochaine action proposée
Ajouter un workflow Pages pour `three-version` (à faire après accord), puis appliquer le panneau de réglage à la scène 3D.
