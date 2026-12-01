# Export d'un personnage Blender vers un .glb lisible par Destino (V2.1).
#
#   blender --background modele.blend --python tools/blender/exporter_personnage.py -- --sortie public/3d/personnages/adulte_f.glb [--collection Exporter] [--forcer]
#
# 1. Vérifie le personnage (verifier_personnage.py) ; refuse d'exporter s'il y a une erreur, sauf --forcer.
# 2. Exporte en GLB : squelette (os déformants seulement), shape keys (expressions), matériaux, sans animation,
#    axe Y vers le haut (convention glTF). Les modificateurs ne sont pas appliqués : ils feraient perdre les
#    shape keys.
# 3. Ensuite, côté projet : node scripts/verifier-glb.mjs <fichier>, inscription au registre des assets,
#    puis ajout au catalogue (src/3d/characters/catalogue.js).
# Le fichier .blend n'est pas modifié (rien n'est enregistré).
# ATTENTION : écrit sans Blender sous la main (absent de la machine de développement le 2026-12-01) ;
# à exécuter une première fois avec l'équipe avant de s'y fier. Testé pour Blender 4.2 LTS (paramètres de l'exportateur).
import os
import sys

import bpy

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from verifier_personnage import afficher, personnage, verifier  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def option(nom, defaut=None):
    return args[args.index(nom) + 1] if nom in args else defaut


sortie = option("--sortie")
collection = option("--collection")
if not sortie:
    print("Usage : blender --background modele.blend --python exporter_personnage.py -- --sortie fichier.glb [--collection Nom] [--forcer]")
    sys.exit(2)

print("Vérification de « %s »" % bpy.data.filepath)
err, avert, info = verifier(collection)
afficher(err, avert, info)
if err and "--forcer" not in args:
    sys.exit(1)

arm, maillages = personnage(collection)
bpy.ops.object.mode_set(mode="OBJECT") if bpy.context.object and bpy.context.object.mode != "OBJECT" else None
bpy.ops.object.select_all(action="DESELECT")
for o in [arm] + maillages:
    o.select_set(True)
bpy.context.view_layer.objects.active = arm

os.makedirs(os.path.dirname(os.path.abspath(sortie)), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=os.path.abspath(sortie),
    export_format="GLB",
    use_selection=True,
    export_yup=True,
    export_apply=False,
    export_skins=True,
    export_def_bones=True,
    export_morph=True,
    export_morph_normal=False,
    export_animations=False,
    export_materials="EXPORT",
    export_texcoords=True,
    export_normals=True,
    export_tangents=False,
    export_extras=False,
    export_cameras=False,
    export_lights=False,
)
taille = os.path.getsize(sortie) / 1024
print("Exporté : %s (%.0f Ko)" % (sortie, taille))
print("Étape suivante : node scripts/verifier-glb.mjs %s" % sortie)
