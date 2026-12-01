# Création d'un corps de base adulte avec MPFB (MakeHuman pour Blender), prêt pour Destino (V2.1.1).
#
#   blender --background --factory-startup --python tools/blender/creer_base_mpfb.py -- --genre f --sortie public/3d/personnages/adulte_f.glb [--blend sortie.blend]
#
# Étapes : humain MPFB (morphologie adulte moyenne) → morphologie figée dans la forme de base → expressions
# du visage en shape keys aux noms ARKit (unités d'expression MakeHuman) → squelette Mixamo de MPFB avec ses
# poids → suppression des géométries d'aide (on garde yeux, dents et langue) → matériaux nommés selon la
# convention (peau, yeux, bouche) → vérification et export (exporter_personnage.py).
#
# Licences : maillage de base, cibles et poids MakeHuman publiés en CC0 (mention dans data/3dobjs/base.obj de
# MPFB) ; MPFB lui-même est sous GPL, mais ce qu'il produit n'est pas couvert par la GPL.
# L'extension MPFB doit être installée ; elle est activée le temps du script, sans toucher aux préférences.
import os
import sys

import addon_utils
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def option(nom, defaut=None):
    return args[args.index(nom) + 1] if nom in args else defaut


GENRE = option("--genre", "f")
SORTIE = option("--sortie")
if GENRE not in ("f", "h") or not SORTIE:
    print("Usage : ... -- --genre f|h --sortie fichier.glb [--blend fichier.blend] [--forcer]")
    sys.exit(2)

if not addon_utils.enable("bl_ext.blender_org.mpfb", default_set=True, persistent=False):
    print("✘ Extension MPFB introuvable : l'installer depuis Blender (Édition > Préférences > Extensions)")
    sys.exit(1)
from bl_ext.blender_org.mpfb.services.humanservice import HumanService  # noqa: E402
from bl_ext.blender_org.mpfb.services.targetservice import TargetService  # noqa: E402
from exporter_personnage import exporter  # noqa: E402

DONNEES = os.path.join(os.path.dirname(sys.modules["bl_ext.blender_org.mpfb"].__file__), "data")

# 1. Humain adulte, morphologie moyenne (les variations viendront des morphs de personnalisation, V2.1.5)
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
macro = {"gender": 0.0 if GENRE == "f" else 1.0, "age": 0.5, "muscle": 0.5, "weight": 0.5, "proportions": 0.5,
         "height": 0.5, "cupsize": 0.5, "firmness": 0.5, "race": {"asian": 0.33, "caucasian": 0.34, "african": 0.33}}
corps = HumanService.create_human(macro_detail_dict=macro)
corps.name = "corps_" + GENRE
bpy.context.view_layer.objects.active = corps
TargetService.bake_targets(corps)  # la morphologie devient la forme de base

# 2. Expressions : unités d'expression MakeHuman → shape keys aux noms ARKit (src/3d/characters/conventions.js)
UNITES = os.path.join(DONNEES, "targets", "expression", "units", "caucasian")
EXPRESSIONS = {
    "eyeBlinkLeft": ["eye-left-closure"],
    "eyeBlinkRight": ["eye-right-closure"],
    "browInnerUp": ["eyebrows-left-inner-up", "eyebrows-right-inner-up"],
    "browDownLeft": ["eyebrows-left-down"],
    "browDownRight": ["eyebrows-right-down"],
    "jawOpen": ["mouth-open"],
    "mouthSmile": ["mouth-corner-puller"],
    "mouthFrown": ["mouth-depression"],
}
if not corps.data.shape_keys:
    corps.shape_key_add(name="Basis", from_mix=False)
for nom, unites in EXPRESSIONS.items():
    temporaires = []
    for u in unites:
        TargetService.load_target(corps, os.path.join(UNITES, u + ".target.gz"), weight=1.0, name="tmp_" + u)
        temporaires.append("tmp_" + u)
    cles = corps.data.shape_keys.key_blocks
    for k in cles:
        k.value = 1.0 if k.name in temporaires else 0.0
    nouvelle = corps.shape_key_add(name=nom, from_mix=True)  # somme des unités (gauche + droite)
    nouvelle.value = 0.0
    for t in temporaires:
        corps.shape_key_remove(cles[t])
print("Expressions :", [k.name for k in corps.data.shape_keys.key_blocks[1:]])

# 3. Squelette Mixamo de MPFB, avec ses poids (placé grâce aux géométries d'aide : avant leur suppression)
squelette = HumanService.add_builtin_rig(corps, "mixamo", import_weights=True)
squelette.name = "squelette_" + GENRE
print("Os :", len(squelette.data.bones))
bpy.context.view_layer.objects.active = corps

# 3 bis. Géométries d'aide supprimées, sauf yeux, dents et langue
GARDER = {"body": "peau", "helper-l-eye": "yeux", "helper-r-eye": "yeux", "helper-upper-teeth": "bouche",
          "helper-lower-teeth": "bouche", "helper-tongue": "bouche"}
idx = {g.name: g.index for g in corps.vertex_groups}
role = {}
for v in corps.data.vertices:
    for g in v.groups:
        for nom_g, mat in GARDER.items():
            if g.group == idx.get(nom_g) and g.weight > 0.5:
                role.setdefault(v.index, mat)
