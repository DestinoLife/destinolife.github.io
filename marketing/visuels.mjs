// Visuels marketing de Destino : logo décliné et couvertures TikTok (1080 × 1920) à partir de vraies captures.
// node marketing/visuels.mjs   (après node marketing/captures-jeu.mjs)  → marketing/sortie/
import { readFileSync } from 'node:fs';
import { carrefour, V, C, F } from './logo/marques.js';
import { rendre, fermer, POLICES } from './rendu.mjs';

const img = (nom) => `data:image/png;base64,${readFileSync(`marketing/captures/${nom}.png`).toString('base64')}`;
const MOT = 'font-family:Archivo;font-stretch:118%;font-weight:850;letter-spacing:-0.035em';
const page = (corps, css = '') => `<!doctype html><html><head><meta charset="utf-8">${POLICES}<style>
  *{box-sizing:border-box}body{margin:0;background:${F};color:${C};font-family:'Instrument Sans';overflow:hidden}
  svg{display:block;width:100%;height:auto} em{font-style:normal;color:${V}} ${css}</style></head><body>${corps}</body></html>`;
const lockup = (taille, coul = C) => `<div style="display:flex;align-items:center;gap:${taille * 0.3}px"><div style="width:${taille * 1.15}px">${carrefour()}</div><span style="${MOT};font-size:${taille}px;color:${coul};line-height:1">Destino</span></div>`;

// ---------- Logo décliné ----------
const logos = [
  ['logo-marque-1024', 1024, 1024, page(`<div style="width:1024px;height:1024px;display:grid;place-items:center;background:transparent"><div style="width:1024px">${carrefour()}</div></div>`, 'body{background:transparent}')],
  ['avatar-tiktok-1080', 1080, 1080, page(`<div style="width:1080px;height:1080px;display:grid;place-items:center"><div style="width:600px">${carrefour()}</div></div>`)],
  ['logo-horizontal-sombre', 1600, 500, page(`<div style="width:1600px;height:500px;display:grid;place-items:center">${lockup(170)}</div>`)],
  ['logo-horizontal-clair', 1600, 500, page(`<div style="width:1600px;height:500px;display:grid;place-items:center;background:${C}">${lockup(170, F)}</div>`)],
  ['banniere-youtube-2560', 2560, 1440, page(`<div style="width:2560px;height:1440px;display:grid;place-items:center;text-align:center">
     <div style="display:flex;flex-direction:column;align-items:center;gap:40px">${lockup(190)}
     <p style="margin:0;font-size:52px;font-weight:600;color:${C};opacity:.85">Une vie entière. Chaque choix compte. <em>Gratuit, dans ton navigateur.</em></p></div></div>`)],
];

// ---------- Couvertures TikTok ----------
// Zones sûres : rien d'important au-dessus de 220 px, en dessous de 1560 px, ni à droite de 940 px.
// La grille du profil recadre en 3:4 au centre (y 240 → 1680).
const couverture = ({ cap, y = -685, haut, bas, note }) => page(`
  <div style="position:absolute;left:70px;top:200px;width:880px">
    <div style="${MOT};font-size:84px;line-height:1.02">${haut}</div>
    ${bas ? `<div style="font-family:Archivo;font-stretch:112%;font-weight:700;letter-spacing:-0.02em;font-size:54px;line-height:1.1;margin-top:20px;opacity:.9">${bas}</div>` : ''}
  </div>
  <div style="position:absolute;left:70px;top:660px;width:800px;height:780px;border-radius:44px;overflow:hidden;border:5px solid #2a3a3d;
    background:url(${img(cap)}) 0 ${y}px / 800px auto no-repeat"></div>
  <div style="position:absolute;left:70px;top:1474px;display:flex;align-items:center;gap:26px">${lockup(54)}
    <span style="font-size:30px;font-weight:600;opacity:.8">${note || 'Capture réelle du jeu'}</span></div>`);

const TIKTOK = [
  { nom: 'tiktok-elle-achete-les-voix', cap: 'kadiatou-voix', haut: 'Elle a <em>acheté</em> sa première élection à 25 ans.', bas: 'À 76 ans, elle était encore maire.' },
  { nom: 'tiktok-142k-a-moins-975k', cap: 'lily-proces', y: 0, haut: '16 ans : <em>142 609 €</em>.', bas: '24 ans : −975 494 € et devant le juge.' },
  { nom: 'tiktok-le-caid', cap: 'luis-caid', haut: 'Le caïd te propose sa <em>protection</em>.', bas: 'Tu acceptes ?' },
  { nom: 'tiktok-qui-te-defend', cap: 'kadiatou-proces', y: -250, haut: '20 ans. <em>Tribunal.</em>', bas: 'Avocat commis d’office… ou fuir avant l’audience ?' },
  { nom: 'tiktok-finale-ligue-2', cap: 'lily-finale', haut: '16 ans. Finale. <em>Dernières minutes.</em>', bas: 'Tu tires ou tu passes ?' },
];

for (const [nom, w, h, html] of logos) await rendre(html, `marketing/sortie/${nom}.png`, w, h);
for (const t of TIKTOK) await rendre(couverture(t), `marketing/sortie/${t.nom}.png`, 1080, 1920);
await fermer();
console.log('ok');
