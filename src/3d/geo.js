// Géométrie : formes en VertexData (sans maillage intermédiaire), transformations exactes
// (normales par l'inverse transposée) et fusion par matériau pour limiter les appels de dessin.
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import '@babylonjs/core/Meshes/thinInstanceMesh';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData';
import { CreateSphereVertexData } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { CreateBoxVertexData } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { CreateCylinderVertexData } from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import { CreateCapsuleVertexData } from '@babylonjs/core/Meshes/Builders/capsuleBuilder';
import { CreateTorusVertexData } from '@babylonjs/core/Meshes/Builders/torusBuilder';
import { Matrix, Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector';

export const F = {
  boite: (w, h, d) => CreateBoxVertexData({ width: w, height: h, depth: d }),
  // Boîte aux arêtes arrondies : une sphère dont chaque octant est repoussé vers son coin (normales lisses gratuites)
  arrondie(w, h, d, r = 0.04, seg = 6) {
    r = Math.min(r, w / 2, h / 2, d / 2);
    const vd = CreateSphereVertexData({ diameter: 2 * r, segments: seg });
    const p = vd.positions;
    const e = [w / 2 - r, h / 2 - r, d / 2 - r];
    for (let i = 0; i < p.length; i++) {
      const k = e[i % 3];
      if (p[i] > 1e-6) p[i] += k;
      else if (p[i] < -1e-6) p[i] -= k;
    }
    return vd;
  },
  sphere: (dia, seg = 12) => CreateSphereVertexData({ diameter: dia, segments: seg }),
  ellipsoide: (x, y, z, seg = 12) => CreateSphereVertexData({ diameterX: x, diameterY: y, diameterZ: z, segments: seg }),
  cylindre: (h, d, dt = d, tess = 18) => CreateCylinderVertexData({ height: h, diameterTop: dt, diameterBottom: d, tessellation: tess }),
  capsule: (h, r, tess = 10) => CreateCapsuleVertexData({ height: Math.max(h, 2 * r + 0.001), radius: r, tessellation: tess, subdivisions: 1, capSubdivisions: 4 }),
  tore: (dia, ep, tess = 32) => CreateTorusVertexData({ diameter: dia, thickness: ep, tessellation: tess }),
  // Prisme triangulaire (pignons) : base sur l'axe X centrée, sommet en +Y, épaisseur en Z
  prisme(base, haut, ep) {
    const b = base / 2, z = ep / 2;
    const A = [-b, 0], B = [b, 0], C = [0, haut];
    const pos = [], nor = [], ind = [], uv = [];
    const quad = (p1, p2, p3, p4, n) => {
      const o = pos.length / 3;
      for (const p of [p1, p2, p3, p4]) { pos.push(...p); nor.push(...n); }
      uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      ind.push(o, o + 2, o + 1, o, o + 3, o + 2);
    };
    const tri = (p1, p2, p3, n) => {
      const o = pos.length / 3;
      for (const p of [p1, p2, p3]) { pos.push(...p); nor.push(...n); }
      uv.push(0, 0, 1, 0, 0.5, 1);
      ind.push(o, o + 2, o + 1);
    };
    tri([A[0], A[1], -z], [C[0], C[1], -z], [B[0], B[1], -z], [0, 0, -1]);
    tri([A[0], A[1], z], [B[0], B[1], z], [C[0], C[1], z], [0, 0, 1]);
    const side = (P, Q) => {
      const dx = Q[0] - P[0], dy = Q[1] - P[1];
      const l = Math.hypot(dx, dy);
      const n = [dy / l, -dx / l, 0];
      quad([P[0], P[1], -z], [Q[0], Q[1], -z], [Q[0], Q[1], z], [P[0], P[1], z], n);
    };
    side(A, B); // dessous
    side(B, C);
    side(C, A);
    const vd = new VertexData();
    vd.positions = pos; vd.normals = nor; vd.indices = ind; vd.uvs = uv;
    return vd;
  },
};

const _s = new Vector3(), _t = new Vector3(), _q = new Quaternion(), _m = new Matrix(), _n = new Matrix();

export function matrice(p, r, s, out = new Matrix()) {
  p ||= [0, 0, 0];
  r ||= [0, 0, 0];
  s ||= [1, 1, 1];
  _s.set(s[0], s[1], s[2]);
  _t.set(p[0], p[1], p[2]);
  Quaternion.FromEulerAnglesToRef(r[0], r[1], r[2], _q);
  Matrix.ComposeToRef(_s, _q, _t, out);
  return out;
}

// Copie transformée d'une forme : positions par m, normales par l'inverse transposée (exact même aplati)
export function transformer(vd, m) {
  const p = Float32Array.from(vd.positions), n = Float32Array.from(vd.normals);
  m.invertToRef(_n);
  _n.transposeToRef(_n);
  const a = m.m, b = _n.m;
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i], y = p[i + 1], z = p[i + 2];
    p[i] = x * a[0] + y * a[4] + z * a[8] + a[12];
    p[i + 1] = x * a[1] + y * a[5] + z * a[9] + a[13];
    p[i + 2] = x * a[2] + y * a[6] + z * a[10] + a[14];
    const u = n[i], v = n[i + 1], w = n[i + 2];
    let nx = u * b[0] + v * b[4] + w * b[8], ny = u * b[1] + v * b[5] + w * b[9], nz = u * b[2] + v * b[6] + w * b[10];
    const l = Math.hypot(nx, ny, nz) || 1;
    n[i] = nx / l; n[i + 1] = ny / l; n[i + 2] = nz / l;
  }
  const c = new VertexData();
  c.positions = p;
  c.normals = n;
  c.indices = Array.from(vd.indices);
  c.uvs = vd.uvs ? Float32Array.from(vd.uvs) : new Float32Array((p.length / 3) * 2);
  if (m.determinant() < 0) for (let i = 0; i < c.indices.length; i += 3) { const t = c.indices[i]; c.indices[i] = c.indices[i + 1]; c.indices[i + 1] = t; }
  return c;
}

