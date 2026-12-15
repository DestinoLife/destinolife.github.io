// Personnages 2D en SVG. Origine = pieds du perso (0,0), hauteur adulte ≈ 345.
// Style « illustration adulte » : proportions réelles, ombres nettes ; réglage « Contours BD » pour l'encrage.
// Le dessin est dans perso/ : visage.js, cheveux.js, corps.js (corps et vêtements), outils.js.
import { PIECES, lookAge, tenueDuMoment } from '../data/look.js';
import { safeHex, shade, mix, n, palier, trace, ligne } from './perso/outils.js';
import { visage, mesures, lunettes, oreillesBijoux } from './perso/visage.js';
import { cheveux, coiffe } from './perso/cheveux.js';
import { corps, buste } from './perso/corps.js';

export { shade, mix };

const ENCRE = '#231F20';
let contoursBD = true; // trait d'encre par défaut, désactivable dans l'éditeur
export const setContoursBD = (v) => { contoursBD = !!v; };
export const contoursBDActifs = () => contoursBD;

// Croissance et vieillissement continus : plus de « paliers » visibles d'un anniversaire à l'autre
const ENFANCE = [[0, 1.2], [1, 1.12], [3, 0.96], [6, 0.8], [10, 0.52], [13, 0.26], [16, 0.05], [17, 0]];
const VIEUX = [[45, 0], [60, 0.35], [72, 0.7], [86, 1]];
const TAILLE = [[2, 176], [3, 190], [4, 204], [6, 230], [8, 254], [10, 276], [12, 298], [14, 322], [16, 338], [18, 345]];
const TETE = [[2, 0.43], [4, 0.45], [6, 0.465], [10, 0.49], [14, 0.52], [18, 0.54]];

/** Tout ce que le dessin doit savoir : apparence visible à cet âge, couleurs, morphologie. */
function preparer(p) {
  const age = p.age ?? 25, f = p.genre === 'f', raw = p.look || {};
  const look = lookAge({ ...raw, peau: safeHex(raw.peau, '#eabf9f'), cheveuxC: safeHex(raw.cheveuxC, '#2b1b11'), yeux: safeHex(raw.yeux, '#3b2414'), foulardC: safeHex(raw.foulardC, '#4b3a78'), rouge: safeHex(raw.rouge, '#b23a48') }, f ? 'f' : 'h', age);
  if (p.moment && !Object.hasOwn(PIECES, p.outfit || '')) Object.assign(look, tenueDuMoment(look, p.genre, age, p.moment));
  const etat = p.etat || {}, v = palier(VIEUX, age), e = palier(ENFANCE, age);
  // Les cheveux blanchissent, sauf teinture assumée jusqu'à 70 ans
  const gris = palier([[42, 0], [56, 0.45], [70, 0.85], [78, 1]], age);
  const hairC = mix(look.cheveuxC, '#dcdadd', gris);
  const peau = etat.pale ? mix(look.peau, '#cfc7bd', 0.32) : look.peau;
  const metier = Object.hasOwn(PIECES, p.outfit || '') ? PIECES[p.outfit] : null, tenue = { ...(metier || look.tenue) };
  for (const k of ['hautC', 'vesteC', 'basC', 'piedsC']) tenue[k] = safeHex(tenue[k], '#4a4750');
  const sansPoche = age < 11 || ['jupe', 'jupelongue'].includes(tenue.bas) || ['robe', 'robelongue'].includes(tenue.haut) || ['manteau', 'blouse', 'blazer', 'surchemise'].includes(tenue.veste) || ['foot', 'basket', 'boxe', 'police', 'militaire'].includes(p.outfit);
  return { age, f, look, etat, e, v, hairC, peau, tenue, h: etat.humeur ?? (age < 2 ? 0.45 : 0.15), enfant: age < 13, rond: look.corpulence === 'rond', poche: !sansPoche, BD: contoursBD ? ENCRE : null };
}

