// Vestes « illustration » (2e génération). Chaque veste rend { corps, devant } : pans modelés, puis cols et revers
// dessinés après les bras. K : { C, c, cs, cl, u, y (ourlet), piece, fin, id }, G : { g0, g1 (ouverture), bw, tw, e, pans }.
import { mix, n, trace, ligne, degrade } from './outils.js';
import { L, deux, surpiqure, modele, bouton, blazer } from './tenues.js';
import { pochePlaquee } from './hauts.js';

const nuit = (c, k) => mix(c, '#0a0614', k);
/** Bord de l'ouverture, de l'encolure à l'ourlet. */
export const bordOuvert = (s, g0, g1, y, d = 0) => { const h = g0 === 0 ? 0 : Math.max(g0, 6); return `M${n(s * (h + d))} -256C${n(s * (h + d + 0.5))} -240 ${n(s * (g0 + d - 0.3))} -226 ${n(s * (g0 + d))} -212C${n(s * (g0 + d + 0.6))} -200 ${n(s * (g1 + d - 0.6))} ${n(Math.min(-196, y - 14))} ${n(s * (g1 + d))} ${n(y + 4)}`; };
const zip = (d, c = '#c9c2b4') => ligne(d, '#2a2730', 2.6) + ligne(d, c, 1.7, ' stroke-dasharray=".8 .9"');
// Anneau ou bouton-pression métallique, à la courbe
const rivet = (x, y, r, c) => trace(`M${n(x - r)} ${n(y)}C${n(x - r)} ${n(y - r * 1.34)} ${n(x + r)} ${n(y - r * 1.34)} ${n(x + r)} ${n(y)}C${n(x + r)} ${n(y + r * 1.34)} ${n(x - r)} ${n(y + r * 1.34)} ${n(x - r)} ${n(y)}Z`, c, ` stroke="${nuit(c, 0.6)}" stroke-width=".5"`) + ligne(`M${n(x - r * 0.5)} ${n(y - r * 0.3)}C${n(x - r * 0.2)} ${n(y - r * 0.7)} ${n(x + r * 0.2)} ${n(y - r * 0.7)} ${n(x + r * 0.4)} ${n(y - r * 0.4)}`, '#ffffff', r * 0.4, ' opacity=".7"');

