// Le quartier : une rue calme, trois maisons voisines, un parc avec fontaine, bancs, kiosque et guirlandes.
// Décor fixe fusionné par matériau, végétation instanciée, collisions simples (boîtes et cercles) et
// graphe de promenade pour les PNJ.
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { ParticleSystem } from '@babylonjs/core/Particles/particleSystem';
import { Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { F, Lot, instancier, fusionner, transformer, matrice } from './geo.js';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Constants } from '@babylonjs/core/Engines/constants';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { lin } from './materiaux.js';
import { mur, meuble, MAISON } from './maison.js';

export const PARC = { cx: 0, cz: -20, anneau: 9 };

function alea(seed) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

// Arbre « nuage » : grappe de sphères bosselées, une forme par variante
function houppier(r, seed, n = 7) {
  const rnd = alea(seed);
  const parts = [];
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = i === 0 ? 0 : r * (0.35 + rnd() * 0.35);
    const rr = r * (i === 0 ? 0.85 : 0.5 + rnd() * 0.3);
    const vd = F.sphere(rr * 2, 10);
    const p = vd.positions;
    for (let j = 0; j < p.length; j += 3) {
      const k = 1 + Math.sin(p[j] * 9 + seed) * 0.05 + Math.cos(p[j + 2] * 8 + i) * 0.05;
      p[j] *= k; p[j + 1] *= k * 0.92; p[j + 2] *= k;
    }
    parts.push(transformer(vd, matrice([Math.cos(a) * d, (i === 0 ? 0 : (rnd() - 0.3) * r * 0.6), Math.sin(a) * d])));
  }
  return fusionner(parts);
}

const LANTERNES_RUE = [[-17, 6.15, 3.8], [3.5, 6.15, 3.8], [21, 6.15, 3.8], [-12, -6.15, 3.8], [12, -6.15, 3.8], [-30, -6.15, 3.8], [30, -6.15, 3.8]];

