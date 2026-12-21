# Liens vers les dépôts et ressources

Liste de tous les dépôts et sources examinés pour Mine Code. Les licences et l'usage prévu sont dans `../ressources.md`. Les dépôts non retenus sont à la fin.

## 1. Projet

| Ressource | Lien | Remarque |
|---|---|---|
| Mine Code (ce dépôt) | https://github.com/Franck-27/activites | branches `main`, `mine-version`, `three-version` |

## 2. Retenus ou utilisés

### Rendu 3D et prototype
| Ressource | Lien | Licence | Usage |
|---|---|---|---|
| Three.js | https://github.com/mrdoob/three.js | MIT | Moteur 3D, version r187 vendorée dans `vendor/three/` |
| Kenney (packs Platformer Kit et Blocky Characters) | https://kenney.nl/assets | CC0 | Prototype 3D (style cartoon) |
| Eteru VFX | https://github.com/SunneV/eteru-threejs-vfx | Apache 2.0 | Effets adaptés dans `lib/effets.js` |
| MengTo/Skills | https://github.com/MengTo/Skills | MIT | **Priorité** : fiches bois, métal, tissu, lumière pour le rendu réaliste |
| valley-ride | https://github.com/StarKnightt/valley-ride | MIT | Workflow GitHub Pages à adapter pour `three-version` |
| ex-baron | https://github.com/dai-studio/ex-baron | BSD-2-Clause | Panneau de réglage `?debug` (idée) |
| threejs-game-skills | https://github.com/majidmanzarpour/threejs-game-skills | MIT | Bonnes pratiques lumière et QA |

### Personnages et modélisation
| Ressource | Lien | Licence | Usage |
|---|---|---|---|
| Mazat | https://github.com/maravillalabs/mazat | MIT | Candidat pour les personnages (VRM 1.0), éléments importés à vérifier |
| humanoit | https://github.com/azakhary/humanoit | MIT (code) | Génération de personnages, assets à vérifier |
| Sculta | https://github.com/wrong-nebula/sculta | GPL-3.0 | Accessoires générés par script (ne pas copier le code) |

### À garder pour plus tard ou à vérifier
| Ressource | Lien | Licence | Usage |
|---|---|---|---|
| the-lost-storm | https://github.com/marginsystems/the-lost-storm | MIT | Ombres, si le rendu ralentit |
| ThreeJS-modeling-skill | https://github.com/Luciansvon/ThreeJS-modeling-skill | MIT | Objets procéduraux low-poly |
| openassets-3d | https://github.com/WhyTan00/openassets-3d | MIT | Décors procéduraux |
| img2threejs | https://github.com/img2threejs/img2threejs | Apache 2.0 | Objet procédural à partir d'une photo (mode texturé exclu) |
| MHR | https://github.com/facebookresearch/MHR | Apache 2.0 (code) | Corps paramétrique ; licence des assets à clarifier |
| awesome-gamedev-agent-skills | https://github.com/gamedev-skills/awesome-gamedev-agent-skills | Apache 2.0 | Référence de bonnes pratiques gamedev |
| Baylel Games / susuki | https://github.com/Baylel-Games/susuki | MIT | Idées seulement |
| nb3-pixel-character-craft | https://github.com/cayden970207/nb3-pixel-character-craft | à vérifier | Pipeline de sprites du personnage 2D |
| Py-Rates (guide pédagogique) | https://py-rates.fr | guide | Source de l'analyse de progression (pas de dépôt GitHub connu) |

## 3. Non retenus (en fin de liste)

| Ressource | Lien | Raison |
|---|---|---|
| SkinTokens | https://github.com/VAST-AI-Research/SkinTokens | Nécessite une carte NVIDIA d'au moins 14 Go |
| WHAM | https://github.com/yohanshin/WHAM | Modèle SMPL non commercial |
| scenario-labs/skills | https://github.com/scenario-labs/skills | Service payant Scenario |
| UltraGameStudio | https://github.com/wellingfeng/UltraGameStudio | Application de bureau, services payants |
| GameAssetStudio | https://github.com/JaySpiffy/GameAssetStudio | Génération d'assets, matériel requis |
| OpenSprite | https://github.com/selimagirel/opensprite | Éditeur 2D, on garde nos sprites |
| oh-my-sprite | https://github.com/Lukasdias/oh-my-sprite | Docker indisponible, pas de licence |
| dotomata | https://github.com/zeikar/dotomata | Peu probable pour nos besoins |
| cayley-flight-simulator | (supprimé) | Simulateur de vol, sans rapport |
| harness2 (google-research) | (supprimé) | Hors sujet |
