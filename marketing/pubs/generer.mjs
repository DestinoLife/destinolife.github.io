// Pubs TikTok animées « Le gros choix » (HyperFrames, 1080 × 1920, 30 i/s).
// Personnages et décors dessinés par le moteur de rendu du jeu (src/render) : même DA, aucune capture d'écran.
// Textes des scènes, des choix et des issues : ceux du jeu. Suites de vie : vies simulées par scripts/histoires.mjs.
//   node marketing/pubs/generer.mjs                      → marketing/pubs/<nom>/ (index.html + compositions/)
//   cd marketing/pubs/<nom> && npx hyperframes render     → MP4
import { mkdirSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { jouerVie } = await import('../../scripts/histoires.mjs');
const { sceneSVG } = await import('../../src/render/scene.js');
const { avatarSVG } = await import('../../src/render/avatar.js');

const V = '#c8452a', C = '#f6ecda', F = '#101a1c';
const PIEDS = 528, ECH = 0.8; // comme dans le jeu (src/main.js)
const TETE = 252, VISAGE = 290; // haut de la tête et milieu du visage d'un adulte dans le monde (pieds à 528)
const CODETENU = { peau: '#6c4228', coiffure: 'rase', cheveuxC: '#0e0907', yeux: '#3b2414', barbe: 'trois', corpulence: 'costaud', style: 'casual', acc: [] };

const perso = (g, age, scene) => {
  const { s } = jouerVie(g, (st) => st.age === age && st.current?.id === scene);
  return { look: s.look, genre: s.id.genre, age: s.age, prenom: s.id.prenom, ville: s.id.ville };
};
const lily = perso(61, 16, 'finale_sport'), kadi = perso(70, 25, 'municipales'), luis = perso(103, 27, 'prison_caid');

const PUBS = [
  {
    nom: 'caid', decor: 'prison', env: { tod: 'jour', meteo: 'soleil' },
    heros: { ...luis, outfit: 'prison' }, x: 470,
    second: { look: CODETENU, genre: 'h', age: 38, outfit: 'prison', x: 650 },
    label: `Prison · ${luis.age} ans`, txt: 'Le caïd de ta coursive te propose sa protection…', txt2: 'En échange de « services ».',
    question: 'Tu fais quoi ?',
    choix: [{ t: 'Accepter' }, { t: 'Refuser' }, { t: 'Le défier devant tout le monde' }], pick: 2,
    issue: 'Tu prends sa place dans la hiérarchie.', secondSort: true,
    note: 'Une issue possible. L’autre : bagarre générale, mitard et un an de plus.',
    fin: 'Et toi, tu fais quoi ?',
  },
  {
    nom: 'voix', decor: 'mairie', env: { tod: 'jour', meteo: 'soleil' },
    heros: { ...kadi, outfit: 'chic' }, x: 500,
    label: `Élections municipales · ${kadi.age} ans`, txt: `Tu te présentes aux municipales à ${kadi.ville}.`, txt2: 'Un mois de campagne.',
    question: 'Ta stratégie ?',
    choix: [{ t: 'Porte-à-porte dans tous les quartiers' }, { t: 'Campagne sur les réseaux' }, { t: 'Acheter des voix', h: 'Risqué' }], pick: 2,
    issue: 'Élue. Personne ne pose de questions… pour l’instant.',
    chrono: [[33, 'Maire'], [64, 'Un an de prison pour fraude électorale'], [76, 'Maire. Encore.']],
    note: `Vie de ${kadi.prenom}, simulée par le jeu.`,
    fin: 'Et toi, jusqu’où tu irais ?',
  },
  {
    nom: 'finale', decor: 'stade', env: { tod: 'soir', meteo: 'soleil' },
    heros: { ...lily, outfit: 'foot' }, x: 500,
    label: `Sport · ${lily.age} ans`, txt: 'Finale de Ligue 2. Dernières minutes.', txt2: 'Le score est serré. Le ballon arrive vers toi.',
    question: 'Tu fais quoi ?',
    choix: [{ t: 'Prendre tes responsabilités' }, { t: 'Jouer collectif' }], pick: 0,
    issue: 'Tu marques ! Le stade explose.',
    chrono: [[19, 'Star d’un top club européen'], [24, 'Deux ans de prison pour fraude électorale'], [30, 'Plan de surendettement']],
    note: `Vie de ${lily.prenom}, simulée par le jeu.`,
    fin: 'Une vie entière. Chaque choix compte.',
  },
];

// ---------- Dessins du jeu ----------
const HUMEURS = { neutre: {}, inquiet: { humeur: -0.6 }, heureux: { humeur: 1 } };
const persoG = (p, id, x) => `<g transform="translate(${x} ${PIEDS}) scale(${ECH})"><g id="${id}">${Object.entries(HUMEURS)
  .map(([h, etat]) => `<g class="${id}-${h}" opacity="${h === 'neutre' ? 1 : 0}">${avatarSVG({ ...p, etat }, `${id}${h}`)}</g>`).join('')}</g></g>`;
async function couleurs(decor, env) {
  const png = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" width="1000" height="560">${sceneSVG(decor, env)}</svg>`).render().asPng();
  const px = async (y) => { const { data } = await sharp(png).extract({ left: 20, top: y, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true }); return `rgb(${data[0]},${data[1]},${data[2]})`; };
  return { haut: await px(2), bas: await px(556) };
}

// ---------- Scène « choix » ----------
function sceneChoix(P, coul) {
  const n = P.choix.length, T = { inquiet: 2.2, pull: 3.0, sheet: 3.2 };
  T.hover = T.sheet + 0.7; T.pick = T.hover + 0.5 * n + 0.15; T.drop = T.pick + 0.55; T.issue = T.drop + 0.2;
  T.chrono = T.issue + 2.6; T.fin = P.chrono ? T.chrono + 1.2 * P.chrono.length + 0.9 : T.issue + 3.0;
  const D = +T.fin.toFixed(2);
  const fx2 = P.second ? (P.x + P.second.x) / 2 : P.x;
  const choixHTML = P.choix.map((c, i) => `<div class="btn${c.h ? ' risque' : ''}" id="c${i}"><span>${c.t}</span>${c.h ? `<em>${c.h}</em>` : ''}<i class="doigt" id="d${i}"></i></div>`).join('');
  const chronoHTML = (P.chrono || []).map(([a, t], i) => `<div class="ch" id="ch${i}"><b>${a} ans</b><span>${t}</span></div>`).join('');
  const html = `<template>
<style>
  #root{position:absolute;inset:0;overflow:hidden;background:${coul.bas};font-family:Inter,sans-serif;color:${C}}
  #monde{position:absolute;inset:0;width:1080px;height:1920px}
  .carte{position:absolute;left:44px;right:44px;top:180px;padding:38px 48px 44px;border-radius:40px;background:${F};box-shadow:0 18px 40px #0000004d}
  .lab{display:block;font-size:30px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:${V};margin-bottom:18px}
  .grand{font-family:'Archivo Black',sans-serif;font-size:62px;line-height:1.07;letter-spacing:-.015em}
  .moyen{font-size:44px;font-weight:800;line-height:1.2;margin-top:18px}
  .masque{overflow:hidden;padding-bottom:4px} .masque>span{display:block}
  #sheet{position:absolute;left:44px;right:150px;top:800px;padding:36px 34px 40px;border-radius:40px;background:${F};box-shadow:0 18px 40px #0000004d}
  #sheet h2{font-family:'Archivo Black';font-size:56px;letter-spacing:-.015em;margin:0 0 10px 6px;font-weight:400}
  .btn{position:relative;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:24px 30px;margin-top:16px;border-radius:24px;border:3px solid #ffffff26;background:#ffffff0a;font-size:36px;font-weight:700;line-height:1.15}
  .btn em{font-style:normal;font-size:28px;font-weight:800;color:#f0a58f;white-space:nowrap}
  .doigt{position:absolute;right:-26px;bottom:-30px;width:78px;height:78px;border-radius:50%;background:${C};border:6px solid ${V};opacity:0}
  #note{font-size:30px;font-weight:600;line-height:1.3;opacity:.78;margin-top:26px}
  .ch{display:flex;align-items:baseline;gap:28px;margin-top:22px}
  .ch b{font-family:'Archivo Black';font-weight:400;font-size:60px;color:${V};min-width:230px;white-space:nowrap} .ch span{font-size:42px;font-weight:800;line-height:1.15}
</style>
<div id="root" data-composition-id="choix" data-width="1080" data-height="1920">
  <svg id="monde" data-layout-ignore viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">
    <g id="cam"><rect x="-800" y="-1200" width="2600" height="1202" fill="${coul.haut}"/>${sceneSVG(P.decor, P.env)}<rect x="-800" y="558" width="2600" height="1200" fill="${coul.bas}"/>${P.second ? persoG(P.second, 'p2', P.second.x) : ''}${persoG(P.heros, 'p1', P.x)}</g>
  </svg>
  <div class="carte" id="kHook" data-layout-allow-overlap>
    <span class="lab">${P.label}</span>
    <div class="masque grand"><span id="tx1">${P.txt}</span></div>
    <div class="masque moyen"><span id="tx2">${P.txt2}</span></div>
  </div>
  <div id="sheet" data-layout-allow-overlap><h2>${P.question}</h2>${choixHTML}</div>
  <div class="carte" id="kIssue" data-layout-allow-overlap>
    <span class="lab">Ton choix : ${P.choix[P.pick].t}</span>
    <div class="masque grand"><span id="is1">${P.issue}</span></div>
    ${P.chrono ? '' : `<div id="note">${P.note}</div>`}
  </div>
  ${P.chrono ? `<div class="carte" id="kChrono" data-layout-allow-overlap><span class="lab">La suite de sa vie</span>${chronoHTML}<div id="note">${P.note}</div></div>` : ''}
</div>
<script>
(() => {
  const tl = gsap.timeline({ paused: true });
  const R = document.querySelector('[data-composition-id="choix"]');
  const $ = (s) => R.querySelector(s);
  // Caméra : le point (fx, fy) du monde, zoomé k fois, est posé à l'écran en (540, sy)
  const cam = { fx: ${P.x}, fy: ${VISAGE}, k: 5.0, sy: 900 };
  const poser = () => $('#cam').setAttribute('transform', 'translate(' + (540 - cam.fx * cam.k).toFixed(2) + ' ' + (cam.sy - cam.fy * cam.k).toFixed(2) + ') scale(' + cam.k.toFixed(4) + ')');
  poser();
  tl.fromTo(cam, { k: 5.0 }, { k: 5.45, duration: ${T.pull}, ease: 'none', onUpdate: poser }, 0);
  tl.to(cam, { k: 3.4, fx: ${fx2}, fy: ${TETE}, sy: 540, duration: 0.75, ease: 'power3.inOut', onUpdate: poser }, ${T.pull});
  tl.to(cam, { k: 4.6, fx: ${P.x}, fy: ${VISAGE}, sy: 1010, duration: 0.6, ease: 'power3.out', onUpdate: poser }, ${T.issue});
  ${P.chrono ? `tl.to(cam, { k: 2.35, fy: ${TETE}, sy: 1040, duration: 0.9, ease: 'power2.inOut', onUpdate: poser }, ${T.chrono - 0.35});` : ''}
  // Respiration (pieds fixes)
  tl.fromTo('#p1', { scaleY: 1, transformOrigin: '50% 100%' }, { scaleY: 1.012, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: ${Math.ceil(D / 1.1)} }, 0);
  // Changement d'humeur : anticipation, écrasement, nouveau visage, rebond
  const humeur = (de, vers, t) => {
    tl.to('#p1', { scaleY: 0.97, duration: 0.12, ease: 'power2.in' }, t);
    tl.to('.p1-' + de, { opacity: 0, duration: 0.06 }, t + 0.12);
    tl.to('.p1-' + vers, { opacity: 1, duration: 0.06 }, t + 0.12);
    tl.to('#p1', { scaleY: 1, duration: 0.32, ease: 'back.out(3)' }, t + 0.14);
  };
  // 1. Accroche : la carte est là dès l'image 0, la 2e phrase tombe sur le premier temps
  tl.fromTo('#tx2', { yPercent: 105 }, { yPercent: 0, duration: 0.35, ease: 'power3.out' }, 0.8);
  humeur('neutre', 'inquiet', ${T.inquiet});
  ${P.second ? `tl.fromTo('#p2', { x: 320 }, { x: 0, duration: 0.7, ease: 'power2.out' }, ${T.pull + 0.1});` : ''}
  // 2. Le gros choix : la feuille du jeu monte, le doigt hésite puis choisit
  tl.fromTo('#sheet', { y: 1200 }, { y: 0, duration: 0.5, ease: 'power3.out' }, ${T.sheet});
  tl.fromTo('.btn', { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, ease: 'power2.out', stagger: 0.08 }, ${T.sheet + 0.25});
  ${P.choix.map((c, i) => {
    // Le doigt passe sur chaque choix ; s'il a dépassé le bon, il y revient juste avant d'appuyer
    const t = T.hover + 0.5 * i, reste = i === P.pick && i === n - 1, fin = (t + 0.42).toFixed(2);
    return `tl.fromTo('#d${i}', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.14, ease: 'back.out(2)' }, ${t.toFixed(2)});
  tl.to('#c${i}', { borderColor: '${V}', duration: 0.1 }, ${t.toFixed(2)});
  ${reste ? '' : `tl.to('#d${i}', { opacity: 0, duration: 0.1 }, ${fin}); tl.to('#c${i}', { borderColor: '#ffffff26', duration: 0.1 }, ${fin});`}`;
  }).join('\n  ')}
  ${P.pick === n - 1 ? '' : `tl.fromTo('#d${P.pick}', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.12, ease: 'back.out(2)', immediateRender: false }, ${(T.pick - 0.14).toFixed(2)});
  tl.to('#c${P.pick}', { borderColor: '${V}', duration: 0.1 }, ${(T.pick - 0.14).toFixed(2)});`}
  tl.fromTo('#d${P.pick}', { opacity: 1, scale: 1 }, { opacity: 1, scale: 0.78, duration: 0.1, ease: 'power2.in', immediateRender: false }, ${T.pick});
  tl.to('#d${P.pick}', { scale: 1, duration: 0.2, ease: 'back.out(3)' }, ${T.pick + 0.1});
  tl.to('#c${P.pick}', { scale: 0.96, duration: 0.1, ease: 'power2.in' }, ${T.pick});
  tl.to('#c${P.pick}', { scale: 1, backgroundColor: '${V}', borderColor: '${V}', duration: 0.25, ease: 'back.out(2.5)' }, ${T.pick + 0.1});
  tl.to('#sheet', { y: 1200, duration: 0.4, ease: 'power3.in' }, ${T.drop});
  tl.to('#kHook', { y: -720, duration: 0.4, ease: 'power3.in' }, ${T.drop});
  // 3. L'issue (texte du jeu)
  humeur('inquiet', 'heureux', ${T.issue});
  ${P.secondSort ? `tl.to('#p2', { x: 420, duration: 0.7, ease: 'power2.in' }, ${T.issue + 0.25});` : ''}
  tl.fromTo('#kIssue', { y: -720 }, { y: 0, duration: 0.45, ease: 'power3.out' }, ${T.issue});
  tl.fromTo('#is1', { yPercent: 105 }, { yPercent: 0, duration: 0.4, ease: 'power4.out' }, ${T.issue + 0.25});
  ${P.chrono ? '' : `tl.fromTo('#note', { opacity: 0 }, { opacity: 0.78, duration: 0.3 }, ${T.issue + 1.0});`}
  // 4. La suite de la vie, en accéléré
  ${P.chrono ? `tl.to('#kIssue', { y: -720, duration: 0.35, ease: 'power3.in' }, ${T.chrono - 0.35});
  tl.fromTo('#kChrono', { y: -900 }, { y: 0, duration: 0.45, ease: 'power3.out' }, ${T.chrono});
  ${P.chrono.map((c, i) => `tl.fromTo('#ch${i}', { opacity: 0, x: -50 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power3.out' }, ${(T.chrono + 0.35 + 1.2 * i).toFixed(2)});`).join('\n  ')}
  tl.fromTo('#note', { opacity: 0 }, { opacity: 0.78, duration: 0.3 }, ${(T.chrono + 0.35 + 1.2 * P.chrono.length - 0.4).toFixed(2)});` : ''}
  window.__timelines['choix'] = tl;
})();
</script>
</template>`;
  return { html, D };
}

