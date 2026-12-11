// Personnages : un seul maillage par personne (couleurs dans les sommets, squelette de 25 os),
// construit depuis le « look » de Destino, animé de façon procédurale (marche, respiration, regard,
// clignements, gestes, émotions). L'interface (marcher, regarder, geste, emotion, assis) restera
// la même quand des personnages modélisés (glTF) remplaceront cette géométrie.
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Skeleton } from '@babylonjs/core/Bones/skeleton';
import { Bone } from '@babylonjs/core/Bones/bone';
import { Matrix, Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { F, transformer, matrice, fusionner } from './geo.js';
import { OUTFITS } from '../data/look.js';

export const OS = [
  ['racine', null], ['bassin', 'racine'], ['ventre', 'bassin'], ['torse', 'ventre'], ['cou', 'torse'], ['tete', 'cou'],
  ['oeilD', 'tete'], ['oeilG', 'tete'], ['sourcilD', 'tete'], ['sourcilG', 'tete'], ['sourire', 'tete'], ['moue', 'tete'], ['boucheO', 'tete'],
  ['epauleD', 'torse'], ['coudeD', 'epauleD'], ['mainD', 'coudeD'],
  ['epauleG', 'torse'], ['coudeG', 'epauleG'], ['mainG', 'coudeG'],
  ['hancheD', 'bassin'], ['genouD', 'hancheD'], ['piedD', 'genouD'],
  ['hancheG', 'bassin'], ['genouG', 'hancheG'], ['piedG', 'genouG'],
];
export const I = Object.fromEntries(OS.map(([n], i) => [n, i]));
const NB = OS.length;

const col = (h) => Color3.FromHexString(h).toLinearSpace();
const melange = (a, b, t) => {
  const A = Color3.FromHexString(a), B = Color3.FromHexString(b);
  return Color3.Lerp(A, B, t).toLinearSpace();
};
const sombre = (h, k) => {
  const c = Color3.FromHexString(h);
  return new Color3(c.r * k, c.g * k, c.b * k).toLinearSpace();
};

export function echelleAge(age, genre) {
  const a = age ?? 30;
  const base = a <= 1 ? 0.42 : a <= 3 ? 0.52 : a <= 6 ? 0.62 : a <= 10 ? 0.72 : a <= 13 ? 0.83 : a <= 16 ? 0.94 : 1;
  return base * (genre === 'f' ? 0.955 : 1);
}

// Cheveux qui grisonnent (V2.1.6) : premiers fils blancs vers 45 ans, tout blancs vers 80 ans
export function grisAge(age) {
  const t = Math.max(0, Math.min(1, ((age ?? 30) - 45) / 35));
  return t * t * (3 - 2 * t);
}

const LONGUES = new Set(['hoodie', 'blazer', 'uniforme', 'manteau', 'blouse', 'gilet']);

// ---------- Construction ----------
function construire(def) {
  const look = def.look || {};
  const f = def.genre === 'f';
  const age = def.age ?? 30;
  const k = { mince: 0.9, normal: 1, costaud: 1.14 }[look.corpulence] || 1;
  const ech = echelleAge(age, def.genre);
  const kh = (1 + (1 - ech) * 0.95) * 1.07; // tête un peu plus grande (et bien plus chez les enfants)
  const enfant = age < 13;
  const O = { ...(OUTFITS[def.outfit] || OUTFITS[look.style] || OUTFITS.casual), ...(def.tenue || {}) };

  // Couleurs
  const peauH = look.peau || '#d9a782';
  const gris = grisAge(age);
  const chevH = look.cheveuxC || '#2b1b11';
  const PEAU = col(peauH), PEAU2 = sombre(peauH, 0.9);
  const JOUE = melange(peauH, '#e77f72', 0.12);
  const CHEV = gris ? melange(chevH, '#cfcfd4', gris) : col(chevH);
  const SOURC = gris ? melange(chevH, '#a9a9ae', gris * 0.7) : sombre(chevH, 0.85);
  const HAUT = col(O.top), BAS = col(O.basC || '#34497d'), CHAUSS = col(O.shoes || '#eeeeee');
  const SEMELLE = col(O.shoes === '#16161a' || O.shoes === '#0d0d10' ? '#2a2a2e' : '#f4f1ea');
  const LEVRE = melange(peauH, '#b4544c', 0.32), LIGNE = melange(peauH, '#4a1a16', 0.7), BOUCHE = col('#3a1512'), BLANC = col('#f8f6f2');
  const IRIS = col(look.yeux || '#3b2414'), PUPILLE = col('#0b0706'), CIL = col('#20140f');
  const OR = col('#d4a64a');

  // Squelette au repos (positions locales)
  const epX = (f ? 0.152 : 0.168) * (0.96 + (k - 1) * 0.6);
  const REPOS = {
    racine: [0, 0, 0], bassin: [0, 0.95, 0], ventre: [0, 0.1, 0], torse: [0, 0.18, 0], cou: [0, 0.22, 0], tete: [0, 0.075, 0.005],
    oeilD: [0.043 * kh, 0.124 * kh, 0.1 * kh], oeilG: [-0.043 * kh, 0.124 * kh, 0.1 * kh],
    sourcilD: [0.045 * kh, 0.166 * kh, 0.106 * kh], sourcilG: [-0.045 * kh, 0.166 * kh, 0.106 * kh],
    sourire: [0, 0.05 * kh, 0.112 * kh], moue: [0, 0.048 * kh, 0.112 * kh], boucheO: [0, 0.05 * kh, 0.106 * kh],
    epauleD: [epX, 0.17, -0.01], coudeD: [0, -0.28, 0], mainD: [0, -0.255, 0],
    epauleG: [-epX, 0.17, -0.01], coudeG: [0, -0.28, 0], mainG: [0, -0.255, 0],
    hancheD: [0.094 * k, -0.04, 0], genouD: [0, -0.44, 0], piedD: [0, -0.42, 0],
    hancheG: [-0.094 * k, -0.04, 0], genouG: [0, -0.44, 0], piedG: [0, -0.42, 0],
  };
  const ABS = {};
  for (const [n, p] of OS) {
    const r = REPOS[n];
    ABS[n] = p ? [ABS[p][0] + r[0], ABS[p][1] + r[1], ABS[p][2] + r[2]] : [...r];
  }

  const parts = [];
  const tmp = new Matrix();
  // Ajoute une forme attachée à un os ; tete=true : dimensions multipliées par kh (proportions d'enfant)
  const add = (os, vd, p, r, s, c, tete = false) => {
    const z = tete ? kh : 1;
    const a = ABS[os];
    const q = transformer(vd, matrice([a[0] + p[0] * z, a[1] + p[1] * z, a[2] + p[2] * z], r || [0, 0, 0], s ? s.map((x) => x * z) : [z, z, z], tmp));
    const nv = q.positions.length / 3;
    q.colors = new Float32Array(nv * 4);
    q.mi = new Float32Array(nv * 4);
    q.mw = new Float32Array(nv * 4);
    for (let i = 0; i < nv; i++) {
      q.colors[i * 4] = c.r; q.colors[i * 4 + 1] = c.g; q.colors[i * 4 + 2] = c.b; q.colors[i * 4 + 3] = 1;
      q.mi[i * 4] = I[os];
      q.mw[i * 4] = 1;
    }
    parts.push(q);
  };
  const E = (x, y, z, seg = 12) => F.ellipsoide(x, y, z, seg);
  function loft(A, seg, capHaut = true) {
    const pos = [], cols = [], mi = [], mw = [], ind = [];
    for (const a of A) {
      for (let i = 0; i < seg; i++) {
        const t = (i / seg) * Math.PI * 2 - Math.PI / 2, s = Math.sin(t), cc = Math.cos(t);
        pos.push(a.x0 + cc * a.rx, a.y, a.z0 + s * (s > 0 ? a.rzA : a.rzB));
        cols.push(a.c.r, a.c.g, a.c.b, 1);
        mi.push(I[a.os[0][0]], a.os[1] ? I[a.os[1][0]] : 0, 0, 0);
        mw.push(a.os[0][1], a.os[1] ? a.os[1][1] : 0, 0, 0);
      }
    }
    for (let j = 0; j < A.length - 1; j++) for (let i = 0; i < seg; i++) {
      const a = j * seg + i, b = j * seg + ((i + 1) % seg), a2 = a + seg, b2 = b + seg;
      ind.push(a, a2, b, b, a2, b2);
    }
    const capuchon = (j, haut) => {
      const r = A[j], o = pos.length / 3;
      pos.push(r.x0, r.y, r.z0);
      cols.push(r.c.r, r.c.g, r.c.b, 1);
      mi.push(I[r.os[0][0]], r.os[1] ? I[r.os[1][0]] : 0, 0, 0);
      mw.push(r.os[0][1], r.os[1] ? r.os[1][1] : 0, 0, 0);
      for (let i = 0; i < seg; i++) {
        const a = j * seg + i, b = j * seg + ((i + 1) % seg);
        if (haut) ind.push(o, a, b); else ind.push(o, b, a);
      }
    };
    capuchon(0, false);
    if (capHaut) capuchon(A.length - 1, true);
    const nor = [];
    VertexData.ComputeNormals(pos, ind, nor);
    // Orientation : la normale du premier anneau doit pointer vers l'extérieur
    const ix = 1 * 3 + 0;
    const dirx = pos[ix] - A[0].x0, dirz = pos[ix + 2] - A[0].z0;
    if (nor[ix] * dirx + nor[ix + 2] * dirz < 0) {
      for (let i = 0; i < ind.length; i += 3) { const t = ind[i + 1]; ind[i + 1] = ind[i + 2]; ind[i + 2] = t; }
      nor.length = 0;
      VertexData.ComputeNormals(pos, ind, nor);
    }
    return { positions: new Float32Array(pos), normals: new Float32Array(nor), indices: ind, uvs: new Float32Array((pos.length / 3) * 2), colors: new Float32Array(cols), mi: new Float32Array(mi), mw: new Float32Array(mw) };
  }

  // --- Tête et visage ---
  add('tete', E(0.2, 0.245, 0.225, 22), [0, 0.115, 0.005], null, null, PEAU, true);
  add('tete', E(0.168, 0.15, 0.188, 18), [0, 0.054, 0.024], null, null, PEAU, true);
  // Nez : arête + bout arrondi
  add('tete', E(0.022, 0.05, 0.026, 8), [0, 0.108, 0.113], [-0.25, 0, 0], null, PEAU, true);
  add('tete', E(0.034, 0.026, 0.03, 10), [0, 0.083, 0.121], null, null, PEAU2, true);
  // Oreilles
  for (const sx of [1, -1]) add('tete', E(0.026, 0.056, 0.042, 8), [0.1 * sx, 0.105, -0.004], [0, -0.3 * sx, 0], null, PEAU2, true);
  // Joues légèrement rosées
  for (const sx of [1, -1]) add('tete', E(0.05, 0.03, 0.012, 10), [0.058 * sx, 0.072, 0.1], [0, 0.5 * sx, 0], null, JOUE, true);
  // Yeux : blanc, iris, pupille, reflet, paupière supérieure couleur peau, ligne de cils
  for (const o of ['oeilD', 'oeilG']) {
    const s = o === 'oeilD' ? 1 : -1;
    add(o, E(0.05, 0.042, 0.03, 14), [0, 0, 0], null, null, BLANC, true);
    add(o, E(0.03, 0.03, 0.012, 12), [0, -0.002, 0.0135], null, null, IRIS, true);
    add(o, E(0.0145, 0.0145, 0.006, 8), [0, -0.002, 0.019], null, null, PUPILLE, true);
    add(o, F.sphere(0.009, 6), [0.007, 0.007, 0.0215], null, null, BLANC, true);
    add(o, E(0.055, 0.026, 0.035, 12), [0, 0.0205, 0.0005], [0.3, 0, 0], null, PEAU, true);
    add(o, E(0.056, 0.0065, 0.02, 8), [0, 0.0155, 0.0115], [0.25, 0, 0], null, CIL, true);
    if (f) add(o, E(0.018, 0.006, 0.01, 6), [s * 0.028, 0.011, 0.01], [0, 0, -s * 0.55], null, CIL, true);
  }
  for (const [o, sx] of [['sourcilD', 1], ['sourcilG', -1]]) add(o, E(0.054, 0.012, 0.016, 8), [0, 0, 0], [0, 0.1 * sx, -0.12 * sx], null, SOURC, true);
  // Bouche : lèvres discrètes, ligne souriante ou triste (choisie par l'émotion), bouche ouverte quand on parle
  add('tete', E(0.046, 0.011, 0.012, 10), [0, 0.056, 0.111], null, null, LEVRE, true);
  add('tete', E(0.04, 0.015, 0.014, 10), [0, 0.043, 0.11], null, null, LEVRE, true);
  const arc = (os, sy, kx) => {
    const pts = Array.from({ length: 7 }, (_, i) => { const x = -0.025 + i * (0.05 / 6); return [x * kx, sy * 0.01 * Math.pow(x / 0.025, 2)]; });
    for (let i = 0; i < 6; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], l = Math.hypot(x2 - x1, y2 - y1);
      add(os, F.capsule(l + 0.007, 0.0035, 6), [(x1 + x2) / 2, (y1 + y2) / 2, 0.002], [0, 0, Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2], null, LIGNE, true);
    }
  };
  arc('sourire', 1, 1);
  arc('moue', -0.8, 0.85);
  add('boucheO', E(0.032, 0.024, 0.012, 10), [0, 0, 0.003], null, null, BOUCHE, true);

  // --- Cheveux ---
  const coif = look.coiffure || 'court';
  const calotte = (rx = 0.108, ry = 0.11, rz = 0.117, y = 0.15, z = -0.012, c = CHEV) => add('tete', E(rx * 2, ry * 2, rz * 2, 18), [0, y, z], null, null, c, true);
  if (coif === 'court') { calotte(0.109, 0.116, 0.118, 0.142); add('tete', E(0.15, 0.06, 0.13, 10), [0, 0.215, 0.025], [-0.2, 0, 0], null, CHEV, true); }
  else if (coif === 'fade') { calotte(0.104, 0.108, 0.114); add('tete', E(0.13, 0.07, 0.15, 10), [0, 0.22, 0.01], null, null, CHEV, true); }
  else if (coif === 'rase') calotte(0.103, 0.104, 0.112, 0.13, -0.005, gris ? CHEV : melange(chevH, peauH, 0.35));
  else if (coif === 'boucles') {
    calotte(0.11, 0.112, 0.118);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, el = 0.25 + (i % 3) * 0.32;
      add('tete', F.sphere(0.075, 8), [Math.cos(a) * 0.09 * Math.cos(el), 0.15 + Math.sin(el) * 0.1, -0.02 + Math.sin(a) * 0.1 * Math.cos(el)], null, null, CHEV, true);
    }
  } else if (coif === 'afro') add('tete', E(0.3, 0.27, 0.29, 18), [0, 0.2, -0.04], null, null, CHEV, true);
  else if (coif === 'long') {
    calotte(0.11, 0.112, 0.119);
    add('tete', F.arrondie(0.215, 0.3, 0.08, 0.035), [0, 0.02, -0.07], [0.08, 0, 0], null, CHEV, true);
    for (const sx of [1, -1]) add('tete', F.capsule(0.24, 0.03), [0.094 * sx, 0.05, 0.02], [0.05, 0, -0.1 * sx], null, CHEV, true);
  } else if (coif === 'queue') {
    calotte(0.107, 0.11, 0.117);
    add('tete', F.capsule(0.24, 0.036), [0, 0.09, -0.145], [0.45, 0, 0], null, CHEV, true);
    add('tete', F.tore(0.05, 0.016, 12), [0, 0.165, -0.118], [1.1, 0, 0], null, col('#d9714b'), true);
  } else if (coif === 'chignon') {
    calotte(0.107, 0.11, 0.117);
    add('tete', F.sphere(0.095, 12), [0, 0.225, -0.085], null, null, CHEV, true);
  } else if (coif === 'tresses') {
    calotte(0.106, 0.109, 0.116);
    for (const sx of [1, -1]) for (let i = 0; i < 6; i++) add('tete', F.sphere(0.042 - i * 0.002, 8), [0.075 * sx, 0.08 - i * 0.042, -0.06 - i * 0.004], null, null, CHEV, true);
  } else if (coif === 'foulard') {
    const FC = col(look.foulardC || '#4b3a78');
    add('tete', E(0.226, 0.252, 0.242, 18), [0, 0.128, -0.02], null, null, FC, true);
    add('tete', F.arrondie(0.25, 0.2, 0.22, 0.08), [0, -0.05, -0.04], null, null, FC, true);
  }
  const barbe = look.barbe || 'none';
  if (barbe === 'barbe') {
    add('tete', E(0.182, 0.11, 0.19, 14), [0, 0.02, 0.026], null, null, CHEV, true);
    add('tete', E(0.062, 0.016, 0.022, 8), [0, 0.066, 0.113], null, null, CHEV, true);
  } else if (barbe === 'moustache') add('tete', E(0.066, 0.017, 0.024, 8), [0, 0.066, 0.113], null, null, CHEV, true);
  else if (barbe === 'bouc') {
    add('tete', E(0.046, 0.05, 0.034, 8), [0, 0.016, 0.102], null, null, CHEV, true);
    add('tete', E(0.06, 0.015, 0.022, 8), [0, 0.066, 0.113], null, null, CHEV, true);
  } else if (barbe === 'trois') add('tete', E(0.178, 0.12, 0.192, 14), [0, 0.03, 0.022], null, null, melange(peauH, chevH, 0.3), true);

  // Accessoires
  const acc = new Set(look.acc || []);
  if (acc.has('lunettes')) {
    for (const sx of [1, -1]) add('tete', F.tore(0.054, 0.007, 14), [0.041 * sx, 0.126, 0.122], [Math.PI / 2, 0, 0], null, col('#2a2320'), true);
    add('tete', F.boite(0.03, 0.006, 0.006), [0, 0.13, 0.125], null, null, col('#2a2320'), true);
  }
  if (acc.has('casquette') || O.cap) {
    const CC = col(O.cap || '#d9714b');
    add('tete', E(0.226, 0.15, 0.24, 14), [0, 0.2, -0.005], null, null, CC, true);
    add('tete', F.arrondie(0.18, 0.012, 0.1, 0.005), [0, 0.17, 0.13], [-0.15, 0, 0], null, CC, true);
  }
  if (acc.has('boucles')) for (const sx of [1, -1]) add('tete', F.sphere(0.014, 6), [0.103 * sx, 0.07, 0], null, null, OR, true);

  // --- Corps : volumes continus « lissés » (sections elliptiques), poids d'os mélangés aux articulations ---
  const W2 = (h, f2) => (f ? f2 : h) * k;
  const hw = W2(0.152, 0.164), ww = W2(0.138, 0.122), cw = W2(0.168, 0.15), sw = W2(0.162, 0.142);
  const longues = LONGUES.has(O.type), courtes = O.type === 'tshirt' || O.type === 'jersey';
  const GILET = O.type === 'gilet' ? col(O.vest || '#ffd21f') : null;
  const TRONC = GILET || HAUT;
  const ceinture = O.bas === 'jean' || O.bas === 'costume';
  const CEINT = col('#5a4030');
  const anneau = (y, rx, rzA, rzB, c, os, x0 = 0, z0 = 0) => ({ y, rx, rzA, rzB, c, os, x0, z0 });
  const B1 = (n) => [[n, 1]], B2 = (a, b, w) => [[a, 1 - w], [b, w]];
  const tronc = [
    anneau(0.83, 0.1 * k, 0.07, 0.08, BAS, B1('bassin')),
    anneau(0.88, hw * 0.92, 0.094, 0.104 * (f ? 1.08 : 1), BAS, B1('bassin')),
    anneau(0.95, hw, 0.1, 0.11 * (f ? 1.06 : 1), BAS, B1('bassin')),
  ];
  if (ceinture) tronc.push(anneau(1.03, (hw + ww) / 2 + 0.002, 0.097, 0.1, BAS, B2('bassin', 'ventre', 0.35)), anneau(1.03, (hw + ww) / 2 + 0.004, 0.099, 0.102, CEINT, B2('bassin', 'ventre', 0.35)), anneau(1.055, (hw + ww * 3) / 4 + 0.004, 0.097, 0.098, CEINT, B2('bassin', 'ventre', 0.5)), anneau(1.055, (hw + ww * 3) / 4, 0.095, 0.096, TRONC, B2('bassin', 'ventre', 0.5)));
  else tronc.push(anneau(1.04, (hw + ww) / 2, 0.097, 0.1, BAS, B2('bassin', 'ventre', 0.4)), anneau(1.04, (hw + ww) / 2 + 0.002, 0.098, 0.1, TRONC, B2('bassin', 'ventre', 0.4)));
  tronc.push(
    anneau(1.11, ww, 0.092 + (k - 1) * 0.12, 0.088, TRONC, B1('ventre')),
    anneau(1.19, (ww + cw) / 2, 0.1 + (f ? 0.012 : 0), 0.09, TRONC, B2('ventre', 'torse', 0.5)),
    anneau(1.28, cw, f && !enfant ? 0.128 : 0.108, 0.096, TRONC, B1('torse')),
    anneau(1.36, cw * 1.02, f && !enfant ? 0.104 : 0.1, 0.094, TRONC, B1('torse')),
    anneau(1.415, sw, 0.084, 0.084, TRONC, B1('torse')),
    anneau(1.458, 0.082, 0.064, 0.062, TRONC, B1('torse')),
    anneau(1.47, 0.06, 0.056, 0.053, PEAU, B2('torse', 'cou', 0.4)),
    anneau(1.54, 0.054, 0.052, 0.05, PEAU, B1('cou')),
    anneau(1.6, 0.046, 0.046, 0.044, PEAU, B1('tete')),
  );
  parts.push(loft(tronc, 20));
  // Bras : épaule → coude → poignet
  for (const [c, sx] of [['D', 1], ['G', -1]]) {
    const x0 = sx * epX, z0 = -0.01;
    const manche = O.type === 'tank' ? PEAU : HAUT;
    const bas = longues ? HAUT : PEAU;
    const a = [
      anneau(1.445, 0.036 * k, 0.04 * k, 0.04 * k, manche, B1('epaule' + c), x0 - sx * 0.01, z0),
      anneau(1.41, 0.05 * k, 0.05 * k, 0.05 * k, manche, B1('epaule' + c), x0, z0),
      anneau(1.33, 0.047 * k, 0.046 * k, 0.046 * k, manche, B1('epaule' + c), x0, z0),
    ];
    if (courtes) a.push(anneau(1.26, 0.046 * k, 0.045 * k, 0.045 * k, manche, B1('epaule' + c), x0, z0), anneau(1.26, 0.042 * k, 0.041 * k, 0.041 * k, PEAU, B1('epaule' + c), x0, z0));
    const mid = courtes ? PEAU : bas;
    a.push(
      anneau(1.17, 0.043 * k, 0.041 * k, 0.041 * k, longues ? HAUT : mid, B1('epaule' + c), x0, z0),
      anneau(1.12, 0.039 * k, 0.038 * k, 0.038 * k, longues ? HAUT : mid, B2('epaule' + c, 'coude' + c, 0.5), x0, z0),
      anneau(1.07, 0.04 * k, 0.039 * k, 0.039 * k, bas, B1('coude' + c), x0, z0),
      anneau(0.97, 0.036 * k, 0.034 * k, 0.034 * k, bas, B1('coude' + c), x0, z0),
    );
    if (longues) a.push(anneau(0.915, 0.04 * k, 0.038 * k, 0.038 * k, sombre(O.top, 0.82), B1('coude' + c), x0, z0), anneau(0.895, 0.04 * k, 0.038 * k, 0.038 * k, sombre(O.top, 0.82), B1('coude' + c), x0, z0), anneau(0.895, 0.026, 0.024, 0.024, PEAU, B2('coude' + c, 'main' + c, 0.3), x0, z0));
    else a.push(anneau(0.895, 0.027, 0.025, 0.025, PEAU, B2('coude' + c, 'main' + c, 0.3), x0, z0));
    a.push(anneau(0.87, 0.025, 0.022, 0.022, PEAU, B1('main' + c), x0, z0));
    parts.push(loft(a, 12));
    add('epaule' + c, F.sphere(0.084 * k, 12), [-sx * 0.012, -0.012, 0], null, [1, 0.9, 1], manche);
    add('main' + c, F.arrondie(0.056, 0.085, 0.03, 0.014, 6), [0, -0.05, 0.004], null, null, PEAU);
    add('main' + c, F.capsule(0.05, 0.012), [-0.022 * sx, -0.028, 0.017], [0.4, 0, 0.5 * sx], null, PEAU);
  }
  // Jambes : hanche → genou → cheville
  const short = O.bas === 'short';
  for (const [c, sx] of [['D', 1], ['G', -1]]) {
    const x0 = sx * 0.094 * k;
    const L = [
      anneau(0.99, 0.084 * k, 0.084 * k, 0.088 * k, BAS, B1('hanche' + c), x0),
      anneau(0.91, 0.083 * k, 0.082 * k, 0.088 * k, BAS, B1('hanche' + c), x0),
      anneau(0.76, 0.071 * k, 0.07 * k, 0.072 * k, BAS, B1('hanche' + c), x0),
    ];
    if (short) L.push(anneau(0.66, 0.066 * k, 0.065 * k, 0.066 * k, BAS, B1('hanche' + c), x0), anneau(0.66, 0.058 * k, 0.057 * k, 0.058 * k, PEAU, B1('hanche' + c), x0));
    const J = short ? PEAU : BAS;
    L.push(
      anneau(0.56, 0.056 * k, 0.055 * k, 0.055 * k, J, B1('hanche' + c), x0),
      anneau(0.47, 0.051 * k, 0.053 * k, 0.05 * k, J, B2('hanche' + c, 'genou' + c, 0.5), x0),
      anneau(0.41, 0.052 * k, 0.05 * k, 0.056 * k, J, B1('genou' + c), x0),
      anneau(0.3, 0.049 * k, 0.046 * k, 0.056 * k, J, B1('genou' + c), x0),
      anneau(0.15, 0.037 * k, 0.036 * k, 0.038 * k, J, B1('genou' + c), x0),
      anneau(0.08, 0.034 * k, 0.034 * k, 0.034 * k, J, B2('genou' + c, 'pied' + c, 0.4), x0),
    );
    parts.push(loft(L, 14));
    add('pied' + c, F.arrondie(0.096, 0.08, 0.24, 0.034, 8), [0, -0.008, 0.045], null, null, CHAUSS);
    add('pied' + c, F.arrondie(0.102, 0.024, 0.248, 0.01, 6), [0, -0.04, 0.045], null, null, SEMELLE);
  }
  // Tenues
  if (O.type === 'hoodie') {
    add('torse', E(0.25 * k, 0.1, 0.13, 12), [0, 0.235, -0.075], null, null, HAUT);
    for (const s of [1, -1]) add('torse', F.capsule(0.12, 0.006), [0.035 * s, 0.13, 0.1], null, null, col(O.accent || '#f2f2f2'));
  }
  if (O.type === 'blazer' || O.type === 'uniforme') {
    add('torse', E(0.085, 0.2, 0.03, 10), [0, 0.15, f ? 0.112 : 0.1], [0.12, 0, 0], null, col(O.shirt || '#f3f3f7'));
    if (O.tie) add('torse', F.capsule(0.24, 0.016), [0, 0.1, f ? 0.12 : 0.108], [0.1, 0, 0], null, col(O.tie));
    for (const s of [1, -1]) add('torse', E(0.05, 0.22, 0.02, 8), [0.05 * s, 0.14, f ? 0.112 : 0.1], [0.12, 0, -0.25 * s], null, sombre(O.top, 0.8));
  }
  if (O.type === 'blouse' || O.type === 'manteau') parts.push(loft([
    anneau(1.06, ww + 0.012, 0.1, 0.1, HAUT, B1('bassin')),
    anneau(0.92, hw + 0.03, 0.12, 0.125, HAUT, B1('bassin')),
    anneau(0.62, hw + 0.06, 0.13, 0.135, HAUT, B1('bassin')),
  ], 20, false));
  if (O.chain || acc.has('chaine')) add('torse', F.tore(0.19, 0.009, 20), [0, 0.215, 0.05], [1.2, 0, 0], null, OR);

  // Fusion avec indices et poids d'os
  const vd = fusionner(parts);
  const nv = vd.positions.length / 3;
  const mi = new Float32Array(nv * 4), mw = new Float32Array(nv * 4);
  let o = 0;
  for (const q of parts) { mi.set(q.mi, o * 4); mw.set(q.mw, o * 4); o += q.positions.length / 3; }
  vd.matricesIndices = mi;
  vd.matricesWeights = mw;
  return { vd, REPOS, ech, kh, enfant, age };
}

