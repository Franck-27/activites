# Mine Code

Un jeu sérieux de plateforme pour apprendre à programmer, dans un village de Noël imaginaire.
Le joueur guide un héros case par case et écrit son programme :

- **Mode Python** (`?mode=python`, 2nde / 1re) : on écrit du Python dans un éditeur.
- **Mode Blocs** (`?mode=blocs`, 3e) : on assemble des blocs à la manière de Scratch (formes, couleurs et vocabulaire). Comme dans Scratch, le programme part du chapeau « quand ▶ est cliqué » ; les blocs détachés ne sont pas exécutés. Le Python généré est visible.

Les deux modes partagent **le même moteur, les mêmes niveaux et le même rendu**. Seule la façon d'écrire le programme change.

Inspiration pédagogique : [Pyrates](https://py-rates.fr/) (déplacement case par case, piles d'obstacles en variable,
messages en français, progression par notions). Aucun niveau ni décor n'est repris.

Aucune référence chrétienne. Aucun compte, aucun serveur, aucun cookie : la progression est dans le navigateur de l'élève.

---

## Jouer en ligne

Lien GitHub Pages : **https://franck-27.github.io/activites/minecode/** (si Pages est activé sur ce dépôt)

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
py/minecode/engine.py         règles du jeu : grille, gravité, actions, victoire
py/minecode/levels.py         tirage aléatoire d'un niveau (graine reproductible)
py/minecode/errors.py         traduction des erreurs Python en français
py/minecode/runner.py         point d'entrée : préparer un niveau, exécuter un programme
levels/level1.json ... level11.json   les 11 niveaux (données)
data/api.json, data/memo.json        aide-mémoire des fonctions et mémo Scratch -> Python
assets/                    sprites et décors utilisés par le jeu (pixel art, 80 px par case)
hors_jeu/assets/             fichiers mis de côté (non chargés par le jeu, voir hors_jeu/README.md)
docs/brief-assets.md       cahier des charges pour régénérer les graphismes
tests/python/              tests du moteur (test_engine), des niveaux (test_niveaux) et de l'aide commune (aide.py)
tests/js/blocs.test.mjs, blocs_aide.mjs    tests du générateur de blocs, des niveaux en blocs et de la boîte à outils (Node)
tests/e2e/                 banc d'essai du rendu (rejeu de journaux réels)
```

---

## Les règles du jeu

- Grille de **16 × 10 cases** ; le héros occupe une case entière. `x` va de 0 (gauche) à 15 (droite), `y` de 0 (haut) à 9 (sol).
- **Gravité** : après `avancer()`, `reculer()` ou `descendre()`, le héros tombe tant que la case en dessous est vide.
- **Règle de chute** : s'il y a un obstacle devant, `sauter(n)` doit avoir exactement sa hauteur (`mesurer_hauteur()` la donne). Sinon le héros tombe dans un trou et le niveau recommence.
- **Saut vertical** : `sauter(n)` monte de `n` cases, sans gravité jusqu'à la prochaine action.
- Un obstacle ou un plafond arrête le héros : le programme s'arrête et un message en français explique pourquoi.
- `ouvrir()` gagne si le coffre est sur la case du héros ou à côté.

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

### Vérifier un niveau avec ses corrigés

```bash
npm run verifier                       # tableau : chaque niveau, OK ou KO
python3 tools/verifier_niveaux.py 10   # détail du niveau 10 : lignes, graines perdues, erreur la plus fréquente
python3 tools/verifier_niveaux.py 10 --carte   # même chose, avec la carte de la graine 1
```

Le script joue le corrigé Python, les variantes et le corrigé Blocs sur 40 graines, et compare le nombre de lignes à la limite.

### Les niveaux

| # | Titre | Notion | Limite de lignes |
|---|---|---|---|
| 1 | La clé et le coffre | fonction sans argument, `for` sans variable | 10 |
| 2 | Tonneaux et pots | `for` avec plusieurs instructions, action `coup()` | 14 |
| 3 | Les piles de caisses | argument `sauter(h)`, valeur renvoyée par `lire_nombre()`, variable | 12 |
| 4 | La plateforme haute | `if` / `elif` / `else` avec `mesurer_hauteur()`, `sauter_haut()` | 14 |
| 5 | Les piliers | `for` avec compteur (`sauter(i + 1)`) | 5 |
| 6 | Défi : les tas de roches | `mesurer_hauteur()` puis `sauter(h)` | 12 |
| 7 | Défi : pots et caisses | `coup()`, `mesurer_hauteur()`, boucle à deux tours | 12 |
| 8 | Un bâton de dynamite | `tirer(distance)`, `tourner()` | 5 |
| 9 | Les buissons du sentier | `while` avec `detecter_obstacle()` (notion de Pyrates, niveau 9) | 6 |
| 10 | Défi : les deux étages | mesure relative à ta hauteur, boucle à deux étages | 8 |
| 11 | Défi : la tour de la mine | mesure relative sur trois étages | 10 |

**Aléatoire** : les niveaux 3, 4, 6, 7, 10 et 11 (hauteurs) et 9 (nombre de buissons) tirent au hasard. Chaque partie est tirée avec une graine (`seed`) gardée sur l'appareil ; un essai raté entraîne une nouvelle carte au prochain « Exécuter » (sauf avec `?seed=N`). La valeur tirée n'est jamais envoyée au navigateur : seulement la grille déjà dessinée.

**Étoiles** : ⭐ niveau réussi ; ⭐⭐ réussi avec, au plus, `marge_etoiles` lignes de plus que la solution de référence (2 par défaut) ; ⭐⭐⭐ réussi avec une solution aussi courte que la référence. Un élève qui réussit avec un code plus long garde donc la réussite, avec moins d'étoiles.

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
npm run verifier                                      # chaque niveau et ses corrigés, sans navigateur (voir ci-dessous)
npm run test:blocs                                    # générateur de blocs et niveaux en blocs (Node)
```

Vérifié automatiquement : chaque niveau est résolu par sa solution d'exemple et par ses variantes sur 40 graines ;
les mauvaises solutions échouent ; les messages d'erreur sont en français ; la boucle infinie est arrêtée ;
En mode Blocs, chaque niveau est résolu par le programme que l'élève construit en blocs, sur 40 graines (`tests/js/blocs_niveaux.test.mjs`). Les niveaux 4 et 5 ont une `solution_blocs` et une `max_lignes_blocs` propres : le compteur du niveau 5 demande une variable, et le `si / sinon` imbriqué du niveau 4 coûte deux lignes. Le mode Blocs n'a pas encore été joué à la souris dans le navigateur ; les blocs chargent sans erreur, hors fichiers son de Blockly absents (`vendor/blockly/media/*.mp3`, `*.wav`).

**Non vérifié dans l'environnement de développement** (pas d'accès au CDN) : l'exécution réelle de Pyodide et
de Blockly dans le navigateur. Il faut ouvrir le jeu avec une connexion internet pour le confirmer.

---

## Prochaines étapes

- Guide pédagogique (tranche 9) : solutions commentées et conseils de mise en place en classe.
- Traduction anglaise (`js/i18n/`) : prévue, non réalisée.
- Son optionnel, animations de fin de niveau plus soignées.