export function creerMonde(scene, M, amb, q, col) {
  let monde_halos = null;
  const S = new Lot(scene, 'decor');
  const SOL = new Lot(scene, 'sol');
  const rnd = alea(42);

  // ---------- Sols ----------
  SOL.add(M.herbe, F.boite(420, 0.02, 420), [0, -0.012, 0], null, null, { uv: 0.22 });
  SOL.add(M.asphalte, F.boite(130, 0.02, 7), [0, 0.004, 0], null, null, { uv: 0.18 });
  for (const s of [-1, 1]) {
    SOL.add(M.trottoir, F.boite(130, 0.05, 3), [0, 0.02, s * 5], null, null, { uv: 0.5 });
    S.add(M.bordure, F.boite(60.4, 0.13, 0.22), [-31.8, 0.06, s * 3.55], null, null, { uv: 1 });
    S.add(M.bordure, F.boite(60.4, 0.13, 0.22), [31.8, 0.06, s * 3.55], null, null, { uv: 1 });
    S.add(M.bordure, F.boite(3.2, 0.06, 0.22), [0, 0.03, s * 3.55]);
  }
  for (let x = -63; x < 63; x += 3.2) if (Math.abs(x) > 2.4) SOL.add(M.peinture, F.boite(1.6, 0.012, 0.13), [x, 0.016, 0]);
  for (let z = -3; z <= 3; z += 1) SOL.add(M.peinture, F.boite(3, 0.012, 0.45), [0, 0.016, z]);

  // ---------- Jardins (côté maisons) ----------
  SOL.add(M.herbe, F.boite(130, 0.02, 6), [0, 0.008, 9.5], null, null, { uv: 0.22 });
  // Allée en pas japonais vers la porte
  for (let z = 6.9; z < 11.6; z += 0.62) S.add(M.pierre, F.arrondie(1.0 + rnd() * 0.15, 0.06, 0.48, 0.02), [-6 + (rnd() - 0.5) * 0.12, 0.03, z], [0, (rnd() - 0.5) * 0.15, 0]);
  // Palissade blanche
  const palissade = (xa, xb) => {
    for (let x = xa; x <= xb; x += 0.16) S.add(M.boisBlanc, F.boite(0.07, 0.72, 0.035), [x, 0.36, 6.65]);
    for (const y of [0.22, 0.56]) S.add(M.boisBlanc, F.boite(xb - xa, 0.06, 0.03), [(xa + xb) / 2, y, 6.69]);
  };
  palissade(-11.7, -6.75);
  palissade(-5.25, -0.3);
  col.boites.push({ x0: -11.8, z0: 6.5, x1: -6.7, z1: 6.85 }, { x0: -5.3, z0: 6.5, x1: -0.25, z1: 6.85 });
  // Boîte aux lettres
  S.add(M.bois, F.boite(0.08, 1.0, 0.08), [-7.1, 0.5, 6.35]);
  S.add(M.porte, F.arrondie(0.32, 0.26, 0.42, 0.05), [-7.1, 1.1, 6.35]);
  S.add(M.laiton, F.boite(0.02, 0.18, 0.03), [-6.93, 1.18, 6.25]);
  // Massifs devant la maison
  SOL.add(M.terre, F.arrondie(4.0, 0.08, 0.9, 0.03), [-9.0, 0.03, 11.2]);
  SOL.add(M.terre, F.arrondie(4.0, 0.08, 0.9, 0.03), [-3.0, 0.03, 11.2]);
  // Haies basses chez les voisins
  for (const [xa, xb] of [[-28, -12.4], [0.6, 17], [19, 34]]) S.add(M.haie, F.arrondie(xb - xa, 0.75, 0.7, 0.25, 8), [(xa + xb) / 2, 0.37, 6.85]);
  col.boites.push({ x0: -28.2, z0: 6.4, x1: -12.2, z1: 7.3 }, { x0: 0.4, z0: 6.4, x1: 17.2, z1: 7.3 }, { x0: 18.8, z0: 6.4, x1: 34.2, z1: 7.3 });

  // ---------- Maisons voisines ----------
  const jardinieres = [];
  const voisin = ({ x0, x1, z0, z1, H, ext, toit, fen, porteX, volets, plat }) => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const t = 0.2;
    mur(S, M, { axe: 'x', fixe: z0, de: x0, a: x1, H, t, ext, int: 1, ouv: fen.map((f) => ({ ...f, verre: 'verreVoisin', volets })) });
    for (const f of fen) if (!f.porte && f.bas > 0.3) jardinieres.push({ x: (f.a + f.b) / 2, w: f.b - f.a, y: f.bas, z: z0 - t / 2 });
    S.add(ext, F.boite(t, H, z1 - z0), [x0, H / 2, cz], null, null, { uv: 0.5 });
    S.add(ext, F.boite(t, H, z1 - z0), [x1, H / 2, cz], null, null, { uv: 0.5 });
    S.add(ext, F.boite(x1 - x0, H, t), [cx, H / 2, z1], null, null, { uv: 0.5 });
    S.add(M.noir, F.boite(x1 - x0 - 0.4, 0.05, z1 - z0 - 0.4), [cx, H - 0.3, cz]);
    S.add(M.pierre, F.boite(x1 - x0 + 0.06, 0.3, 0.05), [cx, 0.15, z0 - t / 2 - 0.02]);
    // porte
    S.add(M.boisBlanc, F.boite(1.3, 2.4, t + 0.05), [porteX, 1.2, z0]);
    S.add(M.porte, F.arrondie(1.05, 2.2, 0.08, 0.02), [porteX, 1.1, z0 - 0.08]);
    S.add(M.laiton, F.sphere(0.07, 8), [porteX + 0.38, 1.05, z0 - 0.14]);
    S.add(M.ampoule, F.ellipsoide(0.12, 0.2, 0.12, 8), [porteX + 0.85, 2.05, z0 - t / 2 - 0.12]);
    if (plat) {
      S.add(M.peinture, F.boite(x1 - x0 + 0.3, 0.45, 0.25), [cx, H + 0.22, z0]);
      S.add(M.peinture, F.boite(x1 - x0 + 0.3, 0.45, 0.25), [cx, H + 0.22, z1]);
      S.add(M.peinture, F.boite(0.25, 0.45, z1 - z0), [x0, H + 0.22, cz]);
      S.add(M.peinture, F.boite(0.25, 0.45, z1 - z0), [x1, H + 0.22, cz]);
      S.add(M.ardoise, F.boite(x1 - x0, 0.1, z1 - z0), [cx, H + 0.02, cz]);
      for (const xx of [x0 + 0.8, cx, x1 - 0.8]) { S.add(M.pot, F.cylindre(0.5, 0.5, 0.42, 12), [xx, H + 0.3, z0 + 0.6]); S.add(M.feuille2, F.sphere(0.7, 8), [xx, H + 0.75, z0 + 0.6]); }
      // pergola
      for (const xx of [x0 + 1.2, x0 + 3.2]) S.add(M.bois, F.boite(0.12, 2.2, 0.12), [xx, H + 1.1, z1 - 1.0]);
      S.add(M.bois, F.boite(2.4, 0.1, 2.2), [x0 + 2.2, H + 2.2, z1 - 1.6]);
    } else {
      const fl = 2.4, ang = Math.atan(fl / ((z1 - z0) / 2)), deb = 0.5, demi = (z1 - z0) / 2 + deb, L = demi / Math.cos(ang);
      for (const s of [-1, 1]) {
        S.add(toit, F.boite(x1 - x0 + 0.8, 0.13, L + 0.05), [cx, H + fl / 2 - (deb / 2) * Math.tan(ang) + 0.06, cz + s * demi / 2], [s * ang, 0, 0], null, { uv: 0.55 });
        S.add(M.boisBlanc, F.boite(x1 - x0 + 0.85, 0.16, 0.05), [cx, H - deb * Math.tan(ang) - 0.04, cz + s * ((z1 - z0) / 2 + deb)]);
      }
      S.add(toit, F.cylindre(x1 - x0 + 0.85, 0.22, 0.22, 10), [cx, H + fl + 0.05, cz], [0, 0, Math.PI / 2]);
      for (const xx of [x0 + t / 2, x1 - t / 2]) S.add(ext, F.prisme(z1 - z0 + t, fl, t), [xx, H, cz], [0, Math.PI / 2, 0], null, { uv: 0.5 });
      S.add(M.brique, F.boite(0.7, 2.2, 0.7), [x1 - 1.4, H + 1.6, cz + 1.5], null, null, { uv: 1 });
    }
    col.boites.push({ x0: x0 - 0.15, z0: z0 - 0.15, x1: x1 + 0.15, z1: z1 + 0.15 });
    return { x0, x1, z0, z1, H: plat ? H + 0.5 : H + 2.4 };
  };
  const batiments = [
    voisin({ x0: -27, x1: -16.5, z0: 12, z1: 20.5, H: 5.6, ext: M.enduitCreme, toit: M.ardoise, volets: true, porteX: -21.75,
      fen: [{ a: -25.6, b: -24.2, bas: 0.9, haut: 2.3 }, { a: -19.4, b: -18, bas: 0.9, haut: 2.3 }, { a: -22.4, b: -21.1, bas: 0, haut: 0.01, porte: true },
        { a: -25.6, b: -24.3, bas: 3.4, haut: 4.8 }, { a: -22.4, b: -21.1, bas: 3.4, haut: 4.8 }, { a: -19.3, b: -18, bas: 3.4, haut: 4.8 }] }),
    voisin({ x0: 4.5, x1: 15.5, z0: 11, z1: 19.5, H: 3.5, ext: M.enduitRose, plat: true, porteX: 13.4,
      fen: [{ a: 6.0, b: 10.6, bas: 0.45, haut: 2.5 }] }),
    voisin({ x0: 21, x1: 31, z0: 12.5, z1: 20.5, H: 3.2, ext: M.enduitCreme, toit: M.tuile, porteX: 24,
      fen: [{ a: 26, b: 27.6, bas: 0.9, haut: 2.3 }, { a: 28.6, b: 30.1, bas: 0.9, haut: 2.3 }] }),
  ];
  batiments.push({ x0: MAISON.x0, x1: MAISON.x1, z0: MAISON.z0, z1: MAISON.z1, H: 5.3, joueur: true });
  jardinieres.push({ x: -9.3, w: 1.6, y: 0.85, z: MAISON.z0 - 0.1 }, { x: -2.9, w: 1.6, y: 0.85, z: MAISON.z0 - 0.1 });

  // Silhouettes lointaines et collines (brouillard = profondeur)
  for (let i = 0; i < 14; i++) {
    const x = -70 + i * 11 + rnd() * 4, z = 42 + rnd() * 18, h = 6 + rnd() * 9, w = 7 + rnd() * 5;
    S.add([M.enduitCreme, M.enduitPeche, M.enduitRose][i % 3], F.boite(w, h, 7), [x, h / 2, z], null, null, { uv: 0.3 });
    S.add(i % 2 ? M.tuile : M.ardoise, F.prisme(w + 0.6, 2.2, 7.6), [x, h, z], [0, 0, 0]);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3, R = 190 + rnd() * 50;
    SOL.add(M.colline, F.ellipsoide(150 + rnd() * 60, 30 + rnd() * 24, 90, 18), [Math.cos(a) * R, -8, Math.sin(a) * R]);
  }

  // ---------- Voiture garée ----------
  {
    const vx = 9.5, vz = 2.0;
    S.add(M.carrosserie, F.arrondie(3.9, 0.62, 1.72, 0.22, 10), [vx, 0.6, vz]);
    S.add(M.verreVoisin, F.arrondie(2.1, 0.58, 1.5, 0.2, 10), [vx + 0.15, 1.12, vz]);
    S.add(M.carrosserie, F.arrondie(1.9, 0.07, 1.42, 0.03), [vx + 0.15, 1.43, vz]);
    S.add(M.chrome, F.arrondie(0.12, 0.16, 1.62, 0.05), [vx - 1.97, 0.45, vz]);
    S.add(M.chrome, F.arrondie(0.12, 0.16, 1.62, 0.05), [vx + 1.97, 0.45, vz]);
    for (const s of [-1, 1]) {
      S.add(M.ampoule, F.ellipsoide(0.06, 0.13, 0.26, 8), [vx - 1.95, 0.68, vz + s * 0.6]);
      S.add(M.braise, F.ellipsoide(0.06, 0.1, 0.24, 8), [vx + 1.95, 0.68, vz + s * 0.62]);
      for (const xx of [-1.25, 1.25]) {
        S.add(M.pneu, F.cylindre(0.24, 0.68, 0.68, 20), [vx + xx, 0.34, vz + s * 0.78], [Math.PI / 2, 0, 0]);
        S.add(M.chrome, F.cylindre(0.25, 0.36, 0.36, 14), [vx + xx, 0.34, vz + s * 0.79], [Math.PI / 2, 0, 0]);
      }
    }
    col.boites.push({ x0: vx - 2.1, z0: vz - 0.95, x1: vx + 2.1, z1: vz + 0.95 });
  }

  // ---------- Parc ----------
  const { cx, cz } = PARC;
  SOL.add(M.gravier, F.tore(18, 2.1, 72), [cx, 0.014, cz], null, [1, 0.012, 1], { uv: 0.45 });
  SOL.add(M.gravier, F.boite(2.2, 0.024, 4.6), [0, 0.014, -8.85], null, null, { uv: 0.45 });
  SOL.add(M.gravier, F.cylindre(0.024, 7.4, 7.4, 40), [15, 0.014, -12], null, null, { uv: 0.45 });
  {
    const ax = cx + Math.cos(0.62) * 9.3, az = cz + Math.sin(0.62) * 9.3, bx = 12.4, bz = -13.1;
    const L = Math.hypot(bx - ax, bz - az);
    SOL.add(M.gravier, F.boite(2.0, 0.024, L), [(ax + bx) / 2, 0.014, (az + bz) / 2], [0, Math.atan2(bx - ax, bz - az), 0], null, { uv: 0.45 });
  }
  // Haie d'enceinte (ouverte à l'entrée)
  S.add(M.haie, F.arrondie(29.6, 1.0, 0.9, 0.35, 8), [-16.6, 0.5, -7.2]);
  S.add(M.haie, F.arrondie(29.6, 1.0, 0.9, 0.35, 8), [16.6, 0.5, -7.2]);
  S.add(M.haie, F.arrondie(64, 1.1, 0.9, 0.35, 8), [0, 0.55, -34]);
  S.add(M.haie, F.arrondie(0.9, 1.1, 26, 0.35, 8), [-31.5, 0.55, -20.5]);
  S.add(M.haie, F.arrondie(0.9, 1.1, 26, 0.35, 8), [31.5, 0.55, -20.5]);
  col.boites.push({ x0: -31.6, z0: -7.75, x1: -1.6, z1: -6.6 }, { x0: 1.6, z0: -7.75, x1: 31.6, z1: -6.6 }, { x0: -33, z0: -35, x1: 33, z1: -33.4 }, { x0: -32.2, z0: -34, x1: -30.9, z1: -7 }, { x0: 30.9, z0: -34, x1: 32.2, z1: -7 });
  // Piliers d'entrée
  for (const s of [-1, 1]) {
    S.add(M.pierre, F.boite(0.5, 1.3, 0.5), [s * 1.55, 0.65, -7.2], null, null, { uv: 1.2 });
    S.add(M.pierre, F.boite(0.62, 0.1, 0.62), [s * 1.55, 1.35, -7.2]);
    S.add(M.ampoule, F.sphere(0.26, 12), [s * 1.55, 1.55, -7.2]);
  }
  col.cercles.push({ x: -1.55, z: -7.2, r: 0.35 }, { x: 1.55, z: -7.2, r: 0.35 });

  // Fontaine
  S.add(M.pierre, F.tore(6.2, 0.55, 48), [cx, 0.28, cz], null, [1, 1.3, 1], { uv: 1.2 });
  S.add(M.pierre, F.cylindre(0.12, 6.0, 6.0, 48), [cx, 0.06, cz], null, null, { uv: 1.2 });
  S.add(M.eau, F.cylindre(0.04, 5.7, 5.7, 48), [cx, 0.42, cz]);
  S.add(M.pierre, F.cylindre(1.3, 0.5, 0.36, 20), [cx, 0.85, cz], null, null, { uv: 1.2 });
  S.add(M.pierre, F.cylindre(0.32, 1.7, 0.5, 28), [cx, 1.6, cz], null, null, { uv: 1.2 });
  S.add(M.eau, F.cylindre(0.03, 1.55, 1.55, 28), [cx, 1.76, cz]);
  S.add(M.pierre, F.sphere(0.32, 14), [cx, 1.92, cz]);
  col.cercles.push({ x: cx, z: cz, r: 3.45 });

  // Bancs autour de l'anneau (dossier vers l'extérieur)
  const spots = { bancs: [], groupes: [], maison: [] };
  const banc = (a) => {
    const R = 11.1, x = cx + Math.cos(a) * R, z = cz + Math.sin(a) * R;
    const yaw = Math.atan2(cx - x, cz - z);
    meuble(S, x, z, yaw, [
      ...[0, 1, 2].map((i) => [M.bois, F.arrondie(1.8, 0.04, 0.12, 0.012), [0, 0.45, -0.17 + i * 0.15]]),
      ...[0, 1].map((i) => [M.bois, F.arrondie(1.8, 0.11, 0.035, 0.012), [0, 0.62 + i * 0.16, -0.27], [-0.18, 0, 0]]),
      ...[-0.75, 0.75].flatMap((lx) => [[M.fer, F.boite(0.06, 0.45, 0.5), [lx, 0.225, -0.05]], [M.fer, F.boite(0.05, 0.5, 0.05), [lx, 0.68, -0.29], [-0.18, 0, 0]], [M.fer, F.boite(0.06, 0.05, 0.42), [lx, 0.6, -0.02]]]),
    ]);
    col.cercles.push({ x: x - Math.sin(yaw) * 0.05, z: z - Math.cos(yaw) * 0.05, r: 0.75 });
    spots.bancs.push({ x: x + Math.sin(yaw) * 0.05, z: z + Math.cos(yaw) * 0.05, yaw, y: 0.0, approche: { x: cx + Math.cos(a) * 9.4, z: cz + Math.sin(a) * 9.4 }, libre: true });
  };
  for (const d of [35, 145, 215, 325]) banc((d * Math.PI) / 180);

  // Réverbères (lanternes) : anneau du parc et trottoirs
  const halos = [];
  const lanterne = (x, z, h = 3.2) => {
    halos.push({ p: [x, 0.03, z], s: [h * 1.9, 1, h * 1.9] });
    S.add(M.fer, F.cylindre(0.12, 0.42, 0.5, 12), [x, 0.06, z]);
    S.add(M.fer, F.cylindre(h, 0.11, 0.09, 10), [x, h / 2, z]);
    S.add(M.fer, F.cylindre(0.12, 0.22, 0.4, 4), [x, h + 0.04, z], [0, Math.PI / 4, 0]);
    S.add(M.ampoule, F.cylindre(0.42, 0.3, 0.36, 4), [x, h + 0.32, z], [0, Math.PI / 4, 0]);
    S.add(M.fer, F.cylindre(0.2, 0.08, 0.52, 4), [x, h + 0.62, z], [0, Math.PI / 4, 0]);
    S.add(M.fer, F.sphere(0.08, 6), [x, h + 0.76, z]);
    col.cercles.push({ x, z, r: 0.25 });
  };
  for (const d of [0, 60, 120, 180, 250, 290]) lanterne(cx + Math.cos((d * Math.PI) / 180) * 10.5, cz + Math.sin((d * Math.PI) / 180) * 10.5);
  for (const [x, z, h] of LANTERNES_RUE) lanterne(x, z, h);

  // Halos de lumière au sol (faux éclairage, quasi gratuit) sous chaque lanterne
  {
    const tx = new DynamicTexture('halo', { width: 128, height: 128 }, scene, true);
    const g = tx.getContext();
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,200,140,1)');
    grd.addColorStop(0.35, 'rgba(255,170,100,0.55)');
    grd.addColorStop(1, 'rgba(255,150,80,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    tx.hasAlpha = true;
    tx.update();
    const hm = new StandardMaterial('haloMat', scene);
    hm.diffuseTexture = tx;
    hm.opacityTexture = tx;
    hm.emissiveColor = new Color3(1, 0.78, 0.55);
    hm.disableLighting = true;
    hm.alphaMode = Constants.ALPHA_ADD;
    hm.alpha = 0;
    hm.disableDepthWrite = true;
    hm.fogEnabled = false;
    hm.backFaceCulling = false;
    scene.__halo = hm;
    const plan = new VertexData();
    plan.positions = [-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5];
    plan.normals = [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0];
    plan.uvs = [0, 0, 1, 0, 1, 1, 0, 1];
    plan.indices = [0, 1, 2, 0, 2, 3];
    monde_halos = { plan, hm };
  }
  // Kiosque à café, tables de bistrot, guirlande
  {
    const kx = 16, kz = -10.4;
    S.add(M.porte, F.arrondie(2.8, 1.15, 1.3, 0.06), [kx, 0.62, kz]);
    S.add(M.bois, F.arrondie(3.0, 0.07, 1.5, 0.02), [kx, 1.22, kz]);
    S.add(M.boisBlanc, F.arrondie(2.6, 0.9, 0.06, 0.02), [kx, 0.6, kz - 0.66]);
    for (const s of [-1, 1]) S.add(M.fer, F.cylindre(2.4, 0.07), [kx + s * 1.35, 1.25 + 1.2, kz - 0.6]);
    S.add(M.auvent, F.boite(3.2, 0.04, 1.6), [kx, 2.55, kz - 1.05], [-0.32, 0, 0]);
    for (let i = 0; i < 8; i++) S.add(M.auvent, F.cylindre(0.03, 0.4, 0.4, 3), [kx - 1.4 + i * 0.4, 2.26, kz - 1.83], [Math.PI / 2, 0, 0], [1, 1, 1]);
    S.add(M.ceramique, F.cylindre(0.18, 0.12, 0.1, 10), [kx - 0.8, 1.35, kz]);
    S.add(M.inox, F.arrondie(0.5, 0.45, 0.4, 0.05), [kx + 0.6, 1.48, kz + 0.1]);
    S.add(M.feuille3, F.sphere(0.3, 8), [kx - 1.2, 1.4, kz + 0.2]);
    col.boites.push({ x0: kx - 1.6, z0: kz - 0.85, x1: kx + 1.6, z1: kz + 0.85 });
    for (const [tx, tz] of [[13.3, -13.2], [17.4, -13.6]]) {
      S.add(M.fer, F.cylindre(0.72, 0.06), [tx, 0.36, tz]);
      S.add(M.fer, F.cylindre(0.03, 0.4, 0.4, 14), [tx, 0.015, tz]);
      S.add(M.pierre, F.cylindre(0.035, 0.72, 0.72, 24), [tx, 0.74, tz]);
      S.add(M.ceramique, F.cylindre(0.08, 0.07, 0.06, 10), [tx + 0.12, 0.8, tz + 0.08]);
      for (const a of [0.3, 0.3 + Math.PI]) {
        const chx = tx + Math.cos(a) * 0.62, chz = tz + Math.sin(a) * 0.62, yaw = Math.atan2(tx - chx, tz - chz);
        meuble(S, chx, chz, yaw, [
          [M.fer, F.cylindre(0.03, 0.4, 0.4, 14), [0, 0.45, 0]],
          [M.fer, F.tore(0.38, 0.025, 14), [0, 0.68, -0.18], [1.3, 0, 0]],
          ...[-0.14, 0.14].map((lx) => [M.fer, F.cylindre(0.45, 0.025), [lx, 0.225, 0]]),
        ]);
        col.cercles.push({ x: chx, z: chz, r: 0.28 });
      }
      col.cercles.push({ x: tx, z: tz, r: 0.42 });
    }
  }
  // Guirlandes lumineuses (ampoules instanciées le long de chaînettes)
  const ampoules = [];
  const chainette = (a, b, creux, n) => {
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      ampoules.push({ p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * creux, a[2] + (b[2] - a[2]) * u], s: [1, 1, 1] });
    }
  };
  chainette([14.65, 3.6, -11.0], [cx + Math.cos(0.15) * 10.5, 3.5, cz + Math.sin(0.15) * 10.5], 0.8, 18);
  chainette([17.35, 3.6, -11.0], [21.5, 3.0, -15.5], 0.6, 12);
  chainette([-1.55, 1.7, -7.2], [cx + Math.cos(Math.PI / 3 * 2) * 10.5, 3.5, cz + Math.sin(Math.PI / 3 * 2) * 10.5], 0.5, 12);
  chainette([1.55, 1.7, -7.2], [cx + Math.cos(Math.PI / 3) * 10.5, 3.5, cz + Math.sin(Math.PI / 3) * 10.5], 0.5, 12);
  S.add(M.fer, F.cylindre(3.0, 0.08), [21.5, 1.5, -15.5]);
  instancier(scene, 'guirlande', F.sphere(0.09, 6), M.ampoule, ampoules, {});
  // Plaid de pique-nique
  S.add(M.plaid, F.arrondie(2.0, 0.02, 1.6, 0.01), [-12.5, 0.02, -25.5], [0, 0.4, 0]);
  S.add(M.osier, F.arrondie(0.45, 0.3, 0.32, 0.06), [-11.9, 0.17, -25.9], [0, 0.4, 0]);
  S.add(M.osier, F.tore(0.36, 0.025, 14), [-11.9, 0.32, -25.9], [0, 0.4, Math.PI / 2]);
  S.add(M.coussin2, F.sphere(0.09, 8), [-12.9, 0.07, -25.2]);
  S.add(M.coussin, F.sphere(0.08, 8), [-12.75, 0.07, -25.0]);

  // ---------- Végétation instanciée ----------
  const arbres = [
    [-10.2, 8.6, 1.0], [-1.6, 9.3, 0.8], [-24, 24, 1.3], [-14, 25, 1.1], [-4, 26, 1.4], [8, 24, 1.2], [18, 25, 1.3], [28, 24, 1.1], [-34, 22, 1.4], [37, 18, 1.3],
    [-26, -11, 1.2], [-20, -30, 1.4], [-27, -25, 1.1], [-9, -31, 1.3], [8, -30.5, 1.2], [21, -29, 1.4], [27, -22, 1.1], [25, -10.5, 1.0], [-14, -12, 1.1], [-22, -17, 0.9],
    [12, -23, 0.9], [-6.5, -27, 0.85], [6.5, -9.8, 0.75], [-6, -10.2, 0.8], [36, -14, 1.3], [-37, -18, 1.4], [-38, 8, 1.2], [40, 4, 1.1],
  ];
  // Rideaux d'arbres au loin : ferment l'horizon et donnent de la profondeur
  for (let x = -60; x <= 60; x += 5.5 + rnd() * 3) arbres.push([x, 29 + rnd() * 9, 1.1 + rnd() * 0.5]);
  for (let x = -54; x <= 54; x += 6 + rnd() * 3) arbres.push([x, -38 - rnd() * 8, 1.1 + rnd() * 0.5]);
  for (let z = -30; z <= 24; z += 7 + rnd() * 3) { arbres.push([-48 - rnd() * 6, z, 1.2 + rnd() * 0.4]); arbres.push([48 + rnd() * 6, z, 1.2 + rnd() * 0.4]); }
  const troncs = [], H1 = [], H2 = [], H3 = [];
  arbres.forEach(([x, z, s], i) => {
    const ry = rnd() * Math.PI * 2;
    troncs.push({ p: [x, 1.3 * s, z], r: [(rnd() - 0.5) * 0.06, ry, (rnd() - 0.5) * 0.06], s: [s, s, s] });
    [H1, H2, H3][i % 3].push({ p: [x, 3.4 * s, z], r: [0, ry, 0], s: [s, s * (0.95 + rnd() * 0.15), s] });
    col.cercles.push({ x, z, r: 0.35 * s });
  });
  instancier(scene, 'troncs', F.cylindre(2.6, 0.42, 0.26, 10), M.ecorce, troncs, { ombres: amb.ombres });
  instancier(scene, 'houppier1', houppier(1.7, 3), M.feuille1, H1, { ombres: amb.ombres });
  instancier(scene, 'houppier2', houppier(1.55, 7, 8), M.feuille2, H2, { ombres: amb.ombres });
  instancier(scene, 'houppier3', houppier(1.6, 11, 6), M.feuille3, H3, { ombres: amb.ombres });
  // Buissons
  const buissons = [];
  for (let i = 0; i < 46; i++) {
    let x, z;
    if (i < 10) { x = -11 + (i % 5) * 1.15 + (i > 4 ? 6.4 : 0) + rnd() * 0.3; z = 11.35 + rnd() * 0.2; }
    else { const a = rnd() * Math.PI * 2; const R = 12.3 + rnd() * 6; x = cx + Math.cos(a) * R; z = cz + Math.sin(a) * R; if (z > -8.5 || Math.abs(x) > 29 || z < -32.5 || (x > 10 && z > -16)) continue; }
    const s = i < 10 ? 0.38 + rnd() * 0.1 : 0.6 + rnd() * 0.5;
    buissons.push({ p: [x, s * 0.42, z], r: [0, rnd() * 6, 0], s: [s, s * 0.85, s] });
    if (i >= 10) col.cercles.push({ x, z, r: s * 0.7 });
  }
  instancier(scene, 'buissons', houppier(1.0, 19, 5), M.haie, buissons, { ombres: amb.ombres });
  // Fleurs (couleurs par instance)
  const fleurs = [], fc = [];
  const teintes = ['#f2c14e', '#e8735a', '#f7f0e6', '#d65d8a', '#9b7fd1', '#ff9f6b', '#f5d6e0'].map(lin);
  const massif = (x, z, w, d, n) => {
    for (let i = 0; i < n; i++) {
      const s = 0.8 + rnd() * 0.6;
      fleurs.push({ p: [x + (rnd() - 0.5) * w, 0.12 + rnd() * 0.12, z + (rnd() - 0.5) * d], s: [s, s, s] });
      const c = teintes[Math.floor(rnd() * teintes.length)];
      fc.push(c.r, c.g, c.b, 1);
    }
  };
  massif(-9.0, 11.2, 3.8, 0.7, 70);
  massif(-3.0, 11.2, 3.8, 0.7, 70);
  for (const d of [0, 90, 180, 270]) {
    const a = ((d + 45) * Math.PI) / 180, x = cx + Math.cos(a) * 5.6, z = cz + Math.sin(a) * 5.6;
    SOL.add(M.terre, F.cylindre(0.06, 2.4, 2.4, 24), [x, 0.03, z]);
    S.add(M.pierre, F.tore(2.5, 0.16, 28), [x, 0.06, z], null, [1, 0.8, 1]);
    massif(x, z, 1.9, 1.9, q.niveau === 'bas' ? 30 : 55);
  }
  massif(-20, 10, 5, 0.6, 40);
  massif(9, 10.2, 7, 0.5, 45);
  // Jardinières fleuries sous les fenêtres (les planches : « des pots de fleurs partout »)
  const vives = ['#e8735a', '#d65d8a', '#f2c14e', '#f5d6e0', '#ff9f6b', '#c2185b', '#fff3e0'].map(lin);
  const fleurir = (x, y, z, w, d, n) => {
    for (let i = 0; i < n; i++) {
      const s = 0.7 + rnd() * 0.5;
      fleurs.push({ p: [x + (rnd() - 0.5) * w, y + rnd() * 0.1, z + (rnd() - 0.5) * d], s: [s, s, s] });
      const k = vives[Math.floor(rnd() * vives.length)];
      fc.push(k.r, k.g, k.b, 1);
    }
  };
  for (const j of jardinieres) {
    const z = j.z - 0.16;
    S.add(M.pot, F.arrondie(j.w + 0.12, 0.2, 0.26, 0.04), [j.x, j.y - 0.1, z]);
    S.add(M.pierre, F.boite(j.w + 0.2, 0.05, 0.3), [j.x, j.y - 0.22, z + 0.02]);
    for (let k = -1; k <= 1; k++) S.add(M.feuille2, F.ellipsoide(j.w * 0.42, 0.22, 0.3, 8), [j.x + k * j.w * 0.3, j.y + 0.04, z]);
    fleurir(j.x, j.y + 0.1, z, j.w * 0.95, 0.22, Math.round(j.w * 13));
    // quelques fleurs qui retombent devant le bac
    fleurir(j.x, j.y - 0.1, z - 0.12, j.w * 0.9, 0.05, Math.round(j.w * 4));
  }
  // Suspensions fleuries aux réverbères de la rue
  for (const [x, z, h] of LANTERNES_RUE) {
    const s = z > 0 ? -1 : 1; // côté rue
    S.add(M.fer, F.boite(0.04, 0.04, 0.62), [x, h - 0.42, z + s * 0.31]);
    S.add(M.fer, F.cylindre(0.34, 0.018, 0.018, 4), [x, h - 0.6, z + s * 0.58]);
    S.add(M.pot, F.ellipsoide(0.46, 0.26, 0.46, 10), [x, h - 0.86, z + s * 0.58]);
    S.add(M.feuille2, F.ellipsoide(0.6, 0.32, 0.6, 10), [x, h - 0.74, z + s * 0.58]);
    fleurir(x, h - 0.72, z + s * 0.58, 0.55, 0.55, 16);
    fleurir(x, h - 0.98, z + s * 0.58, 0.5, 0.5, 8);
  }
  instancier(scene, 'fleurs', F.sphere(0.09, 6), M.fleur, fleurs, { couleurs: new Float32Array(fc) });

  // Fanions colorés au-dessus de la rue, d'un réverbère à l'autre (fête de quartier)
  const tonsFanions = ['#cd826c', '#dda6b5', '#a5bd9a', '#f4e6d4', '#a394cf', '#f2c14e', '#e7b590'].map(lin);
  for (const [[ax, az], [bx, bz]] of [[[-12, -6.15], [-17, 6.15]], [[12, -6.15], [3.5, 6.15]], [[30, -6.15], [21, 6.15]]]) {
    const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 0.42), yaw = Math.atan2(bx - ax, bz - az);
    const hA = 4.75, fleche = 0.45; // accrochés au sommet des réverbères, au-dessus de la caméra de suivi
    let px = ax, py = hA, pz = az;
    for (let i = 1; i <= n; i++) {
      const u = i / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u, y = hA - fleche * 4 * u * (1 - u);
      const dx = x - px, dy = y - py, dz = z - pz, l = Math.hypot(dx, dy, dz);
      S.add(M.noir, F.cylindre(l, 0.012, 0.012, 3), [(x + px) / 2, (y + py) / 2, (z + pz) / 2], [Math.PI / 2 - Math.atan2(dy, Math.hypot(dx, dz)), yaw, 0]);
      if (i < n) S.add(M.deco, F.prisme(0.3, 0.36, 0.01), [x, y - 0.19, z], [0, yaw + Math.PI / 2, Math.PI], null, { c: tonsFanions[i % tonsFanions.length] });
      px = x; py = y; pz = z;
    }
  }
  // Touffes d'herbe
  const touffes = [];
  const nT = q.niveau === 'bas' ? 260 : 900;
  for (let i = 0; i < nT * 2 && touffes.length < nT; i++) {
    const x = (rnd() - 0.5) * 62, z = -8 - rnd() * 25.5;
    const dr = Math.hypot(x - cx, z - cz);
    if (dr < 3.6 || (dr > 7.8 && dr < 10.3) || (Math.abs(x) < 1.4 && z > -11.5) || Math.hypot(x - 15, z - 12 + 24) < 4.2) continue;
    const s = 0.6 + rnd() * 0.7;
    touffes.push({ p: [x, 0, z], r: [0, rnd() * 6, 0], s: [s, s * (0.8 + rnd() * 0.6), s] });
  }
  const brins = [];
  for (let k = 0; k < 5; k++) brins.push(transformer(F.cylindre(0.17, 0.03, 0, 3), matrice([Math.cos(k * 1.3) * 0.05, 0.075, Math.sin(k * 1.3) * 0.05], [Math.cos(k * 2.1) * 0.4, 0, Math.sin(k * 2.1) * 0.4])));
  instancier(scene, 'herbes', fusionner(brins), M.brin, touffes, {});

  instancier(scene, 'halos', monde_halos.plan, monde_halos.hm, halos, { recoit: false });
  // ---------- Construction ----------
  S.construire({ ombres: amb.ombres });
  SOL.construire({ ombres: amb.ombres, porte: false });

  // Jets de la fontaine
  const tache = new DynamicTexture('tache', { width: 32, height: 32 }, scene, false);
  {
    const g = tache.getContext();
    const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.4, 'rgba(255,255,255,0.5)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 32, 32);
    tache.hasAlpha = true;
    tache.update();
  }
  const jet = new ParticleSystem('jet', q.niveau === 'bas' ? 220 : 520, scene);
  jet.particleTexture = tache;
  jet.emitter = new Vector3(cx, 2.05, cz);
  jet.createCylinderEmitter(0.08, 0.02, 0, 0.3);
  jet.minEmitPower = 1.4; jet.maxEmitPower = 2.0;
  jet.gravity = new Vector3(0, -6.5, 0);
  jet.minLifeTime = 0.55; jet.maxLifeTime = 0.75;
  jet.minSize = 0.04; jet.maxSize = 0.09;
  jet.color1 = new Color4(0.85, 0.93, 1, 0.55);
  jet.color2 = new Color4(1, 1, 1, 0.4);
  jet.colorDead = new Color4(1, 1, 1, 0);
  jet.emitRate = q.niveau === 'bas' ? 220 : 480;
  jet.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  jet.start();
  // Lucioles au crépuscule
  const lucioles = new ParticleSystem('lucioles', 90, scene);
  lucioles.particleTexture = tache;
  lucioles.emitter = new Vector3(cx, 0.6, cz);
  lucioles.minEmitBox = new Vector3(-16, 0, -12);
  lucioles.maxEmitBox = new Vector3(16, 1.2, 12);
  lucioles.direction1 = new Vector3(-0.2, 0.05, -0.2);
  lucioles.direction2 = new Vector3(0.2, 0.15, 0.2);
  lucioles.minEmitPower = 0.1; lucioles.maxEmitPower = 0.3;
  lucioles.minLifeTime = 3; lucioles.maxLifeTime = 6;
  lucioles.minSize = 0.06; lucioles.maxSize = 0.11;
  lucioles.color1 = new Color4(1, 0.9, 0.45, 1);
  lucioles.color2 = new Color4(0.8, 1, 0.5, 1);
  lucioles.colorDead = new Color4(1, 0.9, 0.4, 0);
  lucioles.blendMode = ParticleSystem.BLENDMODE_ADD;
  lucioles.emitRate = 0;
  lucioles.start();

  // ---------- Graphe de promenade (PNJ) ----------
  const N = [];
  const noeud = (x, z) => (N.push({ x, z, v: [] }), N.length - 1);
  const lien = (a, b) => { N[a].v.push(b); N[b].v.push(a); };
  const anneau = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; anneau.push(noeud(cx + Math.cos(a) * PARC.anneau, cz + Math.sin(a) * PARC.anneau)); }
  for (let i = 0; i < 16; i++) lien(anneau[i], anneau[(i + 1) % 16]);
  const entree = noeud(0, -8.2), trotS = noeud(0, -5.0), trotN = noeud(0, 5.0);
  lien(anneau[4], entree); lien(entree, trotS); lien(trotS, trotN);
  const sudO = noeud(-16, -5.0), sudE = noeud(16, -5.0), sudO2 = noeud(-30, -5.0), sudE2 = noeud(30, -5.0);
  lien(trotS, sudO); lien(sudO, sudO2); lien(trotS, sudE); lien(sudE, sudE2);
  const nordO = noeud(-14, 5.0), nordE = noeud(14, 5.0), nordO2 = noeud(-30, 5.0), nordE2 = noeud(30, 5.0), maisonP = noeud(-6, 5.0);
  lien(trotN, maisonP); lien(maisonP, nordO); lien(nordO, nordO2); lien(trotN, nordE); lien(nordE, nordE2);
  const kiosque = noeud(13.6, -11.6), kiosque2 = noeud(18.5, -12.4);
  lien(anneau[2], kiosque); lien(kiosque, kiosque2);
  spots.groupes.push({ x: cx - 5.6, z: cz + 1.2 }, { x: cx + 5.4, z: cz - 2.2 }, { x: 15.2, z: -12.3 }, { x: -12.0, z: -24.8 });
  spots.maison.push({ id: 'cuisine', x: -2.9, z: 20.05, yaw: 0, geste: 'cuisine' }, { id: 'canape', x: -7.82, z: 18.25, yaw: -Math.PI / 2, assis: true, y: 0.1 }, { id: 'fauteuil', x: -9.52, z: 15.4, yaw: -0.5, assis: true, y: 0.02 });

  return { batiments, nav: N, spots, jet, lucioles, sols: SOL.meshes };
}
