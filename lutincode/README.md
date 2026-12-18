# LutinCode

Un jeu sérieux de plateforme pour apprendre à programmer, dans un village de Noël imaginaire.
Le joueur guide un lutin case par case et écrit son programme :

- **Mode Python** (`?mode=python`, 2nde / 1re) : on écrit du Python dans un éditeur.
- **Mode Blocs** (`?mode=blocs`, 3e) : on assemble des blocs à la manière de Scratch (formes, couleurs et vocabulaire). Comme dans Scratch, le programme part du chapeau « quand ▶ est cliqué » ; les blocs détachés ne sont pas exécutés. Le Python généré est visible.

Les deux modes partagent **le même moteur, les mêmes niveaux et le même rendu**. Seule la façon d'écrire le programme change.

Inspiration pédagogique : [Pyrates](https://py-rates.fr/) (déplacement case par case, piles d'obstacles en variable,
messages en français, progression par notions). Aucun niveau ni décor n'est repris.

Aucune référence chrétienne. Aucun compte, aucun serveur, aucun cookie : la progression est dans le navigateur de l'élève.

---

## Jouer en ligne

Lien GitHub Pages : **https://franck-27.github.io/activites/lutincode/** (si Pages est activé sur ce dépôt)

## Lancer le jeu

Le jeu est 100 % statique. Pour le tester en local :

```bash
python3 -m http.server 8080
# puis ouvrir http://localhost:8080/?mode=python  ou  ?mode=blocs
```

Liens utiles :

- `?mode=python` ou `?mode=blocs` : choix du mode.
- `&niveau=3` : ouvre directement le niveau 3.
- `&seed=123` : fixe la carte aléatoire (utile pour le débogage ou pour comparer deux élèves).

**Connexion internet nécessaire** la première fois : Python (Pyodide) et Blockly sont chargés depuis le CDN jsDelivr.
Le navigateur les garde ensuite en cache.

### Déploiement (GitHub Pages)

Placer `index.html`, `css/`, `js/`, `py/`, `levels/`, `data/` et `assets/` à la racine du dépôt,
puis activer GitHub Pages sur la branche `main`, dossier `/ (root)`.

---

## Organisation du projet

```text
index.html                 page unique (accueil, jeu, fenêtre de victoire)
css/style.css              styles (mode sombre automatique, responsive)
js/app.js                  contrôleur : accueil, niveaux, exécution, sauvegarde
js/render.js               rendu Canvas 960 x 640 et rejeu animé du journal d'actions
js/runner.js               pont avec le Web Worker (délai de 10 s, arrêt, erreur réseau)
js/workers/pyodide-worker.js  charge Pyodide et exécute le moteur Python
js/blocs/blockly-setup.js  espace Blockly et définition des blocs du jeu (CDN)
js/blocs/generator.js      blocs -> Python (pur JavaScript, testé)
js/ui.js, js/storage.js    console, indices, aide-mémoire, sauvegarde locale
py/lutin/engine.py         règles du jeu : grille, gravité, actions, victoire
py/lutin/levels.py         tirage aléatoire d'un niveau (graine reproductible)
py/lutin/errors.py         traduction des erreurs Python en français
py/lutin/runner.py         point d'entrée : préparer un niveau, exécuter un programme
levels/level1.json ... level11.json   les 11 niveaux (données)
data/api.json, data/memo.json        aide-mémoire des fonctions et mémo Scratch -> Python
assets/                    sprites et décors (pixel art, 60 x 60 px par case)
docs/brief-assets.md       cahier des charges pour régénérer les graphismes
tests/python/              tests du moteur et de tous les niveaux (CPython)
tests/js/blocs.test.mjs    tests du générateur de blocs (Node)
tests/e2e/                 banc d'essai du rendu (rejeu de journaux réels)
```

---

## Les règles du jeu