// ---------- Animation ----------
const _q = new Quaternion(), _v = new Vector3(), _s = new Vector3();
const lisse = (a, b, k) => a + (b - a) * k;
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const env = (u, ent = 0.18, sor = 0.25) => (u < ent ? Math.sin((u / ent) * Math.PI / 2) : u > 1 - sor ? Math.sin(((1 - u) / sor) * Math.PI / 2) : 1);

// Poids des émotions : sourire, moue, sourcils (hauteur, inclinaison), tête
export const EMOTIONS = {
  neutre: { sou: 0.45, moue: 0, sy: 0, sr: 0, tete: 0 },
  joie: { sou: 1.15, moue: 0, sy: 0.006, sr: 0.08, tete: -0.04 },
  rire: { sou: 1.25, moue: 0, sy: 0.01, sr: 0.1, tete: -0.08, o: 0.6 },
  triste: { sou: 0, moue: 0.9, sy: 0.002, sr: -0.32, tete: 0.16 },
  gene: { sou: 0.3, moue: 0.25, sy: 0.004, sr: -0.15, tete: 0.08 },
  colere: { sou: 0, moue: 0.6, sy: -0.006, sr: 0.38, tete: 0.02 },
  surprise: { sou: 0.1, moue: 0, sy: 0.016, sr: 0.05, tete: -0.05, o: 0.75 },
  tendre: { sou: 0.85, moue: 0, sy: 0.004, sr: -0.12, tete: 0.03 },
};

