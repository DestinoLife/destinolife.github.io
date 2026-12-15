// Vêtements « illustration » (2e génération) : courbes de Bézier, trois tons, coutures, cols en volume, plis de tension.
// Chaque pièce garde la charpente de corps.js : elle se superpose donc avec toutes les autres. Lumière en haut à gauche.
// K : { C (charpente), c, cs, cl (base, ombre, lumière), u, y (ourlet), piece, jeune, fin (trait fin) }.
import { mix, n, meche, trace, ligne, degrade, lumiere } from './outils.js';

export const L = (t) => t.map((a) => meche(...a)).join('');
export const deux = (f) => f(-1) + f(1);
/** Trait fin des détails internes (0,8) : encre en mode contour, ombre du tissu sinon. */
export const traitFin = (BD, cs) => (d, op = 0.85, w = 0.8) => ligne(d, BD || mix(cs, '#0a0614', 0.25), w, ` opacity="${op}"`);
export const surpiqure = (d, c, op = 0.75) => ligne(d, c, 0.7, ` opacity="${op}" stroke-dasharray="2 1.4"`);
/** Bouton galbé : pastille, bord et petit éclat. */
export const bouton = (x, y, r, f, bord, cl = '#ffffff') => trace(`M${n(x - r)} ${n(y)}C${n(x - r)} ${n(y - r * 1.34)} ${n(x + r)} ${n(y - r * 1.34)} ${n(x + r)} ${n(y)}C${n(x + r)} ${n(y + r * 1.34)} ${n(x - r)} ${n(y + r * 1.34)} ${n(x - r)} ${n(y)}Z`, f, ` stroke="${bord}" stroke-width=".5"`) + ligne(`M${n(x - r * 0.5)} ${n(y - r * 0.4)}C${n(x - r * 0.2)} ${n(y - r * 0.75)} ${n(x + r * 0.2)} ${n(y - r * 0.75)} ${n(x + r * 0.5)} ${n(y - r * 0.4)}`, cl, 0.5, ' opacity=".7"');
/** Modelé doux d'une pièce : lumière à gauche, ombre à droite, limité à son contour. */
export const modele = (id, contours, x0, x1, cl, cs, dedans = '', fs = 0.5) => `${degrade(`${id}g`, x0, -270, x1, -210, [[0, cl, 0.5], [0.34, cl, 0], [0.6, cs, 0], [1, cs, fs]])}<clipPath id="${id}c">${contours.map((d) => `<path d="${d}"/>`).join('')}</clipPath><g clip-path="url(#${id}c)">${dedans}${contours.map((d) => trace(d, `url(#${id}g)`)).join('')}</g>`;
// Bord-côte : bande galbée et côtes légèrement courbes
export const bordCote = (w, y, c, cs, fin) => trace(`M${n(-w)} ${n(y - 8)}C${n(-w * 0.5)} ${n(y - 3.4)} ${n(w * 0.5)} ${n(y - 3.4)} ${n(w)} ${n(y - 8)}C${n(w + 0.6)} ${n(y - 4)} ${n(w)} ${n(y - 1)} ${n(w - 1.6)} ${n(y + 1)}C${n(w * 0.5)} ${n(y + 6)} ${n(-w * 0.5)} ${n(y + 6)} ${n(-w + 1.6)} ${n(y + 1)}C${n(-w)} ${n(y - 1)} ${n(-w - 0.6)} ${n(y - 4)} ${n(-w)} ${n(y - 8)}Z`, mix(c, cs, 0.4))
  + ligne([-0.9, -0.78, -0.66, -0.54, -0.42, -0.3, -0.18, -0.06, 0.06, 0.18, 0.3, 0.42, 0.54, 0.66, 0.78, 0.9].map((k) => `M${n(k * w)} ${n(y - 3.6 - Math.abs(k) * 3.2)}C${n(k * w + k)} ${n(y - 1.6 - Math.abs(k) * 2.6)} ${n(k * w + k * 0.6)} ${n(y + 1 - Math.abs(k) * 2)} ${n(k * w * 0.99)} ${n(y + 3.4 - Math.abs(k) * 2.6)}`).join(''), cs, 0.9, ' opacity=".75"')
  + fin(`M${n(-w)} ${n(y - 8)}C${n(-w * 0.5)} ${n(y - 3.4)} ${n(w * 0.5)} ${n(y - 3.4)} ${n(w)} ${n(y - 8)}`, 0.7);

// ---------- Manches : creux du coude, tension vers l'épaule, tassement au poignet, emmanchure ----------
export const plisManche = (a, w, cs, cl, i) => {
  const [e, h, b, g, q] = a, s = i ? 1 : -1;
  return L([[b[0] - s * w[2] * 0.95, b[1] - 1, b[0] - s, b[1] + 4.6, b[0] + s * w[2] * 0.7, b[1] - 1.6, 1.8, cs, 0.8], [b[0] - s * w[2] * 0.9, b[1] + 3.6, b[0], b[1] + 8.6, b[0] + s * w[2] * 0.45, b[1] + 5.2, 1.4, cs, 0.65], [b[0] - s * w[2] * 0.8, b[1] - 5, b[0] - s, b[1] - 6, b[0] + s * w[2] * 0.5, b[1] - 11, 1.3, cs, 0.55],
    [g[0] + w[3] * 0.8, g[1] + 8, g[0], g[1] + 12, g[0] - w[3] * 0.6, g[1] + 9, 1.2, cs, 0.55], [q[0] - w[4] * 0.9, q[1] - 11, q[0], q[1] - 7.4, q[0] + w[4] * 0.8, q[1] - 11.4, 1.2, cs, 0.6]])
    + meche(e[0] - w[0] * 0.34, e[1] - 2, h[0] - w[1] * 0.74, h[1] - 6, b[0] - w[2] * 0.5, b[1] - 9, 1.7, cl, i ? 0.22 : 0.5);
};
// Le trait du bras s'effile en remontant vers l'épaule, comme une couture
export const emmanchure = (a, w, s, BD, cs) => {
  const x = a[0][0], y = a[0][1], r = w[0], X = (k) => n(x - s * k);
  return trace(`M${X(r + 0.12)} ${n(y + 9.2)}C${X(r * 0.98)} ${n(y + 3)} ${X(r * 0.84)} ${n(y - 2)} ${X(r * 0.64)} ${n(y - r * 0.66)}C${X(r * 0.76)} ${n(y - 1)} ${X(r * 0.94 - 1)} ${n(y + 4)} ${X(r - 1.5)} ${n(y + 11)}Z`, BD || mix(cs, '#0a0614', 0.1), BD ? '' : ' opacity=".5"');
};
/** Bas de manche galbé : bord-côte (côtes) ou poignet boutonné. */
export const basManche = (f, q, w, c, cs, piece, fin, cote) => {
  const l = Math.hypot(q[0] - f[0], q[1] - f[1]) || 1, d = [(q[0] - f[0]) / l, (q[1] - f[1]) / l], P = (o, k, v) => `${n(o[0] - d[1] * k + d[0] * v)} ${n(o[1] + d[0] * k + d[1] * v)}`;
  return piece([`M${P(f, -w, -0.6)}C${P(f, -w * 0.4, 1.4)} ${P(f, w * 0.4, 1.4)} ${P(f, w, -0.6)}C${P(f, w + 0.7, l * 0.4)} ${P(q, w + 0.3, -l * 0.2)} ${P(q, w - 0.5, -0.2)}C${P(q, w * 0.4, 1.9)} ${P(q, -w * 0.4, 1.9)} ${P(q, -w + 0.5, -0.2)}C${P(q, -w - 0.3, -l * 0.2)} ${P(f, -w - 0.7, l * 0.4)} ${P(f, -w, -0.6)}Z`], c, 2.2)
    + (cote ? ligne([-0.66, -0.36, -0.06, 0.24, 0.54, 0.8].map((k) => `M${P(f, k * w, 1.8)}C${P(f, k * w + 0.4, l * 0.5)} ${P(q, k * w + 0.4, -l * 0.3)} ${P(q, k * w, -0.2)}`).join(''), cs, 0.9, ' opacity=".7"')
      : surpiqure(`M${P(f, -w + 1, 1.2)}C${P(f, -w * 0.4, 2.8)} ${P(f, w * 0.4, 2.8)} ${P(f, w - 1, 1.2)}`, cs, 0.6) + trace(`M${P(q, 1.2, -3.4)}C${P(q, 1.2, -5.2)} ${P(q, 3.6, -5.2)} ${P(q, 3.6, -3.4)}C${P(q, 3.6, -1.6)} ${P(q, 1.2, -1.6)} ${P(q, 1.2, -3.4)}Z`, mix(cs, '#0a0614', 0.1), ' opacity=".7"'));
};
export const boutonsManche = (q, w, cs, cl) => [0, 1, 2].map((k) => { const x = q[0] + w * 0.35, y = q[1] - 3 - k * 3.2; return `<path d="M${n(x - 1)} ${n(y)}C${n(x - 1)} ${n(y - 1.3)} ${n(x + 1)} ${n(y - 1.3)} ${n(x + 1)} ${n(y)}C${n(x + 1)} ${n(y + 1.3)} ${n(x - 1)} ${n(y + 1.3)} ${n(x - 1)} ${n(y)}Z" fill="${mix(cs, '#0a0614', 0.4)}" stroke="${cl}" stroke-width=".3"/>`; }).join('');

// ---------- Sweat à capuche ----------
export function hoodie(K, contour) {
  const { C, c, cs, cl, u, y, fin, jeune } = K, { sh, ch, wa, hi, nk } = C, w = Math.max(ch, hi * 0.99, wa) + 4.4, p = ch * 0.5, P = ch * 0.8;
  const fond = trace(`M${n(-nk - 13)} -290C${n(-nk - 13)} -262 -10 -248 1 -247C12 -248 ${n(nk + 14)} -262 ${n(nk + 14)} -290Z`, cs, ' opacity=".5"')
    + L([[ch, -241, 16, -232, 5, -219, 2.4, cs, 0.6], [ch, -230, 20, -222, 13, -209, 2, cs, 0.5], [-ch, -240, -18, -234, -9, -225, 2, cs, 0.4], [-w + 3, y - 10, -15, y - 17, -1, y - 10, 2, cs, 0.55], [w - 2, y - 11, 17, y - 21, 4, y - 14, 2.2, cs, 0.6], [w - 2, y - 22, 20, y - 28, 15, y - 25, 1.6, cs, 0.5], [-w + 3, y - 22, -20, y - 25, -16, y - 22, 1.4, cs, 0.4]])
    + trace(`M${n(-sh + 7)} -264C${n(-ch + 6)} -250 ${n(-ch + 4)} -232 ${n(-ch + 6)} -216C${n(-ch + 14)} -226 ${n(-ch + 16)} -248 ${n(-sh + 18)} -266Z`, cl, ` opacity="${jeune ? 0.3 : 0.42}"`);
  // Poche kangourou : ouvertures creusées, bord surpiqué
  const poche = `M${n(-p)} -211C${n(-p * 0.4)} -209 ${n(p * 0.4)} -209 ${n(p)} -211C${n(p + 2)} -205 ${n(P - 5)} ${n(y - 18)} ${n(P)} ${n(y - 10)}C${n(P)} ${n(y - 8)} ${n(P)} ${n(y - 6)} ${n(P - 0.6)} ${n(y - 4.6)}C${n(p)} ${n(y - 2)} ${n(-p)} ${n(y - 2)} ${n(-P + 0.6)} ${n(y - 4.6)}C${n(-P)} ${n(y - 6)} ${n(-P)} ${n(y - 8)} ${n(-P)} ${n(y - 10)}C${n(-P + 5)} ${n(y - 18)} ${n(-p - 2)} -205 ${n(-p)} -211Z`;
  return modele(`${u}ho`, [contour], -ch, ch + 6, cl, cs, fond)
    + degrade(`${u}pk`, -P, -211, P, y, [[0, mix(c, cl, 0.4)], [0.5, mix(c, cs, 0.08)], [1, mix(c, cs, 0.62)]])
    + `<g transform="translate(0 1.6)" opacity=".45">${trace(poche, cs)}</g>` + trace(poche, `url(#${u}pk)`)
    + trace(deux((s) => `M${n(s * (p + 0.6))} -208C${n(s * (p + 3))} -203 ${n(s * (P - 4))} ${n(y - 17)} ${n(s * (P - 0.4))} ${n(y - 10.4)}C${n(s * (P - 4))} ${n(y - 13)} ${n(s * (p + 1))} ${n(y - 20)} ${n(s * (p + 0.6))} -208Z`), mix(cs, '#0a0614', 0.4))
    + fin(poche, 0.8) + surpiqure(`M${n(-p + 1.4)} -208.6C${n(-p * 0.4)} -206.8 ${n(p * 0.4)} -206.8 ${n(p - 1.4)} -208.6`, cl) + L([[-p * 0.2, -207, 2, -198, p * 0.5, y - 8, 1.5, cs, 0.4], [p * 0.7, y - 14, 4, y - 10, -p * 0.5, y - 9, 1.3, cs, 0.4]])
    + bordCote(w + 0.2, y, c, cs, fin);
}
/** Capuche posée dans le dos : calque arrière, doublure sombre visible de chaque côté du cou. */
export function capucheDos(c, cs, nk, piece, fin) {
  return piece([`M${n(-nk - 15)} -270C${n(-nk - 19)} -287 ${n(-nk - 9)} -302 -1 -303C${n(nk + 8)} -303.6 ${n(nk + 19)} -289 ${n(nk + 15)} -270C${n(nk + 4)} -258 ${n(-nk - 4)} -258 ${n(-nk - 15)} -270Z`], mix(c, cs, 0.45))
    + trace(`M${n(-nk - 9.6)} -272C${n(-nk - 13)} -286 ${n(-nk - 5)} -298 0 -298.6C${n(nk + 5)} -298 ${n(nk + 13)} -286 ${n(nk + 9.6)} -272C${n(nk)} -264 ${n(-nk)} -264 ${n(-nk - 9.6)} -272Z`, mix(cs, '#0a0614', 0.45)) + fin(`M${n(-nk - 12.6)} -272C${n(-nk - 16)} -286 ${n(-nk - 8)} -299 -3 -300.6`, 0.5);
}
/** Capuche, calque avant : deux pans croisés sous le menton, œillets et cordons. */
export function capucheDevant(c, cs, cl, nk, u, piece) {
  const pan = (s, b) => `M${n(s * (nk + 14.6))} -272.6C${n(s * (nk + 15))} -284 ${n(s * (nk + 8))} -293 ${n(s * (nk - 1))} -296.4C${n(s * (nk - 1))} -286 ${n(s * (nk - 6))} -274 ${n(-s * 3)} ${n(-263 - b)}C${n(-s * 1.6)} ${n(-258 - b)} ${n(s)} ${n(-255.4 - b)} ${n(s * 4)} ${n(-254.6 - b)}C${n(s * (nk + 2))} -257 ${n(s * (nk + 11))} -263 ${n(s * (nk + 14.6))} -272.6Z`;
  const bord = (s, b) => `M${n(s * (nk + 1.6))} -294.6C${n(s * (nk + 1.6))} -284 ${n(s * (nk - 4))} -271.6 ${n(-s * 0.6)} ${n(-259.4 - b)}`;
  const anneau = (x, y, r) => `M${n(x - r)} ${y}C${n(x - r)} ${n(y - r * 1.35)} ${n(x + r)} ${n(y - r * 1.35)} ${n(x + r)} ${y}C${n(x + r)} ${n(y + r * 1.35)} ${n(x - r)} ${n(y + r * 1.35)} ${n(x - r)} ${y}Z`;
  const oeillet = (x, y) => trace(anneau(x, y, 1.5), '#c9c2b4') + trace(anneau(x, y, 0.7), '#2a2226');
  const cordon = (d, x, y) => ligne(d, mix(cs, '#0a0614', 0.3), 2.5, ' opacity=".5" transform="translate(.9 .9)"') + ligne(d, lumiere(c, 0.78), 1.7) + ligne(`M${x} ${y}C${n(x + 0.2)} ${n(y + 1.6)} ${n(x + 0.2)} ${n(y + 3)} ${n(x + 0.1)} ${n(y + 4.4)}`, '#8d8794', 2);
  return degrade(`${u}ca`, -nk - 14, -290, nk + 10, -260, [[0, mix(c, cl, 0.75)], [0.4, c], [1, mix(c, cs, 0.75)]])
    + piece([pan(1, 2)], mix(c, cs, 0.55), 2.4) + piece([pan(-1, 0)], `url(#${u}ca)`, 2.4)
    + L([[nk + 12, -274, nk + 2, -266, 4, -260, 1.6, cs, 0.8], [-nk - 11, -275, -nk, -266, -2, -259, 1.7, cs, 0.6], [-nk - 9, -283, -nk - 2, -272, -5, -263.6, 1.4, cl, 0.6]])
    + surpiqure(bord(-1, 0), cs, 0.9) + surpiqure(bord(1, 2), cs, 0.7) + oeillet(-6, -265.6) + oeillet(6.6, -266.4)
    + cordon('M-6 -265C-7.6 -257 -5.4 -250 -7 -242', -7, -242) + cordon('M6.6 -265.8C8.6 -258 6.6 -253 7.8 -246.6', 7.8, -246.6);
}

// ---------- Chemise ----------
export function chemise(K, contour, rentre) {
  const { C, c, cs, cl, u, y, fin, jeune, feminin } = K, { sh, ch, wa } = C;
  const fond = trace('M-24 -290C-20 -262 -7 -251 1 -250C9 -251 22 -262 25 -290Z', cs, ' opacity=".42"')
    + L([[ch, -240, 17, -234, 7, -222, 2, cs, 0.55], [-ch, -239, -19, -235, -11, -227, 1.8, cs, 0.45], [wa + 1, y - 3, 18, y - 11, 10, y - 20, 1.8, cs, 0.42], [wa, y - 14, 21, y - 19, 16, y - 25, 1.4, cs, 0.36], [-wa, y - 3, -17, y - 10, -10, y - 18, 1.7, cs, 0.4], [-wa + 1, y - 13, -21, y - 18, -17, y - 24, 1.3, cs, 0.34]])
    + trace(`M${n(-sh + 7)} -264C${n(-ch + 6)} -250 ${n(-ch + 4)} -232 ${n(-ch + 7)} -214C${n(-ch + 14)} -226 ${n(-ch + 16)} -248 ${n(-sh + 18)} -266Z`, cl, ' opacity=".45"');
  // Poitrine : deux ombres souples et un léger éclat, jamais un trait
  const buste = feminin && !jeune ? L([[-ch + 1, -243, -15, -228.6, -2.6, -236, 2.6, cs, 0.5], [2.6, -236, 15, -228, ch - 1, -243, 2.8, cs, 0.62]]) + trace('M-21 -250C-18 -254 -11 -254 -8.4 -249C-9 -243 -14 -240 -18 -242C-21 -244 -22 -247 -21 -250Z', cl, ' opacity=".24"') : '';
  const boutons = [-251, -238, -225, -212, -199, -186].filter((k) => k < y - 4).map((k) => `<path d="M-.4 ${k}C-.4 ${k - 1.9} 2.8 ${k - 1.9} 2.8 ${k}C2.8 ${k + 1.9} -.4 ${k + 1.9} -.4 ${k}Z" fill="${mix(c, '#ffffff', 0.5)}" stroke="${cs}" stroke-width=".6"/>${ligne(`M.7 ${k - 0.2}h.1M1.7 ${k - 0.2}h.1`, cs, 0.6)}`).join('');
  return modele(`${u}ch`, [contour], -ch, ch + 5, cl, cs, fond + buste)
    // Patte de boutonnage en relief
    + trace(`M4.8 -262C5.6 -240 5.4 -216 4.8 ${n(y + 3)}C6 ${n(y + 2.8)} 7 ${n(y + 2.4)} 7.6 ${y + 2}C7.4 -218 7.4 -240 4.8 -262Z`, cs, ' opacity=".45"')
    + fin(`M-2.8 -262C-2.4 -240 -2.6 -216 -2.8 ${n(y + 4)}M5 -262C5.6 -240 5.4 -216 5 ${n(y + 4)}`, 0.75) + surpiqure(`M-1.4 -258C-1 -240 -1.2 -216 -1.4 ${n(y + 3)}`, cs, 0.5) + boutons
    // Poche poitrine et empiècement d'épaule
    + (jeune || feminin ? '' : fin(`M${n(-ch * 0.72)} -247C${n(-ch * 0.6)} -246.4 ${n(-ch * 0.46)} -246.4 ${n(-ch * 0.34)} -247C${n(-ch * 0.33)} -243 ${n(-ch * 0.33)} -239 ${n(-ch * 0.35)} -235.6C${n(-ch * 0.46)} -233 ${n(-ch * 0.6)} -233 ${n(-ch * 0.71)} -235.6C${n(-ch * 0.73)} -239 ${n(-ch * 0.73)} -243 ${n(-ch * 0.72)} -247Z`, 0.55) + surpiqure(`M${n(-ch * 0.7)} -244.6C${n(-ch * 0.6)} -244 ${n(-ch * 0.46)} -244 ${n(-ch * 0.36)} -244.6`, cs, 0.6))
    + fin(`M${n(-sh + 5)} -268C${n(-sh + 12)} -264.6 ${n(-sh + 18)} -265 ${n(-sh + 21)} -268M${n(sh - 5)} -268C${n(sh - 12)} -264.6 ${n(sh - 18)} -265 ${n(sh - 21)} -268`, 0.4)
    + (rentre ? '' : surpiqure(`M${n(-wa)} ${n(y + 0.6)}C${n(-wa * 0.5)} ${n(y + 3)} ${n(wa * 0.5)} ${n(y + 3)} ${n(wa)} ${n(y + 0.6)}`, cs, 0.6));
}
/** Intérieur du col, derrière la nuque. */
export const colDos = (c, cs, nk, piece) => piece([`M${n(-nk - 3.4)} -279C${n(-nk - 3.4)} -289 ${n(-nk)} -296.4 0 -297C${n(nk)} -296.4 ${n(nk + 3.4)} -289 ${n(nk + 3.4)} -279Z`], mix(c, cs, 0.8), 2.4);
export function colChemise(c, cs, nk, piece, fin, cravate) {
  // Col fermé sur une cravate : pointes écartées ; col ouvert : pointes qui se rejoignent
  const b = -260.4, f = (s) => (cravate ? `M${n(s * (nk - 1))} -292.6C${n(s * (nk + 3.4))} -289 ${n(s * (nk + 6.4))} -282 ${n(s * (nk + 6.2))} -272.4C${n(s * (nk + 2))} -268.6 ${n(s * (nk - 1))} -264 ${n(s * 8.4)} -257.6C${n(s * 6.6)} -263.6 ${n(s * 4.4)} -269.6 ${n(s * 1.2)} -274.6C${n(s * (nk - 6))} -279 ${n(s * (nk - 2))} -285 ${n(s * (nk - 1))} -292.6Z` : `M${n(s * (nk - 1))} -292.6C${n(s * (nk + 3.4))} -289 ${n(s * (nk + 6.4))} -282 ${n(s * (nk + 6.2))} -272.4C${n(s * (nk - 1))} -268.6 ${n(s * (nk - 6))} -264.4 ${n(s * 3.4)} ${b}C${n(s * 2.4)} ${n(b - 3)} ${n(s * 1.6)} ${n(b - 5)} ${n(s * 1.2)} ${n(b - 7.4)}C${n(s * (nk - 7))} -275 ${n(s * (nk - 2))} -283 ${n(s * (nk - 1))} -292.6Z`);
  const haut = mix(c, '#ffffff', 0.22);
  return `<g transform="translate(1 2.4)" opacity=".34">${trace(f(-1) + f(1), cs)}</g>` + piece([f(1)], mix(haut, cs, 0.26), 2.2) + piece([f(-1)], haut, 2.2)
    + (cravate ? '' : surpiqure(deux((s) => `M${n(s * (nk + 4.6))} -273.4C${n(s * (nk - 1.4))} -270.4 ${n(s * (nk - 6))} -266.6 ${n(s * 4)} ${n(b - 2.4)}`), cs, 0.7) + fin(deux((s) => `M${n(s * (nk - 0.4))} -289C${n(s * (nk - 1.6))} -281 ${n(s * (nk - 6))} -273.6 ${n(s * 2)} ${n(b - 5.6)}`), 0.45));
}

// ---------- Blazer ----------
export function blazer(K, pans, g0, g1, bw, tw) {
  const { C, c, cs, cl, u, y, piece, fin } = K, { sh, ch, wa, nk } = C;
  const fond = trace(`M${n(ch * 0.52)} -266C${n(ch * 0.9)} -250 ${n(ch * 0.78)} -226 ${n(wa * 0.62)} -206C${n(wa * 0.7)} -192 ${n(bw * 0.66)} -180 ${n(bw * 0.6)} ${n(y + 6)}L${n(bw + 4)} ${n(y + 6)}V-270Z`, cs, ' opacity=".62"')
    + trace(`M${n(-sh + 5)} -266C${n(-ch + 2)} -250 ${n(-ch + 1)} -232 ${n(-tw + 5)} -210C${n(-tw + 12)} -224 ${n(-ch + 13)} -246 ${n(-sh + 16)} -268Z`, cl, ' opacity=".42"')
    // Tension autour du bouton, et sous les bras
    + L([[-1, -203.4, -14, -208.6, -tw + 5, -213, 1.9, cs, 0.75], [-1, -201, -13, -201.6, -tw + 4, -205, 1.6, cs, 0.6], [3, -203.4, 14, -209.6, tw - 4, -214, 2, cs, 0.85], [3, -200.6, 13, -200, tw - 4, -204, 1.6, cs, 0.7], [-ch - 1, -238, -ch + 7, -231, -ch + 11, -221, 1.6, cs, 0.5], [-bw + 4, y, -bw * 0.66, y - 12, -bw * 0.5, y - 24, 1.7, cs, 0.4]]);
  const revers = (s) => `M${n(s * (nk + 4.6))} -264.6C${n(s * (nk + 8))} -265 ${n(s * (nk + 11.6))} -266.4 ${n(s * (nk + 14.6))} -268.6C${n(s * (nk + 16))} -261 ${n(s * (nk + 14))} -252 ${n(s * (nk + 9))} -243C${n(s * (nk + 3))} -230 ${n(s * 9)} -216 ${n(s * 2.4)} -205.6C${n(s * 1.6)} -224 ${n(s * 2)} -246 ${n(s * (nk - 5))} -268Z`;
  const colB = (s) => `M${n(s * (nk - 2.4))} -290C${n(s * (nk + 4))} -287 ${n(s * (nk + 9.6))} -280 ${n(s * (nk + 12))} -271C${n(s * (nk + 9.6))} -268 ${n(s * (nk + 7))} -265.6 ${n(s * (nk + 4))} -263.6C${n(s * (nk + 1))} -268 ${n(s * (nk - 2))} -272 ${n(s * (nk - 6))} -275.6C${n(s * (nk - 3.6))} -280 ${n(s * (nk - 2.4))} -285 ${n(s * (nk - 2.4))} -290Z`;
  const gros = (x, k) => `<path d="M${n(x - 2.1)} ${n(k + 0.5)}C${n(x - 2.1)} ${n(k - 2.2)} ${n(x + 2.1)} ${n(k - 2.2)} ${n(x + 2.1)} ${n(k + 0.5)}C${n(x + 2.1)} ${n(k + 3)} ${n(x - 2.1)} ${n(k + 3)} ${n(x - 2.1)} ${n(k + 0.5)}Z" fill="${mix(cs, '#0a0614', 0.5)}"/>${ligne(`M${n(x - 1.2)} ${n(k - 0.5)}C${n(x - 0.6)} ${n(k - 1.2)} ${n(x + 0.4)} ${n(k - 1.2)} ${n(x + 1)} ${n(k - 0.6)}`, cl, 0.7)}`;
  const rx = wa * 0.42, rabat = (s) => `M${n(s * rx)} -190.6C${n(s * (rx + 5))} -190.4 ${n(s * (rx + 9.6))} -189.4 ${n(s * (rx + 13.4))} -188C${n(s * (rx + 13.8))} -186 ${n(s * (rx + 13.6))} -184.4 ${n(s * (rx + 12.8))} -183.2C${n(s * (rx + 9))} -184.6 ${n(s * (rx + 4.8))} -185.6 ${n(s * (rx + 0.4))} -185.8C${n(s * (rx - 0.4))} -187.4 ${n(s * (rx - 0.4))} -189 ${n(s * rx)} -190.6Z`;
  const corps = modele(`${u}bz`, pans, -ch, ch + 8, cl, cs, fond, 0.4)
    // Pinces et bord de fermeture
    + fin(`M${n(-ch * 0.56)} -232C${n(-wa * 0.62)} -218 ${n(-wa * 0.62)} -204 ${n(-wa * 0.6)} -192M${n(ch * 0.56)} -232C${n(wa * 0.62)} -218 ${n(wa * 0.62)} -204 ${n(wa * 0.6)} -192`, 0.4)
    + trace(`M${n(g0 + 0.4)} -206C${n(g0 + 2.4)} -196 ${n(g1 + 2)} -184 ${n(g1 + 3)} ${n(y + 4)}L${n(g1)} ${n(y + 4.4)}C${n(g1 - 2)} -188 ${n(g0)} -198 ${n(g0 + 0.4)} -206Z`, cs, ' opacity=".7"')
    // Rabats de poche
    + `<g transform="translate(0 1.4)" opacity=".5">${trace(deux(rabat), cs)}</g>` + trace(deux(rabat), mix(c, cs, 0.14)) + fin(deux(rabat), 0.7)
    + gros(-7.4, -189.4);
  // Revers puis col, avec leur ombre portée : calque avant, par-dessus l'emmanchure
  const devant = `<g transform="translate(.8 2.2)" opacity=".5">${trace(deux(revers), cs)}</g>`
    + degrade(`${u}rv`, -nk - 12, -266, 4, -214, [[0, mix(c, cl, 0.7)], [0.5, mix(c, cl, 0.22)], [1, mix(c, cs, 0.35)]])
    + piece([revers(1)], mix(c, cs, 0.5), 1.9) + piece([revers(-1)], `url(#${u}rv)`, 1.9) + piece([colB(1)], mix(c, cs, 0.66), 1.9) + piece([colB(-1)], mix(c, cs, 0.2), 1.9)
    + surpiqure(`M${n(-nk - 12.8)} -265.6C${n(-nk - 13.6)} -258 ${n(-nk - 12)} -251 ${n(-nk - 7.8)} -243C${n(-nk - 2)} -230 -8.4 -217 -3.4 -209`, cl, 0.6) + ligne(`M${n(-nk - 8.6)} -260.6C${n(-nk - 7.4)} -260.6 ${n(-nk - 6.4)} -260.2 ${n(-nk - 5.4)} -259.4`, cs, 1.1)
    + gros(1, -203.4);
  return [corps, devant];
}

// ---------- Pantalons ----------
/** Jean : délavage, coutures, poches, braguette, plis de genou et tassement à la cheville. ax, la : axes et largeurs. */
export function jean(K, ax, la, tw) {
  const { C, c, cs, cl, u, fin } = K, { hi } = C, fil = mix(c, '#e0a860', 0.62), f = la.length - 1;
  return ax.map((a, i) => {
    const [h, m, g, b, p] = a, s = i ? 1 : -1, o = i ? 0.9 : 0.7, l = la[f];
    return degrade(`${u}jn${i}`, g[0] - la[2], 0, g[0] + la[2], 0, [[0, cl, 0.1], [0.36, cl, i ? 0.34 : 0.5], [0.62, cl, 0.06], [1, cs, 0.5]])
      // Cuisse et tibia délavés
      + trace(`M${n(h[0] - 8)} -168C${n(m[0] - 11)} -146 ${n(m[0] - 9)} -118 ${n(g[0] - 6)} -98C${n(g[0] - 1)} -94 ${n(g[0] + 4)} -98 ${n(g[0] + 5)} -104C${n(m[0] + 6)} -124 ${n(h[0] + 8)} -146 ${n(h[0] + 5)} -166C${n(h[0])} -172 ${n(h[0] - 5)} -172 ${n(h[0] - 8)} -168ZM${n(g[0] - 6)} -82C${n(b[0] - 7)} -62 ${n(b[0] - 5)} -44 ${n(p[0] - 5)} -28C${n(p[0] - 1)} -25 ${n(p[0] + 2)} -28 ${n(p[0] + 3)} -32C${n(b[0] + 4)} -48 ${n(b[0] + 6)} -66 ${n(g[0] + 3)} -82C${n(g[0])} -85 ${n(g[0] - 4)} -85 ${n(g[0] - 6)} -82Z`, `url(#${u}jn${i})`)
      + L([[g[0] + la[2] * 0.9, g[1] - 5, g[0] + 2, g[1] + 1, g[0] - la[2] * 0.6, g[1] - 4, 1.8, cs, o], [g[0] + la[2] * 0.86, g[1] + 2, g[0] + 2, g[1] + 7, g[0] - la[2] * 0.4, g[1] + 3, 1.6, cs, o * 0.85], [g[0] - la[2] * 0.9, g[1] + 8, g[0] - 3, g[1] + 10, g[0] + 2, g[1] + 7, 1.3, cs, 0.5],
        [h[0] - s * la[0] * 0.95, h[1] + 15, h[0], h[1] + 18, h[0] + s * la[0] * 0.5, h[1] + 10, 1.8, cs, 0.6], [h[0] - s * la[0] * 0.95, h[1] + 23, h[0] - s * 2, h[1] + 26, h[0] + s * 5, h[1] + 20, 1.5, cs, 0.5],
        [p[0] - l * 0.9, p[1] - 8, p[0], p[1] - 3, p[0] + l * 0.9, p[1] - 9, 1.7, cs, 0.8], [p[0] + l * 0.9, p[1] - 15, p[0] + 1, p[1] - 10, p[0] - l * 0.6, p[1] - 14, 1.5, cs, 0.65], [p[0] - l * 0.8, p[1] - 21, p[0], p[1] - 18, p[0] + l * 0.5, p[1] - 21, 1.2, cs, 0.45]])
      // Couture latérale et ourlet surpiqué
      + surpiqure(`M${n(h[0] + s * (la[0] - 1.6))} -170C${n(m[0] + s * (la[1] - 0.6))} -140 ${n(g[0] + s * (la[2] - 1.4))} -112 ${n(g[0] + s * (la[2] - 1.6))} -90C${n(b[0] + s * (la[3] - 1.4))} -62 ${n(p[0] + s * (l - 1))} -36 ${n(p[0] + s * (l - 1.4))} -16`, fil, 0.6)
      + trace(`M${n(p[0] - l + 0.2)} ${n(p[1] - 5.4)}C${n(p[0] - 3)} ${n(p[1] - 3.4)} ${n(p[0] + 3)} ${n(p[1] - 3.4)} ${n(p[0] + l - 0.2)} ${n(p[1] - 5.4)}C${n(p[0] + l)} ${n(p[1] - 3)} ${n(p[0] + l)} ${n(p[1] - 1)} ${n(p[0] + l - 0.2)} ${n(p[1] + 0.4)}C${n(p[0] + 3)} ${n(p[1] + 1.6)} ${n(p[0] - 3)} ${n(p[1] + 1.6)} ${n(p[0] - l + 0.2)} ${n(p[1] + 0.4)}C${n(p[0] - l)} ${n(p[1] - 1)} ${n(p[0] - l)} ${n(p[1] - 3)} ${n(p[0] - l + 0.2)} ${n(p[1] - 5.4)}Z`, mix(c, cl, 0.5), ' opacity=".8"')
      + surpiqure(`M${n(p[0] - l + 0.8)} ${n(p[1] - 4)}C${n(p[0] - 3)} ${n(p[1] - 2)} ${n(p[0] + 3)} ${n(p[1] - 2)} ${n(p[0] + l - 0.8)} ${n(p[1] - 4)}`, fil, 0.9);
  }).join('')
    // Entrejambe, braguette, poches
    + L([[0, -158, -8, -160, -hi * 0.62, -168, 1.7, cs, 0.8], [0, -157, 9, -160, hi * 0.64, -168, 1.8, cs, 0.9], [0, -156, -6, -150, -hi * 0.4, -148, 1.4, cs, 0.6], [0, -156, 7, -150, hi * 0.42, -148, 1.5, cs, 0.7]])
    + fin('M0 -198C.6 -184 .4 -170 0 -157', 0.8) + surpiqure('M5 -197C6.4 -186 5 -176 .8 -171', fil, 0.9)
    + deux((s) => fin(`M${n(s * hi * 0.4)} -197C${n(s * hi * 0.46)} -187 ${n(s * hi * 0.72)} -181.6 ${n(s * (hi + 0.6))} -181`, 0.8) + surpiqure(`M${n(s * (hi * 0.4 - 1.5))} -196.6C${n(s * (hi * 0.46 - 1.6))} -185.6 ${n(s * hi * 0.7)} -179.8 ${n(s * hi)} -179.2`, fil, 0.9))
    + ligne(`M${n(-tw + 1)} -199C${n(-tw * 0.4)} -197 ${n(tw * 0.4)} -197 ${n(tw - 1)} -199`, fil, 0.7, ' opacity=".7"');
}
/** Pantalon de costume : pli marqué, cassure sur la chaussure, ceinture quand le haut est rentré. */
export function costume(K, ax, la, tw, ceinture) {
  const { C, cs, cl, fin } = K, { hi } = C, l = la[la.length - 1];
  return ax.map((a, i) => {
    const [h, m, g, b, p] = a, s = i ? 1 : -1;
    return trace(`M${n(h[0] - 2)} -180C${n(h[0] - la[0] * 0.66)} -166 ${n(m[0] - la[1] * 0.8)} -150 ${n(m[0] - la[1] * 0.7)} -134C${n(m[0] - la[1] * 0.7)} -120 ${n(g[0] - la[2] * 0.72)} -110 ${n(g[0] - la[2] * 0.62)} -90C${n(b[0] - la[3] * 0.7)} -62 ${n(p[0] - l * 0.7)} -40 ${n(p[0] - l * 0.6)} -20C${n(p[0] - 1.6)} -34 ${n(b[0] - 1.4)} -62 ${n(g[0] - 1)} -90C${n(g[0] - 1)} -112 ${n(m[0] - 1)} -142 ${n(h[0] - 2)} -180Z`, cl, ` opacity="${i ? 0.2 : 0.4}"`)
      + fin(`M${n(h[0] + 1)} -176C${n(m[0] + 0.6)} -146 ${n(g[0] + 0.4)} -116 ${n(g[0])} -91C${n(b[0] + 0.2)} -62 ${n(p[0] + 0.4)} -38 ${n(p[0])} -13`, 0.7, 0.9)
      + L([[g[0] + la[2] * 0.9, g[1] - 2, g[0] + 3, g[1] + 2, g[0] + 0.6, g[1] - 2, 1.4, cs, 0.65], [g[0] - la[2] * 0.9, g[1] + 4, g[0] - 3, g[1] + 6, g[0] - 0.6, g[1] + 2, 1.2, cs, 0.5], [h[0] - s * la[0] * 0.95, h[1] + 16, h[0], h[1] + 18, h[0] + s * la[0] * 0.4, h[1] + 9, 1.6, cs, 0.55],
        [p[0] - l * 0.9, p[1] - 7, p[0], p[1] - 2, p[0] + l * 0.9, p[1] - 8, 1.7, cs, 0.8], [p[0] + l * 0.85, p[1] - 14, p[0] + 1, p[1] - 9.6, p[0] - l * 0.5, p[1] - 13, 1.3, cs, 0.55]]);
  }).join('')
    + L([[0, -158, -8, -160, -hi * 0.62, -168, 1.5, cs, 0.7], [0, -157, 9, -160, hi * 0.64, -168, 1.6, cs, 0.85]]) + fin('M0 -196C.5 -184 .4 -170 0 -157', 0.7)
    + fin(deux((s) => `M${n(s * hi * 0.66)} -196C${n(s * hi * 0.76)} -188 ${n(s * hi * 0.88)} -180 ${n(s * (hi + 0.4))} -173`), 0.75)
    + (ceinture ? `<g transform="translate(0 5)">` + trace(`M${n(-tw)} -201.6C${n(-tw * 0.4)} -198.6 ${n(tw * 0.4)} -198.6 ${n(tw)} -201.6C${n(tw + 0.8)} -199 ${n(tw + 1)} -197 ${n(tw + 1)} -195.2C${n(tw * 0.4)} -192 ${n(-tw * 0.4)} -192 ${n(-tw - 1)} -195.2C${n(-tw - 1)} -197 ${n(-tw - 0.8)} -199 ${n(-tw)} -201.6Z`, '#4a2f1f') + '<path d="M-4.6 -199.8C-1.6 -200.2 2 -200.2 4.8 -199.8C5.2 -197.6 5.2 -195.2 4.8 -193C2 -192.6 -1.6 -192.6 -4.6 -193C-5 -195.2 -5 -197.6 -4.6 -199.8ZM-2.6 -198C-2.8 -196.8 -2.8 -195.8 -2.6 -194.8C-.8 -194.6 1.2 -194.6 3 -194.8C3.2 -195.8 3.2 -196.8 3 -198C1.2 -198.2 -.8 -198.2 -2.6 -198Z" fill="#dcb65c" fill-rule="evenodd" stroke="#8a6a2c" stroke-width=".4"/></g>' : '');
}

// ---------- Chaussures (s : côté, x : cheville) ----------
export function baskets(s, x, c, cs, piece, fin) {
  const X = (v) => n(x + s * v), clair = mix(c, '#fffaf2', 0.6), cl = lumiere(c, 0.5), gris = mix(c, '#5c5560', 0.28), d = s > 0;
  const tige = `M${X(-7)} -18C${X(-8.6)} -12 ${X(-9.2)} -7 ${X(-8.8)} -3C${X(0)} -2 ${X(9)} -2 ${X(17.4)} -3.4C${X(18.6)} -7 ${X(15.8)} -10 ${X(11)} -12C${X(8.6)} -13.2 ${X(7.8)} -15.4 ${X(7)} -18.6C${X(2.4)} -17 ${X(-3)} -17 ${X(-7)} -18Z`;
  const semelle = `M${X(-9.4)} -5C${X(-4)} -3.4 ${X(8)} -3.2 ${X(17.4)} -5C${X(19.2)} -4 ${X(19.4)} -.6 ${X(16.8)} 0C${X(9)} .7 ${X(0)} .7 ${X(-7.6)} 0C${X(-10)} -.4 ${X(-10.4)} -3.4 ${X(-9.4)} -5Z`;
  return piece([tige, semelle], c)
    + trace(d ? `M${X(8)} -3C${X(9)} -8 ${X(12)} -11 ${X(13)} -11C${X(17)} -9 ${X(18.6)} -6 ${X(17.4)} -3.4Z` : `M${X(-7)} -18C${X(-8.6)} -12 ${X(-9.2)} -7 ${X(-8.8)} -3L${X(-4)} -3C${X(-5)} -8 ${X(-5)} -13 ${X(-4)} -17.4Z`, cs, ' opacity=".42"')
    // Empeigne : bout, languette, renfort de talon, bande
    + trace(`M${X(10.6)} -11.8C${X(16)} -10 ${X(18.6)} -7.4 ${X(17.4)} -4C${X(14.6)} -3.2 ${X(12)} -3 ${X(9.8)} -3.2C${X(9)} -6.4 ${X(9.2)} -9.6 ${X(10.6)} -11.8Z`, clair) + fin(`M${X(10.6)} -11.8C${X(9.2)} -9.6 ${X(9)} -6.4 ${X(9.8)} -3.2`, 0.7)
    + trace(`M${X(0.6)} -19.6C${X(2.6)} -21.4 ${X(6)} -21.2 ${X(7)} -18.8C${X(7.4)} -16 ${X(8.4)} -13.6 ${X(10.4)} -12.2C${X(7)} -11.2 ${X(4)} -11.6 ${X(1.8)} -13C${X(0.6)} -15 ${X(0.4)} -17.4 ${X(0.6)} -19.6Z`, cl) + fin(`M${X(0.6)} -19.6C${X(0.4)} -17.4 ${X(0.6)} -15 ${X(1.8)} -13C${X(4)} -11.6 ${X(7)} -11.2 ${X(10.4)} -12.2`, 0.5)
    + trace(`M${X(-7)} -18C${X(-5.4)} -17.6 ${X(-4.4)} -17.4 ${X(-3.6)} -17.4C${X(-3)} -12 ${X(-4)} -7 ${X(-5)} -3C${X(-6.4)} -3 ${X(-7.8)} -3 ${X(-8.8)} -3C${X(-9.2)} -7 ${X(-8.6)} -12 ${X(-7)} -18Z`, gris)
    + meche(x - s * 3, -6, x + s * 3, -4.6, x + s * 8.4, -9.6, 1.9, gris)
    + ligne(`M${X(1.6)} -16.6C${X(3.6)} -15.4 ${X(5.6)} -15.2 ${X(7.2)} -15.8M${X(1.8)} -14.2C${X(4)} -13 ${X(6.4)} -12.8 ${X(8.2)} -13.6`, cs, 0.8, ' opacity=".6"') + ligne(`M${X(1.6)} -17.4C${X(3.6)} -16.2 ${X(5.6)} -16 ${X(7.2)} -16.6M${X(1.8)} -15C${X(4)} -13.8 ${X(6.4)} -13.6 ${X(8.2)} -14.4M${X(2.8)} -12.8C${X(5)} -11.8 ${X(7.6)} -11.6 ${X(9.6)} -12.6`, '#fffaf2', 1.3)
    // Semelle en deux tons
    + trace(semelle, '#fbf5ea') + trace(`M${X(-9.8)} -2C${X(0)} -.8 ${X(10)} -.8 ${X(18.8)} -2C${X(18.6)} -.8 ${X(18)} -.2 ${X(16.8)} 0C${X(9)} .7 ${X(0)} .7 ${X(-7.6)} 0C${X(-9)} -.2 ${X(-9.8)} -1 ${X(-9.8)} -2Z`, '#c9bfae') + fin(`M${X(-9.4)} -5C${X(-4)} -3.4 ${X(8)} -3.2 ${X(17.4)} -5`, 0.75);
}
export function ville(s, x, c, cs, piece, fin) {
  const X = (v) => n(x + s * v), cl = lumiere(c, 0.55), d = s > 0;
  const tige = `M${X(-6.4)} -16C${X(-7.8)} -10 ${X(-8.4)} -6 ${X(-8)} -2.4C${X(0)} -1.6 ${X(10)} -1.6 ${X(18.4)} -2.4C${X(19.8)} -5.4 ${X(15.4)} -8.6 ${X(10)} -10.4C${X(7.6)} -11.4 ${X(6.8)} -13.6 ${X(6.4)} -16.4C${X(2)} -15 ${X(-2.6)} -15 ${X(-6.4)} -16Z`;
  const semelle = `M${X(-8.4)} -3C${X(0)} -1.8 ${X(10)} -1.8 ${X(18.8)} -3C${X(19.8)} -1.6 ${X(18.6)} 0 ${X(16.6)} 0C${X(12)} .2 ${X(8)} .2 ${X(4)} -.6C${X(1)} -1 ${X(-1)} -1 ${X(-1.6)} 0L${X(-8)} 0C${X(-8.8)} -1 ${X(-8.8)} -2 ${X(-8.4)} -3Z`;
  return piece([tige, semelle], c)
    + trace(d ? `M${X(9)} -2.2C${X(9)} -6 ${X(12)} -9.4 ${X(12.6)} -9.4C${X(17)} -7.6 ${X(19.4)} -5 ${X(18.4)} -2.4Z` : `M${X(-6.4)} -16C${X(-7.8)} -10 ${X(-8.4)} -6 ${X(-8)} -2.4L${X(-3.6)} -2.2C${X(-4.6)} -7 ${X(-4.4)} -12 ${X(-3.4)} -15.4Z`, cs, ' opacity=".6"')
    // Bout rapporté, quartiers et laçage richelieu
    + fin(`M${X(12.4)} -9.4C${X(11)} -7 ${X(11)} -4.4 ${X(11.8)} -2M${X(11.4)} -9.8C${X(10)} -7.2 ${X(10)} -4.6 ${X(10.8)} -2`, 0.75, 0.7) + fin(`M${X(6.6)} -14.4C${X(3)} -11.6 ${X(1)} -7 ${X(-2)} -5.2C${X(-4)} -4.2 ${X(-6)} -4 ${X(-8)} -4`, 0.7)
    + ligne(`M${X(2.6)} -13C${X(4.2)} -12 ${X(6)} -11.6 ${X(7.6)} -12M${X(3.4)} -10.6C${X(5)} -9.8 ${X(7)} -9.4 ${X(8.8)} -9.8`, mix(cs, '#0a0614', 0.5), 1.1)
    + meche(x + s * 12.6, -7.6, x + s * 15.4, -7.4, x + s * 17.6, -4.6, 1, cl, 0.9) + meche(x - s * 5.8, -13.6, x - s * 7, -9, x - s * 6.8, -5.4, 0.8, cl, d ? 0.7 : 0.3)
    + trace(semelle, mix(c, '#0a0608', 0.78));
}
