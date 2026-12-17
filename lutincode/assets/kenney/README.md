# Ressources Kenney (CC0 1.0)

Toutes ces ressources viennent de kenney.nl et sont sous licence CC0 1.0 : domaine public, utilisation libre, sans attribution obligatoire. Chaque dossier contient le `License.txt` d'origine.

Les fichiers sont des planches (spritesheets) ou des tuiles regroupées (`*_packed.png`), avec des atlas XML quand ils existent. Les dossiers `Tiles/` individuels de chaque pack ne sont pas copiés, pour limiter le nombre de fichiers.

## Choix par style

| Dossier | Style | Contenu principal | Remarque |
|---|---|---|---|
| `pixel-platformer-farm/` | Pixel 18 px | Foin, citrouilles, clôtures, seau, plantes | Planche à numéroter (16 colonnes) |
| `pixel-platformer-industrial/` | Pixel 18 px | Fûts, chaînes, tuyaux, panneaux, lampes | Fûts = tonneaux possibles |
| `pixel-platformer-food/` | Pixel 18 px | Bouteilles, verres, pains, bonbons | Bouteilles = niveau 4 |
| `pixel-platformer-blocks/` | Pixel 18 px | Quatre textures : marbre, roche, sable, pierre | Parois de trous, grottes |
| `platformer-art-pixel/` | Pixel 18 px | Grand ensemble de tuiles | Très riche, à parcourir |
| `new-platformer-1.1/` | Pixel, à confirmer | Tuiles, personnages, ennemis, décors | Atlas XML nommés |
| `platformer-pack-remastered/` | Lisse, 128 px | Clés, cadenas, bombe, planches, pics, sol neige | À réduire à 60 px |
| `jumper/` | Vectoriel ou PNG | Pics, ressorts, sol bois, objets | Atlas XML nommé |
| `background-elements-remastered/` | Décor haute résolution | Arbres enneigés, rochers, fond | Décor |
| `foliage/` | Vectoriel | Buissons, arbres, plantes | Décor |
| `generic-items/` | Icônes colorées | Objets génériques | À examiner |
| `scribble-platformer/` | Dessin à la main | Clé, coffre, caisse, pics, pont | Style à éviter avec le pixel |

Les atlas XML listent les noms des sprites (`keyYellow`, `lockYellow`, `bomb`, `bridgeA`, `boxCrate`, `spikes`, etc.). Pour les packs sans XML, la numérotation des tuiles est décrite dans `Tilesheet.txt`.