// État et pose communs à tous les corps : le personnage procédural ci-dessous et les modèles glTF
// (src/3d/characters/persoGltf.js). poser() remplit, pour chaque os de OS, une rotation (E, angles
// d'Euler dans un repère aligné sur le personnage au repos), un décalage (P) et une échelle (Sc).
export class Corps {
  constructor(def, B) {
    this.def = def;
    this.B = B;
    this.E = new Float32Array(NB * 3);
    this.P = new Float32Array(NB * 3);
    this.Sc = new Float32Array(NB * 3);
    this.yaw = 0;
    this.yawCible = 0;
    this.vitesse = 0;
    this.phase = Math.random() * 6;
    this.assis = 0;
    this.assisCible = 0;
    this.parle = false;
    this.emo = 'neutre';
    this.emoW = { ...EMOTIONS.neutre, o: 0 };
    this.regard = null;
    this.rgY = 0; this.rgX = 0;
    this.gestes = [];
    this.cligne = 1 + Math.random() * 3;
    this.graine = Math.random() * 10;
    this.voute = B.age >= 68 ? Math.min(0.2, (B.age - 68) / 60 + 0.08) : 0;
    this.sautille = 0;
  }
  get pos() { return this.root.position; }
  placer(x, z, yaw = 0) { this.root.position.set(x, 0, z); this.yaw = this.yawCible = yaw; this.root.rotation.y = yaw; return this; }
  orienter(yaw) { this.yawCible = yaw; }
  orienterVers(x, z) { this.yawCible = Math.atan2(x - this.pos.x, z - this.pos.z); }
  emotion(e) { if (EMOTIONS[e]) this.emo = e; }
  geste(nom, d = 1.6) { this.gestes = this.gestes.filter((g) => g.nom !== nom); this.gestes.push({ nom, t: 0, d }); }
  hauteurYeux() { return this.root.position.y + (1.64 + 0.12 * (this.B.kh - 1)) * this.B.ech - this.assis * 0.46 * this.B.ech; }
  teteMonde(out) { return out.set(this.pos.x, this.hauteurYeux() + 0.22 * this.B.ech, this.pos.z); }

