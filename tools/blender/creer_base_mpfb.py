# Création d'un corps de base adulte avec MPFB (MakeHuman pour Blender), prêt pour Destino (V2.1.1).
#
#   blender --background --factory-startup --python tools/blender/creer_base_mpfb.py -- --genre f --sortie public/3d/personnages/adulte_f.glb [--blend sortie.blend] [--nu]
#
# Habillage (V2.1.3 et V2.1.4, sauf --nu) : tenue, chaussures, coiffure, sourcils, cils et yeux du paquet
# « MakeHuman system assets » (CC0), installé dans MPFB. Choix par défaut ci-dessous (TENUES), modifiables par
# --tenue, --chaussures, --cheveux, --sourcils.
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
# --coiffures DOSSIER : exporte à part chaque coiffure (V2.1.3), rattachée au même squelette que le corps
COIFFURES_DIR = option("--coiffures")
# --age ANS (V2.1.6) : âge du corps (25 par défaut) ; --prefixe : début du nom des coiffures (ex. « enfant_ »)
AGE = float(option("--age", "25"))
PREFIXE = option("--prefixe", "")
# --garder a,b : n'exporte que ces coiffures (bébés : duvet « rase » seulement)
COIF_GARDEES = option("--garder")
COIF_GARDEES = set(COIF_GARDEES.split(",")) if COIF_GARDEES else None


def age_macro(a):
    """Âge en années → curseur « age » de MakeHuman (0 → 1 an, 0,1875 → 11 ans, 0,5 → 25 ans, 1 → 90 ans)."""
    if a <= 11:
        return max(0.0, (a - 1) / 10 * 0.1875)
    if a <= 25:
        return 0.1875 + (a - 11) / 14 * 0.3125
    return min(1.0, 0.5 + (a - 25) / 65 * 0.5)
if GENRE not in ("f", "h") or not (SORTIE or COIFFURES_DIR):
    print("Usage : ... -- --genre f|h --sortie fichier.glb [--blend fichier.blend] [--forcer]")
    sys.exit(2)

if not addon_utils.enable("bl_ext.blender_org.mpfb", default_set=True, persistent=False):
    print("✘ Extension MPFB introuvable : l'installer depuis Blender (Édition > Préférences > Extensions)")
    sys.exit(1)
from bl_ext.blender_org.mpfb.services.humanservice import HumanService  # noqa: E402
from bl_ext.blender_org.mpfb.services.targetservice import TargetService  # noqa: E402
from exporter_personnage import exporter, exporter_objets  # noqa: E402

DONNEES = os.path.join(os.path.dirname(sys.modules["bl_ext.blender_org.mpfb"].__file__), "data")

# 1. Humain adulte, morphologie moyenne (les variations viendront des morphs de personnalisation, V2.1.5)
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
macro = {"gender": 0.0 if GENRE == "f" else 1.0, "age": age_macro(AGE), "muscle": 0.5, "weight": 0.5, "proportions": 0.5,
         "height": 0.5, "cupsize": 0.5, "firmness": 0.5, "race": {"asian": 0.33, "caucasian": 0.34, "african": 0.33}}
corps = HumanService.create_human(macro_detail_dict=macro)
corps.name = "corps_" + GENRE
bpy.context.view_layer.objects.active = corps

