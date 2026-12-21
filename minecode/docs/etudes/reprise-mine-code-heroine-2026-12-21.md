# Reprise — Héroïne Mine Code / production 3D

**Date :** 21 décembre 2026  
**Branche :** `three-version`  
**Dépôt :** `Franck-27/activites`

## État livré dans cette session

### Modèle 3D généré
- Fichier local livré : `minecode-heroine-cartoon3d-v02.glb`
- Type : GLB, scène statique composée de volumes et détails géométriques.
- 99 géométries, hauteur approximative 3,45 unités.
- Silhouette : mineuse rousse, casque jaune et lampe frontale, chemise bleue à carreaux, jupe brune, gants jaunes et bottes brunes.
- Aperçu : `minecode-heroine-cartoon3d-v02-preview.png`

**Limites :** c'est un blockout 3D stylisé, pas un personnage final. Pas de rig, pas de squelette, pas d'animations, pas de textures UV peintes. Le visage, les mains, les vêtements et les bottes demandent une passe de modélisation détaillée. Le modèle n'a pas encore été testé dans le lecteur GLB maison.

### Sources reproductibles dans GitHub
- Générateur : `minecode/tools/build_heroine_cartoon3d_v02.py`
- Références et notes : `minecode/assets/references/heroine/README.md`

Le script requiert Python, `trimesh` et `numpy`. Depuis le dossier souhaité, exécuter :
```bash
python -m pip install trimesh numpy
python minecode/tools/build_heroine_cartoon3d_v02.py
```
Il génère `heroine_blockout_v02.glb` dans le dossier courant.

## Référence artistique à respecter
Sprite source fourni par l'utilisateur dans la conversation :
- cheveux roux attachés en queue-de-cheval ;
- casque de mineuse jaune avec lampe ronde ;
- chemise à carreaux bleus ;
- jupe brune ;
- gants jaunes ;
- bottes brunes.

Direction validée : **Cartoon 3D soigné**. Préserver la silhouette, la palette et l'identité de cette héroïne lors des étapes suivantes.

## État GitHub / fichiers binaires
Le générateur et ce document de reprise sont versionnés dans `three-version`. Les binaires GLB et PNG de cette livraison sont fournis en pièces jointes téléchargeables dans la conversation ; ils ne sont pas encore committés dans le dépôt. Le sprite source et les planches conceptuelles doivent également être transférés comme fichiers binaires avant de considérer le dossier de références complet.

## Prochaines tâches

1. Télécharger le GLB livré et le placer dans `minecode/assets/generes/heroine_blockout_v02.glb`.
2. Ajouter le PNG d'aperçu et les références image dans `minecode/assets/references/heroine/`.
3. Ouvrir le GLB dans `three-test.html` ou un visualiseur GLB et vérifier orientation, échelle, matériaux et axes.
4. Améliorer le maillage : visage, cheveux, queue-de-cheval, chemise à carreaux, plis de jupe, gants et bottes.
5. Construire une armature et un rig adapté.
6. Produire et tester les animations idle, marche, saut et victoire.
7. Vérifier la compatibilité avec `minecode/lib/glb.js` (notamment les limites documentées : pas de skins).
8. Quand le rig est prêt, décider si le chargeur maison doit évoluer ou si un chargeur glTF complet est nécessaire.

## Règles de reprise

- Ne pas présenter ce blockout comme un modèle animé ou final.
- Ne pas écraser le sprite original.
- Ne pas introduire de dépendance payante.
- Préserver le fonctionnement hors ligne.
- Ne pas intégrer de code GPL.
- Ne pas committer ou pousser d'autres changements sans accord explicite.
