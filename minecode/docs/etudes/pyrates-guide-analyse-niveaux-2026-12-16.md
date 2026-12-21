# Analyse du guide pédagogique Pyrates, niveau par niveau

Source : guide pédagogique Pyrates (py-rates.fr, version FR, 14 pages, 9 niveaux). Analyse du 16 décembre 2026, à comparer avec LutinCode (`lutincode/levels/`).

## 1. Principes communs du guide

- Chaque niveau introduit une ou deux notions. Les notions sont listées sous « Notions en jeu », avec un élément d'aide (exemple de fonction, mémo Python).
- Le guide donne l'objectif, les fonctions disponibles et une contrainte de lignes. Il donne aussi la solution attendue, en code.
- **Ce qui rend la notion nécessaire** : la valeur utile change à chaque partie (aléatoire), et une mauvaise valeur fait perdre et recommencer le niveau (pics, pieuvre, chute, coconut manqué). Un programme à valeur fixe échoue.
- Les pièges sont visibles et lisibles : un perroquet annonce le danger (niveau 5), une bouteille indique la hauteur (niveau 4), une pancarte indique le nombre (niveau 3).

## 2. Niveaux du guide

| Niveau | Objectif | Fonctions | Lignes max | Notions introduites | Ce qui impose la notion |
|---|---|---|---|---|---|
| 1 | Ramasser la clé, ouvrir le coffre | avancer, droite, gauche, ouvrir | 10 | fonction sans argument ni retour ; `for` sans variable, une instruction | Parcours de 16 cases : une boucle est plus courte |
| 2 | Idem, tonneaux et pots | + sauter, coup | 14 | `for` sans variable, plusieurs instructions | Motif répété 6 fois, puis 9 fois |
| 3 | Cadenas à deux portes | entrer_nombre(nombre), ecouter_nombre(), ouvrir | 14 | fonction avec argument, fonction avec retour, variable, `for` | Le nombre est écrit sur une pancarte, à passer à la fonction ; le second est gardé dans une variable |
| 4 | Trois piles de hauteur aléatoire | avancer, sauter_hauteur(hauteur), lire_nombre(), ouvrir | 12 | retour sans argument ; variable modifiée à chaque tour ; `for` | Hauteur lue sur une bouteille, différente à chaque partie ; une mauvaise valeur fait tomber dans le piège |
| 5 | Pont à 7 planches : pieuvre (bas) ou mouette (haut), aléatoires | avancer, sauter, ramper, ecouter_chaine(), ouvrir | 11 | chaîne de caractères ; `if` / `else` ; test d'égalité ; `for` avec `if` imbriqué | Le perroquet annonce le danger ; une mauvaise action fait perdre |
| 6 | Caisses de hauteur aléatoire, plateforme haute | avancer, sauter, sauter_haut, mesurer_hauteur(), ouvrir | 14 | retour sans argument ; `if` / `elif` / `else` à trois branches | Hauteur mesurée devant soi à chaque case |
| 7 | Piliers de hauteur croissante | avancer, sauter_hauteur(hauteur), ouvrir | 4 | variable de boucle à partir de 0 | Le compteur devient la hauteur du saut : `for compteur in range(6): sauter_hauteur(compteur)` |
| 8 | Séries de noix de coco à droite puis à gauche, de plus en plus loin | tourner, tirer(distance), ouvrir | 5 | variable de boucle à partir de 2 ; fonction avec argument | `for compteur in range(2, 9): tirer(compteur)`, puis tourner et tirer sur le coffre |
| 9 | Nuit : tonneau à solidité aléatoire, pots et coffre aléatoires ; **limite d'huile** | avancer, gauche, droite, coup, detecter_obstacle(), ouvrir | selon l'huile | booléen ; variable de type booléen ; `while` non borné | Une boucle `while` s'arrête quand `detecter_obstacle()` devient faux ; l'huile limite les actions inutiles |

## 3. Ce qui fait la qualité du guide

