// Visage 2D. Repère de la tête : centre 0,0, haut du crâne -52, menton ≈ +50, lumière en haut à gauche.
// p.e : enfance (1 à 2 ans → 0 à 17 ans), p.v : vieillesse (0 à 45 ans → 1 à 85 ans), p.h : humeur (-1 triste, 1 heureux).
import { mix, n, ombrePeau, lumiere, trace, ligne, luminosite, meche, degrade } from './outils.js';
import { verres, creole, bille } from './accessoires.js';

const NOIR = '#1c0f0e';

/** Mesures du visage : partagées par la peau, la barbe, les cheveux et les accessoires. */
export function mesures(p) {
  const { f, e, v, look } = p, fo = look.forme, A = 1 - e;
  let w = (f ? 32.2 : 34.3) + fo.joues * 1.5, j = (f ? 22.4 : 27.2) + fo.machoire * 2.6 * A, ch = (f ? 8.4 : 12.4) + fo.machoire * 1.6 * A, cy = (f ? 48 : 50) + fo.machoire * A;
  const F = look.visage;
  if (F === 'rond') { w += 1.3; j += 2.6; ch += 2; cy -= 1.8; }
  if (F === 'carre') { j += 2.8 * A + 0.6; ch += 3.2; }
  if (F === 'coeur') { w += 0.7; j -= 2.4; ch -= 2; }
  if (F === 'long') { w -= 1.2; j -= 0.8; cy += 2.8; }
  if (p.rond) { w += 1; j += 3.2; ch += 2; }
  // Enfant : joues rondes, menton court. Âgé : le bas du visage s'affaisse.
  w += e * 2; j += e * (f ? 7 : 3.4) + v * 1.5; ch += e * 3; cy -= e * 7.4;
  return { w, j, ch, cy, yo: 2 + e * 5.6, yn: 21 + e * 1.6, ym: 33 - e * 1.2 };
}
export function contourVisage({ w, j, ch, cy }) {
  const g = (s) => (s > 0 ? 1 : -1);
  const c = (s) => `C${n(g(s) * w * 1.03)} 4 ${n(g(s) * w * 0.95)} 17 ${n(g(s) * j)} 30C${n(g(s) * (j - 4))} 40 ${n(g(s) * (ch + 6))} ${n(cy)} ${n(g(s) * ch * 0.55)} ${n(cy)}`;
  return `M${n(-w * 0.95)} -14C${n(-w)} -42 -20 -52 0 -52C20 -52 ${n(w)} -42 ${n(w * 0.95)} -14${c(1)}Q0 ${n(cy + 1.4)} ${n(-ch * 0.55)} ${n(cy)}C${n(-ch - 6)} ${n(cy)} ${n(-j + 4)} 40 ${n(-j)} 30C${n(-w * 0.95)} 17 ${n(-w * 1.03)} 4 ${n(-w * 0.95)} -14Z`;
}