# 1 bis. Stylisation (V2.1.2, bible artistique « Cozy Premium ») : tête un peu plus grande (≈ 1/7 de la
# hauteur), yeux plus grands et plus ouverts, lèvres dessinées et sourire au repos, nez plus fin, joues
# douces. Cibles MakeHuman (CC0) appliquées avant de figer la morphologie. --sans-stylisation pour comparer.
STYLISATION = {
    # Réglée en direct dans Blender (MCP, atelier « Atelier visages », 2026-12-10) : yeux plus grands mais en amande
    # (une version plus poussée donnait un regard fixe et enfantin, exclu par la bible), lèvres pleines, nez affiné.
    "commun": {"head/head-scale-vert-incr": 0.5, "head/head-scale-horiz-incr": 0.4, "head/head-scale-depth-incr": 0.35,
               "eyes/l-eye-corner1-up": 0.35, "eyes/r-eye-corner1-up": 0.35, "eyes/l-eye-trans-up": 0.1, "eyes/r-eye-trans-up": 0.1,
               "mouth/mouth-cupidsbow-incr": 0.6, "mouth/mouth-angles-up": 0.35, "eyebrows/eyebrows-trans-up": 0.1},
    "f": {"head/head-round": 0.25, "eyes/l-eye-scale-incr": 1.1, "eyes/r-eye-scale-incr": 1.1, "eyes/l-eye-height2-incr": 0.45,
          "eyes/r-eye-height2-incr": 0.45, "mouth/mouth-upperlip-volume-incr": 0.55, "mouth/mouth-lowerlip-volume-incr": 0.65,
          "mouth/mouth-scale-horiz-decr": 0.1, "nose/nose-scale-horiz-decr": 0.35, "nose/nose-scale-vert-decr": 0.15,
          "nose/nose-point-width-decr": 0.4, "nose/nose-volume-decr": 0.35, "nose/nose-point-up": 0.1,
          "cheek/l-cheek-volume-incr": 0.3, "cheek/r-cheek-volume-incr": 0.3, "chin/chin-width-decr": 0.35, "chin/chin-height-decr": 0.05},
    "h": {"head/head-round": 0.1, "eyes/l-eye-scale-incr": 0.8, "eyes/r-eye-scale-incr": 0.8, "eyes/l-eye-height2-incr": 0.3,
          "eyes/r-eye-height2-incr": 0.3, "mouth/mouth-upperlip-volume-incr": 0.3, "mouth/mouth-lowerlip-volume-incr": 0.4,
          "nose/nose-scale-horiz-decr": 0.2, "nose/nose-point-width-decr": 0.25, "nose/nose-volume-decr": 0.2,
          "cheek/l-cheek-volume-incr": 0.15, "cheek/r-cheek-volume-incr": 0.15},
}


def styliser(h):
    if "--sans-stylisation" in args:
        return 0
    cibles = dict(STYLISATION["commun"], **STYLISATION[GENRE])
    racine_cibles = os.path.join(DONNEES, "targets")
    for nom, poids in cibles.items():
        dossier, fichier = nom.split("/")
        TargetService.load_target(h, os.path.join(racine_cibles, dossier, fichier + ".target.gz"), weight=poids, name="style_" + fichier)
    return len(cibles)


print("Stylisation : %d cibles" % styliser(corps))
TargetService.bake_targets(corps)  # la morphologie (et la stylisation) devient la forme de base

# 1 ter. Vieillesse (V2.1.6) : le même humain à 78 ans (curseur d'âge MakeHuman), en clé de forme du corps adulte ;
# le jeu la règle selon l'âge (visage et silhouette qui s'affaissent), vêtements et pilosité la suivent
if AGE >= 18 and "--sans-vieillesse" not in args:
    vieux = HumanService.create_human(macro_detail_dict=dict(macro, age=age_macro(78)))
    styliser(vieux)
    TargetService.bake_targets(vieux)
    if len(vieux.data.vertices) == len(corps.data.vertices):
        if not corps.data.shape_keys:
            corps.shape_key_add(name="Basis", from_mix=False)
        cle_v = corps.shape_key_add(name="vieillesse", from_mix=False)
        # Même taille que l'adulte : la clé ne garde que l'affaissement des traits et de la silhouette (les
        # articulations restent sur les os) ; le tassement est réglé dans le jeu (échelle selon l'âge)
        hj = max(v.co.z for v in corps.data.vertices) - min(v.co.z for v in corps.data.vertices)
        zb = min(v.co.z for v in vieux.data.vertices)
        hv = max(v.co.z for v in vieux.data.vertices) - zb
        k = hj / hv
        zj = min(v.co.z for v in corps.data.vertices)
        for i, v in enumerate(vieux.data.vertices):
            cle_v.data[i].co = Vector((v.co.x * k, v.co.y * k, zj + (v.co.z - zb) * k))
        print("Vieillesse : taille ramenée de %.3f à %.3f m" % (hv, hj))
        cle_v.value = 0.0
        print("Vieillesse : clé ajoutée (78 ans)")
    else:
        print("⚠ Vieillesse : topologie différente, clé ignorée")
    me_v = vieux.data
    bpy.data.objects.remove(vieux)
    bpy.data.meshes.remove(me_v)
    bpy.context.view_layer.objects.active = corps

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
# 2 bis. Formes du visage (V2.1.5, curseurs de l'éditeur) : une clé par curseur, réglée par le jeu entre -1 et 1
# (influence négative = cible inverse). Uniquement des zones que ne recouvrent ni coiffures ni vêtements.
CIBLES = os.path.join(DONNEES, "targets")
FORMES = {
    "formeNez": {"nose/nose-scale-horiz-incr": 0.4, "nose/nose-volume-incr": 0.25, "nose/nose-nostrils-width-incr": 0.25},
    "formeMachoire": {"chin/chin-width-incr": 0.4, "chin/chin-bones-incr": 0.25},
    "formeLevres": {"mouth/mouth-upperlip-volume-incr": 0.45, "mouth/mouth-lowerlip-volume-incr": 0.45},
    "formeJoues": {"cheek/l-cheek-volume-incr": 0.35, "cheek/r-cheek-volume-incr": 0.35, "cheek/l-cheek-bones-incr": 0.2, "cheek/r-cheek-bones-incr": 0.2},
}
for nom, unites in FORMES.items():
    for u, w in unites.items():
        TargetService.load_target(corps, os.path.join(CIBLES, *u.split("/")) + ".target.gz", weight=w, name="tmp_" + u.split("/")[1])
    cles = corps.data.shape_keys.key_blocks
    poids = {"tmp_" + u.split("/")[1]: w for u, w in unites.items()}
    temporaires = list(poids)
    for k in cles:
        k.value = poids.get(k.name, 0.0)
    nouvelle = corps.shape_key_add(name=nom, from_mix=True)
    nouvelle.value = 0.0
    for tmp in temporaires:
        corps.shape_key_remove(cles[tmp])
