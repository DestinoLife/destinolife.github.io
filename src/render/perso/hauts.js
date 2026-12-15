// Hauts, robes et jupes « illustration » (2e génération). Même K que tenues.js, plus w (demi-largeur à l'ourlet).
import { mix, n, meche, trace, ligne, parcours, luminosite } from './outils.js';
import { L, deux, surpiqure, modele, bordCote, bouton } from './tenues.js';

/** Volume commun du buste : ombre sous le menton, lumière d'épaule, tension aux aisselles et à la taille, poitrine souple. */
export function galbe(K, contour, id, motif = '') {
  const { C, cs, cl, y, jeune, feminin, w, robe } = K, { sh, ch, wa } = C, b = feminin ? wa + 2 : w;
  const fond = trace('M-24 -290C-21 -262 -8 -251 1 -250C9 -251 22 -262 26 -290Z', cs, ' opacity=".4"')
    + L([[ch + 1, -240, 17, -234, 7, -222, 2.1, cs, 0.58], [ch + 1, -231, 22, -225, 15, -213, 1.7, cs, 0.45], [-ch - 1, -239, -19, -235, -11, -226, 1.8, cs, 0.45]])
    + (robe || y < -215 ? '' : L([[b, y - 5, 17, y - 13, 6, y - 9, 2, cs, 0.55], [b, y - 15, 21, y - 21, 14, y - 18, 1.5, cs, 0.45], [-b, y - 6, -17, y - 12, -5, y - 8, 1.8, cs, 0.5], [-b, y - 16, -21, y - 20, -16, y - 17, 1.3, cs, 0.4]]))
    + trace(`M${n(-sh + 7)} -264C${n(-ch + 6)} -250 ${n(-ch + 4)} -232 ${n(-ch + 7)} -216C${n(-ch + 14)} -226 ${n(-ch + 16)} -248 ${n(-sh + 18)} -266Z`, cl, ` opacity="${jeune ? 0.26 : feminin ? 0.24 : 0.42}"`);
  const buste = jeune ? '' : feminin ? L([[-ch + 1, -243, -15, -228.6, -2.6, -236, 2.6, cs, 0.5], [2.6, -236, 15, -228, ch - 1, -243, 2.8, cs, 0.62]]) + trace('M-21 -250C-18 -254 -11 -254 -8.4 -249C-9 -243 -14 -240 -18 -242C-21 -244 -22 -247 -21 -250Z', cl, ' opacity=".2"')
    : L([[-ch + 4, -241, -14, -232.6, -3, -238, 1.8, cs, 0.34], [3, -238, 15, -232, ch - 3, -241, 2, cs, 0.42]]);
  return modele(id, [contour], -ch, ch + 5, cl, cs, motif + fond + buste);
}
/** Encolure ronde : bord-côte en relief. p : profondeur du creux, e : épaisseur. */
const colRond = (K, p = -268, e = 3.6, f = 0.3, cotes = true) => {
  const { c, cs, fin } = K, nk = K.C.nk, h = -282.5 + (p + 282.5) * 0.667, X = nk + e * 0.62;
  const bas = `C${n(X * 0.42)} ${n(h + e * 1.36)} ${n(-X * 0.42)} ${n(h + e * 1.36)} ${n(-X)} -280.9`;
  return trace(`M${n(-nk)} -282.8C${n(-nk / 3)} ${n(h)} ${n(nk / 3)} ${n(h)} ${n(nk)} -282.8L${n(X)} -280.9${bas}Z`, mix(c, cs, f)) + fin(`M${n(X)} -280.9${bas}`, 0.75)
    + (cotes ? ligne([-0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8].map((k) => { const y = -282.6 + (p + 282.5) * 0.5 * (1 - k * k) * 1.02; return `M${n(k * nk)} ${n(y + 0.5)}C${n(k * nk * 1.02)} ${n(y + 1.4)} ${n(k * nk * 1.05)} ${n(y + e * 0.6)} ${n(k * nk * 1.08)} ${n(y + e * 0.9)}`; }).join(''), cs, 0.7, ' opacity=".6"') : '');
};
const ourletHaut = ({ w, y, cs }, d = 2.4) => surpiqure(`M${n(-w + 0.6)} ${n(y - d)}C${n(-w * 0.5)} ${n(y + 5 - d)} ${n(w * 0.5)} ${n(y + 5 - d)} ${n(w - 0.6)} ${n(y - d)}`, cs, 0.8);

