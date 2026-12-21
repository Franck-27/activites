# Audit de LutinCode (18 décembre 2026)

Périmètre : dépôt `Franck-27/activites`, dossier `lutincode/`, état du commit `b762b2d` (branche `main`). Revue en lecture seule : aucun fichier du dépôt n'a été modifié.
Méthode : skills gamedev-craft (audit, level-design, encounters, feedback, onboarding, playtesting, recovery, loading) et les 60 contrôles de `docs/lessons.md`. Tests existants relancés, sondes du moteur Python avec des programmes limites sur les 11 niveaux, lecture du code de l'interface. Comparaison avec le guide Pyrates (voir `pyrates-guide-analyse-niveaux-2026-12-16.md`).

## 1. Verdict

Le noyau est solide : moteur testé (61 tests Python, 20 tests JS, tous verts), messages d'erreur en français, aucune exception Python qui fuite vers l'élève sur 15 programmes limites × 11 niveaux, et un rejeu animé du journal d'actions.

Le défaut principal n'est pas technique : le jeu enseigne des notions une par une, mais chaque niveau reste isolé, dans une seule rangée, avec une seule idée. Il manque la chaîne de défis qui fait la force du guide Pyrates. Deux défauts de conception sont plus graves que le reste : la graine de carte ne change pas entre deux essais, et le moteur n'impose pas les fonctions prévues pour chaque niveau.

## 2. Forces observées (à préserver)

- **Moteur testé** : chaque niveau est résolu par sa solution sur 40 graines (`tests/python/test_levels.py`, `GRAINES = range(1, 41)`) ; les mauvaises solutions échouent.
- **Confidentialité de la valeur aléatoire** : la valeur tirée n'est jamais envoyée au navigateur (test `test_n_jamais_expose`).
- **Messages d'erreur pédagogiques** : `sauter(0)`, division par zéro, `:` manquant, buisson absent, chute : tous en français et sur le point précis (vérifié, `level2`).
- **Sanctions réelles** : la règle de chute au saut (hauteur exacte) fait perdre, comme dans Pyrates.
- **Progression sans compte** : déblocage par étoiles, sauvegarde locale protégée par `try/catch` (`js/storage.js`).
- **Accessibilité de base** : `lang="fr"`, `aria-label` sur le canevas et les niveaux, `:focus-visible`, réduction du mouvement (`prefers-reduced-motion`, rejeu à 0,4×).
- **Chargement signalé** : message d'état pendant le chargement de Python, bouton « Réessayer » en cas d'échec réseau, délai maximal de 10 s.
- **Indices** : 3 indices par niveau, aide-mémoire de l'API.

## 3. Constats, par priorité

Priorité : **Bloquant** (progression impossible ou pédagogie cassée) > **Élevée** (frein fréquent sur la boucle principale) > **Moyenne** > **Finition**. Chaque constat indique la preuve, la cause probable, le changement minimal et la condition de réussite.

### Élevée

**E1. Aucun défi qui relie plusieurs niveaux.**
- Preuve : les 11 niveaux ne se référencent pas entre eux. La seule liaison est le déblocage par étoiles (`niveauDebloque`, `js/storage.js`). La notion d'un niveau n'est jamais réutilisée dans un défi qui en combine deux.
- Comparaison : Pyrates enchaîne la notion puis la rejoue sous une autre forme (le niveau 7 reprend le compteur du niveau 5 ; le niveau 9 reprend la boucle du 8 avec `detecter_obstacle`).
- Changement minimal : ajouter deux ou trois niveaux « parcours » qui réutilisent sans nouvelle notion les fonctions de trois niveaux précédents (par exemple piles + variable + `if`).
- Condition de réussite : un élève qui a réussi les niveaux 3, 4, 6 et 7 résout le parcours sans aide nouvelle.

**E2. La graine de carte ne change pas entre deux essais.**
- Preuve : `graineDuNiveau(id)` (`js/app.js`, lignes 72-78) garde la graine du niveau dans l'état sauvegardé. Elle n'est renouvelée que par le bouton « nouvelle carte » (`nouvelleCarte`, ligne 403). Un élève qui échoue voit la même hauteur, la mémorise, puis la code en dur.
- Changement minimal : pour les niveaux avec `aleatoire`, tirer une nouvelle graine à chaque tentative (ou à chaque « recommencer »), et garder la graine seulement pour le rejeu d'une même tentative.
- Condition de réussite : deux tentatives consécutives du même niveau donnent deux cartes différentes, et les solutions gagnent toujours sur 40 graines.
- Skill utile : `gamedev-craft-recovery` (retries) et `gamedev-craft-encounters` (apprendre une règle, pas un résultat).