print("Expressions :", [k.name for k in corps.data.shape_keys.key_blocks[1:]])

# 3. Squelette Mixamo de MPFB, avec ses poids (placé grâce aux géométries d'aide : avant leur suppression)
squelette = HumanService.add_builtin_rig(corps, "mixamo", import_weights=True)
squelette.name = "squelette_" + GENRE
print("Os :", len(squelette.data.bones))
bpy.context.view_layer.objects.active = corps

# 3 bis. Habillage (MPFB ajuste vêtements et cheveux sur le corps, géométries d'aide comprises : avant leur suppression)
HABILLE = "--nu" not in args
COUPE = None
TENUES = {
    "f": {"tenue": "female_casualsuit01", "chaussures": "shoes01", "cheveux": "bob02", "sourcils": "eyebrow001"},
    "h": {"tenue": "male_casualsuit03", "chaussures": "shoes02", "cheveux": "short02", "sourcils": "eyebrow002"},
}
CHOIX = {k: option("--" + k, v) for k, v in TENUES[GENRE].items()}
if COIFFURES_DIR:
    CHOIX["cheveux"] = "aucun"
# Coiffures du jeu (src/data/look.js, HAIRSTYLES) → coiffure MakeHuman (CC0). Rasé, foulard, chignon, afro et
# bouclé sont des créations originales (accessoires_tete.py) ; « chauve » n'a pas de fichier.
COIFFURES = {
    "f": {"court": "bob01", "fade": "short03", "long": "long01", "queue": "ponytail01", "tresses": "braid01"},
    "h": {"court": "short02", "fade": "short01", "long": "long01", "queue": "ponytail01", "tresses": "braid01"},
}
coif_objs = {}  # coiffure MakeHuman → objet
ajouts = {}  # nom de convention du matériau → objet
if HABILLE:
    from bl_ext.blender_org.mpfb.services.assetservice import AssetService  # noqa: E402
    def chemin(dossier, nom):
        p = AssetService.find_asset_absolute_path(nom + "/" + nom + ".mhclo", dossier)
        if not p:
            print("✘ Asset introuvable : %s/%s (paquet MakeHuman system assets installé dans MPFB ?)" % (dossier, nom))
            sys.exit(1)
        return p
    for conv, typ, dossier, nom in [("tenue", "Clothes", "clothes", CHOIX["tenue"]), ("chaussures", "Clothes", "clothes", CHOIX["chaussures"]),
                                    ("cheveux", "Hair", "hair", CHOIX["cheveux"]), ("sourcils", "Eyebrows", "eyebrows", CHOIX["sourcils"]),
                                    ("cils", "Eyelashes", "eyelashes", "eyelashes01"), ("yeux", "Eyes", "eyes", "low-poly")]:
        if nom == "aucun":
            continue
        o = HumanService.add_mhclo_asset(chemin(dossier, nom), corps, asset_type=typ, subdiv_levels=0, material_type="MAKESKIN")
        o.name = conv + "_" + GENRE
        for m in o.modifiers:
            if m.type == "SUBSURF":
                o.modifiers.remove(m)
        ajouts[conv] = o
    if COIFFURES_DIR:
        for nom in sorted(set(COIFFURES[GENRE].values())):
            o = HumanService.add_mhclo_asset(chemin("hair", nom), corps, asset_type="Hair", subdiv_levels=0, material_type="MAKESKIN")
            o.name = "coif_" + nom
            for m in o.modifiers:
                if m.type == "SUBSURF":
                    o.modifiers.remove(m)
            coif_objs[nom] = o
        print("Coiffures ajustées :", ", ".join(coif_objs))
    print("Habillage :", {k: CHOIX.get(k, "") for k in ajouts})
    # --bermuda : pantalon coupé au-dessus du genou (shorts de sport, plage) ; la peau des mollets est gardée
    COUPE = None
    if "--bermuda" in args and "tenue" in ajouts:
        genou = next(b for b in squelette.data.bones if b.name.split(":")[-1] == "LeftLeg")
        COUPE = (squelette.matrix_world @ genou.head_local).z + 0.06
        import bmesh  # noqa: E402
        bm = bmesh.new()
        bm.from_mesh(ajouts["tenue"].data)
        from accessoires_tete import decouper  # noqa: E402  (coupe nette le long d'une ligne de niveau)
        decouper(bm, valeurs={v: v.co.z - COUPE for v in bm.verts})
        bm.to_mesh(ajouts["tenue"].data)
        bm.free()
        print("Bermuda : jambes coupées à %.2f m" % COUPE)
    bpy.context.view_layer.objects.active = corps

