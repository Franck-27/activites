# Recréation des niveaux LutinCode à partir du guide Pyrates

Décisions prises le 17 décembre 2026 :
- Les 11 niveaux actuels de LutinCode sont **remplacés** par 9 niveaux inspirés du guide Pyrates (les anciens restent dans l'historique git).
- **Toutes** les mécaniques du guide sont implémentées, y compris les sanctions (chute, pics, pieuvre, mouette, dynamite).
- Visuel : objets du **pack pixel Kenney (CC0)**, agrandis ×3, plus nos décors de Noël. Le pack hiver vectoriel de Kenney est écarté (style incompatible).
- `droite()` et `gauche()` **déplacent d'une case** sans changer d'orientation.
- Les dangers du niveau 5 sont **aléatoires et annoncés** par `ecouter_chaine()` (« bas » ou « haut »). Pas d'ennemis animés.
- `tirer(distance)` est **instantané** : la cible est atteinte à `distance` cases devant le pirate, sans projectile animé.

## 1. Fonctions à ajouter au moteur (noms du guide)

| Fonction | Rôle | Notion |
|---|---|---|
| `droite()`, `gauche()` | déplacer d'une case à droite ou à gauche | sans retour, sans argument |
| `coup()` | détruire ce qui est devant (pots, tonneau), `couper` existant peut servir de base | sans retour |
| `sauter_hauteur(h)` | sauter de h cases (existe comme `sauter(h)`, à renommer ou alias) | avec argument |
| `sauter_haut()` | saut plus haut, pour la plateforme supérieure du niveau 6 | sans argument |
| `entrer_nombre(n)` | entrer un code dans le cadenas devant soi | avec argument |
| `ecouter_nombre()` | le perroquet donne un nombre (aléatoire au niveau 3) | avec retour |
| `lire_nombre()` | lire le nombre écrit sur la bouteille devant soi | avec retour |
| `ecouter_chaine()` | le perroquet annonce « bas » ou « haut » | avec retour (chaîne) |
| `ramper()` | passer sous le danger « haut » | sans argument |
| `mesurer_hauteur()` | existe déjà | avec retour |
| `tourner()` | changer le côté de tir (niveau 8) | sans argument |
| `tirer(distance)` | tirer sur ce qui est à `distance` cases devant, dans le sens courant | avec argument |
| `detecter_obstacle()` | vrai s'il y a un obstacle devant | booléen |

Le niveau 9 n'a **pas de limite d'huile** (décision du 16 décembre).

## 2. Sanctions (perte et recommencement)

- Chute dans un trou (case V) : existant.
- Mauvaise hauteur de saut devant un obstacle : existant (règle de chute).
- Pics : case `P_` (pic) qui fait perdre si le pirate la touche.
- Mauvais code au cadenas : perte.
- Pieuvre (planche, danger bas) si le pirate ne saute pas ; mouette (danger haut) si le pirate ne rampe pas.
- Tir sur le second pirate (niveau 8) : perte.
- Dynamite (niveau 9) : coup donné sur la dynamite = explosion, perte.

## 3. Niveaux

| # | Objectif | Ce qui est aléatoire | Fonctions | Lignes max | Décor (pack pixel + nos décors) |
|---|---|---|---|---|---|
| 1 | clé puis coffre | rien | avancer, droite, gauche, ouvrir | 10 | village (sol de neige) |
| 2 | clé, tonneaux à sauter, pots à détruire | rien | avancer, droite, gauche, sauter, coup, ouvrir | 14 | village, caisses et tonneaux |
| 3 | deux cadenas : le premier avec le nombre du panneau, le second avec celui du perroquet | nombre du perroquet | avancer, entrer_nombre, ecouter_nombre, ouvrir | 14 | grotte de glace, pics au sol |
| 4 | trois piles de caisses, hauteur lue sur une bouteille | hauteur des piles | avancer, sauter_hauteur, lire_nombre, ouvrir | 12 | chemin de glace, piles de caisses |
| 5 | ponton de 7 planches : pieuvre en bas, mouette en haut | danger de chaque planche | avancer, sauter, ramper, ecouter_chaine, ouvrir | 11 | ponton en bois au-dessus de l'eau gelée |
| 6 | caisses sur plateforme haute, avec piques | hauteur des caisses | avancer, sauter, sauter_haut, mesurer_hauteur, ouvrir | 14 | plateformes enneigées |
| 7 | piliers de hauteur croissante | aucun | avancer, sauter_hauteur, ouvrir | 4 | piliers de glace |
| 8 | tirer sur les noix de coco (séries droite puis gauche), ne jamais viser le second pirate | séries | tourner, tirer, ouvrir | 5 | forêt, noix de coco (boules de neige) |
| 9 | nuit : tonneau à solidité aléatoire, pots, coffre aléatoire, dynamite | solidité, pots, coffre | avancer, gauche, droite, coup, detecter_obstacle, ouvrir | sans limite d'huile | nuit d'hiver |

Pour chaque niveau aléatoire, je vérifierai que le programme fixe perd sur une partie d'au moins quatre tirages (même critère que les niveaux actuels).

## 4. Résolution des niveaux, dans l'ordre

1. Moteur : `droite`, `gauche`, `coup`, `sauter_hauteur`, `sauter_haut`, `ramper`, `detecter_obstacle`, pics. Tests unitaires.
2. Niveaux 1, 2, 4, 6, 7 (mécaniques déjà en place ou simples).
3. Niveaux 3, 5 (lecture de nombre et de chaîne, sanctions associées).
4. Niveau 8 (tir et tourner).
5. Niveau 9 (dynamite et détection d'obstacle).
6. Mode Blocs : un bloc Scratch pour chaque nouvelle fonction, même couleur que sa catégorie.
7. Visuels : objets du pack pixel, agrandis ×3, dans les cases.

## 5. État

- Décisions prises : oui.
- Moteur (phase 1, commit 4b86395) : fait. Fonctions ajoutées, sanctions, objets du niveau (`levels.objets`), 27 tests dans `tests/python/test_pyrates_fonctions.py`. Symboles ajoutés : W planche, Q pot, K tonneau, Z dynamite, A cadenas, O noix de coco, R second pirate.
- Rendu (images des nouveaux symboles) : pas commencé.
- Blocs : pas commencé.
- Niveaux : pas commencés. Prochaine étape : phase 2 (niveaux 1, 2, 4, 6, 7).
