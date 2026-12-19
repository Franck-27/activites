# Bibliothèque d'effets visuels

`lib/effets.js` regroupe les effets de rendu pour un canvas 2D. Elle ne dépend d'aucune
bibliothèque : on peut la copier telle quelle dans un autre jeu.

## Utilisation

```js
import { Effets } from "./lib/effets.js";

const fx = new Effets(ctx, { largeur: 1280, hauteur: 840 });

// Déclencher (les effets démarrent à l'instant donné, par défaut maintenant)
fx.secouer(8, 300);                 // secousse : force en pixels, durée en ms
fx.flasher(250);                    // éclair blanc sur toute la zone
fx.flasher(250, { couleur: "255, 80, 40", intensite: 0.4 });
fx.anneau(x, y, 96, 350);           // onde de choc qui s'élargit
fx.poussiere(x, y);                 // nuage bas, à l'atterrissage
fx.etincelles(x, y);                // petites étincelles qui retombent
fx.fumee(x, y);                     // fumée qui monte et s'élargit

// À chaque image, dans la boucle d'affichage :
function afficher(maintenant) {
  ctx.clearRect(0, 0, largeur, hauteur);
  ctx.save();
  const [dx, dy] = fx.decalage(maintenant);   // décalage de secousse
  ctx.translate(dx, dy);
  // ... dessin du jeu ...
  fx.dessiner(maintenant);                    // flashs, ondes, particules
  ctx.restore();
}
```

Les effets finis sont retirés automatiquement. `fx.vider()` supprime tous les effets
en cours (par exemple au changement de niveau).

## Accessibilité

Si le système demande de réduire les animations (`prefers-reduced-motion`), la
bibliothèque ne crée aucun effet. On peut forcer ce comportement avec l'option
`reduit: true`.

## Tests

```
npm run test:effets
```

Les tests couvrent la secousse, la trajectoire des particules (vitesse et gravité),
la désactivation, le retrait des effets finis et `vider()`. Le rendu lui-même se
vérifie dans le navigateur (voir la capture du niveau 8 après la dynamite).

## Idées reprises

Les effets s'inspirent de deux projets open source, sans en copier le code :

- [Eteru ThreeJS VFX](https://github.com/SunneV/Eteru-ThreeJS-VFX) (Apache 2.0) : empilement
  de couches d'effets et impacts qui s'estompent progressivement.
- [Susuki](https://github.com/Baylel-Games/susuki) (MIT) : mise à l'échelle par pixels entiers,
  principe qui guide aussi la taille de l'héroïne à 2×.

## Utilisation dans le jeu

- `js/render.js` crée une instance (`scene.fx`) et l'utilise pour :
  - la dynamite : secousse, éclair, onde de choc, étincelles et fumée au centre de la case ;
  - la collision avec un obstacle : petite secousse ;
  - l'atterrissage après une chute : poussière au pied du héros.