function oeil(p, m, s, u) {
  const { f, e, v, look } = p, fo = look.forme, F = look.oeil, M = look.maquillage;
  const x = s * (15.5 + fo.ecart * 1.3 + e * 0.6), y = m.yo;
  const k = (1 + e * 0.46) * (1 + fo.yeux * 0.12) * (f ? 1.1 : 1);
  let hy = (f ? 6 : 4.9) * k, by = (f ? 3.2 : 2.7) * k, l = 7.3 * k, pente = f ? 1.5 : 0.8;
  if (F === 'rond') { hy *= 1.18; by *= 1.2; l *= 0.95; pente -= 0.4; }
  if (F === 'etire') { hy *= 0.78; by *= 0.8; l *= 1.1; pente += 1; }
  if (F === 'tombant') pente -= 2.4;
  if (F === 'lourd') hy *= 0.86;
  hy *= 1 - v * 0.22 - (p.h < -0.3 ? 0.1 : 0);
  by *= p.h > 0.4 ? 0.8 : 1; // le sourire remonte la paupière du bas
  const X = (q) => n(x + s * q), g = `${u}o${s > 0 ? 'd' : 'g'}`;
  const bas = y + 1.2, ext = y - pente;
  const am = `M${X(-l)} ${n(bas)}C${X(-l * 0.5)} ${n(y - hy)} ${X(l * 0.45)} ${n(y - hy - 0.4)} ${X(l * 1.06)} ${n(ext)}C${X(l * 0.66)} ${n(y + by)} ${X(-l * 0.36)} ${n(y + by + 0.6)} ${X(-l)} ${n(bas)}Z`;
  const r = (f ? 4.5 : 4.2) * k, iy = y - 0.6, c = look.yeux;
  const cil = M === 'glam' ? 3 : M === 'smoky' || M === 'liner' ? 2.4 : f ? 1.5 + e * 0.3 : 0.5;
  const ep = (M === 'liner' || M === 'glam' ? 1.9 : f ? 1.5 : 1.35) * (1 - e * 0.12);
  let o = '';
  if (M === 'smoky' || M === 'glam' || M === 'naturel') {
    const fard = { smoky: '#2a1c2c', glam: '#8a4a5c', naturel: ombrePeau(look.peau, 0.6) }[M];
    o += trace(`M${X(-l - 0.5)} ${n(y)}C${X(-l * 0.5)} ${n(y - hy - 5.5)} ${X(l * 0.7)} ${n(y - hy - 6.5)} ${X(l * 1.4)} ${n(ext - 3)}C${X(l * 0.8)} ${n(y - hy * 0.5)} ${X(-l * 0.4)} ${n(y - hy * 0.6)} ${X(-l - 0.5)} ${n(y)}Z`, fard, ` opacity="${M === 'naturel' ? 0.3 : 0.5}"`);
  }
  o += `<clipPath id="${g}"><path d="${am}"/></clipPath><g class="blink">${trace(am, '#f7f1ea')}<g clip-path="url(#${g})"><circle cx="${n(x)}" cy="${n(iy)}" r="${n(r)}" fill="${mix(c, '#000000', 0.42)}"/><circle cx="${n(x)}" cy="${n(iy + 0.7)}" r="${n(r * 0.79)}" fill="${mix(c, '#ffd9a0', 0.22)}"/><circle cx="${n(x)}" cy="${n(iy)}" r="${n(r * 0.47)}" fill="#0c0606"/><path d="M${X(-l * 1.2)} ${n(y - 9)}H${X(l * 1.3)}V${n(y - hy * 0.42)}Q${n(x)} ${n(y - hy * 0.9)} ${X(-l * 1.2)} ${n(y - 0.4)}Z" fill="#3a1c1c" opacity=".26"/></g><circle cx="${n(x - 1.5 * k)}" cy="${n(iy - 1.7 * k)}" r="${n(1.25 * k)}" fill="#fff"/>${e > 0.3 ? `<circle cx="${n(x + 1.7)}" cy="${n(iy + 2)}" r=".8" fill="#fff" opacity=".7"/>` : ''}`;
  // Paupière du haut : trait plein-délié, cils au bout
  o += trace(`M${X(-l * 1.05)} ${n(bas + 0.3)}C${X(-l * 0.5)} ${n(y - hy - 0.6)} ${X(l * 0.45)} ${n(y - hy - 1)} ${X(l * 1.06 + cil)} ${n(ext - cil * 0.85)}C${X(l * 0.6)} ${n(y - hy + ep)} ${X(-l * 0.4)} ${n(y - hy + ep)} ${X(-l * 1.05)} ${n(bas + 0.3)}Z`, NOIR);
  if (M === 'glam' || M === 'smoky') o += ligne(`M${X(-l * 0.1)} ${n(y - hy - 0.2)}l${s * 0.5} -2.6M${X(l * 0.45)} ${n(y - hy + 0.4)}l${s * 1.4} -2.5`, NOIR, 0.9);
  o += '</g>';
  const pli = F === 'etire' ? 0.25 : F === 'lourd' ? 0.85 : 0.6;
  o += ligne(`M${X(-l * 0.75)} ${n(y - hy - (F === 'lourd' ? 0.9 : 1.8))}Q${X(l * 0.15)} ${n(y - hy - (F === 'lourd' ? 2.4 : 4.2))} ${X(l * 1.08)} ${n(ext - 2.4)}`, ombrePeau(look.peau, 0.62), F === 'lourd' ? 1.4 : 1, ` opacity="${pli}"`);
  if (A_(e) > 0.5) o += ligne(`M${X(-l * 0.5)} ${n(y + by + 1.5)}Q${X(l * 0.3)} ${n(y + by + 2.3)} ${X(l * 0.9)} ${n(y + by - 0.6)}`, ombrePeau(look.peau, 0.75), 0.8, ' opacity=".35"');
  if (M === 'liner' || M === 'smoky') o += ligne(`M${X(-l * 0.4)} ${n(y + by + 0.6)}Q${X(l * 0.3)} ${n(y + by + 0.9)} ${X(l)} ${n(ext + 0.6)}`, NOIR, M === 'smoky' ? 1.1 : 0.6, ' opacity=".6"');
  return o;
}
const A_ = (e) => 1 - e; // part d’adulte

function sourcil(p, m, s) {
  const { f, e, look, hairC } = p, F = look.sourcils, c = mix(hairC, '#1a0d08', 0.32);
  const y = m.yo - (f ? 13.2 : 12) - e * 2.6 - (p.h > 0.4 ? 0.6 : 0);
  let ep = (f ? 2.3 : 3.8) * Math.max(0.4, 1 - e * 0.55), arc = f ? 4.8 : 3.8;
  if (F === 'fin') ep *= 0.62;
  if (F === 'epais') ep *= 1.35;
  if (F === 'droit') arc *= 0.35;
  if (F === 'arque') arc *= 1.45;
  const int = p.h < -0.3 ? -2.6 : 0; // tristesse : l'intérieur remonte
  const d = look.forme.ecart * 1.2;
  const X = (q) => n(s * (q + d));
  return trace(`M${X(6.8)} ${n(y + 1 + int)}C${X(12)} ${n(y - arc + 0.4 + int * 0.4)} ${X(19.5)} ${n(y - arc - 0.4)} ${X(f ? 25.5 : 26.6)} ${n(y + 1.2)}C${X(19.5)} ${n(y - arc + ep * 0.8)} ${X(12.5)} ${n(y - arc + ep + 1 + int * 0.4)} ${X(7.4)} ${n(y + 1 + ep + int)}Z`, c);
}

