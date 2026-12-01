// Génère public/3d/test/mannequin.glb : un mannequin de test (création originale, CC0) qui imite la
// structure d'un vrai modèle de personnage, pour vérifier le chargeur et la correspondance des os sans Blender.
// - squelette aux noms Mixamo (« mixamorig:Hips »…), en pose T, os orientés le long des membres comme
//   dans un export Blender, sous un nœud « Armature » à l'échelle 0,01 (positions en centimètres) ;
// - matériaux nommés comme la convention Destino (peau, haut, bas, chaussures, cheveux, yeux, bouche) ;
// - tête séparée avec des morph targets aux noms ARKit (jawOpen, mouthSmileLeft, eyeBlinkLeft…).
// Ce n'est pas un personnage du jeu : il ne sert qu'aux tests (?perso3d=mannequin).
// Usage : node scripts/mannequin-test.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { Matrix, Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector.js';

// Proportions identiques au personnage procédural adulte (src/3d/perso.js), en mètres, repère glTF
// (face vers +Z, gauche du personnage vers +X).
const epX = 0.168 * 0.96;
const P = {
  Hips: [0, 0.95, 0], Spine: [0, 1.05, 0], Spine1: [0, 1.14, 0], Spine2: [0, 1.23, 0], Neck: [0, 1.45, 0], Head: [0, 1.525, 0.005], HeadTop_End: [0, 1.75, 0.005],
  LeftShoulder: [0.05, 1.4, -0.01], LeftArm: [epX, 1.4, -0.01], LeftForeArm: [epX + 0.28, 1.4, -0.01], LeftHand: [epX + 0.535, 1.4, -0.01], LeftHandEnd: [epX + 0.68, 1.4, -0.01],
  LeftUpLeg: [0.094, 0.91, 0], LeftLeg: [0.094, 0.47, 0], LeftFoot: [0.094, 0.05, 0], LeftToeBase: [0.094, 0.0, 0.13], LeftToe_End: [0.094, 0.0, 0.2],
};
for (const k of Object.keys(P)) if (k.startsWith('Left')) { const r = P[k]; P['Right' + k.slice(4)] = [-r[0], r[1], r[2]]; }
const PARENT = {
  Hips: null, Spine: 'Hips', Spine1: 'Spine', Spine2: 'Spine1', Neck: 'Spine2', Head: 'Neck', HeadTop_End: 'Head',
};
for (const c of ['Left', 'Right']) Object.assign(PARENT, {
  [c + 'Shoulder']: 'Spine2', [c + 'Arm']: c + 'Shoulder', [c + 'ForeArm']: c + 'Arm', [c + 'Hand']: c + 'ForeArm', [c + 'HandEnd']: c + 'Hand',
  [c + 'UpLeg']: 'Hips', [c + 'Leg']: c + 'UpLeg', [c + 'Foot']: c + 'Leg', [c + 'ToeBase']: c + 'Foot', [c + 'Toe_End']: c + 'ToeBase',
});
const NOMS = Object.keys(PARENT);
const ENFANT = {};
for (const n of NOMS) if (PARENT[n] && !ENFANT[PARENT[n]]) ENFANT[PARENT[n]] = n;
ENFANT.Spine2 = 'Neck'; ENFANT.Hips = 'Spine';
const v3 = (a) => new Vector3(a[0], a[1], a[2]);

// Orientation de repos de chaque os : son axe Y pointe vers son enfant (comme un export Blender)
const ROT = {};
for (const n of NOMS) {
  const e = ENFANT[n];
  const dir = e ? v3(P[e]).subtract(v3(P[n])).normalize() : new Vector3(0, 1, 0);
  const q = new Quaternion();
  if (Vector3.Dot(dir, Vector3.Up()) < -0.999) Quaternion.RotationAxisToRef(new Vector3(0, 0, 1), Math.PI, q);
  else Quaternion.FromUnitVectorsToRef(Vector3.Up(), dir, q);
  ROT[n] = q;
}
const ARM = Matrix.Scaling(0.01, 0.01, 0.01);
const monde = {}; // matrices dans l'espace de l'Armature (centimètres)
for (const n of NOMS) monde[n] = Matrix.Compose(Vector3.One(), ROT[n], v3(P[n]).scale(100));
const locales = {};
for (const n of NOMS) locales[n] = PARENT[n] ? monde[n].multiply(Matrix.Invert(monde[PARENT[n]])) : monde[n];