// UV projetées dans le monde (densité de texture constante quelle que soit la taille de la pièce)
function uvMonde(vd, k) {
  const p = vd.positions, n = vd.normals, uv = vd.uvs;
  for (let i = 0, j = 0; i < p.length; i += 3, j += 2) {
    const ax = Math.abs(n[i]), ay = Math.abs(n[i + 1]), az = Math.abs(n[i + 2]);
    if (ay >= ax && ay >= az) { uv[j] = p[i] * k; uv[j + 1] = p[i + 2] * k; }
    else if (ax >= az) { uv[j] = p[i + 2] * k; uv[j + 1] = p[i + 1] * k; }
    else { uv[j] = p[i] * k; uv[j + 1] = p[i + 1] * k; }
  }
}

export function fusionner(parts) {
  let nv = 0, ni = 0, couleurs = false;
  for (const q of parts) { nv += q.positions.length / 3; ni += q.indices.length; if (q.colors) couleurs = true; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
  const col = couleurs ? new Float32Array(nv * 4).fill(1) : null;
  const ind = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let ov = 0, oi = 0;
  for (const q of parts) {
    pos.set(q.positions, ov * 3);
    nor.set(q.normals, ov * 3);
    uv.set(q.uvs, ov * 2);
    if (col && q.colors) col.set(q.colors, ov * 4);
    for (let i = 0; i < q.indices.length; i++) ind[oi + i] = q.indices[i] + ov;
    ov += q.positions.length / 3;
    oi += q.indices.length;
  }
  const vd = new VertexData();
  vd.positions = pos; vd.normals = nor; vd.uvs = uv; vd.indices = ind;
  if (col) vd.colors = col;
  return vd;
}

// Lot : on ajoute des formes par matériau, puis un seul maillage par matériau
export class Lot {
  constructor(scene, nom) {
    this.scene = scene;
    this.nom = nom;
    this.g = new Map();
    this.meshes = [];
  }
  add(mat, vd, p, r, s, o = {}) {
    if (mat.__deco && !o.c) { o = { ...o, c: mat.__deco.c }; mat = mat.__deco.m; }
    const q = transformer(vd, matrice(p, r, s, _m));
    if (o.uv) uvMonde(q, o.uv);
    if (o.c) {
      const c = o.c, nv = q.positions.length / 3;
      q.colors = new Float32Array(nv * 4);
      for (let i = 0; i < nv; i++) q.colors.set([c.r, c.g, c.b, 1], i * 4);
    }
    if (!this.g.has(mat)) this.g.set(mat, []);
    this.g.get(mat).push(q);
    return this;
  }
  construire({ ombres, recoit = true, porte = true } = {}) {
    for (const [mat, parts] of this.g) {
      const m = new Mesh(`${this.nom}_${mat.name}`, this.scene);
      fusionner(parts).applyToMesh(m);
      m.material = mat;
      m.receiveShadows = recoit;
      m.isPickable = false;
      m.freezeWorldMatrix();
      m.doNotSyncBoundingInfo = true;
      if (ombres && porte && mat.alpha >= 1) ombres.addShadowCaster(m);
      this.meshes.push(m);
    }
    this.g.clear();
    return this.meshes;
  }
}

// Maillage instancié (arbres, fleurs, herbe) : une seule forme, des centaines de copies, un appel de dessin
export function instancier(scene, nom, vd, mat, placements, { couleurs, ombres, recoit = true } = {}) {
  const m = new Mesh(nom, scene);
  vd.applyToMesh(m);
  m.material = mat;
  m.isPickable = false;
  m.receiveShadows = recoit;
  const buf = new Float32Array(placements.length * 16);
  placements.forEach((pl, i) => matrice(pl.p, pl.r, pl.s, _m).copyToArray(buf, i * 16));
  m.thinInstanceSetBuffer('matrix', buf, 16, true);
  if (couleurs) m.thinInstanceSetBuffer('color', couleurs, 4, true);
  m.thinInstanceRefreshBoundingInfo(false);
  if (ombres) ombres.addShadowCaster(m);
  return m;
}

export const rad = (d) => (d * Math.PI) / 180;
