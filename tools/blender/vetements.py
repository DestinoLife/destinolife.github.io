# Vêtements à couleurs paramétrables (V2.1.4) : la tenue MakeHuman (un seul maillage, une seule texture) est
# découpée en matériaux « haut », « bas », « chemise » (couche intérieure) et « cravate », et sa texture est neutralisée région
# par région (niveaux de gris, moyenne ramenée à NEUTRE) : le jeu multiplie par la couleur de la tenue du
# personnage (OUTFITS, tenues aléatoires des passants) en gardant plis, coutures et grain du tissu.
# Utilisé par creer_base_mpfb.py.
import bmesh
import bpy
import numpy as np

NEUTRE = 0.82  # luminance moyenne après neutralisation (1 = couleur exacte, un peu moins pour garder les clairs)
CONTRASTE = 0.7
CLAIR_MAX = 1.35

# Rôle de chaque morceau (composante connexe, du plus grand au plus petit) quand la règle par défaut
# (au-dessus des hanches = haut, sinon bas) ne suffit pas
ROLES = {
    "male_casualsuit05": ["haut", "bas", "chemise", "haut"],  # veste, jean, chemise dessous, col
    "male_worksuit01": ["bas", "haut"],  # salopette (couleur du bas), tee-shirt ; boutons : bas
    "female_casualsuit02": ["bas", "haut", "bas"],  # short, tee-shirt, ceinture
}
# Costume : la chemise (avec la cravate) est un îlot UV du haut, étroit et placé sur la poitrine
CHEMISE_ILOT = {"male_elegantsuit01"}


def composantes(bm):
    vu, res = set(), []
    for v in bm.verts:
        if v in vu:
            continue
        pile, groupe = [v], []
        vu.add(v)
        while pile:
            x = pile.pop()
            groupe.append(x)
            for e in x.link_edges:
                y = e.other_vert(x)
                if y not in vu:
                    vu.add(y)
                    pile.append(y)
        res.append({f for x in groupe for f in x.link_faces})
    return sorted(res, key=len, reverse=True)


def ilots_uv(faces, uv):
    """Îlots UV d'un ensemble de faces (faces voisines dont l'arête commune a les mêmes UV des deux côtés)."""
    reste, res = set(faces), []
    while reste:
        f0 = reste.pop()
        pile, ilot = [f0], {f0}
        while pile:
            f = pile.pop()
            for l in f.loops:
                e = l.edge
                for l2 in e.link_loops:
                    g = l2.face
                    if g in reste and (l2[uv].uv - l.link_loop_next[uv].uv).length < 1e-4 and (l2.link_loop_next[uv].uv - l[uv].uv).length < 1e-4:
                        reste.discard(g)
                        ilot.add(g)
                        pile.append(g)
        res.append(ilot)
    return res


def image_diffuse(mat):
    nt = mat.node_tree if mat else None
    bsdf = nt and nt.nodes.get("Principled BSDF")
    if bsdf and bsdf.inputs["Base Color"].is_linked:
        n = bsdf.inputs["Base Color"].links[0].from_node
        if n.type == "TEX_IMAGE":
            return n.image
    return next((n.image for n in nt.nodes if n.type == "TEX_IMAGE" and n.image and "diffuse" in n.image.name.lower()), None) if nt else None


def masque(img, faces, uv):
    """Texels couverts par les faces (rastérisation des triangles UV)."""
    W, H = img.size
    m = np.zeros((H, W), bool)
    for f in faces:
        pts = [l[uv].uv for l in f.loops]
        for k in range(1, len(pts) - 1):
            a, b, c = (np.array([p.x % 1.0 * W, p.y % 1.0 * H]) for p in (pts[0], pts[k], pts[k + 1]))
            if max(abs(a - b).max(), abs(a - c).max()) > W / 2:
                continue  # triangle à cheval sur la répétition : ignoré
            x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int)
            x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int)
            x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W - 1, x1), min(H - 1, y1)
            if x1 < x0 or y1 < y0:
                continue
            ys, xs = np.mgrid[y0:y1 + 1, x0:x1 + 1]
            px, py = xs + 0.5, ys + 0.5
            d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(d) < 1e-9:
                continue
            l1 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / d
            l2 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / d
            dedans = (l1 >= -0.02) & (l2 >= -0.02) & (1 - l1 - l2 >= -0.02)
            m[y0:y1 + 1, x0:x1 + 1] |= dedans
    return m