/** Tête complète en deux couches : ce qui passe derrière le corps, ce qui passe devant. */
function tete(P, u) {
  const { look } = P, m = mesures(P), k = n((m.w / 34.3) * 100) / 100;
  const chapeau = P.tenue.tete || look.acc.find((a) => ['casquette', 'casquette_envers', 'bonnet', 'bob', 'chapeau', 'bandeau', 'casque'].includes(a));
  // Coiffure haute sous un couvre-chef : on la rabat
  const basse = chapeau && !['bandeau', 'casque'].includes(chapeau) ? { queue: 'queuebasse', demiqueue: 'lisse', chignon: 'queuebasse', macarons: 'queuebasse' }[look.coiffure] : null;
  const H = cheveux(P.age < 2 ? 'duvet' : basse || look.coiffure, P.hairC, { BD: P.BD, peau: P.peau, foulard: look.foulardC, u }) || {};
  const voile = look.coiffure === 'foulard';
  const C = chapeau && !(voile && !P.tenue.tete) ? coiffe(chapeau, u, P.BD) : null;
  // Sous un couvre-chef, seuls les cheveux qui dépassent sous le bord restent visibles
  const coupe = C && !C.tout && !voile;
  const g = (s, c) => (s ? `<g transform="scale(${k} 1)"${c ? ` clip-path="url(#${u}h)"` : ''}>${s}</g>` : '');
  return {
    back: (coupe ? `<clipPath id="${u}h"><path d="M-36.4 -27C-40 -24 -47 -21 -53 -12C-60 -2 -66 10 -68 30V140H68V30C66 10 60 -2 53 -12C47 -21 40 -24 36.4 -27C20 -19 -20 -19 -36.4 -27Z"/></clipPath>` : '') + g(H.back, coupe),
    front: visage(P, u, { ombre: C && !C.tout ? C.ombre || 'M-42 -62H42V-12C20 -20 -20 -20 -42 -12Z' : H.ombre, oreilles: H.oreilles }) + g(H.front, coupe) + (H.oreilles === false ? '' : oreillesBijoux(P)) + lunettes(P, u) + (C ? g(C.front) : ''),
  };
}

const stature = (P) => palier(TAILLE, P.age) * (P.f ? 1 - 0.035 * (1 - P.e) : 1) * (1 + P.look.forme.taille * 0.035) * (1 - P.v * 0.025);
const echelleTete = (P) => palier(TETE, P.age) * (P.f ? 0.975 : 1);
/** Hauteur du centre du visage et taille de la tête, pour cadrer un gros plan. */
export function cadreVisage(p) {
  const P = preparer(p);
  return P.age < 2 ? { y: -95, k: 0.65 } : { y: -stature(P) + 52 * echelleTete(P), k: echelleTete(P) };
}

// p : { look, genre, age, outfit, etat }, u : préfixe unique pour les ids.
export function avatarSVG(p, u = 'av') {
  const P = preparer(p);
  if (P.age < 2) return bebe(P, u);
  const { e } = P;
  const h = stature(P);
  const k = echelleTete(P), m = mesures(P);
  const ty = -h + 52 * k;
  // Enfants : jambes et cou plus courts, buste plus large
  const q = 1 - 0.17 * e, gain = 190 * (1 - q), sy = (-(ty + m.cy * k) - 1) / (293 - gain - 8 * e), sx = sy * (1 + e * 0.08);
  const T = tete(P, u), B = corps(P, u), g = (s) => (s ? `<g transform="translate(0 ${n(ty)}) scale(${n(k * 1000) / 1000})">${s}</g>` : '');
  const haut = (s) => (gain > 1 ? `<g transform="translate(0 ${n(gain)})">${s}</g>` : s);
  const c = `<g transform="scale(${sx.toFixed(3)} ${sy.toFixed(3)})">`;
  return `<ellipse cx="0" cy="1" rx="${n(50 * sx)}" ry="${n(6.5 * sy)}" fill="#1a0e2a" opacity=".3"/><g class="idle">${g(T.back)}${B.derriere ? `${c}${haut(B.derriere)}</g>` : ''}${c}<g transform="scale(1 ${n(q * 100) / 100})">${B.bas}</g>${haut(B.svg)}</g>${g(T.front)}</g>`;
}

// Portrait léger (tête et épaules) pour les vignettes Relations, l'arbre et le Guide. Cadre : -56 -62 112 112.
export function miniAvatarSVG(p, u = 'm') {
  const P = preparer({ ...p, age: p.age ?? 30 });
  if (p.outfit === undefined) P.tenue.tete = undefined;
  const T = tete(P, u);
  return `<g transform="translate(0 -2) scale(.82)">${T.back}${buste(P, u)}${T.front}</g>`;
}

