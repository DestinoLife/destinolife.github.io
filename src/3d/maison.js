// La maison du joueur : façade pêche, toit de tuiles, porte qui s'ouvre, intérieur meublé et chaleureux
// (cheminée, salon, cuisine, coin repas). Quand on entre, le toit et les murs côté caméra s'effacent.
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { F, Lot, transformer, matrice, fusionner } from './geo.js';
import { lin } from './materiaux.js';

export const MAISON = { x0: -11.5, x1: -0.5, z0: 12, z1: 21, H: 3, t: 0.2, porte: [-6.55, -5.45] };

// Mur percé d'ouvertures. axe 'x' : mur parallèle à X (façade), sinon parallèle à Z. int : côté intérieur (+1 / -1).
export function mur(lot, M, { axe, fixe, de, a, H, t, ouv = [], ext, int: sens, intMat }) {
  const pieces = [];
  let cur = de;
  for (const o of [...ouv].sort((p, q) => p.a - q.a)) {
    if (o.a > cur) pieces.push([cur, o.a, 0, H]);
    if (o.bas > 0) pieces.push([o.a, o.b, 0, o.bas]);
    if (o.haut < H) pieces.push([o.a, o.b, o.haut, H]);
    cur = o.b;
  }
  if (a > cur) pieces.push([cur, a, 0, H]);
  for (const [u0, u1, y0, y1] of pieces) {
    const w = u1 - u0, h = y1 - y0, c = (u0 + u1) / 2, y = (y0 + y1) / 2;
    if (axe === 'x') {
      lot.add(ext, F.boite(w, h, t), [c, y, fixe], null, null, { uv: 0.5 });
      if (intMat) lot.add(intMat, F.boite(w, h, 0.01), [c, y, fixe + sens * (t / 2 + 0.006)], null, null, { uv: 0.5 });
    } else {
      lot.add(ext, F.boite(t, h, w), [fixe, y, c], null, null, { uv: 0.5 });
      if (intMat) lot.add(intMat, F.boite(0.01, h, w), [fixe + sens * (t / 2 + 0.006), y, c], null, null, { uv: 0.5 });
    }
  }
  // Fenêtres : cadre, croisillon, vitre, appui extérieur
  for (const o of ouv) {
    if (o.porte) continue;
    const w = o.b - o.a, h = o.haut - o.bas, c = (o.a + o.b) / 2, y = (o.bas + o.haut) / 2, e = 0.07, d = t + 0.05;
    const P = (du, dy, dw, dh, dd, mat, off = 0) => {
      if (axe === 'x') lot.add(mat, F.boite(dw, dh, dd), [c + du, y + dy, fixe + off], null, null);
      else lot.add(mat, F.boite(dd, dh, dw), [fixe + off, y + dy, c + du], null, null);
    };
    P(0, h / 2 - e / 2, w, e, d, M.boisBlanc);
    P(0, -h / 2 + e / 2, w, e, d, M.boisBlanc);
    P(-w / 2 + e / 2, 0, e, h, d, M.boisBlanc);
    P(w / 2 - e / 2, 0, e, h, d, M.boisBlanc);
    P(0, 0, 0.05, h, 0.08, M.boisBlanc);
    P(0, h * 0.12, w, 0.045, 0.08, M.boisBlanc);
    (o.vitres || lot).add(M[o.verre || 'verre'], axe === 'x' ? F.boite(w - e, h - e, 0.012) : F.boite(0.012, h - e, w - e), axe === 'x' ? [c, y, fixe] : [fixe, y, c]);
    P(0, -h / 2 - 0.03, w + 0.16, 0.05, 0.12, M.boisBlanc, -sens * (t / 2 + 0.04));
    if (o.volets) for (const s of [-1, 1]) P(s * (w / 2 + 0.33), 0, 0.6, h + 0.05, 0.05, M.volet, -sens * (t / 2 + 0.04));
  }
}

// Meuble posé à (x, z) tourné de yaw : chaque pièce est décrite dans le repère du meuble (face vers +Z)
export function meuble(lot, x, z, yaw, items) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  for (const [mat, vd, p, r = [0, 0, 0], sc, o] of items) {
    const wx = x + p[0] * c + p[2] * s, wz = z - p[0] * s + p[2] * c;
    lot.add(mat, vd, [wx, p[1], wz], [r[0], r[1] + yaw, r[2]], sc, o);
  }
}

