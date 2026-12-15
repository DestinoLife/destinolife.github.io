// Coiffures et couvre-chefs « illustration » (2e génération) : uniquement des courbes de Bézier, deux calques
// (derrière / devant), trois tons et dégradés fondus dans la peau. Même repère que cheveux.js (demi-largeur 34,3).
// Lumière : en haut à gauche. Les coiffures des lots suivants viennent ici au fur et à mesure.
import { mix, n, luminosite, meche, trace, ligne, lisse, degrade, halo, parcours } from './outils.js';

// Cheveux très foncés : reflets un peu plus marqués, sinon la matière disparaît
export const tons = (c) => { const k = luminosite(c) < 0.16 ? 0.07 : 0; return { c, d1: mix(c, '#080406', 0.36), d2: mix(c, '#080406', 0.62), l1: mix(c, '#ffcf9a', 0.2 + k), l2: mix(c, '#ffe2bd', 0.42) }; };
/** Contour extérieur seul : le trait est large sur la silhouette et fin au contact du visage. */
const silhouette = (d, trait) => (trait(1) ? `<path d="${d}" fill="none" stroke-linecap="round"${trait(1)}/>` : '');
const L = (t) => t.map((a) => meche(...a)).join('');

/** Côtés dégradés : la couleur des cheveux se fond dans la peau, sans bord dur. bas : y où il ne reste que la peau. */
export function tempes(u, c, bas = 4, plein = -34, force = 0.94) {
  const t = (s) => `M${s * 34.6} ${bas}C${s * 36.9} ${n(bas - 14)} ${s * 37.4} -33 ${s * 27} -45C${s * 23} -42 ${s * 20} -38 ${s * 20} -34C${s * 25.6} -31.6 ${s * 28.4} -26 ${s * 29} -18C${s * 29.6} ${n(bas - 14)} ${s * 30.6} ${n(bas - 5)} ${s * 31.6} ${bas}Z`;
  return degrade(`${u}tp`, 0, bas, 0, plein, [[0, c, 0], [0.22, c, force * 0.16], [0.5, c, force * 0.5], [0.78, c, force * 0.84], [1, c, force]]) + trace(t(-1) + t(1), `url(#${u}tp)`);
}