/** Volume commun : lumière d'épaule, ombre du flanc droit, tension aux aisselles et tassement à la taille. */
function galbe(K, G, motif = '', fs = 0.45) {
  const { C, cs, cl, u, y } = K, { sh, ch, wa } = C, { pans, tw, bw, g1 } = G, bas = Math.min(y, -176);
  return modele(`${u}vs`, pans, -ch - 3, ch + 9, cl, cs, motif
    + trace(`M${n(ch * 0.62)} -266C${n(ch * 0.96)} -250 ${n(ch * 0.84)} -226 ${n(wa * 0.78)} -206C${n(wa * 0.84)} -192 ${n(bw * 0.74)} ${n(bas - 4)} ${n(bw * 0.68)} ${n(y + 6)}L${n(bw + 4)} ${n(y + 6)}V-270Z`, cs, ' opacity=".55"')
    + trace(`M${n(-sh + 5)} -266C${n(-ch + 2)} -250 ${n(-ch + 1)} -232 ${n(-tw + 5)} -210C${n(-tw + 12)} -224 ${n(-ch + 13)} -246 ${n(-sh + 16)} -268Z`, cl, ' opacity=".42"')
    + L([[-ch - 3, -238, -ch + 6, -231, -ch + 11, -220, 1.8, cs, 0.5], [ch + 3, -240, ch * 0.7, -232, ch * 0.5, -220, 2.1, cs, 0.65], [-tw, -203, -wa * 0.7, -207, -wa * 0.42, -203, 1.8, cs, 0.5], [tw, -203, wa * 0.7, -208, wa * 0.42, -204, 2, cs, 0.6], [-tw, -194, -wa * 0.74, -198, -wa * 0.5, -195, 1.4, cs, 0.42], [tw, -194, wa * 0.74, -199, wa * 0.5, -196, 1.6, cs, 0.5]])
    + (y > -150 ? L([[-bw * 0.62, -172, -bw * 0.74, (y - 172) / 2, -bw * 0.7, y, 2.6, cs, 0.42], [-bw * 0.8, -180, -bw * 0.96, (y - 180) / 2, -bw * 0.92, y, 2, cl, 0.4], [bw * 0.5, -172, bw * 0.56, (y - 172) / 2, bw * 0.52, y, 2.8, cs, 0.5], [bw * 0.76, -176, bw * 0.86, (y - 176) / 2, bw * 0.8, y, 2.6, cs, 0.55]]) : ''), fs)
    // Épaisseur du bord de l'ouverture
    + deux((s) => trace(`${bordOuvert(s, G.g0, g1, y)}L${n(s * (g1 + 2))} ${n(y + 4)}C${n(s * (g1 + 1.4))} ${n(Math.min(-196, y - 14))} ${n(s * (G.g0 + 2))} -200 ${n(s * (G.g0 + 1.8))} -212C${n(s * (G.g0 + 1.6))} -226 ${n(s * (Math.max(G.g0, 6) + 1.8))} -240 ${n(s * (Math.max(G.g0, 6) + 1))} -256Z`, s < 0 ? cs : cl, ` opacity="${s < 0 ? 0.4 : 0.3}"`));
}
const ourlet = (K, G, d = 2.6, c = K.cs, op = 0.8) => surpiqure(deux((s) => `M${n(s * G.g1)} ${n(K.y + 4 - d)}C${n(s * G.bw * 0.46)} ${n(K.y + 4.6 - d)} ${n(s * G.bw * 0.74)} ${n(K.y + 3.2 - d)} ${n(s * G.bw)} ${n(K.y - d)}`), c, op);
/** Bande du bas (bord-côte, ceinture de veste) qui suit l'ourlet. */
const bande = (K, G, h, f, cotes) => {
  const { y, cs, fin } = K, { g1, bw } = G, d = (s) => `M${n(s * g1)} ${n(y + 4)}C${n(s * bw * 0.46)} ${n(y + 4.6)} ${n(s * bw * 0.74)} ${n(y + 3.2)} ${n(s * bw)} ${y}C${n(s * (bw + 0.6))} ${n(y - h * 0.4)} ${n(s * (bw + 0.4))} ${n(y - h * 0.8)} ${n(s * bw)} ${n(y - h)}C${n(s * bw * 0.74)} ${n(y + 3 - h)} ${n(s * bw * 0.46)} ${n(y + 4.4 - h)} ${n(s * (g1 - 0.6))} ${n(y + 3.8 - h)}Z`;
  return trace(deux(d), f) + fin(deux((s) => `M${n(s * (g1 - 0.6))} ${n(y + 3.8 - h)}C${n(s * bw * 0.46)} ${n(y + 4.4 - h)} ${n(s * bw * 0.74)} ${n(y + 3 - h)} ${n(s * bw)} ${n(y - h)}`), 0.75)
    + (cotes ? ligne(deux((s) => [0.1, 0.24, 0.38, 0.52, 0.66, 0.8, 0.92].map((k) => { const x = g1 + (bw - g1) * k, v = y + 4 - k * k * 3.6; return `M${n(s * x)} ${n(v - h + 1)}C${n(s * (x + 0.4))} ${n(v - h * 0.6)} ${n(s * (x + 0.4))} ${n(v - h * 0.3)} ${n(s * x)} ${n(v - 0.4)}`; }).join('')), cs, 0.9, ' opacity=".7"') : '');
};
const pocheFendue = (K, x, y, l, p = 2) => { const f = (s) => `M${n(s * x)} ${y}C${n(s * (x + l * 0.3))} ${n(y + p * 0.4)} ${n(s * (x + l * 0.7))} ${n(y + p * 0.8)} ${n(s * (x + l))} ${n(y + p)}C${n(s * (x + l))} ${n(y + p + 1.4)} ${n(s * (x + l - 0.2))} ${n(y + p + 2.2)} ${n(s * (x + l - 0.4))} ${n(y + p + 2.8)}C${n(s * (x + l * 0.7))} ${n(y + p * 0.8 + 2.6)} ${n(s * (x + l * 0.3))} ${n(y + p * 0.4 + 2.4)} ${n(s * x)} ${n(y + 2.4)}Z`; return `<g transform="translate(0 1.1)" opacity=".5">${trace(deux(f), K.cs)}</g>` + trace(deux(f), mix(K.c, K.cs, 0.22)) + K.fin(deux(f), 0.75); };

