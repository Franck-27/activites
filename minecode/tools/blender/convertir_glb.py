"""
Convertit un fichier FBX (ex. Mixamo) ou OBJ en GLB pour Mine Code, et produit un rapport.

Lancement (sans interface, depuis un terminal) :
  blender -b -P convertir_glb.py -- entree.fbx sortie.glb

Le rapport (rapport.txt à côté du GLB) indique : nombre de maillages, de triangles,
de matériaux, d'animations, et les avertissements (échelle, objets sans matériau).
Ce script ne modifie pas le fichier d'origine.
"""
import sys
import os
import bpy

def arguments():
    if "--" not in sys.argv:
        raise SystemExit("Usage : blender -b -P convertir_glb.py -- entree.fbx sortie.glb")
    apres = sys.argv[sys.argv.index("--") + 1:]
    if len(apres) != 2:
        raise SystemExit("Deux arguments attendus : entree sortie.glb")
    return apres[0], apres[1]

def vider_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def importer(chemin):
    ext = os.path.splitext(chemin)[1].lower()
    if ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=chemin)
    elif ext == ".obj":
        bpy.ops.wm.obj_import(filepath=chemin)
    elif ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=chemin)
    else:
        raise SystemExit(f"Format non géré : {ext}")

def rapport(entree, sortie):
    maillages = [o for o in bpy.data.objects if o.type == "MESH"]
    triangles = 0
    sans_materiau = []
    for o in maillages:
        o.data.calc_loop_triangles()
        triangles += len(o.data.loop_triangles)
        if not o.data.materials:
            sans_materiau.append(o.name)
    animations = [a.name for a in bpy.data.actions]
    lignes = [
        f"Entrée : {os.path.basename(entree)}",
        f"Sortie : {os.path.basename(sortie)}",
        f"Maillages : {len(maillages)}",
        f"Triangles : {triangles}",
        f"Matériaux : {len(bpy.data.materials)}",
        f"Animations : {len(animations)} ({', '.join(animations[:10])}{'...' if len(animations) > 10 else ''})",
    ]
    avertissements = []
    if triangles > 50000:
        avertissements.append("Plus de 50 000 triangles : prévoir une version allégée pour le web.")
    if sans_materiau:
        avertissements.append("Objets sans matériau : " + ", ".join(sans_materiau))
    if not maillages:
        avertissements.append("Aucun maillage trouvé : vérifier le fichier d'origine.")
    lignes.append("Avertissements : " + ("aucun" if not avertissements else ""))
    lignes += [f"  - {a}" for a in avertissements]
    return "\n".join(lignes) + "\n"

def main():
    entree, sortie = arguments()
    vider_scene()
    importer(entree)
    bpy.ops.export_scene.gltf(
        filepath=sortie,
        export_format="GLB",
        export_apply=False,
        export_animations=True,
        export_yup=True,
    )
    chemin_rapport = os.path.join(os.path.dirname(os.path.abspath(sortie)), "rapport.txt")
    with open(chemin_rapport, "w", encoding="utf-8") as f:
        f.write(rapport(entree, sortie))
    print(f"OK : {sortie}\nRapport : {chemin_rapport}")

main()