// ---------- Géométrie : boîtes rigides, une par segment ----------
function boite(c, ax, demi) {
  // ax : trois axes orthonormés ; demi : demi-tailles
  const pos = [], nor = [], ind = [];
  for (const [i, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
    const n = ax[i].scale(s), a = ax[(i + 1) % 3], b = ax[(i + 2) % 3];
    const da = demi[(i + 1) % 3], db = demi[(i + 2) % 3];
    const o = c.add(n.scale(demi[i]));
    const base = pos.length / 3;
    for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const p = o.add(a.scale(u * da)).add(b.scale(w * db));
      pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z);
    }
    // ordre des triangles : face visible depuis l'extérieur (glTF, sens antihoraire)
    const cr = Vector3.Cross(a, b);
    if (Vector3.Dot(cr, n) > 0) ind.push(base, base + 1, base + 2, base, base + 2, base + 3);
    else ind.push(base, base + 2, base + 1, base, base + 3, base + 2);
  }
  return { pos, nor, ind };
}
function segment(de, a, larg, prof) {
  const A = v3(P[de]), B = v3(P[a]);
  const d = B.subtract(A), l = d.length(), y = d.normalize();
  const ref = Math.abs(y.z) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 0, 1);
  const x = Vector3.Cross(y, ref).normalize(), z = Vector3.Cross(x, y).normalize();
  return boite(A.add(B).scale(0.5), [x, y, z], [larg, l / 2, prof]);
}
const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);

const JI = Object.fromEntries(NOMS.map((n, i) => [n, i]));
const groupes = {}; // matériau → primitive en construction
function ajouter(groupe, geo, os, marque) {
  const g = (groupes[groupe.mesh] ||= {})[groupe.mat] ||= { pos: [], nor: [], ind: [], j: [], w: [], marques: [] };
  const base = g.pos.length / 3;
  g.pos.push(...geo.pos); g.nor.push(...geo.nor);
  g.ind.push(...geo.ind.map((i) => i + base));
  for (let i = 0; i < geo.pos.length / 3; i++) { g.j.push(JI[os], 0, 0, 0); g.w.push(1, 0, 0, 0); g.marques.push(marque || null); }
}
const corps = (mat) => ({ mesh: 'corps', mat });
ajouter(corps('bas'), boite(v3([0, 0.95, 0]), [X, Y, Z], [0.16, 0.08, 0.1]), 'Hips');
ajouter(corps('haut'), segment('Spine', 'Spine1', 0.15, 0.1), 'Spine');
ajouter(corps('haut'), segment('Spine1', 'Spine2', 0.155, 0.105), 'Spine1');
ajouter(corps('haut'), segment('Spine2', 'Neck', 0.175, 0.11), 'Spine2');
ajouter(corps('peau'), segment('Neck', 'Head', 0.045, 0.045), 'Neck');
for (const c of ['Left', 'Right']) {
  ajouter(corps('haut'), segment(c + 'Arm', c + 'ForeArm', 0.05, 0.05), c + 'Arm');
  ajouter(corps('haut'), segment(c + 'ForeArm', c + 'Hand', 0.042, 0.042), c + 'ForeArm');
  ajouter(corps('peau'), segment(c + 'Hand', c + 'HandEnd', 0.04, 0.018), c + 'Hand');
  ajouter(corps('bas'), segment(c + 'UpLeg', c + 'Leg', 0.075, 0.075), c + 'UpLeg');
  ajouter(corps('bas'), segment(c + 'Leg', c + 'Foot', 0.058, 0.058), c + 'Leg');
  const x = P[c + 'Foot'][0];
  ajouter(corps('chaussures'), boite(v3([x, 0.04, 0.06]), [X, Y, Z], [0.05, 0.04, 0.12]), c + 'Foot');
}
// Tête : maillage séparé avec morph targets
const tete = (mat) => ({ mesh: 'tete', mat });
ajouter(tete('peau'), boite(v3([0, 1.64, 0.01]), [X, Y, Z], [0.085, 0.11, 0.1]), 'Head', 'tete');
ajouter(tete('cheveux'), boite(v3([0, 1.74, -0.005]), [X, Y, Z], [0.09, 0.025, 0.105]), 'Head');
for (const [c, s] of [['Left', 1], ['Right', -1]]) {
  ajouter(tete('yeux'), boite(v3([0.035 * s, 1.66, 0.112]), [X, Y, Z], [0.016, 0.011, 0.004]), 'Head', 'oeil' + c);
  ajouter(tete('cheveux'), boite(v3([0.037 * s, 1.69, 0.112]), [X, Y, Z], [0.02, 0.004, 0.004]), 'Head', 'sourcil' + c);
}
ajouter(tete('bouche'), boite(v3([0, 1.585, 0.111]), [X, Y, Z], [0.03, 0.006, 0.003]), 'Head', 'bouche');