// ---------- Cols ----------
/** Col tailleur : revers crantés (l : largeur en plus), jusqu'au point (g, b), et col posé dessus. */
function tailleur(K, l, g, b) {
  const { C: { nk }, c, cs, cl, u, piece } = K, Y = (t) => n(-252 + (b + 252) * t);
  const rev = (s) => `M${n(s * (nk + 4.6))} -264.6C${n(s * (nk + 8))} -265 ${n(s * (nk + 11.6 + l))} -266.4 ${n(s * (nk + 14.6 + l))} -268.6C${n(s * (nk + 16 + l))} -261 ${n(s * (nk + 14 + l))} -252 ${n(s * (nk + 9 + l * 0.8))} ${Y(0.22)}C${n(s * (nk + 3 + l * 0.5))} ${Y(0.5)} ${n(s * (g + 6.6))} ${Y(0.78)} ${n(s * g)} ${b}C${n(s * (g - 0.8))} ${Y(0.6)} ${n(s * Math.max(2, g - 2))} -246 ${n(s * (nk - 5))} -268Z`;
  const colB = (s) => `M${n(s * (nk - 2.4))} -290C${n(s * (nk + 4))} -287 ${n(s * (nk + 9.6))} -280 ${n(s * (nk + 12 + l * 0.4))} -271C${n(s * (nk + 9.6))} -268 ${n(s * (nk + 7))} -265.6 ${n(s * (nk + 4))} -263.6C${n(s * (nk + 1))} -268 ${n(s * (nk - 2))} -272 ${n(s * (nk - 6))} -275.6C${n(s * (nk - 3.6))} -280 ${n(s * (nk - 2.4))} -285 ${n(s * (nk - 2.4))} -290Z`;
  return `<g transform="translate(.8 2.2)" opacity=".5">${trace(deux(rev), cs)}</g>` + degrade(`${u}rv`, -nk - 12, -266, 4, b, [[0, mix(c, cl, 0.7)], [0.5, mix(c, cl, 0.22)], [1, mix(c, cs, 0.35)]])
    + piece([rev(1)], mix(c, cs, 0.5), 1.9) + piece([rev(-1)], `url(#${u}rv)`, 1.9) + piece([colB(1)], mix(c, cs, 0.66), 1.9) + piece([colB(-1)], mix(c, cs, 0.2), 1.9)
    + surpiqure(`M${n(-nk - 12.8 - l)} -265.6C${n(-nk - 13.6 - l)} -258 ${n(-nk - 12 - l)} -251 ${n(-nk - 7.8 - l * 0.8)} ${Y(0.2)}C${n(-nk - 2 - l * 0.5)} ${Y(0.48)} ${n(-g - 6)} ${Y(0.74)} ${n(-g - 1)} ${Y(0.92)}`, cl, 0.6);
}
/** Col rabattu (jean, surchemise, treillis) : deux pointes, pied de col visible. */
function rabattu(K, fil, ferme) {
  const { C: { nk }, c, cs, cl, piece } = K, x = ferme ? 2 : 6.4, f = (s) => `M${n(s * (nk - 2))} -291C${n(s * (nk + 4))} -288 ${n(s * (nk + 9.4))} -282 ${n(s * (nk + 9.6))} -273C${n(s * (nk + 7))} -268 ${n(s * (nk + 4))} -264 ${n(s * (nk + 1.4))} -259.6C${n(s * (nk - 3))} -261.4 ${n(s * (x + 2))} -263.4 ${n(s * x)} -264.6C${n(s * (nk - 5))} -272 ${n(s * (nk - 2.6))} -281 ${n(s * (nk - 2))} -291Z`;
  return `<g transform="translate(.9 2)" opacity=".42">${trace(deux(f), cs)}</g>` + piece([f(1)], mix(c, cs, 0.5), 2) + piece([f(-1)], mix(c, cs, 0.12), 2) + surpiqure(deux((s) => `M${n(s * (nk + 8))} -273.4C${n(s * (nk + 5.4))} -269 ${n(s * (nk + 3))} -265.4 ${n(s * (nk + 0.8))} -261.4C${n(s * (nk - 3))} -263 ${n(s * (x + 3))} -264.8 ${n(s * (x + 1))} -266`), fil, 0.85) + L([[-nk - 1, -287, -nk - 6, -281, -nk - 7, -274, 1.3, cl, 0.7]]);
}
// Col montant (bomber en bord-côte, doudoune matelassée)
function montant(K, h, cotes) {
  const { C: { nk }, c, cs, cl, piece } = K, f = (s) => `M${n(s * (nk - 1))} ${-289 - h}C${n(s * (nk + 3.4))} ${-287 - h} ${n(s * (nk + 5.6))} ${-283 - h * 0.5} ${n(s * (nk + 5))} -278C${n(s * (nk + 1))} -270 ${n(s * (nk - 4))} -264 ${n(s * 8.4)} -257.6C${n(s * 6.6)} -261 ${n(s * 5.4)} -265 ${n(s * 5)} -269C${n(s * (nk - 5))} -274 ${n(s * (nk - 1.4))} ${-281 - h * 0.4} ${n(s * (nk - 1))} ${-289 - h}Z`;
  return `<g transform="translate(.8 2)" opacity=".42">${trace(deux(f), cs)}</g>` + piece([f(1)], mix(c, cs, cotes ? 0.85 : 0.5), 2) + piece([f(-1)], mix(c, cs, cotes ? 0.5 : 0.14), 2)
    + (cotes ? ligne(deux((s) => [0, 0.2, 0.4, 0.6, 0.8].map((k) => `M${n(s * (nk + 3.6 - k * 7.6))} ${n(-281 + k * 18 - (1 - k) * 2)}C${n(s * (nk + 1.6 - k * 7))} ${n(-281 + k * 15)} ${n(s * (nk - k * 7))} ${n(-281 + k * 13)} ${n(s * (nk - 1 - k * 7))} ${n(-282.4 + k * 12.6)}`).join('')), nuit(cs, 0.2), 0.8, ' opacity=".7"') : L([[-nk - 4, -282, -nk + 1, -275, -9, -265, 1.8, cs, 0.6], [-nk - 2, -287 - h * 0.6, -nk - 4, -281, -nk - 2, -277, 1.5, cl, 0.8], [nk + 4, -282, nk - 1, -275, 9, -265, 1.8, cs, 0.8]]));
}