// ---------- Tresses, locks et vanilles : le long d'un tracé ----------
const repere = ([x, y, dx, dy]) => (a, b) => `${n(x - dy * a + dx * b)} ${n(y + dx * a + dy * b)}`; // a : en travers, b : dans la longueur
/** Natte à trois brins : maillons en feuille, posés tour à tour à gauche et à droite, affinés vers la pointe. */
export function tresse(d, w, c, trait, sombre) {
  const T = tons(c), h = w / 2, p = w * 0.54, pts = parcours(d, p), A = ['', ''];
  let e = '';
  pts.forEach((q, i) => {
    const s = i % 2 ? 1 : -1, k = h * (1 - 0.24 * (i / pts.length) ** 2), P = repere(q);
    A[i % 2] += `M${P(-s * k * 0.56, -p)}C${P(s * k * 0.7, -p * 1.1)} ${P(s * k * 1.3, -p * 0.2)} ${P(s * k * 0.86, p * 0.7)}C${P(s * k * 0.5, p * 1.1)} ${P(-s * k * 0.2, p * 0.9)} ${P(-s * k * 0.6, p * 0.2)}C${P(-s * k * 0.3, 0)} ${P(-s * k * 0.3, -p * 0.5)} ${P(-s * k * 0.56, -p)}Z`;
    e += `M${P(s * k * 0.1, -p * 0.7)}C${P(s * k * 0.6, -p * 0.6)} ${P(s * k * 0.9, 0)} ${P(s * k * 0.74, p * 0.4)}C${P(s * k * 0.6, 0)} ${P(s * k * 0.4, -p * 0.3)} ${P(s * k * 0.1, -p * 0.7)}Z`;
  });
  const f = sombre ? T.d1 : c, b = trait(1);
  return `<path d="${d}" fill="none" stroke-linecap="round" ${b ? b.replace(/stroke-width="[^"]*"/, `stroke-width="${n(w * 0.84 + 2)}"`) : `stroke="${T.d2}" stroke-width="${n(w * 0.9)}"`}/>` + trace(A[0], f, trait(0.22)) + trace(A[1], mix(f, T.d2, 0.28), trait(0.22)) + trace(e, T.l1, ` opacity="${sombre ? 0.4 : 0.8}"`);
}
/** Lock ou vanille : mèche ronde, bords irréguliers, sillons en biais. serre : écart entre les tours. */
export function torsade(d, w, c, trait, sombre, serre = 0.78) {
  const T = tons(c), h = w / 2, p = w * serre, pts = parcours(d, p), G = [], D = [];
  let o = '', e = '';
  pts.forEach((q, i) => {
    const [x, y, dx, dy] = q, k = h * (i === pts.length - 1 ? 0.62 : 1) * (0.95 + 0.09 * Math.sin(i * 2.1 + x)), v = h * (i === pts.length - 1 ? 0.62 : 1) * (0.95 + 0.09 * Math.cos(i * 1.7 + x)), P = repere(q);
    G.push([x + dy * k, y - dx * k]);
    D.push([x - dy * v, y + dx * v]);
    if (!i) return;
    o += `M${P(h * 0.92, -p * 0.5)}C${P(h * 0.4, -p * 0.1)} ${P(-h * 0.4, p * 0.1)} ${P(-h * 0.88, p * 0.02)}C${P(-h * 0.3, p * 0.42)} ${P(h * 0.5, p * 0.24)} ${P(h * 0.92, -p * 0.5)}Z`;
    e += `M${P(h * 0.6, -p * 0.72)}C${P(h * 0.1, -p * 0.36)} ${P(-h * 0.3, -p * 0.24)} ${P(-h * 0.66, -p * 0.28)}C${P(-h * 0.3, -p * 0.56)} ${P(h * 0.1, -p * 0.72)} ${P(h * 0.6, -p * 0.72)}Z`;
  });
  const q = pts[pts.length - 1], P = repere(q), f = sombre ? T.d1 : c;
  return trace(`${lisse(G, false)}C${P(-h * 0.5, h * 0.8)} ${P(h * 0.4, h * 0.95)} ${n(D[D.length - 1][0])} ${n(D[D.length - 1][1])}${lisse(D.reverse(), false, 'L')}Z`, f, trait(0.7)) + trace(o, T.d2, ' opacity=".6"') + trace(e, T.l1, ` opacity="${sombre ? 0.4 : 0.8}"`);
}