export function haut(H, K, contour, t) {
  const { C, c, cs, cl, u, y, w, fin, feminin } = K, { ch, wa, nk, sh } = C, id = `${u}tp`;
  switch (H) {
    case 'tshirt':
      return galbe(K, contour, id) + colRond(K) + (K.rentre ? '' : ourletHaut(K));
    case 'manches':
      return galbe(K, contour, id) + colRond(K, -268, 2.8, 0.26, false) + surpiqure(`M${n(-nk - 2.6)} -279.4C${n(-nk * 0.42)} -267 ${n(nk * 0.42)} -267 ${n(nk + 2.6)} -279.4`, cs, 0.7) + (K.rentre ? '' : ourletHaut(K));
    case 'raye': {
      // Rayures courbées par le volume du buste
      let m = '';
      for (let k = -248; k < y + 4; k += 8.6) m += `M-60 ${k - 3}C-24 ${n(k + 1.4)} 24 ${n(k + 1.4)} 60 ${k - 3}V${k}C24 ${n(k + 4.6)} -24 ${n(k + 4.6)} -60 ${k}Z`;
      const bleu = luminosite(c) < 0.4 ? '#f2ece0' : '#28385c';
      return galbe(K, contour, id, trace(m, bleu, ' opacity=".92"')) + colRond({ ...K, c: bleu }, -268, 3, 0.1, false) + (K.rentre ? '' : ourletHaut(K));
    }
    case 'debardeur':
    case 'maillot': {
      const sport = !!t.num, blanc = '#f2ece0', bord = sport ? blanc : mix(c, cs, 0.4);
      if (H === 'maillot') return galbe(K, contour, id, deux((s) => trace(`M${n(s * (ch - 2))} -240C${n(s * (ch - 5))} -222 ${n(s * (ch - 5))} -200 ${n(s * (w - 3))} ${n(y + 6)}L${n(s * (w + 6))} ${n(y + 6)}L${n(s * (ch + 8))} -240Z`, blanc, ' opacity=".9"'))) + colRond({ ...K, c: blanc, cs: '#b9ae9d' }, -268, 3.4, 0.1) + ourletHaut(K) + numero(t.num);
      const enc = `M${n(-nk - 2)} -279C${n(-nk + 0.6)} -262 -9 -255.4 0 -255C9 -255.4 ${n(nk - 0.6)} -262 ${n(nk + 2)} -279`;
      const bras = deux((s) => `M${n(s * (sh - 9))} -276C${n(s * (sh - 9.6))} -263 ${n(s * (ch - 3))} -251 ${n(s * (ch + 0.2))} -238.6`);
      return galbe(K, contour, id) + ligne(enc + bras, bord, 2.6) + fin(`M${n(-nk - 3.6)} -278.6C${n(-nk - 1)} -260.6 -9.6 -253.6 0 -253.2C9.6 -253.6 ${n(nk + 1)} -260.6 ${n(nk + 3.6)} -278.6` + deux((s) => `M${n(s * (sh - 10.8))} -275.4C${n(s * (sh - 11.4))} -262 ${n(s * (ch - 5))} -250 ${n(s * (ch - 1.8))} -238`), 0.6) + (K.rentre ? '' : ourletHaut(K)) + (sport ? numero(t.num) : '');
    }
    case 'polo': {
      const pat = 'M-3.6 -267C-3.2 -260 -3.2 -252 -3.4 -245.6C-1.2 -244.6 2.2 -244.6 4.4 -245.6C4.6 -252 4.6 -260 4.4 -267Z';
      return galbe(K, contour, id) + `<g transform="translate(1.2 1)" opacity=".4">${trace(pat, cs)}</g>` + trace(pat, mix(c, cl, 0.25)) + fin(pat, 0.65) + bouton(0.5, -258.4, 1.25, mix(c, '#ffffff', 0.55), cs) + bouton(0.5, -250.6, 1.25, mix(c, '#ffffff', 0.55), cs)
        + (feminin ? '' : ligne(`M${n(-ch * 0.5)} -246.6C${n(-ch * 0.5 + 1)} -248.6 ${n(-ch * 0.5 + 3)} -248.4 ${n(-ch * 0.5 + 3.4)} -246.4C${n(-ch * 0.5 + 3)} -244.6 ${n(-ch * 0.5 + 1)} -244.6 ${n(-ch * 0.5)} -246.6Z`, mix(c, '#ffffff', 0.5), 0.9)) + (K.rentre ? '' : ourletHaut(K));
    }
    case 'pull': {
      // Torsades irlandaises et côtes fines, courbées avec le buste
      const tor = (x) => { let a = '', b = ''; for (let k = -264, i = 0; k < y - 10; k += 7.4, i++) { const s = i % 2 ? 1 : -1, q = x + x * (k + 238) * 0.0012; a += `M${n(q - s * 2.8)} ${k}C${n(q - s * 2.8)} ${n(k + 3.4)} ${n(q + s * 2.8)} ${n(k + 3.6)} ${n(q + s * 2.8)} ${n(k + 7.4)}C${n(q + s * 0.6)} ${n(k + 7.2)} ${n(q - s * 4.8)} ${n(k + 5)} ${n(q - s * 2.8)} ${k}Z`; b += `M${n(q + s * 2.8)} ${k}C${n(q + s * 3.4)} ${n(k + 1.6)} ${n(q + s * 2.4)} ${n(k + 2.6)} ${n(q + s * 1)} ${n(k + 3)}`; } return [a, b]; };
      const X = jeuneX(ch), T = X.map(tor), cot = [-0.86, -0.66, -0.28, -0.2, 0.2, 0.28, 0.66, 0.86].map((k) => `M${n(k * ch)} -270C${n(k * ch * 1.02)} -250 ${n(k * ch)} -220 ${n(k * w)} ${n(y - 8)}`).join('');
      const m = ligne(cot, cs, 1.1, ' opacity=".5"') + trace(T.map((q) => q[0]).join(''), cs, ' opacity=".5"') + ligne(T.map((q) => q[0].replace(/C[^C]*Z/g, '')).join(''), cl, 0.9, ' opacity=".7"') + ligne(T.map((q) => q[1]).join(''), cs, 1, ' opacity=".8"');
      return galbe(K, contour, id, m) + colRond(K, -267, 5, 0.34) + bordCote(w + 0.2, y, c, cs, fin);
    }
    case 'colroule':
      return galbe(K, contour, id) + (K.rentre ? '' : bordCote(w, y, c, cs, fin));
    case 'sweat':
      return galbe(K, contour, id) + colRond(K, -267.4, 4.6, 0.36) + fin('M-4.4 -265.6C-2.6 -262.4 -1.2 -260.2 0 -258.4C1.4 -260.2 3 -262.4 4.6 -265.6', 0.6) + bordCote(w + 0.2, y, c, cs, fin)
        + (t.matricule ? trace('M6 -254.4C12 -253.6 20 -253.6 26.4 -254.4C27 -251 27 -248 26.4 -244.8C20 -244 12 -244 6 -244.8C5.4 -248 5.4 -251 6 -254.4Z', '#f2ece0') + fin('M6 -254.4C12 -253.6 20 -253.6 26.4 -254.4C27 -251 27 -248 26.4 -244.8C20 -244 12 -244 6 -244.8C5.4 -248 5.4 -251 6 -254.4Z', 0.6) + ligne('M9 -251C13 -250.4 18 -250.4 23.4 -251M9 -247.8C12 -247.4 15 -247.4 18 -247.6', '#3a2a22', 1.3) : '');
    case 'hawai': {
      const fl = [[-23, -257, 1, 10], [13, -247, 0.9, 40], [-8, -229, 1.1, 70], [25, -220, 1, 20], [-27, -206, 0.9, 50], [9, -197, 1, 0], [30, -264, 0.8, 30], [-12, -186, 0.8, 15]];
      const feuille = 'M0 0C3 -5 9 -8 14 -7C13 -2 7 2 0 0Z', petale = 'M0 0C-3.4 -2 -3.8 -6.6 -0.6 -8.4C2.8 -8 3.6 -3 0 0Z';
      const m = fl.map(([x, yy, k, r]) => `<g transform="translate(${x} ${yy}) rotate(${r}) scale(${k})"><path d="${feuille}" fill="${mix(cs, '#1f6b54', 0.7)}"/><path transform="rotate(150)" d="${feuille}" fill="${mix(cs, '#1f6b54', 0.55)}"/>${[0, 72, 144, 216, 288].map((a) => `<path d="${petale}" transform="rotate(${a})" fill="${a > 100 && a < 220 ? '#e9c79f' : '#f8e7cb'}"/>`).join('')}<path d="M0 0C1 -1.6 2 -3.6 3 -5" stroke="#d9772f" stroke-width="1" fill="none"/><path d="M-1.6 0C-1.4 -2 1.4 -2 1.6 0C1.4 2 -1.4 2 -1.6 0Z" fill="#e0a53f"/></g>`).join('');
      return galbe(K, contour, id, m) + fin(`M-2.6 -260C-2.2 -240 -2.4 -216 -2.6 ${n(y + 4)}`, 0.75) + [-247, -233, -219, -205, -191].filter((k) => k < y - 3).map((k) => bouton(1.4, k, 1.4, '#f8e7cb', cs)).join('') + ourletHaut(K);
    }
    case 'tunique': {
      const v = `M${n(-nk)} -282.5C${n(-nk + 3)} -270 -6 -258 0 -252C6 -258 ${n(nk - 3)} -270 ${n(nk)} -282.5`;
      return galbe(K, contour, id) + ligne(v, mix(c, cs, 0.35), 4) + fin(`M${n(-nk - 2)} -281C${n(-nk + 1)} -268 -7 -255.4 0 -249.4C7 -255.4 ${n(nk - 1)} -268 ${n(nk + 2)} -281`, 0.7) + pochePlaquee(ch * 0.3, -244, ch * 0.44, 14, c, cs, fin) + ourletHaut(K);
    }
    case 'crop':
      return galbe(K, contour, id) + echancrure(K) + surpiqure(`M${n(-wa - 2.4)} ${n(y - 3.4)}C${n(-wa * 0.4)} ${n(y + 0.4)} ${n(wa * 0.4)} ${n(y + 0.4)} ${n(wa + 2.4)} ${n(y - 3.4)}`, cs, 0.8) + L([[-wa - 2, y - 2, -wa * 0.5, y - 10, -5, y - 8, 1.6, cs, 0.5], [wa + 2, y - 2, wa * 0.5, y - 11, 6, y - 9, 1.8, cs, 0.6]]);
    case 'robe':
    case 'robelongue':
      // Buste froncé vers la taille, ceinture cousue
      return galbe(K, contour, id, L([[-wa * 0.7, -201, -ch * 0.6, -216, -ch * 0.5, -230, 1.5, cs, 0.55], [-wa * 0.3, -200, -ch * 0.22, -214, -ch * 0.2, -226, 1.4, cs, 0.5], [wa * 0.3, -200, ch * 0.24, -214, ch * 0.2, -226, 1.5, cs, 0.55], [wa * 0.7, -201, ch * 0.62, -216, ch * 0.52, -230, 1.7, cs, 0.65]]))
        + echancrure(K) + trace(`M${n(-wa - 0.4)} -207C${n(-wa * 0.4)} -202.6 ${n(wa * 0.4)} -202.6 ${n(wa + 0.4)} -207C${n(wa + 1)} -204.6 ${n(wa + 1)} -202 ${n(wa + 0.8)} -200C${n(wa * 0.4)} -195.6 ${n(-wa * 0.4)} -195.6 ${n(-wa - 0.8)} -200C${n(-wa - 1)} -202 ${n(-wa - 1)} -204.6 ${n(-wa - 0.4)} -207Z`, mix(c, cs, 0.5)) + fin(`M${n(-wa - 0.4)} -207C${n(-wa * 0.4)} -202.6 ${n(wa * 0.4)} -202.6 ${n(wa + 0.4)} -207M${n(-wa - 0.8)} -200C${n(-wa * 0.4)} -195.6 ${n(wa * 0.4)} -195.6 ${n(wa + 0.8)} -200`, 0.75)
        + L([[-wa, -204.6, -wa * 0.4, -200.4, 2, -201, 1, cl, 0.6]]);
    default:
      return galbe(K, contour, id);
  }
}
const jeuneX = (ch) => [-ch * 0.47, 0, ch * 0.47];
// Décolleté doux : parement retourné, jamais un simple trait
const echancrure = ({ C: { nk }, c, cs, fin }) => ligne(`M${n(-nk)} -282.5C${n(-nk + 1.4)} -265.6 -7 -257.4 0 -257C7 -257.4 ${n(nk - 1.4)} -265.6 ${n(nk)} -282.5`, mix(c, cs, 0.4), 2.4) + fin(`M${n(-nk - 1.6)} -282C${n(-nk)} -264 -7.4 -255.4 0 -255C7.4 -255.4 ${n(nk)} -264 ${n(nk + 1.6)} -282`, 0.65);
const numero = (v) => (v ? `<g font-family="Sora, sans-serif" font-weight="800" font-size="31" text-anchor="middle"><text x="1.2" y="-210.6" fill="#0a0614" opacity=".28">${v}</text><text x="0" y="-212" fill="#f2ece0">${v}</text></g>` : '');
/** Poche plaquée galbée : x et l signés vers la droite. */
export const pochePlaquee = (x, y, l, h, c, cs, fin, rabat) => {
  const d = `M${n(x)} ${y}C${n(x + l * 0.3)} ${n(y + 0.8)} ${n(x + l * 0.7)} ${n(y + 0.8)} ${n(x + l)} ${y}C${n(x + l + 0.5)} ${n(y + h * 0.4)} ${n(x + l + 0.4)} ${n(y + h * 0.7)} ${n(x + l)} ${n(y + h - 1)}C${n(x + l * 0.7)} ${n(y + h + 1.6)} ${n(x + l * 0.3)} ${n(y + h + 1.6)} ${n(x)} ${n(y + h - 1)}C${n(x - 0.4)} ${n(y + h * 0.7)} ${n(x - 0.5)} ${n(y + h * 0.4)} ${n(x)} ${y}Z`;
  const r = rabat && `M${n(x - 0.8)} ${n(y - 1)}C${n(x + l * 0.3)} ${n(y - 0.2)} ${n(x + l * 0.7)} ${n(y - 0.2)} ${n(x + l + 0.8)} ${n(y - 1)}C${n(x + l + 1.2)} ${n(y + 1)} ${n(x + l + 1)} ${n(y + 2.6)} ${n(x + l + 0.4)} ${n(y + 3.6)}C${n(x + l * 0.8)} ${n(y + 4.4)} ${n(x + l * 0.66)} ${n(y + 5.6)} ${n(x + l * 0.5)} ${n(y + 6.4)}C${n(x + l * 0.34)} ${n(y + 5.6)} ${n(x + l * 0.2)} ${n(y + 4.4)} ${n(x - 0.4)} ${n(y + 3.6)}C${n(x - 1)} ${n(y + 2.6)} ${n(x - 1.2)} ${n(y + 1)} ${n(x - 0.8)} ${n(y - 1)}Z`;
  return `<g transform="translate(.9 1.2)" opacity=".42">${trace(d, cs)}</g>` + trace(d, mix(c, cs, 0.1)) + fin(d, 0.65) + (r ? `<g transform="translate(.4 1.1)" opacity=".5">${trace(r, cs)}</g>` + trace(r, mix(c, cs, 0.2)) + fin(r, 0.75) : surpiqure(`M${n(x + 0.6)} ${n(y + 2.4)}C${n(x + l * 0.3)} ${n(y + 3.2)} ${n(x + l * 0.7)} ${n(y + 3.2)} ${n(x + l - 0.6)} ${n(y + 2.4)}`, cs, 0.7));
};

