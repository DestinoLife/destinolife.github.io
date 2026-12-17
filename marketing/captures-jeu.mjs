// Captures du vrai jeu à un moment précis d'une vie simulée (graine de scripts/histoires.mjs).
// La vie est rejouée dans Node jusqu'à la scène voulue, sauvegardée (signée) puis chargée par le jeu : rien n'est
// modifié dans le navigateur. Serveur de dev lancé (port 5173).
//   node marketing/captures-jeu.mjs --lister=70        → scènes de la vie 70, avec l'âge
//   node marketing/captures-jeu.mjs                    → toutes les captures de MOMENTS dans marketing/captures/
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { jouerVie } = await import('../scripts/histoires.mjs');
const { save } = await import('../src/engine/save.js');
const { chromium } = await import('playwright-core');

// Moments choisis dans marketing/histoires.md (âge et identifiant de scène)
export const MOMENTS = [
  { nom: 'kadiatou-gateau', graine: 70, age: 5, scene: 'enf_gateau' },
  { nom: 'kadiatou-proces', graine: 70, age: 20, scene: 'proces' },
  { nom: 'kadiatou-voix', graine: 70, age: 25, scene: 'municipales' },
  { nom: 'kadiatou-fin', graine: 70, fin: true },
  { nom: 'lily-finale', graine: 61, age: 16, scene: 'finale_sport' },
  { nom: 'lily-proces', graine: 61, age: 24, scene: 'proces' },
  { nom: 'luis-caid', graine: 103, age: 27, scene: 'prison_caid' },
];

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
if (arg('lister')) {
  const vus = [];
  jouerVie(Number(arg('lister')), (s) => { vus.push(`${s.age} ${s.current.id}`); return false; });
  console.log(vus.join('\n'));
  process.exit(0);
}

const nav = await chromium.launch({ headless: true, channel: 'msedge' });
for (const m of MOMENTS.filter((x) => !arg('nom') || x.nom === arg('nom'))) {
  const { s } = jouerVie(m.graine, m.fin ? null : (st) => st.age === m.age && st.current?.id === m.scene);
  if (!m.fin && s.current?.id !== m.scene) { console.log(`${m.nom} : scène introuvable`); continue; }
  store.clear();
  save(s);
  const page = await nav.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await page.addInitScript(([k, v]) => { if (!sessionStorage.getItem('fait')) { localStorage.clear(); localStorage.setItem(k, v); localStorage.setItem('destino.hm', '1'); sessionStorage.setItem('fait', '1'); } }, ['destino.save.v1', store.get('destino.save.v1')]);
  await page.goto('http://localhost:5173/');
  if (await page.$('[data-a="continue"]')) await page.click('[data-a="continue"]');
  await page.waitForTimeout(6500); // les bulles de défis repartent
  await page.screenshot({ path: `marketing/captures/${m.nom}.png` });
  await page.close();
  console.log(`${m.nom} : ok`);
}
await nav.close();