for m in list(corps.modifiers):
    if m.type == "MASK":
        corps.modifiers.remove(m)
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="DESELECT")
bpy.ops.object.mode_set(mode="OBJECT")
for v in corps.data.vertices:
    v.select = v.index not in role
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.delete(type="VERT")
bpy.ops.object.mode_set(mode="OBJECT")
# Les rôles sont relus après suppression (les indices ont changé) à partir des groupes conservés
idx = {g.name: g.index for g in corps.vertex_groups}

# 4. Matériaux nommés selon la convention, couleurs neutres (le jeu teinte la peau selon le personnage)
COULEURS = {"peau": (0.62, 0.42, 0.32, 1), "yeux": (0.9, 0.9, 0.9, 1), "bouche": (0.75, 0.6, 0.55, 1)}
corps.data.materials.clear()
for nom, c in COULEURS.items():
    mat = bpy.data.materials.get(nom) or bpy.data.materials.new(nom)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = c
    bsdf.inputs["Roughness"].default_value = 0.2 if nom == "yeux" else 0.6
    corps.data.materials.append(mat)
ordre = list(COULEURS)
def role_sommet(v):
    meilleur, poids = "peau", 0.5
    for g in v.groups:
        nom_g = corps.vertex_groups[g.group].name
        if nom_g in GARDER and nom_g != "body" and g.weight > poids:
            meilleur, poids = GARDER[nom_g], g.weight
    return meilleur
roles = [role_sommet(v) for v in corps.data.vertices]
for p in corps.data.polygons:
    r = [roles[i] for i in p.vertices]
    p.material_index = ordre.index(max(set(r), key=r.count))

# 5. Allègement sous le budget (20 000 triangles au LOD0). Une réduction ne s'applique pas à un maillage qui a
# des shape keys : on réduit une copie sans expressions, puis on y reporte chaque expression depuis le
# maillage complet.
BUDGET = int(option("--triangles", "19000"))


def triangles_de(o):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = o.evaluated_get(dg)
    me = ev.to_mesh()
    me.calc_loop_triangles()
    n = len(me.loop_triangles)
    ev.to_mesh_clear()
    return n


def activer(o):
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


def amplitudes(o):
    """Déplacement maximal (mm) de chaque expression par rapport à la forme de base."""
    kb = o.data.shape_keys.key_blocks
    base = kb[0].data
    return {k.name: round(max((k.data[i].co - base[i].co).length for i in range(len(base))) * 1000, 1) for k in kb[1:]}


tris = triangles_de(corps)
if tris > BUDGET:
    avant = amplitudes(corps)
    cles = corps.data.shape_keys.key_blocks
    expressions = [k.name for k in cles[1:]]
    leger = corps.copy()
    leger.data = corps.data.copy()
    bpy.context.collection.objects.link(leger)
    activer(leger)
    bpy.ops.object.shape_key_remove(all=True)
    for m in list(leger.modifiers):
        leger.modifiers.remove(m)  # l'armature sera remise après
    dec = leger.modifiers.new("reduction", "DECIMATE")
    dec.ratio = BUDGET / tris * 0.985
    dec.use_symmetry = True
    dec.symmetry_axis = "X"
    bpy.ops.object.modifier_apply(modifier=dec.name)
    # Report des expressions : chaque sommet allégé prend le point le plus proche du maillage complet (au
    # repos) et reçoit le déplacement de chaque expression, interpolé sur le triangle trouvé.
    # (Une déformation de surface peut échouer sans prévenir sur ce maillage : mesuré, expressions perdues.)
    src = corps.data
    src.calc_loop_triangles()
    tri_idx = [tuple(t.vertices) for t in src.loop_triangles]
    base = [v.co.copy() for v in cles[0].data]
    arbre = BVHTree.FromPolygons(base, tri_idx)
    deltas = {n: [cles[n].data[i].co - base[i] for i in range(len(base))] for n in expressions}
    activer(leger)
    leger.shape_key_add(name="Basis", from_mix=False)
    poids = []
    for v in leger.data.vertices:
        _, _, ti, _ = arbre.find_nearest(v.co)
        i0, i1, i2 = tri_idx[ti]
        w = barycentric_transform(v.co, base[i0], base[i1], base[i2], Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
        w = Vector((max(0.0, w.x), max(0.0, w.y), max(0.0, w.z)))  # point projeté dans le triangle
        w /= (w.x + w.y + w.z) or 1.0
        poids.append((i0, i1, i2, w))
    for nom in expressions:
        cle = leger.shape_key_add(name=nom, from_mix=False)
        d = deltas[nom]
        for j, (i0, i1, i2, w) in enumerate(poids):
            cle.data[j].co = leger.data.vertices[j].co + d[i0] * w.x + d[i1] * w.y + d[i2] * w.z
    arm = leger.modifiers.new("armature", "ARMATURE")
    arm.object = squelette
    leger.parent = squelette
    nom_corps = corps.name
    bpy.data.objects.remove(corps)
    leger.name = nom_corps
    corps = leger
    print("Allègement : %d → %d triangles, expressions reportées : %d" % (tris, triangles_de(corps), len(expressions)))
    apres = amplitudes(corps)
    print("Amplitude des expressions (mm, avant → après) :", ", ".join("%s %s → %s" % (n, avant[n], apres.get(n)) for n in expressions))

# 6. Lissage des normales et export
for p in corps.data.polygons:
    p.use_smooth = True
if option("--blend"):
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(option("--blend")))
ok = exporter(SORTIE, forcer="--forcer" in args)
sys.exit(0 if ok else 1)
