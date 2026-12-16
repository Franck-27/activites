# LutinCode — Cahier des charges des graphismes (à donner à une IA de génération d'images)

## 1. Contexte

LutinCode est un jeu de plateforme en **pixel art** pour des élèves de 2nde (Python) et de 3e (blocs).
Un lutin avance case par case dans un village de Noël **imaginaire**. Les graphismes doivent être cohérents
entre eux : même style, même échelle, même lumière. Ils seront affichés côte à côte à l'écran.

**Interdits absolus** : aucune référence chrétienne (pas de crèche, d'ange, d'église, de nativité, de croix, de l'étoile de Bethléem sous forme religieuse).
Thème autorisé : sapins, guirlandes, paquets, bûches, flocons, aurore boréale, renne, neige, glace, atelier de lutins.

## 2. Règles de style (à appliquer à tous les fichiers)

- **Pixel art** net : aucun flou, aucun dégradé lisse, aucun anticrénelage. Chaque pixel est visible.
- **Palette limitée** : 32 couleurs au maximum sur l'ensemble des graphismes, avec des tons communs.
- **Contour sombre de 1 pixel** autour des objets (pas de contour noir pur : teinte foncée de la palette).
- **Lumière venant du haut à gauche** : face supérieure claire, face droite et dessous plus sombres.
- **Fond transparent** pour tous les sprites (PNG avec canal alpha). Aucun fond blanc ou coloré.
- Les formats et tailles ci-dessous sont **impératifs** : le moteur les attend.

Référence de style : les fichiers `lutin_m_idle_01.png`, `coffre_ferme.png`, `pile_paquets_01.png` et `buche_01.png`
sont **les bons exemples**. Tout nouveau fichier doit leur ressembler (même niveau de détail, même contour).

## 3. Liste des fichiers

Chemins relatifs à `assets/`. État : **OK** = garder, **REMPLACER** = à refaire, **CRÉER** = absent. (Les graphismes ci-dessous ont été intégrés depuis les générations Gemini ; la liste à jour est celle-ci.)

| Fichier | Taille | État | Rôle |
|---|---|---|---|
| `sprites/lutin_m/*.png`, `sprites/lutin_f/*.png` | 60 × 60 | OK | Lutin, 2 variantes |
| `sprites/coffre/coffre_ferme.png`, `coffre_ouvert.png` | 60 × 60 | OK | Coffre à cadeaux |
| `sprites/obstacles/bloc_neige_01.png` | 60 × 60 | OK | Bloc de neige, extérieur (niveaux 3, 4, 6 et 9) |
| `sprites/obstacles/caisse_bois_01.png` | 60 × 60 | OK | Caisse en bois, intérieur (niveaux 5, 7 et 8) |
| `sprites/obstacles/buche_01.png` | 60 × 60 | OK | Bûche (niveau 2) |
| `sprites/obstacles/flocon_01.png` | 60 × 60 | OK | Flocon (plateforme ; non utilisé dans les niveaux actuels) |
| `sprites/obstacles/buisson_houx_01.png` | 60 × 60 | OK | Buisson de houx à couper (niveaux 10 et 11). Silhouette recadrée, base posée en bas de la case |
| `sprites/obstacles/ronces_01.png` | 60 × 60 | INUTILISÉ | Ronces, non utilisées pour l'instant |
| `sprites/obstacles/guirlande_01.png` | 60 × 60 | ANCIEN | Ancienne guirlande, plus utilisée (conservée) |
| `sprites/obstacles/carte_01.png` | 60 × 60 | OK | Panneau décoratif (non utilisé dans les niveaux actuels) |
| `sprites/obstacles/glace_mur_01.png` | 60 × 60 | ANCIEN | Ancien bloc de glace, conservé mais plus utilisé par les niveaux |
| `sprites/obstacles/sol_neige_01.png` | 60 × 60 | **REMPLACER** (ou garder si le style suit) | Sol du village. Doit se raccorder à gauche et à droite (tuile répétable). |
| `sprites/obstacles/sol_atelier_01.png` | 60 × 60 | OK | Sol de l'atelier (planches de bois), pour les niveaux 5, 7 et 8. Répétable à gauche et à droite. |
| `sprites/obstacles/panneau_01.png` | 60 × 60 | OK | Panneau en bois (poteau + planche vierge) pour les niveaux 4 et 11. Le texte est ajouté par le jeu : la planche doit rester vide. |
| `sprites/sapin/sapin_geant.png` | 240 × 240 | **REMPLACER** (facultatif) | Sapin géant de la fin. Actuel : trop fin et de style différent. |
| `backgrounds/foret_sapins/foret_sapins.png` | 960 × 600 | OK | Niveaux 1, 2 et 3 |
| `backgrounds/chemin_glace/chemin_glace.png` | 960 × 600 | OK | Niveaux 4, 6 et 9 |
| `backgrounds/atelier/atelier.png` | 960 × 600 | OK | Niveaux 5, 7 et 8 |
| `backgrounds/village_neige/village_neige.png` | 960 × 600 | OK | Niveaux 10 et 11 |

## 4. Règles pour les décors (très importantes)

Le décor est affiché **derrière une grille de 16 × 10 cases de 60 px**, sous une barre de titre de 40 px.

- Taille : **960 × 600 px**.
- Dessiner à **240 × 150 px**, puis agrandir **× 4 sans lissage** (ainsi tout est en gros pixels, comme les sprites).
- **Le sol est dans les 60 px du bas** : la surface sur laquelle marche le lutin doit être une bande horizontale
  située **exactement** dans les 60 px du bas de l'image (rangée 9 de la grille). Au-dessus, le lutin doit avoir
  de la place : l'horizon se situe vers les deux tiers de la hauteur.
- Les zones de la grille (y compris le bas) ne doivent pas contenir de texte, de personnage ni d'élément important :
  le décor est un fond, pas un objet de jeu.
- Pas de personnage humain, pas de texte, pas de logo.
- Ambiance chaleureuse et lisible (contrastes suffisants pour un vidéoprojecteur).
- Les décors ne doivent **pas** être photoréalistes ni peints : ils doivent être en pixel art comme les sprites.

## 5. Prompts prêts à l'emploi (en anglais, à compléter pour chaque fichier)

Préambule à coller au début de **chaque** demande :

> Pixel art, retro platformer game style, strict 32-color palette shared across all assets, sharp pixels,
> no anti-aliasing, no blur, no smooth gradients, 1-pixel dark outline, light coming from the top left,
> Christmas fantasy winter village, no religious symbols. Same style as the reference images provided.

Par fichier :

- **glace_mur_01.png** (60×60, transparent background): "Pixel art block of blue ice, 1-pixel dark blue outline, pale highlight on the top-left edge, a few cracks and snow dots on top, square tile, fully opaque, no gloss, no smooth gradient."
- **sol_neige_01.png** (60×60, seamless left and right): "Pixel art ground tile, snowy top layer with small bumps, dark stone and frozen earth below, seamless horizontally so tiles can repeat side by side, no outline on the left and right edges."
- **sol_atelier_01.png** (60×60, seamless left and right): "Pixel art wooden floor tile, warm brown planks with visible grain and nail dots, seamless horizontally, same outline and light as the other tiles."
- **panneau_01.png** (60×60, transparent background): "Pixel art wooden signpost: a small wooden board with a blank cream-colored face, held by a single wooden post standing on the bottom edge of the image, same outline and light as the other sprites. The board face must stay empty (no text, no drawing)."
- **sapin_geant.png** (240×240, transparent background): "Pixel art giant decorated Christmas fir tree, snowy branches, colorful baubles and a golden star on top, thick dark outline, standing on a small snow mound at the bottom, same palette as the other sprites."
- **foret_sapins.png** (960×600 final, drawn at 240×150 then scaled × 4): "Pixel art winter forest at night, tall snowy pine trees, faint aurora borealis in the sky, the ground band occupying the bottom 60 pixels of the image as a snow path, horizon at two-thirds of the height, no text, no characters."
- **chemin_glace.png** (960×600 final): "Pixel art frozen ice path at night, starry sky, blue ice cliffs on both sides, the ice path as a flat band in the bottom 60 pixels, no characters, no text."
- **atelier.png** (960×600 final): "Pixel art cozy elves workshop interior, wooden beams, fireplace, shelves with toys, gift boxes, garlands, the wooden floor as a flat band in the bottom 60 pixels, no characters, no text."
- **village_neige.png** (960×600 final): "Pixel art snowy winter village at dusk, wooden houses with lit windows, a small Christmas tree, the snowy street as a flat band in the bottom 60 pixels, no characters, no text."

## 6. Contrôle avant d'intégrer

1. Mettre les nouveaux fichiers dans les dossiers indiqués, avec exactement les mêmes noms.
2. Ouvrir la page : chaque niveau doit avoir une surface de marche nette en bas de l'écran.
3. Vérifier qu'aucun élément ne déborde sur la grille de manière gênante.
4. Vérifier que les tuiles de sol se raccordent sans couture visible.
5. Vérifier que les décors ne contiennent ni personnage, ni texte, ni symbole religieux.
