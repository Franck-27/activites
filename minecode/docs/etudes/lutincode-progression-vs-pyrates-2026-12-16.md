# LutinCode — progression comparée au guide pédagogique Pyrates

Mise à jour : 16 décembre 2026 (commit `1b8eabe` du dépôt `Franck-27/activites`, dossier `lutincode/`).

Source : guide pédagogique Pyrates (version FR, 9 niveaux).
Objectif : reprendre la logique de progression (une notion nouvelle par niveau, consignes sans solution, fonctions visibles), sans copier niveaux, textes ni graphismes.

## 1. Notions de Pyrates (d'après le guide)

| Niveau Pyrates | Notion introduite |
|---|---|
| 1 | Fonction sans argument ; `for` sans variable, une seule instruction |
| 2 | `for` sans variable, plusieurs instructions ; action `coup` |
| 3 | Fonction avec argument ; fonction avec retour ; variable |
| 4 | Variable modifiée à chaque tour de boucle |
| 5 | Chaîne de caractères ; `if` / `else` ; `for` avec un `if` |
| 6 | `if` / `elif` / `else` sur un entier |
| 7 | Variable de boucle à partir de 0 |
| 8 | Variable de boucle à partir de 2 |
| 9 | Booléen ; `while` ; `detecter_obstacle` |

## 2. LutinCode aujourd'hui (11 niveaux)

Règle de décor : les décors extérieurs (forêt, glace, village) utilisent les **blocs de neige** ou les **buissons** ; les décors d'intérieur (atelier) utilisent les **caisses en bois**.

| Niveau | Titre | Notion | Équivalent Pyrates |
|---|---|---|---|
| 1 | Le long chemin | `for` sans variable, une seule instruction | 1 |
| 2 | Les bûches du village | `for` sans variable, plusieurs instructions | 2 |
| 3 | Les blocs de neige | argument de `sauter(n)` | 3 (argument) |
| 4 | La pile de blocs de neige | valeur renvoyée par `lire_pancarte()` | 3 (retour) |
| 5 | Les caisses qui montent | variable modifiée dans la boucle | 4 |
| 6 | Le mur de neige | `if` / `else` avec `mesurer_hauteur()` (entier) | 5 (version entière) |
| 7 | Les marches de caisses | `if` / `elif` / `else` | 6 |
| 8 | L'escalier de caisses | `for` avec compteur à partir de 0 (`sauter(i + 1)`) | 7 |
| 9 | Les marches de neige | `for` avec compteur à partir de 2 (`sauter(i)`) | 8 |
| 10 | Les buissons à couper | `for` avec une action (`couper()`) | 2 (action) |
| 11 | Le chemin du sapin géant | `while` avec fonction booléenne `devant_est_buisson()` | 9 |

## 3. Écarts volontaires avec Pyrates

- Pas de chaîne de caractères : LutinCode reste sur les entiers et les booléens (niveau 6 en version entière).
- Pas de définition de fonction : comme Pyrates, seul l'appel est travaillé.
- Le compteur à partir de 0 (niveau 8) utilise `sauter(i + 1)` : `sauter(0)` n'est pas une hauteur valable dans le moteur.

## 4. Ce qui est fait

- Progression alignée sur Pyrates pour les notions : boucle à une instruction ajoutée (niveau 1), compteur à partir de 2 ajouté (niveau 9), `elif` avant le compteur.
- Décors cohérents : neige dehors, caisses dedans.
- Blocs de neige, caisses et buissons dessinés pleine case : les piles sont continues et reposent sur le sol.
- Obstacles dessinés uniquement par des images (le code de rendu n'en dessine plus).
- Vérification : chaque niveau résolu par sa solution d'exemple sur 30 graines (tests Python et JS passent).

## 5. Ce qui reste à faire

- Vérifier visuellement les niveaux 8, 10 et 11 dans le navigateur après la renumérotation.
- Mettre à jour `docs/brief-assets.md` avec la nouvelle numérotation.
- Relecture pédagogique avec des élèves.

## 6. Points de vigilance

- Ne pas reprendre les textes, niveaux ni graphismes de Pyrates ; seule la logique de progression est reprise.
- L'application ne collecte aucune donnée personnelle ; ce point doit rester vrai.