// ---------- Dégradé (taper) : dessus texturé, côtés fondus ----------
function fade(c, o) {
  const { u, trait } = o, { d1, d2, l1, l2 } = tons(c);
  const dessus = 'M-29.6 -29.6C-33.4 -35.4 -34.2 -44.6 -29.8 -50.4C-28.2 -55.4 -22.6 -59.6 -17 -59.2C-13.4 -64 -5.6 -65.8 -0.6 -62.8C4.4 -66.6 12.8 -65.6 16.4 -61.2C22.2 -61.6 28.4 -57 29.4 -51.4C33.8 -46.2 33.4 -36 29.8 -29.4C28.8 -32.6 27 -34.6 24.4 -35.8C22.6 -33.8 19.4 -33.4 16.8 -35C14.4 -32.6 10.2 -32.4 7.4 -34.8C4.8 -32 0 -31.8 -3 -34.6C-6 -32.2 -10.6 -32.4 -13 -35.2C-16 -33.2 -19.8 -33.6 -22.2 -35.8C-25.4 -34.8 -28 -32.8 -29.6 -29.6Z';
  return {
    ombre: 'M-42 -62H42V-20C36 -26 30 -30.4 24 -31C19 -28.6 13 -28.4 8 -30.2C2 -27.4 -5 -27.6 -11 -30.4C-17 -28.6 -23 -29.2 -28 -31C-34 -29 -38 -25 -42 -20Z',
    front: tempes(u, d1, 5, -36) + degrade(`${u}hf`, -24, -62, 22, -30, [[0, mix(c, l1, 0.85)], [0.42, c], [1, d1]]) + trace(dessus, `url(#${u}hf)`, trait(0.4))
      // Ombre profonde à la racine et côté droit
      + trace('M30 -30C33 -38 33 -46 29 -51C27.6 -45 24 -39 17 -35.4C20 -33.6 22.8 -34 24.4 -35.8C27 -34.6 28.8 -32.6 30 -30Z', d2, ' opacity=".5"')
      + L([[-26.5, -34.6, -31, -47, -17.5, -57.6, 3.8, d1], [-17.5, -34.6, -22, -50, -2.5, -61.4, 4.2, d1], [-8, -33.6, -10, -51, 13.6, -60, 4.4, d1], [2, -33.4, 2.6, -50, 24.6, -55.6, 4.2, d1], [12, -34, 14, -47, 30, -46.6, 3.8, d2, 0.8], [21.4, -34.8, 24, -42, 31, -37, 3, d2, 0.8]])
      + L([[-23, -36.6, -27, -48.6, -11.6, -59.2, 2.2, l1], [-13.4, -36, -16.6, -50.6, 4.6, -61.4, 2.4, l1], [-3.2, -35.6, -3.8, -50.8, 18.4, -58.4, 2.3, l1], [7.4, -36.2, 8.6, -48.8, 26.6, -51.4, 2, l1, 0.8]])
      + L([[-21, -44, -21.6, -53.4, -9.6, -60, 1.5, l2, 0.9], [-9.6, -47, -9, -56.6, 6, -61.8, 1.4, l2, 0.8], [1.4, -47, 4, -55, 14.6, -58.6, 1.1, l2, 0.6]])
      + silhouette(dessus.split('C28.8 -32.6')[0], trait)
      // Petites mèches libres sur la ligne du front
      + L([[-24, -36, -26.6, -33, -25.4, -29.6, 1.3, c], [-9.4, -34.6, -11.4, -31.6, -9.6, -28.8, 1.2, c], [8, -35, 6.4, -31.6, 8.6, -29.2, 1.2, c], [19.6, -35.4, 20.8, -32.4, 19.6, -30, 1.1, d1]]),
  };
}

