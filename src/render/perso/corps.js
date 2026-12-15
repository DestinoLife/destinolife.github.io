// Corps et vêtements 2D. Repère adulte : pieds à y = 0, menton à y = -293. Chaque pièce s'appuie sur la même
// charpente (épaules, coudes, poignets, hanches, genoux, chevilles), donc tout va avec toutes les corpulences.
import { mix, n, ombrePeau, ombreTissu, lumiere, lisse, trace, ligne, degrade, halo, luminosite } from './outils.js';
import * as T2 from './tenues.js';
import { haut as detailsHaut, jupe, basCourt, motifManche, colRoule, colSouple } from './hauts.js';
import { veste as detailsVeste, mancheVeste, stethoscope } from './vestes.js';
import { pantalon as detailsBas, chaussette, montantes, bottines, talons, claquettes } from './bas.js';
import { bijouxCou, bijouxPoignet, cravate, echarpe } from './accessoires.js';

const GABARITS = { mince: [-2.5, -3, -4, -2.5, 0.84, 0.88], normal: [0, 0, 0, 0, 1, 1], athletique: [3, 2.5, -1, 0, 1.14, 1.05], costaud: [6, 6, 5.5, 3, 1.27, 1.14], rond: [2.5, 7, 14, 8, 1.2, 1.18] };

function charpente(p) {
  const { f, enfant, look, etat } = p;
  const base = enfant ? [30.5, 29, 28, 28.5, 0.92, 0.96] : f ? [28.5, 26.5, 20.5, 30.5, 0.76, 0.95] : [35, 33.2, 30, 30.6, 1, 1];
  const g = GABARITS[look.corpulence] || GABARITS.normal;
  let [sh, ch, wa, hi, br, ja] = base.map((v, i) => (i < 4 ? v + g[i] * (f ? 0.8 : 1) : v * g[i]));
  if (etat.ventre) wa += 5;
  if (etat.muscle) { br *= 1.08; sh += 1.5; }
  const ex = Math.max(0, Math.max(wa, hi) + 3.5 - (sh + 3)) * 0.9, nk = f || enfant ? 11 : 14;
  const poche = p.poche;
  const bras = [-1, 1].map((s) => {
    const S = [s * (sh - 2.2), -265];
    return s > 0 && poche ? [S, [s * (sh + 14 + ex), -214], [s * (hi + 5), -181]] : [S, [s * (sh + 6 + ex), -217], [s * (sh + 8 + ex), -172]];
  });
  const jambes = [-1, 1].map((s) => [[s * (hi * 0.51), -176], [s * (hi * 0.48 + 1.8), -91], [s * (hi * 0.46 + 3.6), -12]]);
  return { sh, ch, wa, hi, br, ja, nk, bras, jambes };
}

// Membre : contour lisse autour d'un axe, avec une largeur à chaque point ; part : bande d'ombre côté droit
const milieu = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function bords(P, w) {
  const D = [], G = [];
  P.forEach((q, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;
    D.push([q[0] + nx * w[i], q[1] + ny * w[i]]);
    G.push([q[0] - nx * w[i], q[1] - ny * w[i]]);
  });
  return { D, G };
}
const membre = (P, w, plat) => {
  const { D, G } = bords(P, w);
  const r = n(w[0]); // départ arrondi (épaule, hanche)
  return `${lisse(G, false)}${lisse(D.reverse(), false, 'L')}${plat ? '' : `A${r} ${n(w[0] * 0.95)} 0 0 0 ${n(G[0][0])} ${n(G[0][1])}`}Z`;
};
const ombreMembre = (P, w, k = 0.3) => {
  const { D } = bords(P, w), { D: I } = bords(P, w.map((v, i) => (i === 0 ? v * 0.97 : v * k)));
  return `${lisse(I, false)}${lisse(D.reverse(), false, 'L')}Z`;
};
// Épaule : le haut du bras affleure la ligne du buste, quelle que soit l'épaisseur du tissu
const epaule = (B, w0, s) => [[B[0][0] + s * (7.6 - w0 * 0.86), -271.4 + w0 * 0.95 - Math.max(0, w0 - 10) * 0.35], B[1], B[2]];
const axe = ([a, b, c]) => [a, milieu(a, b), b, milieu(b, c), c];
const coupe = ([a, b, c], t) => (t <= 1 ? [a, milieu(a, b, t * 0.5), milieu(a, b, t)] : [a, milieu(a, b), b, milieu(b, c, (t - 1) * 0.5), milieu(b, c, t - 1)]);

