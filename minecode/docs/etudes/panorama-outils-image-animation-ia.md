# Panorama des outils d'image et d'animation assistés par IA

Date : 22/12/2026  
Périmètre : 13 dépôts proposés pour Mine Code et le travail autour de l'héroïne.

## Synthèse et décision

Ces dépôts sont des outils de production d'images, de vidéos ou d'animation 2D. **Aucun ne remplace le rigging 3D, la création des poids de skinning ou l'export VRM 1.0 du modèle Meshy.** Ils peuvent cependant aider à préparer des références, créer des séquences de présentation et améliorer des rendus.

### Priorités recommandées

1. **À garder en ressources actives :** ControlNet, IC-Light, style2paints, Real-ESRGAN et RIFE. Ils ont des usages ciblés et complémentaires dans la préparation des références et la postproduction.
2. **À conserver pour des expérimentations de vidéo :** ToonCrafter, AnimateDiff, FramePack et StoryDiffusion. Ils peuvent produire des séquences illustratives, mais pas des animations squelettiques importables telles quelles dans Three.js.
3. **À réserver à des besoins spécifiques :** LatentSync pour le lip-sync vidéo, Talking Head Anime 3 pour l'animation d'illustrations 2D, Tahoma2D pour une éventuelle production 2D traditionnelle.
4. **Ne pas installer maintenant :** aucun de ces outils n'est nécessaire pour l'étape immédiate de rigging et de validation VRM.

## Analyse des 13 dépôts

### 1. ToonCrafter
Dépôt : https://github.com/Doubiiu/ToonCrafter  
Licence du dépôt : Apache-2.0.

- **Fonction :** interpolation générative entre deux images de dessin animé ; produit une courte séquence intermédiaire et accepte un guidage par croquis dans les exemples du projet.
- **Intérêt Mine Code :** animer une transition entre deux poses ou deux illustrations de l'héroïne pour une présentation, un storyboard ou une cinématique 2D.
- **Limite :** les images générées ne sont pas des poses de squelette, ni des fichiers d'animation 3D. Le dépôt indique une génération jusqu'à 16 images en 512×320 ; son modèle officiel demande environ 24–27 Go de VRAM dans la configuration décrite, avec des variantes communautaires plus légères.
- **Décision :** à garder pour une future expérimentation vidéo, pas pour l'animation du VRM.

### 2. FramePack
Dépôt : https://github.com/lllyasviel/FramePack  
Licence du dépôt : Apache-2.0.

- **Fonction :** génération vidéo progressive à partir d'une image et d'un prompt, avec prédiction par segments successifs.
- **Intérêt Mine Code :** produire des clips de démonstration ou des idées de mise en scène à partir d'une image de référence.
- **Limite :** le dépôt demande un GPU NVIDIA RTX 30/40/50 avec au moins 6 Go de VRAM et annonce un téléchargement de modèles supérieur à 30 Go. La sortie est une vidéo, pas une animation 3D réutilisable.
- **Décision :** intéressant pour plus tard si accès à un GPU RTX local ou distant ; non exploitable sur notre PC actuel sans GPU dédié.

### 3. AnimateDiff
Dépôt : https://github.com/guoyww/AnimateDiff  
Licence du dépôt : Apache-2.0.

- **Fonction :** module de mouvement qui transforme des modèles de diffusion d'images compatibles en générateurs d'animations ; le dépôt propose aussi MotionLoRA et SparseCtrl pour guider les mouvements par images ou croquis.
- **Intérêt Mine Code :** créer des animations stylisées et explorer des mouvements pour les storyboards de l'héroïne.
- **Limite :** génération vidéo 2D par diffusion ; scintillement et dérive visuelle possibles, et compatibilité liée aux modèles de diffusion employés. Cela ne produit ni squelette ni clips glTF.
- **Décision :** à conserver dans la boîte à outils vidéo, en complément de ToonCrafter/FramePack, sans installation immédiate.

### 4. Tahoma2D
Dépôt : https://github.com/tahoma2d/tahoma2d  
Licence : BSD 3-Clause pour le code principal, avec licences distinctes à vérifier pour les composants tiers et certaines ressources.

- **Fonction :** logiciel de dessin animé 2D et stop-motion, basé sur Toonz.
- **Intérêt Mine Code :** créer manuellement des storyboards, animations 2D, effets dessinés ou séquences pédagogiques indépendantes du personnage 3D.
- **Limite :** ne génère pas de rig 3D, ne convertit pas un modèle VRM et ne s'intègre pas directement à Three.js.
- **Décision :** ressource secondaire si le projet développe une branche 2D ; pas prioritaire pour l'héroïne 3D.

### 5. ControlNet
Dépôt : https://github.com/lllyasviel/ControlNet  
Licence du dépôt : Apache-2.0. Le dépôt renvoie aussi vers ControlNet 1.1.

