// Galerie des personnages 2D, pour la validation visuelle. Lancer : node scripts/galerie-2d.mjs <planche> [sortie.png] [--sans-contours]
// Planches : coiffures, traits, accessoires, ages, tenues, vetements, metiers, moments, humeurs
import { writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { avatarSVG, miniAvatarSVG, setContoursBD } from '../src/render/avatar.js';
import * as L from '../src/data/look.js';

const [planche = 'coiffures', sortie = `galerie-${planche}.png`] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
setContoursBD(!process.argv.includes('--sans-contours'));
const P = ['#f4d6c2', '#d9a782', '#8c5836', '#eabf9f', '#6c4228', '#c78e64'], C = ['#2b1b11', '#0e0907', '#8c5c33', '#c49a62', '#a8461f', '#5b3a22'];
const base = (g, i = 0) => ({ ...L.baseLook(g), peau: P[i % 6], cheveuxC: C[i % 6], yeux: L.EYES[i % 6][0] });
let cases = [], cw = 170, ch = 210, col = 10, vb = '-62 -92 124 150';
const tete = (nom, look, genre, age = 26) => cases.push([nom, (u) => miniAvatarSVG({ look, genre, age }, u)]);
const corps = (nom, look, genre, age = 26, outfit, etat, moment) => cases.push([nom, (u) => avatarSVG({ look, genre, age, outfit, etat, moment }, u)]);
const pied = () => { cw = 170; ch = 400; vb = '-72 -368 144 390'; };
if (planche === 'coiffures') L.HAIRSTYLES.forEach(([k, t, f], i) => tete(t, { ...base(i % 2 || ['long', 'attache'].includes(f) || k === 'foulard' ? 'f' : 'h', f === 'boucle' ? 2 + (i % 2) * 2 : i), coiffure: k, cheveuxC: f === 'boucle' ? '#1a100c' : C[i % 6] }, ['long', 'attache', 'milong'].includes(f) || k === 'foulard' ? 'f' : i % 2 && f !== 'court' && f !== 'autre' ? 'f' : 'h', k === 'degarni' ? 50 : 26));
if (planche === 'traits') {
  for (const [cat, k] of [[L.VISAGES, 'visage'], [L.FORMES_YEUX, 'oeil'], [L.FORMES_NEZ, 'nezF'], [L.SOURCILS, 'sourcils'], [L.FORMES_BOUCHE, 'bouche'], [L.MAQUILLAGES, 'maquillage']]) for (const g of ['f', 'h']) if (k !== 'maquillage' || g === 'f') cat.forEach(([v, t]) => tete(t, { ...base(g, 3), coiffure: g === 'f' ? 'chignon' : 'fade', [k]: v }, g));
  L.BEARDS.forEach(([v, t], i) => tete(t, { ...base('h', i), coiffure: 'texture', barbe: v }, 'h', 32));
  L.DETAILS_PEAU.forEach(([v, t]) => tete(t, { ...base('f', 1), coiffure: 'queue', details: [v] }, 'f'));
}
if (planche === 'accessoires') { L.ACCS.forEach(([v, t], i) => tete(t, { ...base(i % 2 ? 'f' : 'h', i), coiffure: i % 2 ? 'queue' : 'court', acc: [v] }, i % 2 ? 'f' : 'h')); }
if (planche === 'ages') { pied(); col = 12; for (const g of ['f', 'h']) [0, 1, 2, 4, 7, 10, 13, 16, 25, 50, 66, 84].forEach((a) => corps(`${a} ans`, { ...base(g, g === 'f' ? 3 : 2), coiffure: g === 'f' ? 'long' : 'court', barbe: 'courte', tatouages: ['cou', 'visage'], maquillage: 'glam' }, g, a, a < 3 ? 'bebe' : 'casual')); }
if (planche === 'tenues') { pied(); col = 12; for (const s of ['casual', 'street', 'chic', 'sport']) for (const g of ['f', 'h']) [0, 1, 2].forEach((i) => corps(`${s} ${i + 1}`, { ...base(g, i + (g === 'f' ? 3 : 1)), coiffure: ['carre', 'bouclesl', 'queue', 'texture', 'miniafro', 'raie'][i + (g === 'h' ? 3 : 0)], tenue: L.tenueStyle(s, g, i) }, g, 27, s)); }
if (planche === 'vetements') { pied(); col = 13; for (const g of ['f', 'h']) { L.HAUTS.forEach(([v, t], i) => corps(t, { ...base(g, i), coiffure: g === 'f' ? 'chignon' : 'fade', tatouages: i < 3 ? ['bras_g', 'avantbras', 'mains', 'cou'] : [], tenue: { ...L.tenueStyle('casual', g), haut: v, hautC: L.COULEURS_TISSU[(i * 3 + 4) % 19], veste: 'aucune' } }, g)); L.VESTES.slice(1).forEach(([v, t], i) => corps(t, { ...base(g, i), coiffure: g === 'f' ? 'lisse' : 'raie', tenue: { ...L.tenueStyle('casual', g), haut: 'tshirt', hautC: '#f2ece0', veste: v, vesteC: ['#7d8f5a', '#1b1a20', '#7fa3bd', '#232a44', '#b98a5a', '#7a2436', '#b8503f'][i] } }, g)); L.PIEDS.forEach(([v, t], i) => corps(t, { ...base(g, i), coiffure: g === 'f' ? 'macarons' : 'boucles', corpulence: L.BUILDS[i % 5][0], tenue: { ...L.tenueStyle('casual', g), haut: 'tshirt', hautC: '#3c5a56', veste: 'aucune', bas: L.BAS[(i + 2) % 10][0], basC: L.COULEURS_TISSU[(i * 5 + 2) % 19], pieds: v } }, g)); } }
if (planche === 'metiers') { pied(); col = 14; for (const g of ['f', 'h']) Object.keys(L.PIECES).forEach((k, i) => corps(k, { ...base(g, i), coiffure: g === 'f' ? 'queuebasse' : 'fade', barbe: i % 2 ? 'trois' : 'none' }, g, k === 'bebe' ? 2 : 33, k)); }
if (planche === 'moments') {
  pied(); col = 10;
  const M = [['chez soi', { temp: 5 }], ['−2 °C', { temp: -2, dehors: 1 }], ['8 °C', { temp: 8, dehors: 1 }], ['14 °C', { temp: 14, dehors: 1 }], ['26 °C', { temp: 26, dehors: 1 }], ['33 °C', { temp: 33, dehors: 1 }], ['mariage', { occasion: 'mariage' }], ['invité', { occasion: 'invite' }], ['deuil', { occasion: 'deuil' }], ['nuit', { occasion: 'nuit' }]];
  for (const [g, style, age] of [['f', 'casual', 28], ['h', 'street', 30], ['f', 'chic', 70], ['h', 'casual', 8]]) M.forEach(([t, m]) => corps(`${t} · ${age}`, { ...base(g, age % 6), style, coiffure: g === 'f' ? 'milong' : 'court' }, g, age, style, undefined, m));
}
if (planche === 'humeurs') { for (const g of ['f', 'h']) for (const [t, e] of [['heureux', { humeur: 1 }], ['content', { humeur: 0.5 }], ['neutre', {}], ['triste', { humeur: -0.6 }], ['cernes', { cernes: 1, pale: 1, humeur: -0.5 }], ['blessé', { blesse: 1 }]]) cases.push([t, (u) => miniAvatarSVG({ look: base(g, 1), genre: g, age: 26, etat: e }, u)]); }
const lig = Math.ceil(cases.length / col);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${col * cw}" height="${lig * ch}"><rect width="100%" height="100%" fill="#e9d3b6"/>${cases.map(([t, f], i) => { const x = (i % col) * cw, y = Math.floor(i / col) * ch; return `<rect x="${x + 3}" y="${y + 3}" width="${cw - 6}" height="${ch - 6}" rx="10" fill="${['#dcc3a4', '#cdd0bb', '#d9b7a0'][i % 3]}"/><svg x="${x + 5}" y="${y + 5}" width="${cw - 10}" height="${ch - 34}" viewBox="${vb}">${f('c' + i)}</svg><text x="${x + cw / 2}" y="${y + ch - 12}" text-anchor="middle" font-family="Segoe UI" font-size="14" fill="#2a1c2c">${t}</text>`; }).join('')}</svg>`;
writeFileSync(sortie, new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng());
console.log(`${sortie} : ${cases.length} personnages, ${Math.round(svg.length / cases.length / 1024)} ko chacun`);
