# Coiffures et barbes absentes du paquet MakeHuman (V2.1.3) : créations originales, construites à partir de la
# peau du personnage (coques épousant le crâne ou le bas du visage), donc ajustées au corps et pondérées sur le
# même squelette. Utilisé par creer_base_mpfb.py (mode --coiffures).
#
#   rase     : coque collée au crâne, texture de cheveux ras (points) découpée en alpha test
#   foulard  : coque drapée sur la tête et le cou, visage dégagé (teinte look.foulardC)
#   chignon  : calotte tirée vers l'arrière + chignon torsadé
#   afro, boucles : volumes sculptés autour du crâne, boucles en couleur et en relief (normal map)
#   barbes   : trois (3 jours), barbe, moustache, bouc ; reçoivent les expressions du visage
#
# Repères mesurés sur le corps : centre des yeux, coins de la bouche (expression mouthSmile), menton (jawOpen).
import math
import random

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def interp(x, pts):
    """Interpolation linéaire par morceaux (pts triés par x)."""
    if x <= pts[0][0]:
        return pts[0][1]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return pts[-1][1]


class Tete:
    """Repères du visage, en coordonnées monde (personnage face à −Y, haut +Z)."""

    def __init__(self, corps, yeux):
        mw = corps.matrix_world
        kb = corps.data.shape_keys.key_blocks
        base = kb[0].data
        self.mw = mw
        ys = [yeux.matrix_world @ v.co for v in yeux.data.vertices]
        c = sum(ys, Vector()) / len(ys)
        self.ze = c.z

        def plus_bouge(nom):
            k = kb[nom].data
            i = max(range(len(base)), key=lambda j: (k[j].co - base[j].co).length_squared)
            return mw @ base[i].co
        coin = plus_bouge("mouthSmile")
        self.zm, self.wm = coin.z, abs(coin.x)
        self.zc = plus_bouge("jawOpen").z  # dessous du menton
        pts = [mw @ v.co for v in corps.data.vertices]
        anneau = [p for p in pts if abs(p.z - self.ze) < 0.012 and abs(p.x) < 0.02]
        self.yc = (min(p.y for p in anneau) + max(p.y for p in anneau)) / 2
        self.pts = pts

    def theta(self, p):
        """Angle autour de l'axe vertical de la tête : 0 devant, ±π derrière."""
        return abs(math.atan2(p.x, -(p.y - self.yc)))

    # --- zones : fonctions signées (> 0 dedans, < 0 dehors, ≈ distance en m) ; la coque est découpée sur
    # la courbe f = 0, d'où un bord net et lisse même sur un maillage allégé ---------------------------------
    def crane(self, p):
        ze = self.ze
        seuil = interp(self.theta(p), [(0, ze + .062), (0.7, ze + .057), (1.0, ze + .036), (1.85, ze + .03), (2.4, ze - .045), (math.pi, ze - .085)])
        return min(p.z - seuil, 0.13 - abs(p.x))

    def crane_large(self, p):
        ze = self.ze
        seuil = interp(self.theta(p), [(0, ze + .055), (0.7, ze + .05), (1.0, ze + .03), (1.85, ze + .02), (2.4, ze - .05), (math.pi, ze - .08)])
        return min(p.z - seuil, 0.15 - abs(p.x))

    def levres(self, p):
        """> 0 hors des lèvres."""
        if self.theta(p) > 0.7:
            return 1.0
        dz = p.z - self.zm
        ry = 0.0075 if dz > 0 else 0.0095
        return (math.sqrt((p.x / (self.wm + 0.003)) ** 2 + (dz / ry) ** 2) - 1) * 0.008

    def barbe(self, p):
        t = self.theta(p)
        ze, zm, zc = self.ze, self.zm, self.zc
        haut = interp(t, [(0, zm + .012), (0.3, zm + .014), (0.55, zm + .02), (0.9, ze - .036), (1.3, ze - .012), (1.45, ze + .0)])
        bas = interp(t, [(0, zc - .03), (0.8, zc - .022), (1.2, zm - .03), (1.45, ze - .06)])
        return min(haut - p.z, p.z - bas, (1.45 - t) * 0.08, self.levres(p))

    def moustache(self, p):
        t, zm, wm, x = self.theta(p), self.zm, self.wm, abs(p.x)
        dessus = min(p.z - (zm + 0.002), zm + 0.016 - p.z, wm + 0.003 - x)
        tombant = min(x - (wm - 0.004), wm + 0.007 - x, p.z - (zm - 0.013), zm + 0.012 - p.z)
        return min(max(dessus, tombant), (0.8 - t) * 0.08, self.levres(p))

    def bouc(self, p):
        menton = min(0.024 - abs(p.x), p.z - (self.zc - 0.014), self.zm - 0.011 - p.z, (0.8 - self.theta(p)) * 0.08)
        return max(self.moustache(p), min(menton, self.levres(p)))

    def foulard(self, p):
        ze, zm, zc = self.ze, self.zm, self.zc
        base = min(p.z - (ze - 0.25), 0.15 - abs(p.x))
        t = self.theta(p)
        lim = interp(p.z, [(zc - .01, 0.45), (zm, 0.95), (ze, 1.08), (ze + .045, 0.9)])
        visage = min(p.z - (zc - 0.01), ze + 0.045 - p.z, (lim - t) * 0.08)
        return min(base, -visage)