- Grille de **16 × 10 cases** ; le lutin occupe une case entière. `x` va de 0 (gauche) à 15 (droite), `y` de 0 (haut) à 9 (sol).
- **Gravité** : après `avancer()`, `reculer()` ou `descendre()`, le lutin tombe tant que la case en dessous est vide.
- **Règle de chute** : s'il y a un obstacle devant, `sauter(n)` doit avoir exactement sa hauteur (`mesurer_hauteur()` la donne). Sinon le lutin tombe dans un trou et le niveau recommence.
- **Saut vertical** : `sauter(n)` monte de `n` cases, sans gravité jusqu'à la prochaine action.
- Un obstacle ou un plafond arrête le lutin : le programme s'arrête et un message en français explique pourquoi.
- `ouvrir()` gagne si le coffre est sur la case du lutin ou à côté.

Comme dans Pyrates, une fonction du jeu absente de « fonctions_disponibles » n'existe pas pour le programme : l'appel produit un message en français (« n'existe pas ici »). `print()` et les fonctions que l'élève définit avec `def` restent permis.

| Fonction | Rôle |
|---|---|
| `avancer()` / `reculer()` | déplacement d'une case, puis gravité |
| `sauter(n)` / `descendre(n)` | déplacement vertical de `n` cases (1 par défaut) |
| `couper()` | coupe le buisson juste devant, toute la colonne (du sol vers le haut) |
| `ouvrir()` | ouvre le coffre (victoire) |
| `attendre()` / `print(msg)` | pause d'une image / message dans la console (non proposées aux niveaux actuels) |
| `lire_pancarte()` | renvoie la hauteur `n` de la pile de blocs |
| `lire_panneau()` | renvoie `"haut"` ou `"bas"` (fonction disponible, aucun niveau ne l'utilise) |
| `devant_est_buisson()` | `True` si un buisson bloque le passage |

### Les niveaux

| # | Titre | Notion | Solution en bref |
|---|---|---|---|
| 1 | Le long chemin | `for` sans variable, une seule instruction | `for _ in range(12):` `avancer()` puis `ouvrir()` |
| 2 | Les bûches du village | `for` sans variable, plusieurs instructions | répéter `sauter`, `avancer`, `avancer` |
| 3 | Les blocs de neige | argument de `sauter` | `sauter(2)` puis `sauter(3)`, avec des avancées entre les deux |
| 4 | La pile de blocs de neige | variable issue d'un retour (`lire_pancarte`) | `n = lire_pancarte()` puis `sauter(n)` |
| 5 | Les caisses qui montent | variable modifiée dans la boucle | `h = 1`, puis `sauter(h)` et `h = h + 1` à chaque tour |
| 6 | Le mur de neige | `if` / `elif` / `else` avec `mesurer_hauteur()` | `h = mesurer_hauteur()` puis saut de 2, 3 ou 4 |
| 7 | Les marches de caisses | `if` / `elif` / `else` | `h = mesurer_hauteur()` puis 0, 1 ou 2 blocs |
| 8 | L'escalier de caisses | `for` avec compteur qui part de 0 | `for i in range(0, 4):` avec `sauter(i + 1)` |
| 9 | Les marches de neige | `for` avec compteur qui part de 2 | `for i in range(2, 6):` avec `sauter(i)` |
| 10 | Les buissons à couper | `for` sans variable, avec une action | `for _ in range(3):` `couper()` `avancer()` |
| 11 | Le chemin du sapin géant | `while` et combinaison | `n = lire_pancarte()`, `sauter(n)`, puis `while devant_est_buisson():` |

**Aléatoire** : chaque niveau à valeurs tirées (`seed`) change de carte à chaque nouvel essai raté, pour qu'un élève ne puisse pas coder la valeur en dur. Un essai qui échoue entraîne une nouvelle carte au prochain « Exécuter ». Le bouton « nouvelle carte » reste disponible. `?seed=N` fixe la carte et désactive ce renouvellement. Hauteur de la pile (niveaux 4 et 11),
sens du mur (niveau 6), nombre de buissons (niveau 11). La hauteur `n` est écrite sur la pancarte (case `C`, à droite du lutin) :
l'élève la lit avec `lire_pancarte()` dans son programme. Elle se voit aussi sur la pile, mais la solution doit marcher pour toute valeur.
Le navigateur ne reçoit jamais la valeur tirée elle-même : seulement la grille déjà dessinée.

**Étoiles** : ⭐ niveau réussi ; ⭐⭐ réussi avec au plus 2 lignes de plus que la solution de référence ; ⭐⭐⭐ réussi avec une solution aussi courte que la référence.

**Limite de lignes** : niveau 1 : 3 lignes ; 2 : 5 ; 3 : 13 ; 4 : 8 ; 5 : 8 ; 6 : 12 ; 7 : 12 ; 8 : 5 ; 9 : 5 ; 10 : 4 ; 11 : 10 (comptées hors lignes vides et commentaires).

---

## Décisions d'architecture (compléments à la fiche de cadrage)

**ADR-13 — Moteur écrit en Python (au lieu de JavaScript).**
La fiche prévoyait un moteur JavaScript partagé et un worker Pyodide qui exécute le code.
Ici, le moteur est en Python et s'exécute dans le même worker Pyodide. Raisons :
(1) le moteur se teste directement avec Python (`python3 -m unittest`), sans navigateur ;
(2) le code de l'élève et le moteur parlent la même langue, donc les messages d'erreur sont justes ;
(3) JavaScript ne fait plus que l'affichage : il reçoit un journal d'actions et le rejoue.
Le rendu, l'éditeur et la sauvegarde restent en JavaScript.

**Tests** : `unittest` (Python) et `node --test` (JavaScript) au lieu de Vitest et Playwright, pour ne rien installer.
Le banc d'essai du rendu (`tests/e2e/harness.html`) rejoue des journaux produits par le vrai moteur.

**Niveau 6** : un mur de 2, 3 ou 4 blocs, dont la hauteur change à chaque partie. La fonction `mesurer_hauteur()` renvoie ce nombre, et le programme choisit le saut avec `if` / `elif` / `else`.

---

## Tests

```bash
python3 -m unittest discover -s tests/python -v   # moteur, niveaux (40 graines), messages d'erreur
node --test tests/js/blocs.test.mjs               # générateur de blocs (et ses solutions)
```

Vérifié automatiquement : chaque niveau est résolu par sa solution d'exemple et par ses variantes sur 40 graines ;
les mauvaises solutions échouent ; les messages d'erreur sont en français ; la boucle infinie est arrêtée ;
les tests Blocs vérifient que le générateur produit les solutions attendues. Les blocs propres au jeu (avancer, sauter, couper le buisson, ouvrir le coffre, buisson devant ?, lire la pancarte, hauteur devant) sont des extensions du jeu : Scratch ne les a pas, et on ne les transforme pas en « Mes blocs ». En mode Blocs, on suit Scratch à la lettre, même si le code diffère du Python : pas de boucle `for` (les niveaux 8 et 9 utilisent une variable, « répéter jusqu'à » et « ajouter 1 à »), pas de « sinon si » (le niveau 7 est imbriqué, 12 lignes). Ces niveaux ont une `solution_blocs` et une `max_lignes_blocs` (7 lignes) propres ; le niveau 11 utilise « répéter jusqu'à non (buisson devant ?) ». Les 11 solutions Blocs gagnent sur 30 graines.

**Non vérifié dans l'environnement de développement** (pas d'accès au CDN) : l'exécution réelle de Pyodide et
de Blockly dans le navigateur. Il faut ouvrir le jeu avec une connexion internet pour le confirmer.

---

## Prochaines étapes

- Guide pédagogique (tranche 9) : solutions commentées et conseils de mise en place en classe.
- Traduction anglaise (`js/i18n/`) : prévue, non réalisée.
- Son optionnel, animations de fin de niveau plus soignées.