// ---------- Manches ----------
/** Bas de manche courte : ourlet surpiqué, bande de polo ou liseré, et deux plis qui tirent vers l'aisselle. */
export function basCourt(a, w, K, i, H) {
  const { c, cs, cl, fin } = K, [e, m, q] = a, s = i ? 1 : -1, l = Math.hypot(q[0] - m[0], q[1] - m[1]) || 1, d = [(q[0] - m[0]) / l, (q[1] - m[1]) / l], r = w[2];
  const P = (k, v) => `${n(q[0] - d[1] * k + d[0] * v)} ${n(q[1] + d[0] * k + d[1] * v)}`, arc = (v, k = r) => `M${P(-k, v)}C${P(-k * 0.4, v + 2)} ${P(k * 0.4, v + 2)} ${P(k, v)}`;
  const bande = (h, f) => trace(`${arc(-h)}L${P(r - 0.2, 0)}C${P(r * 0.4, 1.8)} ${P(-r * 0.4, 1.8)} ${P(-r + 0.2, 0)}Z`, f) + fin(arc(-h), 0.7);
  const x0 = -s * r; // bord côté buste
  return L([[q[0] - s * r * 0.9, q[1] - 10, q[0], q[1] - 11, q[0] + s * r * 0.5, q[1] - 18, 1.6, cs, 0.55], [q[0] - s * r * 0.9, q[1] - 5, q[0], q[1] - 5, q[0] + s * r * 0.2, q[1] - 9, 1.2, cs, 0.45]])
    + meche(e[0] - w[0] * 0.36, e[1] - 2, m[0] - w[1] * 0.7, m[1], q[0] - r * 0.6, q[1] - 6, 1.7, cl, i ? 0.22 : 0.5)
    + (H === 'polo' ? bande(4, mix(c, cs, 0.42)) + ligne([-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].map((k) => `M${P(k * r, -3)}C${P(k * r + 0.2, -1.6)} ${P(k * r + 0.2, -0.6)} ${P(k * r, 0.8)}`).join(''), cs, 0.7, ' opacity=".6"') : H === 'maillot' ? bande(3.6, '#f2ece0') : x0 ? surpiqure(arc(-2.6, r - 0.6), cs, 0.8) : '');
}
/** Motif des manches longues : rayures de marinière en travers du bras, torsade du pull dans la longueur. */
export function motifManche(H, a, w, K, i) {
  const { c, cs, cl } = K;
  if (H === 'raye') {
    const bleu = luminosite(c) < 0.4 ? '#f2ece0' : '#28385c', pts = parcours(`M${a.map((q) => `${q[0]} ${q[1]}`).join('L')}`, 8.2).slice(3, -1);
    return trace(pts.map(([x, y, dx, dy], k) => { const t = (k + 3) / (pts.length + 3) * 4, j = Math.min(3, Math.floor(t)), r = w[j] + (w[j + 1] - w[j]) * (t - j) - 0.1, P = (p, q) => `${n(x - dy * p + dx * q)} ${n(y + dx * p + dy * q)}`; return `M${P(-r, -1.4)}C${P(-r * 0.4, 0.8)} ${P(r * 0.4, 0.8)} ${P(r, -1.4)}L${P(r, 1.4)}C${P(r * 0.4, 3.6)} ${P(-r * 0.4, 3.6)} ${P(-r, 1.4)}Z`; }).join(''), bleu, ` opacity="${i ? 0.8 : 0.92}"`);
  }
  if (H === 'pull') return ligne([-0.5, 0.1].map((k) => `M${a.map((q, j) => `${n(q[0] + k * w[j])} ${n(q[1] + (j ? 0 : 4))}`).join('L')}`.replace(/L([^L]+)L([^L]+)L([^L]+)L([^L]+)$/, 'C$1 $2 $3S$3 $4')).join(''), cs, 1.1, ' opacity=".5"') + ligne(`M${n(a[1][0] - w[1] * 0.3)} ${n(a[1][1])}C${n(a[1][0] - 2)} ${n(a[1][1] + 8)} ${n(a[2][0] - 3)} ${n(a[2][1] - 8)} ${n(a[2][0] - 3)} ${n(a[2][1])}`, cl, 1, ' opacity=".35"');
  return '';
}

