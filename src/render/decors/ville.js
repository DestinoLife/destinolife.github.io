// Décors extérieurs en France : rue, cité, immeuble, pavillon, villa, services publics.
import { T, p, f, l, g, rect, rond, fois, graine, op, nuit, clair, ombre, ENCRE, SOL, halo, texte, ciel, toits, brume, collines, mur, fen, grille, porte, enseigne, store, vitrine, toit, cheminee, colonne, fronton, marches, tricolore, arbre, buisson, cypres, palmier, pot, lampadaire, banc, poubelle, barriere, grilleFer, rue, dalle, terrain, mer, flaque, carSVG, n } from './kit.js';

export const fond = (y = 300, s = 1) => ciel() + toits(y - 40, s + 4, 0.72) + toits(y + 20, s, 0.5) + brume();
export const fleurs = (y, nb = 16) => fois(nb, (i) => p(rond(30 + i * 62 + graine(i) * 30, y + graine(i + 4) * 14, 3), T(['#e0a53f', '#d9624a', '#f2e8d4'][i % 3]), ` stroke="${ENCRE}" stroke-width=".7"`));
// Immeuble haussmannien : étages à garde-corps, toit de zinc et lucarnes
export const haussmann = (x, w, y, c, i = 0) => {
  const nb = Math.floor(w / 62), m = (w - nb * 62) / 2 + 13;
  return f(`M${x} ${y}L${x + 12} ${y - 46}H${x + w - 12}L${x + w} ${y}Z`, T('#66788a')) + l(fois(Math.floor(w / 22), (k) => `M${x + 14 + k * 22} ${y - 3}l2 -40`), ombre('#66788a', 0.3), 1, op(0.6))
    + fois(nb, (k) => f(`M${n(x + m + k * 62 - 2)} ${y - 4}V${y - 32}q20 -16 40 0V${y - 4}Z`, clair('#66788a', 0.2), 1.4) + fen(x + m + k * 62 + 6, y - 29, 24, 24, k + i, { appui: 0 }))
    + cheminee(x + w * 0.2, y - 76) + cheminee(x + w * 0.2 + 22, y - 70) + mur(x, y, w, SOL - y, c, { pierre: 1 })
    + fois(Math.floor((SOL - 96 - y) / 78), (r) => grille(x + m + 3, y + 18 + r * 78, nb, 1, 30, 52, 62, 0, { rail: 1 }) + l(`M${x} ${y + 82 + r * 78}h${w}`, ombre(c, 0.25), 1.4));
};
// Tour HLM : stores, linge aux fenêtres, paraboles, antenne
const tour = (x, y, w, c, i = 0) => {
  const nc = Math.floor((w - 16) / 40), nr = Math.floor((SOL - 60 - y) / 46);
  return mur(x, y, w, SOL - y, c, { crepi: 1, use: 1 }) + fois(nr, (r) => p(rect(x, y + 14 + r * 46 + 36, w, 6), ombre(c, 0.16), op(0.8)) + fois(nc, (k) => {
    const a = x + 13 + k * 40, b = y + 16 + r * 46, h = graine(r * 3 + k + i);
    return fen(a, b, 26, 28, r * 7 + k * 3 + i, { appui: 0, store: 1, cadre: '#f0e9db' })
      + (h > 0.74 ? f(rect(a - 5, b + 18, 36, 16), T(['#b8503f', '#4d7d78', '#e0b64c', '#8f9aa0'][(r + k) % 4]), 1.2) + l(`M${a - 5} ${b + 18}h36`, ENCRE, 2)
        : h < 0.14 ? f(rond(a + 22, b + 24, 7), T('#dcdad2'), 1.2) + l(`M${a + 22} ${b + 24}l5 -4`, ENCRE, 1.2) : '');
  })) + l(`M${x + w * 0.3} ${y - 9}v-26m-9 4h18m-14 7h10`, ENCRE, 1.5);
};
// Petit commerce au rez-de-chaussée d'un immeuble
export const boutique = (x, w, y, c, devanture, nom, o = {}) => mur(x, y, w, SOL - y, c, { crepi: 1, ...o.mur })
  + grille(x + 18, y + 22, Math.floor((w - 20) / 56), Math.max(0, Math.floor((SOL - 132 - y) / 74)), 30, 46, 56, 74, { volets: o.volets, fleurs: o.fleurs })
  + f(rect(x + 6, SOL - 116, w - 12, 116), T(devanture)) + vitrine(x + 14, SOL - 80, w - 78, 72, { cadre: devanture, dedans: o.dedans || '' }) + porte(x + w - 54, SOL - 84, 36, 84, devanture, { vitre: 1, cadre: devanture })
  + enseigne(x + 12, SOL - 112, w - 24, 24, nom, devanture, { taille: o.t || 13 }) + (o.store ? store(x + 12, SOL - 88, w - 74, o.store, 18) : '');
