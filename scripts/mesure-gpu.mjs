// Mesure des images par seconde sur la vraie carte graphique (Edge sans fenêtre, accélération matérielle).
//   node scripts/mesure-gpu.mjs [--qualite=haut|moyen|bas] [--perso3d=…]
// Affiche la carte graphique utilisée : si c'est « SwiftShader », la mesure ne vaut rien (rendu logiciel).
import { chromium } from 'playwright-core';
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const URL0 = arg('url', 'http://localhost:5173/');
const nav = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] });
const page = await (await nav.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
await page.goto(`${URL0}?dev&q3d=${arg('qualite', 'haut')}${arg('perso3d', '') ? '&perso3d=' + arg('perso3d') : ''}`);
await page.getByRole('button', { name: /quartier en 3D/ }).click();
await page.waitForFunction(() => window.destino3d && !document.querySelector('.q-chargement'), null, { timeout: 240000 });
const r = await page.evaluate(async () => {
  const d = window.destino3d, eng = d.scene.getEngine();
  const gl = eng._gl, ext = gl.getExtension('WEBGL_debug_renderer_info');
  const carte = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  const mesurer = async (nom, prep) => {
    prep();
    await new Promise((ok) => setTimeout(ok, 2500));
    const t = []; let p = performance.now();
    const fin = p + 6000;
    const appels = [];
    while (performance.now() < fin) { await new Promise((ok) => requestAnimationFrame(ok)); const n = performance.now(); t.push(n - p); p = n; appels.push(d.instru?.drawCallsCounter.current ?? 0); }
    t.sort((a, b) => a - b);
    const moy = t.reduce((s, x) => s + x, 0) / t.length;
    return { nom, ips: +(1000 / moy).toFixed(1), p95ms: +t[Math.floor(t.length * 0.95)].toFixed(1), appels: Math.round(appels.reduce((s, x) => s + x, 0) / appels.length), appelsMax: Math.max(...appels), persos: d.persos?.length ?? null, gltf: d.fab.bilan.gltf, sommets: d.scene.getActiveIndices?.() ?? null, resolution: +(1 / eng.getHardwareScalingLevel()).toFixed(2) };
  };
  const A = d.amb.A; A.pause = true;
  const res = [];
  res.push(await mesurer('rue golden hour', () => { A.heure = 18.75; }));
  res.push(await mesurer('parc, nuit', () => { A.heure = 22.5; d.joueur.placer(0, -14, Math.PI); }));
  res.push(await mesurer('intérieur, soir', () => { A.heure = 20; d.joueur.placer(-6, 16.5, Math.PI); }));
  return { carte, res, memoireMo: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null };
});
console.log('Carte graphique :', r.carte);
for (const m of r.res) console.log(`  ${m.nom.padEnd(18)} ${m.ips} i/s · 95 % des images < ${m.p95ms} ms · résolution ×${m.resolution} · ${m.appels} appels de dessin (max ${m.appelsMax}) · ${m.sommets} indices actifs`);
console.log('Personnages :', r.res[0].persos, 'dont glTF', r.res[0].gltf);
console.log('Mémoire JS :', r.memoireMo, 'Mo');
await nav.close();
