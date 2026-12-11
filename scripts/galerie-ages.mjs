// Galerie V2.1.6 : une même personne (femme puis homme) à chaque âge de la vie, côte à côte dans le vrai quartier
// 3D, puis le visage à quelques âges clés. Vérifie que chaque âge charge le corps de sa classe (bébé, enfant, ado,
// adulte), que la coiffure suit, que la vieillesse et les cheveux gris montent avec l'âge et que la taille est
// cohérente (croissance puis léger tassement).
//
//   node scripts/galerie-ages.mjs [--url=http://localhost:5173/] [--heure=17.5] [--nom=v2.1.6-ages]
// Serveur de développement lancé. Captures dans docs/v2/captures/AAAA-MM-JJ-<nom>/.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const URL0 = arg('url', 'http://localhost:5173/');
const HEURE = +arg('heure', '17.5');
const SORTIE = `docs/v2/captures/${new Date().toISOString().slice(0, 10)}-${arg('nom', 'v2.1.6-ages')}`;
mkdirSync(SORTIE, { recursive: true });

const AGES = [1, 4, 8, 12, 15, 20, 35, 50, 62, 72, 85];
const CLASSE = (a) => (a <= 2 ? 'bebe' : a <= 10 ? 'enfant' : a <= 15 ? 'ado' : 'adulte');
const PERSONNES = {
  f: { peau: '#d9a782', coiffure: 'long', cheveuxC: '#5a3520', yeux: '#3b2414', barbe: 'none' },
  h: { peau: '#ab734a', coiffure: 'court', cheveuxC: '#1a120c', yeux: '#2a1a10', barbe: 'none' },
};
const VISAGES = [1, 4, 8, 12, 15, 35, 62, 72, 85];

const nav = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await nav.newContext({ viewport: { width: 1400, height: 760 } })).newPage();
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' || /Accessoire 3D ignoré/.test(m.text())) erreurs.push(m.text()); });
await page.goto(`${URL0}?dev&q3d=moyen&perso3d=mpfb`);
await page.getByRole('button', { name: /quartier en 3D/ }).click();
await page.waitForFunction(() => window.destino3d && !document.querySelector('.q-chargement'), null, { timeout: 240000 });
await page.evaluate((h) => {
  const d = window.destino3d;
  d.amb.A.pause = true; d.amb.A.heure = h; d.amb.A.meteo = 'clair';
  for (const p of d.persos) p.c.root.setEnabled(false);
  d.joueur.root.setEnabled(false);
  d.controle.changerMode('libre');
  d.cam.detachControl();
  document.querySelectorAll('.q-haut, .q-aide, .q-dev, .q-barre, .q-astuce').forEach((e) => { e.style.visibility = 'hidden'; });
}, HEURE);
await page.waitForTimeout(2500);

let ok = true;
for (const genre of ['f', 'h']) {
  const res = await page.evaluate(async ({ genre, ages, look }) => {
    const d = window.destino3d, j = d.joueur.pos;
    const out = [], persos = [];
    for (let i = 0; i < ages.length; i++) {
      const p = await d.fab.creer(null, { id: 'age' + ages[i], genre, age: ages[i], look: { ...look, corpulence: 'normal', style: 'casual', acc: [] }, outfit: 'casual' }, d.amb.ombres);
      p.placer(j.x + (i - (ages.length - 1) / 2) * 0.6, j.z, 0);
      persos.push(p);
      const v = p.visage?.canaux?.vieillesse?.[0]?.influence ?? null;
      out.push({ age: ages[i], source: p.source, url: p.url || '', acc: (p.accessoires || []).length, vieux: v, nv: p.visage?.canaux?.vieillesse?.length || 0, yeux: +p.hauteurYeux().toFixed(3) });
    }
    const obs = d.scene.onBeforeRenderObservable.add(() => { for (const p of persos) p.update(d.scene.getEngine().getDeltaTime() / 1000, performance.now() / 1000); });
    window.__ages = { persos, obs };
    d.cam.target.set(j.x, 0.75, j.z);
    d.cam.lowerRadiusLimit = 0.4; d.cam.radius = 4.6; d.cam.beta = 1.52; d.cam.alpha = Math.PI / 2; window.__fov = d.cam.fov; d.cam.fov = 1.3;
    return out;
  }, { genre, ages: AGES, look: PERSONNES[genre] });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${SORTIE}/${genre}-ages.jpg`, type: 'jpeg', quality: 88 });
  // Visages aux âges clés
  for (const a of VISAGES) {
    await page.evaluate(({ a }) => {
      const d = window.destino3d, p = window.__ages.persos.find((x) => x.def.age === a);
      const y = p.hauteurYeux();
      d.cam.target.set(p.pos.x, y - 0.06, p.pos.z);
      d.cam.fov = window.__fov; d.cam.radius = 0.55 + y * 0.35; d.cam.beta = 1.5; d.cam.alpha = Math.PI / 2 - 0.35;
    }, { a });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${SORTIE}/${genre}-visage-${a}.jpg`, type: 'jpeg', quality: 88, clip: { x: 450, y: 80, width: 500, height: 600 } });
  }
  await page.evaluate(() => { const d = window.destino3d, g = window.__ages; d.scene.onBeforeRenderObservable.remove(g.obs); for (const p of g.persos) p.dispose(); });
  // Contrôles : bonne classe de corps, coiffure présente, vieillesse croissante, taille cohérente
  for (let i = 0; i < res.length; i++) {
    const r = res[i], prec = res[i - 1];
    const classeOk = r.source === 'gltf' && r.url.includes('/' + CLASSE(r.age) + '_');
    const coifOk = r.acc >= 1;
    // pas de clé de vieillesse avant 16 ans (corps d'enfant), présente ensuite
    const v = r.vieux ?? 0, vp = prec?.vieux ?? 0;
    // adulte : la clé doit être sur le corps, les poils et les yeux (V2.1.7 : noms de cibles perdus à la fusion = yeux seuls)
    const vieuxOk = (r.age < 16 || (r.vieux !== null && r.nv >= 3)) && v >= vp && (r.age < 50 ? v === 0 : r.age < 85 || v > 0.95);
    const tailleOk = !prec || (r.age <= 20 ? r.yeux > prec.yeux : r.yeux <= prec.yeux + 0.001 && r.yeux > prec.yeux - 0.04);
    const bon = classeOk && coifOk && vieuxOk && tailleOk;
    ok &&= bon;
    console.log(`${bon ? '✔' : '✘'} ${genre} ${r.age} ans : ${r.url.split('/').pop() || r.source}, accessoires ${r.acc}, vieillesse ${(r.vieux ?? 0).toFixed(2)}, yeux à ${r.yeux} m${bon ? '' : ` [classe ${classeOk} coiffure ${coifOk} vieillesse ${vieuxOk} taille ${tailleOk}]`}`);
  }
}
const echecs = await page.evaluate(() => window.destino3d.fab.bilan.echecs);
console.log(`Échecs de chargement : ${echecs.length} ; erreurs : ${erreurs.length}`);
for (const x of [...echecs.map((x) => `${x.url} : ${x.raison}`), ...erreurs].slice(0, 10)) console.log('  ', x);
console.log('Captures :', SORTIE);
await nav.close();
process.exit(ok && !echecs.length && !erreurs.length ? 0 : 1);
