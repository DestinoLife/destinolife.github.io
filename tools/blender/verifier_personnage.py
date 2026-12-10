# Vérification d'un personnage dans Blender avant export (V2.1, Destino).
# Miroir des conventions de src/3d/characters/conventions.js : garder les deux fichiers alignés.
#
#   blender --background modele.blend --python tools/blender/verifier_personnage.py
#
# Contrôle : armature à l'échelle 1 et sans rotation, os reconnus, orientation (face vers -Y, gauche en +X),
# taille, triangles, matériaux, shape keys d'expressions. N'écrit rien dans le fichier .blend.
# Exécuté avec Blender 5.3 sur les corps MPFB (1er décembre 2026).
import re
import sys

import bpy

COTES = {"D": ("Right", "r", "R"), "G": ("Left", "l", "L")}
ALIAS_OS = {
    "bassin": ["Hips", "pelvis", "hips", "root_hips"],
    "ventre": ["Spine", "spine_01", "spine"],
    "torse": ["Spine2", "spine_03", "chest", "Spine1", "spine_02"],
    "cou": ["Neck", "neck_01", "neck"],
    "tete": ["Head", "head"],
}
for c, (mix, ue, bl) in COTES.items():
    ALIAS_OS.update({
        "epaule" + c: [mix + "Arm", "upperarm_" + ue, "upper_arm." + bl, "upperarm." + bl],
        "coude" + c: [mix + "ForeArm", "lowerarm_" + ue, "forearm." + bl, "lowerarm." + bl],
        "main" + c: [mix + "Hand", "hand_" + ue, "hand." + bl],
        "hanche" + c: [mix + "UpLeg", "thigh_" + ue, "thigh." + bl, "upperleg." + bl],
        "genou" + c: [mix + "Leg", "calf_" + ue, "shin." + bl, "lowerleg." + bl],
        "pied" + c: [mix + "Foot", "foot_" + ue, "foot." + bl],
    })
CANAUX_VISAGE = {
    "sourire": ["mouthSmileLeft", "mouthSmileRight", "mouthSmile", "sourire", "smile"],
    "moue": ["mouthFrownLeft", "mouthFrownRight", "mouthFrown", "triste", "frown"],
    "bouche": ["jawOpen", "mouthOpen", "boucheOuverte"],
    "clignG": ["eyeBlinkLeft", "clignementG", "blinkLeft"],
    "clignD": ["eyeBlinkRight", "clignementD", "blinkRight"],
    "sourcilsHaut": ["browInnerUp", "browOuterUpLeft", "browOuterUpRight", "sourcilsLeves"],
    "sourcilsBas": ["browDownLeft", "browDownRight", "sourcilsFronces"],
}
TEINTES = {"peau": ["peau", "skin", "body"], "cheveux": ["cheveux", "hair", "sourcils", "brows"],
           "haut": ["haut", "top", "shirt"], "bas": ["bas", "pants", "bottom"], "chaussures": ["chaussures", "shoes"]}
BUDGET = {"trianglesTotal": 40000, "trianglesLod0": 20000, "trianglesLod1": 7000, "trianglesLod2": 2000, "osMax": 120, "materiauxMax": 6}


def norm_os(s):
    return re.sub(r"[^a-z0-9]", "", re.sub(r"^.*:", "", s).lower())