export function corps(p, u) {
  const { f, enfant, look, BD, peau, tenue: t } = p;
  const feminin = f && !enfant, C = charpente(p), { sh, ch, wa, hi, br, ja, nk } = C;
  const o1 = ombrePeau(peau, 0.34), o2 = ombrePeau(peau, 0.58);
  // Une pièce : en mode BD, le contour de l'ensemble passe dessous, sans couture visible
  const piece = (L, c, w = 3.6) => {
    const d = L.filter(Boolean);
    return (BD ? `<g fill="${BD}" stroke="${BD}" stroke-width="${w}" stroke-linejoin="round">${d.map((x) => `<path d="${x}"/>`).join('')}</g>` : '') + `<g fill="${c}">${d.map((x) => `<path d="${x}"/>`).join('')}</g>`;
  };
  // Contours BD : la manche se fond dans l'épaule, sans trait rond d'articulation
  // (clip : contour du buste, pour effacer le haut du trait sans mordre sur la silhouette)
  const epauleBD = (a, w, c, s, clip) => {
    if (!BD) return '';
    const [x, y] = a[0], r = w[0] + 2.2;
    return `<g clip-path="url(#${u}${clip})"><path d="M${n(x - r)} ${n(y + 0.5)}C${n(x - r)} ${n(y - r * 1.36)} ${n(x + r)} ${n(y - r * 1.36)} ${n(x + r)} ${n(y + 0.5)}Z" fill="${c}"/>${clip === 'eb' ? '' : '</g>'}<path d="${membre([[x - s * 3.4, y + 1.2], [x - s * 3, y + 9]], [w[0] + 0.2, w[0] - 1.4])}" fill="${c}"/>${clip === 'eb' ? '</g>' : ''}`;
  };
  const decoupe = (id, L) => (BD ? `<clipPath id="${u}${id}">${L.map((d) => `<path d="${d}"/>`).join('')}</clipPath>` : '');
  const S = (c) => ombreTissu(c, luminosite(c) < 0.18 ? 0.5 : 0.3), Cl = (c) => lumiere(c, 0.2);

  const fin = (cs) => T2.traitFin(BD, cs);

  // ---------- Jambes et pieds ----------
  const lw = [14.2, 11.6, 8.2, 8.6, 5.2].map((v) => v * ja);
  const robe = t.haut === 'robe' || t.haut === 'robelongue';
  const bas = robe ? 'robe' : t.bas, bC = t.basC, bS = S(bC), bL = Cl(bC);
  const nu = ['short', 'jupe', 'jupelongue', 'robe'].includes(bas);
  let jambes = '';
  if (nu) jambes += piece(C.jambes.map((J) => membre(axe(J), lw)), peau) + C.jambes.map((J) => trace(ombreMembre(axe(J), lw), o1, ' opacity=".75"')).join('') + C.jambes.map((J) => ligne(`M${n(J[1][0] - 4)} -88q4 3 8 0`, o2, 1.2, ' opacity=".5"')).join('');
  if (t.chaussettes) jambes += C.jambes.map((J) => chaussette(J, [lw[3] + 0.8, lw[3] - 0.4, lw[4] + 1], t.chaussettes, S(t.chaussettes), piece, fin(S(t.chaussettes)))).join('');
  const pieds = C.jambes.map((J, i) => pied(i ? 1 : -1, J[2][0], t, peau, piece, S, fin)).join('');

  let pantalon = '';
  if (!['jupe', 'jupelongue', 'robe'].includes(bas)) {
    const E = { slim: [0.6, 0.6, 0.8, 0.4, 0.8], jean: [1.4, 1.8, 2.4, 2.2, 3.4], chino: [1.6, 2.2, 2.8, 2, 2.6], costume: [1.8, 2.6, 3.4, 3, 4], jogging: [2, 3.4, 4, 3.4, 2.2], cargo: [2.2, 4, 4.8, 4.4, 3.8], large: [2, 4, 6.6, 7.6, 10], short: [2.4, 4.4, 5] }[bas] || [1.4, 1.8, 2.4, 2.2, 3.4];
    const ax = C.jambes.map((J) => (bas === 'short' ? coupe(J, 0.82) : axe([J[0], J[1], [J[2][0], bas === 'large' ? -7 : -10]])));
    const la = ax[0].map((_, i) => (bas === 'short' ? [lw[0], lw[1] + 0.6, lw[1] - 0.4][i] : lw[i]) + E[i]);
    const tw = feminin ? wa + 1 : wa + 0.4, ty = -203;
    const bassin = `M${n(-tw)} ${ty}C${n(-tw - (feminin ? 2 : 0.4))} -194 ${n(-hi - E[0])} -188 ${n(-hi * 0.51 - la[0])} -174L${n(-hi * 0.51 - la[0] + 1)} -160L0 -153L${n(hi * 0.51 + la[0] - 1)} -160L${n(hi * 0.51 + la[0])} -174C${n(hi + E[0])} -188 ${n(tw + (feminin ? 2 : 0.4))} -194 ${n(tw)} ${ty}Z`;
    pantalon = piece([bassin, ...ax.map((a) => membre(a, la))], bC);
    pantalon += ax.map((a) => trace(ombreMembre(a, la, 0.28), bS, ' opacity=".8"')).join('') + trace(`M${n(tw * 0.5)} ${ty}H${n(tw)}C${n(tw + 2)} -194 ${n(hi + E[0])} -188 ${n(hi * 0.51 + la[0])} -174L${n(hi * 0.51 + la[0] - 1)} -162L${n(hi * 0.6)} -172Z`, bS, ' opacity=".8"');
    const KB = { C, c: bC, cs: bS, cl: bL, u, fin: fin(bS), piece, BD };
    if (bas === 'jean') pantalon += T2.jean(KB, ax, la, tw);
    else if (bas === 'costume') pantalon += T2.costume(KB, ax, la, tw, t.haut === 'chemise' || (feminin && ['manches', 'colroule', 'raye', 'debardeur'].includes(t.haut)));
    else pantalon += detailsBas(bas, KB, ax, la, tw);
  } else if (bas !== 'robe') {
    const y = bas === 'jupe' ? -116 : -42, l = bas === 'jupe' ? hi + 8 : hi + 11, tw = feminin ? wa + 1 : wa + 0.4;
    pantalon = jupe({ c: bC, cs: bS, cl: bL, u, piece, fin: fin(bS) }, tw, -203, hi, l, y);
  }

  // ---------- Haut ----------
  const H = t.haut, hC = t.hautC, hS = S(hC), hL = Cl(hC);
  const veste = t.veste && t.veste !== 'aucune' ? t.veste : null, ferme = ['uniforme', 'treillis'].includes(veste);
  const court = ['tshirt', 'polo', 'robe', 'maillot', 'hawai', 'tunique', 'crop', 'raye'].includes(H) && H !== 'raye';
  const ample = { tshirt: 2, manches: 1, debardeur: 0.6, polo: 1.6, chemise: 2, pull: 3, colroule: 1, sweat: 4, hoodie: 4.4, crop: 0.6, raye: 1.4, robe: 0.4, robelongue: 0.4, maillot: 3, hawai: 3.6, tunique: 3 }[H] ?? 2;
  const rentre = feminin && ['manches', 'colroule', 'raye', 'chemise', 'debardeur'].includes(H) || (!f && H === 'chemise' && ['costume', 'chino'].includes(bas));
  const ourlet = H === 'crop' ? -226 : robe ? -200 : rentre ? -199 : feminin ? -188 : -178;
  const peauCorps = H === 'crop' ? piece([torse(C, 0, -198, true)], peau) + trace(cote(C, 0, -198, true), o1, ' opacity=".7"') + ligne('M-.5 -214.6C.5 -213.4 .6 -211.8 0 -210.4', o2, 1.5) : '';

  const KH = { C, c: hC, cs: hS, cl: hL, u, y: ourlet, fin: fin(hS), piece, jeune: p.age < 16, feminin, rentre, robe, w: largeur(C, H === 'debardeur' ? 0.6 : ample, ourlet, H === 'debardeur' ? feminin : feminin && ample < 3) };

  // Bras nus sous les manches courtes
  const aw = [8.8, 8.2, 6.6, 6.2, 4.6].map((v) => v * br);
  const nus = court || H === 'debardeur';
  let brasPeau = '';
  const brasNu = nus && !(veste && veste !== 'gilethv') ? C.bras.map((B, i) => piece([membre(axe(epaule(B, aw[0], i ? 1 : -1)), aw)], peau) + (H === 'debardeur' ? epauleBD(axe(epaule(B, aw[0], i ? 1 : -1)), aw, peau, i ? 1 : -1, 'eb') : '') + trace(ombreMembre(axe(epaule(B, aw[0], i ? 1 : -1)), aw), o1, ` opacity="${i ? 0.85 : 0.6}"`) + ligne(`M${n(B[1][0] - 4)} -216q4 2.6 7 0`, o2, 1.1, ' opacity=".5"')) : ['', ''];
  // Poignet nu : la main prolonge le bras, sans trait de coupe
  brasPeau = brasNu.map((s, i) => { if (!s) return s; const a = axe(epaule(C.bras[i], aw[0], i ? 1 : -1)), q = a[4], b = a[3], l = Math.hypot(q[0] - b[0], q[1] - b[1]), d = [(q[0] - b[0]) / l, (q[1] - b[1]) / l], r = aw[4] - 0.1; const c = i ? mix(peau, o1, 0.55) : peau, P = (v) => [q[0] + d[0] * v, q[1] + d[1] * v]; return s + degrade(`${u}pn${i}`, ...P(-15), ...P(-2), [[0, c, 0], [1, c, 1]]) + trace(membre([P(-15), P(-2), P(3)], [r + 0.5, r, r - 0.2], 1), `url(#${u}pn${i})`); });

  const eLong = { manches: 1.4, colroule: 1.4, raye: 1.6, chemise: 2.4, pull: 3, sweat: 3.8, hoodie: 4, robelongue: 1.2 }[H] ?? 1.6;
  const manche = (i) => {
    const B = C.bras[i], s = i ? 1 : -1;
    if (H === 'debardeur') return '';
    if (court) {
      const w = [aw[0] + ample * 0.5 + 1, aw[1] + ample * 0.8 + 1.6, aw[1] + ample + 1.6], a = coupe(epaule(B, w[0], s), 0.62);
      return piece([membre(a, w)], hC) + epauleBD(a, w, hC, s, 'eh') + trace(ombreMembre(a, w, i ? 0.1 : 0.5), hS, ` opacity="${i ? 0.8 : 0.55}"`) + T2.emmanchure(a, w, s, BD, hS) + basCourt(a, w, KH, i, H);
    }
    return longue(i, hC, hS, eLong, ['pull', 'sweat', 'hoodie'].includes(H) ? 'cote' : H === 'chemise' ? 'poignet' : 'simple', 'eh', (a, w) => motifManche(H, a, w, KH, i));
  };
  const longue = (i, c, cs, e, bout, clip = 'ev', motif = null) => {
    const w = aw.map((v, k) => v + e * [0.7, 1, 1.15, 1, 0.8][k]), a = axe(epaule(C.bras[i], w[0], i ? 1 : -1)), q = a[4], b = a[3];
    let r = piece([membre(a, w)], c) + epauleBD(a, w, c, i ? 1 : -1, clip) + (motif ? motif(a, w) : '') + trace(ombreMembre(a, w, i ? 0.1 : 0.45), cs, ` opacity="${i ? 0.85 : 0.6}"`);
    r += T2.plisManche(a, w, cs, Cl(c), i) + T2.emmanchure(a, w, i ? 1 : -1, BD, cs);
    const f1 = milieu(b, q, bout === 'cote' ? 0.72 : 0.78);
    if (bout === 'cote') r += T2.basManche(f1, q, w[4] * 0.9, mix(c, cs, 0.4), cs, piece, fin(cs), true);
    if (bout === 'poignet') r += T2.basManche(f1, q, w[4] + 0.4, mix(c, '#ffffff', 0.12), cs, piece, fin(cs));
    if (bout === 'boutons') r += T2.boutonsManche(q, w[4], cs, Cl(c)) + fin(cs)(`M${n(q[0] - w[4])} ${n(q[1] - 1.8)}C${n(q[0] - 2)} ${n(q[1] - 0.4)} ${n(q[0] + 2)} ${n(q[1] - 0.4)} ${n(q[0] + w[4])} ${n(q[1] - 1.8)}`, 0.6);
    if (bout === 'simple') r += T2.surpiqure(`M${n(q[0] - w[4] + 0.6)} ${n(q[1] - 3)}C${n(q[0] - 2)} ${n(q[1] - 1.4)} ${n(q[0] + 2)} ${n(q[1] - 1.4)} ${n(q[0] + w[4] - 0.6)} ${n(q[1] - 3)}`, cs, 0.85);
    return r;
  };

  const serre = feminin && ample < 3, deb = `M${n(-nk - 2)} -279C${n(-nk - 5)} -278.4 ${n(-sh + 12)} -277.4 ${n(-sh + 9)} -276C${n(-sh + 9)} -262 ${n(-ch + 2)} -250 ${n(-ch - 0.4)} -238${flanc(C, 0.6, ourlet, feminin)}${flanc(C, 0.6, ourlet, feminin, true)}L${n(ch + 0.4)} -238C${n(ch - 2)} -250 ${n(sh - 9)} -262 ${n(sh - 9)} -276C${n(sh - 12)} -277.4 ${n(nk + 5)} -278.4 ${n(nk + 2)} -279C${n(nk - 0.6)} -262 9 -255.4 0 -255C-9 -255.4 ${n(-nk + 0.6)} -262 ${n(-nk - 2)} -279Z`;
  const contour = H === 'debardeur' ? deb : torse(C, ample, ourlet, serre, encolure(H, nk));
  let haut = peauCorps + piece([contour], hC) + decoupe('eh', [contour]);
  if (robe) haut = jupe(KH, wa + 0.6, -205, hi, hi + (H === 'robe' ? 10 : 13), H === 'robe' ? -108 : -34) + haut;
  haut += H === 'hoodie' ? T2.hoodie(KH, contour) : H === 'chemise' ? T2.chemise(KH, contour, rentre) : detailsHaut(H, KH, contour, t);

  // ---------- Cou ----------
  const cw = f || enfant ? 7.6 : 11.4;
  const cou = piece([`M${n(-cw)} -306H${n(cw)}V-286Q${n(cw + 5)} -279 ${n(sh - 7)} -273L${n(sh - 10)} -262L0 -252L${n(-sh + 10)} -262L${n(-sh + 7)} -273Q${n(-cw - 5)} -279 ${n(-cw)} -286Z`], peau) + trace(`M${n(-cw)} -302H${n(cw)}V-289Q0 -277 ${n(-cw)} -291Z`, o2, ' opacity=".7"') + ligne(`M${n(-cw + 1)} -273Q-4 -270 -1.6 -268M${n(cw - 1)} -273Q4 -270 1.6 -268`, o2, 1.2, ' opacity=".5"')
    + (H === 'debardeur' ? piece([`M${n(-cw)} -288C${n(-cw - 6)} -279 ${n(-sh + 8)} -276.4 ${n(-sh + 1)} -270.4L${n(-sh + 8)} -250L${n(sh - 8)} -250L${n(sh - 1)} -270.4C${n(sh - 8)} -276.4 ${n(cw + 6)} -279 ${n(cw)} -288Z`], peau) + trace(`M${n(-cw)} -292C${n(-cw * 0.4)} -291 ${n(cw * 0.4)} -291 ${n(cw)} -292L${n(cw)} -285L${n(-cw)} -285Z`, peau) + decoupe('eb', [-1, 1].map((s) => `M${n(s * (sh - 7.6))} -274.5C${n(s * (sh - 7.6))} -262 ${n(s * (ch - 0.6))} -250 ${n(s * (ch + 1.4))} -238C${n(s * (ch + 1.6))} -250 ${n(s * (sh - 0.6))} -262 ${n(s * (sh - 0.6))} -270.2C${n(s * (sh - 4))} -272.8 ${n(s * (sh - 6))} -273.9 ${n(s * (sh - 7.6))} -274.5Z`)) + trace(`M${n(-cw)} -302H${n(cw)}V-289Q0 -277 ${n(-cw)} -291Z`, o2, ' opacity=".7"') : '')
    + (look.tatouages.includes('cou') ? tatouCou(peau, cw) : '');

  // ---------- Veste ----------
  let V = { dos: '', corps: '', manche: () => '' };
  if (veste) V = vetementDessus(veste, t.vesteC, C, { t, piece, S, Cl, longue, feminin, u, fin, decoupe });

  // ---------- Mains ----------
  const mains = C.bras.map((B, i) => (i && p.poche ? mainPoche(B, peau, o1, o2, bC, bS, hi, piece, aw[4]) : main(B, i ? 1 : -1, br, peau, o1, o2, piece, look)));
  const tat = brasNu[0] ? [0, 1].map((i) => tatouBras(C.bras[i], aw, look, i, peau)) : ['', ''];
  const poignets = bijouxPoignet(C, look, aw, t.or);
  const brasI = (i) => mains[i] + brasPeau[i] + tat[i] + (veste && veste !== 'gilethv' ? '' : manche(i)) + (veste ? V.manche(i) : '') + (i && p.poche ? pocheDevant(hi, bC, bS, fin(bS)) : '') + poignets[i];
  const colliers = bijouxCou(look, t, nk), K2 = [hC, hS, hL, nk, piece, fin(hS)];
  return { derriere: V.dos + (H === 'hoodie' ? T2.capucheDos(hC, hS, nk, piece, fin(hS)) : H === 'chemise' ? T2.colDos(hC, hS, nk, piece) : ''), bas: jambes + (bas === 'slim' && ['montantes', 'bottines'].includes(t.pieds) ? pantalon + pieds : pieds + pantalon), svg: cou + haut + (t.cravate ? cravate(t.cravate, ferme, fin('#0a0614')) : '') + (colliers && !['colroule'].includes(H) ? colliers : '') + V.corps + brasI(0) + brasI(1) + (V.devant || '') + (look.acc.includes('echarpe') ? echarpe(piece, nk, BD, u) : '') + (H === 'hoodie' ? T2.capucheDevant(hC, hS, hL, nk, u, piece) : H === 'chemise' && veste !== 'uniforme' ? T2.colChemise(hC, hS, nk, piece, fin(hS), t.cravate) : H === 'colroule' ? colRoule(...K2) : ['polo', 'hawai'].includes(H) && veste !== 'uniforme' ? colSouple(...K2, H === 'hawai') : '') };
}

