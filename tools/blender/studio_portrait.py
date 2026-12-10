# Studio portrait (V2.1.2) : rend le visage d'un personnage sous les quatre lumières de la bible artistique
# (matin pastel, golden hour, nuit lisible, intérieur chaud) + un plan en pied, pour juger la stylisation
# sur de vraies images et les comparer à docs/v2/ART_DIRECTION.md.
#
#   blender --background personnage.blend --python tools/blender/studio_portrait.py -- --sortie docs/v2/captures/AAAA-MM-JJ-v2.1.2/ [--nom f_casual]
#
# Le fichier .blend n'est pas modifié (rien n'est enregistré). Rendu Eevee.
import math
import os
import sys

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
opt = lambda n, d=None: args[args.index(n) + 1] if n in args else d  # noqa: E731
SORTIE = os.path.abspath(opt("--sortie", "studio"))
NOM = opt("--nom", "perso")
os.makedirs(SORTIE, exist_ok=True)

sc = bpy.context.scene
arm = next(o for o in sc.objects if o.type == "ARMATURE")
os_tete = next(b for b in arm.data.bones if b.name.lower().endswith("head"))
tete = arm.matrix_world @ os_tete.head_local
haut = tete.z + 0.12  # centre du visage, un peu au-dessus de l'articulation du cou

# Moteur et rendu
sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x, sc.render.resolution_y = 900, 1100
sc.render.film_transparent = False
sc.view_settings.view_transform = "AgX" if "AgX" in [t.identifier for t in bpy.types.ColorManagedViewSettings.bl_rna.properties["view_transform"].enum_items] else "Filmic"
try:
    sc.eevee.use_shadows = True
    sc.eevee.use_raytracing = True
except AttributeError:
    pass

# Aperçu seulement : le jeu teinte la peau selon le personnage ; ici on applique une carnation moyenne
mp = bpy.data.materials.get("peau")
if mp and mp.node_tree:
    nt = mp.node_tree
    tex = next((n for n in nt.nodes if n.type == "TEX_IMAGE"), None)
    bsdf = nt.nodes.get("Principled BSDF")
    if tex and bsdf:
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs[0].default_value = 1.0
        mix.inputs[7].default_value = (0.69, 0.4, 0.27, 1)  # #d9a782 en linéaire, approximatif
        nt.links.new(tex.outputs["Color"], mix.inputs[6])
        nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])

# Objets du studio (supprimés de la scène en mémoire seulement)
for o in [o for o in sc.objects if o.type in ("LIGHT", "CAMERA")]:
    bpy.data.objects.remove(o)
cam_data = bpy.data.cameras.new("studio_cam")
cam = bpy.data.objects.new("studio_cam", cam_data)
sc.collection.objects.link(cam)
sc.camera = cam


def viser(obj, cible):
    d = cible - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def lumiere(nom, typ, energie, couleur, pos, taille=1.0, cible=None):
    ld = bpy.data.lights.new(nom, typ)
    ld.energy = energie
    ld.color = couleur
    if typ == "AREA":
        ld.size = taille
    if typ == "SUN":
        ld.angle = math.radians(4)
    o = bpy.data.objects.new(nom, ld)
    sc.collection.objects.link(o)
    o.location = pos
    viser(o, cible or Vector((0, 0, haut)))
    return o


def monde(coul, force):
    w = sc.world or bpy.data.worlds.new("monde")
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (*coul, 1)
    bg.inputs[1].default_value = force


# Lumières de la bible : soleil (clé), ciel (remplissage), contre-jour (détache le visage)
AMBIANCES = {
    "matin": dict(monde=((0.72, 0.8, 0.95), 0.45), soleil=(5.0, (1.0, 0.93, 0.85), (-1.5, -3, 3.2)), contre=(60, (0.85, 0.9, 1.0))),
    "golden": dict(monde=((0.95, 0.72, 0.55), 0.35), soleil=(7.0, (1.0, 0.62, 0.32), (-3.0, -1.4, 1.6)), contre=(220, (1.0, 0.75, 0.5))),
    "nuit": dict(monde=((0.18, 0.2, 0.36), 0.5), soleil=(0.35, (0.65, 0.72, 1.0), (2, -2, 4)), contre=(30, (0.5, 0.55, 0.9)), lampe=(260, (1.0, 0.72, 0.42))),
    "interieur": dict(monde=((0.35, 0.25, 0.18), 0.35), soleil=(0.0, (1, 1, 1), (0, 0, 5)), contre=(25, (1.0, 0.8, 0.6)), lampe=(420, (1.0, 0.76, 0.5))),
}
for nom, a in AMBIANCES.items():
    for o in [o for o in sc.objects if o.type == "LIGHT"]:
        bpy.data.objects.remove(o)
    monde(*a["monde"])
    e, c, p = a["soleil"]
    if e:
        lumiere("soleil", "SUN", e, c, Vector(p))
    e, c = a["contre"]
    lumiere("contre", "AREA", e, c, Vector((0.6, 1.4, haut + 0.5)), taille=1.2)
    if "lampe" in a:
        e, c = a["lampe"]
        lumiere("lampe", "AREA", e, c, Vector((-0.9, -1.1, haut + 0.25)), taille=0.6)
    # Portrait (visage de trois quarts) puis plan en pied pour la golden hour
    cam_data.lens = 85
    cam.location = Vector((0.32, -1.05, haut + 0.02))
    viser(cam, Vector((0, 0, haut - 0.01)))
    sc.render.filepath = os.path.join(SORTIE, "%s-visage-%s.png" % (NOM, nom))
    bpy.ops.render.render(write_still=True)
    print("Rendu :", sc.render.filepath)
    if nom == "golden":
        cam_data.lens = 50
        cam.location = Vector((0.9, -3.6, tete.z * 0.55))
        viser(cam, Vector((0, 0, tete.z * 0.52)))
        sc.render.filepath = os.path.join(SORTIE, "%s-pied-golden.png" % NOM)
        bpy.ops.render.render(write_still=True)
        print("Rendu :", sc.render.filepath)
