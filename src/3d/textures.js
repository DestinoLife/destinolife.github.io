// Textures procédurales (aucun fichier à télécharger) : couleur + carte de relief calculée depuis une hauteur.
// Toutes raccordables (bruit périodique), générées une fois au chargement.
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';

function alea(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// Bruit de valeur périodique de période N cellules
function bruit(seed, N) {
  const r = alea(seed);
  const g = new Float32Array(N * N);
  for (let i = 0; i < g.length; i++) g[i] = r();
  return (x, y) => {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = x - x0, fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = ((x0 % N) + N) % N, b = ((y0 % N) + N) % N, a1 = (a + 1) % N, b1 = (b + 1) % N;
    const v00 = g[b * N + a], v10 = g[b * N + a1], v01 = g[b1 * N + a], v11 = g[b1 * N + a1];
    return v00 + (v10 - v00) * sx + (v01 - v00) * sy + (v00 - v10 - v01 + v11) * sx * sy;
  };
}
const fbm = (n, x, y, o = 4) => {
  let v = 0, a = 0.5, f = 1;
  for (let i = 0; i < o; i++) { v += a * n(x * f, y * f); a *= 0.5; f *= 2; }
  return v / (1 - Math.pow(0.5, o));
};
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const fr = (x) => x - Math.floor(x);
const sat = (x) => Math.max(0, Math.min(1, x));

function creer(scene, nom, S, fn, relief = 0) {
  const tex = new DynamicTexture(nom, { width: S, height: S }, scene, true);
  const ctx = tex.getContext();
  const img = ctx.createImageData(S, S);
  const H = relief ? new Float32Array(S * S) : null;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const [c, h] = fn(x / S, y / S);
      const i = (y * S + x) * 4;
      img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
      if (H) H[y * S + x] = h;
    }
  }
  ctx.putImageData(img, 0, 0);
  tex.update(false);
  tex.wrapU = tex.wrapV = Texture.WRAP_ADDRESSMODE;
  tex.anisotropicFilteringLevel = 8;
  let nrm = null;
  if (H) {
    nrm = new DynamicTexture(nom + '_n', { width: S, height: S }, scene, true);
    const c2 = nrm.getContext();
    const im = c2.createImageData(S, S);
    const k = relief * S / 256;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const hl = H[y * S + ((x - 1 + S) % S)], hr = H[y * S + ((x + 1) % S)];
        const hu = H[((y - 1 + S) % S) * S + x], hd = H[((y + 1) % S) * S + x];
        let nx = (hl - hr) * k, ny = (hu - hd) * k, nz = 1;
        const l = Math.hypot(nx, ny, nz);
        const i = (y * S + x) * 4;
        im.data[i] = (nx / l * 0.5 + 0.5) * 255;
        im.data[i + 1] = (ny / l * 0.5 + 0.5) * 255;
        im.data[i + 2] = (nz / l * 0.5 + 0.5) * 255;
        im.data[i + 3] = 255;
      }
    }
    c2.putImageData(im, 0, 0);
    nrm.update(false);
    nrm.gammaSpace = false;
    nrm.wrapU = nrm.wrapV = Texture.WRAP_ADDRESSMODE;
  }
  return { c: tex, n: nrm };
}