# --- textures ---------------------------------------------------------------------------------------------
def texture(nom, taille, motif, graine=7):
    """Image RGBA générée (gris clair, teintée par le jeu), empaquetée dans le fichier."""
    rng = np.random.default_rng(graine)
    px = motif(rng, taille).astype(np.float32)
    img = bpy.data.images.new(nom, taille, taille, alpha=True)
    img.pixels.foreach_set(px.ravel())
    img.pack()
    return img


def points(densite, rayon=1):
    def f(rng, n):
        a = (rng.random((n, n)) < densite).astype(np.float32)
        if rayon > 1:
            a = np.maximum(a, np.roll(a, 1, 0))
        g = 0.72 + 0.28 * rng.random((n, n))
        return np.dstack([g, g, g, a])
    return f


def meches(rng, n):
    """Mèches verticales courtes : variation de teinte en traits, quelques trous en bord de mèche."""
    g = np.zeros((n, n), np.float32)
    for _ in range(n * 3):
        x, y, l = rng.integers(0, n), rng.integers(0, n), rng.integers(12, 48)
        v = 0.75 + 0.25 * rng.random()
        for k in range(l):
            g[(y + k) % n, x] = v
            g[(y + k) % n, (x + 1) % n] = max(g[(y + k) % n, (x + 1) % n], v * 0.85)
    g = np.where(g > 0, g, 0.42)
    a = np.where(rng.random((n, n)) < 0.93, 1.0, 0.0)
    return np.dstack([g, g, g, a])


def tissu(rng, n):
    """Tissage léger (pas de motif ni de logo) : le foulard garde une matière sous la teinte du joueur."""
    x = np.arange(n)
    g = 0.9 + 0.05 * np.sin(x[None, :] * 2 * np.pi / 4) * np.sin(x[:, None] * 2 * np.pi / 4) + 0.03 * rng.random((n, n))
    return np.dstack([g, g, g, np.ones((n, n))])


def materiau(nom, img=None, rugosite=0.7):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF") or nt.nodes.new("ShaderNodeBsdfPrincipled")
    if not bsdf.outputs["BSDF"].is_linked:
        sortie = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(bsdf.outputs["BSDF"], sortie.inputs["Surface"])
    bsdf.inputs["Base Color"].default_value = (0.9, 0.9, 0.9, 1)
    bsdf.inputs["Roughness"].default_value = rugosite
    if img:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
    return m


# --- coques -----------------------------------------------------------------------------------------------
def surfaces_internes(bm):
    """Sommets des surfaces internes (bouche, fosses des yeux) : un rayon lancé le long de la normale y
    retouche le corps. La peau extérieure, elle, donne sur le vide."""
    bm.normal_update()
    arbre = BVHTree.FromBMesh(bm)
    axes = (Vector((0, 0, 1)), Vector((0, 0, -1)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, -1, 0)))

    def enferme(v):
        # enfermé si le rayon le long de la normale ET ses variantes inclinées retouchent le corps
        # (derrière l'oreille, au moins une direction s'échappe)
        for a in (None,) + axes:
            d = v.normal if a is None else (v.normal + a * 0.8).normalized()
            if d.dot(v.normal) <= 0.1 or arbre.ray_cast(v.co + v.normal * 0.003, d, 0.2)[0] is None:
                if a is None or d.dot(v.normal) > 0.1:
                    return False
        return True
    return {v for v in bm.verts if enferme(v)}


