// Planche de comparaison des trois pistes de logo : node marketing/logo/planche.mjs
import { MARQUES, V, C, F } from './marques.js';
import { rendre, fermer, POLICES } from '../rendu.mjs';

const mot = (coul) => `<span style="font-family:Archivo;font-stretch:118%;font-weight:850;letter-spacing:-0.035em;color:${coul}">Destino</span>`;
const piste = (nom, titre, desc) => {
  const m = MARQUES[nom];
  return `<section>
    <h2>${titre}</h2><p>${desc}</p>
    <div class="ligne">
      <div class="case sombre"><div style="width:150px">${m(V, C, nom + 1)}</div></div>
      <div class="case creme"><div style="width:150px">${m(V, C, nom + 2)}</div></div>
      <div class="case sombre petits">${[64, 32, 20].map((t) => `<div style="width:${t}px">${m(V, C, nom + t)}</div>`).join('')}</div>
    </div>
    <div class="lock sombre"><div style="width:58px">${m(V, C, nom + 'l')}</div><span style="font-size:50px">${mot(C)}</span></div>
    <div class="avatar"><div style="width:96px">${m(V, C, nom + 'a')}</div></div>
  </section>`;
};
const html = `<!doctype html><html><head><meta charset="utf-8">${POLICES}<style>
  body{margin:0;background:#e9dfcc;font-family:'Instrument Sans';color:${F};padding:40px 44px;display:flex;gap:34px}
  section{flex:1;display:flex;flex-direction:column;gap:16px}
  h2{font-family:Archivo;font-stretch:115%;font-weight:800;font-size:26px;margin:0} p{margin:0;font-size:15px;line-height:1.35;min-height:60px}
  .ligne{display:flex;gap:10px}.case{flex:1;height:200px;border-radius:14px;display:grid;place-items:center}
  .sombre{background:${F}}.creme{background:${C}}.petits{display:flex;flex-direction:column;gap:12px;justify-content:center;align-items:center}
  .lock{display:flex;align-items:center;gap:16px;padding:26px 28px;border-radius:14px}
  .avatar{width:170px;height:170px;border-radius:50%;background:${F};display:grid;place-items:center;align-self:center}
  svg{display:block;width:100%;height:auto}
</style></head><body>
${piste('carrefour', 'A · Le carrefour', 'Le logo actuel : un chemin qui se sépare. Simple, déjà connu des joueurs.')}
${piste('route', 'B · La route', 'Le carrefour vu de face : une route qui part vers l’horizon et se divise. Plus de profondeur, plus « vie devant soi ».')}
${piste('de', 'C · Le dé', 'Quatre points en Y sur la face d’un dé : le hasard et le choix. Très « jeu », se lit même en tout petit.')}
</body></html>`;
await rendre(html, 'marketing/logo/planche-logos.png', 1500, 900);
await fermer();
console.log('ok');
