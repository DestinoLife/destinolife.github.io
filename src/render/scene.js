// Décors 2D en SVG (viewBox 1000×560). Le ciel, la lumière et la météo changent selon l'heure et le temps qu'il fait.
// Les dessins sont dans decors/ : kit.js (atelier), ville.js, lieux.js (événements et pays), interieurs.js.
import { E, defs, g, l, nuit } from './decors/kit.js';
import { VILLE } from './decors/ville.js';
import { LIEUX, PAYS } from './decors/lieux.js';
import { INTERIEURS } from './decors/interieurs.js';
import { carSVG } from './decors/kit.js';

export { carSVG };
export const SCENES = { ...VILLE, ...LIEUX, ...PAYS, ...INTERIEURS };
export const DEDANS = new Set(Object.keys(INTERIEURS));
/** Sol sous les pieds du personnage et taille d'un adulte dans le décor (1 = dessin d'origine, trop grand). */
export const PIEDS = 528;

// Circulation au fond de la rue : seulement là où il y a une chaussée
const ROUTE = { rue: ['#d9814a', '#8fa5a8'], appart: ['#3f5f78', '#e6dcc6'], commissariat: ['#7a2f35', '#b7b1a6'], hopital: ['#4d7d52', '#e0b64c'], gare: ['#3c5a56', '#b8503f'], pays_portugal: ['#8fa5a8', null] };
const CIEL_OUVERT = new Set(['rue', 'appart', 'maison', 'villa', 'plage', 'parc', 'mairie', 'ecole', 'palais', 'cite', 'ville_neuve', 'stade', ...Object.keys(PAYS)]);
function ambiance(cle) {
  let s = '';
  if (CIEL_OUVERT.has(cle) && !nuit() && E.meteo !== 'pluie') s += `<g class="fly">${l('M0 0q8 -8 16 0q8 -8 16 0M44 18q6 -6 12 0q6 -6 12 0M-30 24q6 -6 12 0q6 -6 12 0', '#3a3a44', 2.2, ' transform="translate(0 118)"')}</g>`;
  const r = ROUTE[cle];
  if (r) s += `<g class="pass">${g(0, 474, 0.92, carSVG(0, 0, r[0], 1, 'compacte'))}</g>${r[1] ? `<g class="pass p2"><g transform="scale(-1 1)">${g(0, 492, 0.98, carSVG(0, 0, r[1], 1, 'citadine'))}</g></g>` : ''}`;
  if (['plage', 'pays_antilles'].includes(cle)) s += `<g class="wave">${l('M60 420q30 -10 60 0t60 0M420 400q30 -10 60 0t60 0M700 430q30 -10 60 0t60 0', '#fff8e6', 2.6, ' opacity=".55"')}</g>`;
  if (cle === 'villa') s += `<g class="wave">${l('M60 512q22 -8 44 0t44 0M200 534q22 -8 44 0t44 0', '#f2fbf6', 2.4, ' opacity=".6"')}</g>`;
  return s;
}

export function sceneSVG(cle, env) {
  E.tod = env.tod;
  E.meteo = env.meteo;
  return defs() + (SCENES[cle] || SCENES.rue)() + ambiance(cle);
}