  poser(dt, t) {
    const E = this.E, P = this.P, Sc = this.Sc;
    E.fill(0); P.fill(0); Sc.fill(1);
    const e = (n, x, y, z) => { const i = I[n] * 3; E[i] += x; E[i + 1] += y; E[i + 2] += z; };
    const p = (n, x, y, z) => { const i = I[n] * 3; P[i] += x; P[i + 1] += y; P[i + 2] += z; };
    const sc = (n, x, y, z) => { const i = I[n] * 3; Sc[i] *= x; Sc[i + 1] *= y; Sc[i + 2] *= z; };

    // Orientation douce
    const dy = angle(this.yawCible - this.yaw);
    this.yaw += dy * Math.min(1, dt * 9);
    this.root.rotation.y = this.yaw;
    this.assis = lisse(this.assis, this.assisCible, Math.min(1, dt * 4));
    const S = this.assis;

    // Marche / course
    const v = this.vitesse / this.B.ech;
    const a = Math.min(v / 1.4, 1.45) * (1 - S);
    if (a > 0.01) this.phase += dt * Math.PI * 2 * (0.75 + v * 0.42);
    const ph = this.phase, sn = Math.sin(ph), cs = Math.cos(ph);
    e('hancheD', -sn * 0.46 * a, 0, 0);
    e('hancheG', sn * 0.46 * a, 0, 0);
    const gD = a * (0.08 + 0.75 * Math.max(0, cs)), gG = a * (0.08 + 0.75 * Math.max(0, -cs));
    e('genouD', gD, 0, 0);
    e('genouG', gG, 0, 0);
    e('piedD', (sn * 0.46 * a - gD) * 0.45, 0, 0);
    e('piedG', (-sn * 0.46 * a - gG) * 0.45, 0, 0);
    e('epauleD', sn * 0.42 * a, 0, 0);
    e('epauleG', -sn * 0.42 * a, 0, 0);
    e('coudeD', -(0.22 + Math.max(0, -sn) * 0.35) * a, 0, 0);
    e('coudeG', -(0.22 + Math.max(0, sn) * 0.35) * a, 0, 0);
    p('bassin', 0, (Math.abs(cs) - 1) * 0.032 * a, 0);
    e('bassin', 0, sn * 0.09 * a, 0);
    e('torse', 0, -sn * 0.12 * a, 0);
    e('ventre', 0.04 * a + (a > 1.1 ? 0.12 : 0), 0, 0);

    // Repos : respiration, transfert de poids, bras détendus
    const r = 1 - a;
    const res = Math.sin(t * 1.55 + this.graine);
    e('torse', -res * 0.018 * r, 0, 0);
    sc('torse', 1 + res * 0.008, 1 + res * 0.006, 1 + res * 0.012);
    e('bassin', 0, 0, Math.sin(t * 0.37 + this.graine) * 0.03 * r * (1 - S));
    e('epauleD', 0, 0, 0.08 + res * 0.01);
    e('epauleG', 0, 0, -0.08 - res * 0.01);
    e('coudeD', -0.12, 0, 0);
    e('coudeG', -0.12, 0, 0);
    e('ventre', this.voute, 0, 0);
    e('cou', this.voute * 0.6, 0, 0);

    // Assis : cuisses à l'horizontale, mains sur les genoux
    if (S > 0.01) {
      p('bassin', 0, -0.47 * S, 0.02 * S);
      e('hancheD', -1.52 * S, 0, 0.06 * S); e('hancheG', -1.52 * S, 0, -0.06 * S);
      e('genouD', 1.5 * S, 0, 0); e('genouG', 1.5 * S, 0, 0);
      e('epauleD', -0.45 * S, 0, -0.05 * S); e('epauleG', -0.45 * S, 0, 0.05 * S);
      e('coudeD', -0.55 * S, 0, 0); e('coudeG', -0.55 * S, 0, 0);
      e('ventre', -0.05 * S, 0, 0);
    }

    // Regard : tête puis cou puis torse, en douceur
    let gy = 0, gx = 0;
    if (this.regard) {
      const R = this.regard;
      const hx = R.x - this.pos.x, hz = R.z - this.pos.z;
      gy = Math.max(-1.15, Math.min(1.15, angle(Math.atan2(hx, hz) - this.yaw)));
      const dist = Math.hypot(hx, hz) || 1;
      gx = Math.max(-0.4, Math.min(0.45, -Math.atan2(R.y - this.hauteurYeux(), dist)));
      if (Math.abs(angle(Math.atan2(hx, hz) - this.yaw)) > 1.9) gy = 0;
    }
    const kr = Math.min(1, dt * 5);
    this.rgY = lisse(this.rgY, gy, kr);
    this.rgX = lisse(this.rgX, gx, kr);
    e('tete', this.rgX * 0.7, this.rgY * 0.5, 0);
    e('cou', this.rgX * 0.3, this.rgY * 0.3, 0);
    e('torse', 0, this.rgY * 0.15, 0);
    // micro-mouvements de tête vivants
    e('tete', Math.sin(t * 0.7 + this.graine) * 0.02, Math.sin(t * 0.43 + this.graine * 2) * 0.035, Math.sin(t * 0.51 + this.graine) * 0.02);

    // Émotions (poids lissés)
    const cible = EMOTIONS[this.emo];
    const ke = Math.min(1, dt * 6);
    for (const key of ['sou', 'moue', 'sy', 'sr', 'tete']) this.emoW[key] = lisse(this.emoW[key], cible[key], ke);
    const parleO = this.parle ? 0.25 + 0.6 * Math.abs(Math.sin(t * 13 + Math.sin(t * 5.3) * 2)) : 0;
    this.emoW.o = lisse(this.emoW.o, Math.max(cible.o || 0, parleO), Math.min(1, dt * 18));
    const W = this.emoW;
    sc('sourire', 1 + W.sou * 0.12, Math.max(0.02, W.sou), 1);
    sc('moue', 1, Math.max(0.001, W.moue), 1);
    if (W.sou < 0.03) sc('sourire', 0.001, 0.001, 0.001);
    if (W.moue < 0.03) sc('moue', 0.001, 0.001, 0.001);
    sc('boucheO', 1, Math.max(0.001, W.o), 1);
    if (W.o < 0.02) sc('boucheO', 0.001, 0.001, 0.001);
    p('sourcilD', 0, W.sy, 0); p('sourcilG', 0, W.sy, 0);
    e('sourcilD', 0, 0, -W.sr); e('sourcilG', 0, 0, W.sr);
    e('tete', W.tete, 0, 0);

    // Clignements
    this.cligne -= dt;
    if (this.cligne < 0) { this.cligne = 2 + Math.random() * 3.5; this._cl = 0.13; }
    if (this._cl > 0) { this._cl -= dt; sc('oeilD', 1, 0.08, 1); sc('oeilG', 1, 0.08, 1); }

    // Gestes (couches additives)
    for (const g of this.gestes) {
      g.t += dt;
      const u = Math.min(1, g.t / g.d), k = env(u);
      GESTES[g.nom]?.(e, p, sc, k, g.t, u, this);
    }
    this.gestes = this.gestes.filter((g) => g.t < g.d);
  }
}

