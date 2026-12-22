# Guide pas à pas — héroïne Mine Code V1 avec Mazat et OpenCode

Date : 22 décembre 2026  
Branche GitHub Mine Code : `three-version`  
Racine de travail locale : `E:\\Perso\\minecode`

## 1. Objectif et décisions verrouillées

Créer un véritable avatar 3D de qualité cartoon/anime soigné, éditable dans Mazat, exportable en VRM 1.0 et utilisable dans Three.js.

Design validé :
- personnage féminin, style Anime ; morphologie de départ Athletic ;
- visage expressif, grands yeux chaleureux ;
- cheveux roux cuivrés, coiffure Warrior Tail ;
- chemise bleue à carreaux ;
- jupe brune ;
- gants jaunes ;
- bottes brunes ;
- **aucun casque**.

La planche de référence est une direction artistique, pas une géométrie à convertir automatiquement. Les rendus générés par IA ne remplacent pas un modèle 3D réel.

## 2. Environnement : quoi installer ?

État connu de la machine :
- Windows ;
- OpenCode Desktop 2.6.6 installé ;
- Microsoft Edge installé ;
- Node.js et npm déjà présents selon le contrôle précédent ;
- pas de carte graphique dédiée ; WebGL 2 a été vérifié fonctionnel.

À vérifier par OpenCode avant toute installation :
```powershell
node --version
npm --version
git --version
```

Installer uniquement ce qui manque :
1. **Git for Windows** si `git --version` échoue.
2. **Node.js LTS** uniquement si Node.js est absent ou incompatible avec les exigences du dépôt Mazat.
3. Les dépendances du projet Mazat avec la commande correspondant au lockfile : `npm ci` si `package-lock.json` existe ; sinon suivre le gestionnaire réellement déclaré par le dépôt.

Ne pas installer à ce stade :
- Blender ;
- Playwright ou un navigateur supplémentaire ;
- Python ou SDK 3D supplémentaires sans besoin démontré ;
- extensions ou dépendances non requises par Mazat.

Edge est déjà disponible. Playwright pourra être envisagé plus tard seulement si les contrôles visuels via le navigateur de Mazat ne suffisent pas.

## 3. Règles de sécurité et périmètre

- Utiliser exclusivement le lecteur `E:` pour les dépôts, dépendances, caches et exports de ce travail, dans la mesure où les outils le permettent.
- Racine locale : `E:\\Perso\\minecode`.
- Cloner le dépôt Mine Code dans `E:\\Perso\\minecode\\activites` (branche `three-version`).
- Cloner Mazat séparément dans `E:\\Perso\\minecode\\mazat` ; les deux dépôts sont frères et Mazat n'est pas imbriqué dans Mine Code.
- Avant toute écriture, vérifier l'espace libre du lecteur E:, l'existence des dossiers et ne jamais écraser un dossier existant.
- Ne pas installer les outils ou dépendances sur C: volontairement. Si un installateur Windows impose C: ou si un cache ne peut pas être redirigé, s'arrêter et demander une décision.
- Ne pas modifier le code applicatif Mine Code pendant la création du personnage.
- Ne pas écraser un dossier existant.
- Ne pas lancer de mise à jour générale de l'environnement.
- Ne pas supprimer de fichiers.
- Avant chaque étape qui modifie un fichier de projet, annoncer les fichiers concernés.
- Après chaque étape, fournir un rapport et attendre la validation de l'utilisateur.

Dépôt officiel Mazat : https://github.com/maravillalabs/mazat  
Studio : https://mazat.maravilla.fun/studio/

## 0.1. Déposer l'image de référence

Le PNG généré dans la conversation ChatGPT doit être enregistré localement dans :
`E:\\Perso\\minecode\\activites\\minecode\\assets\\references\\heroine\\heroine-v1-reference.png`.

Cette image n'est pas encore présente comme fichier binaire dans GitHub. Enregistre l'image affichée dans cette conversation sous ce nom exact, puis demande à OpenCode de vérifier sa présence. Si elle n'est pas au bon endroit, OpenCode doit te demander de la copier ; il ne doit pas fabriquer une image de remplacement.

OpenCode ne connaît pas encore ce dépôt : lui communiquer explicitement l'URL `https://github.com/Franck-27/activites.git` et la branche `three-version`. Après clonage, il pourra committer le PNG seulement si l'utilisateur l'autorise, si le dépôt local est propre et si la branche active est bien `three-version`. Avant le commit, il doit montrer le statut Git et la liste précise des fichiers qui seront ajoutés. Ne jamais inclure d'autres fichiers de travail ou exports temporaires.

## 4. Déroulement guidé — prompts à envoyer à OpenCode

### Étape 0 — Vérifier le lecteur E: et les prérequis (maintenant)

Envoyer ce prompt en premier. OpenCode ne connaît pas encore le dépôt GitHub : l'URL et la branche sont données explicitement ci-dessous.