// ---------- Cols ----------
export function colRoule(c, cs, cl, nk, piece, fin) {
  const d = `M${n(-nk + 0.6)} -298.6C${n(-nk * 0.4)} -293 ${n(nk * 0.4)} -293 ${n(nk - 0.6)} -298.6C${n(nk + 1.6)} -293 ${n(nk + 2.4)} -287 ${n(nk + 1.8)} -281.4C${n(nk * 0.5)} -271.4 ${n(-nk * 0.5)} -271.4 ${n(-nk - 1.8)} -281.4C${n(-nk - 2.4)} -287 ${n(-nk - 1.6)} -293 ${n(-nk + 0.6)} -298.6Z`;
  const pli = `M${n(-nk - 1.6)} -287C${n(-nk * 0.5)} -279.4 ${n(nk * 0.5)} -279.4 ${n(nk + 1.6)} -287`;
  return piece([d], mix(c, cs, 0.12)) + trace(`M${n(nk * 0.3)} -294.6C${n(nk * 0.6)} -295.4 ${n(nk * 0.8)} -296.6 ${n(nk - 0.6)} -298.6C${n(nk + 1.6)} -293 ${n(nk + 2.4)} -287 ${n(nk + 1.8)} -281.4C${n(nk)} -277.6 ${n(nk * 0.6)} -275.4 ${n(nk * 0.3)} -274.6C${n(nk * 0.5)} -282 ${n(nk * 0.5)} -289 ${n(nk * 0.3)} -294.6Z`, cs, ' opacity=".6"')
    + ligne([-0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8].map((k) => `M${n(k * nk)} ${n(-294.4 - k * k * 4)}C${n(k * nk * 1.06)} -289 ${n(k * nk * 1.1)} -284 ${n(k * nk * 1.1)} ${n(-275 - k * k * 5)}`).join(''), cs, 0.8, ' opacity=".5"') + fin(pli, 0.75) + L([[-nk, -290, -nk * 0.5, -284, 0, -283.6, 1.4, cl, 0.6], [-nk - 1, -285.6, -nk * 0.5, -277, 3, -277.6, 1.6, cs, 0.5]]);
}
/** Col de polo ou col ouvert hawaïen (large) : deux pointes souples, pied de col sombre derrière. */
export function colSouple(c, cs, cl, nk, piece, fin, large) {
  const e = large ? 4 : 0, f = (s) => `M${n(s * (nk - 1.4))} -290C${n(s * (nk + 3))} -287 ${n(s * (nk + 6 + e))} -280 ${n(s * (nk + 5.6 + e))} ${-271.4 + e}C${n(s * (nk + 1))} ${-268 + e} ${n(s * (nk - 4))} ${-263.6 + e * 0.6} ${n(s * 3)} ${-259.4 + e * 0.4}C${n(s * 1.8)} -263 ${n(s * 1.6)} -265 ${n(s * 1.8)} -267C${n(s * (nk - 6))} -275 ${n(s * (nk - 2))} -283 ${n(s * (nk - 1.4))} -290Z`, h = mix(c, '#ffffff', large ? 0.12 : 0.1);
  return `<g transform="translate(.9 2.2)" opacity=".34">${trace(deux(f), cs)}</g>` + piece([f(1)], mix(h, cs, 0.32), 2.2) + piece([f(-1)], h, 2.2) + surpiqure(deux((s) => `M${n(s * (nk + 4 + e))} ${-272.6 + e}C${n(s * nk)} ${-269.4 + e} ${n(s * (nk - 5))} ${-265.6 + e * 0.6} ${n(s * 3.6)} ${-262 + e * 0.4}`), cs, 0.7) + L([[-nk - 1, -286, -nk - 3.4, -280, -nk - 3.2, -274, 1.1, cl, 0.8]]);
}