- **Fonction :** contraindre la génération d'images par des cartes de contours, croquis, profondeur, pose humaine (OpenPose) et segmentation.
- **Intérêt Mine Code :** produire des illustrations de l'héroïne en respectant mieux une pose, une silhouette ou une composition de référence. Très utile pour préparer des planches cohérentes et guider des images conceptuelles.
- **Limite :** le contrôle porte sur l'image générée ; une carte OpenPose n'est pas un rig et ne garantit pas une correspondance exacte avec les articulations du VRM. Les modèles et détecteurs additionnels demandent un environnement IA et des ressources GPU.
- **Décision :** **à conserver comme ressource prioritaire** pour la création de références visuelles contrôlées.

### 6. style2paints
Dépôt : https://github.com/lllyasviel/style2paints  
Licence du dépôt : Apache-2.0.

- **Fonction :** colorisation assistée de line art, avec indications de couleurs et images de style ; le workflow historique V4/V4.5 produit des calques séparés. Le README précise que V5 est une préversion.
- **Intérêt Mine Code :** recolorer rapidement des croquis de l'héroïne, tester les nuances de roux cuivré, de bleu plaid, de cuir brun et de jaune, et préparer des planches de référence.
- **Limite :** outil 2D ancien dont les versions et dépendances doivent être vérifiées ; il ne crée pas de textures UV directement applicables au GLB.
- **Décision :** **à conserver** pour les études graphiques et la colorisation de références, sans en faire un maillon obligatoire.

### 7. IC-Light
Dépôt : https://github.com/lllyasviel/IC-Light  
Licence : vérifier la licence du code, des poids et des modèles auxiliaires séparément avant usage redistribué ou commercial.

- **Fonction :** relighting d'une image de premier plan, conditionné par du texte ou par un arrière-plan.
- **Intérêt Mine Code :** harmoniser l'éclairage d'une illustration ou d'un rendu de présentation, tester des ambiances lumineuses et améliorer une planche de référence.
- **Limite :** modifie l'apparence en pixels ; ne modifie pas les lumières, matériaux ou normales de la scène Three.js. Le README avertit aussi que le modèle de détourage BRIA RMBG 1.4 est non commercial : le remplacer par une alternative autorisée pour un usage commercial.
- **Décision :** **à conserver** pour la postproduction d'images, pas pour l'éclairage temps réel du jeu.

### 8. StoryDiffusion
Dépôt : https://github.com/HVision-NKU/StoryDiffusion  
Licence du dépôt : Apache-2.0.

- **Fonction :** génération d'images de personnages cohérents sur plusieurs prompts grâce à une attention cohérente, avec une extension vers la génération vidéo longue.
- **Intérêt Mine Code :** produire une série d'illustrations de l'héroïne dans différentes scènes en maintenant une identité visuelle plus cohérente ; utile pour les supports narratifs et pédagogiques.
- **Limite :** la cohérence reste générative et n'est pas une garantie d'identité géométrique exacte. Le README indique que le code et les poids de la partie vidéo n'étaient pas encore publiés dans l'état documenté ; la version faible consommation reste annoncée pour environ 20 Go de VRAM.
- **Décision :** à garder pour une future phase d'illustration narrative, pas pour les assets 3D du moteur.

### 9. LatentSync
Dépôt : https://github.com/bytedance/LatentSync  
Licence du dépôt : Apache-2.0.

- **Fonction :** synchronisation labiale d'une vidéo à partir d'un signal audio, par diffusion latente.
- **Intérêt Mine Code :** fabriquer une vidéo de présentation parlante de l'héroïne ou synchroniser les lèvres d'une séquence de démonstration.
- **Limite :** agit sur une vidéo existante ; ne génère pas les expressions VRM ni les paramètres de blendshapes à piloter dans Three.js. Le README indique 8 Go de VRAM minimum pour la version 1.5 et 18 Go pour la 1.6.
- **Décision :** ressource spécialisée à conserver si une production vidéo parlante est envisagée ; ne pas l'intégrer au système de dialogue temps réel.

### 10. Talking Head Anime 3
Dépôt : https://github.com/pkhungurn/talking-head-anime-3-demo  
Licence du code : MIT ; les poids du modèle sont indiqués sous CC BY 4.0.

- **Fonction :** animation d'un personnage anime à partir d'une seule image ; contrôle manuel de l'expression, de la tête, du corps et de la respiration, ou transfert de mouvements faciaux via iFacialMocap.
- **Intérêt Mine Code :** référence technique intéressante pour étudier le contrôle d'un personnage 2D et les paramètres d'expression.
- **Limite :** approche 2D basée sur des modèles spécifiques, avec besoin d'un GPU NVIDIA puissant ; iFacialMocap requiert un appareil iOS compatible TrueDepth. Les sorties ne constituent pas un rig VRM et ne s'appliquent pas directement au modèle Meshy.
- **Décision :** à garder comme référence de recherche pour l'animation faciale 2D, mais faible priorité pour notre pipeline Three.js.

### 11. Anime4K
Dépôt : https://github.com/bloc97/Anime4K  
Licence : vérifier la licence des shaders, modèles et ressources selon les composants utilisés.