// ---------- Bébé (0-1 an) : couffin, puis assis sur son tapis d'éveil ----------
function bebe(P, u) {
  const { f, age, peau } = P, body = f ? '#e0a53f' : '#7fa596', bS = mix(body, '#160b28', 0.22), plaid = f ? '#f4e6d4' : '#e9dcc4', T = tete(P, u);
  const manche = (s) => `<path d="M${s * 24} -58Q${s * 42} -50 ${s * 38} -30" stroke="${s > 0 ? bS : body}" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="${s * 37.5}" cy="-25" r="7" fill="${peau}"/>`;
  // Contour d'encre : la silhouette passe dessous, comme pour le corps des plus grands
  const encre = (d, plus = '') => (P.BD ? `<g fill="${P.BD}" stroke="${P.BD}" stroke-width="3.6" stroke-linejoin="round"><path d="${d}"/>${plus}</g>` : '');
  const tetine = `<g transform="translate(0 33)"><ellipse rx="8.6" ry="6" fill="${body}" stroke="${bS}" stroke-width="1.4"/><circle r="3.2" fill="${bS}"/><circle cy="2.6" r="4.6" fill="none" stroke="#fff8ee" stroke-width="1.6"/></g>`;
  if (age < 1) {
    return `<ellipse cx="0" cy="2" rx="76" ry="9" fill="#1a0e2a" opacity=".28"/><g class="idle">
      <path d="M-62 -13Q0 7 62 -13" stroke="#7a4e2d" stroke-width="6" fill="none" stroke-linecap="round"/>
      <g transform="translate(0 -92) scale(.62)">${T.back}${T.front}${tetine}</g>
      ${encre('M-58 -52H58L50 -15Q0 -3 -50 -15ZM-60 -56C-30 -46 30 -46 60 -56C62 -44 54 -38 44 -38C16 -32 -18 -32 -44 -38C-54 -38 -62 -44 -60 -56ZM-42 -62C-24 -72 24 -72 42 -62C46 -50 34 -42 0 -42C-34 -42 -46 -50 -42 -62Z')}<path d="M-58 -52H58L50 -15Q0 -3 -50 -15Z" fill="#c9965f"/><path d="M20 -52H58L50 -15Q36 -10 20 -8Z" fill="#a8743f" opacity=".7"/>
      ${ligne('M-54 -41Q0 -33 54 -41M-52 -30Q0 -21 52 -30M-50 -20Q0 -10 50 -20M-38 -50l5 38M-19 -50l3 42M0 -50v43M19 -50l-3 42M38 -50l-5 38', '#8f5f31', 1.6, ' opacity=".7"')}
      <path d="M-60 -56C-30 -46 30 -46 60 -56C62 -44 54 -38 44 -38C16 -32 -18 -32 -44 -38C-54 -38 -62 -44 -60 -56Z" fill="${plaid}"/>
      <path d="M-42 -62C-24 -72 24 -72 42 -62C46 -50 34 -42 0 -42C-34 -42 -46 -50 -42 -62Z" fill="${body}"/>${ligne('M-34 -57Q0 -48 34 -57', bS, 2, ' opacity=".7"')}
    </g>`;
  }
  return `<ellipse cx="0" cy="0" rx="80" ry="14" fill="${plaid}"/><ellipse cx="0" cy="0" rx="66" ry="10" fill="none" stroke="${body}" stroke-width="2.4" stroke-dasharray="7 6"/>
    <g class="idle">${P.BD ? [-1, 1].map((s) => `<path d="M${s * 24} -58Q${s * 42} -50 ${s * 38} -30" stroke="${P.BD}" stroke-width="16.6" stroke-linecap="round" fill="none"/><circle cx="${s * 37.5}" cy="-25" r="8.8" fill="${P.BD}"/>`).join('') : ''}${manche(-1)}${manche(1)}
    ${encre('M-28 -66C-32 -44 -36 -24 -34 -10H34C36 -24 32 -44 28 -66Q0 -78 -28 -66Z')}<path d="M-28 -66C-32 -44 -36 -24 -34 -10H34C36 -24 32 -44 28 -66Q0 -78 -28 -66Z" fill="${body}"/><path d="M12 -72Q22 -70 28 -66C32 -44 36 -24 34 -10H16C22 -30 20 -52 12 -72Z" fill="${bS}" opacity=".7"/>
    ${encre('M-6 -22C-22 -24 -40 -18 -46 -8C-44 0 -30 2 -8 -6ZM6 -22C22 -24 40 -18 46 -8C44 0 30 2 8 -6Z', [-1, 1].map((s) => `<ellipse cx="${s * 47}" cy="-6" rx="7.4" ry="6.4"/>`).join(''))}<path d="M-6 -22C-22 -24 -40 -18 -46 -8C-44 0 -30 2 -8 -6ZM6 -22C22 -24 40 -18 46 -8C44 0 30 2 8 -6Z" fill="${mix(body, '#160b28', 0.1)}"/><ellipse cx="-47" cy="-6" rx="7.4" ry="6.4" fill="${peau}"/><ellipse cx="47" cy="-6" rx="7.4" ry="6.4" fill="${peau}"/>
    ${ligne('M-8 -48a8 8 0 1 0 16 0a8 8 0 1 0 -16 0', '#fff8ee', 2.4, ' opacity=".55"')}
    <g transform="translate(0 -101) scale(.68)">${T.back}${T.front}</g></g>`;
}
export { trace };