1. **La valeur change d'une partie à l'autre** (niveaux 4, 5, 6, 9) : une valeur fixe ne peut pas réussir.
2. **Une mauvaise valeur est sanctionnée** : chute, pieuvre, coup manqué. Il n'existe donc pas de « solution qui passe par hasard ».
3. **Le compteur est la valeur utile** (niveaux 7 et 8) : la progression est dans la formule, pas dans la répétition.
4. **Une limite de ressource** (niveau 9, l'huile) oblige à écrire une boucle plutôt qu'une série d'actions.
5. **Une notion à la fois, avec un exemple d'aide** : chaque niveau nomme les fonctions et donne un exemple (`entrer_nombre(123)`, `tirer(3)`), et renvoie au mémo.

## 4. Comparaison avec LutinCode

| Pyrates | LutinCode | Écart |
|---|---|---|
| 1 (`for` sans variable, une instruction) | Niveau 1 « Le long chemin » | Équivalent |
| 2 (`for`, plusieurs instructions, coup) | Niveaux 2 et 10 | Équivalent |
| 3 (argument, retour, variable) | Niveaux 3 et 4 | Équivalent ; la pancarte joue le rôle du cadenas |
| 4 (variable modifiée dans la boucle) | Niveau 5 | **Écart** : hauteurs fixes (1, 2, 3) ; une valeur fixe de 3 réussit (30/30) |
| 5 (chaîne, if/else, égalité) | Niveau 6 (version entière) | Écart volontaire (pas de chaîne) ; **mur fixe à 4 réussit (30/30)** |
| 6 (if/elif/else, trois cas) | Niveau 7 | **Écart** : un saut fixe de 2 réussit (30/30) |
| 7 (compteur depuis 0, hauteur = compteur) | Niveau 8 (`sauter(i + 1)`) | **Écart** : hauteurs 1 à 4 fixes ; un saut fixe de 4 réussit (30/30) |
| 8 (compteur depuis 2, distance) | Niveau 9 | **Écart** : hauteurs 2 à 5 fixes ; un saut fixe de 5 réussit (30/30) |
| 9 (while, booléen, huile) | Niveau 11 | **Écart** : pas de limite d'huile ; pile lue sur la pancarte, mais un saut fixe de 5 réussit (30/30) |

## 5. Causes des écarts

- **Pas de sanction** : dans LutinCode, un saut trop haut ou trop bas ne coûte rien. C'est la cause de tous les contournements relevés (niveaux 4 à 9 et 11).
- **Valeurs trop faibles par rapport au saut possible** : les hauteurs de nos obstacles restent sous le saut maximal de 5, donc une valeur constante les franchit toujours.
- **Pas de notion aléatoire pour les niveaux 5, 8 et 9** : les hauteurs et les distances sont fixes.

## 6. Pistes de correction

1. **Moteur : sanction de chute** (le plus fidèle au guide). Une mauvaise hauteur de saut mène à une case piège, puis au recommencement du niveau.
2. **Cartes : valeurs qui obligent à lire ou compter**, par exemple des hauteurs aléatoires plus grandes que le saut fixe, ou une seconde contrainte qui ne peut être franchie qu'avec la bonne valeur.
3. **Niveau 9 (huile)** : ajouter une limite de ressource, pour pousser à écrire une boucle `while`.
4. **Niveaux 7 et 8** : formuler le compteur comme valeur utile (la hauteur ou la distance dépend du compteur), comme le guide.

## 7. Points à décider

- Ajouter la sanction de chute au moteur (option 1), ou seulement changer les cartes (option 2) ?
- Autoriser `sauter(0)` comme le guide (niveau 7 Pyrates utilise `compteur` à partir de 0), ou garder l'interdiction actuelle ?
- Ajouter une limite d'huile au niveau 9, ou la laisser hors programme ?

## 8bis. Architecture visuelle des niveaux (captures du guide)

Le guide présente un jeu de plateforme à plusieurs étages, et non un chemin à plat. Description niveau par niveau, d'après les captures :

- **Niveau 1** : le pirate démarre sur un rocher haut à gauche ; la clé est sur une plateforme plus basse ; le coffre est à droite, sur une plateforme. Il faut descendre, puis remonter. Des cubes de sable et neige forment la plateforme, la mer est en dessous.
- **Niveau 2** : des tonneaux posés sur une rangée haute, des pots dans une fosse basse ; une plateforme inférieure à rejoindre après des sauts.
- **Niveau 3** : une grotte souterraine avec des trappes à pics, une corde verticale, un squelette ; le coffre est au bout d'un couloir.
- **Niveau 4** : des caisses empilées sur trois colonnes au-dessus de la mer, des bouteilles posées sur l'eau, une grotte à gauche.
- **Niveau 5** : une passerelle en bois sur pilotis au-dessus de la mer ; le perroquet vole au-dessus du pirate.
- **Niveau 6** : des caisses empilées sur des plateformes, plusieurs hauteurs, au-dessus de la mer.
- **Niveau 7** : une grotte avec des piliers de hauteur croissante, à côté d'un escalier de caisses et de tonneaux.
- **Niveau 8** : décor de palmiers, le pirate sur un pilier au-dessus d'une fosse, des noix de coco au sol.
- **Niveau 9** : nuit, lanterne, tonneau central, pots au sol.

**Différences avec LutinCode**
1. Le lutin ne marche que sur une ligne (la ligne 9) ; Pyrates a des plateformes à plusieurs hauteurs.
2. Sous la ligne 9, tout est solide : pas de fosse, pas de mer, pas de chute dans le vide.
3. `descendre()` existe mais aucun niveau ne l'utilise.
4. Les décors sont des scènes (grotte, mer, nuit) avec des éléments animés (perroquet, mouette, lanterne).

**Ce qu'il faudrait ajouter**
- Des cases vides sous la ligne 9, et une chute dans le vide qui fait perdre le niveau.
- Des plateformes à plusieurs hauteurs, avec des niveaux où il faut descendre ou monter pour atteindre le coffre.
- Des colonnes et piliers verticaux, avec leurs sprites.
- Pour le visuel : des scènes en grotte, en mer et en nuit, déclinées en thème Noël (grotte de glace, rivière gelée, nuit d'hiver).

## 8. Limites de cette analyse

- Analyse faite sur les pages du guide telles qu'affichées dans le PDF. Certaines lignes de code des niveaux 2, 3 et 9 sont petites ; leur détail doit être relu sur la page.
- Les mécaniques de sanction (pics, chute) sont décrites d'après les images et les textes du guide, non d'après le moteur de Pyrates.

## 9. Décisions prises (16 décembre 2026)

- **Sanction de chute** : un `sauter(n)` doit avoir la hauteur de l'obstacle juste devant (mesuré comme `mesurer_hauteur()`). Sinon le lutin tombe dans un trou et le niveau recommence. S'il n'y a pas d'obstacle, tout saut est libre.
- **`sauter(0)`** : reste interdit dans le moteur ; le niveau 8 utilise `sauter(i + 1)`.
- **Pas de limite d'huile** : la notion n'est pas retenue dans notre jeu.
- **Blocs** : la boîte à outils ne montre que les blocs propres au jeu que le niveau donne (`fonctions_disponibles`). Chaque niveau ne garde que les fonctions que ses solutions utilisent (`reculer`, `descendre`, `attendre` et `print` retirés) ; « lire le panneau » est retiré du mode Blocs.
- **Résultat** : toutes les solutions (Python et Blocs) gagnent sur 30 cartes. Les variantes à valeur fixe ne gagnent plus que par hasard : niveaux 5, 8 et 9 : 0/30 ; niveaux 4, 7 et 11 : environ 1 partie sur 4 ; niveau 6 : environ 1 partie sur 2, car la hauteur du mur n'a que deux valeurs possibles.