// ---------- Jupes ----------
/** Jupe : ceinture, godets en volume (creux sombres, arêtes claires), ourlet ondulé. */
export function jupe(K, tw, ty, hi, l, y) {
  const { c, cs, cl, u, piece, fin } = K, m = (ty + y) / 2, longue = y > -80, X = (k) => k * l;
  const d = `M${n(-tw)} ${ty}C${n(-tw - 3)} ${ty + 10} ${n(-hi - 3)} ${ty + 18} ${n(-hi - 3.6)} ${ty + 32}C${n(-hi - 5)} ${n(m)} ${n(-l + 1)} ${n(y - 20)} ${n(-l)} ${y}C${n(X(-0.84))} ${n(y + 6)} ${n(X(-0.66))} ${n(y + 2)} ${n(X(-0.44))} ${n(y + 5.4)}C${n(X(-0.22))} ${n(y + 8.6)} ${n(X(-0.08))} ${n(y + 3.4)} ${n(X(0.14))} ${n(y + 6.2)}C${n(X(0.34))} ${n(y + 8.8)} ${n(X(0.48))} ${n(y + 3)} ${n(X(0.66))} ${n(y + 4.8)}C${n(X(0.82))} ${n(y + 6)} ${n(X(0.92))} ${n(y + 2.6)} ${n(l)} ${y}C${n(l - 1)} ${n(y - 20)} ${n(hi + 5)} ${n(m)} ${n(hi + 3.6)} ${ty + 32}C${n(hi + 3)} ${ty + 18} ${n(tw + 3)} ${ty + 10} ${n(tw)} ${ty}Z`;
  const godets = [[-0.66, 2.4, 0.5], [-0.2, 3, 0.5], [0.36, 3.2, 0.62], [0.74, 3.4, 0.72]].map(([k, w, o]) => { const x = X(k), x0 = k * hi * 0.8; return trace(`M${n(x0)} ${ty + 14}C${n(x0 + (x - x0) * 0.3 - 0.6)} ${n(ty + (m - ty) * 0.9)} ${n(x - w)} ${n(y - 30)} ${n(x - w)} ${n(y + 7)}L${n(x + w * 1.5)} ${n(y + 7)}C${n(x + w * 0.8)} ${n(y - 30)} ${n(x0 + (x - x0) * 0.3 + 1.4)} ${n(ty + (m - ty) * 0.9)} ${n(x0)} ${ty + 14}Z`, cs, ` opacity="${o}"`); }).join('');
  const aretes = L([[-0.5 * hi, ty + 20, -0.5 * (hi + l) * 0.9, m, X(-0.84), y - 4, 2.4, cl, 0.5], [-0.1 * hi, ty + 24, -0.36 * hi, m, X(-0.42), y - 2, 2.2, cl, 0.42], [0.06 * hi, ty + 24, 0.1 * hi, m, X(0.14), y - 2, 2, cl, 0.32], [0.5 * hi, ty + 26, 0.54 * l, m, X(0.58), y - 4, 1.6, cl, 0.22]]);
  const hem = longue ? 3.4 : 3;
  return piece([d], c) + modele(`${u}jp`, [d], -l, l + 4, cl, cs, godets + aretes, 0.55).replace('y1="-270"', `y1="${ty}"`).replace('y2="-210"', `y2="${n(m)}"`)
    + surpiqure(`M${n(-l + 0.4)} ${n(y - hem)}C${n(X(-0.84))} ${n(y + 6 - hem)} ${n(X(-0.66))} ${n(y + 2 - hem)} ${n(X(-0.44))} ${n(y + 5.4 - hem)}C${n(X(-0.22))} ${n(y + 8.6 - hem)} ${n(X(-0.08))} ${n(y + 3.4 - hem)} ${n(X(0.14))} ${n(y + 6.2 - hem)}C${n(X(0.34))} ${n(y + 8.8 - hem)} ${n(X(0.48))} ${n(y + 3 - hem)} ${n(X(0.66))} ${n(y + 4.8 - hem)}C${n(X(0.82))} ${n(y + 6 - hem)} ${n(X(0.92))} ${n(y + 2.6 - hem)} ${n(l - 0.4)} ${n(y - hem)}`, cs, 0.8)
    + trace(`M${n(-tw)} ${ty}C${n(-tw * 0.4)} ${ty + 3.4} ${n(tw * 0.4)} ${ty + 3.4} ${n(tw)} ${ty}C${n(tw + 0.8)} ${ty + 2.4} ${n(tw + 1.6)} ${ty + 4.6} ${n(tw + 2)} ${ty + 6}C${n(tw * 0.4)} ${ty + 9.6} ${n(-tw * 0.4)} ${ty + 9.6} ${n(-tw - 2)} ${ty + 6}C${n(-tw - 1.6)} ${ty + 4.6} ${n(-tw - 0.8)} ${ty + 2.4} ${n(-tw)} ${ty}Z`, mix(c, cs, 0.4)) + fin(`M${n(-tw - 2)} ${ty + 6}C${n(-tw * 0.4)} ${ty + 9.6} ${n(tw * 0.4)} ${ty + 9.6} ${n(tw + 2)} ${ty + 6}`, 0.75);
}