- **Fonction :** algorithmes temps réel d'agrandissement, débruitage et reconstruction de traits pour images et vidéos anime, notamment via shaders.
- **Intérêt Mine Code :** éventuellement améliorer l'affichage de séquences 2D ou de vidéos anime en post-traitement ou dans un lecteur.
- **Limite :** le projet est principalement optimisé pour l'upscaling vidéo anime 1080p vers des résolutions supérieures ; ce n'est pas un outil de création de texture 3D ni un traitement général de rendu Three.js.
- **Décision :** ressource secondaire, utile seulement si Mine Code intègre un lecteur vidéo ou des contenus anime 2D.

### 12. RIFE
Dépôt : https://github.com/hzwer/ECCV2022-RIFE  
Licence du dépôt : MIT.

- **Fonction :** interpolation de trames vidéo ; crée des images intermédiaires entre deux images pour augmenter la fréquence d'images ou ralentir une séquence. Le projet signale aussi des modèles adaptés aux scènes anime et à la postproduction de vidéos générées.
- **Intérêt Mine Code :** fluidifier des vidéos de présentation, ralentis et cinématiques exportées.
- **Limite :** interpolation d'images en sortie vidéo, pas génération de mouvement squelettique. Des artefacts peuvent apparaître sur les mouvements rapides, les occultations et les changements de scène.
- **Décision :** **à conserver** pour la postproduction vidéo, sans l'intégrer au runtime Three.js.

### 13. Real-ESRGAN
Dépôt : https://github.com/xinntao/Real-ESRGAN  
Licence du dépôt : BSD-3-Clause ; vérifier séparément les licences des poids et modèles préentraînés.

- **Fonction :** restauration et super-résolution d'images et vidéos ; le dépôt propose notamment des modèles spécialisés anime, dont un modèle d'illustration anime et un modèle vidéo.
- **Intérêt Mine Code :** agrandir et restaurer les planches de référence, illustrations et textures peintes, notamment si les sources sont de petite résolution. Une version portable Windows basée sur ncnn/Vulkan est proposée, sans environnement CUDA/PyTorch.
- **Limite :** améliore une image en pixels mais ne crée pas de détails géométriques, de normales ou de textures PBR cohérentes. Les détails reconstruits par IA ne sont pas nécessairement fidèles à l'original.
- **Décision :** **à conserver comme outil de postproduction prioritaire**, en gardant toujours les sources originales.

## Compatibilité avec notre ordinateur actuel

Le poste de travail est sans carte graphique dédiée. Cela exclut en pratique l'exécution locale confortable de la plupart des modèles de diffusion et de synchronisation vidéo cités.

- FramePack annonce un minimum de GPU NVIDIA RTX et 6 Go de VRAM.
- ToonCrafter annonce environ 24–27 Go de VRAM dans sa configuration de référence.
- StoryDiffusion décrit une configuration basse consommation autour de 20 Go de VRAM.
- LatentSync annonce 8 Go (version 1.5) ou 18 Go (version 1.6).
- Talking Head Anime 3 demande un GPU NVIDIA récent et puissant.
- Real-ESRGAN dispose d'une voie portable ncnn/Vulkan pour Windows et peut être testé sur GPU compatible, mais les performances sans GPU dédié restent à mesurer.
- Tahoma2D est un logiciel de dessin/animation traditionnel et ne dépend pas de ces modèles de diffusion.

Pour les outils lourds, privilégier une démonstration hébergée ou un GPU distant ponctuel plutôt qu'une installation locale. Ne pas télécharger les poids de plusieurs dizaines de Go ni installer une pile CUDA sur le poste actuel sans décision préalable.

## Architecture à préserver

Ces ressources restent des outils hors ligne de création ou de postproduction. Elles ne doivent pas devenir des dépendances du moteur du jeu.

Le pipeline central reste :

1. Modèle 3D de l'héroïne.
2. Rigging et poids de skinning.
3. Expressions faciales et animation du rig.
4. Export et validation VRM 1.0.
5. Lecture dans Three.js via `@pixiv/three-vrm`.

Les outils étudiés peuvent fournir des images de référence ou des vidéos d'inspiration, mais seuls des clips squelettiques convertis et retargetés vers le rig de l'héroïne pourront devenir des animations 3D réellement réutilisables dans Mine Code.

## Sources

Les dépôts et leurs README/licences ont été consultés le 22/12/2026 :

- https://github.com/Doubiiu/ToonCrafter
- https://github.com/lllyasviel/FramePack
- https://github.com/guoyww/AnimateDiff
- https://github.com/tahoma2d/tahoma2d
- https://github.com/lllyasviel/ControlNet
- https://github.com/lllyasviel/style2paints
- https://github.com/lllyasviel/IC-Light
- https://github.com/HVision-NKU/StoryDiffusion
- https://github.com/bytedance/LatentSync
- https://github.com/pkhungurn/talking-head-anime-3-demo
- https://github.com/bloc97/Anime4K
- https://github.com/hzwer/ECCV2022-RIFE
- https://github.com/xinntao/Real-ESRGAN