def norm_morph(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def personnage(collection=None):
    """Armature et maillages à exporter : ceux de la collection donnée, sinon la première armature de la scène."""
    objets = bpy.data.collections[collection].all_objects if collection else bpy.context.scene.objects
    armatures = [o for o in objets if o.type == "ARMATURE"]
    if not armatures:
        return None, []
    arm = armatures[0]
    maillages = [o for o in objets if o.type == "MESH" and (o.parent == arm or any(m.type == "ARMATURE" and m.object == arm for m in o.modifiers))]
    return arm, maillages


def triangles(obj):
    """Triangles après modificateurs (hors armature), sans modifier le fichier."""
    dg = bpy.context.evaluated_depsgraph_get()
    ev = obj.evaluated_get(dg)
    me = ev.to_mesh()
    me.calc_loop_triangles()
    n = len(me.loop_triangles)
    ev.to_mesh_clear()
    return n


def verifier(collection=None):
    err, avert, info = [], [], []
    arm, maillages = personnage(collection)
    if not arm:
        return ["aucune armature trouvée"], avert, info
    if not maillages:
        err.append("aucun maillage lié à l'armature « %s »" % arm.name)

    # Transformations appliquées (sinon l'échelle et les axes sont faux à l'export)
    if any(abs(s - 1) > 1e-4 for s in arm.scale) or any(abs(r) > 1e-4 for r in arm.rotation_euler):
        err.append("armature avec échelle ou rotation : Ctrl+A > Toutes les transformations")

    # Os
    os_deform = [b for b in arm.data.bones if b.use_deform]
    info.append("%d os (%d déformants)" % (len(arm.data.bones), len(os_deform)))
    if len(os_deform) > BUDGET["osMax"]:
        avert.append("%d os déformants (> %d)" % (len(os_deform), BUDGET["osMax"]))
    par_nom = {norm_os(b.name): b for b in arm.data.bones}
    lien = {}
    for os_, alias in ALIAS_OS.items():
        b = next((par_nom[norm_os(a)] for a in alias if norm_os(a) in par_nom), None)
        if b is None:
            err.append("os « %s » introuvable (noms acceptés : %s…)" % (os_, ", ".join(alias[:3])))
        else:
            lien[os_] = b
    mw = arm.matrix_world
    if "bassin" in lien and "tete" in lien:
        hanches = (mw @ lien["bassin"].head_local).z
        tete = (mw @ lien["tete"].head_local).z
        info.append("bassin à %.2f m, tête à %.2f m" % (hanches, tete))
        if hanches <= 0:
            err.append("bassin sous le sol")
        if hanches < 0.6 or hanches > 1.3:
            avert.append("taille inhabituelle : vérifier l'échelle (1 unité = 1 m)")
    if "piedG" in lien:
        p = lien["piedG"]
        if (mw @ p.tail_local).y > (mw @ p.head_local).y:
            err.append("le personnage regarde vers +Y : il doit regarder vers -Y (vue de face Blender)")
    if "epauleG" in lien and "epauleD" in lien:
        if (mw @ lien["epauleG"].head_local).x < (mw @ lien["epauleD"].head_local).x:
            err.append("gauche et droite inversées (l'épaule gauche doit être en +X)")

    # Triangles, matériaux, shape keys
    lod = {0: 0, 1: 0, 2: 0}
    corps_tris = 0
    mats, cles = set(), set()
    for m in maillages:
        niveau = re.search(r"_LOD([12])$", m.name, re.I)
        t = triangles(m)
        lod[int(niveau.group(1)) if niveau else 0] += t
        if not niveau and m.name.startswith("corps"):
            corps_tris += t
        mats.update(s.material.name for s in m.material_slots if s.material)
        if m.data.shape_keys:
            cles.update(norm_morph(k.name) for k in m.data.shape_keys.key_blocks)
    info.append("%d triangles (LOD0), %d (LOD1), %d (LOD2)" % (lod[0], lod[1], lod[2]))
    if corps_tris > BUDGET["trianglesLod0"]:
        err.append("corps : %d triangles (budget %d)" % (corps_tris, BUDGET["trianglesLod0"]))
    if lod[0] > BUDGET["trianglesTotal"]:
        err.append("personnage complet : %d triangles au LOD0 (budget %d)" % (lod[0], BUDGET["trianglesTotal"]))
    if lod[1] > BUDGET["trianglesLod1"]:
        avert.append("LOD1 au-dessus du budget (%d)" % BUDGET["trianglesLod1"])
    if lod[2] > BUDGET["trianglesLod2"]:
        avert.append("LOD2 au-dessus du budget (%d)" % BUDGET["trianglesLod2"])
    info.append("%d matériaux : %s" % (len(mats), ", ".join(sorted(mats))))
    if len(mats) > BUDGET["materiauxMax"]:
        avert.append("%d matériaux (> %d) : un appel de dessin par matériau et par personnage" % (len(mats), BUDGET["materiauxMax"]))
    if not any(m.lower().startswith(a) for m in mats for a in TEINTES["peau"]):
        avert.append("aucun matériau « peau » : la couleur de peau ne sera pas appliquée")
    canaux = [c for c, noms in CANAUX_VISAGE.items() if any(norm_morph(n) in cles for n in noms)]
    info.append("expressions : %s" % (", ".join(canaux) or "aucune"))
    manquent = [c for c in CANAUX_VISAGE if c not in canaux]
    if manquent:
        avert.append("expressions absentes : %s" % ", ".join(manquent))
    return err, avert, info


def afficher(err, avert, info):
    print("\n".join(["  " + " · ".join(info)] + ["  ✘ " + e for e in err] + ["  ⚠ " + a for a in avert]))
    print("  ✔ prêt pour l'export" if not err else "  ✘ à corriger avant l'export")


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    col = args[args.index("--collection") + 1] if "--collection" in args else None
    e, a, i = verifier(col)
    afficher(e, a, i)
    sys.exit(1 if e else 0)