// Morph targets (déplacements en mètres, repère glTF)
const MORPHS = ['jawOpen', 'mouthSmileLeft', 'mouthSmileRight', 'mouthFrownLeft', 'mouthFrownRight', 'eyeBlinkLeft', 'eyeBlinkRight', 'browInnerUp', 'browDownLeft', 'browDownRight'];
function delta(nom, marque, p) {
  const [x, y] = p;
  if (marque === 'bouche') {
    if (nom === 'jawOpen' && y < 1.585) return [0, -0.02, 0];
    const coin = (s) => (s > 0 ? x > 0.01 : x < -0.01);
    if (nom === 'mouthSmileLeft' && coin(1)) return [0.004, 0.009, -0.002];
    if (nom === 'mouthSmileRight' && coin(-1)) return [-0.004, 0.009, -0.002];
    if (nom === 'mouthFrownLeft' && coin(1)) return [0, -0.008, 0];
    if (nom === 'mouthFrownRight' && coin(-1)) return [0, -0.008, 0];
  }
  if (marque === 'tete' && nom === 'jawOpen' && y < 1.56) return [0, -0.012, 0];
  if (nom === 'eyeBlinkLeft' && marque === 'oeilLeft' && y > 1.66) return [0, -0.02, 0];
  if (nom === 'eyeBlinkRight' && marque === 'oeilRight' && y > 1.66) return [0, -0.02, 0];
  if (nom === 'browInnerUp' && marque?.startsWith('sourcil') && Math.abs(x) < 0.037) return [0, 0.008, 0];
  if (nom === 'browDownLeft' && marque === 'sourcilLeft') return [0, -0.006, 0];
  if (nom === 'browDownRight' && marque === 'sourcilRight') return [0, -0.006, 0];
  return [0, 0, 0];
}

// ---------- Écriture du GLB ----------
const COULEURS = { peau: [0.83, 0.62, 0.49], haut: [0.75, 0.38, 0.25], bas: [0.18, 0.23, 0.34], chaussures: [0.94, 0.92, 0.88], cheveux: [0.17, 0.11, 0.07], yeux: [0.95, 0.95, 0.95], bouche: [0.45, 0.12, 0.1] };
const lin = (c) => c.map((x) => Math.pow(x, 2.2));
const morceaux = [];
let taille = 0;
const gltf = { asset: { version: '2.0', generator: 'Destino mannequin-test' }, scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [], buffers: [], skins: [] };
function vue(tab, cible) {
  const buf = Buffer.from(tab.buffer, tab.byteOffset, tab.byteLength);
  const pad = (4 - (taille % 4)) % 4;
  if (pad) { morceaux.push(Buffer.alloc(pad)); taille += pad; }
  gltf.bufferViews.push({ buffer: 0, byteOffset: taille, byteLength: buf.length, ...(cible ? { target: cible } : {}) });
  morceaux.push(buf); taille += buf.length;
  return gltf.bufferViews.length - 1;
}
function accesseur(tab, type, compType, cible, minmax) {
  const nb = { SCALAR: 1, VEC3: 3, VEC4: 4, MAT4: 16 }[type];
  const a = { bufferView: vue(tab, cible), componentType: compType, count: tab.length / nb, type };
  if (minmax) {
    a.min = [Infinity, Infinity, Infinity]; a.max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < tab.length; i += 3) for (let k = 0; k < 3; k++) { a.min[k] = Math.min(a.min[k], tab[i + k]); a.max[k] = Math.max(a.max[k], tab[i + k]); }
  }
  gltf.accessors.push(a);
  return gltf.accessors.length - 1;
}
const matIndex = {};
const materiau = (nom) => matIndex[nom] ?? (matIndex[nom] = gltf.materials.push({ name: nom, pbrMetallicRoughness: { baseColorFactor: [...lin(COULEURS[nom]), 1], metallicFactor: 0, roughnessFactor: nom === 'yeux' ? 0.2 : 0.75 } }) - 1);