// ---------- Formes du buste ----------
const largeur = (C, e, y, cintre) => {
  const { ch, wa, hi } = C, droit = Math.max(ch, hi * 0.99, wa) + e;
  if (!cintre) return y > -206 ? droit : droit - 0.5;
  return y >= -200 ? Math.max(wa + e, wa + e + ((hi - wa) * (y + 203)) / 24) : wa + e;
};
// Du dessous de bras à l'ourlet (côté gauche par défaut, remonte à droite si retour)
function flanc(C, e, y, cintre, retour) {
  const { ch, wa } = C, w = largeur(C, e, y, cintre), tw = cintre ? wa + e : Math.max(ch, wa) + e, b = cintre ? -206 : (y - 238) / 2 - 2;
  if (y < -210) { const q = cintre ? wa + e + 3 : ch + e; return retour ? `L${n(q)} ${y}C${n(q + 1)} ${n(y - 6)} ${n(ch + e)} -234 ${n(ch + e)} -238` : `C${n(-ch - e)} -234 ${n(-q - 1)} ${n(y - 6)} ${n(-q)} ${y}Q0 ${n(y + 4)} 0 ${n(y + 3)}`; }
  return retour ? `Q${n(w * 0.5)} ${n(y + 5)} ${n(w)} ${y}C${n(w)} ${n(Math.min(y - 4, b + 8))} ${n(tw)} ${n(b + 10 > y ? y - 8 : b + 4)} ${n(tw)} ${n(Math.min(b, y - 3))}C${n(tw)} ${n(b - 12)} ${n(ch + e)} -228 ${n(ch + e)} -238`
    : `C${n(-ch - e)} -228 ${n(-tw)} ${n(b - 12)} ${n(-tw)} ${n(Math.min(b, y - 3))}C${n(-tw)} ${n(b + 10 > y ? y - 8 : b + 4)} ${n(-w)} ${n(Math.min(y - 4, b + 8))} ${n(-w)} ${y}Q${n(-w * 0.5)} ${n(y + 5)} 0 ${n(y + 5)}`;
}
const encolure = (H, nk) => (H === 'tunique' || H === 'hawai' ? `L0 -252L${n(-nk)} -282.5` : H === 'robe' || H === 'crop' || H === 'robelongue' ? `Q${n(nk - 2)} -257 0 -257Q${n(-nk + 2)} -257 ${n(-nk)} -282.5` : H === 'chemise' || H === 'polo' ? `L0 -266L${n(-nk)} -282.5` : `Q0 -268 ${n(-nk)} -282.5`);
function torse(C, e, y, cintre, enc = `Q0 -268 ${n(-C.nk)} -282.5`) {
  const { sh, ch, nk } = C, ep = sh + 1 + e * 0.5;
  return `M${n(-nk)} -282.5C${n(-nk - 6)} -278.5 ${n(-ep + 11)} -276.8 ${n(-ep + 1.6)} -270.6C${n(-ep + 2)} -262 ${n(-ch - e)} -250 ${n(-ch - e)} -238${flanc(C, e, y, cintre)}${flanc(C, e, y, cintre, true)}C${n(ch + e)} -250 ${n(ep - 2)} -262 ${n(ep - 1.6)} -270.6C${n(ep - 11)} -276.8 ${n(nk + 6)} -278.5 ${n(nk)} -282.5${enc}Z`;
}
// Ombre du côté droit du buste
function cote(C, e, y, cintre, haut = -262) {
  const { ch, wa } = C, w = largeur(C, e, y, cintre), r = flanc(C, e, y, cintre, true).replace(/^Q[^ ]+ [^ ]+ /, 'L');
  return `M${n(ch * (haut > -255 ? 0.86 : 0.56))} ${haut}C${n(ch * 0.66)} -246 ${n(ch * 0.66)} -236 ${n(ch * 0.6)} -228C${n(wa * 0.66)} -218 ${n(wa * 0.5)} ${n(Math.min(-206, y - 4))} ${n(w * 0.48)} ${n(y + 3)}${r}C${n(ch + e)} -246 ${n(ch * 0.9)} ${haut + 4} ${n(ch * (haut > -255 ? 0.86 : 0.56))} ${haut}Z`;
}

