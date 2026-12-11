// Galerie V2.1.3 : chaque coiffure (HAIRSTYLES) et chaque barbe (BEARDS) portée par un personnage MPFB dans le
// vrai quartier 3D, photographiée de trois quarts face et dos à la golden hour. Vérifie aussi que chaque
// accessoire est bien rattaché au squelette (aucun repli, aucune erreur).
//
//   node scripts/galerie-coiffures.mjs [--url=http://localhost:5173/] [--heure=18.75] [--nom=v2.1.3-coiffures]
// Serveur de développement lancé. Captures dans docs/v2/captures/AAAA-MM-JJ-<nom>/.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const URL0 = arg('url', 'http://localhost:5173/');
const HEURE = +arg('heure', '18.75');
const SORTIE = `docs/v2/captures/${new Date().toISOString().slice(0, 10)}-${arg('nom', 'v2.1.3-coiffures')}`;
mkdirSync(SORTIE, { recursive: true });

const PEAUX = ['#f4d6c2', '#d9a782', '#ab734a', '#6c4228'];
const CHEVEUX = ['#2b1b11', '#8c5c33', '#0e0907', '#c49a62', '#a8461f'];
const COIF = ['court', 'fade', 'boucles', 'afro', 'long', 'queue', 'tresses', 'chignon', 'rase', 'chauve'];
const essais = [
  ...COIF.map((c, i) => ({ genre: 'f', coiffure: c, barbe: 'none', i })),
  { genre: 'f', coiffure: 'foulard', barbe: 'none', i: 10 },
  ...COIF.map((c, i) => ({ genre: 'h', coiffure: c, barbe: 'none', i: i + 1 })),
  ...['trois', 'barbe', 'moustache', 'bouc'].map((b, i) => ({ genre: 'h', coiffure: ['court', 'fade', 'rase', 'boucles'][i], barbe: b, i: i + 2 })),
];

const nav = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await nav.newContext({ viewport: { width: 900, height: 900 } })).newPage();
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

const MOUVEMENT = new Set(['f-long', 'f-foulard', 'f-tresses', 'h-chignon', 'h-fade-barbe', 'h-boucles-bouc']);
const bilan = [];
for (const e of essais) {
  const nom = `${e.genre}-${e.coiffure}${e.barbe !== 'none' ? '-' + e.barbe : ''}`;
  const r = await page.evaluate(async ({ e, peau, chev }) => {
    const d = window.destino3d;
    const j = d.joueur.pos;
    const look = { peau, coiffure: e.coiffure, cheveuxC: chev, foulardC: '#7a2f45', yeux: '#3b2414', barbe: e.barbe, corpulence: 'normal', style: 'casual', acc: [] };
    const p = await d.fab.creer(null, { id: 'galerie', genre: e.genre, age: 30, look }, d.amb.ombres);
    p.placer(j.x, j.z, 0);
    const obs = d.scene.onBeforeRenderObservable.add(() => p.update(d.scene.getEngine().getDeltaTime() / 1000, performance.now() / 1000));
    window.__galerie = { p, obs };
    d.cam.target.set(j.x, p.hauteurYeux() + 0.02, j.z);
    d.cam.lowerRadiusLimit = 0.4; d.cam.radius = 1.25; d.cam.beta = 1.42; d.cam.alpha = Math.PI / 2 - 0.55;
    return { source: p.source, accessoires: (p.accessoires || []).length, maillages: p.meshes?.length };
  }, { e, peau: PEAUX[e.i % PEAUX.length], chev: CHEVEUX[e.i % CHEVEUX.length] });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `${SORTIE}/${nom}-face.jpg`, type: 'jpeg', quality: 86 });
  await page.evaluate(() => { const d = window.destino3d; d.cam.alpha = -Math.PI / 2 + 0.6; d.cam.beta = 1.3; });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${SORTIE}/${nom}-dos.jpg`, type: 'jpeg', quality: 86 });
  if (MOUVEMENT.has(nom)) {
    // Rien ne flotte ni ne traverse : marche (de profil), assis en parlant, tête tournée (de face)
    await page.evaluate(() => { const d = window.destino3d, p = window.__galerie.p; p.vitesse = 1.5; d.cam.radius = 2.4; d.cam.beta = 1.35; d.cam.alpha = 0.15; d.cam.target.y -= 0.5; });
    await page.waitForTimeout(1300);
    await page.screenshot({ path: `${SORTIE}/${nom}-marche.jpg`, type: 'jpeg', quality: 86 });
    await page.evaluate(() => {
      const d = window.destino3d, p = window.__galerie.p;
      p.vitesse = 0; p.assisCible = 1; p.parle = true; p.emotion('joie'); p.regard = { x: p.pos.x + 2, y: p.hauteurYeux(), z: p.pos.z + 1 };
      d.cam.radius = 2.0; d.cam.beta = 1.3; d.cam.alpha = Math.PI / 2 - 0.4; d.cam.target.y -= 0.25;
    });
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `${SORTIE}/${nom}-assis.jpg`, type: 'jpeg', quality: 86 });
  }
  await page.evaluate(() => { const d = window.destino3d, g = window.__galerie; d.scene.onBeforeRenderObservable.remove(g.obs); g.p.dispose(); });
  const attendu = (e.coiffure !== 'chauve' ? 1 : 0) + (e.barbe !== 'none' ? 1 : 0);
  bilan.push({ nom, ...r, ok: r.source === 'gltf' && r.accessoires === attendu });
  console.log(`${r.source === 'gltf' && r.accessoires === attendu ? '✔' : '✘'} ${nom} : ${r.source}, ${r.accessoires}/${attendu} accessoire(s)`);
}
const echecs = await page.evaluate(() => window.destino3d.fab.bilan.echecs);
console.log(`${bilan.filter((b) => b.ok).length}/${bilan.length} personnages complets ; échecs de chargement : ${echecs.length} ; erreurs : ${erreurs.length}`);
for (const x of [...echecs.map((x) => `${x.url} : ${x.raison}`), ...erreurs].slice(0, 10)) console.log('  ', x);
console.log('Captures :', SORTIE);
await nav.close();
process.exit(bilan.every((b) => b.ok) && !erreurs.length ? 0 : 1);
