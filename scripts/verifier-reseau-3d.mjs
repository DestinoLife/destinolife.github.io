// Vérifie qu'en ouvrant le quartier 3D tout vient du site (aucun CDN : décodeurs meshopt et KTX2 hébergés)
// et que les personnages modélisés se chargent sans repli. Serveur de développement lancé.
//   node scripts/verifier-reseau-3d.mjs [--url=http://localhost:5173/] [--perso3d=…]
import { chromium } from 'playwright-core';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const URL0 = arg('url', 'http://localhost:5173/');
const nav = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await (await nav.newContext({ viewport: { width: 1280, height: 760 } })).newPage();
const origine = new URL(URL0).origin;
const externes = [], ktx2 = [], erreurs = [], glb = [];
page.on('request', (r) => {
  const u = r.url();
  // Polices Google : chargées par l'interface 2D depuis toujours, hors du périmètre 3D
  if (!u.startsWith(origine) && !/^(data|blob):/.test(u) && !/fonts\.(googleapis|gstatic)\.com/.test(u)) externes.push(u);
  if (/decodeurs\//.test(u)) ktx2.push(u.replace(origine, ''));
  if (u.endsWith('.glb')) glb.push(u);
});
page.on('pageerror', (e) => erreurs.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
const p3d = arg('perso3d', '');
await page.goto(`${URL0}?dev${p3d ? '&perso3d=' + p3d : ''}`);
await page.getByRole('button', { name: /quartier en 3D/ }).click();
// En production, ?dev n'expose pas la scène : on attend la fin du chargement et on s'en tient au réseau
await page.waitForFunction(() => document.querySelector('.q3d canvas') && !document.querySelector('.q-chargement'), null, { timeout: 240000 });
await page.waitForTimeout(4000);
const r = await page.evaluate(() => {
  const d = window.destino3d;
  if (!d) return { bilan: { echecs: 0, note: 'scène non exposée (production)' }, textures: '?', texturesCompressees: '?', memoireMo: Math.round(performance.memory.usedJSHeapSize / 1e6) };
  const tex = d.scene.textures.filter((t) => /ktx2|basisu/i.test(t.name || '') || t._texture?._compression || t._texture?.format >= 33776 || t._texture?._isCompressed);
  // Formats internes reçus par la carte graphique (KTX2 transcodé : BC7, BC1/BC3, ASTC, ETC…)
  const NOMS = { 33776: 'BC1', 33777: 'BC1a', 33779: 'BC3', 36492: 'BC7', 37808: 'ASTC 4x4', 37496: 'ETC2', 37492: 'ETC2 RGB', 36196: 'ETC1' };
  const formats = {};
  for (const t of tex) { const f = t._texture?.format; const n = NOMS[f] || f; formats[n] = (formats[n] || 0) + 1; }
  console.log('Formats GPU des textures compressées : ' + JSON.stringify(formats));
  return { formats, bilan: { ...d.fab.bilan, echecs: d.fab.bilan.echecs.length }, texturesCompressees: tex.length, textures: d.scene.textures.length, memoireMo: Math.round(performance.memory.usedJSHeapSize / 1e6) };
});
console.log('Personnages :', JSON.stringify(r.bilan));
console.log('Fichiers .glb chargés :', glb.length);
console.log('Textures :', r.textures, 'dont compressées (GPU) :', r.texturesCompressees, r.formats ? JSON.stringify(r.formats) : '');
console.log('Décodeurs chargés :', [...new Set(ktx2)].join(', ') || 'aucun');
console.log('Requêtes hors du site :', externes.length ? externes.join('\n  ') : 'aucune');
console.log('Erreurs :', erreurs.length ? erreurs.join('\n  ') : 'aucune');
console.log('Mémoire JS :', r.memoireMo, 'Mo');
await nav.close();
process.exit(externes.length || erreurs.length || r.bilan.echecs ? 1 : 0);