# 3 bis. Tige des chaussures cachée dans le bas du pantalon : supprimée (sinon elle traverse les jeans serrés)
if HABILLE and "tenue" in ajouts and "chaussures" in ajouts:
    import bmesh  # noqa: E402
    ourlet = min(v.co.z for v in ajouts["tenue"].data.vertices)
    if ourlet > 0.03:  # pantalon long (pas de jupe ni de short : l'ourlet est alors bien plus haut que les pieds)
        if ourlet < 0.2:
            bm = bmesh.new()
            bm.from_mesh(ajouts["chaussures"].data)
            haut = [f for f in bm.faces if all(v.co.z > ourlet + 0.02 for v in f.verts)]
            bmesh.ops.delete(bm, geom=haut, context="FACES")
            bm.to_mesh(ajouts["chaussures"].data)
            bm.free()
            print("Chaussures : %d faces cachées dans le pantalon retirées" % len(haut))

# 3 ter. Géométries d'aide supprimées (sauf dents et langue, et yeux si pas d'habillage), ainsi que la peau
# cachée sous les vêtements (groupes masqués par MPFB) : moins de triangles, pas de peau qui traverse le tissu
GARDER = {"body": "peau", "helper-upper-teeth": "bouche", "helper-lower-teeth": "bouche", "helper-tongue": "bouche"}
if not HABILLE:
    GARDER.update({"helper-l-eye": "yeux", "helper-r-eye": "yeux"})
caches = {m.vertex_group for m in corps.modifiers if m.type == "MASK" and m.invert_vertex_group and m.vertex_group}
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
ic = {corps.vertex_groups[n].index for n in caches if n in corps.vertex_groups}
cache = {v.index for v in corps.data.vertices if any(g.group in ic and g.weight > 0.5 for g in v.groups)
         and not (HABILLE and COUPE and v.co.z < COUPE + 0.05)}  # peau gardée jusque sous l'ourlet
print("Peau cachée sous les vêtements : %d sommets retirés" % len(cache))
for v in corps.data.vertices:
    v.select = v.index not in role or v.index in cache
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