**E3. Le moteur n'impose pas les fonctions de chaque niveau.**
- Preuve : `fonctions_disponibles` n'est lu que par l'interface (liste d'aide et boîte de blocs, `js/app.js` lignes 186 et 250). Aucune occurrence dans `py/`. Le moteur définit `tourner`, `lire_pancarte`, `devant_est_buisson` et les autres pour tous les niveaux.
- Conséquence : au niveau 1, rien n'empêche d'utiliser `lire_pancarte()`. La progression par notion, centrale dans Pyrates, n'est pas garantie en mode Python.
- Changement minimal : au chargement d'un niveau, refuser les noms de fonctions absents de `fonctions_disponibles` avec un message en français (« Cette fonction arrivera plus tard. »), sans rien changer aux autres niveaux.
- Condition de réussite : `lire_pancarte()` au niveau 1 échoue avec ce message ; tous les niveaux restent verts.

**E4. Monde à une seule rangée : pas de plateformes, pas de trou, `descendre` inutilisé.**
- Preuve : les symboles des cartes montrent que les niveaux n'utilisent jamais `V` (trou). `descendre()` n'apparaît dans aucune solution. Tous les niveaux se déroulent sur la rangée 9.
- Comparaison : Pyrates se joue sur plusieurs étages (niveaux 1, 4, 6, 8) et au-dessus de la mer.
- Changement minimal : un niveau « plateforme » avec une fosse (`V`) et une plateforme haute, où la solution combine `sauter(n)` et `descendre(n)`.
- Skill utile : `gamedev-craft-level-design` (repérage, plateformes lisibles).

**E5. Les notions du guide Pyrates ne sont pas encore dans les niveaux.**
- Absentes : comparaison d'une valeur texte (niveau 5 Pyrates), `tirer` et `tourner` (niveau 8), `detecter_obstacle` avec `while` (niveau 9).
- `lire_panneau()` existe dans le moteur et dans l'aide, mais aucun niveau ne l'utilise : c'est le candidat naturel pour le « ponton » sans oiseau.
- Le plan du 17 décembre (9 niveaux inspirés de Pyrates) n'est pas appliqué : le dépôt contient toujours les 11 niveaux d'origine. Les trois fichiers de `levels/pyrates/` (1, 2 et 4) ne sont chargés par aucun niveau du jeu, seulement par les tests.
- Skill utile : `gamedev-craft-onboarding` (apprendre une notion dans un contexte isolé avant de la combiner).

### Moyenne

**M1. Pyodide ne se charge qu'à l'ouverture du premier niveau.**
- Preuve : `runner.preparer(niveauJson, graine)` (`js/app.js`, ligne 220) déclenche l'initialisation. Rien n'est préchargé depuis l'accueil.
- Changement : lancer le chargement de Python depuis l'accueil, avec le même message d'état.
- Lessons concernées : 12, 29, 36. Mesure à faire sur réseau lent (non mesuré ici : pas d'accès au CDN).

**M2. Une boucle sans action n'est jamais arrêtée par le moteur.**
- Preuve : `while True:` / `pass` dépasse 20 s dans `runner.run` (le moteur Python ne compte que les actions, `ACTIONS_MAX = 1000`, `engine.py` ligne 60). Seul le délai de 10 s du navigateur (`js/runner.js`) l'arrête.
- Changement : compter aussi les itérations de boucle, et renvoyer un message en français « Ton programme tourne sans rien faire ».
- Condition : la boucle infinie sans action est interrompue en moins d'une seconde, dans les tests Python.

**M3. Impossible de passer le rejeu.**
- Preuve : chaque action dure 240 à 260 ms (`ANIMATIONS`, `js/app.js`). Avec le plafond de 1000 actions, un programme peut rejouer plus de 4 minutes. Je n'ai trouvé aucun bouton pour sauter le rejeu ; le bouton « Arrêter » sert à autre chose.
- Lesson 16 et 34 (attente forcée). Changement : un bouton « Passer le rejeu » qui affiche le résultat final, et une réduction du rejeu pour les longs programmes.

**M4. Documentation et données qui ne concordent pas.**
- Limite de lignes du niveau 6 : 12 dans le README, 13 dans `level6.json`.
- Le README dit que les 11 niveaux ont une `solution_blocs` : seuls les niveaux 6, 8 et 9 l'ont. Les autres réutilisent la solution Python en mode Blocs.
- Le README dit « 11 niveaux » ; le plan du 17 décembre en prévoit 9. Il faut trancher et mettre à jour l'un ou l'autre.

**M5. Passage direct à un niveau verrouillé.**
- Preuve : `?niveau=N` ouvre le niveau avec `forcer: true` (`js/app.js`, `demarrer`). La réussite enregistre ensuite les étoiles de ce niveau. Un élève peut donc réussir le niveau 10 sans passer par les précédents, et débloquer le 11.
- C'est peut-être voulu (lien direct pour un enseignant). À décider : soit documenter, soit ne pas enregistrer les étoiles d'un niveau ouvert par lien direct.

**M6. Accessibilité non vérifiée.**
- Non testé : navigation au clavier dans l'éditeur Blockly, zoom 200 %, lecteur d'écran sur le rejeu, raccourcis du système (lesson 43). Le canevas n'a qu'un `aria-label` fixe : les états (lutin tombé, coffre ouvert) ne sont annoncés nulle part.
- Skill utile : `gamedev-craft-feedback` (signal non visuel, ici le texte de l'étape) et `gamedev-craft-controls`.

### Finition

**F1.** `ANIMATIONS` ne connaît pas `tirer`, `tourner` ni `ramper` : un rejeu de ces fonctions utiliserait la durée par défaut (150 ms) sans animation adaptée. Sans effet tant qu'aucun niveau ne les utilise.

**F2.** Les niveaux ont des descriptions mais pas de fil narratif : le coffre, le village et la pancarte n'évoluent pas d'un niveau à l'autre. Un défi final pourrait refermer l'histoire (`gamedev-craft-vertical-slice`, retour après la fin).

**F3.** Les tests de l'interface (rendu, Blockly) ne sont pas automatisés. Le dépôt a fait le choix de ne rien installer ; le banc `tests/e2e/harness.html` est manuel. C'est un compromis à assumer ou à revoir.

**F4.** Les étoiles exigent une solution de même longueur que la référence pour ⭐⭐⭐ : à vérifier sur les niveaux 3 et 6 (13 lignes) avec un élève réel avant de juger.

## 4. Couverture des 60 contrôles (extrait)

| Contrôle | Résultat |
|---|---|
| 1 tranche courte | Vérifié : chaque niveau tient en quelques minutes. Pas de défi chaîné (E1). |
| 8, 22, 31, 41 retour d'impact | Partiel : collision et rejeu existent ; pas de jauge, pas d'alerte (rien à signaler dans ce jeu). |
| 10 retour au défi | Vérifié : le code de l'élève est conservé après échec (`brouillon`). Retour vers la même carte (E2). |
| 12, 29, 36 première réponse | M1. |
| 15, 53 reproduction | Vérifié : `?seed=` et `?niveau=` permettent de reproduire une carte. |
| 16, 34 attente imposée | M3. |
| 19, 54 navigation | Sans objet : une seule rangée (E4). |
| 24 raccourci en production | M5. |
| 39 étapes de chargement | Vérifié : message d'état et bouton « Réessayer ». |
| 40 revue externe | Non fait : pas de test de reproduction par un tiers. |

## 5. Plan proposé

**Suivi (18 décembre, après l'audit)** : E2 et E3 sont corrigés sur la branche `audit/graine-fonctions` (commit `a116bf5`, non poussée). Carte renouvelée à chaque essai raté d'un niveau aléatoire (sauf `?seed=N`) ; fonctions refusées si absentes de `fonctions_disponibles`. Tests Python 66/66, JS 20/20, solutions Python et Blocs gagnent sur 40 graines. Non vérifié dans un navigateur réel (Pyodide inaccessible ici).

1. **Mise en ordre des documents (faible effort)** : M4. Un seul nombre de niveaux, une seule limite de lignes, une seule liste de solutions Blocs.
2. **Corrections de conception (effort moyen)** : E2 (graine par tentative) et E3 (fonctions imposées par niveau). Ce sont les deux changements qui protègent la pédagogie existante.
3. **Sécurité du moteur (faible effort)** : M2 (boucle sans action).
4. **Nouveaux niveaux (effort élevé)** : E5 d'abord (ponton avec `lire_panneau`, tir et dynamite, nuit avec `detecter_obstacle`), puis E4 (plateforme) et E1 (parcours chaîné). Le plan du 17 décembre sert de base.
5. **Confort (effort moyen)** : M1 (préchargement) et M3 (passer le rejeu).
6. **Accessibilité** : M6, après les nouveaux niveaux.

Tâche prête à lancer pour la prochaine session : « Dans `lutincode/`, change le tirage de la graine pour que chaque tentative d'un niveau aléatoire donne une carte différente. Le test doit prouver que deux tentatives successives diffèrent et que les solutions gagnent toujours sur 40 graines. Ne change rien d'autre. » Skill suggéré : `gamedev-craft-recovery`.

## 6. Limites de cet audit

- Pas de partie jouée par des élèves ni de test navigateur réel : Pyodide et Blockly n'ont pas pu être chargés (pas d'accès au CDN depuis l'environnement).
- Les durées de rejeu sont calculées à partir du code, pas mesurées.
- Les constats sur l'accessibilité sont des points à vérifier, pas des conclusions.