// ---------- Scène « fin » : la question au joueur, le logo se dessine, la marque, l'adresse ----------
function sceneFin(P) {
  const html = `<template>
<style>
  #root{position:absolute;inset:0;background:${V};color:${C};font-family:Inter,sans-serif;overflow:hidden}
  #fq{position:absolute;left:72px;right:150px;top:250px;font-family:'Archivo Black';font-size:84px;line-height:1.05;letter-spacing:-.02em;overflow:hidden;padding-bottom:6px}
  #fq span{display:block}
  #marque{position:absolute;left:340px;top:640px;width:400px;height:400px}
  #mot{position:absolute;left:0;right:0;top:1090px;text-align:center;font-family:'Archivo Black';font-size:150px;letter-spacing:-.03em;line-height:1.05;overflow:hidden}
  #mot span{display:inline-block}
  #sous{position:absolute;left:72px;right:72px;top:1280px;text-align:center;font-size:40px;font-weight:700;line-height:1.35}
</style>
<div id="root" data-composition-id="fin" data-width="1080" data-height="1920">
  <div id="fq"><span id="fq0">${P.fin}</span></div>
  <svg id="marque" viewBox="0 0 48 48"><path id="galet" d="M24 2C37 1 47 10 46 24C47 38 37 47 24 46C10 47 1 38 2 24C1 10 11 1 24 2Z" fill="${C}"/>
    <path id="voie" d="M24 39V28C24 21 18 18 14 13M24 28C24 21 30 18 34 13" stroke="${V}" stroke-width="4.4" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"/></svg>
  <div id="mot"><span id="mot0">Destino</span></div>
  <div id="sous">Gratuit, dans ton navigateur, sans compte<br><b>destinolife.github.io</b></div>
</div>
<script>
(() => {
  const tl = gsap.timeline({ paused: true });
  tl.fromTo('#fq0', { yPercent: 105 }, { yPercent: 0, duration: 0.4, ease: 'power4.out' }, 0.05);
  tl.fromTo('#galet', { scale: 0, transformOrigin: '50% 100%' }, { scale: 1, duration: 0.5, ease: 'back.out(2.2)' }, 0.35);
  tl.fromTo('#voie', { strokeDashoffset: 1.1 }, { strokeDashoffset: 0, duration: 0.55, ease: 'power2.inOut' }, 0.7);
  tl.fromTo('#mot0', { yPercent: 105 }, { yPercent: 0, duration: 0.45, ease: 'power4.out' }, 1.0);
  tl.fromTo('#sous', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 1.45);
  window.__timelines['fin'] = tl;
})();
</script>
</template>`;
  return { html, D: 3.6 };
}