// Nœuds : 0 = Armature, puis les os, puis les deux maillages
gltf.nodes.push({ name: 'Armature', scale: [0.01, 0.01, 0.01], children: [] });
const nodeOs = {};
for (const n of NOMS) {
  const s = new Vector3(), r = new Quaternion(), t = new Vector3();
  locales[n].decompose(s, r, t);
  nodeOs[n] = gltf.nodes.push({ name: 'mixamorig:' + n, translation: t.asArray(), rotation: [r.x, r.y, r.z, r.w] }) - 1;
}
for (const n of NOMS) {
  const p = PARENT[n];
  const parent = p ? gltf.nodes[nodeOs[p]] : gltf.nodes[0];
  (parent.children ||= []).push(nodeOs[n]);
}
const ibm = new Float32Array(NOMS.length * 16);
NOMS.forEach((n, i) => ibm.set(Matrix.Invert(monde[n].multiply(ARM)).m, i * 16));
gltf.skins.push({ name: 'mannequin', joints: NOMS.map((n) => nodeOs[n]), inverseBindMatrices: accesseur(ibm, 'MAT4', 5126), skeleton: 0 });

for (const [nomMesh, mats] of Object.entries(groupes)) {
  const prims = [];
  for (const [mat, g] of Object.entries(mats)) {
    const prim = {
      attributes: {
        POSITION: accesseur(new Float32Array(g.pos), 'VEC3', 5126, 34962, true),
        NORMAL: accesseur(new Float32Array(g.nor), 'VEC3', 5126, 34962),
        JOINTS_0: accesseur(new Uint16Array(g.j), 'VEC4', 5123, 34962),
        WEIGHTS_0: accesseur(new Float32Array(g.w), 'VEC4', 5126, 34962),
      },
      indices: accesseur(new Uint16Array(g.ind), 'SCALAR', 5123, 34963),
      material: materiau(mat),
    };
    if (nomMesh === 'tete') {
      prim.targets = MORPHS.map((m) => {
        const d = new Float32Array(g.pos.length);
        for (let i = 0; i < g.pos.length / 3; i++) d.set(delta(m, g.marques[i], [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]]), i * 3);
        return { POSITION: accesseur(d, 'VEC3', 5126, 34962, true) };
      });
    }
    prims.push(prim);
  }
  const mesh = { name: nomMesh, primitives: prims };
  if (nomMesh === 'tete') { mesh.weights = MORPHS.map(() => 0); mesh.extras = { targetNames: MORPHS }; }
  const mi = gltf.meshes.push(mesh) - 1;
  gltf.scenes[0].nodes.push(gltf.nodes.push({ name: nomMesh, mesh: mi, skin: 0 }) - 1);
}
gltf.scenes[0].nodes.unshift(0);

const bin = Buffer.concat(morceaux);
const binPad = Buffer.concat([bin, Buffer.alloc((4 - (bin.length % 4)) % 4)]);
gltf.buffers.push({ byteLength: binPad.length });
let json = Buffer.from(JSON.stringify(gltf));
json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
const entete = Buffer.alloc(12);
entete.writeUInt32LE(0x46546c67, 0); entete.writeUInt32LE(2, 4); entete.writeUInt32LE(12 + 8 + json.length + 8 + binPad.length, 8);
const chunk = (type, data) => { const h = Buffer.alloc(8); h.writeUInt32LE(data.length, 0); h.writeUInt32LE(type, 4); return Buffer.concat([h, data]); };
mkdirSync('public/3d/test', { recursive: true });
const sortie = Buffer.concat([entete, chunk(0x4e4f534a, json), chunk(0x004e4942, binPad)]);
writeFileSync('public/3d/test/mannequin.glb', sortie);
const tris = Object.values(groupes).flatMap((m) => Object.values(m)).reduce((s, g) => s + g.ind.length / 3, 0);
console.log(`public/3d/test/mannequin.glb : ${(sortie.length / 1024).toFixed(1)} Ko, ${NOMS.length} os, ${tris} triangles, ${MORPHS.length} morph targets`);