// ---------- Long ondulé, raie sur le côté (b : longueur des versions courtes) ----------
function long(c, o) {
  const { u, trait } = o, { d1, d2, l1, l2 } = tons(c), b = o.court, k = b ? (b + 4) / 84 : 1, Y = (y) => n(y > 8 ? 8 + (y - 8) * k : y);
  const dos = `M-2 -56C-34 -59 -42 -36 -40 -8C-38.4 ${Y(14)} -46.6 ${Y(28)} -47 ${Y(46)}C-49.4 ${Y(60)} -53 ${Y(72)} -46 ${Y(85)}C-41 ${Y(92)} -33 ${Y(90)} -29 ${Y(86)}C-23 ${Y(93)} -13 ${Y(94)} -7 ${Y(89)}C0 ${Y(94)} 11 ${Y(94)} 17 ${Y(88)}C24 ${Y(93)} 36 ${Y(92)} 43 ${Y(84)}C52 ${Y(74)} 45 ${Y(62)} 47 ${Y(46)}C49 ${Y(30)} 38.6 ${Y(16)} 40 -6C42 -36 32 -59 -2 -56Z`;
  const G = `M-8.6 -56.6C-29 -62.6 -44.4 -44.6 -42.4 -18.6C-41.2 -2 -44 ${Y(9)} -48 ${Y(22)}C-52.4 ${Y(37)} -45 ${Y(47)} -49.6 ${Y(61)}C-54 ${Y(72)} -47 ${Y(84)} -36 ${Y(87)}C-29 ${Y(82)} -25 ${Y(73)} -31 ${Y(61)}C-35.6 ${Y(51)} -24.6 ${Y(41)} -30.4 ${Y(28)}C-34.2 ${Y(19)} -33.6 11 -33.4 5C-33.6 -7 -29.6 -18 -21 -25.6C-14.8 -31.2 -10 -38.6 -6.2 -47.4C-6 -51 -7 -54 -8.6 -56.6Z`;
  const D = `M-9.6 -55.6C0 -65.4 30.6 -63.6 38.8 -40.6C44 -25.6 40.6 -9.6 42 3.6C43 ${Y(17)} 50.6 ${Y(27)} 48.4 ${Y(43)}C46.6 ${Y(55)} 53 ${Y(64)} 47.6 ${Y(77)}C43.6 ${Y(87)} 35 ${Y(88)} 30.4 ${Y(81)}C36.6 ${Y(72)} 26.6 ${Y(61)} 31.4 ${Y(48)}C36 ${Y(37)} 28.6 ${Y(26)} 33.8 8C33.4 -4.6 31 -15.4 22 -23.2C10 -29.6 -3.4 -37.6 -9.6 -55.6Z`;
  return {
    ombre: 'M-42 -60H42V18C36 4 32.6 -8 22 -18.6C10 -25 0 -30.6 -5 -40.6C-13 -25 -27 -18.6 -29.6 18H-42Z', oreilles: false,
    back: degrade(`${u}hb`, 0, -20, 0, Y(90), [[0, d2], [0.45, d1], [1, mix(c, d1, 0.55)]]) + trace(dos, `url(#${u}hb)`, trait(1))
      + L([[-25, Y(20), -33, Y(52), -26, Y(87), 4.4, d2, 0.75], [-12, Y(30), -17, Y(60), -10, Y(88), 3.4, d2, 0.6], [5, Y(30), 8, Y(60), 3, Y(90), 3.4, d2, 0.6], [21, Y(20), 29, Y(52), 21, Y(87), 4.4, d2, 0.75], [-19, Y(44), -24, Y(66), -18, Y(86), 1.6, l1, 0.45], [12, Y(44), 17, Y(66), 12, Y(86), 1.6, l1, 0.4]]),
    front: degrade(`${u}hg`, -46, -40, -22, Y(60), [[0, mix(c, l1, 0.9)], [0.4, c], [1, mix(c, d1, 0.7)]]) + degrade(`${u}hd`, -4, -58, 44, Y(64), [[0, mix(c, l1, 0.9)], [0.34, c], [1, d1]])
      + trace(G, `url(#${u}hg)`, trait(0.4)) + trace(D, `url(#${u}hd)`, trait(0.4))
      // Grandes ondulations sombres
      + L([[-9, -54, -38, -44, -36.6, -6, 4, d1], [-37, -10, -35, Y(16), -42, Y(38), 3.6, d1], [-40, Y(32), -33, Y(50), -41, Y(70), 3.6, d1], [-40, Y(62), -45, Y(74), -38, Y(84), 2.4, d2, 0.8],
        [-8, -54, 16, -42, 32, -14, 4.6, d1], [-7, -55, 26, -54, 37, -18, 3.6, d1], [36, -14, 33, Y(14), 42, Y(36), 4, d1], [40, Y(30), 34, Y(50), 43, Y(70), 4, d2, 0.75], [41, Y(60), 45, Y(74), 37, Y(84), 2.6, d2, 0.8]])
      // Mèches claires qui suivent la même vague
      + L([[-12, -54, -38, -48, -40, -14, 2.2, l1], [-40.6, -6, -40, Y(12), -46, Y(28), 1.9, l1], [-47, Y(26), -42, Y(44), -46.4, Y(60), 2, l1], [-35, Y(40), -32, Y(54), -35, Y(70), 1.5, l1, 0.7],
        [-6, -56.4, 24, -58, 36.4, -28, 2.6, l1], [2, -49, 22, -40, 32.6, -20, 1.7, l1, 0.8], [39, -8, 38.6, Y(12), 45, Y(30), 1.8, l1], [46.6, Y(32), 42, Y(48), 47, Y(62), 1.9, l1, 0.85]])
      // Reflet du dessus du crâne
      + halo(`${u}hr`, -20, -49, 17, 8, l2, 0.6, -38) + halo(`${u}hs`, 18, -51, 18, 7, l2, 0.55, 30)
      + L([[-14, -55, -30, -50, -37, -32, 1.1, l2, 0.8], [-3, -57.6, 14, -60, 27, -48, 1.2, l2, 0.8]])
      + silhouette(G.split(` -36 ${Y(87)}`)[0] + ` -36 ${Y(87)}`, trait) + silhouette(D.split(` 30.4 ${Y(81)}`)[0] + ` 30.4 ${Y(81)}`, trait)
      // Raie et mèches libres
      + meche(-8.8, -56.6, -8.4, -50, -5.4, -44.6, 1.1, d2, 0.7) + L([[-33.4, 2, -30.6, Y(18), -33, Y(32), 0.9, c], [33.6, 0, 30.6, Y(16), 33, Y(30), 0.9, d1], [-47.6, Y(60), -54, Y(70), -50.6, Y(80), 1, c], [47, Y(62), 54, Y(70), 51, Y(79), 1, d1]]),
  };
}