// ---------- Vestes ----------
function vetementDessus(type, c, C, o) {
  const { piece, S, Cl, longue, feminin, u } = o, { sh, ch, wa, hi, nk } = C, cs = S(c), cl = Cl(c);
  const e = { bomber: 6, cuir: 3.4, jean: 4, blazer: 4, manteau: 6, doudoune: 9, surchemise: 5, uniforme: 3, treillis: 4, gilethv: 4.4, blouse: 4.6 }[type] ?? 4;
  const y = { bomber: -184, cuir: -188, jean: -186, blazer: -168, manteau: -100, doudoune: -180, surchemise: -170, uniforme: -172, treillis: -172, gilethv: -178, blouse: -104 }[type] ?? -176;
  const ep = sh + 1 + e * 0.55, cintre = feminin && ['cuir', 'blazer', 'uniforme', 'manteau'].includes(type);
  const tw = cintre ? wa + e : Math.max(ch, wa) + e, bw = Math.max(hi, cintre ? 0 : ch, cintre ? 0 : wa) + e + (y > -150 ? 4 : 0);
  // Pan ouvert : de l'encolure à l'ourlet ; g : ouverture en haut et en bas
  const g0 = { blazer: 1, uniforme: 0, treillis: 0, gilethv: 9, doudoune: 8 }[type] ?? 9, g1 = { blazer: 7, uniforme: 0, treillis: 0, manteau: 11, blouse: 12 }[type] ?? 10;
  const pan = (s) => `M${n(s * (nk - 1))} -284C${n(s * (nk + 6))} -280 ${n(s * (ep - 11))} -277.4 ${n(s * (ep - 1.6))} -270.8C${n(s * (ep - 2))} -262 ${n(s * (ch + e))} -250 ${n(s * (ch + e))} -238C${n(s * (ch + e))} -226 ${n(s * tw)} -216 ${n(s * tw)} -205C${n(s * tw)} -196 ${n(s * bw)} -190 ${n(s * bw)} ${n(Math.min(y, -180))}L${n(s * bw)} ${y}Q${n(s * bw * 0.6)} ${n(y + 5)} ${n(s * g1)} ${n(y + 4)}C${n(s * (g1 - 0.6))} ${n(Math.min(-196, y - 14))} ${n(s * (g0 + 0.6))} -200 ${n(s * g0)} -212C${n(s * (g0 - 0.3))} -226 ${n(s * ((g0 === 0 ? 0 : Math.max(g0, 6)) + 0.5))} -240 ${n(s * (g0 === 0 ? 0 : Math.max(g0, 6)))} -256Z`;
  // Ombre portée de la veste ouverte sur le haut
  const portee = g0 > 1 ? `<g transform="translate(2.4 1.2)" opacity=".26">${trace(pan(-1), '#0a0614')}</g>` : '';
  const K = { C, c, cs, cl, u, y, piece, fin: o.fin(cs) }, G = { g0, g1, bw, tw, e, pans: [pan(-1), pan(1)] }, D = detailsVeste(type, K, G, o.t);
  const em = { bomber: 6, cuir: 3.2, jean: 3.6, blazer: 3.4, manteau: 5, doudoune: 8, surchemise: 4, uniforme: 3, treillis: 3.6, blouse: 4 }[type] ?? 4;
  const bout = type === 'blazer' ? 'boutons' : type === 'bomber' ? 'cote' : ['jean', 'surchemise', 'treillis'].includes(type) ? 'poignet' : 'simple';
  const manche = type === 'gilethv' ? () => '' : (i) => longue(i, c, cs, em, bout, 'ev', (a, w) => mancheVeste(type, a, w, K, i));
  const dos = type === 'manteau' || type === 'blouse' ? piece([`M${n(-bw + 3)} -190C${n(-bw + 3)} -160 ${n(-bw + 4)} -130 ${n(-bw + 4)} ${n(y - 2)}C${n(-bw * 0.4)} ${n(y + 1)} ${n(bw * 0.4)} ${n(y + 1)} ${n(bw - 4)} ${n(y - 2)}C${n(bw - 4)} -130 ${n(bw - 3)} -160 ${n(bw - 3)} -190Z`], mix(cs, '#0a0614', 0.18)) : '';
  return { dos, corps: o.decoupe('ev', G.pans) + portee + piece(G.pans, c) + D.corps + (o.t.stetho ? stethoscope(nk) : ''), devant: D.devant, manche };
}