> Nous préparons Mine Code et Mazat sur Windows. Je veux utiliser le lecteur E: exclusivement pour les dossiers de travail : racine `E:\\Perso\\minecode`. Ne crée, ne télécharge et n'installe encore rien. Vérifie que le lecteur E: existe, son espace libre, les droits d'accès, et l'état des dossiers `E:\\Perso\\minecode`, `E:\\Perso\\minecode\\activites` et `E:\\Perso\\minecode\\mazat`. Vérifie aussi `node --version`, `npm --version` et `git --version`. Indique si Git semble pouvoir accéder à GitHub ; ne demande ni ne collecte de mot de passe ou jeton. Dépôt Mine Code : `https://github.com/Franck-27/activites.git`, branche `three-version`. Dépôt Mazat : `https://github.com/maravillalabs/mazat.git`. Ne lance aucun clonage, aucune installation et aucune modification. Rapporte les résultats et attends.

**Point d'arrêt :** transmettre le rapport. Si E: manque d'espace ou si un dossier existe déjà, décider de la suite avant toute écriture. Si GitHub demande une authentification, OpenCode doit signaler le message exact et attendre ; ne jamais coller de secret dans le chat.

### Étape 1 — Récupérer le dépôt Mine Code et ses instructions

À envoyer après validation de l'étape 0 :

> Récupère le dépôt Mine Code depuis `https://github.com/Franck-27/activites.git`, branche `three-version`, dans `E:\\Perso\\minecode\\activites`. Si le dossier existe déjà, ne l'écrase pas : inspecte-le et rapporte son état Git avant toute action. Si GitHub nécessite une authentification, arrête-toi et explique comment je peux m'authentifier avec Git Credential Manager ou le navigateur, sans me demander de transmettre un jeton. Après clonage, vérifie le dépôt distant, la branche et le commit. Lis ensuite `minecode/docs/etudes/guide-creation-heroine-mazat-opencode.md` et `minecode/docs/etudes/fiche-technique-heroine-v1.md`. Ne modifie aucun fichier, ne lance aucune installation. Arrête-toi avec un rapport.

**Point d'arrêt :** confirmer que le bon dépôt et la bonne branche sont accessibles.

### Étape 1 bis — Préparer l'image de référence

Enregistrer le PNG dans `E:\\Perso\\minecode\\activites\\minecode\\assets\\references\\heroine\\heroine-v1-reference.png`. Demander à OpenCode de vérifier le fichier, sa taille et son format. Ne pas lui demander de recréer l'image. Le commit de l'image sera une opération distincte, après vérification du statut Git et autorisation explicite.

### Étape 1 ter — Cloner Mazat et installer ses dépendances

À envoyer après validation de l'accès au dépôt Mine Code :

> Clone le dépôt officiel Mazat `https://github.com/maravillalabs/mazat.git` dans `E:\\Perso\\minecode\\mazat`. Ce dossier doit être frère de `activites`, jamais imbriqué dedans. Si le dossier existe, ne l'écrase pas. Vérifie le lockfile et le gestionnaire de paquets avant installation. Installe les dépendances dans la mesure du possible sur E: (projet et caches npm/pnpm/yarn). N'utilise `npm ci` que si `package-lock.json` existe. Ne touche pas au dépôt Mine Code. N'installe ni Playwright ni Blender. Ne génère aucun avatar. Rapporte les chemins, la branche, le commit, les commandes, les avertissements et les éventuels fichiers qui auraient été écrits sur C:. Arrête-toi.

**Point d'arrêt :** vérifier l'installation avant de lancer Mazat. Si une dépendance ou un outil veut écrire sur C: de façon importante ou inévitable, s'arrêter et demander.

### Étape 2 — Lire les compétences et vérifier le lancement

À envoyer après validation de l'installation :

> Lis intégralement les compétences officielles .agents/skills/create-avatar/SKILL.md et .agents/skills/import-mazat/SKILL.md. Repère les outils MCP/CLI disponibles, leurs schémas et les paramètres de recette. Lance Mazat selon les instructions du dépôt, sans créer ni sauvegarder de personnage. Vérifie que le Studio s'ouvre et qu'une scène 3D s'affiche. Rapporte les étapes, les erreurs et les limites. Ne modifie pas Mine Code et attends.

**Point d'arrêt :** transmettre le rapport et confirmer que le Studio fonctionne.

### Étape 3 — Inventorier les pièces nécessaires

À envoyer après validation du Studio :

> En utilisant les outils officiels Mazat, inventorie les pièces disponibles pour le personnage : corps féminin Anime, Warrior Tail, chemise/top compatible texture personnalisée, jupe, gants et bottes. Cherche les finishes, dyes, tints et éventuelles textures UV. Ne génère pas encore l'avatar. Propose une recette précise avec les identifiants réels retournés par Mazat. Pour chaque élément absent, propose une alternative et indique clairement l'écart visuel. Le casque doit être absent. Attends validation.

**Point d'arrêt :** examiner les identifiants et les compromis avant la génération.

### Étape 4 — Créer une première version de l'avatar

À envoyer après validation de la recette :