// ---------- Boucles : anglaises et volumes dessinés à la courbe, jamais au cercle ----------
const VOL = [[-1, -0.08], [-1.04, -0.74, -0.4, -1.1, 0.22, -1], [0.84, -0.92, 1.14, -0.32, 1, 0.24], [0.88, 0.82, 0.3, 1.06, -0.24, 0.96], [-0.76, 0.86, -0.98, 0.44, -1, -0.08]];
const VOLUTE = [[-0.66, 0.34], [-0.86, -0.26, -0.3, -0.8, 0.26, -0.64], [0.78, -0.48, 0.78, 0.22, 0.3, 0.42], [0.02, 0.5, -0.2, 0.28, -0.1, 0.04], [0.06, 0.24, 0.3, 0.16, 0.32, -0.08], [0.32, -0.36, -0.02, -0.46, -0.28, -0.26], [-0.52, -0.06, -0.5, 0.2, -0.66, 0.34]];
const ECLAT = [[-0.62, -0.42], [-0.4, -0.88, 0.12, -1, 0.5, -0.72], [0.14, -0.8, -0.3, -0.7, -0.62, -0.42]];
const FOND = [[-0.94, 0.16], [-0.6, 0.62, 0.2, 0.8, 0.96, 0.3], [0.8, 0.84, 0.28, 1.04, -0.24, 0.94], [-0.7, 0.84, -0.9, 0.5, -0.94, 0.16]];
const poser = (F, x, y, r, a, m) => {
  const C = Math.cos(a), S = Math.sin(a), p = (i, q) => `${n(x + (q[i] * m * C - q[i + 1] * S) * r)} ${n(y + (q[i] * m * S + q[i + 1] * C) * r)}`;
  return `M${p(0, F[0])}` + F.slice(1).map((q) => `C${p(0, q)} ${p(2, q)} ${p(4, q)}`).join('') + 'Z';
};
/** pts : [x, y, rayon]. Trois tons par boucle ; assombrit celles du côté droit. */
export function boucles(pts, c, trait) {
  const { d1, d2, l1 } = tons(c), ici = (F, f) => pts.map(([x, y, r], i) => [poser(F, x, y, r, Math.sin(i * 2.4) * 0.9, i % 2 ? 1 : -1), x, i]).map(f).join('');
  const bord = trait(1) ? `<g fill="${d1}"${trait(1.5)}>${ici(VOL, ([d]) => `<path d="${d}"/>`)}</g>` : '';
  return bord + pts.map(([x, y, r], i) => {
    const a = Math.sin(i * 2.4) * 0.9, m = i % 2 ? 1 : -1, droite = x > 14, f = droite ? mix(c, d1, 0.5) : i % 3 === 1 ? mix(c, d1, 0.25) : c;
    return trace(poser(VOL, x, y, r, a, m), f) + trace(poser(FOND, x, y, r, 0, 1), d1, ' opacity=".7"') + trace(poser(VOLUTE, x, y, r, a, m), droite ? d2 : d1) + trace(poser(ECLAT, x, y, r, a * 0.4, 1), l1, ` opacity="${droite ? 0.6 : 1}"`);
  }).join('');
}
/** Anglaise : une mèche souple qui ondule, traversée par les tours de la spirale, plus fine vers la pointe. */
function anglaise(x0, y0, x1, y1, r, c, g, T, trait) {
  const { d1, d2, l1 } = T, droite = x0 > 0, tours = Math.max(3, Math.round((y1 - y0) / (r * 1.35))), N = tours * 2, G = [], D = [];
  const pt = (t) => [x0 + (x1 - x0) * t + Math.sin(t * 5 + g * 1.9) * r * 0.34, y0 + (y1 - y0) * t, r * Math.min(1, 0.5 + t * 4) * (1 - t * t * 0.4)];
  for (let i = 0; i <= N; i++) {
    const [x, y, w] = pt(i / N), b = i % 2 ? 1.04 : 0.9; // renflement à chaque tour, décalé d'un bord à l'autre
    G.push([x - w * b, y]);
    D.push([x + w * (1.94 - b), y]);
  }
  const [xp, yp, wp] = pt(1), forme = `${lisse(G, false)}C${n(xp - wp * 0.9)} ${n(yp + wp * 0.9)} ${n(xp + wp * 0.1)} ${n(yp + wp * 1.5)} ${n(xp + wp * 0.5)} ${n(yp + wp * 0.9)}${lisse(D.reverse(), false, 'L')}Z`;
  let ombres = '', eclats = '';
  for (let i = 0; i < tours; i++) {
    const [x, y, w] = pt((i + 0.62) / tours), h = ((y1 - y0) / tours) * 0.5;
    // Creux entre deux tours : lame fine à gauche, large à droite
    ombres += `M${n(x - w * 0.88)} ${n(y - h * 0.6)}C${n(x - w * 0.4)} ${n(y - h * 0.1)} ${n(x + w * 0.4)} ${n(y + h * 0.1)} ${n(x + w * 0.9)} ${n(y - h * 0.3)}C${n(x + w * 0.92)} ${n(y + h * 0.4)} ${n(x - w * 0.1)} ${n(y + h * 0.8)} ${n(x - w * 0.88)} ${n(y - h * 0.6)}Z`;
    eclats += `M${n(x - w * 0.8)} ${n(y - h * 1.25)}C${n(x - w * 0.46)} ${n(y - h * 0.62)} ${n(x + w * 0.24)} ${n(y - h * 0.36)} ${n(x + w * 0.74)} ${n(y - h * 0.62)}C${n(x + w * 0.2)} ${n(y - h * 0.86)} ${n(x - w * 0.4)} ${n(y - h * 1.18)} ${n(x - w * 0.8)} ${n(y - h * 1.25)}Z`;
  }
  return trace(forme, droite ? mix(c, d1, 0.35) : c, trait(0.8)) + trace(ombres, droite ? d2 : d1, ' opacity=".9"') + trace(eclats, l1, ` opacity="${droite ? 0.7 : 0.95}"`);
}
function bouclesLongues(c, o) {
  const { trait } = o, T = tons(c), sombre = { ...T, l1: mix(c, T.l1, 0.5) }, f = mix(c, T.d1, 0.4);
  const A = (l, coul, t) => l.map(([a, b, d, e, r], i) => anglaise(a, b, d, e, r, coul, i, t, trait)).join('');
  const arriere = [[-39, -24, -53, 60, 10.5], [39, -24, 52, 62, 10.5], [-30, -10, -38, 78, 10], [30, -10, 38, 74, 10], [-13, 24, -15, 78, 10], [13, 24, 14, 80, 10]];
  const devant = [[-36, -36, -47, 46, 9.4], [37, -36, 47.6, 42, 9.4], [-32.4, -30, -36, 64, 8], [33, -30, 37, 60, 8]];
  const dessus = [[35, -30, 8.6], [-34.6, -31, 8.8], [29, -42, 9.2], [-28, -43.4, 9.6], [19, -50.4, 9.6], [-17.4, -52, 9.8], [7.6, -55.6, 9.8], [-5.2, -56.4, 9.6], [25.6, -33.6, 7.2], [-25, -35, 7.4], [13.6, -41.4, 7.8], [-12.6, -42.6, 8], [1, -46, 8]];
  return {
    ombre: 'M-42 -60H42V22C36 6 33 -8 27 -20C22 -28 12 -33 2 -36C-10 -34 -22 -29 -27 -20C-33 -8 -36 6 -42 22Z', oreilles: false,
    back: trace('M0 -56C-38 -58 -50 -22 -48 14C-50 34 -54 50 -46 66C-30 78 30 78 46 66C54 50 50 34 48 14C50 -22 38 -58 0 -56Z', T.d2) + A(arriere, f, sombre),
    front: A(devant, c, T) + boucles(dessus, c, trait),
  };
}
function bouclesCourtes(c, o) {
  const T = tons(c), pts = [[-32.6, -22, 6.6], [33, -22, 6.6], [-34.4, -33.4, 8.2], [35, -33, 8.2], [29.4, -45.6, 9.2], [-28.6, -46, 9.4], [18.4, -55, 9.8], [-16.4, -56.4, 10], [1.4, -59.6, 10.2], [23.4, -35.4, 8], [-22.6, -36.4, 8.2], [9.6, -40.6, 8.6], [-8, -41.4, 8.6], [0.6, -50, 8]];
  return { ombre: 'M-42 -62H42V-15C34 -23 30 -26 24 -26.4C18 -29.6 14 -30.4 8 -30.4C2 -28.6 -6 -28.8 -10 -31C-16 -27.4 -22 -27.4 -26 -26C-32 -25 -36 -21 -42 -15Z', front: tempes(o.u, T.d1, 4, -26) + boucles(pts, c, o.trait) };
}