// ---------- Mains, pieds, bijoux, tatouages ----------
function main(B, s, br, peau, o1, o2, piece, look) {
  const [x, y] = B[2], k = 0.62 + br * 0.34, X = (v) => n(x + s * v * k), Y = (v) => n(y + v * (0.8 + br * 0.14));
  const c = s > 0 ? mix(peau, o1, 0.55) : peau;
  return piece([`M${X(-5.4)} ${Y(-6)}C${X(-6.4)} ${Y(4)} ${X(-7.2)} ${Y(9)} ${X(-5.6)} ${Y(17)}C${X(-5)} ${Y(24)} ${X(-1)} ${Y(29.5)} ${X(2)} ${Y(28)}C${X(5.4)} ${Y(25)} ${X(6.6)} ${Y(13)} ${X(5)} ${Y(-6)}Z`, `M${X(-5)} ${Y(4)}C${X(-9.6)} ${Y(9)} ${X(-10.4)} ${Y(16)} ${X(-8.2)} ${Y(20.4)}C${X(-6)} ${Y(20.6)} ${X(-5.4)} ${Y(15)} ${X(-3.6)} ${Y(12)}Z`], c, 2.4)
    + ligne(`M${X(-2.4)} ${Y(18)}Q${X(-2)} ${Y(23)} ${X(-1.2)} ${Y(27)}M${X(0.8)} ${Y(17)}Q${X(1.4)} ${Y(22)} ${X(1.4)} ${Y(27)}M${X(3.6)} ${Y(16)}Q${X(4)} ${Y(20)} ${X(3.6)} ${Y(24)}`, o2, 0.9, ' opacity=".75"')
    + (look.tatouages.includes('mains') ? ligne(`M${X(-3)} ${Y(6)}l${n(s * 3)} 4 ${n(s * 3)} -4M${X(0)} ${Y(4)}v9M${X(-3)} ${Y(13)}h${n(s * 6)}`, mix(peau, '#14202c', 0.7), 1.2) : '');
}
// Main glissée dans la poche : le poignet se voit, les doigts disparaissent derrière le tissu
const mainPoche = (B, peau, o1, o2, bC, bS, hi, piece, r) => piece([`M${n(B[2][0] - 2)} -188C${n(hi - 8)} -185 ${n(hi - 11)} -179 ${n(hi - 9.6)} -171C${n(hi - 8)} -168.4 ${n(hi - 5)} -167.4 ${n(hi - 3)} -167.6C${n(hi + 1)} -170.6 ${n(B[2][0] + r * 0.6)} ${n(B[2][1] + r * 0.4 + 4)} ${n(B[2][0] + r * 0.93)} ${n(B[2][1] + r * 0.38)}C${n(B[2][0] + r * 0.96 + 0.8)} ${n(B[2][1] + r * 0.38 - 2)} ${n(B[2][0] + r * 0.5 + 1)} -187 ${n(B[2][0] - 2)} -188Z`], mix(peau, o1, 0.55), 3.4);
const pocheDevant = (hi, bC, bS, f) => trace(`M${n(hi * 0.46)} -179C${n(hi * 0.6)} -173.6 ${n(hi * 0.82)} -170.6 ${n(hi - 0.4)} -170C${n(hi - 0.4)} -164 ${n(hi - 1)} -158 ${n(hi - 1.8)} -150C${n(hi * 0.84)} -151 ${n(hi * 0.64)} -156 ${n(hi * 0.56)} -164C${n(hi * 0.5)} -170 ${n(hi * 0.47)} -175 ${n(hi * 0.46)} -179Z`, mix(bC, bS, 0.72)) + f(`M${n(hi * 0.44)} -180C${n(hi * 0.6)} -173.4 ${n(hi * 0.82)} -170.4 ${n(hi + 0.4)} -169.8`, 0.9, 1.1);