export function creerMaison(scene, M, amb, q, col) {
  const { x0, x1, z0, z1, H, t } = MAISON;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const G = { avant: new Lot(scene, 'mAvant'), arriere: new Lot(scene, 'mArriere'), gauche: new Lot(scene, 'mGauche'), droite: new Lot(scene, 'mDroite'), toit: new Lot(scene, 'mToit') };
  const ext = M.enduitPeche, int = M.enduitInt;

  // Murs et fenêtres
  mur(G.avant, M, { axe: 'x', fixe: z0, de: x0, a: x1, H, t, ext, intMat: int, int: 1, ouv: [
    { a: -10.1, b: -8.5, bas: 0.85, haut: 2.3, volets: false },
    { a: MAISON.porte[0], b: MAISON.porte[1], bas: 0, haut: 2.25, porte: true },
    { a: -3.7, b: -2.1, bas: 0.85, haut: 2.3 },
  ] });
  mur(G.arriere, M, { axe: 'x', fixe: z1, de: x0, a: x1, H, t, ext, intMat: int, int: -1, ouv: [
    { a: -5.0, b: -2.0, bas: 1.08, haut: 2.3 },
    { a: -10.2, b: -9.0, bas: 0.95, haut: 2.3 },
  ] });
  mur(G.gauche, M, { axe: 'z', fixe: x0, de: z0 - t / 2, a: z1 + t / 2, H, t, ext, intMat: int, int: 1, ouv: [{ a: 13.4, b: 15.2, bas: 0.85, haut: 2.3 }] });
  mur(G.droite, M, { axe: 'z', fixe: x1, de: z0 - t / 2, a: z1 + t / 2, H, t, ext, intMat: M.murSauge, int: -1, ouv: [{ a: 16.6, b: 18.6, bas: 0.9, haut: 2.3 }] });
  // Soubassement en pierre (plinthe extérieure)
  G.avant.add(M.pierre, F.boite(x1 - x0 + 0.06, 0.32, 0.06), [cx, 0.16, z0 - t / 2 - 0.02]);
  G.avant.add(M.pierre, F.boite(x1 - x0 + 0.06, 0.32, 0.06), [cx, 0.16, z1 + t / 2 + 0.02]);
  // Cadre de porte, marquise, appliques, paillasson
  const [p0, p1] = MAISON.porte;
  for (const xx of [p0 - 0.05, p1 + 0.05]) G.avant.add(M.boisBlanc, F.boite(0.1, 2.35, t + 0.06), [xx, 1.175, z0]);
  G.avant.add(M.boisBlanc, F.boite(p1 - p0 + 0.2, 0.1, t + 0.06), [(p0 + p1) / 2, 2.3, z0]);
  G.avant.add(M.ardoise, F.arrondie(2.2, 0.09, 1.1, 0.03), [-6, 2.78, z0 - 0.58], [-0.14, 0, 0]);
  for (const s of [-1, 1]) {
    G.avant.add(M.boisBlanc, F.boite(0.07, 0.07, 0.95), [-6 + s * 1, 2.55, z0 - 0.5], [0.6, 0, 0]);
    G.avant.add(M.metal, F.cylindre(0.05, 0.16, 0.12, 10), [-6 + s * 0.95, 2.18, z0 - t / 2 - 0.12]);
    G.avant.add(M.ampoule, F.ellipsoide(0.11, 0.18, 0.11, 10), [-6 + s * 0.95, 2.04, z0 - t / 2 - 0.12]);
  }
  G.avant.add(M.tapis, F.arrondie(1.1, 0.02, 0.6, 0.01), [-6, 0.01, z0 - 0.55]);

  // Toit en tuiles, pignons, rive, faîtage, cheminée
  const fl = 2.25, ang = Math.atan(fl / ((z1 - z0) / 2)), deb = 0.55, ep = 0.13;
  const demi = (z1 - z0) / 2 + deb, L = demi / Math.cos(ang);
  for (const s of [-1, 1]) {
    const zm = cz + s * (demi / 2 - deb + deb / 2) + s * 0, ym = H + fl / 2 - (deb / 2) * Math.tan(ang);
    const nz = -s * Math.sin(ang) * 0, ny = Math.cos(ang);
    G.toit.add(M.tuile, F.boite(x1 - x0 + 0.9, ep, L + 0.05), [cx, ym + ny * ep * 0.5, cz + s * ((z1 - z0) / 4 + deb / 2) + nz], [s * ang, 0, 0], null, { uv: 0.55 });
    G.toit.add(M.boisBlanc, F.boite(x1 - x0 + 0.95, 0.18, 0.05), [cx, H - deb * Math.tan(ang) - 0.05, cz + s * ((z1 - z0) / 2 + deb)]);
  }
  G.toit.add(M.tuile, F.cylindre(x1 - x0 + 0.95, 0.24, 0.24, 12), [cx, H + fl + 0.06, cz], [0, 0, Math.PI / 2]);
  for (const [xx, grp] of [[x0 + t / 2, G.gauche], [x1 - t / 2, G.droite]]) {
    grp.add(xx === x0 + t / 2 ? ext : ext, F.prisme(z1 - z0 + t, fl, t), [xx, H, cz], [0, Math.PI / 2, 0], null, { uv: 0.5 });
  }
  G.toit.add(M.brique, F.boite(0.8, 2.6, 0.8), [x0 + 0.7, H + 1.5, 18], null, null, { uv: 1 });
  G.toit.add(M.pierre, F.boite(0.95, 0.12, 0.95), [x0 + 0.7, H + 2.85, 18]);
  G.toit.add(M.boisBlanc, F.boite(0.16, 0.5, 0.16), [x0 + 0.62, H + 3.1, 17.92]);

  for (const g of Object.values(G)) g.construire({ ombres: amb.ombres });

  // Porte d'entrée (pivot sur la charnière)
  const pivot = new TransformNode('pivotPorte', scene);
  pivot.position.set(p0, 0, z0);
  const PL = new Lot(scene, 'porte');
  PL.add(M.porte, F.arrondie(p1 - p0 - 0.02, 2.22, 0.06, 0.015), [(p1 - p0) / 2, 1.11, 0]);
  for (let i = 0; i < 2; i++) PL.add(M.porte, F.arrondie(0.36, 0.7, 0.07, 0.02), [(p1 - p0) / 2 + (i ? 0.22 : -0.22), 0.6, 0]);
  PL.add(M.verre, F.boite(0.7, 0.55, 0.07), [(p1 - p0) / 2, 1.65, 0]);
  PL.add(M.laiton, F.sphere(0.07, 10), [(p1 - p0) - 0.12, 1.05, -0.06]);
  PL.add(M.laiton, F.sphere(0.07, 10), [(p1 - p0) - 0.12, 1.05, 0.06]);
  for (const m of PL.construire({ ombres: amb.ombres })) { m.unfreezeWorldMatrix(); m.parent = pivot; m.doNotSyncBoundingInfo = false; }

  // ---------- Intérieur ----------
  const L2 = new Lot(scene, 'interieur');
  L2.add(M.parquet, F.boite(x1 - x0 - t * 2, 0.04, z1 - z0 - t * 2), [cx, 0.02, cz], null, null, { uv: 0.9 });
  // Plinthes
  L2.add(M.boisBlanc, F.boite(x1 - x0 - 0.42, 0.1, 0.02), [cx, 0.09, z0 + 0.12]);
  L2.add(M.boisBlanc, F.boite(x1 - x0 - 0.42, 0.1, 0.02), [cx, 0.09, z1 - 0.12]);
  L2.add(M.boisBlanc, F.boite(0.02, 0.1, z1 - z0 - 0.42), [x0 + 0.12, 0.09, cz]);
  L2.add(M.boisBlanc, F.boite(0.02, 0.1, z1 - z0 - 0.42), [x1 - 0.12, 0.09, cz]);

  // Cheminée (mur gauche), feu, bougies, tableau
  const fx = x0 + t / 2;
  L2.add(M.pierre, F.arrondie(0.42, 1.25, 1.75, 0.03), [fx + 0.2, 0.625, 18], null, null, { uv: 1.2 });
  L2.add(M.noir, F.boite(0.06, 0.72, 0.95), [fx + 0.4, 0.42, 18]);
  L2.add(M.boisSombre, F.arrondie(0.55, 0.08, 1.95, 0.02), [fx + 0.25, 1.29, 18]);
  L2.add(M.pierre, F.arrondie(0.62, 0.06, 1.9, 0.02), [fx + 0.42, 0.03, 18]);
  for (let i = 0; i < 3; i++) L2.add(M.boisSombre, F.cylindre(0.75, 0.11, 0.1, 8), [fx + 0.48, 0.12 + (i === 2 ? 0.09 : 0), 18 + (i - 1) * 0.11 * (i === 2 ? 0 : 1.6)], [Math.PI / 2, 0.3 * (i - 1), 0]);
  L2.add(M.braise, F.ellipsoide(0.3, 0.05, 0.7, 8), [fx + 0.5, 0.07, 18]);
  for (const [dz, hh] of [[-0.14, 0.3], [0.04, 0.42], [0.17, 0.26]]) L2.add(M.feu, F.cylindre(hh, 0.15, 0.0, 10), [fx + 0.5, 0.18 + hh / 2, 18 + dz]);
  for (const dz of [-0.7, -0.55, 0.65]) {
    L2.add(M.ceramique, F.cylindre(0.14 + (dz > 0 ? 0.06 : 0), 0.06), [fx + 0.25, 1.4 + (dz > 0 ? 0.03 : 0), 18 + dz]);
    L2.add(M.ampoule, F.ellipsoide(0.025, 0.045, 0.025, 6), [fx + 0.25, 1.5 + (dz > 0 ? 0.06 : 0), 18 + dz]);
  }
  L2.add(M.boisSombre, F.boite(0.05, 0.8, 1.05), [fx + 0.03, 1.98, 18]);
  L2.add(M.tableau1, F.boite(0.02, 0.66, 0.9), [fx + 0.06, 1.98, 18]);

  // Tapis, canapé, coussins, plaid
  L2.add(M.tapis, F.arrondie(2.3, 0.014, 3.1, 0.006), [-8.95, 0.047, 18]);
  meuble(L2, -7.7, 18, -Math.PI / 2, [
    [M.canape, F.arrondie(2.3, 0.4, 0.95, 0.09, 8), [0, 0.24, 0]],
    [M.canape, F.arrondie(2.3, 0.6, 0.26, 0.1, 8), [0, 0.66, -0.36]],
    [M.canape, F.arrondie(0.24, 0.62, 0.95, 0.1, 8), [-1.06, 0.33, 0]],
    [M.canape, F.arrondie(0.24, 0.62, 0.95, 0.1, 8), [1.06, 0.33, 0]],
    [M.canape, F.arrondie(0.7, 0.17, 0.72, 0.07, 8), [-0.62, 0.5, 0.07]],
    [M.canape, F.arrondie(0.7, 0.17, 0.72, 0.07, 8), [0.08, 0.5, 0.07]],
    [M.canape, F.arrondie(0.62, 0.17, 0.72, 0.07, 8), [0.72, 0.5, 0.07]],
    [M.coussin, F.arrondie(0.44, 0.42, 0.15, 0.07, 8), [-0.7, 0.75, -0.17], [-0.25, 0.15, 0.1]],
    [M.coussin2, F.arrondie(0.4, 0.38, 0.14, 0.07, 8), [0.68, 0.74, -0.17], [-0.22, -0.2, -0.08]],
    [M.plaid, F.arrondie(0.3, 0.025, 0.9, 0.01), [1.06, 0.66, 0.02], [0, 0, 0]],
    [M.plaid, F.arrondie(0.3, 0.5, 0.025, 0.01), [1.06, 0.42, 0.48]],
    ...[-1.05, 1.05].flatMap((lx) => [-0.38, 0.38].map((lz) => [M.boisSombre, F.cylindre(0.08, 0.05, 0.04, 8), [lx, 0.04, lz]])),
  ]);
  // Table basse : plateau, livres, tasse, petite plante
  meuble(L2, -9.25, 18, 0, [
    [M.bois, F.arrondie(0.65, 0.05, 1.15, 0.02), [0, 0.42, 0]],
    [M.bois, F.arrondie(0.58, 0.03, 1.05, 0.01), [0, 0.12, 0]],
    ...[-0.26, 0.26].flatMap((lx) => [-0.5, 0.5].map((lz) => [M.boisSombre, F.cylindre(0.42, 0.04), [lx, 0.21, lz]])),
    [M.livres, F.boite(0.22, 0.04, 0.3), [0.05, 0.465, -0.25], [0, 0.2, 0], null, { c: lin('#2f5a6b') }],
    [M.livres, F.boite(0.2, 0.035, 0.27), [0.06, 0.5, -0.24], [0, -0.1, 0], null, { c: lin('#d9a441') }],
    [M.ceramique, F.cylindre(0.09, 0.075, 0.08, 12), [-0.12, 0.49, 0.25]],
    [M.pot, F.cylindre(0.12, 0.1, 0.13, 12), [0.12, 0.5, 0.3]],
    [M.feuille1, F.sphere(0.16, 8), [0.12, 0.62, 0.3]],
  ]);
  // Fauteuil tourné vers la cheminée, lampadaire
  meuble(L2, -9.6, 15.35, -0.5, [
    [M.fauteuil, F.arrondie(0.85, 0.36, 0.82, 0.08, 8), [0, 0.3, 0]],
    [M.fauteuil, F.arrondie(0.85, 0.62, 0.2, 0.08, 8), [0, 0.66, -0.33]],
    [M.fauteuil, F.arrondie(0.16, 0.5, 0.8, 0.07, 8), [-0.38, 0.45, 0]],
    [M.fauteuil, F.arrondie(0.16, 0.5, 0.8, 0.07, 8), [0.38, 0.45, 0]],
    [M.coussin, F.arrondie(0.4, 0.36, 0.13, 0.06, 8), [0, 0.68, -0.18], [-0.2, 0, 0]],
    ...[-0.34, 0.34].flatMap((lx) => [-0.32, 0.32].map((lz) => [M.boisSombre, F.cylindre(0.12, 0.05, 0.035, 8), [lx, 0.06, lz]])),
  ]);
  L2.add(M.metal, F.cylindre(0.03, 0.34), [-10.75, 0.015, 14.75]);
  L2.add(M.laiton, F.cylindre(1.5, 0.035), [-10.75, 0.77, 14.75]);
  L2.add(M.abatjour, F.cylindre(0.34, 0.46, 0.3, 20), [-10.75, 1.6, 14.75]);
  // Bibliothèque (mur avant)
  const bx = -7.45, bz = z0 + t / 2 + 0.17;
  for (const s of [-1, 1]) L2.add(M.bois, F.boite(0.04, 1.95, 0.32), [bx + s * 0.62, 0.975, bz]);
  for (let i = 0; i < 5; i++) L2.add(M.bois, F.boite(1.28, 0.035, 0.32), [bx, 0.08 + i * 0.45, bz]);
  const teintesLivres = ['#2f5a6b', '#c0603f', '#d9a441', '#6f8f7a', '#e9dcc5', '#7d5a8c', '#3a3a44', '#b5562f'];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 4; i++) {
    let x = bx - 0.56;
    while (x < bx + 0.5) {
      const w = 0.03 + rnd() * 0.035, h = 0.24 + rnd() * 0.12;
      if (rnd() < 0.12) { x += 0.08; continue; }
      L2.add(M.livres, F.boite(w, h, 0.2 + rnd() * 0.05), [x + w / 2, 0.1 + i * 0.45 + h / 2, bz + 0.02], [0, 0, rnd() < 0.08 ? 0.15 : 0], null, { c: lin(teintesLivres[Math.floor(rnd() * teintesLivres.length)]) });
      x += w + 0.004;
    }
  }
  L2.add(M.pot, F.cylindre(0.16, 0.12, 0.15, 12), [bx + 0.3, 1.98, bz]);
  L2.add(M.feuille2, F.sphere(0.24, 8), [bx + 0.3, 2.12, bz]);
  // Plantes
  const plante = (x, z, h) => {
    L2.add(M.pot, F.cylindre(0.42, 0.34, 0.42, 16), [x, 0.21, z]);
    L2.add(M.terre, F.cylindre(0.02, 0.38, 0.38, 12), [x, 0.41, z]);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + x, rr = 0.12 + (i % 3) * 0.08;
      L2.add(i % 2 ? M.feuille1 : M.feuille2, F.ellipsoide(0.34, 0.05, 0.22, 8), [x + Math.cos(a) * rr, 0.55 + h * (0.4 + (i % 4) * 0.18), z + Math.sin(a) * rr], [0.5 * Math.sin(a), a, 0.4]);
    }
  };
  plante(x0 + 0.5, z0 + 0.5, 0.9);
  plante(x1 - 0.5, z0 + 0.5, 1.1);
  // Tableaux mur arrière, horloge
  L2.add(M.boisSombre, F.boite(0.95, 0.72, 0.04), [-9.5, 1.7, z1 - t / 2 - 0.03]);
  L2.add(M.tableau2, F.boite(0.82, 0.6, 0.02), [-9.5, 1.7, z1 - t / 2 - 0.055]);
  L2.add(M.boisSombre, F.boite(0.6, 0.45, 0.04), [-8.3, 1.55, z1 - t / 2 - 0.03]);
  L2.add(M.tableau3, F.boite(0.5, 0.36, 0.02), [-8.3, 1.55, z1 - t / 2 - 0.055]);
  L2.add(M.laiton, F.cylindre(0.04, 0.42, 0.42, 24), [x1 - t / 2 - 0.03, 2.1, 14], [0, 0, Math.PI / 2]);
  L2.add(M.ceramique, F.cylindre(0.045, 0.36, 0.36, 24), [x1 - t / 2 - 0.04, 2.1, 14], [0, 0, Math.PI / 2]);
  // Rideaux des fenêtres avant
  for (const [a, b] of [[-10.1, -8.5], [-3.7, -2.1]]) for (const xx of [a - 0.12, b + 0.12]) L2.add(M.rideau, F.arrondie(0.34, 2.15, 0.06, 0.03), [xx, 1.3, z0 + t / 2 + 0.08]);

  // Cuisine (mur du fond) : meubles bas, plan, évier, plaque, frigo, crédence, pots
  const kz = z1 - t / 2 - 0.3, ka = -5.6, kb = -1.35, kc = (ka + kb) / 2;
  L2.add(M.meuble, F.arrondie(kb - ka, 0.84, 0.6, 0.01), [kc, 0.44, kz]);
  L2.add(M.boisSombre, F.boite(kb - ka - 0.04, 0.08, 0.5), [kc, 0.04, kz + 0.02]);
  L2.add(M.plan, F.arrondie(kb - ka + 0.04, 0.04, 0.64, 0.01), [kc, 0.88, kz + 0.01]);
  for (let x = ka + 0.6; x < kb - 0.1; x += 0.6) L2.add(M.noir, F.boite(0.006, 0.7, 0.01), [x, 0.46, kz - 0.302]);
  for (let x = ka + 0.3; x < kb; x += 0.6) L2.add(M.laiton, F.boite(0.16, 0.02, 0.03), [x, 0.78, kz - 0.32]);
  L2.add(M.inox, F.boite(0.62, 0.02, 0.42), [-3.5, 0.9, kz]);
  L2.add(M.laiton, F.cylindre(0.3, 0.03), [-3.5, 1.05, kz + 0.22]);
  L2.add(M.laiton, F.capsule(0.22, 0.015), [-3.5, 1.2, kz + 0.13], [Math.PI / 2, 0, 0]);
  L2.add(M.noir, F.boite(0.6, 0.012, 0.5), [-1.95, 0.905, kz]);
  L2.add(M.meuble, F.arrondie(0.64, 1.92, 0.66, 0.03), [-1.02, 0.96, kz + 0.02]);
  L2.add(M.laiton, F.boite(0.02, 0.5, 0.03), [-0.78, 1.2, kz - 0.33]);
  L2.add(M.noir, F.boite(0.6, 0.006, 0.01), [-1.02, 1.25, kz - 0.315]);
  L2.add(M.ceramique, F.boite(0.6, 0.62, 0.015), [-5.3, 1.22, z1 - t / 2 - 0.01]);
  L2.add(M.ceramique, F.boite(0.6, 0.62, 0.015), [-1.7, 1.22, z1 - t / 2 - 0.01]);
  L2.add(M.bois, F.arrondie(0.42, 0.025, 0.28, 0.01), [-4.5, 0.915, kz + 0.02]);
  L2.add(M.coussin2, F.sphere(0.08, 8), [-4.45, 0.97, kz]);
  L2.add(M.feuille3, F.sphere(0.07, 8), [-4.58, 0.96, kz + 0.06]);
  L2.add(M.inox, F.cylindre(0.2, 0.15, 0.12, 14), [-2.4, 1.0, kz + 0.05]);
  for (const xx of [-4.6, -3.9, -2.6]) { L2.add(M.pot, F.cylindre(0.1, 0.09, 0.1, 10), [xx, 1.15, z1 - 0.05]); L2.add(M.feuille1, F.sphere(0.13, 8), [xx, 1.24, z1 - 0.05]); }
  // Suspensions au-dessus du plan
  for (const xx of [-4.4, -2.6]) {
    L2.add(M.metal, F.cylindre(1.0, 0.012), [xx, 2.5, kz - 0.05]);
    L2.add(M.abatjour, F.cylindre(0.2, 0.22, 0.06, 16), [xx, 1.95, kz - 0.05]);
  }

  // Coin repas : table, chaises, vase, suspension
  const tx = -3.3, tz = 15.6;
  meuble(L2, tx, tz, 0, [
    [M.bois, F.arrondie(1.75, 0.05, 0.95, 0.02), [0, 0.76, 0]],
    ...[-0.75, 0.75].flatMap((lx) => [-0.38, 0.38].map((lz) => [M.bois, F.boite(0.06, 0.74, 0.06), [lx, 0.37, lz]])),
    [M.ceramique, F.cylindre(0.22, 0.1, 0.14, 14), [0, 0.89, 0]],
    [M.feuille1, F.sphere(0.12, 8), [0, 1.03, 0]],
    [M.ceramique, F.cylindre(0.02, 0.24, 0.24, 18), [-0.45, 0.79, 0.2]],
    [M.ceramique, F.cylindre(0.02, 0.24, 0.24, 18), [0.45, 0.79, -0.2]],
  ]);
  for (const [lx, lz, yaw] of [[-0.42, -0.72, 0], [0.42, -0.72, 0], [-0.42, 0.72, Math.PI], [0.42, 0.72, Math.PI]]) {
    meuble(L2, tx + lx, tz + lz, yaw, [
      [M.bois, F.arrondie(0.44, 0.04, 0.42, 0.015), [0, 0.46, 0]],
      [M.bois, F.arrondie(0.44, 0.42, 0.035, 0.015), [0, 0.7, -0.2], [-0.08, 0, 0]],
      ...[-0.18, 0.18].flatMap((a) => [-0.17, 0.17].map((b) => [M.boisSombre, F.cylindre(0.45, 0.03), [a, 0.225, b]])),
    ]);
  }
  L2.add(M.metal, F.cylindre(1.1, 0.012), [tx, 2.45, tz]);
  L2.add(M.abatjour, F.cylindre(0.3, 0.55, 0.12, 24), [tx, 1.8, tz]);
  L2.add(M.ampoule, F.sphere(0.1, 10), [tx, 1.66, tz]);
  // Entrée : porte-manteau, manteau, banc
  L2.add(M.laiton, F.cylindre(1.75, 0.035), [-4.7, 0.875, z0 + 0.45]);
  L2.add(M.metal, F.cylindre(0.03, 0.34), [-4.7, 0.015, z0 + 0.45]);
  L2.add(M.fauteuil, F.ellipsoide(0.3, 0.75, 0.2, 10), [-4.62, 1.25, z0 + 0.5]);
  L2.add(M.porte, F.ellipsoide(0.26, 0.6, 0.18, 10), [-4.8, 1.3, z0 + 0.4]);
  L2.add(M.tapis, F.arrondie(1.0, 0.012, 0.55, 0.005), [-6, 0.045, z0 + 0.55]);

  const inter = L2.construire({ ombres: null });

  // Lumières chaudes : cheminée (vacillante), lampadaire, suspension. Moins nombreuses sur mobile.
  const pl = (nom, x, y, z, c, r) => {
    const l = new PointLight(nom, new Vector3(x, y, z), scene);
    l.diffuse = lin(c);
    l.specular = lin(c).scale(0.4);
    l.range = r;
    return l;
  };
  const lFeu = pl('lFeu', fx + 0.9, 0.55, 18, '#ff8a3c', 6.5);
  amb.ajouterLumiere(lFeu, 3.2, { jour: 0.55, feu: true });
  if (q.lumieres >= 2) amb.ajouterLumiere(pl('lSalon', -10.75, 1.5, 14.75, '#ffc27a', 8), 4, { jour: 0.15 });
  if (q.lumieres >= 3) amb.ajouterLumiere(pl('lRepas', tx, 1.6, tz, '#ffcf8f', 8.5), 4.6, { jour: 0.1 });

  // Collisions : murs (porte ouverte), meubles
  const e = 0.12;
  col.boites.push(
    { x0: x0 - e, z0: z0 - e, x1: p0, z1: z0 + e }, { x0: p1, z0: z0 - e, x1: x1 + e, z1: z0 + e },
    { x0: x0 - e, z0: z1 - e, x1: x1 + e, z1: z1 + e },
    { x0: x0 - e, z0: z0, x1: x0 + e, z1: z1 }, { x0: x1 - e, z0: z0, x1: x1 + e, z1: z1 },
    { x0: x0, z0: 17.05, x1: x0 + 0.65, z1: 18.95 }, // cheminée
    { x0: -8.25, z0: 16.8, x1: -7.2, z1: 19.2 }, // canapé
    { x0: -9.6, z0: 17.4, x1: -8.9, z1: 18.6 }, // table basse
    { x0: -10.1, z0: 14.9, x1: -9.1, z1: 15.85 }, // fauteuil
    { x0: -8.15, z0: z0, x1: -6.8, z1: z0 + 0.5 }, // bibliothèque
    { x0: -5.65, z0: z1 - 0.75, x1: x1, z1: z1 }, // cuisine et frigo
    { x0: tx - 1.0, z0: tz - 1.0, x1: tx + 1.0, z1: tz + 1.0 }, // table et chaises
  );
  col.cercles.push({ x: x0 + 0.5, z: z0 + 0.5, r: 0.3 }, { x: x1 - 0.5, z: z0 + 0.5, r: 0.3 }, { x: -10.75, z: 14.75, r: 0.22 }, { x: -4.7, z: z0 + 0.45, r: 0.2 });

  const etat = { ouvert: 0, dedans: 0 };
  const murs = { avant: G.avant.meshes, arriere: G.arriere.meshes, gauche: G.gauche.meshes, droite: G.droite.meshes };
  const vis = { avant: 1, arriere: 1, gauche: 1, droite: 1, toit: 1 };
  const flammes = scene.getMaterialByName('feu');
  return {
    dedans: (x, z) => x > x0 + 0.1 && x < x1 - 0.1 && z > z0 + 0.1 && z < z1 - 0.1,
    interieur: inter,
    porteMonde: new Vector3((p0 + p1) / 2, 0, z0),
    // Porte qui s'ouvre à l'approche ; coupe « maison de poupée » quand le joueur est dedans
    update(dt, joueur, cam, t) {
      const proche = Math.hypot(joueur.x - (p0 + p1) / 2, joueur.z - z0) < 2.4;
      etat.ouvert += ((proche ? 1 : 0) - etat.ouvert) * Math.min(1, dt * 4);
      pivot.rotation.y = -etat.ouvert * 1.75;
      const dans = this.dedans(joueur.x, joueur.z) || (proche && joueur.z > z0 - 0.3);
      etat.dedans += ((dans ? 1 : 0) - etat.dedans) * Math.min(1, dt * 5);
      const cible = {
        toit: 1 - etat.dedans,
        avant: cam.z < z0 ? 1 - etat.dedans * 0.88 : 1,
        arriere: cam.z > z1 ? 1 - etat.dedans * 0.88 : 1,
        gauche: cam.x < x0 ? 1 - etat.dedans * 0.88 : 1,
        droite: cam.x > x1 ? 1 - etat.dedans * 0.88 : 1,
      };
      for (const k of Object.keys(vis)) {
        vis[k] += (cible[k] - vis[k]) * Math.min(1, dt * 6);
        const v = vis[k] > 0.985 ? 1 : vis[k];
        const ms = k === 'toit' ? G.toit.meshes : murs[k];
        for (const m of ms) {
          m.visibility = v;
          m.setEnabled(v > 0.02);
        }
      }
      for (const m of inter) m.setEnabled(etat.dedans > 0.01 || Math.hypot(joueur.x - cx, joueur.z - cz) < 20);
      if (flammes) flammes.emissiveIntensity = 2.2 + Math.sin(t * 13) * 0.35 + Math.sin(t * 31) * 0.2;
    },
    etat,
  };
}