def decouper(bm, f=None, valeurs=None):
    """Coupe le maillage le long de f = 0 (arêtes coupées à l'interpolation, faces reliées), supprime f < 0
    ainsi que les surfaces internes (sauf si les valeurs par sommet sont fournies)."""
    if valeurs is None:
        internes = surfaces_internes(bm)
        val = {v: (-1.0 if v in internes else f(v.co)) for v in bm.verts}
    else:
        val = dict(valeurs)
    for v, x in val.items():
        if abs(x) < 4e-4:
            val[v] = 0.0  # sommet déjà sur la courbe
    neufs = {v for v, x in val.items() if x == 0.0}
    for e in list(bm.edges):
        a, b = e.verts
        fa, fb = val[a], val[b]
        if fa * fb < 0:
            _, nv = bmesh.utils.edge_split(e, a, fa / (fa - fb))
            val[nv] = 0.0
            neufs.add(nv)
    for face in list(bm.faces):
        sur = [v for v in face.verts if v in neufs]
        if len(sur) == 2 and not any(e for e in sur[0].link_edges if e.other_vert(sur[0]) is sur[1]):
            bmesh.ops.connect_verts(bm, verts=sur)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if val.get(v, 0.0) < 0], context="VERTS")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")


def coque(corps, tete, zone, nom, epaisseur, mat, echelle_uv=40.0, lisser=0, contour=0.012, obstacles=()):
    """Copie de la peau limitée à la zone, décollée de epaisseur(f) le long des normales (f : 0 au bord de la
    zone, 1 à `contour` m du bord). lisser : passes de lissage (drapé), la coque restant hors de la peau et
    des obstacles (vêtements)."""
    o = corps.copy()
    o.data = corps.data.copy()
    o.name = nom
    for c in corps.users_collection:
        c.objects.link(o)
    o.shape_key_clear()
    me = o.data
    bm = bmesh.new()
    bm.from_mesh(me)
    mw = o.matrix_world
    decouper(bm, lambda co: zone(mw @ co))
    bm.verts.ensure_lookup_table()
    bm.normal_update()
    bord = [v.co.copy() for v in bm.verts if v.is_boundary]
    arbre_bord = BVHTree.FromPolygons(bord, [[i, i, i] for i in range(len(bord))]) if bord else None
    surfaces = []
    for s in (corps,) + tuple(obstacles):
        sb = bmesh.new()
        sb.from_mesh(s.data)
        sb.transform(o.matrix_world.inverted() @ s.matrix_world)
        surfaces.append(BVHTree.FromBMesh(sb))
        sb.free()
    fac = {}
    for v in bm.verts:
        f = 1.0
        if arbre_bord and contour:
            _, _, _, d = arbre_bord.find_nearest(v.co)
            f = min(1.0, (d or 0) / contour)
            f = f * f * (3 - 2 * f)
        fac[v] = f
        v.co = v.co + v.normal * epaisseur(f)
    for _ in range(lisser):
        nouveaux = {}
        for v in bm.verts:
            if v.is_boundary:
                continue
            voisins = [e.other_vert(v).co for e in v.link_edges]
            nouveaux[v] = v.co * 0.4 + sum(voisins, Vector()) / len(voisins) * 0.6
        for v, co in nouveaux.items():
            mini = epaisseur(fac[v]) * 0.8
            for arbre in surfaces:
                loc, n, _, _ = arbre.find_nearest(co)
                if loc is not None and (co - loc).dot(n) < mini:
                    co = loc + n * mini
            v.co = co
    # UV cylindriques autour de la tête, en mètres × echelle_uv (texture répétée)
    uv = bm.loops.layers.uv.active or bm.loops.layers.uv.new()
    for face in bm.faces:
        face.smooth = True
        for l in face.loops:
            p = mw @ l.vert.co
            l[uv].uv = (math.atan2(p.x, -(p.y - tete.yc)) * 0.09 * echelle_uv, p.z * echelle_uv)
    bm.to_mesh(me)
    bm.free()
    me.materials.clear()
    me.materials.append(mat)
    for p in me.polygons:
        p.material_index = 0
    return o