> Crée une première version de l'avatar à partir de la recette validée et de la planche de référence artistique. Respecte le style Anime, le corps féminin, les cheveux roux cuivrés Warrior Tail, la chemise bleue à carreaux, la jupe brune, les gants jaunes et les bottes brunes. Aucun casque. Utilise les tints hexadécimaux ou textures personnalisées lorsque les outils officiels les prennent en charge. Enregistre le fichier source .avatar.json et exporte un VRM 1.0. Ne copie aucun fichier dans le dépôt Mine Code. Fournis les chemins absolus, les journaux, les avertissements et les limites. Ne prétends pas que le modèle est final.

**Point d'arrêt :** examiner les fichiers et les captures avant toute intégration.

### Étape 5 — Contrôle qualité visuel et technique

À envoyer après réception des exports :

> Contrôle le .avatar.json et le VRM exporté. Vérifie que le VRM est bien en version 1.0, que le modèle est orienté correctement, que les vêtements couvrent le corps, que les cheveux et les accessoires ne traversent pas le visage ou les vêtements, que les mains et les bottes sont correctes, et que le casque est absent. Ouvre le modèle dans un visualiseur compatible VRM si disponible. Fournis des captures face, dos, profil et gros plan visage. Vérifie aussi les métadonnées et le nombre de matériaux. Liste les défauts sans les masquer. Ne modifie pas Mine Code.

**Point d'arrêt :** décider des corrections à effectuer avant une nouvelle génération.

### Étape 6 — Itérations et validation finale

À envoyer après chaque liste de corrections validée :

> Applique uniquement les corrections listées et validées. Conserve une copie versionnée de chaque .avatar.json et VRM précédent. Régénère les exports et répète les contrôles visuels et techniques. N'intègre rien dans Mine Code avant validation explicite.

Le personnage ne sera déclaré final qu'après validation visuelle et vérification de son chargement dans une scène Three.js de test.

### Étape 7 — Préparer l'intégration Three.js (plus tard)

À envoyer uniquement après validation de l'avatar :

> Étudie l'intégration du VRM 1.0 dans la version Three.js de Mine Code. Vérifie les dépendances et la structure existantes, puis propose un plan minimal de chargement via three-vrm ou la solution compatible déjà utilisée. Ne modifie aucun fichier. Précise les tests nécessaires sur notre configuration Windows sans GPU dédié. Attends validation avant toute intégration.

## 5. Repères techniques Mazat déjà connus

- Mazat Studio : création de personnage, rubriques Face, Hair, Body, Clothes, Shading et Motion.
- Le format source `.avatar.json` est éditable.
- L'export annoncé par Mazat est VRM 1.0 avec MToon.
- Les vêtements peuvent utiliser des tints hexadécimaux et des textures PNG UV-mappées.
- La palette de cheveux de l'interface est limitée ; vérifier si la recette officielle permet un réglage plus précis.
- Le Studio propose des animations et expressions de prévisualisation ; ne pas supposer qu'elles sont automatiquement exportées ou correctement riggées sans test.
- Les outils officiels et leurs schémas doivent être relus dans les compétences du dépôt cloné : ne pas inventer d'identifiants de pièces ou de paramètres.

## 6. Critères d'acceptation

- [ ] Source `.avatar.json` sauvegardée et réouvrable.
- [ ] VRM 1.0 exporté et chargeable.
- [ ] Silhouette et proportions proches de la référence.
- [ ] Coiffure Warrior Tail et couleur roux cuivré satisfaisantes.
- [ ] Chemise à carreaux bleus visible et correctement ajustée.
- [ ] Jupe brune, gants jaunes, bottes brunes.
- [ ] Aucun casque.
- [ ] Pas de traversées majeures, pièces manquantes ou artefacts évidents.
- [ ] Captures face, dos, profil et visage.
- [ ] Chargement validé dans une scène Three.js de test.
- [ ] Sources, exports et versions documentés.

## 7. Références

- Dépôt Mazat : https://github.com/maravillalabs/mazat
- Mazat Studio : https://mazat.maravilla.fun/studio/
- Guide officiel de création : `.agents/skills/create-avatar/SKILL.md` dans le clone local.
- Guide officiel d'import : `.agents/skills/import-mazat/SKILL.md` dans le clone local.
- Image de référence : `minecode/assets/references/heroine/heroine-v1-reference.png` (à ajouter au dépôt avec le binaire image).
- Dossier des références : `minecode/assets/references/heroine/`

## 8. Gestion de l'espace disque

- Tous les dépôts et livrables de ce projet doivent être sous `E:\\Perso\\minecode`.
- Dossiers attendus : `E:\\Perso\\minecode\\activites` (Mine Code) et `E:\\Perso\\minecode\\mazat` (Mazat).
- Configurer les caches de paquets sur E: si cela est pris en charge, sans modifier globalement l'environnement Windows.
- Ne pas déplacer le profil utilisateur, OpenCode ou Edge ; leurs installations existantes peuvent rester sur C:.
- Ne pas supposer que toutes les dépendances peuvent éviter C:. Signaler les exceptions avant de continuer.

## 9. Principe de travail

Une étape à la fois. OpenCode exécute uniquement l'étape demandée, rend compte, puis attend. L'utilisateur transmet le rapport à ChatGPT pour validation et préparation du prompt suivant. Aucun passage automatique à l'étape suivante.