export const etal = (x, y, c) => fois(5, (i) => f(rect(x + i * 17, y - 15, 15, 15, 2), T('#b98a5a'), 1) + fois(3, (j) => f(rond(x + 4 + i * 17 + j * 4, y - 17, 3.2), T(c[i % c.length]), 0.8)));
const rdcCite = (x, w) => porte(x, SOL - 78, 40, 78, '#5f7a7a', { vitre: 1, double: 1 }) + f(rect(x - 14, SOL - 98, w, 9, 1), T('#8f9aa0'), 1.4);
const lampeMur = (x, y) => (nuit() ? halo(x + 4, y + 8, 46) : '') + f(rect(x, y, 9, 15, 2), nuit() ? '#ffe9ad' : T('#e8ecdf'), 1.3);
const reverbere = (x, y = 506) => lampadaire(x, y) + flaque(x, y + 10);

export const VILLE = {
  rue: () => fond(310, 1) + haussmann(-40, 220, 150, '#e6d7b9', 2) + boutique(180, 190, 178, '#d99a72', '#2f5a58', 'PRESSING', { volets: '#7fa39a' })
    + boutique(370, 260, 120, '#ead9b8', '#7a2f35', 'CAFÉ DU COIN', { store: '#b8503f', fleurs: '#d9624a' })
    + boutique(630, 190, 190, '#b9c4b0', '#3c5a46', 'SUPÉRETTE', { store: '#4d7d52', dedans: etal(652, SOL - 14, ['#d9624a', '#e0a53f', '#7d8f5a']) }) + haussmann(820, 230, 140, '#e2cfae', 5)
    + rue() + reverbere(340) + reverbere(700) + banc(232, 516, 1) + arbre(120, 510, 0.95) + poubelle(758, 514),

  cite: () => ciel() + toits(290, 3, 0.6) + brume() + tour(-30, 96, 220, '#d8c3a2', 3) + tour(206, 30, 190, '#cdb08d', 9) + tour(608, 60, 200, '#d2bb98', 5) + tour(824, 120, 220, '#c9ad8c', 1)
    + arbre(560, SOL, 0.7, 'olive', 2) + arbre(430, SOL, 0.8, 'vert', 1) + rdcCite(80, 74) + rdcCite(282, 74) + rdcCite(690, 74) + dalle('#b9b0a2', 120)
    + g(560, 452, 1, l('M0 0V-116', ENCRE, 5) + f(rect(-34, -150, 68, 46, 2), T('#efe6d4'), 1.7) + l(rect(-14, -132, 28, 20), T('#b8503f'), 2.2) + f('M-13 -102H13L8 -84H-8Z', 'none', 1.5) + l('M-9 -100L4 -86M9 -100L-4 -86', '#efe6d4', 1.2))
    + g(30, 506, 1, f(rect(0, -58, 250, 58, 2), T('#a79f94'), 1.8) + p('M10 -10C40 -40 90 -56 130 -44S220 -50 240 -28V-4H10Z', T('#4d7d78'), op(0.55)) + texte(125, -17, 'LA FAMILLE', 32, T('#d9814a'), ` stroke="${ENCRE}" stroke-width="4" paint-order="stroke" stroke-linejoin="round" textLength="216" lengthAdjust="spacingAndGlyphs" transform="rotate(-3 125 -20)"`))
    + banc(700, 500, 1) + reverbere(930, 496) + poubelle(632, 480, '#5f7a7a'),

  bidonville: () => ciel() + collines(300, '#7d8a72', 1, 30) + f('M-10 326L1010 300V330L-10 358Z', T('#8d8a88'), 1.8) + p('M-10 350L1010 322V330L-10 358Z', ombre('#8d8a88', 0.3)) + [90, 330, 590, 850].map((x) => f(rect(x, 336 - x * 0.02, 22, 100), T('#7c7977'), 1.6)).join('')
    + [[40, 352, 168, '#6f8d9a'], [214, 372, 150, '#b0714e'], [600, 362, 160, '#8b9a68'], [772, 346, 190, '#a79a8a']].map(([x, y, w, c], i) => f(rect(x, y, w, SOL + 8 - y), T(c)) + l(fois(Math.floor(w / 11), (k) => `M${x + 6 + k * 11} ${y + 4}V${SOL + 6}`), ombre(c, 0.35), 1.2)
      + p(`M${x + w * 0.6} ${y}q8 30 2 60l16 -8q4 -30 -2 -52Z`, T('#8a4f33'), op(0.5)) + f(`M${x - 12} ${y + 6}L${x + 10} ${y - 16}H${x + w + 12}L${x + w} ${y + 8}Z`, clair(c, 0.15)) + l(`M${x} ${y - 4}h${w}`, ombre(c, 0.3), 1.2)
      + (i % 2 ? f(rect(x + 20, y + 22, 38, SOL + 8 - y - 22), ombre('#5b4433', 0.3), 1.5) + f(`M${x + 20} ${y + 20}q12 26 2 ${SOL - y - 14}h-4Z`, T('#b8503f'), 1.2) : fen(x + 24, y + 22, 34, 24, i, { cadre: '#9a8a72' }) + f(rect(x + w - 52, y + 18, 34, SOL + 8 - y - 18), T('#7a5138'), 1.5))
      + f(rond(x + w * 0.4, y - 12, 13, 5), ENCRE, 1) + f(rond(x + w * 0.4, y - 14, 6, 3), T('#8d8a88'), 1)).join('')
    + terrain('#9a7a5c') + l('M370 352Q480 392 606 350', ENCRE, 1.4) + ['#b8503f', '#f2ece0', '#39496f', '#e0b64c', '#7fa3bd'].map((c, i) => f(`M${396 + i * 40} ${364 + [4, 9, 11, 9, 3][i]}h24l2 ${26 + (i % 2) * 8}h-28Z`, T(c), 1.3)).join('')
    + g(300, 520, 1, p(rond(0, 2, 34, 5), '#1c1230', op(0.3)) + f('M-20 -40H20L17 0H-17Z', T('#6b5f58'), 1.6) + f('M-14 -40C-18 -62 -4 -62 -4 -78C8 -70 4 -60 14 -58C20 -50 16 -42 14 -40Z', nuit() ? '#ff9a45' : T('#e08a45'), 1.5) + (nuit() ? halo(0, -56, 120, 0.8) : ''))
    + poubelle(690, 506, '#4d6b78') + f(rect(640, 486, 34, 24, 2), T('#b98a5a'), 1.5) + l('M640 494h34M657 486v24', ombre('#b98a5a', 0.35), 1.2) + p(rond(830, 530, 92, 9), ombre('#7a6250', 0.2), op(0.6)) + p(rond(828, 529, 70, 5), nuit() ? '#3a4568' : '#b5c6c6', op(0.5)),

  appart: () => fond(300, 6) + haussmann(-30, 330, 126, '#ead9b4', 1) + haussmann(300, 400, 86, '#f0e3c8', 4) + haussmann(700, 340, 130, '#e4d0aa', 8) + f(rect(330, SOL - 104, 340, 104), T('#274a48'))
    + vitrine(342, SOL - 72, 92, 66, { cadre: '#274a48' }) + vitrine(560, SOL - 72, 98, 66, { cadre: '#274a48' }) + porte(448, SOL - 76, 44, 76, '#274a48', { vitre: 1 }) + porte(508, SOL - 76, 40, 76, '#7a4e2d', {}) + enseigne(340, SOL - 101, 320, 21, 'CAFÉ DE LA GARE', '#274a48', { taille: 13, ls: 4 }) + store(340, SOL - 78, 98, '#b8503f', 18) + store(558, SOL - 78, 102, '#b8503f', 18)
    + porte(90, SOL - 88, 50, 88, '#3c5a46', { double: 1 }) + porte(830, SOL - 88, 50, 88, '#7a2f35', { double: 1 }) + rue() + arbre(230, 508, 1) + arbre(790, 508, 1.02, 'vert', 2) + reverbere(330) + reverbere(690),

  maison: () => ciel() + collines(330, '#7aa06a', 1, 34) + collines(372, '#6d9a5e', 1.4, 24) + cypres(70, SOL, 0.75) + arbre(168, SOL + 4, 1.18) + cheminee(566, 148) + toit(288, 262, 350, 96, '#b5583f', { pente: 62 }) + mur(312, 262, 302, SOL - 262, '#f0e4cb', { corniche: 0, crepi: 1 })
    + f('M400 262V214L463 170L526 214V262Z', T('#f0e4cb')) + f('M388 220L463 160L538 220L530 228L463 176L396 228Z', T('#b5583f')) + fen(444, 202, 38, 44, 2, { croix: 1, fleurs: '#d9624a' }) + fen(342, 296, 44, 52, 1, { volets: '#5f8a86', fleurs: '#e0a53f' }) + fen(540, 296, 44, 52, 4, { volets: '#5f8a86', fleurs: '#d9624a' })
    + porte(436, SOL - 106, 48, 106, '#3f6470', { vitre: 1 }) + f('M420 318H500L492 304H428Z', T('#b5583f'), 1.5) + lampeMur(510, 350)
    + mur(626, 322, 140, SOL - 322, '#e6d7b9', { corniche: 0 }) + toit(612, 322, 168, 36, '#b5583f', { pente: 18 }) + f(rect(646, 344, 100, 86), T('#d8cfbf')) + l('M646 362h100M646 380h100M646 398h100M646 416h100', ombre('#d8cfbf', 0.3), 1.4)
    + terrain('#7fae5f', { herbe: 1 }) + f('M440 430H482L560 560H400Z', T('#d8cab0'), 1.6) + l('M434 448H494M426 470H506M416 498H524M406 530H542', ombre('#d8cab0', 0.35), 1.3, op(0.7)) + f('M646 430H746L980 560H690Z', T('#bdb5a8'), 1.6)
    + barriere(-6, 250, 466) + buisson(350, 440, 0.8, 'vert', '#d9624a') + buisson(578, 440, 0.8, 'sombre', '#f2ece0') + buisson(850, 440, 0.9, 'vert') + fleurs(452, 5) + g(286, 506, 1, l('M0 0V-40', ENCRE, 4) + f('M-18 -40V-54Q0 -70 18 -54V-40Z', T('#b8503f'), 1.6)),

  villa: () => ciel() + mer(332, SOL) + palmier(92, SOL + 6, 1.05) + palmier(936, SOL + 6, 1.1, -1) + mur(170, 262, 560, SOL - 262, '#f3ecdd', { socle: 0 }) + mur(330, 156, 330, 106, '#faf4e6', { socle: 0 }) + f(rect(316, 146, 358, 12, 2), T('#d8cdb8')) + f(rect(156, 254, 588, 12, 2), T('#d8cdb8'))
    + f(rect(170, 266, 84, 164), T('#a8714a')) + l(fois(10, (i) => `M170 ${282 + i * 16}h84`), ombre('#a8714a', 0.4), 1.2)
    + [[348, 176, 90, 74], [446, 176, 90, 74], [544, 176, 98, 74], [272, 290, 92, 140], [368, 290, 92, 140], [604, 290, 106, 140]].map(([x, y, w, h]) => f(rect(x, y, w, h), nuit() ? 'url(#wL)' : 'url(#wD)', 2) + p(`M${x + w * 0.1} ${y + h}L${x + w * 0.5} ${y}h${w * 0.18}L${x + w * 0.28} ${y + h}Z`, '#fff', op(nuit() ? 0.12 : 0.28))).join('')
    + porte(492, SOL - 116, 62, 116, '#6b4632', { cadre: '#d8cdb8' }) + p(rect(318, 238, 356, 16), '#cfe4e6', op(0.5)) + l('M318 238H674M318 238V254M674 238V254M436 238V254M555 238V254', ENCRE, 2)
    + dalle('#e8dcc4', 130) + f('M-10 470H352L400 560H-10Z', T('#f3ecdd'), 2) + f('M-10 480H342L382 560H-10Z', T('#56b3bd'), 1.6) + l('M40 500q16 -8 32 0t32 0M190 514q16 -8 32 0t32 0M90 538q16 -8 32 0t32 0M280 540q12 -6 24 0t24 0', '#f2fbf6', 2.2, op(0.7))
    + g(750, 528, 1, p(rond(60, 2, 84, 6), '#1c1230', op(0.22)) + l('M4 0V-22M116 0V-22M60 0V-22', ENCRE, 3.4) + f('M-6 -22H124V-34H-6Z', T('#faf4e6'), 1.7) + f('M118 -30L152 -70L162 -62L128 -22Z', T('#faf4e6'), 1.7) + f('M0 -34H60V-40H0Z', T('#d9814a'), 1.3)) + pot(690, 470, 1) + pot(150, 466, 1.1) + (nuit() ? halo(190, 520, 160, 0.4) : ''),

  chantier: () => ciel() + toits(290, 8, 0.6) + brume()
    + g(812, SOL + 6, 1, l(fois(13, (i) => `M-14 -${i * 28}L14 -${i * 28 + 28}M14 -${i * 28}L-14 -${i * 28 + 28}`), T('#c98a2a'), 2.6) + l('M-14 0V-372M14 0V-372', ENCRE, 4.6) + l('M-14 0V-372M14 0V-372', T('#e0a53f'), 2.6) + f(rect(-18, -402, 36, 32, 3), T('#e0a53f')) + l('M-300 -380H120M-300 -396H100L0 -436L-300 -396', ENCRE, 4) + l('M-300 -380H120M-300 -396H100L0 -436L-300 -396', T('#e0a53f'), 2.2) + l(fois(19, (i) => `M${-296 + i * 22} -380l11 -16l11 16`), T('#c98a2a'), 1.8) + l('M-230 -378V-250', ENCRE, 1.4) + f(rect(-258, -250, 56, 16), T('#a65f45'), 1.6) + l('M-258 -250L-230 -272L-202 -250', ENCRE, 1.4))
    + [0, 1, 2, 3].map((r) => f(rect(150, 162 + r * 70, 420, 14), T('#b7b1a6')) + p(rect(150, 170 + r * 70, 420, 6), ombre('#b7b1a6', 0.3))).join('') + [160, 290, 420, 548].map((x) => f(rect(x, 176, 16, SOL - 176), T('#a59e92'), 1.7)).join('') + mur(306, 316, 114, SOL - 316, '#b9785a', { brique: 1, corniche: 0, socle: 0 })
    + [[ENCRE, 4.4], [T('#6f93a0'), 2.4]].map(([c, w]) => l(fois(6, (i) => `M${128 + i * 92} 140V${SOL}`) + fois(4, (i) => `M122 ${150 + i * 70}H596`), c, w)).join('') + f(rect(440, 186, 110, 44, 2), T('#e6b23f'), 1.6) + texte(495, 214, 'CHANTIER', 15, ENCRE)
    + terrain('#bd9a6c') + f(`M250 ${SOL + 26}C290 ${SOL - 26} 340 ${SOL - 20} 380 ${SOL + 26}Z`, T('#d9b77a')) + p(`M320 ${SOL - 12}C350 ${SOL - 4} 366 ${SOL + 10} 380 ${SOL + 26}H330Z`, ombre('#d9b77a', 0.25))
    + [610, 662, 700].map((x, i) => g(x, 500 - i * 12, 1, f('M-13 0L-3 -38H3L13 0Z', T('#d9703a'), 1.5) + p('M-8.6 -16L-6 -26H6L8.6 -16Z', T('#f4ead8')) + f(rect(-17, -2, 34, 5, 1), T('#d9703a'), 1.3))).join('') + g(760, 508, 1, fois(3, (i) => f(rect(0, -20 - i * 18, 150, 16, 2), T(i % 2 ? '#c9a06a' : '#b98a5a'), 1.5)))
    + g(60, 510, 1, f('M4 -58C20 -78 40 -70 60 -76C84 -84 104 -72 116 -58Z', T('#9a8f84'), 1.6) + f('M0 -60H120L112 0H8Z', T('#b5583f')) + l('M20 -56l3 52M60 -56v52M100 -56l-3 52', ombre('#b5583f', 0.35), 2)),

  commissariat: () => fond(300, 9) + mur(170, 166, 660, SOL - 166, '#dcd9cf', { pierre: 1 }) + p(rect(170, 252, 660, 8), T('#39548a')) + grille(200, 188, 3, 1, 42, 50, 62, 0, { cadre: '#8f9aa0' }) + grille(632, 188, 3, 1, 42, 50, 62, 0, { cadre: '#8f9aa0' }) + grille(200, 274, 4, 1, 42, 54, 62, 0, { cadre: '#8f9aa0' }) + grille(570, 274, 4, 1, 42, 54, 62, 0, { cadre: '#8f9aa0' }) + grille(200, 358, 3, 1, 42, 46, 62, 0, { cadre: '#8f9aa0' }) + grille(632, 358, 3, 1, 42, 46, 62, 0, { cadre: '#8f9aa0' })
    + f(rect(402, 322, 196, 12, 2), T('#39548a')) + porte(424, SOL - 88, 70, 88, '#33466e', { double: 1, vitre: 1, cadre: '#b8bdc0' }) + enseigne(390, 188, 220, 50, 'POLICE', '#2f4a86', { taille: 30, ls: 8 }) + (nuit() ? halo(392, 354, 60) : '') + f(rect(382, 344, 18, 26, 4), nuit() ? '#7da4ff' : T('#4d6fb5'), 1.5) + tricolore(128, 268, 162) + tricolore(846, 268, 162)
    + rue() + g(800, 500, 1.25, carSVG(0, 0, '#f0ece2', 1, 'compacte') + p('M-97 -32L100 -26L100 -18L-98 -22Z', T('#2f4a86')) + texte(0, -20, 'POLICE', 10, '#f6ecda') + f(rect(-26, -84, 44, 9, 3), nuit() ? '#6f9bff' : T('#3f68b8'), 1.4) + (nuit() ? halo(-4, -82, 70, 0.7) : '')) + reverbere(110),

  hopital: () => fond(300, 11) + mur(120, 130, 760, SOL - 130, '#eef0ea', { socle: 1 }) + p(rect(120, 206, 760, 9), T('#5f9aa0')) + grille(146, 152, 12, 1, 40, 46, 61, 0, { cadre: '#a9bcbc', store: 1 }) + grille(146, 238, 3, 1, 40, 46, 61, 0, { cadre: '#a9bcbc' }) + grille(694, 238, 3, 1, 40, 46, 61, 0, { cadre: '#a9bcbc' }) + grille(146, 318, 3, 1, 40, 46, 61, 0, { cadre: '#a9bcbc' })
    + enseigne(350, 226, 300, 52, 'HÔPITAL', '#2f7a84', { taille: 32, ls: 7 }) + f(rect(352, 322, 296, 12, 2), T('#2f7a84')) + f(rect(400, 334, 200, 96), nuit() ? 'url(#wL)' : 'url(#wD)') + l('M450 334V430M500 334V430M550 334V430', ENCRE, 1.8) + f(rect(700, 316, 124, 34, 3), T('#b8403a')) + texte(762, 339, 'URGENCES', 17, '#f6ecda') + porte(726, SOL - 70, 72, 70, '#8fa5a8', { double: 1, vitre: 1 })
    + rue() + g(800, 502, 1.12, p(rond(0, 1, 122, 7), '#1c1230', op(0.3)) + f('M-112 -14V-92Q-112 -100 -104 -100H40L78 -62C98 -58 106 -48 106 -30V-14Z', T('#f4efe2'), 2) + f('M46 -92L72 -64H36V-92Z', nuit() ? '#3a4568' : T('#bcd9e0'), 1.5) + p('M-112 -42H105V-30H-112Z', T('#d9703a')) + f(rect(-72, -86, 34, 34, 3), T('#f4efe2'), 1.2) + p('M-60 -82h10v8h8v10h-8v8h-10v-8h-8v-10h8Z', T('#c43a35')) + f(rect(0, -108, 34, 9, 3), nuit() ? '#6f9bff' : T('#3f68b8'), 1.4) + [-66, 66].map((x) => f(rond(x, -16, 19), '#26252a') + f(rond(x, -16, 10), T('#c3c4c2'), 1.1)).join(''))
    + arbre(60, 508, 0.9) + reverbere(330) + buisson(250, 508, 0.9),

  ecole: () => fond(300, 13) + toit(180, 206, 640, 44, '#a65f45', { pente: 40 }) + f('M440 206V142L500 104L560 142V206Z', T('#ecdcb8')) + f('M428 148L500 98L572 148L564 156L500 112L436 156Z', T('#a65f45')) + f(rond(500, 168, 22), T('#f6efdd'), 2) + l('M500 168V154M500 168L510 174', ENCRE, 2.4) + mur(200, 206, 600, SOL - 206, '#ecdcb8', { pierre: 1, corniche: 0 })
    + enseigne(350, 220, 300, 34, 'ÉCOLE DE LA RÉPUBLIQUE', '#f2e8cf', { taille: 16, ls: 2, encre: '#4b3325' }) + grille(226, 276, 4, 1, 40, 70, 58, 0, { arc: 1, cadre: '#f7f0df' }) + grille(576, 276, 4, 1, 40, 70, 58, 0, { arc: 1, cadre: '#f7f0df' }) + porte(474, SOL - 112, 62, 112, '#3f6470', { double: 1, vitre: 1 }) + tricolore(560, 262, 110) + ['#d9624a', '#e0a53f', '#4d7d78', '#7fa3bd'].map((c, i) => f(rect(234 + i * 34, 372, 24, 28), T(c), 1.1)).join('')
    + dalle('#b7aea3', 130) + l('M196 548L262 452H292L232 548ZM212 524H247M226 504H260M238 486H271M250 470H282M232 486L243 504M222 504', clair('#f2e8d4', 0.2), 2.6, op(0.75)) + grilleFer(0, 176, 466, 52) + grilleFer(824, 1000, 466, 52) + arbre(90, 474, 1.05) + arbre(906, 474, 1.1, 'vert', 3) + g(720, 506, 1, l('M-40 0V-78M40 0V-78', ENCRE, 4) + f(rect(-56, -84, 112, 8, 2), T('#4d7d78'), 1.5)) + banc(344, 468, 0.8),

  caserne: () => ciel() + collines(310, '#77855f', 1, 40) + toit(130, 190, 740, 34, '#8a5a44', { pente: 26 }) + mur(140, 190, 720, SOL - 190, '#d8cda8', { pierre: 1, corniche: 0 }) + grille(170, 214, 4, 2, 38, 54, 56, 84, { cadre: '#7d7a58' }) + grille(622, 214, 4, 2, 38, 54, 56, 84, { cadre: '#7d7a58' }) + f('M428 430V250H572V430Z', T('#c2b68e')) + f('M448 430V332Q500 290 552 332V430Z', ombre('#3e4a2e', 0.25))
    + enseigne(404, 218, 192, 46, '2ᵉ RÉGIMENT', '#3e4a2e', { taille: 20, ls: 3 }) + tricolore(392, 104, 96) + terrain('#c2ad82')
    + g(770, 512, 1, p(rond(0, 1, 120, 7), '#1c1230', op(0.3)) + f('M-112 -18V-92H30V-18ZM30 -18V-70H74L98 -44V-18Z', T('#66714a'), 2) + l('M-112 -72Q-40 -84 30 -72M-84 -90V-24M-50 -92V-24M-14 -92V-24', ombre('#66714a', 0.4), 1.6) + f('M40 -62H70L86 -44H40Z', nuit() ? '#3a4568' : T('#bcd9e0'), 1.4) + [-78, -34, 66].map((x) => f(rond(x, -17, 18), '#26252a') + f(rond(x, -17, 8), T('#8d8f7a'), 1.1)).join('')) + fois(9, (i) => f(rect(150 + (i % 5) * 46 + (i > 4 ? 23 : 0), 476 - (i > 4 ? 17 : 0), 44, 18, 8), T(i % 2 ? '#d6c498' : '#c9b486'), 1.5)),

  palais: () => ciel() + cypres(60, SOL, 0.9) + cypres(944, SOL, 0.9) + mur(110, 206, 780, SOL - 206, '#ecdfc4', { pierre: 1 }) + grille(134, 232, 4, 1, 36, 60, 58, 0, { arc: 1, rail: 1, cadre: '#faf4e6' }) + grille(656, 232, 4, 1, 36, 60, 58, 0, { arc: 1, rail: 1, cadre: '#faf4e6' }) + grille(134, 334, 4, 1, 36, 62, 58, 0, { cadre: '#faf4e6' }) + grille(656, 334, 4, 1, 36, 62, 58, 0, { cadre: '#faf4e6' })
    + mur(366, 196, 268, SOL - 196, '#f2e8d2', { corniche: 0 }) + fronton(356, 196, 288, 64) + f(rond(500, 168, 13), T('#e2b04a'), 1.6) + l('M486 168q-24 -14 -34 6M514 168q24 -14 34 6', T('#b98a3a'), 3) + porte(474, SOL - 138, 56, 138, '#6b4632', { double: 1, cadre: '#faf4e6' }) + enseigne(462, 214, 76, 26, 'R · F', '#2f4a68', { taille: 15 }) + [380, 432, 544, 596].map((x) => colonne(x, 204, 24, 218)).join('') + tricolore(320, 130, 76) + tricolore(676, 130, 76)
    + dalle('#e0d3b6', 100) + marches(366, 268, 3) + p('M430 454H570L690 560H310Z', T('#a6303a')) + l('M430 454L310 560M570 454L690 560', T('#e2b04a'), 3) + buisson(210, 470, 1, 'sombre') + buisson(790, 470, 1, 'sombre') + grilleFer(0, 120, 476, 70) + grilleFer(880, 1000, 476, 70) + lampadaire(290, 500) + lampadaire(716, 500),

  stade: () => ciel() + f('M-10 180Q500 92 1010 180V392H-10Z', T('#4a5a66')) + f('M-10 180Q500 92 1010 180L1010 150Q500 52 -10 150Z', T('#dcd9cf'))
    + fois(6, (r) => { const y = 206 + r * 27; return fois(52, (i) => { const x = i * 20 + (r % 2) * 10, d = Math.sin((x / 1000) * 3.14) * (44 - r * 6); return graine(i * 7 + r) > 0.1 ? p(rond(x, y - d, 5.2 + r * 0.5, 6 + r * 0.5), T(['#eabf9f', '#8c5836', '#d9a782', '#6c4228'][(i + r * 3) % 4])) + p(`M${x - 9} ${n(y - d + 20)}q0 -14 9 -14t9 14Z`, T(['#b8403a', '#f2ece0', '#39548a', '#b8403a', '#e0b64c'][(i * 3 + r) % 5])) : ''; }); })
    + f(rect(-10, 372, 1020, 26), T('#2f4a68'), 1.8) + ['DESTINO', 'CAFÉ DU COIN', 'DESTINO', 'NOVA TÉLÉCOM', 'DESTINO'].map((t, i) => texte(100 + i * 200, 391, t, 15, '#f6ecda', ' letter-spacing="3"')).join('')
    + [120, 880].map((x) => l(`M${x} 200V44`, ENCRE, 5) + f(rect(x - 44, 18, 88, 34, 3), T('#8f9aa0')) + fois(8, (i) => f(rond(x - 33 + (i % 4) * 22, 27 + Math.floor(i / 4) * 15, 6), nuit() ? '#fff3c8' : T('#eee9da'), 1)) + (nuit() ? halo(x, 34, 190, 0.9) : '')).join('')
    + p(rect(0, 398, 1000, 162), T('#6fa352')) + fois(6, (i) => p(`M${i * 180 - 40} 398h90L${i * 260 - 40} 560h-130Z`, clair('#6fa352', 0.16), op(0.6))) + l('M-10 440H1010M0 398H1000', '#f6f2e2', 3, op(0.85)) + l('M330 560C340 486 660 486 670 560', '#f6f2e2', 3, op(0.85))
    + g(820, 440, 1, l('M-78 0V-76H78V0', ENCRE, 6.5) + l('M-78 0V-76H78V0', '#f6f2e2', 4) + l(fois(12, (i) => `M${-72 + i * 13} -74V0`) + fois(5, (i) => `M-76 -${12 + i * 14}H76`), '#f6f2e2', 0.8, op(0.6))),

  plage: () => ciel() + p('M620 352C700 300 780 316 840 290C900 276 960 300 1000 292V352Z', T('#8f9f88')) + fois(9, (i) => f(rect(720 + i * 27, 322 - graine(i) * 18, 20, 30 + graine(i) * 18), T(['#f3e6cc', '#e6b89a', '#dcd2b8'][i % 3]), 0.9)) + mer(340, 470)
    + g(250, 356, 1, f('M-34 0H36L26 14H-24Z', T('#f3ecdd'), 1.5) + f('M0 -6V-76L34 -10Z', T('#faf4e6'), 1.4) + f('M-4 -8V-60L-26 -10Z', T('#d9624a'), 1.4))
    + f('M-10 470C160 452 340 474 520 462S860 452 1010 466V570H-10Z', T('#eed5a0')) + p('M-10 470C160 452 340 474 520 462S860 452 1010 466V474C860 462 700 470 520 474S160 464 -10 482Z', '#fff8e6', op(0.8)) + l(fois(34, (i) => `M${n(graine(i) * 1000)} ${n(486 + graine(i * 2) * 66)}q6 -3 12 0`), ombre('#eed5a0', 0.3), 1.2, op(0.5)) + palmier(110, 520, 1.12)
    + g(790, 530, 1, p(rond(0, 2, 92, 8), '#1c1230', op(0.2)) + l('M0 0L-14 -150', ENCRE, 6) + l('M0 0L-14 -150', T('#b98a5a'), 3.6) + f('M-112 -124C-92 -186 60 -200 84 -138Z', T('#d9624a'), 2) + f('M-66 -128C-58 -172 -30 -182 -15 -184C-12 -164 -14 -146 -18 -130ZM26 -135C28 -158 18 -176 -15 -184C40 -188 74 -164 84 -138Z', T('#f4ead8'), 1.5))
    + f('M640 534L764 522L784 540L660 554Z', T('#4d8a94'), 1.7) + p('M652 538L770 526L773 530L656 543Z', T('#f4ead8')) + g(900, 536, 1, f(rond(0, -18, 18), T('#f4ead8'), 1.7) + f('M0 -36C-10 -28 -10 -8 0 0C10 -8 10 -28 0 -36Z', T('#e0a53f'), 1.2)),
};