// ---------- Catalogue ----------
export function veste(type, K, G, t) {
  const { C, c, cs, cl, u, y, fin } = K, { sh, ch, wa, nk } = C, { g0, g1, bw, tw, pans } = G, bords = deux((s) => bordOuvert(s, g0, g1, y));
  const metal = '#c9c9cf';
  switch (type) {
    case 'blazer': {
      const [corps, devant] = blazer(K, pans, g0, g1, bw, tw);
      return { corps, devant };
    }
    case 'bomber':
      return {
        corps: galbe(K, G) + bande(K, G, 9.4, mix(c, cs, 0.7), true) + zip(bords) + pocheFendue(K, wa * 0.48, -208, 10, 6)
          + L([[-bw + 3, y - 9, -wa * 0.8, y - 17, -wa * 0.6, y - 12, 1.8, cs, 0.6], [-wa * 0.6, y - 7, -wa * 0.5, y - 15, -wa * 0.34, y - 14, 1.6, cs, 0.5], [bw - 3, y - 9, wa * 0.8, y - 18, wa * 0.56, y - 12, 2, cs, 0.7]]),
        devant: montant(K, 0, true),
      };
    case 'cuir': {
      // Perfecto : zip en biais, grands revers à pressions, ceinture à boucle, éclats nets du cuir
      const eclat = L([[-sh + 4, -262, -ch - 1, -246, -ch + 3, -230, 1.7, '#ffffff', 0.34], [-tw + 3, -222, -tw + 1, -208, -tw + 6, -198, 1.3, '#ffffff', 0.28], [-wa * 0.66, -240, -wa * 0.8, -226, -wa * 0.72, -212, 1, '#ffffff', 0.2], [ch * 0.5, -236, ch * 0.62, -222, ch * 0.5, -210, 0.9, '#ffffff', 0.18], [sh - 12, -266, ch - 5, -256, ch - 4, -246, 1, '#ffffff', 0.2]]);
      const ceint = deux((s) => `M${n(s * (g1 - 0.4))} ${n(y - 6.6)}C${n(s * bw * 0.46)} ${n(y - 5.6)} ${n(s * bw * 0.74)} ${n(y - 7)} ${n(s * bw)} ${n(y - 10)}C${n(s * (bw + 0.5))} ${n(y - 8)} ${n(s * (bw + 0.5))} ${n(y - 6)} ${n(s * bw)} ${n(y - 4)}C${n(s * bw * 0.74)} ${n(y - 1)} ${n(s * bw * 0.46)} ${n(y + 0.2)} ${n(s * g1)} ${n(y - 0.8)}Z`);
      return {
        corps: galbe(K, G, '', 0.6) + eclat + zip(bordOuvert(1, g0, g1, y), metal) + zip(`M${n(-wa * 0.86)} -208C${n(-wa * 0.7)} -211 ${n(-wa * 0.56)} -214 ${n(-wa * 0.4)} -218M${n(wa * 0.44)} -212C${n(wa * 0.58)} -210 ${n(wa * 0.7)} -208 ${n(wa * 0.84)} -205`, metal)
          + trace(ceint, mix(c, cs, 0.55)) + fin(ceint, 0.7) + rivet(-bw * 0.6, y - 4, 1, metal) + rivet(-bw * 0.46, y - 3.4, 1, metal)
          + ligne(`M${n(g1 + 1)} ${n(y - 7.4)}C${n(g1 + 3)} ${n(y - 7.8)} ${n(g1 + 6)} ${n(y - 7.6)} ${n(g1 + 7)} ${n(y - 6.8)}C${n(g1 + 7.4)} ${n(y - 4)} ${n(g1 + 7.2)} ${n(y - 1.6)} ${n(g1 + 6.8)} ${n(y + 0.2)}C${n(g1 + 5)} ${n(y + 0.8)} ${n(g1 + 3)} ${n(y + 0.8)} ${n(g1 + 1)} ${n(y + 0.2)}C${n(g1 + 0.6)} ${n(y - 2)} ${n(g1 + 0.6)} ${n(y - 5)} ${n(g1 + 1)} ${n(y - 7.4)}Z`, metal, 1.3),
        devant: tailleur(K, 3, g0, -220) + rivet(-nk - 13, -263.4, 1.1, metal) + rivet(nk + 13, -263.4, 1.1, metal) + rivet(-nk - 6.6, -269.4, 0.9, metal) + rivet(nk + 6.6, -269.4, 0.9, metal)
          + deux((s) => trace(`M${n(s * (nk + 12))} -277.4C${n(s * (sh - 12))} -277 ${n(s * (sh - 5))} -275 ${n(s * (sh - 1))} -272C${n(s * (sh - 2))} -270 ${n(s * (sh - 3))} -269 ${n(s * (sh - 4))} -268.4C${n(s * (sh - 9))} -271 ${n(s * (nk + 15))} -272 ${n(s * (nk + 11.6))} -272.4Z`, mix(c, cs, 0.3)) + fin(`M${n(s * (nk + 11.6))} -272.4C${n(s * (nk + 15))} -272 ${n(s * (sh - 9))} -271 ${n(s * (sh - 4))} -268.4C${n(s * (sh - 3))} -269 ${n(s * (sh - 2))} -270 ${n(s * (sh - 1))} -272`, 0.7)),
      };
    }
    case 'jean': {
      const fil = mix(c, '#e0a860', 0.62), dor = '#d8b878';
      const delave = trace(`M${n(-ch * 0.86)} -232C${n(-ch * 0.7)} -240 ${n(-ch * 0.42)} -240 ${n(-ch * 0.36)} -230C${n(-ch * 0.36)} -216 ${n(-ch * 0.42)} -204 ${n(-ch * 0.5)} -196C${n(-ch * 0.74)} -194 ${n(-ch * 0.86)} -210 ${n(-ch * 0.86)} -232Z`, cl, ' opacity=".4"') + trace(`M${n(ch * 0.34)} -230C${n(ch * 0.44)} -238 ${n(ch * 0.6)} -236 ${n(ch * 0.66)} -228C${n(ch * 0.66)} -214 ${n(ch * 0.58)} -204 ${n(ch * 0.5)} -198C${n(ch * 0.38)} -206 ${n(ch * 0.34)} -216 ${n(ch * 0.34)} -230Z`, cl, ' opacity=".28"');
      const coutures = deux((s) => `M${n(s * ch * 0.4)} -240C${n(s * ch * 0.38)} -224 ${n(s * ch * 0.4)} -208 ${n(s * (g1 + 5))} ${n(y - 4)}M${n(s * ch * 0.82)} -240C${n(s * ch * 0.76)} -224 ${n(s * ch * 0.7)} -208 ${n(s * ch * 0.6)} ${n(y - 5)}`);
      return {
        corps: galbe(K, G, delave) + fin(coutures, 0.55) + surpiqure(coutures, fil, 0.95) + fin(deux((s) => `M${n(s * (ch + 2))} -249C${n(s * ch * 0.7)} -251.4 ${n(s * ch * 0.4)} -251.4 ${n(s * (g0 + 1))} -250`), 0.6)
          + deux((s) => { const l = ch * 0.44, x = s > 0 ? ch * 0.36 : -ch * 0.36 - l; return pochePlaquee(x, -249, l, 11, c, cs, fin, true) + rivet(x + l / 2, -244.4, 1, dor); })
          + bande(K, G, 6.4, mix(c, cs, 0.16)) + surpiqure(deux((s) => `M${n(s * (g1 + 1))} ${n(y - 0.8)}C${n(s * bw * 0.46)} ${n(y - 0.4)} ${n(s * bw * 0.74)} ${n(y - 1.8)} ${n(s * bw)} ${n(y - 4.6)}`), fil, 0.9) + surpiqure(deux((s) => bordOuvert(s, g0, g1, y, 4.4)), fil, 0.9)
          + [-244, -230, -216, -202, y + 0.6].map((k) => rivet(-g0 - 2.4 - (k > -206 ? 1 : 0), k, 1.25, dor)).join(''),
        devant: rabattu(K, fil),
      };
    }
    case 'manteau':
      return {
        corps: galbe(K, G) + ourlet(K, G, 4) + pocheRabat(K, wa * 0.5, -180, 15)
          + [-198, -178, -158].map((k) => bouton(-g1 - 4, k, 2.1, nuit(cs, 0.35), nuit(cs, 0.6), cl) + (k > -190 ? bouton(-g1 - 15, k, 2.1, nuit(cs, 0.35), nuit(cs, 0.6), cl) : '')).join('')
          + (t.use ? pieceCousue(wa * 0.5, -146, c) + pieceCousue(-wa * 0.86, -132, c, 1) : ''),
        devant: tailleur(K, 5, g0, -206),
      };
    case 'doudoune': {
      // Boudins : chaque bande est bombée, claire dessus, sombre dans la couture
      const K2 = [-262, -246, -230, -214, -198, y + 2], arc = (s, k, d) => `C${n(s * ch * 0.4)} ${n(k + d)} ${n(s * ch * 0.8)} ${n(k + d)} ${n(s * (ch + G.e + 3))} ${n(k - 2)}`;
      const m = K2.slice(0, -1).map((k, i) => { const z = K2[i + 1]; return deux((s) => trace(`M${n(s * g0)} ${n(z - 5)}${arc(s, z - 5, 2.6)}L${n(s * (ch + G.e + 3))} ${n(z - 1)}C${n(s * ch * 0.8)} ${n(z + 4.4)} ${n(s * ch * 0.4)} ${n(z + 4.4)} ${n(s * g0)} ${n(z + 1.6)}Z`, cs, ` opacity="${s < 0 ? 0.6 : 0.8}"`) + trace(`M${n(s * (g0 + 3))} ${n(k + 4)}${arc(s, k + 4, 3.6)}C${n(s * ch * 0.84)} ${n(k + 12)} ${n(s * ch * 0.4)} ${n(k + 12)} ${n(s * (g0 + 3))} ${n(k + 4)}Z`, cl, ` opacity="${s < 0 ? 0.5 : 0.2}"`)); }).join('');
      const plisses = deux((s) => K2.slice(1, -1).flatMap((k) => [0.36, 0.58, 0.8].map((x, i) => `M${n(s * ch * x)} ${n(k + 2.4)}C${n(s * ch * (x + 0.02))} ${n(k - 0.6)} ${n(s * ch * (x + 0.05))} ${n(k - 2 - i)} ${n(s * ch * (x + 0.07))} ${n(k - 4 - i)}`)).join(''));
      return { corps: galbe(K, G, m) + fin(deux((s) => K2.slice(1, -1).map((k) => `M${n(s * g0)} ${n(k + 1.6)}C${n(s * ch * 0.4)} ${n(k + 4.4)} ${n(s * ch * 0.8)} ${n(k + 4.4)} ${n(s * (ch + G.e))} ${n(k - 1)}`).join('')), 0.8) + ligne(plisses, cs, 0.9, ' opacity=".7"') + zip(bords) + pocheFendue(K, wa * 0.6, -206, 9, 5), devant: montant(K, 4) };
    }
    case 'surchemise':
      return {
        corps: galbe(K, G) + deux((s) => { const l = ch * 0.46, x = s > 0 ? ch * 0.34 : -ch * 0.34 - l; return pochePlaquee(x, -249, l, 16, c, cs, fin, true) + bouton(x + l / 2, -245, 1.2, mix(c, '#ffffff', 0.5), cs); })
          + surpiqure(deux((s) => bordOuvert(s, g0, g1, y, 4.2)), cs, 0.9) + [-240, -224, -208, -192].map((k) => bouton(-g0 - 2.2, k, 1.3, mix(c, '#ffffff', 0.5), cs)).join('') + ourlet(K, G),
        devant: rabattu(K, cs),
      };
    case 'uniforme':
    case 'treillis': {
      const camo = type === 'treillis' ? `<g opacity=".75">${[[-26, -262, 0, 1.2, 20], [-4, -240, 1, 1.1, -30], [20, -256, 2, 1.2, 10], [-24, -222, 2, 1, 60], [12, -218, 0, 1.3, -12], [-6, -196, 1, 1.2, 24], [26, -200, 2, 1.1, -40], [-28, -186, 0, 1, 12], [30, -232, 1, 1.2, 50], [8, -178, 2, 1.1, 0], [-34, -244, 1, 0.8, 80], [-12, -262, 2, 0.8, 40]].map(([x, yy, k, e, r]) => `<path transform="translate(${x} ${yy}) rotate(${r}) scale(${e})" d="M-10 0C-10 -5 -6 -4 -4 -6C0 -8 3 -4 6 -5C11 -5 11 0 8 2C6 3 6 6 2 5C-1 4 -3 7 -6 5C-8 4 -8 2 -10 0Z" fill="${[mix(c, '#2c3320', 0.6), mix(c, '#8b7a50', 0.6), mix(c, '#1d2416', 0.6)][k]}"/>`).join('')}</g>` : '';
      const or = '#dcb65c', ceint = `M${n(-bw + 0.2)} -201C${n(-bw * 0.4)} -196.4 ${n(bw * 0.4)} -196.4 ${n(bw - 0.2)} -201C${n(bw + 0.6)} -198 ${n(bw + 0.6)} -194 ${n(bw - 0.2)} -191C${n(bw * 0.4)} -186.6 ${n(-bw * 0.4)} -186.6 ${n(-bw + 0.2)} -191C${n(-bw - 0.6)} -194 ${n(-bw - 0.6)} -198 ${n(-bw + 0.2)} -201Z`;
      return {
        corps: galbe(K, G, camo) + fin(`M0 -256C.5 -236 .4 -204 0 ${n(y + 4)}`, 0.85) + [-250, -236, -222, -208].map((k) => bouton(2.6, k, 1.2, type === 'uniforme' ? or : nuit(c, 0.3), nuit(cs, 0.4))).join('')
          + deux((s) => { const l = ch * 0.46, x = s > 0 ? ch * 0.28 : -ch * 0.28 - l; return pochePlaquee(x, -249, l, 12, c, cs, fin, true) + bouton(x + l / 2, -244.6, 1, type === 'uniforme' ? or : nuit(c, 0.3), nuit(cs, 0.4)); })
          + trace(ceint, '#15131a') + ligne(`M${n(-bw + 2)} -198.4C${n(-bw * 0.5)} -194.6 -12 -193.6 -8 -193.6`, '#5a5464', 0.9) + trace('M-6.4 -198.8C-2 -199.4 2.4 -199.4 6.6 -198.8C7 -196 7 -192.4 6.6 -189.4C2.4 -188.8 -2 -188.8 -6.4 -189.4C-6.8 -192.4 -6.8 -196 -6.4 -198.8Z', '#b9a15e', ' stroke="#6d5a2a" stroke-width=".6"') + ligne('M-4.4 -196.6C-1.6 -197 1.4 -197 4 -196.6', '#f0e2b4', 0.9)
          + (type === 'uniforme' ? '<g transform="translate(-7.6 1)">' + trace('M22 -247.4C23.6 -245.8 25.6 -245 27.6 -245C28 -240.6 26.4 -236.4 22 -234C17.6 -236.4 16 -240.6 16.4 -245C18.4 -245 20.4 -245.8 22 -247.4Z', or, ' stroke="#7c6124" stroke-width=".7"') + ligne('M19 -242.6C20 -243.4 21.6 -243.8 23 -243.6M22 -241C21.6 -239.6 21.6 -238 22 -236.8', '#fbeec2', 0.8) + '</g>'
            + trace(`M${n(-ch * 0.74)} -236.4C${n(-ch * 0.74 + 4)} -235.8 ${n(-ch * 0.74 + 9)} -235.8 ${n(-ch * 0.74 + 13)} -236.4C${n(-ch * 0.74 + 13.4)} -235 ${n(-ch * 0.74 + 13.4)} -233.4 ${n(-ch * 0.74 + 13)} -232C${n(-ch * 0.74 + 9)} -231.4 ${n(-ch * 0.74 + 4)} -231.4 ${n(-ch * 0.74)} -232C${n(-ch * 0.74 - 0.4)} -233.4 ${n(-ch * 0.74 - 0.4)} -235 ${n(-ch * 0.74)} -236.4Z`, '#f2ece0', ' stroke="#8d8573" stroke-width=".5"') : ''),
        devant: rabattu(K, cs, true) + (type === 'uniforme' ? deux((s) => { const d = `M${n(s * (nk + 10))} -277C${n(s * (sh - 10))} -276.6 ${n(s * (sh - 4))} -274.6 ${n(s * (sh + 0.6))} -271C${n(s * (sh - 1))} -269 ${n(s * (sh - 2.4))} -268 ${n(s * (sh - 3.6))} -267.4C${n(s * (sh - 8))} -270.4 ${n(s * (nk + 14))} -271.6 ${n(s * (nk + 10))} -272Z`; return trace(d, nuit(c, 0.25)) + ligne(d, or, 0.9) + ligne(`M${n(s * (sh - 8))} -273.8C${n(s * (sh - 8.8))} -272.6 ${n(s * (sh - 9))} -271.8 ${n(s * (sh - 9))} -270.6M${n(s * (sh - 11))} -274.6C${n(s * (sh - 11.6))} -273.4 ${n(s * (sh - 11.8))} -272.6 ${n(s * (sh - 11.8))} -271.4`, or, 1.2); }) : ''),
      };
    }
    case 'gilethv': {
      const reflex = (d, w) => ligne(d, nuit(c, 0.45), w + 1.2, ' opacity=".35"') + ligne(d, '#e8ebee', w) + ligne(d, '#ffffff', w * 0.32, ' opacity=".9"') + ligne(d, '#9ea5ae', w * 0.9, ' opacity=".35" stroke-dasharray=".5 1.6" stroke-linecap="butt"');
      const h = (k) => deux((s) => `M${n(s * (g0 + 0.8))} ${k}C${n(s * wa * 0.5)} ${k + 1.6} ${n(s * wa * 0.8)} ${k + 1} ${n(s * (tw - 1.8))} ${k - 1.6}`);
      return { corps: galbe(K, G) + reflex(deux((s) => `M${n(s * (nk + 8))} -277C${n(s * (nk + 7))} -262 ${n(s * (nk + 6))} -244 ${n(s * (nk + 6))} -227`), 4.2) + reflex(h(-224), 4.6) + reflex(h(-203), 4.6) + zip(bords, '#5c6470') + ourlet(K, G) + pochePlaquee(-ch * 0.3 - 11, -246, 9, 11, c, cs, fin), devant: '' };
    }
    case 'blouse':
      return {
        corps: galbe(K, G) + pochePlaquee(ch * 0.32, -246, ch * 0.44, 13, c, cs, fin)
          + ligne(`M${n(ch * 0.42)} -251.6C${n(ch * 0.42 + 0.3)} -249 ${n(ch * 0.42 + 0.3)} -246 ${n(ch * 0.42)} -243`, '#39496f', 1.9) + ligne(`M${n(ch * 0.56)} -250.6C${n(ch * 0.56 + 0.3)} -248 ${n(ch * 0.56 + 0.3)} -246 ${n(ch * 0.56)} -243`, '#b8503f', 1.9)
          + deux((s) => pochePlaquee(s > 0 ? wa * 0.5 : -wa * 0.5 - 16, -182, 16, 19, c, cs, fin)) + [-206, -188, -170, -152].map((k) => bouton(-g0 - 3.6 - (k > -200 ? 1.6 : 0), k, 1.7, '#ffffff', cs)).join('') + ourlet(K, G, 3.4),
        devant: tailleur(K, 1, g0, -214),
      };
    default:
      return { corps: galbe(K, G) + ourlet(K, G), devant: rabattu(K, cs) };
  }
}
function pocheRabat(K, x, y, l) {
  const { c, cs, fin } = K, f = (s) => `M${n(s * x)} ${y}C${n(s * (x + l * 0.35))} ${n(y + 0.8)} ${n(s * (x + l * 0.7))} ${n(y + 1.4)} ${n(s * (x + l))} ${n(y + 2.4)}C${n(s * (x + l + 0.4))} ${n(y + 5)} ${n(s * (x + l + 0.2))} ${n(y + 7.6)} ${n(s * (x + l - 0.6))} ${n(y + 9.4)}C${n(s * (x + l * 0.7))} ${n(y + 8.6)} ${n(s * (x + l * 0.35))} ${n(y + 7.8)} ${n(s * (x + 0.4))} ${n(y + 7)}C${n(s * (x - 0.4))} ${n(y + 4.6)} ${n(s * (x - 0.4))} ${n(y + 2.2)} ${n(s * x)} ${y}Z`;
  return `<g transform="translate(0 1.6)" opacity=".5">${trace(deux(f), cs)}</g>` + trace(deux(f), mix(c, cs, 0.14)) + fin(deux(f), 0.7);
}
// Rapiéçage d'un manteau usé : tissu chaud et points de couture visibles
const pieceCousue = (x, y, c, k = 0) => { const d = `M${n(x)} ${y}C${n(x + 5)} ${n(y - 1.6)} ${n(x + 10)} ${n(y + 0.4)} ${n(x + 14)} ${n(y + 1.4)}C${n(x + 15)} ${n(y + 6)} ${n(x + 14)} ${n(y + 10)} ${n(x + 12.6)} ${n(y + 14)}C${n(x + 8)} ${n(y + 14.6)} ${n(x + 3)} ${n(y + 13.4)} ${n(x - 1)} ${n(y + 12)}C${n(x - 1.6)} ${n(y + 8)} ${n(x - 1)} ${n(y + 4)} ${n(x)} ${y}Z`; return trace(d, mix(c, k ? '#8a6f86' : '#c9a070', 0.36)) + ligne(d, '#d8c8a8', 1, ' stroke-dasharray="1.8 1.8"'); };