function nez(p, m, BD) {
  const { f, e, look } = p, F = look.nezF, A = 1 - e * 0.75, t = mix(look.peau, '#2a0d0c', 0.7), o = ombrePeau(look.peau, 0.36);
  let w = (f ? 4.9 : 6.7) + look.forme.nez * 1.4, y = m.yn;
  if (F === 'fin') w -= 1.2;
  if (F === 'large') w += 1.9;
  if (F === 'retrousse') y -= 1.4;
  if (F === 'busque') y += 1.2;
  w *= 1 - e * 0.3;
  const haut = y - 24 * A, b = F === 'busque' ? 2.4 : 0;
  return `<path d="M3 ${n(haut)}C${n(4.4 + b)} ${n(y - 14)} 4.6 ${n(y - 7)} ${n(w + 0.7)} ${n(y - 1)}Q${n(w)} ${n(y + 3.2)} 1 ${n(y + 2.8)}Q3.2 ${n(y - 7)} 3 ${n(haut)}Z" fill="${o}" opacity="${n(0.8 * A)}"/>
  ${ligne(`M${n(-w + 1.2)} ${n(y + 1.2)}Q${n(-w - 0.7)} ${n(y - 2.2)} ${n(-w + 0.5)} ${n(y - 4)}M${n(w - 1.2)} ${n(y + 1.2)}Q${n(w + 0.9)} ${n(y - 2.2)} ${n(w - 0.3)} ${n(y - 4)}`, t, BD ? 1.5 : 1, ` opacity="${BD ? 0.9 : n((f ? 0.4 : 0.6) * A)}"`)}${ligne(`M${n(-w * 0.55)} ${n(y + 2.2)}q1.3 ${F === 'retrousse' ? -2 : -1.4} 2.6 .4M${n(w * 0.55 - 2.6)} ${n(y + 2.6)}q1.3 -1.8 2.6 -.4`, t, 1.3, ' opacity=".7"')}
  <ellipse cx="-.8" cy="${n(y - 4)}" rx="1.7" ry="2.3" fill="${lumiere(look.peau, 0.5)}" opacity=".4"/>`;
}

function bouche(p, m, u) {
  const { f, e, v, look } = p, F = look.bouche, M = look.maquillage, y = m.ym, h = p.h;
  let l = (f ? 9.6 : 11) * (1 - e * 0.2), ep = (1 + look.forme.levres * 0.32) * (1 - v * 0.28) * (1 - Math.min(1, e) * 0.42);
  if (F === 'fine') ep *= 0.68;
  if (F === 'pulpeuse') ep *= 1.36;
  if (F === 'large') { l *= 1.14; ep *= 0.94; }
  l *= 1 + Math.max(0, h) * 0.14;
  const rouge = M === 'glam' || M === 'smoky' || M === 'liner' ? mix(look.peau, look.rouge, 0.86) : M === 'naturel' ? mix(look.peau, look.rouge, 0.6) : f ? mix(look.peau, '#b23a48', 0.46 - Math.min(1, e) * 0.26) : mix(look.peau, '#8d3f3a', 0.34 - Math.min(1, e) * 0.1);
  const lh = (f ? 4 : 2.8) * ep, lb = (f ? 6.4 : 5) * ep, c = y - h * 2.6; // coins
  const trait = mix(look.peau, '#2a0808', 0.78);
  if (h > 0.75) {
    // Grand sourire : les dents se voient
    const d = `M${n(-l - 0.4)} ${n(c + 0.4)}Q0 ${n(y + 0.6)} ${n(l + 0.4)} ${n(c + 0.4)}Q${n(l * 0.62)} ${n(y + 5.6)} 0 ${n(y + 5.8)}Q${n(-l * 0.62)} ${n(y + 5.6)} ${n(-l - 0.4)} ${n(c + 0.4)}Z`;
    return `<clipPath id="${u}b"><path d="${d}"/></clipPath>${trace(`M${n(-l - 2)} ${n(c - 0.4)}Q-5 ${n(y - lh * 0.9)} 0 ${n(y - lh * 0.45)}Q5 ${n(y - lh * 0.9)} ${n(l + 2)} ${n(c - 0.4)}Q${n(l * 0.7)} ${n(y + 5 + lb * 0.5)} 0 ${n(y + 5.6 + lb * 0.5)}Q${n(-l * 0.7)} ${n(y + 5 + lb * 0.5)} ${n(-l - 2)} ${n(c - 0.4)}Z`, rouge)}${trace(d, '#4a1418')}<g clip-path="url(#${u}b)"><path d="M${n(-l)} ${n(c - 1)}Q0 ${n(y + 1)} ${n(l)} ${n(c - 1)}L${n(l * 0.8)} ${n(y + 3.6)}Q0 ${n(y + 5.6)} ${n(-l * 0.8)} ${n(y + 3.6)}Z" fill="#f8f3ea"/></g>`;
  }
  return `${trace(`M${n(-l)} ${n(c)}Q-5 ${n(y - lh * 0.9)} -1.8 ${n(y - lh)}Q0 ${n(y - lh * 0.62)} 1.8 ${n(y - lh)}Q5 ${n(y - lh * 0.9)} ${n(l)} ${n(c - 0.3)}Q4 ${n(y + 1.6 + h * 0.6)} 0 ${n(y + 0.9 + h * 0.6)}Q-4 ${n(y + 1.6 + h * 0.6)} ${n(-l)} ${n(c)}Z`, mix(rouge, '#5a1620', 0.2))}
  ${trace(`M${n(-l + 1.4)} ${n(c + 0.3)}Q-4 ${n(y + 1.4)} 0 ${n(y + 0.8)}Q4 ${n(y + 1.4)} ${n(l - 1.4)} ${n(c)}Q${n(l * 0.56)} ${n(y + lb)} 0 ${n(y + lb)}Q${n(-l * 0.56)} ${n(y + lb)} ${n(-l + 1.4)} ${n(c + 0.3)}Z`, rouge)}
  ${ligne(`M${n(-l - 0.8)} ${n(c - 0.5)}Q-5 ${n(y + 1.7 + h * 0.6)} 0 ${n(y + 0.9 + h * 0.6)}Q5 ${n(y + 1.7 + h * 0.6)} ${n(l + 1)} ${n(c - 0.9)}`, trait, f ? 1 : 1.25)}
  ${ligne(`M-3.6 ${n(y + lb * 0.56)}q3.6 .9 6.4 -.2`, '#fff', 1.2, ` opacity="${M === 'glam' ? 0.55 : f ? 0.32 : 0.15}"`)}
  ${e < 0.5 ? ligne(`M-4.2 ${n(y + lb + 3)}q4.2 1.6 8.4 0`, ombrePeau(look.peau, 0.6), 1.3, ' opacity=".5"') : ''}`;
}

