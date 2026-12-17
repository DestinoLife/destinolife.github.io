// Carte de la ville (v1.9.2) : plan dessiné en SVG, marqueurs cliquables, fiche du lieu choisi et liste des
// points chauds. Composant partagé : points de deal (Crime), quartier d'une nouvelle entreprise (Biens).
// La sélection est un état d'interface (action « carte », UI_ONLY dans le coffre) : elle ne touche jamais l'état du jeu.
import { QUARTIERS } from '../data/carte.js';

/** Lieu sélectionné par carte (ctx → id). */
export const SEL = {};

// Hasard déterministe : le plan est identique à chaque affichage
const graine = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
// Lit du fleuve (points de passage) pour ne pas poser d'immeubles dans l'eau
const FLEUVE = [[0, 176], [60, 169], [120, 166], [170, 174], [220, 200], [260, 218], [300, 214], [350, 202], [400, 204]];
const yFleuve = (x) => {
  for (let i = 1; i < FLEUVE.length; i++) {
    const [x0, y0] = FLEUVE[i - 1], [x1, y1] = FLEUVE[i];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return 204;
};
const ROUTES = ['M0 112 C90 108 190 118 400 104', 'M0 238 C120 230 260 244 400 232', 'M148 0 C150 90 144 200 152 300', 'M262 0 C254 110 276 190 248 300', 'M0 40 C110 52 300 30 400 70'];

const FOND = (() => {
  let h = '<rect x="0" y="0" width="400" height="300" fill="#15252a"/>';
  // Parcs
  h += '<path d="M30 196 C52 186 92 190 112 200 C118 214 104 226 80 226 C56 228 30 220 30 196Z" fill="#1d3a2d"/>';
  h += '<path d="M300 236 C326 228 372 232 388 246 C392 262 372 274 346 272 C318 272 296 262 300 236Z" fill="#1d3a2d"/>';
  // Îlots d'immeubles
  for (let gx = 0; gx < 20; gx++)
    for (let gy = 0; gy < 15; gy++) {
      const r = graine(gx * 31 + gy * 7);
      if (r < 0.18) continue;
      const x = gx * 20 + 3 + r * 2, y = gy * 20 + 3, w = 12 + r * 4, hh = 11 + graine(gx + gy * 13) * 5;
      if (Math.abs(y + hh / 2 - yFleuve(x + w / 2)) < 15) continue;
      h += `<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="1.5" fill="${r > 0.6 ? '#22383c' : '#1d3135'}"/>`;
    }
  // Fleuve, routes, ponts, voie ferrée
  h += `<path d="M-10 176 ${FLEUVE.map(([x, y]) => `L${x} ${y}`).join(' ')} L410 204" fill="none" stroke="#1c4352" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/>`;
  h += ROUTES.map((d) => `<path d="${d}" fill="none" stroke="#33504f" stroke-width="3.2" stroke-linecap="round"/>`).join('');
  h += '<path d="M0 84 C120 92 200 94 262 88 S350 44 410 32" fill="none" stroke="#4d6463" stroke-width="1.6" stroke-dasharray="5 3"/>';
  h += Object.values(QUARTIERS).map((q) => `<text x="${q.x}" y="${q.y + 12}" class="cq">${q.nom.toUpperCase()}</text>`).join('');
  return h;
})();

// Épingle : goutte posée sur la pointe (0, 0)
const EPINGLE = 'M0 0C-5 -7 -8.5 -11 -8.5 -16.5C-8.5 -21.5 -4.5 -25 0 -25C4.5 -25 8.5 -21.5 8.5 -16.5C8.5 -11 5 -7 0 0Z';
const ROND = (r) => `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Trajet en arc pointillé de a vers b (vol, déménagement). */
export const arc = (a, b) => {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - Math.hypot(b.x - a.x, b.y - a.y) * 0.28;
  return `<path d="M${a.x} ${a.y} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.x} ${b.y}" class="trajet"/><path d="${ROND(3.2)}" transform="translate(${a.x} ${a.y})" class="depart"/>`;
};
export const barre = (nom, v, ton) => `<div class="cb"><span>${nom}</span><i><b class="${ton}" style="transform:scaleX(${Math.max(0, Math.min(100, v)) / 100})"></b></i><em>${Math.round(v)}</em></div>`;

/**
 * items : [{ id, x, y, nom, sous, taille (0-1), ton ('calme' | 'tendu' | 'chaud'), mien, pulse, barres: [[nom, valeur, ton]] }]
 * fiche(item) : contenu de la fiche du lieu choisi (boutons d'action compris).
 */
export function carteHTML({ ctx, titre, items, fiche, legende = '', fond = FOND, vb = [400, 300], trace = null, echelle = 1, etiquettes = false }) {
  const sel = items.find((i) => i.id === SEL[ctx]) || items.find((i) => i.mien) || items[0];
  const pions = items
    .map((i) => {
      const k = (0.8 + (i.taille || 0.5) * 0.55) * echelle;
      const on = i === sel;
      return `<g class="mq ${i.ton || 'calme'}${i.mien ? ' mien' : ''}${on ? ' sel' : ''}" transform="translate(${i.x} ${i.y})" data-a="carte" data-v="${ctx}:${i.id}" role="button" tabindex="0" aria-label="${esc(i.nom)}${i.mien ? ' (à toi)' : ''}">
        <path d="${ROND(17)}" class="zone-tap"/>${i.pulse ? `<path d="${ROND(9)}" class="onde"/>` : ''}<path d="${ROND(4)}" class="ombre"/>
        <g class="pion" style="--k:${(on ? k * 1.25 : k).toFixed(2)}"><path d="${EPINGLE}"/><path d="${ROND(i.mien ? 3.6 : 3)}" transform="translate(0 -16.5)" class="coeur"/></g>
        ${on ? `<text y="${(-25 * k * 1.25 - 6).toFixed(1)}" class="cl">${esc(i.nom)}</text>` : etiquettes ? `<text ${i.etiq === 'g' ? 'x="-9" y="-12" style="text-anchor:end"' : i.etiq === 'bg' ? 'x="6" y="12" style="text-anchor:end"' : 'y="12"'} class="cv">${esc(i.nom)}</text>` : ''}</g>`;
    })
    .join('');
  const liste = items
    .slice()
    .sort((a, b) => (b.taille || 0) - (a.taille || 0))
    .map((i) => `<button class="ci ${i === sel ? 'on' : ''} ${i.mien ? 'mien' : ''}" data-a="carte" data-v="${ctx}:${i.id}"><span class="cpt ${i.ton || 'calme'}"></span><span class="grow"><b>${esc(i.nom)}</b><small>${esc(i.sous || '')}</small></span>${i.mien ? `<span class="tag">${i.tag || 'À toi'}</span>` : ''}</button>`)
    .join('');
  return `<div class="carte-wrap">
    <div class="carte-plan"><div class="carte-h"><b>${titre}</b>${legende}</div>
      <svg viewBox="0 0 ${vb[0]} ${vb[1]}" class="carte-svg" style="aspect-ratio:${vb[0]} / ${vb[1]}" role="group" aria-label="${esc(titre)}">${fond}${sel && trace ? trace(sel) : ''}${pions}</svg></div>
    <div class="carte-fiche">${sel ? fiche(sel) : ''}</div>
    <div class="carte-liste">${liste}</div>
  </div>`;
}