def arbres_monde(objets):
    res = []
    for s in objets:
        sb = bmesh.new()
        sb.from_mesh(s.data)
        sb.transform(s.matrix_world)
        res.append(BVHTree.FromBMesh(sb))
        sb.free()
    return res


def enveloppe(corps, tete, zone, nom, epaisseur, mat, obstacles=(), z_bas=None, r_max=0.16, contour=0.02,
              echelle_uv=12.0, pole=None, forme=None):
    """Surface régulière autour de la tête (grille sphère + cylindre de cou), posée sur la peau la plus
    extérieure le long de chaque rayon (oreilles et creux enjambés comme par un tissu), découpée sur zone = 0
    (évaluée sur la peau), puis décollée de epaisseur(f). Sans repli possible : chaque rayon ne porte qu'un
    point. Poids des os copiés de la peau la plus proche."""
    arbres = arbres_monde((corps,) + tuple(obstacles))
    arm = corps.parent
    cou = next((b for b in arm.data.bones if b.name.split(":")[-1] == "Neck"), None)
    yn = (arm.matrix_world @ cou.head_local).y if cou else tete.yc + 0.04
    C0 = Vector((0, tete.yc, tete.ze - 0.005))
    z_bas = tete.ze - 0.2 if z_bas is None else z_bas
    NPHI = 80
    lignes = [("s", 0.1 + (math.pi / 2 - 0.1) * i / 21) for i in range(22)]
    n_cyl = max(1, int((C0.z - z_bas) / 0.008))
    lignes += [("c", C0.z - (C0.z - z_bas) * k / n_cyl) for k in range(1, n_cyl + 1)]

    def rayon(ligne, phi):
        genre, x = ligne
        if genre == "s":
            return C0, Vector((math.sin(x) * math.sin(phi), -math.sin(x) * math.cos(phi), math.cos(x)))
        k = (C0.z - x) / max(1e-6, C0.z - z_bas)
        return Vector((0, tete.yc + (yn - tete.yc) * k, x)), Vector((math.sin(phi), -math.cos(phi), 0))

    def loin(o, d):
        meilleur = None
        for arbre in arbres:
            q = o.copy()
            for _ in range(16):
                loc = arbre.ray_cast(q, d, r_max)[0]
                if loc is None or (loc - o).length > r_max:
                    break
                meilleur = max(meilleur or 0.0, (loc - o).length)
                q = loc + d * 1e-4
        return meilleur

    R = [[None] * NPHI for _ in lignes]
    O = [[None] * NPHI for _ in lignes]
    for i, l in enumerate(lignes):
        for j in range(NPHI):
            o, d = rayon(l, 2 * math.pi * j / NPHI)
            O[i][j] = (o, d)
            R[i][j] = loin(o, d)
    for i in range(len(lignes)):  # rayons sans peau : valeur voisine
        for j in range(NPHI):
            if R[i][j] is None:
                R[i][j] = next((R[k][j] for k in range(i - 1, -1, -1) if R[k][j] is not None), 0.09)
    peau = [[O[i][j][0] + O[i][j][1] * R[i][j] for j in range(NPHI)] for i in range(len(lignes))]
    # Drapé : on comble les creux (max avec la moyenne des voisins), jamais sous la peau
    E = [r[:] for r in R]
    for _ in range(12):
        F = [r[:] for r in E]
        for i in range(len(lignes)):
            for j in range(NPHI):
                vs = [E[i][(j - 1) % NPHI], E[i][(j + 1) % NPHI]] + ([E[i - 1][j]] if i else []) + ([E[i + 1][j]] if i + 1 < len(lignes) else [])
                F[i][j] = max(R[i][j], 0.5 * E[i][j] + 0.5 * sum(vs) / len(vs))
        E = F
    bm = bmesh.new()
    forme = forme or (lambda d: 1.0)  # multiplicateur d'épaisseur selon la direction (afro plus haut que large…)
    t_in = epaisseur(1.0)
    vg = [[bm.verts.new(O[i][j][0] + O[i][j][1] * (E[i][j] + t_in * forme(O[i][j][1]))) for j in range(NPHI)] for i in range(len(lignes))]
    haut_r = loin(C0, Vector((0, 0, 1))) or 0.12
    sommet = bm.verts.new(C0 + Vector((0, 0, haut_r + t_in * forme(Vector((0, 0, 1))))))
    valeurs = {sommet: zone(C0 + Vector((0, 0, haut_r)))}
    for i in range(len(lignes)):
        for j in range(NPHI):
            valeurs[vg[i][j]] = zone(peau[i][j])
    for j in range(NPHI):
        bm.faces.new((sommet, vg[0][(j + 1) % NPHI], vg[0][j]))
    for i in range(len(lignes) - 1):
        for j in range(NPHI):
            bm.faces.new((vg[i][j], vg[i][(j + 1) % NPHI], vg[i + 1][(j + 1) % NPHI], vg[i + 1][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    decouper(bm, valeurs=valeurs)
    bm.normal_update()
    # Bord aminci (le tissu ou la mèche vient se poser sur la peau)
    bord = [v.co.copy() for v in bm.verts if v.is_boundary]
    arbre_bord = BVHTree.FromPolygons(bord, [[i, i, i] for i in range(len(bord))]) if bord and contour else None
    for v in bm.verts:
        f = 1.0
        if arbre_bord:
            d = arbre_bord.find_nearest(v.co)[3] or 0.0
            f = min(1.0, d / contour)
            f = f * f * (3 - 2 * f)
        v.co = v.co - v.normal * (t_in - epaisseur(f)) * forme((v.co - C0).normalized())
    uv = bm.loops.layers.uv.new()
    # u = angle × (nombre entier de répétitions / 2π) : la texture se raccorde sans couture à l'arrière
    tours = max(1, round(2 * math.pi * 0.09 * echelle_uv)) if pole is None else 4
    for face in bm.faces:
        face.smooth = True
        coords = []
        for l in face.loops:
            p = l.vert.co
            if pole is not None:  # mèches qui convergent vers le pôle (chignon)
                q = p - pole
                coords.append([math.atan2(q.x, q.z) / (2 * math.pi) * tours, q.length * echelle_uv])
            else:
                coords.append([math.atan2(p.x, -(p.y - tete.yc)) / (2 * math.pi) * tours, p.z * echelle_uv])
        us = [c[0] for c in coords]
        if max(us) - min(us) > tours / 2:  # face à cheval sur la coupure ±π
            for c in coords:
                if c[0] < 0:
                    c[0] += tours
        for l, c in zip(face.loops, coords):
            l[uv].uv = c
    me = bpy.data.meshes.new(nom)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(nom, me)
    for c in corps.users_collection:
        c.objects.link(o)
    me.materials.append(mat)
    copier_poids(corps, o)
    return o


def copier_poids(corps, o):
    """Poids des os : moyenne des 4 sommets de peau les plus proches (pondérée par la distance)."""
    from mathutils.kdtree import KDTree
    kd = KDTree(len(corps.data.vertices))
    mw = corps.matrix_world
    for v in corps.data.vertices:
        kd.insert(mw @ v.co, v.index)
    kd.balance()
    noms = {g.index: g.name for g in corps.vertex_groups}
    groupes = {}
    for v in o.data.vertices:
        voisins = kd.find_n(o.matrix_world @ v.co, 4)
        poids = {}
        tot = 0.0
        for _, idx, d in voisins:
            w = 1.0 / max(d, 1e-4)
            tot += w
            for g in corps.data.vertices[idx].groups:
                poids[g.group] = poids.get(g.group, 0.0) + g.weight * w
        for gi, w in poids.items():
            if w / tot < 0.01 or noms[gi].startswith(("helper", "joint", "body")):
                continue
            if gi not in groupes:
                groupes[gi] = o.vertex_groups.new(name=noms[gi])
            groupes[gi].add([v.index], w / tot, "REPLACE")
    arm = corps.parent
    o.parent = arm
    o.matrix_parent_inverse = arm.matrix_world.inverted()
    m = o.modifiers.new("Armature", "ARMATURE")
    m.object = arm


def boucles_tex(rng, n):
    """Boucles serrées : petits anneaux de hauteurs variées (couleur) et carte de relief dérivée."""
    h = np.zeros((n, n), np.float32)
    yy, xx = np.mgrid[0:n, 0:n]
    for _ in range(int(n * n / 90)):
        cx, cy, r = rng.random() * n, rng.random() * n, 4 + rng.random() * 5
        dx = (xx - cx + n / 2) % n - n / 2
        dy = (yy - cy + n / 2) % n - n / 2
        d = np.sqrt(dx * dx + dy * dy)
        h = np.maximum(h, np.clip(1 - np.abs(d - r) / 2.0, 0, 1) * (0.6 + 0.4 * rng.random()))
    return h


def relief(nom, h, force=1.6):
    """Carte de normales (espace tangent) tirée d'une carte de hauteur répétable."""
    n = h.shape[0]
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * force
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * force
    nz = 1.0 / np.sqrt(gx * gx + gy * gy + 1)
    img = texture(nom, n, lambda r, m: np.dstack([(-gx * nz + 1) / 2, (-gy * nz + 1) / 2, (nz + 1) / 2, np.ones((m, m))]))
    img.colorspace_settings.name = "Non-Color"
    return img


def images_meches(n=256):
    rng = np.random.default_rng(5)
    px = meches(rng, n)
    coul = texture("meches", n, lambda r, m: px)
    return coul, relief("meches_relief", px[:, :, 0], 1.2)


def images_plis(n=128):
    """Tissu du foulard : tissage fin + grands plis verticaux doux (relief seulement)."""
    rng = np.random.default_rng(3)
    x = np.arange(n) / n
    h = 0.5 + 0.35 * np.sin(x * 2 * np.pi * 3)[None, :] + 0.15 * np.sin(x * 2 * np.pi * 7 + 1.3)[None, :]
    h = np.repeat(h, n, 0) + 0.02 * rng.random((n, n))
    return relief("plis_relief", h.astype(np.float32), 6.0)


def images_boucles(n=256):
    rng = np.random.default_rng(11)
    h = boucles_tex(rng, n)
    g = 0.55 + 0.45 * h
    coul = texture("boucles", n, lambda r, m: np.dstack([g, g, g, np.ones((m, m))]))
    return coul, relief("boucles_relief", h, 3.0)


def materiau_relief(nom, coul, nrm, rugosite=0.75, garder_alpha=False):
    m = materiau(nom, coul, rugosite)
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = nrm
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(t.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    if not garder_alpha:  # volume sculpté : opaque
        for l in list(bsdf.inputs["Alpha"].links):
            nt.links.remove(l)
    return m


def chignon_boule(corps, tete, mat, centre):
    """Chignon torsadé (tore + cœur) à l'arrière du crâne, pondéré à 100 % sur l'os de la tête."""
    arm = corps.parent
    os_tete = next(x.name for x in arm.data.bones if x.name.split(":")[-1] == "Head")
    centre = centre + Vector((0, 0.012, 0))
    # Boule aplatie, mèches en spirale autour de son axe (vers l'arrière)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=1.0, location=centre, rotation=(math.pi / 2, 0, 0))
    b = bpy.context.object
    b.scale = (0.04, 0.036, 0.028)  # x large, z haut, profondeur (y) réduite après rotation
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    b.name = "chignon_boule"
    uv = b.data.uv_layers.active
    for poly in b.data.polygons:
        coords = []
        for li in poly.loop_indices:
            q = b.data.vertices[b.data.loops[li].vertex_index].co
            r = math.hypot(q.x, q.z)
            coords.append([math.atan2(q.x, q.z) / (2 * math.pi) * 3 + r * 25, (r + abs(q.y)) * 30])
        us = [c[0] for c in coords]
        if max(us) - min(us) > 1.5:
            for c in coords:
                if c[0] < min(us) + 1.5:
                    c[0] += 3
        for li, c in zip(poly.loop_indices, coords):
            uv.data[li].uv = c
    b.data.materials.clear()
    b.data.materials.append(mat)
    for p in b.data.polygons:
        p.use_smooth = True
    g = b.vertex_groups.new(name=os_tete)
    g.add(range(len(b.data.vertices)), 1.0, "REPLACE")
    b.parent = arm
    b.matrix_parent_inverse = arm.matrix_world.inverted()
    mod = b.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    return b


def copie(o, nom):
    c = o.copy()
    c.data = o.data.copy()
    c.name = nom
    for col in o.users_collection:
        col.objects.link(c)
    return c


def creer(corps, yeux, genre, reporter, obstacles=()):
    """Crée les accessoires originaux ; renvoie {coiffure ou barbe: [objets]}."""
    tete = Tete(corps, yeux)
    cles = corps.data.shape_keys.key_blocks
    print("Repères : yeux %.3f, bouche %.3f (½ largeur %.3f), menton %.3f" % (tete.ze, tete.zm, tete.wm, tete.zc))
    ras = texture("cheveux_ras", 256, points(0.6))
    poils = texture("poils_barbe", 256, points(0.5))
    m_meches, m_meches_n = images_meches()
    m_tissu = texture("tissu", 128, tissu)
    out = {}
    out["rase"] = [coque(corps, tete, tete.crane, "coif_rase", lambda f: 0.0012, materiau("cheveux_rase", ras), echelle_uv=55, contour=0)]
    if genre == "f":  # le jeu ne propose le foulard qu'aux personnages féminins
        out["foulard"] = [enveloppe(corps, tete, tete.foulard, "coif_foulard", lambda f: 0.004 + 0.012 * f,
                                    materiau_relief("foulard", m_tissu, images_plis(), 0.85), obstacles=obstacles, contour=0.025,
                                    echelle_uv=6, z_bas=tete.ze - 0.25, r_max=0.19)]
    # Afro et bouclé : volumes sculptés (boucles en couleur et en relief), plus lisibles que les cartes de mèches
    bc, bn = images_boucles()
    mbo = materiau_relief("cheveux_boucles", bc, bn)
    haut = lambda d: 0.55 + 0.6 * max(0.0, d.z) + 0.25 * max(0.0, d.y)  # plus de volume en haut et derrière
    out["afro"] = [enveloppe(corps, tete, tete.crane_large, "coif_afro", lambda f: 0.004 + 0.055 * f, mbo, contour=0.03, echelle_uv=9, forme=haut)]
    out["boucles"] = [enveloppe(corps, tete, tete.crane_large, "coif_boucles", lambda f: 0.003 + 0.026 * f, mbo, contour=0.02, echelle_uv=11, forme=haut)]
    # Chignon : calotte tirée vers l'arrière (mèches qui convergent vers le chignon) + chignon torsadé
    za = tete.ze + 0.035
    dos = max((p.y for p in tete.pts if abs(p.x) < 0.012 and abs(p.z - za) < 0.01), default=tete.yc + 0.09)
    pole = Vector((0, dos + 0.02, za))
    mch = materiau_relief("cheveux_chignon", m_meches, m_meches_n, 0.6)
    out["chignon"] = [enveloppe(corps, tete, tete.crane, "coif_chignon", lambda f: 0.002 + 0.005 * f, mch, contour=0.015, echelle_uv=30, pole=pole),
                      chignon_boule(corps, tete, mch, pole)]
    if genre == "h":
        mb = materiau_relief("cheveux_barbe", m_meches, m_meches_n, 0.75, garder_alpha=True)
        md = materiau("cheveux_poils", poils, 0.8)
        out["trois"] = [coque(corps, tete, tete.barbe, "barbe_trois", lambda f: 0.0008, md, echelle_uv=60, contour=0)]
        out["barbe"] = [coque(corps, tete, tete.barbe, "barbe_pleine", lambda f: 0.001 + 0.007 * f, mb, echelle_uv=30, lisser=3, contour=0.012)]
        out["moustache"] = [coque(corps, tete, tete.moustache, "barbe_moustache", lambda f: 0.0012 + 0.004 * f, mb, echelle_uv=30, contour=0.005)]
        out["bouc"] = [coque(corps, tete, tete.bouc, "barbe_bouc", lambda f: 0.0012 + 0.0045 * f, mb, echelle_uv=30, contour=0.006)]
        for cle in ("trois", "barbe", "moustache", "bouc"):
            for o in out[cle]:
                reporter(corps, o, cles)
    random.seed(1)
    return tete, out