function barbe(p, m, u, BD) {
  const { look } = p, B = look.barbe, { w, j, ch, cy, ym } = m;
  if (!B || B === 'none') return '';
  const c = mix(p.hairC, '#120806', 0.12), l = mix(c, '#ffcf9a', 0.3), s = mix(c, '#000000', 0.38), y = ym - 33;
  const bord = (dy, dl = 0) => `C${n(w * 1.02 + dl)} 16 ${n(w * 0.96 + dl)} 22 ${n(j + 0.8 + dl)} 32C${n(j - 2 + dl)} ${n(43 + dy * 0.7)} ${n(ch + 7)} ${n(cy + dy - 0.5)} 0.8 ${n(cy + dy + 0.4)}C${n(-ch - 7)} ${n(cy + dy + 0.4)} ${n(-j + 2 - dl)} ${n(43 + dy * 0.7)} ${n(-j - 0.8 - dl)} 32C${n(-w * 0.96 - dl)} 22 ${n(-w * 1.02 - dl)} 16 ${n(-w * 0.97)} 1`;
  const joues = `M${n(-w * 0.97)} 1C${n(-w * 0.91)} 14 -24 20 -15 ${n(22.5 + y)}C-10 ${n(22.4 + y)} -4 ${n(23 + y)} 0 ${n(25 + y)}C4 ${n(23 + y)} 10 ${n(22.4 + y)} 15 ${n(22.5 + y)}C24 20 ${n(w * 0.91)} 14 ${n(w * 0.97)} 1`;
  // Trois tons : clair à gauche, ombre à droite ; les pattes se fondent dans la peau
  const fondu = (op, bas) => degrade(`${u}bq`, 0, 0, 0, bas, [[0, '#ffffff', 0], [0.26, '#ffffff', op * 0.8], [0.45, '#ffffff', op], [1, '#ffffff', op]]) + `<mask id="${u}bm" maskUnits="userSpaceOnUse" x="-60" y="-10" width="120" height="110">${trace('M-60 -10H60V100H-60Z', `url(#${u}bq)`)}</mask>`;
  const teinte = degrade(`${u}bt`, -26, 12, 26, 48, [[0, mix(c, l, 0.6)], [0.42, c], [1, mix(c, s, 0.75)]]), F = `url(#${u}bt)`;
  const masse = (dy, dl, op = 1) => teinte + fondu(op, 46) + `<g mask="url(#${u}bm)">${trace(`${joues}${bord(dy, dl)}Z`, F)}${BD ? ligne(`M${n(w * 0.97)} 1${bord(dy, dl)}`, BD, 1.8) : ''}</g>`;
  const trou = trace(`M-13 ${n(ym - 2)}C-8 ${n(ym - 4.8)} -4 ${n(ym - 5)} 0 ${n(ym - 4)}C4 ${n(ym - 5)} 8 ${n(ym - 4.8)} 13 ${n(ym - 2)}C13 ${n(ym + 2.6)} 11 ${n(ym + 6)} 6.6 ${n(ym + 7)}C2.4 ${n(ym + 7.8)} -2.4 ${n(ym + 7.8)} -6.6 ${n(ym + 7)}C-11 ${n(ym + 6)} -13 ${n(ym + 2.6)} -13 ${n(ym - 2)}Z`, ombrePeau(look.peau, 0.12));
  const poil = (L) => L.map(([x0, y0, qx, qy, x1, y1, e, k]) => meche(x0, y0, qx, qy, x1, y1, e, k ? l : s, k ? 0.6 : 0.6)).join('');
  // Moustache : deux ailes légèrement inégales, poils couchés vers l'extérieur
  const moust = teinte.replace(`${u}bt`, `${u}bv`) + trace(`M-14 ${n(ym - 0.2)}C-12.4 ${n(ym - 6.2)} -5.6 ${n(ym - 9)} -0.4 ${n(ym - 6.9)}C5 ${n(ym - 8.8)} 12 ${n(ym - 6.6)} 13.8 ${n(ym - 0.4)}C9.4 ${n(ym - 3)} 4.4 ${n(ym - 2.8)} 0.2 ${n(ym - 3.6)}C-4 ${n(ym - 2.8)} -9.4 ${n(ym - 3)} -14 ${n(ym - 0.2)}Z`, `url(#${u}bv)`)
    + poil([[-1.4, ym - 6.6, -6, ym - 7.4, -11, ym - 3, 0.9, 1], [-1, ym - 4.6, -6, ym - 5.4, -10, ym - 2.6, 0.8, 0], [1.4, ym - 6.4, 6, ym - 7.2, 10.8, ym - 3, 0.8, 1], [1, ym - 4.6, 6, ym - 5.2, 10, ym - 2.8, 0.9, 0]]);
  // Mèches de la barbe, de la joue vers le menton ; y1 : bas de la barbe
  const meches = (L, y0, y1, e) => poil(L.map((x, i) => [x, y0 - Math.abs(x) * 0.5, x * 1.08, (y0 + y1) / 2 - Math.abs(x) * 0.34, x * (y1 > 60 ? 0.62 : 0.8) + (i % 3) - 1, y1 - Math.abs(x) * 0.5 - (i % 3) * 2.4, e, i % 2]));
  if (B === 'trois') return trace(joues + bord(0.6) + 'Z', c, ' opacity=".26"') + trace(`M-12.6 ${n(ym - 1.4)}C-8 ${n(ym - 8)} 8 ${n(ym - 8)} 12.6 ${n(ym - 1.4)}C8 ${n(ym - 3.6)} 4 ${n(ym - 3.8)} 0 ${n(ym - 3.8)}C-4 ${n(ym - 3.8)} -8 ${n(ym - 3.6)} -12.6 ${n(ym - 1.4)}Z`, c, ' opacity=".2"');
  if (B === 'courte') return masse(1.6, 0, 0.92) + meches([-24, -17, -10, -4, 3, 9, 16, 23], 43, 50, 1.1) + trou + moust;
  if (B === 'barbe') return masse(7, 1.6) + meches([-27, -22, -17, -12, -7, -2, 3, 8, 13, 18, 23, 27], 43, 57, 1.5) + trou + moust;
  if (B === 'longue') return masse(27, 1.2) + meches([-25, -20, -15, -10, -5, 0, 5, 10, 15, 20, 25], 43, 77, 1.9) + meches([-12, -4, 4, 12], 54, 74, 1.4) + trou + moust;
  if (B === 'moustache') return moust;
  if (B === 'guidon') return trace([-1, 1].map((k) => `M${n(k * 11)} ${n(ym - 6)}C${n(k * 15)} ${n(ym - 3)} ${n(k * 18)} ${n(ym - 2.4)} ${n(k * 19.6)} ${n(ym - 5.8)}C${n(k * 21)} ${n(ym - 0.8)} ${n(k * 17)} ${n(ym + 1.4)} ${n(k * 11.6)} ${n(ym - 2)}Z`).join(''), c) + moust;
  const bouc = (d) => teinte + trace(d, F) + (BD ? `<clipPath id="${u}bo"><path d="M-30 ${n(cy - 1)}C-12 ${n(cy + 0.6)} 12 ${n(cy + 0.6)} 30 ${n(cy - 1)}V90H-30Z"/></clipPath><g clip-path="url(#${u}bo)">${ligne(d, BD, 1.8)}</g>` : '');
  const menton = poil([[-5, ym + 10, -6.4, cy - 3, -3.4, cy + 2, 1.3, 1], [-1, ym + 9, -1, cy - 2, 0, cy + 4, 1.3, 0], [4, ym + 10, 5.4, cy - 3, 3, cy + 2.4, 1.2, 1]]);
  if (B === 'bouc') return bouc(`M-9.6 ${n(ym + 8)}C-4 ${n(ym + 6)} 4 ${n(ym + 6)} 9.6 ${n(ym + 8)}C11.4 ${n(cy - 1)} 7 ${n(cy + 5)} 0.4 ${n(cy + 6)}C-7 ${n(cy + 5)} -11.4 ${n(cy - 1)} -9.6 ${n(ym + 8)}Z`) + menton + moust;
  if (B === 'anneau') return bouc(`M-14.4 ${n(ym - 1)}C-16.6 ${n(ym + 6)} -14 ${n(cy + 2)} 0.4 ${n(cy + 4.4)}C14 ${n(cy + 2)} 16.6 ${n(ym + 6)} 14.4 ${n(ym - 1)}C9 ${n(ym - 3.6)} -9 ${n(ym - 3.6)} -14.4 ${n(ym - 1)}Z`) + trou + menton + poil([[-13, ym + 3, -12.6, ym + 9, -8, cy - 1, 1.2, 0], [13, ym + 3, 12.6, ym + 9, 8, cy - 1, 1.2, 0]]) + moust;
  if (B === 'collier') return teinte + fondu(0.95, 46) + `<g mask="url(#${u}bm)">${trace(`M${n(-w * 0.97)} 1C${n(-w * 0.95)} 18 ${n(-j + 3)} 26 ${n(-j + 5)} 31C${n(-j + 9)} 39 ${n(-ch - 2)} ${n(cy - 3.6)} 0 ${n(cy - 3.4)}C${n(ch + 2)} ${n(cy - 3.6)} ${n(j - 9)} 39 ${n(j - 5)} 31C${n(j - 3)} 26 ${n(w * 0.95)} 18 ${n(w * 0.97)} 1${bord(2)}Z`, F)}${BD ? ligne(`M${n(w * 0.97)} 1${bord(2)}`, BD, 1.8) : ''}</g>` + meches([-22, -15, -8, 0, 8, 15, 22], cy - 1, cy + 1, 0.9);
  return '';
}

const ROUSSEUR = [[-21, 12], [-16, 14], [-11, 11], [-24, 17], [-18, 18.5], [-13, 17], [-6, 13], [5, 12], [11, 13], [16, 11], [21, 14], [13, 18], [18, 18], [24, 18], [-1, 9], [3, 16]];
function marques(p, m, u) {
  const { look } = p, D = look.details, dy = p.e * 4;
  let s = '';
  if (D.includes('vitiligo')) s += `<g fill="${mix(look.peau, '#fff0e4', 0.72)}" opacity=".85"><path d="M-30 20C-24 12 -14 18 -15 26C-12 34 -20 42 -26 36Z"/><path d="M12 -16C20 -24 32 -14 27 -5C31 4 22 10 17 4C10 2 6 -10 12 -16Z"/><path d="M6 40C12 36 18 40 14 48H4Z"/></g>`;
  if (D.includes('rousseur')) s += `<g fill="${ombrePeau(look.peau, 0.72)}" opacity=".5">${ROUSSEUR.map(([x, y], i) => `<circle cx="${x}" cy="${n(y + dy)}" r="${i % 3 ? 0.9 : 1.2}"/>`).join('')}</g>`;
  if (D.includes('grain')) s += `<circle cx="13.5" cy="${n(m.ym - 4.5)}" r="1.4" fill="${mix(look.peau, '#2a100c', 0.75)}"/>`;
  if (D.includes('fossettes')) s += ligne(`M-18 ${n(m.ym - 5)}q-2.6 3.6 -.6 7M18 ${n(m.ym - 5)}q2.6 3.6 .6 7`, ombrePeau(look.peau, 0.7), 1.4, ' opacity=".6"');
  if (D.includes('cicatrice_joue')) s += ligne('M-25 8L-16 24M-24 13l4 -2M-21 18l4 -2', mix(look.peau, '#f3c9bd', 0.6), 1.7);
  return s;
}
function rides(p, m) {
  const { v, look } = p;
  if (v < 0.12) return '';
  const c = ombrePeau(look.peau, 0.85), o = (k) => ` opacity="${n(Math.min(0.62, v * k) * 10) / 10}"`, y = m.yo;
  let s = ligne(`M-17 ${n(m.yn)}C-22 ${n(m.yn + 5)} -21 ${n(m.ym)} -17.5 ${n(m.ym + 3)}M17 ${n(m.yn)}C22 ${n(m.yn + 5)} 21 ${n(m.ym)} 17.5 ${n(m.ym + 3)}`, c, 1.3, o(0.75));
  s += ligne(`M-27 ${n(y - 1)}l-4.6 -2.4M-27 ${n(y + 2)}l-5 .8M27 ${n(y - 1)}l4.6 -2.4M27 ${n(y + 2)}l5 .8`, c, 1, o(0.7));
  s += ligne(`M-21 ${n(y + 6.6)}q6 3 12 .4M9 ${n(y + 7)}q6 2.6 12 -.4`, c, 1.1, o(0.6));
  if (v > 0.35) s += ligne('M-17 -29Q0 -33 17 -29M-14 -23Q0 -26 14 -23', c, 1.1, o(0.55));
  if (v > 0.6) s += ligne(`M-13 ${n(m.ym + 4)}q-2 5 0 8M13 ${n(m.ym + 4)}q2 5 0 8M-3 ${n(y - 10)}v4M3 ${n(y - 10)}v4`, c, 1.1, o(0.5));
  return s;
}

export function visage(p, u, H = {}) {
  const { f, e, look, BD } = p, peau = p.peau, m = mesures(p), d = contourVisage(m), { w, j, cy } = m;
  const o1 = ombrePeau(peau, 0.34), o2 = ombrePeau(peau, 0.56), cont = BD ? ` stroke="${BD}" stroke-width="1.8" stroke-linejoin="round"` : '';
  const oy = e * 3, oreille = (s) => H.oreilles === false ? '' : `<path d="M${n(s * (w - 2.5))} ${n(-8 + oy)}C${n(s * (w + 4))} ${n(-13 + oy)} ${n(s * (w + 7))} ${n(-6 + oy)} ${n(s * (w + 5.2))} ${n(4 + oy)}C${n(s * (w + 4.2))} ${n(11 + oy)} ${n(s * (w + 0.8))} ${n(15 + oy)} ${n(s * (w - 3))} ${n(12 + oy)}Z" fill="${s > 0 ? o1 : peau}"${cont}/>${ligne(`M${n(s * (w + 3.4))} ${n(-5 + oy)}Q${n(s * (w + 0.2))} ${n(-5 + oy)} ${n(s * (w + 0.8))} ${n(1 + oy)}Q${n(s * (w + 3.2))} ${n(4 + oy)} ${n(s * (w + 0.2))} ${n(8 + oy)}`, o2, 1.3)}`;
  const joue = `<radialGradient id="${u}j"><stop offset="0" stop-color="${mix(peau, '#d8453f', 0.6)}" stop-opacity="${n(0.28 + (f ? 0.14 : 0) + e * 0.12 + (look.maquillage === 'glam' ? 0.12 : 0))}"/><stop offset="1" stop-color="${mix(peau, '#d8453f', 0.6)}" stop-opacity="0"/></radialGradient>`;
  const jy = 15 + e * 4.5;
  return `<defs><clipPath id="${u}f"><path d="${d}"/></clipPath>${joue}</defs>${oreille(-1)}${oreille(1)}${trace(d, peau, cont)}
  <g clip-path="url(#${u}f)">
    <path d="M44 -60V62H6C20 ${n(cy)} ${n(j - 2)} 40 ${n(j - 3.6)} 29C${n(w - 4)} 20 ${n(w - 3)} 8 ${n(w - 7)} -2C${n(w - 3)} -12 ${n(w - 5)} -24 ${n(w - 12)} -34Z" fill="${o1}" opacity="${n(0.75 - e * 0.25)}"/>
    ${marques(p, m, u)}
    <path d="M${n(-w + 3)} 12Q-22 18 -15 17L-24 34Z" fill="${o1}" opacity="${n(0.26 * (1 - e))}"/>
    ${H.ombre ? `<path d="${H.ombre}" fill="${o2}" opacity=".45"/>` : ''}
    <ellipse cx="-20" cy="${n(jy)}" rx="11" ry="8" fill="url(#${u}j)"/><ellipse cx="20" cy="${n(jy)}" rx="11" ry="8" fill="url(#${u}j)"/>
    ${trace(`M-25 ${n(m.yo - 7)}Q-15 ${n(m.yo - 14)} -6 ${n(m.yo - 3)}Q-14 ${n(m.yo - 7)} -25 ${n(m.yo - 7)}ZM25 ${n(m.yo - 7)}Q15 ${n(m.yo - 14)} 6 ${n(m.yo - 3)}Q14 ${n(m.yo - 7)} 25 ${n(m.yo - 7)}Z`, o2, ` opacity="${n(0.32 * (1 - e * 0.7))}"`)}
    ${ligne(`M-25 ${n(m.yo + 7)}Q-20 ${n(m.yo + 11)} -14 ${n(m.yo + 10)}`, lumiere(peau, 0.5), 2.4, ` opacity="${n(luminosite(peau) * 4) / 10}"`)}
  </g>${rides(p, m)}${barbe(p, m, u, BD)}${nez(p, m, BD)}${oeil(p, m, -1, u)}${oeil(p, m, 1, u)}${sourcil(p, m, -1)}${sourcil(p, m, 1)}${look.details.includes('cicatrice_sourcil') ? ligne(`M17 ${n(m.yo - 20)}L20.5 ${n(m.yo - 9)}`, mix(peau, '#f3c9bd', 0.5), 2) : ''}${bouche(p, m, u)}${etat(p, m)}${tatouVisage(p, m)}${piercings(p, m)}`;
}

function etat(p, m) {
  const E = p.etat, y = m.yo;
  let s = '';
  if (E.cernes) s += ligne(`M-22 ${n(y + 6.4)}q7.5 4 14.5 .4M7.5 ${n(y + 6.8)}q7.5 3.6 14.5 -.4`, mix(p.peau, '#3a1a3a', 0.55), 2.4, ' opacity=".5"');
  if (E.blesse) s += `<ellipse cx="-17" cy="${n(y + 4)}" rx="10.5" ry="7" fill="#5a2d63" opacity=".34"/><g transform="rotate(-16 17 -27)"><rect x="5" y="-32" width="25" height="9.6" rx="3" fill="#efdcc0"/><rect x="13" y="-31" width="9" height="7.6" rx="1" fill="#dcc29c"/></g>${ligne(`M-25 ${n(m.ym - 3)}l7 5`, '#a8342f', 1.6)}`;
  return s;
}
function tatouVisage(p, m) {
  if (!p.look.tatouages.includes('visage')) return '';
  const c = mix(p.peau, '#14202c', 0.72);
  return `<path d="M-19.5 ${n(m.yo + 8.4)}q-2.6 4 0 5.8q2.6 -1.8 0 -5.8Z" fill="${c}"/>${ligne(`M24 ${n(m.yo + 9)}v7M20.6 ${n(m.yo + 12)}h6.8`, c, 1.4)}`;
}
function piercings(p, m) {
  const A = p.look.acc, or = '#e3c58a', ac = '#cfd3da';
  let s = '';
  if (A.includes('p_nez')) { const y = m.yn + 1, d = `M6.2 ${n(y - 2.2)}C3.4 ${n(y - 1.6)} 3.2 ${n(y + 2)} 5.8 ${n(y + 2.3)}C7.6 ${n(y + 2.2)} 8.2 ${n(y + 0.6)} 7.8 ${n(y - 0.6)}`; s += ligne(d, '#6e5220', 1.8) + ligne(d, or, 1.1); }
  if (A.includes('p_septum')) { const y = m.yn + 2.6, d = `M-2.4 ${n(y)}C-3 ${n(y + 4.6)} 3 ${n(y + 4.6)} 2.4 ${n(y)}`; s += ligne(d, '#4c525c', 2) + ligne(d, ac, 1.2) + bille(-2.4, y, 0.9, ac) + bille(2.4, y, 0.9, ac); }
  if (A.includes('p_sourcil')) s += ligne(`M22.4 ${n(m.yo - 17)}C22.8 ${n(m.yo - 15)} 23.2 ${n(m.yo - 13)} 23.4 ${n(m.yo - 11.5)}`, '#7d8590', 0.8) + bille(22.4, m.yo - 17, 1.4, ac) + bille(23.4, m.yo - 11.4, 1.4, ac);
  if (A.includes('p_levre')) s += bille(-6, m.ym + 7, 1.5, ac);
  return s;
}

/** Lunettes et boucles d'oreilles, par-dessus le visage et les cheveux. */
export function lunettes(p, u) {
  const A = p.look.acc, m = mesures(p), y = m.yo, w = m.w, x = 15.5 + p.look.forme.ecart * 1.3 + p.e * 0.6;
  if (A.includes('lunettes')) return monture(u, x, y, w, p.BD);
  return verres(A, u, x, y, w, p.BD);
}
// Monture acétate : contour dessiné à la courbe, verres légèrement teintés, branches et charnières, ombre sur la joue
function monture(u, x, y, w, BD) {
  const c = '#2a2226', cl = '#8b6f62', cd = '#120c10';
  const P = (s, F) => F.map(([o, ...q]) => o + q.map((v, i) => (i % 2 ? n(y + v) : n(s * (x + v)))).join(' ')).join('') + 'Z';
  const ext = (s) => P(s, [['M', -11.4, -6.6], ['C', -7, -9.6, 5, -10.4, 12.6, -9], ['C', 14.4, -8.4, 14, -4.6, 13, -2.6], ['C', 12.4, 4, 9, 9.6, 1, 9.8], ['C', -7.6, 9.8, -11, 4.4, -11.6, -1], ['C', -12, -3.4, -12.2, -5.4, -11.4, -6.6]]);
  const int = (s) => P(s, [['M', -8.9, -5.4], ['C', -5, -7.4, 4.8, -8, 10.2, -6.8], ['C', 11, -5, 10.8, -3, 10.2, -1.2], ['C', 9.4, 4.4, 6.4, 7.4, 1, 7.5], ['C', -5.6, 7.5, -8.4, 3.4, -9.1, -1], ['C', -9.4, -3, -9.4, -4.6, -8.9, -5.4]]);
  const reflet = (s) => [[-6, -2.4], [-2.4, 2]].map(([a, l]) => `M${n(s * x + a)} ${n(y + 5)}C${n(s * x + a + 1.6)} ${n(y + 1)} ${n(s * x + a + 4)} ${n(y - 3.6)} ${n(s * x + a + 6.6)} ${n(y - 6.4)}C${n(s * x + a + 8 + l * 0.5)} ${n(y - 6.6)} ${n(s * x + a + 8.6)} ${n(y - 6.4)} ${n(s * x + a + 8.8)} ${n(y - 6)}C${n(s * x + a + 6)} ${n(y - 2.4)} ${n(s * x + a + 3.6)} ${n(y + 2)} ${n(s * x + a + 2.4)} ${n(y + 5.8)}C${n(s * x + a + 1.6)} ${n(y + 6)} ${n(s * x + a + 0.6)} ${n(y + 5.6)} ${n(s * x + a)} ${n(y + 5)}Z`).join('');
  const branche = (s) => `M${n(s * (x + 12))} ${n(y - 7.4)}C${n(s * (w - 3))} ${n(y - 7.6)} ${n(s * (w + 0.6))} ${n(y - 6.4)} ${n(s * (w + 2.4))} ${n(y - 4.4)}C${n(s * (w + 2.2))} ${n(y - 2.8)} ${n(s * (w + 1.4))} ${n(y - 2.6)} ${n(s * w)} ${n(y - 3)}C${n(s * (w - 3))} ${n(y - 4.2)} ${n(s * (x + 14))} ${n(y - 3.8)} ${n(s * (x + 12))} ${n(y - 3.4)}Z`;
  const deux = (f) => f(-1) + f(1);
  return degrade(`${u}vr`, 0, y - 8, 0, y + 8, [[0, '#6f93a8', 0.3], [0.55, '#dcebf0', 0.12], [1, '#ffffff', 0.04]]) + degrade(`${u}mo`, -20, y - 10, 16, y + 10, [[0, mix(c, cl, 0.5)], [0.45, c], [1, cd]])
    // Ombre portée de la monture
    + `<g transform="translate(1.2 2.6)" opacity=".2">${trace(deux((s) => ext(s) + int(s)), '#3a1410', ' fill-rule="evenodd"')}</g>`
    + trace(deux(branche), cd) + trace(deux(int), `url(#${u}vr)`) + trace(deux(reflet), '#fff', ' opacity=".26"')
    + trace(`M${n(-x + 10)} ${n(y - 4.6)}C${n(-x + 13)} ${n(y - 7.4)} ${n(x - 13)} ${n(y - 7.4)} ${n(x - 10)} ${n(y - 4.6)}L${n(x - 10)} ${n(y - 1.4)}C${n(x - 12.4)} ${n(y - 4.6)} ${n(-x + 12.4)} ${n(y - 4.6)} ${n(-x + 10)} ${n(y - 1.4)}Z`, `url(#${u}mo)`)
    + trace(deux((s) => ext(s) + int(s)), `url(#${u}mo)`, ` fill-rule="evenodd"${BD ? ` stroke="${BD}" stroke-width=".5"` : ''}`)
    // Arête éclairée et charnières
    + ligne(`M${n(-x - 11)} ${n(y - 8.2)}C${n(-x - 5)} ${n(y - 9.2)} ${n(-x + 5)} ${n(y - 8.8)} ${n(-x + 10)} ${n(y - 6.4)}M${n(x - 10)} ${n(y - 6.6)}C${n(x - 5)} ${n(y - 8.8)} ${n(x + 4)} ${n(y - 9.2)} ${n(x + 10)} ${n(y - 8.2)}`, cl, 0.8, ' opacity=".85"')
    + ligne(`M${n(-x - 11.6)} ${n(y - 6)}l1.8 .3M${n(x + 9.8)} ${n(y - 5.7)}l1.8 -.3`, '#d8c39a', 1.1);
}
export function oreillesBijoux(p) {
  const A = p.look.acc, m = mesures(p), x = m.w + 2.6, y = 12 + p.e * 3;
  if (A.includes('creoles')) return creole(-x, y - 1, p.BD) + creole(x, y - 1, p.BD);
  if (A.includes('boucles')) return bille(-x, y, 2.4, '#f6e7bd', p.BD) + bille(x, y, 2.4, '#dcb65c', p.BD);
  return '';
}