export class Perso extends Corps {
  constructor(scene, mat, def, ombres) {
    super(def, construire(def));
    const B = this.B;
    this.root = new TransformNode('p_' + def.id, scene);
    this.root.scaling.setAll(B.ech);
    const sk = new Skeleton('sk_' + def.id, 'sk_' + def.id, scene);
    this.os = [];
    for (const [n, p] of OS) {
      const r = B.REPOS[n];
      this.os.push(new Bone(n, sk, p ? this.os[I[p]] : null, Matrix.Translation(r[0], r[1], r[2])));
    }
    this.sk = sk;
    const m = new Mesh('corps_' + def.id, scene);
    B.vd.applyToMesh(m);
    m.skeleton = sk;
    m.numBoneInfluencers = 2;
    m.material = mat;
    m.parent = this.root;
    m.receiveShadows = true;
    m.isPickable = false;
    this.mesh = m;
    if (ombres) ombres.addShadowCaster(m);
  }
  update(dt, t) {
    this.poser(dt, t);
    const E = this.E, P = this.P, Sc = this.Sc;
    // Application aux os
    for (let i = 1; i < NB; i++) {
      const b = this.os[i], rp = this.B.REPOS[OS[i][0]], j = i * 3;
      Quaternion.FromEulerAnglesToRef(E[j], E[j + 1], E[j + 2], _q);
      b.rotationQuaternion = _q;
      _v.set(rp[0] + P[j], rp[1] + P[j + 1], rp[2] + P[j + 2]);
      b.position = _v;
      if (Sc[j] !== 1 || Sc[j + 1] !== 1 || Sc[j + 2] !== 1 || b._sc) { _s.set(Sc[j], Sc[j + 1], Sc[j + 2]); b.scaling = _s; b._sc = Sc[j] !== 1 || Sc[j + 1] !== 1 || Sc[j + 2] !== 1; }
    }
  }
  dispose() { this.mesh.dispose(); this.sk.dispose(); this.root.dispose(); }
}

