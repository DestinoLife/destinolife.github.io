// Atelier des décors 2D (viewBox 1000×560) : même trait d'encre et mêmes trois tons que les personnages.
// Repères : façades posées à y = SOL (430), personnage debout à y = 528 devant elles. La perspective fait le reste :
// une porte mesure 120 à 130 au fond, un adulte 250 au premier plan. Le téléphone ne montre que x = 350 à 650.
import { mix, n, moutonne } from '../perso/outils.js';

export { mix, n };
export const ENCRE = '#231F20';
export const SOL = 430;
export const E = { tod: 'jour', meteo: 'soleil' };
const TEINTES = { jour: ['#fff3d6', 0], aube: ['#9a7568', 0.2], soir: ['#6b3436', 0.3], lampe: ['#6e4326', 0.2], nuit: ['#0f1a3a', 0.62] };
const cache = new Map();
/** La couleur d'une matière telle qu'on la voit à cette heure et par ce temps. */
export function T(c) {
  const cle = c + E.tod + E.meteo;
  let v = cache.get(cle);
  if (!v) {
    const [t, k] = TEINTES[E.tod];
    v = mix(c, t, k);
    if (E.meteo === 'pluie') v = mix(v, '#46546a', 0.22);
    if (cache.size > 4000) cache.clear();
    cache.set(cle, v);
  }
  return v;
}
export const nuit = () => E.tod === 'nuit' || E.tod === 'soir';
export const clair = (c, k = 0.3) => T(mix(c, '#fff4dc', k));
export const ombre = (c, k = 0.24) => T(mix(c, '#1c1230', k));
/** Hasard stable : le même décor se redessine toujours pareil. */
export const graine = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const fois = (nb, f) => Array.from({ length: nb }, (_, i) => f(i)).join('');