function pied(s, x, t, peau, piece, S, fin) {
  const c = t.piedsC, cs = S(c), f = fin(cs);
  switch (t.pieds) {
    case 'ville': return T2.ville(s, x, c, cs, piece, f);
    case 'montantes': return montantes(s, x, c, cs, piece, f);
    case 'bottines': return bottines(s, x, c, cs, piece, f);
    case 'talons': return talons(s, x, c, cs, peau, piece, f);
    case 'claquettes': return claquettes(s, x, c, cs, peau, piece, f);
    default: return T2.baskets(s, x, c, cs, piece, f);
  }
}

const ENCRE = (peau) => mix(peau, '#14202c', luminosite(peau) < 0.35 ? 0.8 : 0.68);
function tatouBras(B, aw, look, i, peau) {
  const T = look.tatouages, c = ENCRE(peau), a = axe(B), A = (k) => (k <= 1 ? milieu(a[0], a[2], k) : milieu(a[2], a[4], k - 1));
  const motif = (k, l) => { const [x, y] = A(k); return `M${n(x - l)} ${n(y)}q${n(l)} 4 ${n(l * 2)} 0`; };
  if (T.includes(i ? 'bras_d' : 'bras_g')) {
    const l = aw[2] * 0.82, r = A(0.82), q = A(1.3), z = A(1.66);
    return ligne(motif(0.66, l + 1) + motif(1.06, l) + motif(1.12, l) + motif(1.86, l * 0.8) + motif(1.92, l * 0.8), c, 1.3)
      + `<g fill="none" stroke="${c}" stroke-width="1.2"><circle cx="${n(r[0])}" cy="${n(r[1])}" r="3.6"/><path d="M${n(r[0])} ${n(r[1] - 6)}v12M${n(r[0] - 5)} ${n(r[1])}h10M${n(q[0] - 4)} ${n(q[1])}l4 -5 4 5 -4 5ZM${n(z[0] - 3)} ${n(z[1] - 3)}q6 1 0 6M${n(z[0] + 3)} ${n(z[1] - 3)}q-6 1 0 6"/></g>`;
  }
  if (T.includes('avantbras') && !i) { const q = A(1.45); return `<g transform="translate(${n(q[0])} ${n(q[1])})" fill="none" stroke="${c}" stroke-width="1.2" stroke-linecap="round"><path d="M0 11V-9M0 -9q-3 -3 0 -6q3 3 0 6M0 -2q-5 -1 -5 -5M0 -2q5 -1 5 -5M0 5q-5 -1 -5 -5M0 5q5 -1 5 -5"/></g>`; }
  return '';
}
const tatouCou = (peau, cw) => `<g transform="translate(${n(-cw + 4)} -285) scale(.8)" fill="none" stroke="${ENCRE(peau)}" stroke-width="1.2" stroke-linecap="round"><path d="M0 8C-4 3 -2 -1 1 0C3 -2 6 1 3 5ZM1 0v-5M-1 -3h4"/></g>`;