const seule = process.argv[2];
for (const P of PUBS.filter((p) => !seule || p.nom === seule)) {
  const dir = `marketing/pubs/${P.nom}`;
  mkdirSync(`${dir}/compositions`, { recursive: true });
  const a = sceneChoix(P, await couleurs(P.decor, P.env)), b = sceneFin(P);
  writeFileSync(`${dir}/compositions/choix.html`, a.html);
  writeFileSync(`${dir}/compositions/fin.html`, b.html);
  const total = +(a.D + b.D).toFixed(2);
  writeFileSync(`${dir}/index.html`, `<!doctype html>
<html lang="fr" data-resolution="portrait">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:${F}}</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="1080" data-height="1920">
  <div id="choix" data-composition-id="choix" data-composition-src="compositions/choix.html" data-start="0" data-duration="${a.D}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
  <div id="fin" data-composition-id="fin" data-composition-src="compositions/fin.html" data-start="${a.D}" data-duration="${b.D}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
</div>
<script>window.__timelines["main"] = gsap.timeline({ paused: true });</script>
</body></html>`);
  for (const f of ['package.json', 'hyperframes.json']) if (!existsSync(`${dir}/${f}`)) copyFileSync(`marketing/pubs/caid/${f}`, `${dir}/${f}`);
  console.log(`${P.nom} : ${total} s (choix ${a.D} s)`);
}
