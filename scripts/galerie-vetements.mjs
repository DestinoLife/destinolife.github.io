// Galerie V2.1.4 : chaque tenue du jeu (OUTFITS) portée par une femme et un homme MPFB dans le vrai quartier 3D,
// en pied à la golden hour, puis chaque coupe en marche et assise (traversées). Vérifie que le bon corps habillé
// est chargé et que les couleurs de la tenue sont appliquées (haut, bas, chaussures…).
//
//   node scripts/galerie-vetements.mjs [--url=http://localhost:5173/] [--heure=18.75] [--nom=v2.1.4-vetements]
// Serveur de développement lancé. Captures dans docs/v2/captures/AAAA-MM-JJ-<nom>/.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { OUTFITS } from '../src/data/look.js';
import { coupe3d } from '../src/3d/characters/catalogue.js';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const URL0 = arg('url', 'http://localhost:5173/');
const HEURE = +arg('heure', '18.75');
const SORTIE = `docs/v2/captures/${new Date().toISOString().slice(0, 10)}-${arg('nom', 'v2.1.4-vetements')}`;
mkdirSync(SORTIE, { recursive: true });

const PEAUX = ['#f4d6c2', '#d9a782', '#ab734a', '#6c4228'];
const CHEVEUX = ['#2b1b11', '#8c5c33', '#0e0907', '#c49a62', '#a8461f'];
const essais = [];
Object.keys(OUTFITS).forEach((o, i) => {
  essais.push({ genre: 'f', outfit: o, coiffure: ['long', 'queue', 'chignon', 'court', 'tresses'][i % 5], i });
  essais.push({ genre: 'h', outfit: o, coiffure: ['court', 'fade', 'rase', 'boucles'][i % 4], i: i + 1 });
});
// Mouvement : chaque coupe, une fois (genre alterné)
const vus = new Set();
for (const e of essais) {
  const c = coupe3d(OUTFITS[e.outfit]);
  if (!vus.has(c + e.genre) && !vus.has(c)) { e.mouvement = true; vus.add(c); vus.add(c + e.genre); }
}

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

const bilan = [];
for (const e of essais) {
  const nom = `${e.genre}-${e.outfit}`;
  const r = await page.evaluate(async ({ e, peau, chev }) => {
    const d = window.destino3d;
    const j = d.joueur.pos;
    const look = { peau, coiffure: e.coiffure, cheveuxC: chev, foulardC: '#7a2f45', yeux: '#3b2414', barbe: 'none', corpulence: 'normal', style: 'casual', acc: [] };
    const p = await d.fab.creer(null, { id: 'galerie', genre: e.genre, age: 30, look, outfit: e.outfit }, d.amb.ombres);
    p.placer(j.x, j.z, 0);
    const obs = d.scene.onBeforeRenderObservable.add(() => p.update(d.scene.getEngine().getDeltaTime() / 1000, performance.now() / 1000));
    window.__galerie = { p, obs };
    d.cam.target.set(j.x, 0.95, j.z);
    d.cam.lowerRadiusLimit = 0.4; d.cam.radius = 3.1; d.cam.beta = 1.47; d.cam.alpha = Math.PI / 2 - 0.45;
    // matériaux de la tenue teintés (nom sans préfixe) et leur couleur
    const mats = {};
    for (const m of p.meshes || []) for (const x of m.material?.subMaterials || [m.material]) {
      const n = x?.name.slice(x.name.lastIndexOf('|') + 1);
      if (/^(haut|bas|chemise|cravate|chaussures)/.test(n || '')) mats[n] = x.albedoColor?.toGammaSpace().toHexString();
      // modèle optimisé (V2.1.7) : « corps~peau~haut… », teintes par couche dans le plugin du matériau
      const pl = x?.pluginManager?.getPlugin('TeintesCouches');
      if (pl) n.split('~').slice(1).forEach((k, i) => {
        if (!/^(haut|bas|chemise|cravate|chaussures)/.test(k)) return;
        const t = pl.teintes, h = (v) => Math.round(255 * v ** (1 / 2.2)).toString(16).padStart(2, "0"); // comme Color3.toGammaSpace
        mats[k] = '#' + [0, 1, 2].map((c) => h(t[i * 4 + c])).join('').toUpperCase();
      });
    }
    mats._couches = (p.meshes || []).reduce((s, m) => s + (m.material?.subMaterials?.length || 1), 0);
    return { source: p.source, mats };
  }, { e, peau: PEAUX[e.i % PEAUX.length], chev: CHEVEUX[e.i % CHEVEUX.length] });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `${SORTIE}/${nom}.jpg`, type: 'jpeg', quality: 86 });
  if (e.mouvement) {
    await page.evaluate(() => { const d = window.destino3d, p = window.__galerie.p; p.vitesse = 1.5; d.cam.radius = 2.6; d.cam.beta = 1.42; d.cam.alpha = 0.15; });
    await page.waitForTimeout(1300);
    await page.screenshot({ path: `${SORTIE}/${nom}-marche.jpg`, type: 'jpeg', quality: 86 });
    await page.evaluate(() => {
      const d = window.destino3d, p = window.__galerie.p;
      p.vitesse = 0; p.assisCible = 1; p.parle = true; p.emotion('joie');
      d.cam.radius = 2.3; d.cam.beta = 1.25; d.cam.alpha = Math.PI / 2 - 0.5; d.cam.target.y -= 0.3;
    });
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `${SORTIE}/${nom}-assis.jpg`, type: 'jpeg', quality: 86 });
  }
  await page.evaluate(() => { const d = window.destino3d, g = window.__galerie; d.scene.onBeforeRenderObservable.remove(g.obs); g.p.dispose(); });
  const O = OUTFITS[e.outfit];
  const proche = (a, b) => !!a && [1, 3, 5].every((k) => Math.abs(parseInt(a.substr(k, 2), 16) - parseInt(b.substr(k, 2), 16)) <= 2);
  // une couche absente du modèle (bébé pieds nus) n'est pas comptée
  const okC = (k, c) => !(k in r.mats) ? k !== 'haut' : proche(r.mats[k], c);
  const ok = r.source === 'gltf' && okC('haut', O.top) && okC('bas', O.basC) && okC('chaussures', O.shoes);
  bilan.push({ nom, ok });
  console.log(`${ok ? '✔' : '✘'} ${nom} (${coupe3d(O)}) : ${r.source}, ${Object.entries(r.mats).map(([k, v]) => k + ' ' + v).join(', ')}`);
}
const echecs = await page.evaluate(() => window.destino3d.fab.bilan.echecs);
console.log(`${bilan.filter((b) => b.ok).length}/${bilan.length} personnages habillés et teints ; échecs de chargement : ${echecs.length} ; erreurs : ${erreurs.length}`);
for (const x of [...echecs.map((x) => `${x.url} : ${x.raison}`), ...erreurs].slice(0, 10)) console.log('  ', x);
console.log('Captures :', SORTIE);
await nav.close();
process.exit(bilan.every((b) => b.ok) && !erreurs.length ? 0 : 1);