/** Épaules seules, pour les vignettes : repère de la tête (menton à +50). */
export function buste(p, u) {
  const { f, peau, BD, tenue: t } = p, petit = f || p.enfant, cw = petit ? 14 : 20, v = t.veste && t.veste !== 'aucune', c = v ? t.vesteC : t.hautC, cs = ombreTissu(c, luminosite(c) < 0.18 ? 0.5 : 0.3), cl = lumiere(c, 0.22), l = petit ? 50 : 58, o2 = ombrePeau(peau, 0.58);
  const cont = BD ? ` stroke="${BD}" stroke-width="2.4" stroke-linejoin="round"` : '', fin = T2.traitFin(BD, cs), x = cw + 5;
  const d = `M${-x} 57C${-l + 8} 63 ${-l - 4} 70 ${-l - 10} 124H${l + 10}C${l + 4} 70 ${l - 8} 63 ${x} 57C${n(x * 0.5)} 76 ${n(-x * 0.5)} 76 ${-x} 57Z`;
  return degrade(`${u}bu`, -l, 60, l, 110, [[0, mix(c, cl, 0.8)], [0.36, c], [0.68, mix(c, cs, 0.5)], [1, cs]])
    + trace(`M${-cw} 30C${-cw + 0.6} 38 ${-cw + 0.6} 46 ${-cw} 54C${-cw - 4} 61 ${-cw - 10} 64 ${-cw - 16} 66V120H${cw + 16}V66C${cw + 10} 64 ${cw + 4} 61 ${cw} 54C${cw - 0.6} 46 ${cw - 0.6} 38 ${cw} 30Z`, peau, cont) + trace(`M${-cw} 38H${cw}V54C${n(cw * 0.4)} 66 ${n(-cw * 0.5)} 62 ${-cw} 50Z`, o2, ' opacity=".7"')
    + trace(d, `url(#${u}bu)`, cont) + halo(`${u}bh`, -l + 16, 78, 15, 12, cl, 0.5, -30)
    // Encolure en relief, coutures d'épaule et plis
    + trace(`M${-x} 57C${n(-x * 0.5)} 76 ${n(x * 0.5)} 76 ${x} 57L${x + 4.4} 58.6C${n(x * 0.62)} 83 ${n(-x * 0.62)} 83 ${-x - 4.4} 58.6Z`, mix(c, cs, 0.42)) + fin(`M${-x - 4.4} 58.6C${n(-x * 0.62)} 83 ${n(x * 0.62)} 83 ${x + 4.4} 58.6`, 0.7, 1.1)
    + T2.L([[l - 8, 124, l - 14, 100, l - 20, 88, 2.2, cs, 0.7], [-l + 8, 124, -l + 13, 102, -l + 17, 92, 2, cs, 0.5], [x + 6, 92, 12, 102, 2, 100, 2, cs, 0.45], [-x - 4, 96, -12, 103, -5, 101, 1.6, cs, 0.35]])
    + (p.look.acc.includes('echarpe') ? `<g transform="translate(0 590) scale(1.9)">${echarpe((L, k) => `${BD ? `<g fill="${BD}" stroke="${BD}" stroke-width="1.4">${L.map((q) => `<path d="${q}"/>`).join('')}</g>` : ''}<g fill="${k}">${L.map((q) => `<path d="${q}"/>`).join('')}</g>`, cw / 1.9, BD, u)}</g>` : `<g transform="translate(0 590) scale(1.9)">${bijouxCou(p.look, t, cw / 1.9 + 1)}</g>`);
}