def neutraliser(img, regions):
    """Niveaux de gris, moyenne de chaque région (masque) ramenée à NEUTRE ; alpha conservé."""
    W, H = img.size
    px = np.empty(W * H * 4, np.float32)
    img.pixels.foreach_get(px)
    px = px.reshape(H, W, 4)
    lum = 0.2126 * px[:, :, 0] + 0.7152 * px[:, :, 1] + 0.0722 * px[:, :, 2]
    # contraste adouci (exposant < 1) : plis et grain gardés, sans taches blanches d'usure ni noirs bouchés
    # clairs plafonnés (usures, revers blanchis du jean) pour qu'ils ne restent pas blancs une fois teints
    sortie = np.minimum(lum / max(1e-3, lum.mean()), CLAIR_MAX) ** CONTRASTE * NEUTRE
    for m in regions:
        if m.any():
            sortie[m] = np.minimum(lum[m] / max(1e-3, lum[m].mean()), CLAIR_MAX) ** CONTRASTE * NEUTRE
    sortie = np.clip(sortie, 0, 1)
    px[:, :, 0] = px[:, :, 1] = px[:, :, 2] = sortie
    img.pixels.foreach_set(px.ravel())
    img.update()
    img.pack()  # gardée telle quelle dans le .blend (sinon rechargée depuis le fichier d'origine)


def preparer_tenue(o, asset, z_hanches):
    """Découpe la tenue en haut / bas / chemise et neutralise sa texture. Renvoie {rôle: nb de faces}."""
    base = o.material_slots[0].material if o.material_slots else None
    img = image_diffuse(base)
    me = o.data
    bm = bmesh.new()
    bm.from_mesh(me)
    uv = bm.loops.layers.uv.active
    role = {}
    comps = composantes(bm)
    roles = ROLES.get(asset, [])
    for i, faces in enumerate(comps):
        if len(comps) == 1:  # haut et bas soudés : on répartit par îlots UV
            for ilot in ilots_uv(faces, uv):
                z = sum(f.calc_center_median().z for f in ilot) / len(ilot)
                for f in ilot:
                    role[f] = "haut" if z > z_hanches + 0.05 else "bas"
            continue
        r = roles[i] if i < len(roles) else (roles[0] if roles else None)  # petits morceaux (boutons) : rôle principal
        if r is None:
            zmin = min(v.co.z for f in faces for v in f.verts)
            r = "haut" if zmin > z_hanches - 0.15 else "bas"
        for f in faces:
            role[f] = r
    if asset in CHEMISE_ILOT:
        for ilot in ilots_uv([f for f in bm.faces if role.get(f) == "haut"], uv):
            cs = [f.calc_center_median() for f in ilot]
            if max(abs(c.x) for c in cs) < 0.1 and min(c.z for c in cs) > z_hanches + 0.15:
                for f, c in zip(ilot, cs):
                    # cravate : bande centrale la plus en avant, sous le col
                    role[f] = "cravate" if abs(c.x) < 0.022 and c.y < -0.12 and c.z < z_hanches + 0.47 else "chemise"
    noms = [r for r in ("haut", "bas", "chemise", "cravate") if r in role.values()]
    if img:
        neutraliser(img, [masque(img, [f for f in bm.faces if role.get(f) == r], uv) for r in noms])
    mats = []
    for r in noms:
        m = base.copy()
        m.name = r
        mats.append(m)
    for f in bm.faces:
        f.material_index = noms.index(role.get(f, "haut"))
    # matériaux d'abord : vider la liste après coup remettrait toutes les faces sur le premier
    me.materials.clear()
    for m in mats:
        me.materials.append(m)
    bm.to_mesh(me)
    bm.free()
    return {r: sum(1 for x in role.values() if x == r) for r in noms}


def neutraliser_chaussures(o):
    for slot in o.material_slots:
        img = image_diffuse(slot.material)
        if img and not img.get("neutre"):
            neutraliser(img, [])
            img["neutre"] = True