export const COIFFURES = { fade, long, bouclesl: bouclesLongues, boucles: bouclesCourtes };

// ---------- Casquette : six panneaux cousus, visière bombée ----------
export function casquette(u, trait, c = '#2b3456', v = '#b8503f') {
  const cd = mix(c, '#0a0614', 0.4), cdd = mix(c, '#0a0614', 0.66), cl = mix(c, '#fff1dc', 0.2), vd = mix(v, '#1c0712', 0.42), vl = mix(v, '#ffe2bd', 0.34);
  const dome = 'M-37.8 -22.6C-41.4 -42.4 -30.6 -64.6 -2.4 -66.4C27.4 -67.6 41.6 -44.6 37.8 -22.6C28 -32.8 14 -36.2 0 -36.2C-14 -36.2 -28 -32.8 -37.8 -22.6Z';
  return degrade(`${u}cd`, -28, -60, 34, -28, [[0, cl], [0.38, c], [1, cd]]) + degrade(`${u}cv`, -8, -36, 6, -13, [[0, vl], [0.4, v], [1, mix(v, vd, 0.6)]])
    + trace(dome, `url(#${u}cd)`, trait(1))
    + trace('M9 -65.6C30 -62 41 -43 37.8 -22.6C33.4 -27.2 28 -30.4 22.4 -32.6C27 -43 22.4 -57 9 -65.6Z', cdd, ' opacity=".42"')
    // Panneaux, surpiqûres et œillets
    + ligne('M-1.6 -65.8C-3 -56 -3 -46 -1.4 -36.4M-5.4 -65.4C-19.4 -59 -25.4 -46 -24.6 -31.8M2.6 -65.6C18.4 -59.4 24.6 -46 24.2 -31.6', cdd, 0.9, ' opacity=".85"')
    + ligne('M-3.8 -62C-5 -54 -5 -46 -3.6 -38M-9 -62C-20.6 -55.4 -27 -45 -26.8 -32.8M.8 -62C-.4 -54 -.4 -46 .6 -38', cl, 0.6, ' opacity=".7" stroke-dasharray="1.6 1.4"')
    + ligne('M-15.6 -54.6C-15 -55.8 -13.2 -55.6 -13 -54.2C-13 -53 -14.8 -52.6 -15.6 -54.6ZM14.6 -54.2C15 -55.6 17 -55.6 17.2 -54.2C17 -52.8 15 -52.8 14.6 -54.2Z', cdd, 0.9)
    + halo(`${u}ch`, -18, -55, 13, 7, '#fff1dc', 0.24, -34)
    // Broderie : le Y de Destino (une route qui se sépare)
    + ligne('M-6.4 -51.4C-5.6 -47.6 -2.4 -46.6 0 -44.2C2.2 -46.8 5.6 -47.6 6.2 -51.6M0 -44.2C-.4 -42 -.4 -41 0 -39.4', mix(v, '#ffe2bd', 0.5), 2.3) + ligne('M-6.6 -52.2C-5.8 -48.4 -2.6 -47.4 -.2 -45', '#fff1dc', 0.6, ' opacity=".7"')
    + trace('M-3.2 -65.6C-3 -68.2 2.6 -68.4 3 -65.8C2.2 -64 -2.4 -64 -3.2 -65.6Z', v, trait(0.8)) + ligne('M-1.8 -66.6C-.8 -67.2 .4 -67.2 1.2 -66.8', vl, 0.7)
    // Visière : dessous sombre, dessus bombé, double surpiqûre
    + trace('M-38 -23C-41.6 -17.6 -43 -12.8 -39.4 -11.6C-34 -10.4 -28 -15 -18.6 -16.8C-7 -18.8 7 -18.8 18.6 -16.8C28 -15 34 -10.4 39.4 -11.6C43 -12.8 41.6 -17.6 38 -23Z', vd, trait(1))
    + trace('M-37.8 -23.4C-28.6 -33.6 -14 -37.2 0 -37.2C14 -37.2 28.6 -33.6 37.8 -23.4C41.4 -18.4 42.4 -14.6 39.6 -14C34 -13.4 27.6 -17.8 18.4 -19.4C7 -21.4 -7 -21.4 -18.4 -19.4C-27.6 -17.8 -34 -13.4 -39.6 -14C-42.4 -14.6 -41.4 -18.4 -37.8 -23.4Z', `url(#${u}cv)`)
    + trace('M14 -36.4C24.6 -34.4 32 -30 37.8 -23.4C41.4 -18.4 42.4 -14.6 39.6 -14C34 -13.4 27.6 -17.8 18.4 -19.4C20.6 -25 19.4 -31.4 14 -36.4Z', vd, ' opacity=".36"')
    + ligne('M-36.8 -20.8C-27 -30 -13 -33 0 -33C13 -33 27 -30 36.8 -20.8M-37 -17.6C-27.4 -25.8 -13 -28.6 0 -28.6C13 -28.6 27.4 -25.8 37 -17.6', vd, 0.8, ' opacity=".7" stroke-dasharray="2 1.5"')
    + trace('M-31 -25.4C-22 -32.2 -12 -34.8 -2 -35.2C-12 -32.4 -21.6 -28.8 -30 -22.6C-31.2 -23 -31.6 -24.4 -31 -25.4Z', '#fff1dc', ' opacity=".26"');
}