export function creerTextures(scene, S = 512) {
  const n1 = bruit(11, 8), n2 = bruit(23, 16), n3 = bruit(37, 32), n4 = bruit(51, 4);
  const T = {};

  // Parquet chêne miel : lames décalées, veinage, joints sombres
  const lames = 5, rowOff = [0, 0.37, 0.71, 0.18, 0.55];
  const teinte = [hex('#c99462'), hex('#b98352'), hex('#d4a16c'), hex('#be8a58'), hex('#c58d5a'), hex('#b17c4b')];
  T.planches = creer(scene, 'planches', S, (u, v) => {
    const row = Math.floor(v * lames), lv = fr(v * lames);
    const uu = fr(u + rowOff[row]) * 2;
    const idx = Math.floor(uu), lu = fr(uu);
    const base = teinte[(row * 2 + idx) % teinte.length];
    const grain = fbm(n2, u * 16 + row * 3, v * 1.5 + idx, 3);
    const ligne = Math.sin((v * lames * 40 + grain * 9) * 1.3) * 0.5 + 0.5;
    let c = mix(base, [base[0] * 0.78, base[1] * 0.72, base[2] * 0.66], ligne * 0.35 + grain * 0.2);
    const joint = Math.min(lv, 1 - lv) < 0.012 || Math.min(lu, 1 - lu) < 0.004;
    if (joint) c = mix(c, [70, 45, 28], 0.65);
    return [c, joint ? 0 : 0.55 + grain * 0.1];
  }, 2.2);

  // Dalles de trottoir : appareil décalé, joints
  T.pave = creer(scene, 'pave', S, (u, v) => {
    const r = Math.floor(v * 4), off = r % 2 ? 0.125 : 0;
    const lu = fr((u + off) * 4), lv = fr(v * 4);
    const id = Math.floor((u + off) * 4) * 7 + r * 13;
    const g = fbm(n3, u * 32, v * 32, 3);
    const var_ = ((id * 9301 + 49297) % 233280) / 233280;
    let c = mix(hex('#c9c0b2'), hex('#b3a999'), var_ * 0.6 + g * 0.4);
    const joint = Math.min(lu, 1 - lu, lv, 1 - lv) < 0.018;
    if (joint) c = hex('#8a8175');
    return [c, joint ? 0 : 0.6 + g * 0.15];
  }, 2.5);

  // Herbe : mélange de verts, touffes sombres et brins clairs
  T.herbe = creer(scene, 'herbe', S, (u, v) => {
    const a = fbm(n1, u * 8, v * 8, 4), b = n3(u * 32 * 4 % 32, v * 32 * 4 % 32), c2 = fbm(n2, u * 16 + 3, v * 16, 2);
    let c = mix(hex('#5f8a3c'), hex('#93b55a'), a);
    c = mix(c, hex('#3f6a2c'), sat((0.45 - b) * 2) * 0.6);
    c = mix(c, hex('#b9c76a'), sat((c2 - 0.7) * 3) * 0.5);
    return [c, a * 0.5 + b * 0.5];
  }, 1.5);

  // Enduit (murs) : blanc très légèrement irrégulier, teinté par le matériau
  T.enduit = creer(scene, 'enduit', S, (u, v) => {
    const g = fbm(n3, u * 32, v * 32, 4), k = fbm(n1, u * 8, v * 8, 2);
    const l = 236 + (g - 0.5) * 18 + (k - 0.5) * 10;
    return [[l, l, l], g];
  }, 0.6);

  // Tuiles : rangées de tuiles canal en gris neutre (teintées terre cuite ou ardoise par le matériau)
  T.tuiles = creer(scene, 'tuiles', S, (u, v) => {
    const rangs = 8, col = 6;
    const r = Math.floor(v * rangs), lv = fr(v * rangs);
    const off = r % 2 ? 0.5 / col : 0;
    const lu = fr((u + off) * col);
    const arc = Math.sin(lu * Math.PI);
    const id = Math.floor((u + off) * col) + r * 11;
    const var_ = ((id * 7919) % 101) / 101;
    const g = fbm(n3, u * 32, v * 32, 2);
    let l = 150 + arc * 70 + (var_ - 0.5) * 40 + (g - 0.5) * 20;
    if (lv > 0.86) l *= 0.55; // ombre sous le rang suivant
    return [[l, l, l], arc * 0.7 + (1 - lv) * 0.3];
  }, 3);

  // Asphalte : gris chaud, gravillons
  T.asphalte = creer(scene, 'asphalte', S, (u, v) => {
    const g = fbm(n3, u * 32, v * 32, 4), p = n3((u * 128) % 32, (v * 128) % 32);
    let c = mix(hex('#4b4a4e'), hex('#5d5a5a'), g);
    if (p > 0.82) c = mix(c, hex('#8a8682'), 0.5);
    if (p < 0.12) c = mix(c, hex('#2f2e31'), 0.5);
    return [c, g * 0.6 + p * 0.4];
  }, 1.2);

  // Gravier des allées
  T.gravier = creer(scene, 'gravier', S, (u, v) => {
    const p = n3((u * 96) % 32, (v * 96) % 32), g = fbm(n2, u * 16, v * 16, 3);
    let c = mix(hex('#cbb894'), hex('#b5a07c'), g);
    c = mix(c, p > 0.6 ? hex('#e3d6bb') : hex('#a8937a'), Math.abs(p - 0.5) * 0.35);
    return [c, p];
  }, 0.9);

  // Briques
  T.brique = creer(scene, 'brique', S, (u, v) => {
    const r = Math.floor(v * 8), off = r % 2 ? 0.125 : 0;
    const lu = fr((u + off) * 4), lv = fr(v * 8);
    const id = Math.floor((u + off) * 4) * 5 + r * 3;
    const var_ = ((id * 9301) % 97) / 97;
    const g = fbm(n3, u * 32, v * 32, 3);
    let c = mix(hex('#a3533a'), hex('#c1714d'), var_ * 0.7 + g * 0.3);
    const joint = lu < 0.025 || lv < 0.06;
    if (joint) c = hex('#d8cbb6');
    return [c, joint ? 0.1 : 0.7 + g * 0.2];
  }, 2.5);

  // Tissu : tissage fin en gris clair (teinté par le matériau)
  T.tissu = creer(scene, 'tissu', S, (u, v) => {
    const a = Math.sin(u * S * 0.9) * Math.sin(v * S * 0.9);
    const g = fbm(n3, u * 32, v * 32, 2);
    const l = 222 + a * 14 + (g - 0.5) * 16;
    return [[l, l, l], a * 0.5 + 0.5];
  }, 0.8);

  // Tapis berbère : fond crème, losanges terracotta, bordure
  T.tapis = creer(scene, 'tapis', S, (u, v) => {
    const bord = Math.min(u, 1 - u, v, 1 - v);
    const g = fbm(n3, u * 32, v * 32, 2);
    let c = mix(hex('#efe3cf'), hex('#e4d5bd'), g);
    const du = Math.abs(fr(u * 3) - 0.5), dv = Math.abs(fr(v * 4) - 0.5);
    const los = du + dv;
    if (Math.abs(los - 0.32) < 0.035) c = hex('#c0603f');
    if (los < 0.08) c = hex('#2f4a45');
    if (bord < 0.06) c = bord < 0.03 ? hex('#c0603f') : hex('#2f4a45');
    return [c, 0.5 + g * 0.3];
  }, 1);

  // Bois de meuble (noyer clair)
  T.bois = creer(scene, 'bois', S, (u, v) => {
    const g = fbm(n2, u * 4, v * 16, 4);
    const l = Math.sin((u * 30 + g * 6) * 2) * 0.5 + 0.5;
    const c = mix(hex('#e0c3a0'), hex('#c9a47c'), l * 0.5 + g * 0.4);
    return [c, l * 0.4 + g * 0.3];
  }, 0.8);

  // Auvent rayé du kiosque
  T.rayures = creer(scene, 'rayures', 128, (u) => [Math.floor(u * 8) % 2 ? hex('#f4ead8') : hex('#d9714b'), 0]);

  // Tableaux : paysages abstraits chauds
  const tableau = (nom, ciel, sol, astre) => creer(scene, nom, 128, (u, v) => {
    const y = 1 - v;
    const colline = 0.35 + Math.sin(u * 5 + 1) * 0.08 + fbm(n1, u * 4, 0, 2) * 0.1;
    let c = mix(hex(ciel[0]), hex(ciel[1]), y);
    const d = Math.hypot(u - 0.68, y - 0.62);
    if (d < 0.13) c = hex(astre);
    if (y < colline) c = mix(hex(sol[0]), hex(sol[1]), y / colline);
    if (y < colline * 0.55) c = mix(c, hex('#3d5b4f'), 0.4);
    return [c, 0];
  });
  T.tableau1 = tableau('tableau1', ['#f6c79a', '#f0e0c8'], ['#c96f4a', '#e0a06a'], '#fff1d0');
  T.tableau2 = tableau('tableau2', ['#9fc3cf', '#f3e4cc'], ['#6f9a6a', '#a9c48a'], '#f6b26b');
  T.tableau3 = tableau('tableau3', ['#e9a38a', '#f7d9b8'], ['#7d5a8c', '#c98a7a'], '#fff4dc');
  return T;
}
