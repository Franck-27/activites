#!/usr/bin/env sh
# Génère les GLB des accessoires à partir des fichiers .sculta (sans Blender).
# Prérequis : un clone du dépôt Sculta (GPL-3.0), dont le chemin est donné par SCULTA_DIR.
#   git clone https://github.com/wrong-nebula/sculta  (puis SCULTA_DIR=chemin/vers/sculta)
# Une pièce par fichier : Sculta exporte la dernière pièce définie dans chaque fichier.
set -e
: "${SCULTA_DIR:?Définir SCULTA_DIR vers le clone de sculta}"
dossier="$(cd "$(dirname "$0")" && pwd)"
sortie="$dossier/../../assets/generes"
mkdir -p "$sortie"
for fichier in "$dossier"/*.sculta; do
  nom="$(basename "$fichier" .sculta)"
  node "$SCULTA_DIR/bin/sculta.mjs" eval --strict --out "$sortie/$nom.glb" < "$fichier"
done
echo "GLB écrits dans $sortie"
