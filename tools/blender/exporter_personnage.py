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
# Exécuté avec Blender 5.3 (1er décembre 2026). Paramètres de l'exportateur glTF intégré.
import os
import sys

import bpy

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from verifier_personnage import afficher, personnage, verifier  # noqa: E402

def exporter(sortie, collection=None, forcer=False):
    """Vérifie puis exporte ; renvoie True si le fichier a été écrit."""
    print("Vérification de « %s »" % (bpy.data.filepath or "scène en mémoire"))
    err, avert, info = verifier(collection)
    afficher(err, avert, info)
    if err and not forcer:
        return False
    arm, maillages = personnage(collection)
    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT")
    for o in [arm] + maillages:
        o.select_set(True)
    bpy.context.view_layer.objects.active = arm
    ecrire(sortie)
    print("Étape suivante : node scripts/verifier-glb.mjs %s" % sortie)
    return True


def exporter_objets(sortie, arm, objets):
    """Exporte un accessoire (coiffure, barbe) : le squelette complet + ses maillages, sans vérification de corps.
    Le jeu le rattache au squelette du personnage (mêmes os, même ordre, même pose de repos)."""
    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT")
    for o in [arm] + list(objets):
        o.hide_set(False)
        o.select_set(True)
    bpy.context.view_layer.objects.active = arm
    ecrire(sortie)


def ecrire(sortie):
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
        export_image_format="WEBP",  # textures légères (extension EXT_texture_webp, lue par Babylon)
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_extras=False,
        export_cameras=False,
        export_lights=False,
    )
    print("Exporté : %s (%.0f Ko)" % (sortie, os.path.getsize(sortie) / 1024))


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []

    def option(nom, defaut=None):
        return args[args.index(nom) + 1] if nom in args else defaut

    sortie = option("--sortie")
    if not sortie:
        print("Usage : blender --background modele.blend --python exporter_personnage.py -- --sortie fichier.glb [--collection Nom] [--forcer]")
        sys.exit(2)
    sys.exit(0 if exporter(sortie, option("--collection"), "--forcer" in args) else 1)