export const p = (d, f, x = '') => `<path d="${d}" fill="${f}"${x}/>`;
export const l = (d, c = ENCRE, w = 1.1, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
export const trait = (w = 1.8) => ` stroke="${ENCRE}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const op = (v) => ` opacity="${v}"`;
/** Forme encrée : couleur déjà éclairée. */
export const f = (d, c, w = 1.8, x = '') => p(d, c, trait(w) + x);
export const rect = (x, y, w, h, r = 0) => (r ? `M${n(x + r)} ${n(y)}H${n(x + w - r)}Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)}V${n(y + h - r)}Q${n(x + w)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)}H${n(x + r)}Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - r)}V${n(y + r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Z` : `M${n(x)} ${n(y)}H${n(x + w)}V${n(y + h)}H${n(x)}Z`);
export const rond = (x, y, rx, ry = rx) => `M${n(x - rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 1 1 ${n(x + rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 1 1 ${n(x - rx)} ${n(y)}Z`;
export const g = (x, y, k, s) => `<g transform="translate(${n(x)} ${n(y)})${k === 1 ? '' : ` scale(${k})`}">${s}</g>`;
export const halo = (x, y, r, o = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#glow)"${o < 1 ? op(o) : ''}/>`;
export const texte = (x, y, t, taille, c, x2 = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="${taille}" fill="${c}"${x2}>${t}</text>`;

// ---------- Ciel ----------
const CIEL = {
  nuit: ['#0b1230', '#1c2852', '#3b3a66'], aube: ['#7d9fb0', '#e2bfa4', '#ffe3b8'],
  jour: ['#5fa6cf', '#a5d2e2', '#f2ead0'], soir: ['#2f4d63', '#c9805a', '#ffc87a'],
};
const PLUIE = { nuit: ['#111830', '#232c46', '#38405a'], aube: ['#76809a', '#a3a5b3', '#cfc6bd'], jour: ['#7c90a0', '#a6b5bd', '#cdd2ce'], soir: ['#3b4a55', '#6f6a66', '#b0917c'] };
export const ciel3 = () => (E.meteo === 'pluie' ? PLUIE : CIEL)[E.tod] || CIEL.soir;
export function defs() {
  const [a, b, c] = ciel3();
  const G = (id, v, ...s) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="1">${s.map(([o, k, q]) => `<stop offset="${o}" stop-color="${k}"${q != null ? ` stop-opacity="${q}"` : ''}/>`).join('')}</linearGradient>`;
  const v = nuit() ? (E.tod === 'nuit' ? ['#33436e', '#141d3c'] : ['#8a7470', '#3a4656']) : ['#d3e8ee', '#7fa7b9'];
  return `<defs>${G('sky', 1, [0, a], [0.5, b], [0.82, c])}${G('wD', 0, [0, v[0]], [1, v[1]])}${G('wL', 1, [0, '#ffe9ad'], [1, '#f7a94f'])}${G('vit', 1, [0, '#fff', 0.5], [1, '#fff', 0])}${G('brume', 1, [0, c, 0], [1, c, 0.75])}${G('sol', 1, [0, '#1c1230', 0.28], [0.5, '#1c1230', 0.05], [1, '#1c1230', 0.2])}${G('mur', 0, [0, '#fff4dc', 0.2], [0.5, '#1c1230', 0], [1, '#1c1230', 0.2])}
  <radialGradient id="sun"><stop offset="0" stop-color="#fff3cf"/><stop offset=".25" stop-color="#ffdf9a" stop-opacity=".7"/><stop offset="1" stop-color="#ffc27a" stop-opacity="0"/></radialGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".7"/><stop offset=".45" stop-color="#ffc873" stop-opacity=".22"/><stop offset="1" stop-color="#ffc873" stop-opacity="0"/></radialGradient></defs>`;
}
const nuage = (x, y, k, c, o) => g(x, y, k, p('M-96 14C-104 2 -84 -10 -66 -6C-62 -28 -30 -36 -14 -20C0 -42 40 -38 44 -12C62 -20 92 -8 88 10C88 18 70 18 56 17H-80C-88 17 -94 17 -96 14Z', c, op(o)) + p('M-92 12C-70 4 -44 8 -20 4C10 0 40 8 86 6C88 16 74 18 56 17H-80C-88 17 -92 16 -92 12Z', mix(c, ciel3()[0], 0.3), op(o * 0.8)));
export function ciel() {
  let s = `<rect width="1000" height="560" fill="url(#sky)"/>`;
  const sec = E.meteo !== 'pluie';
  if (E.tod === 'nuit' && sec) {
    s += fois(46, (i) => `<circle${i % 4 ? '' : ' class="twinkle"'} cx="${(i * 197) % 1000}" cy="${((i * 89) % 250) + 6}" r="${(i % 3) * 0.4 + 0.7}" fill="#fff6df" opacity="${0.45 + (i % 4) * 0.13}"/>`);
    s += halo(742, 92, 110, 0.55) + p('M742 62A30 30 0 1 0 768 108A25 25 0 1 1 742 62Z', '#fbf0cf');
  } else if (sec) {
    const [x, y, r] = { aube: [210, 300, 30], jour: [770, 104, 34], soir: [700, 290, 36] }[E.tod];
    s += `<circle cx="${x}" cy="${y}" r="${r * 4.6}" fill="url(#sun)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff5d8"/>`;
  }
  const c = !sec ? mix(ciel3()[1], '#4b5468', E.tod === 'nuit' ? 0.1 : 0.42) : E.tod === 'nuit' ? '#3d4770' : E.tod === 'soir' ? '#e8a981' : E.tod === 'aube' ? '#ffe3cf' : '#fffaf0';
  const o = E.meteo === 'soleil' ? 0.75 : 0.95;
  s += `<g class="drift">${nuage(190, 118, 0.9, c, o)}${E.meteo !== 'soleil' ? nuage(840, 150, 1.1, c, o) : ''}</g><g class="drift slow">${nuage(560, 70, E.meteo === 'soleil' ? 0.6 : 1.4, c, o * 0.9)}</g>`;
  return s;
}

// ---------- Lointain (sans encre : l'air le gomme) ----------
export const loin = (k) => mix(T('#6f7f8c'), ciel3()[2], k);
export const brume = (y = 300, h = 130) => `<rect y="${y}" width="1000" height="${h}" fill="url(#brume)"/>`;
export function toits(y = 300, s = 1, k = 0.5) {
  let d = `M0 ${SOL}V${y}`, x = 0, feux = '';
  for (let i = 0; x < 1000; i++) {
    const w = 40 + graine(i + s * 13) * 52, h = y - 18 + graine(i * 3 + s) * 66;
    d += `L${n(x)} ${n(h)}` + (graine(i + s * 7) > 0.62 ? `l${n(w * 0.5)} -16l${n(w * 0.5)} 16` : `h${n(w)}`);
    if (nuit()) for (let j = 0; j < 3; j++) if (graine(i * 5 + j + s) > 0.45) feux += `M${n(x + 8 + graine(i + j) * (w - 18))} ${n(h + 16 + j * 20)}h4v6h-4z`;
    x += w;
  }
  return p(`${d}V${SOL}Z`, loin(k)) + (feux ? p(feux, '#ffcf7d', op(0.75)) : '');
}
export const collines = (y, c, s = 1, amp = 40) => p(`M0 ${y + amp * 0.6}C${120 * s} ${y - amp * 0.6} 260 ${y - amp} 420 ${y + amp * 0.2}S700 ${y - amp} 1000 ${y + amp * 0.1}V${SOL + 20}H0Z`, mix(T(c), ciel3()[2], 0.35));

// ---------- Façades ----------
export function mur(x, y, w, h, c, o = {}) {
  let s = f(rect(x, y, w, h), T(c)) + p(rect(x, y, w, h), 'url(#mur)');
  if (o.brique) s += l(fois(Math.round((w * h) / 1500), (i) => { const a = x + 8 + graine(i + x) * (w - 30), b = y + 10 + Math.round((graine(i * 3 + y) * (h - 20)) / 9) * 9; return `M${n(a)} ${n(b)}h12m-12 0v5m12 -5v5m-12 0h12`; }), ombre(c, 0.34), 0.8, op(0.75));
  if (o.pierre) s += l(fois(Math.round((w * h) / 2600), (i) => { const a = x + 6 + graine(i + x) * (w - 34), b = y + 14 + Math.round((graine(i * 3 + y) * (h - 24)) / 16) * 16; return `M${n(a)} ${n(b)}h22m-8 0v12`; }), ombre(c, 0.22), 0.9, op(0.8));
  if (o.crepi) s += l(fois(Math.round((w * h) / 2400), (i) => `M${n(x + 6 + graine(i * 1.7 + x) * (w - 16))} ${n(y + 14 + graine(i * 2.9 + y) * (h - 24))}q3 -2 6 0`), ombre(c, 0.2), 1, op(0.7));
  if (o.use) s += p(`M${x + w * 0.2} ${y}q6 ${h * 0.2} 2 ${h * 0.34}q14 -10 16 -${h * 0.34}ZM${x + w * 0.72} ${y}q-2 ${h * 0.16} 3 ${h * 0.26}q10 -8 9 -${h * 0.26}Z`, ombre(c, 0.3), op(0.35));
  s += p(rect(x, y, w, Math.min(12, h * 0.1)), '#1c1230', op(0.2));
  if (o.socle !== 0) s += f(rect(x, y + h - 16, w, 16), ombre(c, 0.26), 1.3);
  if (o.corniche !== 0) s += f(rect(x - 6, y - 9, w + 12, 10, 1.5), clair(c, 0.35), 1.6) + l(`M${x - 5} ${y - 2}h${w + 10}`, ombre(c, 0.3), 1);
  return s;
}
const allume = (i) => nuit() && graine(i * 1.31 + 4) < (E.tod === 'nuit' ? 0.5 : 0.62);
/** Fenêtre : cadre, vitre, reflet ou intérieur éclairé ; volets, appui, garde-corps, rideau. */
export function fen(x, y, w, h, i = 0, o = {}) {
  const cad = o.cadre || '#efe6d4', on = o.feu ?? allume(i), arc = o.arc ? w * 0.42 : 0;
  const F = (m) => (arc ? `M${n(x + m)} ${n(y + h - m)}V${n(y + arc)}Q${n(x + m)} ${n(y + m)} ${n(x + w / 2)} ${n(y + m)}Q${n(x + w - m)} ${n(y + m)} ${n(x + w - m)} ${n(y + arc)}V${n(y + h - m)}Z` : rect(x + m, y + m, w - 2 * m, h - 2 * m));
  let s = '';
  if (o.volets) {
    const v = T(o.volets), V = (a) => f(rect(a, y - 1, w * 0.42, h + 2), v, 1.3) + l(fois(Math.floor(h / 9), (k) => `M${n(a + 3)} ${n(y + 6 + k * 9)}h${n(w * 0.42 - 6)}`), ombre(o.volets, 0.4), 1);
    s += V(x - w * 0.45) + V(x + w * 1.03);
  }
  s += f(F(0), T(cad), 1.5) + p(F(3), on ? 'url(#wL)' : 'url(#wD)');
  if (on) s += o.vide ? '' : p(graine(i + 9) > 0.55 ? `M${n(x + 3)} ${n(y + 3)}h${n(w * 0.3)}q-2 ${n(h * 0.5)} -${n(w * 0.22)} ${n(h - 6)}h-${n(w * 0.08)}ZM${n(x + w - 3)} ${n(y + 3)}h-${n(w * 0.3)}q2 ${n(h * 0.5)} ${n(w * 0.22)} ${n(h - 6)}h${n(w * 0.08)}Z` : `M${n(x + w * 0.56)} ${n(y + h - 3)}v-${n(h * 0.2)}q0 -${n(h * 0.1)} ${n(w * 0.12)} -${n(h * 0.1)}t${n(w * 0.12)} ${n(h * 0.1)}v${n(h * 0.2)}Z`, '#b4582a', op(0.45));
  else s += p(`M${n(x + w * 0.16)} ${n(y + h - 4)}L${n(x + w * 0.56)} ${n(y + 4)}H${n(x + w * 0.8)}L${n(x + w * 0.4)} ${n(y + h - 4)}Z`, '#fff', op(nuit() ? 0.08 : 0.3));
  if (o.croix !== 0) s += l(`M${n(x + w / 2)} ${n(y + 2)}V${n(y + h - 2)}${h > w * 1.1 ? `M${n(x + 2)} ${n(y + h * 0.36)}H${n(x + w - 2)}` : ''}`, T(cad), 2.4) + l(F(3), ENCRE, 0.7, op(0.7));
  if (o.store && graine(i + 3) > 0.45) { const q = h * (0.2 + graine(i + 5) * 0.4); s += p(rect(x + 3, y + 3, w - 6, q), T('#e9dcc3')) + l(fois(Math.floor(q / 6), (k) => `M${n(x + 3)} ${n(y + 8 + k * 6)}h${n(w - 6)}`), ombre('#e9dcc3', 0.3), 0.8); }
  if (o.appui !== 0) s += f(rect(x - 3, y + h, w + 6, 5, 1), clair(cad, 0.3), 1.1);
  if (o.rail) s += l(`M${n(x - 5)} ${n(y + h * 0.56)}h${n(w + 10)}M${n(x - 5)} ${n(y + h + 1)}h${n(w + 10)}${fois(6, (k) => `M${n(x - 5 + (k * (w + 10)) / 5)} ${n(y + h * 0.56)}V${n(y + h)}`)}`, ENCRE, 1.5) + l(fois(3, (k) => `M${n(x + 2 + k * (w / 3))} ${n(y + h * 0.78)}q${n(w / 12)} -8 ${n(w / 6)} 0t${n(w / 6)} 0`), ENCRE, 0.9);
  if (o.fleurs) s += f(rect(x - 2, y + h - 2, w + 4, 8, 2), T('#a65336'), 1.2) + fois(6, (k) => p(rond(x + 3 + (k * (w - 6)) / 5, y + h - 4 - (k % 2) * 3, 4.6, 4), T(k % 2 ? '#5f8a4e' : o.fleurs)));
  return s;
}
export const grille = (x, y, cols, rows, w, h, gx, gy, o = {}) => fois(rows, (r) => fois(cols, (c) => fen(x + c * gx, y + r * gy, w, h, r * cols + c + x, o)));
export function porte(x, y, w, h, c, o = {}) {
  let s = f(rect(x - 6, y - 6, w + 12, h + 6), clair(o.cadre || '#e8dcc4', 0.1), 1.6) + f(rect(x, y, w, h), T(c), 1.6);
  const pan = (a, q) => l(`M${n(a)} ${n(y + (o.vitre ? h * 0.52 : 10))}h${n(q)}V${n(y + h - 12)}h-${n(q)}Z`, ombre(c, 0.45), 1.4);
  const d = o.double ? [x + 5, x + w / 2 + 4] : [x + 7], q = o.double ? w / 2 - 9 : w - 14;
  d.forEach((a) => { s += pan(a, q); if (o.vitre) s += f(rect(a, y + 9, q, h * 0.38), nuit() ? 'url(#wL)' : 'url(#wD)', 1.1) + p(`M${n(a + 3)} ${n(y + 9 + h * 0.34)}l${n(q * 0.5)} -${n(h * 0.32)}h${n(q * 0.2)}l-${n(q * 0.5)} ${n(h * 0.32)}Z`, '#fff', op(0.25)); });
  if (o.double) s += l(`M${n(x + w / 2)} ${n(y)}V${n(y + h)}`);
  return s + f(rond(x + (o.double ? w / 2 - 7 : w - 9), y + h * 0.56, 2.4), T('#e2b04a'), 0.9) + p(rect(x - 12, y + h - 4, w + 24, 5), ombre('#cfc4b0', 0.1), trait(1.2));
}
export function enseigne(x, y, w, h, t, c, o = {}) {
  const z = o.taille || h * 0.62;
  return (nuit() ? halo(x + w / 2, y + h / 2, w * 0.62, 0.55) : '') + f(rect(x, y, w, h, o.r ?? 3), nuit() ? mix(c, '#fff', 0.06) : T(c), 1.8) + l(rect(x + 4, y + 4, w - 8, h - 8, 2), o.encre || '#f6ecda', 1, op(0.55)) + texte(n(x + w / 2), n(y + h / 2 + z * 0.35), t, z, o.encre || '#f6ecda', ` letter-spacing="${o.ls ?? 2}"`);
}
export const store = (x, y, w, c, d = 30, c2 = '#f4ead8') => f(`M${x} ${y}H${x + w}L${x + w + 10} ${y + d}H${x - 10}Z`, T(c)) + fois(Math.round(w / 34), (i) => { const q = w / Math.round(w / 34), a = i * q; return i % 2 ? p(`M${n(x + a)} ${y}h${n(q)}L${n(x - 10 + ((a + q) / w) * (w + 20))} ${y + d}H${n(x - 10 + (a / w) * (w + 20))}Z`, T(c2)) : ''; }) + f(`M${x - 10} ${y + d}${fois(Math.round((w + 20) / 17), () => `q${n((w + 20) / Math.round((w + 20) / 17) / 2)} 10 ${n((w + 20) / Math.round((w + 20) / 17))} 0`)}Z`, ombre(c, 0.12), 1.3) + p(`M${x - 8} ${y + d + 6}h${w + 16}v16h-${w + 16}Z`, '#1c1230', op(0.2));
export const vitrine = (x, y, w, h, o = {}) => f(rect(x, y, w, h), T(o.cadre || '#4b3325')) + p(rect(x + 5, y + 5, w - 10, h - 10), nuit() ? 'url(#wL)' : 'url(#wD)') + (o.dedans || '') + p(`M${n(x + w * 0.12)} ${n(y + h - 5)}L${n(x + w * 0.4)} ${n(y + 5)}h${n(w * 0.14)}L${n(x + w * 0.26)} ${n(y + h - 5)}Z`, '#fff', op(nuit() ? 0.14 : 0.3)) + l(rect(x + 5, y + 5, w - 10, h - 10), ENCRE, 0.9);
/** Toit à deux pans vu de face ou en longueur, avec tuiles. */
export const toit = (x, y, w, h, c, o = {}) => {
  const a = o.pente ?? w * 0.14, d = o.pignon ? `M${x} ${y}L${x + w / 2} ${y - h}L${x + w} ${y}Z` : `M${x} ${y}L${n(x + a)} ${y - h}H${n(x + w - a)}L${x + w} ${y}Z`;
  return f(d, T(c)) + (o.lisse ? '' : l(fois(Math.round(h / 12), (i) => { const t = (i + 0.7) / (h / 12 + 0.6), q = (o.pignon ? w / 2 : a) * t; return fois(Math.round((w - 2 * q) / 26), (k) => `M${n(x + q + 8 + k * 26 + (i % 2) * 10)} ${n(y - h * t)}q5 6 10 0`); }), ombre(c, 0.42), 1.1, op(0.8))) + p(o.pignon ? `M${x + w / 2} ${y - h}L${x + w} ${y}H${n(x + w * 0.62)}Z` : `M${n(x + w - a)} ${y - h}L${x + w} ${y}h-${n(a * 1.1)}L${n(x + w - a * 1.4)} ${y - h}Z`, '#1c1230', op(0.18)) + f(rect(x - 5, y - 3, w + 10, 7, 2), ombre(c, 0.3), 1.4);
};
export const cheminee = (x, y, c = '#a65f45') => f(rect(x, y, 20, 34), T(c), 1.5) + f(rect(x - 3, y - 5, 26, 7, 1), ombre(c, 0.2), 1.3);
export const colonne = (x, y, w, h, c = '#efe6d2') => f(rect(x, y + 10, w, h - 20), T(c), 1.5) + p(rect(x + w * 0.62, y + 10, w * 0.38, h - 20), ombre(c, 0.2), op(0.7)) + l(`M${n(x + w * 0.25)} ${y + 16}V${y + h - 16}M${n(x + w * 0.5)} ${y + 16}V${y + h - 16}`, ombre(c, 0.25), 1) + f(rect(x - 5, y, w + 10, 11, 2), clair(c, 0.3), 1.4) + f(rect(x - 5, y + h - 11, w + 10, 11, 2), ombre(c, 0.1), 1.4);
export const fronton = (x, y, w, h, c = '#efe6d2') => f(`M${x} ${y}L${x + w / 2} ${y - h}L${x + w} ${y}Z`, clair(c, 0.2)) + f(`M${x + w * 0.12} ${y - 7}L${x + w / 2} ${y - h + 12}L${x + w * 0.88} ${y - 7}Z`, ombre(c, 0.12), 1.2) + f(rect(x - 8, y - 4, w + 16, 12, 2), clair(c, 0.35), 1.6);
export const marches = (x, w, nb = 3, c = '#d9cfba', y = SOL) => fois(nb, (i) => f(rect(x - i * 10, y + i * 8 - 2, w + i * 20, 9, 1), i % 2 ? ombre(c, 0.12) : T(c), 1.3));
export const drapeau = (x, y, a, b, c, h = 130) => f(rect(x, y, 4, h, 1), T('#8d8f92'), 1.1) + f(rond(x + 2, y - 2, 3.4), T('#e2b04a'), 1) + [a, b, c].map((k, i) => p(`M${x + 4 + i * 19} ${y + 4 + i * 1.5}q10 5 19 1.5v34q-10 4 -19 -1.5Z`, T(k))).join('') + l(`M${x + 4} ${y + 4}q10 5 19 1.5t19 1.5t19 1.5v34q-10 3 -19 -1.5t-19 -1.5t-19 -1.5Z`, ENCRE, 1.4);
export const tricolore = (x, y, h) => drapeau(x, y, '#2d4f93', '#f4efe4', '#c43a35', h);

// ---------- Végétation ----------
const FEUILLES = { vert: '#5f9152', sombre: '#3d6e4a', olive: '#8a9a4f', roux: '#c4733a', rose: '#dc97a0' };
export function arbre(x, y, k = 1, c = 'vert', s = 0) {
  const C = FEUILLES[c] || c, M = (a, b, rx, ry, am = 7, q = 13) => `${moutonne(a, b, rx, ry, 0, 360, q, am)}Z`;
  const touffes = [[-34, -118, 36, 28], [32, -122, 38, 30], [0, -158, 42, 34], [-4, -108, 48, 26]];
  return g(x, y, k, p(rond(0, 2, 50, 6), '#1c1230', op(0.25)) + f('M-9 0C-6 -30 -8 -60 -20 -92L-13 -95C-6 -82 -2 -76 -1 -70C2 -82 8 -92 18 -100L24 -95C12 -80 8 -50 11 0C14 2 -14 3 -9 0Z', T('#7a5138')) + p('M3 0C4 -30 4 -56 10 -80C8 -50 8 -24 11 0Z', ombre('#7a5138', 0.4))
    + touffes.map(([a, b, rx, ry], i) => f(M(a, b, rx, ry, 7, 11 + ((i + s) % 3)), T(C), 2)).join('') + touffes.map(([a, b, rx, ry]) => p(M(a + 1, b + 2, rx * 0.94, ry * 0.92, 5), T(C))).join('')
    + touffes.map(([a, b, rx, ry]) => p(M(a + 8, b + 9, rx * 0.68, ry * 0.6, 4, 9), ombre(C, 0.22), op(0.75)) + p(M(a - 9, b - 9, rx * 0.5, ry * 0.42, 4, 8), clair(C, 0.28), op(0.8))).join('')
    + l(fois(11, (i) => `M${n(-56 + graine(i + s) * 112)} ${n(-180 + graine(i * 2 + s) * 86)}q4 -5 8 0`), ombre(C, 0.45), 1.2, op(0.8)));
}
export const buisson = (x, y, k = 1, c = 'vert', fleur) => { const C = FEUILLES[c] || c; return g(x, y, k, p(rond(0, 1, 52, 5), '#1c1230', op(0.22)) + f(`${moutonne(0, -16, 46, 20, 180, 360, 9, 7)}L46 0H-46Z`, T(C)) + p(`${moutonne(8, -8, 36, 12, 180, 360, 8, 4)}L44 0H-28Z`, ombre(C, 0.24), op(0.8)) + p(`${moutonne(-12, -22, 22, 9, 0, 360, 8, 3)}Z`, clair(C, 0.28), op(0.8)) + (fleur ? fois(9, (i) => p(rond(-38 + i * 9.5, -14 - graine(i) * 18, 3.6), T(fleur), trait(0.8))) : '')); };
export const cypres = (x, y, k = 1) => g(x, y, k, p(rond(0, 1, 20, 4), '#1c1230', op(0.22)) + f('M-4 0V-14H4V0Z', T('#6b4632'), 1.3) + f('M0 -196C12 -160 21 -100 18 -40C17 -14 -17 -14 -18 -40C-21 -100 -12 -160 0 -196Z', T('#3f6b4b')) + p('M3 -186C13 -150 20 -100 17 -40C16 -20 2 -18 4 -40C8 -90 8 -140 3 -186Z', ombre('#3f6b4b', 0.3)) + l('M-8 -60q4 -8 8 0M-6 -100q4 -8 8 0M-10 -34q4 -6 8 0M-2 -140q3 -6 6 0', clair('#3f6b4b', 0.3), 1.4));
export const palmier = (x, y, k = 1, s = 1) => {
  const F = (a, b, q, r) => f(`M4 -196Q${a * 0.5} ${b - 26} ${a} ${b}Q${q} ${r} 4 -188Z`, T('#5c8a4a'), 1.6) + l(`M6 -192Q${n(a * 0.5)} ${b - 12} ${n(a * 0.94)} ${b - 1}`, ombre('#5c8a4a', 0.45), 1.1) + l(fois(5, (i) => { const t = 0.3 + i * 0.14; return `M${n(a * t)} ${n(-194 + (b + 180) * t * t)}l${n(a * 0.02)} ${10 + i}`; }), ombre('#5c8a4a', 0.4), 1);
  return g(x, y, k, `<g transform="scale(${s} 1)">${p(rond(0, 2, 34, 5), '#1c1230', op(0.25))}${f('M-8 0C-14 -70 -10 -130 0 -194L10 -192C2 -130 2 -66 10 0Z', T('#9a7350'))}${p('M4 0C0 -66 2 -130 8 -192L10 -192C2 -130 2 -66 10 0Z', ombre('#9a7350', 0.4))}${l(fois(11, (i) => `M${n(-9 + i * 0.4)} ${-14 - i * 16}q8 6 16 -1`), ombre('#9a7350', 0.5), 1.2)}${F(-88, -150, -40, -172)}${F(96, -146, 44, -170)}${F(-70, -214, -30, -206)}${F(78, -218, 36, -208)}${F(8, -252, 24, -216)}${F(-96, -184, -44, -188)}${F(100, -184, 46, -188)}${fois(3, (i) => f(rond(-6 + i * 9, -184 + (i % 2) * 6, 6), T('#7a4e2d'), 1.2))}</g>`);
};
export const pot = (x, y, k = 1, c = '#a65336') => g(x, y, k, f('M-18 -34H18L13 0H-13Z', T(c), 1.5) + f(rect(-21, -40, 42, 8, 2), clair(c, 0.18), 1.4) + [[-24, -92, -10], [-12, -112, -4], [4, -120, 2], [20, -104, 6], [30, -84, 10]].map(([a, b, q]) => f(`M0 -38Q${q - 10} ${(b - 38) / 2} ${a} ${b}Q${q + 12} ${(b - 38) / 2 + 8} 2 -38Z`, T('#4d7d52'), 1.3)).join(''));

// ---------- Mobilier urbain ----------
export const lampadaire = (x, y = SOL + 4, k = 1) => (nuit() ? halo(x, y - 178 * k, 84 * k) : '') + g(x, y, k, f(rect(-3, -168, 6, 168), T('#3a4447'), 1.3) + f('M-9 0C-9 -14 -5 -18 -5 -24H5C5 -18 9 -14 9 0Z', T('#3a4447'), 1.3) + f('M-11 -190H11L8 -166H-8Z', nuit() ? '#fff0bd' : T('#e8ecdf'), 1.4) + f('M-14 -190Q0 -206 14 -190Z', T('#3a4447'), 1.4));
export const banc = (x, y, k = 1) => g(x, y, k, p(rond(0, 1, 56, 4), '#1c1230', op(0.22)) + l('M-40 0V-34M40 0V-34', ENCRE, 4) + f(rect(-50, -30, 100, 7, 2), T('#a8744a'), 1.4) + f(rect(-50, -54, 100, 7, 2), T('#a8744a'), 1.4) + f(rect(-50, -44, 100, 7, 2), ombre('#a8744a', 0.1), 1.4));
export const poubelle = (x, y, c = '#3d6e5a') => f(`M${x - 13} ${y - 36}H${x + 13}L${x + 10} ${y}H${x - 10}Z`, T(c), 1.5) + f(rect(x - 15, y - 42, 30, 8, 3), ombre(c, 0.2), 1.4);
export const barriere = (x0, x1, y, c = '#efe6d4', pas = 17, h = 40) => fois(Math.floor((x1 - x0) / pas), (i) => f(`M${x0 + i * pas} ${y}V${y - h + 6}L${x0 + i * pas + 5} ${y - h}L${x0 + i * pas + 10} ${y - h + 6}V${y}Z`, T(c), 1.2)) + f(rect(x0 - 4, y - h * 0.7, x1 - x0, 5), clair(c, 0.2), 1.1) + f(rect(x0 - 4, y - h * 0.3, x1 - x0, 5), clair(c, 0.2), 1.1);
export const grilleFer = (x0, x1, y, h = 60) => l(fois(Math.floor((x1 - x0) / 13), (i) => `M${x0 + i * 13} ${y}V${y - h}`), ENCRE, 2) + l(`M${x0} ${y - h * 0.86}H${x1}M${x0} ${y - h * 0.16}H${x1}`, ENCRE, 2.6);

// ---------- Sols ----------
const grain = (y0, y1, c, nb, s = 1) => l(fois(nb, (i) => `M${n(graine(i + s) * 1000)} ${n(y0 + graine(i * 2 + s) * (y1 - y0))}h${n(4 + graine(i) * 9)}`), c, 1.1, op(0.35));
const fuite = (y0, y1, pas, c, w = 1.1) => l(fois(Math.ceil(1700 / pas), (i) => { const b = -350 + i * pas, k = (y0 - 240) / (y1 - 240); return `M${n(500 + (b - 500) * k)} ${y0}L${n(b)} ${y1}`; }), c, w, op(0.45));
/** Rue complète : trottoir d'en face, chaussée, bordure et trottoir du premier plan. */
export function rue(o = {}) {
  const c = o.trottoir || '#c9bfae', r = o.route || '#6b6a6d';
  return p(rect(0, SOL, 1000, 16), T(c)) + l(`M0 ${SOL}H1000`, ENCRE, 1.8) + f(rect(-4, SOL + 14, 1008, 7), ombre(c, 0.2), 1.3)
    + p(rect(0, SOL + 21, 1000, 49), T(r)) + p(rect(0, SOL + 21, 1000, 9), '#1c1230', op(0.22)) + grain(SOL + 26, 498, ombre(r, 0.5), 40) + p(fois(8, (i) => `M${40 + i * 132} 472h56l-3 5h-56Z`), T('#f2e8d4'), op(0.8))
    + f(rect(-4, 499, 1008, 10), clair(c, 0.25), 1.6) + l(fois(16, (i) => `M${i * 66 + 20} 500v8`), ombre(c, 0.35), 1) + p(rect(0, 509, 1000, 51), T(c)) + fuite(509, 560, 92, ombre(c, 0.45)) + l('M0 531H1000', ombre(c, 0.45), 1.1, op(0.45)) + p(rect(0, 509, 1000, 51), 'url(#sol)') + grain(512, 556, ombre(c, 0.5), 26, 5);
}
export function dalle(c = '#d3c7b2', pas = 110, y = SOL) {
  return p(rect(0, y, 1000, 560 - y), T(c)) + fuite(y, 560, pas, ombre(c, 0.42)) + l([0.14, 0.36, 0.66].map((k) => `M0 ${n(y + (560 - y) * k)}H1000`).join(''), ombre(c, 0.42), 1.1, op(0.5)) + p(rect(0, y, 1000, 560 - y), 'url(#sol)') + l(`M0 ${y}H1000`, ENCRE, 1.8) + grain(y + 8, 556, ombre(c, 0.5), 22, 3);
}
export function terrain(c, o = {}) {
  const y = o.y || SOL, d = `M0 ${y}C260 ${y - 8} 520 ${y + 8} 1000 ${y - 2}V560H0Z`;
  return f(d, T(c)) + p(`M0 ${y + 34}C300 ${y + 22} 640 ${y + 46} 1000 ${y + 28}V560H0Z`, clair(c, 0.14), op(0.7)) + p(`M0 ${y + 88}C340 ${y + 74} 700 ${y + 100} 1000 ${y + 84}V560H0Z`, ombre(c, 0.12), op(0.6))
    + (o.herbe ? l(fois(54, (i) => { const a = graine(i + 2) * 1000, b = y + 12 + graine(i * 2) * (545 - y); return `M${n(a)} ${n(b)}q-3 -7 -5 -9M${n(a)} ${n(b)}q1 -8 2 -11M${n(a)} ${n(b)}q4 -6 7 -8`; }), ombre(c, 0.4), 1.2, op(0.65)) : grain(y + 8, 556, ombre(c, 0.5), 60, 2));
}
export const mer = (y0, y1) => p(rect(0, y0, 1000, y1 - y0), T('#4a9bab')) + p(rect(0, y0, 1000, 12), clair('#4a9bab', 0.35), op(0.6)) + p(rect(0, y1 - (y1 - y0) * 0.3, 1000, (y1 - y0) * 0.3), clair('#6fc0bd', 0.1), op(0.55)) + l(fois(16, (i) => `M${n(graine(i) * 960)} ${n(y0 + 14 + graine(i * 3) * (y1 - y0 - 22))}q9 -5 18 0t18 0`), '#fff8e6', 1.6, op(0.5));
/** Bassin de lumière au sol sous un éclairage, la nuit. */
export const flaque = (x, y, rx = 90) => (nuit() ? `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${n(rx * 0.16)}" fill="#ffd58a" opacity=".2"/>` : '');

// ---------- Voitures ----------
export function carSVG(x, y, c, k = 1, type = 'citadine') {
  const R = (a, r = 17) => f(rond(a, -r + 2, r), '#26252a', 1.8) + f(rond(a, -r + 2, r * 0.58), T('#c3c4c2'), 1.1) + l(fois(5, (i) => { const t = i * 1.257 + 0.3; return `M${a} ${-r + 2}l${n(Math.cos(t) * r * 0.52)} ${n(Math.sin(t) * r * 0.52)}`; }), ENCRE, 1.3);
  const S = {
    citadine: { c: 'M-90 -14C-94 -34 -84 -42 -66 -46C-56 -66 -44 -78 -14 -80C18 -82 36 -72 52 -50C74 -48 90 -42 92 -26L93 -13H-90Z', v: ['M-54 -48C-46 -64 -36 -71 -12 -72V-48Z', 'M-5 -72C18 -73 30 -66 42 -48H-5Z'], r: [-54, 56], h: -13 },
    compacte: { c: 'M-98 -14C-101 -32 -92 -42 -72 -45C-54 -66 -42 -74 -10 -75C22 -76 44 -66 60 -46C84 -44 98 -38 100 -24L100 -13H-98Z', v: ['M-60 -46C-48 -62 -38 -67 -10 -68V-46Z', 'M-3 -68C22 -69 36 -62 49 -46H-3Z'], r: [-58, 62], h: -13 },
    suv: { c: 'M-102 -16C-105 -44 -98 -56 -82 -60C-74 -84 -64 -96 -34 -97H20C46 -97 60 -84 72 -60C94 -58 104 -50 105 -30L105 -15H-102Z', v: ['M-70 -60C-64 -78 -56 -88 -34 -89H-22V-60Z', 'M-14 -89H18C38 -89 50 -78 60 -60H-14Z'], r: [-60, 64], rr: 21, h: -15 },
    sport: { c: 'M-110 -14C-112 -28 -100 -38 -76 -41C-52 -56 -28 -63 4 -62C36 -61 58 -52 80 -40C102 -37 114 -28 114 -14H-110Z', v: ['M-50 -42C-34 -52 -18 -56 2 -56V-42Z', 'M9 -56C32 -55 48 -49 62 -41L9 -42Z'], r: [-66, 70], rr: 18, h: -13, plus: f('M-112 -44H-84L-88 -38H-108Z', ombre(c, 0.3), 1.4) },
    collection: { c: 'M-102 -15C-106 -34 -96 -44 -76 -46C-68 -48 -60 -48 -54 -50C-44 -74 -26 -82 6 -82C34 -82 48 -72 58 -50C86 -50 102 -44 106 -28L106 -14H-102Z', v: ['M-44 -50C-36 -66 -24 -73 2 -74V-50Z', 'M9 -74C30 -74 40 -66 47 -50H9Z'], r: [-60, 64], h: -14, plus: l('M-102 -30H104', T('#f2ece0'), 2.4) },
  }[type] || null;
  if (!S) return carSVG(x, y, c, k, 'citadine');
  const vit = nuit() ? '#3a4568' : T('#bcd9e0'), r = S.rr || 17;
  return g(x, y, k, p(rond(0, 1, 112, 7), '#1c1230', op(0.32)) + f(S.c, T(c), 2) + `<g>${p(`M-104 -15C-60 -26 40 -30 108 -27V-13H-104Z`, ombre(c, 0.34), op(0.7))}${l('M-84 -38C-40 -42 40 -44 88 -38', clair(c, 0.5), 2, op(0.8))}</g>` + S.v.map((d) => f(d, vit, 1.5)).join('') + p('M-30 -50L-18 -68H-10L-22 -50ZM14 -50L22 -66H28L22 -50Z', '#fff', op(0.35)) + l(`M-8 -${type === 'suv' ? 60 : 46}V-18M-58 -18C-60 -30 -58 -38 -54 -42M50 -18C52 -28 50 -36 46 -42M4 -38h10M-44 -38h10`, ENCRE, 1.1, op(0.75)) + (S.plus || '') + S.r.map((a) => p(`M${a - r - 4} -13A${r + 4} ${r + 4} 0 0 1 ${a + r + 4} -13Z`, ENCRE) + R(a, r)).join('') + f(rect(type === 'sport' ? 98 : 84, -40, 13, 9, 4), nuit() ? '#fff0b8' : T('#f6f0dc'), 1.3) + f(rect(type === 'sport' ? -110 : type === 'citadine' ? -91 : -101, -40, 8, 10, 2), nuit() ? '#ff6a4d' : T('#b5382e'), 1.2) + (nuit() ? `<path d="M98 -40L230 -18V8L98 -26Z" fill="#ffe9ad" opacity=".16"/>` : ''));
}