// ---------- Manches ----------
/** Détails des manches longues selon la veste : boudins, zip de poignet, camouflage, écusson. */
export function mancheVeste(type, a, w, K, i) {
  const { c, cs, cl, fin } = K, s = i ? 1 : -1, P = (k) => { const t = k * 4, j = Math.min(3, Math.floor(t)), f = t - j, p = a[j], q = a[j + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, dx = (q[0] - p[0]) / l, dy = (q[1] - p[1]) / l, r = w[j] + (w[j + 1] - w[j]) * f, x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f; return { r, v: (m, d) => `${n(x - dy * m * r + dx * d)} ${n(y + dx * m * r + dy * d)}` }; };
  if (type === 'doudoune') {
    const K2 = [0.16, 0.34, 0.52, 0.69, 0.85];
    return K2.map((k) => { const { v } = P(k); return trace(`M${v(1, -5)}C${v(0.4, -1.4)} ${v(-0.4, -1.4)} ${v(-1, -5)}L${v(-1, 0)}C${v(-0.4, 3)} ${v(0.4, 3)} ${v(1, 0)}Z`, cs, ` opacity="${i ? 0.8 : 0.55}"`) + trace(`M${v(0.86, 3.4)}C${v(0.4, 6.4)} ${v(-0.2, 6.6)} ${v(-0.6, 4.6)}C${v(-0.2, 9.6)} ${v(0.5, 9.6)} ${v(0.86, 3.4)}Z`, cl, ` opacity="${i ? 0.16 : 0.5}"`) + fin(`M${v(1, 0)}C${v(0.4, 3)} ${v(-0.4, 3)} ${v(-1, 0)}`, 0.8); }).join('');
  }
  if (type === 'cuir') { const { v } = P(0.9), { v: z } = P(0.72); return zip(`M${v(-s * 0.2, 4)}C${v(-s * 0.2, 0)} ${z(-s * 0.1, 4)} ${z(-s * 0.1, 0)}`, '#c9c9cf') + (i ? '' : L([[a[0][0] - w[0] * 0.5, a[0][1] + 2, a[1][0] - w[1] * 0.8, a[1][1], a[2][0] - w[2] * 0.66, a[2][1] - 8, 1.3, '#ffffff', 0.36], [a[2][0] - w[2] * 0.4, a[2][1] + 10, a[3][0] - w[3] * 0.7, a[3][1], a[4][0] - w[4] * 0.6, a[4][1] - 12, 1, '#ffffff', 0.3]])); }
  if (type === 'treillis') return `<g opacity=".7">${[[0.16, 0.1, 0], [0.36, -0.3, 2], [0.56, 0.3, 1], [0.74, -0.2, 0]].map(([k, m, q]) => { const { v } = P(k); return `<path transform="translate(${v(m, 0)}) scale(.72)" d="M-7 -1C-8 -5 -3 -4 -1 -6C3 -6 6 -3 7 0C6 4 3 3 1 6C-2 6 -5 4 -7 -1Z" fill="${[mix(c, '#2c3320', 0.6), mix(c, '#8b7a50', 0.6), mix(c, '#1d2416', 0.6)][q]}"/>`; }).join('')}</g>`;
  if (type === 'uniforme') { const [x, y] = [a[1][0], a[1][1] - 6]; return trace(`M${n(x - 4.6)} ${n(y - 4)}C${n(x - 1.6)} ${n(y - 5)} ${n(x + 1.6)} ${n(y - 5)} ${n(x + 4.6)} ${n(y - 4)}C${n(x + 5)} ${n(y + 1)} ${n(x + 3)} ${n(y + 4)} ${n(x)} ${n(y + 6)}C${n(x - 3)} ${n(y + 4)} ${n(x - 5)} ${n(y + 1)} ${n(x - 4.6)} ${n(y - 4)}Z`, '#dcb65c', ' stroke="#7c6124" stroke-width=".6"') + ligne(`M${n(x - 2.6)} ${n(y - 1.4)}C${n(x - 1)} ${n(y - 2)} ${n(x + 1)} ${n(y - 2)} ${n(x + 2.6)} ${n(y - 1.4)}`, '#1d2947', 1); }
  if (type === 'jean') return surpiqure(`M${P(0.1).v(s * 0.1, 0)}C${P(0.36).v(s * 0.1, 0)} ${P(0.6).v(s * 0.1, 0)} ${P(0.84).v(s * 0.1, 0)}`, mix(c, '#e0a860', 0.62), 0.6);
  return '';
}
/** Stéthoscope posé sur la blouse. */
export const stethoscope = (nk) => { const t = `M${n(-nk - 2)} -281C${n(-nk - 7)} -262 -11 -246 -6 -235M${n(nk + 2)} -281C${n(nk + 6)} -262 9 -246 1 -241C-2 -239 -5 -238 -6 -235`; return ligne(t, '#0a0614', 3.4, ' opacity=".25" transform="translate(.8 1.2)"') + ligne(t, '#33333d', 2.6) + ligne(t, '#7d7d8a', 0.8, ' opacity=".8" transform="translate(-.5 -.3)"') + rivet(-6, -230, 4.4, '#c9cdd4') + rivet(-6, -230, 2.4, '#eef0f2'); };