# 4 bis. Peau détaillée (V2.1.2) : texture de peau jeune du paquet MakeHuman (CC0), neutralisée (divisée par sa
# couleur moyenne) pour que le jeu garde la teinte du personnage tout en conservant lèvres rosées, joues et grain.
import numpy as np  # noqa: E402
PEAUX = {"f": "young_caucasian_female/young_lightskinned_female_diffuse.png", "h": "young_caucasian_male/young_lightskinned_male_diffuse.png"}
if "--peau-unie" not in args:
    from bl_ext.blender_org.mpfb.services.locationservice import LocationService  # noqa: E402
    chemin_peau = os.path.join(LocationService.get_user_data(), "skins", PEAUX[GENRE])
    if os.path.exists(chemin_peau):
        img = bpy.data.images.load(chemin_peau)
        if max(img.size) > 1024:
            img.scale(1024, 1024)
        px = np.empty(len(img.pixels), dtype=np.float32)
        img.pixels.foreach_get(px)
        px = px.reshape(-1, 4)
        moyenne = px[px[:, 3] > 0.5, :3].mean(axis=0)
        px[:, :3] = np.clip(px[:, :3] / moyenne, 0, 1)  # moyenne ramenée à 1 : le jeu garde la teinte exacte
        img.pixels.foreach_set(px.ravel())
        img.name = "peau_detail"
        img.pack()
        mp = bpy.data.materials["peau"]
        tex = mp.node_tree.nodes.new("ShaderNodeTexImage")
        tex.image = img
        mp.node_tree.links.new(tex.outputs["Color"], mp.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
        print("Peau détaillée :", os.path.basename(chemin_peau))
    else:
        print("⚠ Texture de peau introuvable, peau unie :", chemin_peau)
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


def reporter(source, cible, cles_source, seulement=None):
    """Reporte les expressions de source sur cible : chaque sommet de la cible prend le point le plus proche
    de la source (au repos) et reçoit le déplacement de chaque expression, interpolé sur le triangle trouvé."""
    src = source.data
    src.calc_loop_triangles()
    tri_idx = [tuple(t.vertices) for t in src.loop_triangles]
    base = [v.co.copy() for v in cles_source[0].data]
    arbre = BVHTree.FromPolygons(base, tri_idx)
    noms = [k.name for k in cles_source[1:] if seulement is None or k.name in seulement]
    if not noms:
        return
    deltas = {n: [cles_source[n].data[i].co - base[i] for i in range(len(base))] for n in noms}
    mw = source.matrix_world.inverted() @ cible.matrix_world
    activer(cible)
    if not cible.data.shape_keys:
        cible.shape_key_add(name="Basis", from_mix=False)
    poids = []
    for v in cible.data.vertices:
        p = mw @ v.co
        _, _, ti, _ = arbre.find_nearest(p)
        i0, i1, i2 = tri_idx[ti]
        w = barycentric_transform(p, base[i0], base[i1], base[i2], Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
        w = Vector((max(0.0, w.x), max(0.0, w.y), max(0.0, w.z)))  # point projeté dans le triangle
        w /= (w.x + w.y + w.z) or 1.0
        poids.append((i0, i1, i2, w))
    rot = mw.to_3x3().inverted()
    for nom in noms:
        cle = cible.shape_key_add(name=nom, from_mix=False)
        cle.value = 0.0  # au repos (sinon le visage reste figé en pleine expression)
        d = deltas[nom]
        for j, (i0, i1, i2, w) in enumerate(poids):
            cle.data[j].co = cible.data.vertices[j].co + rot @ (d[i0] * w.x + d[i1] * w.y + d[i2] * w.z)


def amplitudes(o):
    """Déplacement maximal (mm) de chaque expression par rapport à la forme de base."""
    kb = o.data.shape_keys.key_blocks
    base = kb[0].data
    return {k.name: round(max((k.data[i].co - base[i].co).length for i in range(len(base))) * 1000, 1) for k in kb[1:]}


tris = triangles_de(corps)
# Vêtements et chaussures : seulement la vieillesse (la silhouette change dessous)
VETEMENTS_CLES = ("vieillesse",)
if tris <= BUDGET:
    for conv in ("sourcils", "cils"):
        if conv in ajouts:
            reporter(corps, ajouts[conv], corps.data.shape_keys.key_blocks)
    for conv in ("tenue", "chaussures"):
        if conv in ajouts:
            reporter(corps, ajouts[conv], corps.data.shape_keys.key_blocks, VETEMENTS_CLES)
else:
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
    for conv in ("sourcils", "cils"):
        if conv in ajouts:
            reporter(corps, ajouts[conv], cles)
    for conv in ("tenue", "chaussures"):
        if conv in ajouts:
            reporter(corps, ajouts[conv], cles, VETEMENTS_CLES)
    reporter(corps, leger, cles)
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

# 5 ter. Yeux et vieillesse (V2.1.6) : les globes sont rigides ; chaque œil se déplace comme les paupières qui
# l'entourent (moyenne du déplacement de la peau à moins de 3,5 cm de son centre), sinon il « flotte » au-dessus
if "yeux" in ajouts and corps.data.shape_keys and "vieillesse" in corps.data.shape_keys.key_blocks:
    yeux = ajouts["yeux"]
    kb = corps.data.shape_keys.key_blocks
    mc, my = corps.matrix_world, yeux.matrix_world
    if not yeux.data.shape_keys:
        yeux.shape_key_add(name="Basis", from_mix=False)
    cle_y = yeux.shape_key_add(name="vieillesse", from_mix=False)
    cle_y.value = 0.0
    rot_y = my.to_3x3().inverted()
    for cote in (1, -1):
        idx = [v.index for v in yeux.data.vertices if (my @ v.co).x * cote > 0]
        if not idx:
            continue
        centre = sum((my @ yeux.data.vertices[i].co for i in idx), Vector()) / len(idx)
        proches = [i for i in range(len(kb[0].data)) if ((mc @ kb[0].data[i].co) - centre).length < 0.035]
        if not proches:
            continue
        d = sum(((mc.to_3x3() @ (kb["vieillesse"].data[i].co - kb[0].data[i].co)) for i in proches), Vector()) / len(proches)
        for i in idx:
            cle_y.data[i].co = yeux.data.vertices[i].co + rot_y @ d
        print("Vieillesse, œil %s : %.1f mm" % ("gauche" if cote > 0 else "droit", d.length * 1000))

# 5 bis. Matériaux des vêtements, cheveux, sourcils, cils et yeux
# Logos : la bible interdit logos et marques. Certaines tenues du paquet portent le logo MakeHuman sur le devant
# du tee-shirt : on le recouvre avec le même endroit du dos (même tissu), bord fondu. Positions mesurées sur la
# texture : (u, v depuis le haut) du logo, du point équivalent au dos, demi-taille.
LOGOS = {
    "female_casualsuit01": ((0.797, 0.234), (0.307, 0.234), 0.11),
    "female_casualsuit02": ((0.797, 0.234), (0.307, 0.234), 0.11),
    "male_casualsuit02": ((0.553, 0.172), (0.17, 0.172), 0.085),
    "male_casualsuit04": ((0.553, 0.178), (0.225, 0.178), 0.085),
}
AVEC_LOGO_INEFFACABLE = {"male_casualsuit06"}  # « MAKEHUMAN » en grand sur le tee-shirt : à ne pas utiliser
if CHOIX.get("tenue") in AVEC_LOGO_INEFFACABLE and HABILLE:
    print("✘ Tenue %s : logo impossible à effacer, choisir une autre tenue" % CHOIX["tenue"])
    sys.exit(1)


def effacer_logo(img, dst, src, demi):
    w, h = img.size
    a = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(a)
    a = a.reshape(h, w, 4)
    r = int(demi * w)
    cy, cx, sy, sx = int((1 - dst[1]) * h), int(dst[0] * w), int((1 - src[1]) * h), int(src[0] * w)
    yy, xx = np.mgrid[-r:r, -r:r]
    m = np.clip((1 - np.sqrt(yy ** 2 + xx ** 2) / r) / 0.25, 0, 1)[..., None]
    a[cy - r:cy + r, cx - r:cx + r] = a[cy - r:cy + r, cx - r:cx + r] * (1 - m) + a[sy - r:sy + r, sx - r:sx + r] * m
    img.pixels.foreach_set(a.ravel())
    img.update()
    print("Logo effacé :", img.name)


def eclaircir(img):
    """Texture en niveaux de gris clairs (alpha conservé) : le jeu la multiplie par la couleur des cheveux."""
    px = list(img.pixels)
    lum = [0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2] for i in range(0, len(px), 4)]
    hi = max(lum) or 1.0
    for k, l in enumerate(lum):
        v = 0.5 + 0.5 * (l / hi)
        px[k * 4] = px[k * 4 + 1] = px[k * 4 + 2] = v
    img.pixels[:] = px
    img.update()
    img.pack()
for conv, o in list(ajouts.items()) + [("cheveux", c) for c in coif_objs.values()]:
    for i, slot in enumerate(o.material_slots):
        if not slot.material:
            continue
        m = slot.material.copy()
        m.name = conv if i == 0 else "%s_%d" % (conv, i)
        slot.material = m
        if not m.node_tree:
            continue
        for n in m.node_tree.nodes:
            if n.type == "TEX_IMAGE" and n.image:
                img = n.image
                if conv == "tenue" and CHOIX.get("tenue") in LOGOS and "diffuse" in (img.filepath or img.name).lower() and not img.get("logo_efface"):
                    effacer_logo(img, *LOGOS[CHOIX["tenue"]])
                    img["logo_efface"] = True
                if max(img.size) > 1024:
                    img.scale(*(max(1, int(s * 1024 / max(img.size))) for s in img.size))
                pass
            if conv == "yeux" and n.type == "BSDF_PRINCIPLED":
                n.inputs["Roughness"].default_value = 0.04  # cornée brillante : reflets
                n.inputs["Coat Weight"].default_value = 1.0
                n.inputs["Coat Roughness"].default_value = 0.02
            if n.type == "TEX_IMAGE" and n.image:
                img = n.image
                if conv == "yeux" and "--yeux-defaut" not in args:
                    from bl_ext.blender_org.mpfb.services.locationservice import LocationService  # noqa: E402
                    iris = os.path.join(LocationService.get_user_data(), "eyes", "materials", option("--yeux", "brownlight") + "_eye.png")
                    if os.path.exists(iris):
                        n.image = bpy.data.images.load(iris)
                        img = n.image
                if conv in ("cheveux", "sourcils") and n.outputs["Color"].is_linked:
                    eclaircir(img)
    for p in o.data.polygons:
        p.use_smooth = True

# 5 ter. Couleurs paramétrables (V2.1.4) : tenue découpée en haut / bas / chemise, textures neutralisées
if "tenue" in ajouts:
    import vetements  # noqa: E402
    hanches = next(b for b in squelette.data.bones if b.name.split(":")[-1] == "Hips")
    z_hanches = (squelette.matrix_world @ hanches.head_local).z
    print("Tenue en couleurs :", vetements.preparer_tenue(ajouts["tenue"], CHOIX["tenue"], z_hanches))
if "chaussures" in ajouts:
    import vetements  # noqa: E402
    vetements.neutraliser_chaussures(ajouts["chaussures"])

# 6. Lissage des normales et export
for p in corps.data.polygons:
    p.use_smooth = True
# 6 bis. Coiffures et barbes originales (V2.1.3) : rasé, foulard, chignon, bouclé, barbes (accessoires_tete.py)
originaux = {}
if COIFFURES_DIR:
    import accessoires_tete  # noqa: E402
    _, originaux = accessoires_tete.creer(corps, ajouts["yeux"], GENRE, reporter, [o for k, o in ajouts.items() if k == "tenue"])
    print("Créations originales :", ", ".join("%s (%d tri.)" % (k, sum(len(o.data.polygons) for o in v)) for k, v in originaux.items()))
    # Vieillesse (V2.1.6) : coiffures MakeHuman et originales suivent le crâne qui change (les barbes l'ont déjà)
    if corps.data.shape_keys and "vieillesse" in corps.data.shape_keys.key_blocks:
        for o in list(coif_objs.values()) + [o for k, v in originaux.items() if k not in ("trois", "barbe", "moustache", "bouc") for o in v]:
            reporter(corps, o, corps.data.shape_keys.key_blocks, ("vieillesse",))
if option("--blend"):
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(option("--blend")))
ok = True
if SORTIE:
    ok = exporter(SORTIE, forcer="--forcer" in args)
if COIFFURES_DIR:
    for c in coif_objs.values():
        c.hide_set(True)
    for cle, nom in COIFFURES[GENRE].items():
        if cle not in originaux and (COIF_GARDEES is None or cle in COIF_GARDEES):
            exporter_objets(os.path.join(COIFFURES_DIR, "%s%s_%s.glb" % (PREFIXE, GENRE, cle)), squelette, [coif_objs[nom]])
    for cle, objets in originaux.items():
        barbe = cle in ("trois", "barbe", "moustache", "bouc")
        if (barbe and AGE < 16) or (COIF_GARDEES is not None and cle not in COIF_GARDEES):
            continue  # pas de barbe avant 16 ans
        dossier = os.path.join(COIFFURES_DIR, "..", "barbes") if barbe else COIFFURES_DIR
        exporter_objets(os.path.normpath(os.path.join(dossier, "%s%s_%s.glb" % (PREFIXE, GENRE, cle))), squelette, objets)
        for o in objets:
            o.hide_set(True)
sys.exit(0 if ok else 1)