// Gestes : (euler, position, échelle, enveloppe 0..1, temps, progression, perso)
const GESTES = {
  salut(e, p, sc, k, t) {
    e('epauleD', -0.25 * k, 0, 2.55 * k);
    e('coudeD', -0.35 * k, 0, Math.sin(t * 11) * 0.45 * k);
    e('mainD', 0, 0, Math.sin(t * 11 + 0.6) * 0.25 * k);
    e('tete', 0, 0, -0.08 * k);
  },
  parle(e, p, sc, k, t, u, P) {
    const g = P.graine;
    e('epauleD', -0.25 * k, 0, 0.1 * k);
    e('coudeD', -(1.05 + Math.sin(t * 3.1 + g) * 0.28) * k, Math.sin(t * 2.2) * 0.2 * k, 0);
    e('mainD', 0, Math.sin(t * 4 + g) * 0.3 * k, 0);
    e('epauleG', -0.15 * k, 0, -0.06 * k);
    e('coudeG', -(0.7 + Math.sin(t * 2.4 + g + 1) * 0.3) * k, 0, 0);
    e('tete', Math.sin(t * 2.6 + g) * 0.05 * k, Math.sin(t * 1.3 + g) * 0.08 * k, 0);
  },
  rire(e, p, sc, k, t) {
    e('tete', -0.22 * k, 0, 0.06 * k);
    e('torse', -0.06 * k + Math.sin(t * 17) * 0.03 * k, 0, 0);
    e('epauleD', -0.2 * k, 0, 0); e('coudeD', -0.9 * k, 0, 0);
    e('epauleG', -0.2 * k, 0, 0); e('coudeG', -0.9 * k, 0, 0);
    p('epauleD', 0, Math.abs(Math.sin(t * 17)) * 0.012 * k, 0); p('epauleG', 0, Math.abs(Math.sin(t * 17)) * 0.012 * k, 0);
  },
  hoche(e, p, sc, k, t, u) { e('tete', Math.sin(u * Math.PI * 5) * 0.17 * k, 0, 0); },
  non(e, p, sc, k, t, u) { e('tete', 0, Math.sin(u * Math.PI * 5) * 0.28 * k, 0); },
  haussement(e, p, sc, k) {
    p('epauleD', 0, 0.045 * k, 0); p('epauleG', 0, 0.045 * k, 0);
    e('epauleD', -0.15 * k, 0, 0.28 * k); e('epauleG', -0.15 * k, 0, -0.28 * k);
    e('coudeD', -1.1 * k, 0.6 * k, 0); e('coudeG', -1.1 * k, -0.6 * k, 0);
    e('tete', 0, 0, 0.12 * k);
  },
  calin(e, p, sc, k) {
    e('epauleD', -1.25 * k, 0, -0.35 * k); e('epauleG', -1.25 * k, 0, 0.35 * k);
    e('coudeD', -0.75 * k, -0.4 * k, 0); e('coudeG', -0.75 * k, 0.4 * k, 0);
    e('tete', 0.1 * k, 0, 0.18 * k);
  },
  pense(e, p, sc, k) {
    e('epauleD', -0.45 * k, 0, -0.3 * k); e('coudeD', -2.25 * k, 0, 0); e('mainD', 0.4 * k, 0, 0);
    e('epauleG', -0.35 * k, 0, 0.2 * k); e('coudeG', -1.4 * k, 0.5 * k, 0);
    e('tete', -0.08 * k, 0.15 * k, 0.1 * k);
  },
  applaudit(e, p, sc, k, t) {
    const o = Math.sin(t * 16) * 0.14 * k;
    e('epauleD', -0.95 * k, 0, -0.42 * k - o); e('epauleG', -0.95 * k, 0, 0.42 * k + o);
    e('coudeD', -0.9 * k, 0, 0); e('coudeG', -0.9 * k, 0, 0);
  },
  pouce(e, p, sc, k) { e('epauleD', -0.55 * k, 0, 0.1 * k); e('coudeD', -1.5 * k, 0.5 * k, 0); e('mainD', 0, 0, -1.2 * k); },
  cuisine(e, p, sc, k, t) {
    e('epauleD', -0.75 * k, 0, -0.1 * k); e('coudeD', -0.95 * k + Math.sin(t * 5) * 0.12 * k, Math.cos(t * 5) * 0.25 * k, 0);
    e('epauleG', -0.6 * k, 0, 0.12 * k); e('coudeG', -1.1 * k, 0, 0);
    e('tete', 0.32 * k, 0, 0); e('ventre', 0.06 * k, 0, 0);
  },
  telephone(e, p, sc, k) {
    e('epauleD', -0.55 * k, 0, -0.15 * k); e('coudeD', -1.45 * k, 0, 0); e('mainD', 0.5 * k, 0, 0);
    e('tete', 0.35 * k, 0, 0);
  },
  lire(e, p, sc, k) {
    e('epauleD', -0.75 * k, 0, -0.25 * k); e('coudeD', -1.0 * k, 0, 0);
    e('epauleG', -0.75 * k, 0, 0.25 * k); e('coudeG', -1.0 * k, 0, 0);
    e('tete', 0.4 * k, 0, 0);
  },
  rechauffe(e, p, sc, k, t) {
    e('epauleD', -0.75 * k, 0, -0.22 * k); e('coudeD', -1.0 * k, 0, 0);
    e('epauleG', -0.75 * k, 0, 0.22 * k); e('coudeG', -1.0 * k, 0, 0);
    e('mainD', Math.sin(t * 6) * 0.15 * k, 0, 0);
  },
};
export const NOMS_GESTES = Object.keys(GESTES);
