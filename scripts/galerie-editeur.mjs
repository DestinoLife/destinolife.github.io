// Vérification V2.1.5 : aperçu 3D de l'éditeur de personnage. Sur PC puis sur téléphone : ouverture de l'aperçu,
// cadrages en pied et visage, curseurs du visage aux extrêmes, préréglage, rotation, page sans débordement ;
// puis la personnalisation doit survivre au lancement de la partie, à la sauvegarde et au rechargement.
//
//   node scripts/galerie-editeur.mjs [--url=http://localhost:5173/] [--nom=v2.1.5-editeur]
// Serveur de développement lancé. Captures dans docs/v2/captures/AAAA-MM-JJ-<nom>/.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const URL0 = arg('url', 'http://localhost:5173/');
const SORTIE = `docs/v2/captures/${new Date().toISOString().slice(0, 10)}-${arg('nom', 'v2.1.5-editeur')}`;
mkdirSync(SORTIE, { recursive: true });

const nav = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const erreurs = [], verifs = [];
const ok = (nom, v, info = '') => { verifs.push(v); console.log(`${v ? '✔' : '✘'} ${nom}${info ? ' : ' + info : ''}`); };

async function session(nom, contexte, genre) {
  const ctx = await nav.newContext(contexte);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => erreurs.push(`${nom} : ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(`${nom} : ${m.text()}`); });
  await page.goto(`${URL0}?dev`);
  await page.click('[data-a="new"]');
  await page.click(`[data-a="cgenre"][data-v="${genre}"]`);
  await page.click('[data-a="ap3d"]');
  await page.waitForFunction(() => window.__apercu?.perso && !document.querySelector('.ap3d-msg'), null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  const cap = async (n) => {
    const pv = await page.$('.creator .preview');
    await pv.screenshot({ path: `${SORTIE}/${nom}-${n}.jpg`, type: 'jpeg', quality: 86 });
  };
  const formes = (v) => page.evaluate((v) => {
    for (const k of ['nez', 'machoire', 'levres', 'joues']) {
      const i = document.querySelector(`[data-forme="${k}"]`);
      i.value = String(v);
      i.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, v);
  ok(`${nom} aperçu ouvert`, await page.evaluate(() => window.__apercu.perso.source === 'gltf'), 'personnage glTF');
  const larg = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok(`${nom} page sans débordement`, larg[0] <= larg[1], `${larg[0]} / ${larg[1]} px`);
  await cap('pied');
  await page.click('[data-a="ap3dcadre"][data-v="visage"]');
  await page.waitForTimeout(1500);
  await cap('visage');
  await formes(-1);
  await page.waitForTimeout(500);
  await cap('formes-moins');
  await formes(1);
  await page.waitForTimeout(500);
  await cap('formes-plus');
  const infl = await page.evaluate(() => window.__apercu.perso.visage.canaux.forme_machoire?.map((t) => t.influence));
  ok(`${nom} curseurs appliqués`, !!infl?.length && infl.every((x) => x === 1), `mâchoire : ${infl?.length || 0} clé(s) à ${infl?.[0]}`);
  await page.click('[data-a="ap3dcadre"][data-v="pied"]');
  await page.click('[data-k="preset"][data-v="chic"]');
  await page.waitForFunction(() => window.__apercu.perso?.def?.look?.style === 'chic', null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  const b = await page.$('.ap3d-canvas');
  const r = await b.boundingBox();
  await page.mouse.move(r.x + r.width * 0.3, r.y + r.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width * 0.75, r.y + r.height * 0.5, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(600);
  const yaw = await page.evaluate(() => window.__apercu.perso.yaw);
  ok(`${nom} rotation au glisser`, Math.abs(yaw) > 0.5, `${yaw.toFixed(2)} rad`);
  await cap('chic-rotation');
  return { ctx, page };
}

// PC : la personnalisation va jusqu'à la sauvegarde et revient au rechargement
const pc = await session('pc', { viewport: { width: 1280, height: 800 } }, 'h');
const forme = await pc.page.evaluate(() => {
  const t = document.querySelector('[data-forme="taille"]');
  t.value = '0.6';
  t.dispatchEvent(new Event('input', { bubbles: true }));
  t.dispatchEvent(new Event('change', { bubbles: true }));
  return null;
});
void forme;
await pc.page.click('[data-a="ctab"][data-v="perso"]');
await pc.page.click('[data-k="talent"]');
await pc.page.click('[data-a="start"]');
await pc.page.waitForTimeout(1500);
const libere = await pc.page.evaluate(() => !document.querySelector('.ap3d-canvas') && window.__apercu.scene.isDisposed);
ok('pc aperçu libéré au lancement', libere);
await pc.page.reload();
const relu = await pc.page.evaluate(() => {
  const s = localStorage.getItem('destino.save.v1') || '';
  return (s.match(/"forme":\{[^}]*\}/) || [''])[0];
});
ok('pc personnalisation sauvegardée', /"taille":0\.6/.test(relu) && /"machoire":1/.test(relu), relu);
await pc.ctx.close();

const tel = await session('mobile', { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, 'f');
await tel.ctx.close();

console.log(`${verifs.filter(Boolean).length}/${verifs.length} vérifications ; erreurs : ${erreurs.length}`);
for (const e of erreurs.slice(0, 10)) console.log('  ', e);
console.log('Captures :', SORTIE);
await nav.close();
process.exit(verifs.every(Boolean) && !erreurs.length ? 0 : 1);
