// Audit « rejouabilité et destins » (docs/ROADMAP_REJOUABILITE_ET_DESTINS.md, première mission) :
// place des vies simulées dans un grand destin (footballeur pro, président, policier, star, patron…),
// joue les années suivantes avec les vraies règles et mesure ce que le joueur reçoit vraiment.
// Une scène est « propre au destin » si elle n'arrive presque jamais à un salarié ordinaire du même âge.
// node scripts/audit-destins.mjs [vies par destin = 60] [--ans=8] [--detail]
let gen = Math.random;
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
Math.random = () => gen();
const { createLife, setCareer, changeLevel } = await import('../src/engine/core.js');
const { randomConfig } = await import('../src/engine/random.js');
const { ageUp, choose, choicesView, continueResult, busy, migrate, migrate3, doActivity, canDo } = await import('../src/engine/flow.js');
const { syncPouvoir } = await import('../src/engine/pouvoir.js');
const { ACTIVITIES } = await import('../src/data/activities.js');
const { EV } = await import('../src/data/events.js');
const { CAREERS } = await import('../src/data/careers.js');
const { pick } = await import('../src/engine/rng.js');
console.warn = () => {};

const args = process.argv.slice(2);
const N = +(args.find((a) => /^\d+$/.test(a)) || 60), ANS = +(args.find((a) => a.startsWith('--ans='))?.slice(6) || 8), DETAIL = args.includes('--detail');

// Destins audités : âge d'entrée, mise en place (comme si le joueur venait d'y arriver)
const DESTINS = {
  temoin: { nom: 'Salarié ordinaire (témoin)', age: 27, mettre: (s) => setCareer(s, pick(['comptable', 'commercial', 'caissier', 'developpeur'])), garde: (s) => ['comptable', 'commercial', 'caissier', 'developpeur'].includes(s.carriere?.id) },
  foot: { nom: 'Footballeur titulaire en Ligue 1', age: 22, mettre: (s) => { setCareer(s, 'foot'); changeLevel(s, 2); s.stats.forme = Math.max(s.stats.forme, 75); }, garde: (s) => s.carriere?.id === 'foot' && s.carriere.niveau >= 1 },
  president: { nom: 'Président de la République', age: 50, mettre: (s) => { setCareer(s, 'politique'); changeLevel(s, 5); s.stats.notoriete = Math.max(s.stats.notoriete, 80); syncPouvoir(s); }, garde: (s) => s.carriere?.id === 'politique' && s.carriere.niveau >= 5 },
  maire: { nom: 'Maire', age: 38, mettre: (s) => { setCareer(s, 'politique'); changeLevel(s, 1); syncPouvoir(s); }, garde: (s) => s.carriere?.id === 'politique' && s.carriere.niveau >= 1 },
  police: { nom: 'Gardien de la paix', age: 24, mettre: (s) => setCareer(s, 'police'), garde: (s) => s.carriere?.id === 'police' },
  rap: { nom: 'Rappeur disque d’or', age: 25, mettre: (s) => { setCareer(s, 'rappeur'); changeLevel(s, 2); }, garde: (s) => s.carriere?.id === 'rappeur' && s.stats.notoriete >= 40 },
  patron: { nom: 'Entrepreneur à succès', age: 35, mettre: (s) => { setCareer(s, 'entrepreneur'); changeLevel(s, 2); }, garde: (s) => s.carriere?.id === 'entrepreneur' },
  medecin: { nom: 'Médecin', age: 32, mettre: (s) => { s.etudes.niveau = 'doctorat'; setCareer(s, 'medecin'); changeLevel(s, 1); }, garde: (s) => s.carriere?.id === 'medecin' },
  legion: { nom: 'Légionnaire', age: 22, mettre: (s) => setCareer(s, 'legion'), garde: (s) => s.carriere?.id === 'legion' },
  reseau: { nom: 'Gérant d’un point de deal', age: 24, mettre: (s) => { setCareer(s, 'reseau'); changeLevel(s, 2); }, garde: (s) => s.carriere?.id === 'reseau' },
  retraite: { nom: 'Retraité', age: 66, mettre: (s) => { setCareer(s, null); s.flags.retraite = true; s.seen.retraite = true; }, garde: (s) => !s.carriere },
};

const actifs = (s) => {
  for (let k = 0; k < 3; k++) {
    // « Démissionner » est exclu : tiré au hasard, il ferait quitter n'importe quel destin en deux ou trois ans
    const ok = ACTIVITIES.filter((a) => ['act', 'pro'].includes(a.tab) && a.id !== 'demission' && canDo(s, a) === true && !(a.cost > s.money));
    if (!ok.length) return;
    doActivity(s, pick(ok).id);
    jouer(s);
  }
};
function jouer(s, noter) {
  for (let g = 0; busy(s) && g < 60; g++) {
    if (s.current) {
      noter?.(s.current);
      const ch = choicesView(s).filter((x) => x.ok);
      if (!ch.length) { s.current = null; break; }
      choose(s, pick(ch).i);
    } else if (s.result) continueResult(s); else break;
  }
}
// Une vie normale jusqu'à l'âge d'entrée, libre et vivante (sinon on essaie la graine suivante)
function vieJusqua(graine, age) {
  gen = mulberry32(graine);
  const s = createLife(randomConfig(), {}); migrate(s); migrate3(s);
  while (s.vivant && s.age < age) { if (s.age >= 8) actifs(s); ageUp(s); jouer(s); }
  return s.vivant && !(s.justice?.prison > 0) && !s.cavale && !s.flags.cavale ? s : null;
}

function auditer(cle, d) {
  const res = { vies: 0, anneesDansLeDestin: 0, scenes: {}, total: 0, sorties: {}, enfants: 0, scenesEnfants: 0 };
  for (let g = 1, faites = 0; faites < N && g < N * 6; g++) {
    const s = vieJusqua(cle.length * 100003 + g * 7919, d.age);
    if (!s) continue;
    if (s.current || s.result) jouer(s);
    d.mettre(s);
    faites++; res.vies++;
    for (let an = 0; an < ANS && s.vivant; an++) {
      if (!d.garde(s)) { const k = s.carriere ? CAREERS[s.carriere.id]?.nom : s.justice?.prison > 0 ? 'prison' : 'sans emploi'; res.sorties[k] = (res.sorties[k] || 0) + 1; break; }
      res.anneesDansLeDestin++;
      actifs(s); ageUp(s);
      jouer(s, (c) => { res.total++; (res.scenes[c.id] ??= { n: 0, cat: c.cat, txt: c.txt }).n++; });
    }
  }
  return res;
}

const R = {};
for (const [k, d] of Object.entries(DESTINS)) R[k] = auditer(k, d);
const T = R.temoin, parAn = (r, id) => (r.scenes[id]?.n || 0) / Math.max(1, r.anneesDansLeDestin);
const BRUIT = /^(pouvoir_|guerre_)/;
console.log(`Audit des destins · ${N} vies par destin · ${ANS} ans suivis · ${new Date().toISOString().slice(0, 10)}\n`);
console.log('| Destin | Années jouées | Scènes / an | Propres au destin | Communes au témoin | Sorties du destin |');
console.log('|---|---|---|---|---|---|');
for (const [k, r] of Object.entries(R)) {
  let propre = 0, commun = 0;
  for (const [id, x] of Object.entries(r.scenes)) {
    const ratio = parAn(r, id) / Math.max(1e-6, parAn(T, id));
    if (k !== 'temoin' && (ratio >= 4 || !T.scenes[id])) propre += x.n; else commun += x.n;
  }
  const sorties = Object.entries(r.sorties).sort((a, b) => b[1] - a[1]).map(([a, b]) => `${a} ${b}`).join(', ') || '—';
  console.log(`| ${DESTINS[k].nom} | ${r.anneesDansLeDestin} | ${(r.total / Math.max(1, r.anneesDansLeDestin)).toFixed(2)} | ${k === 'temoin' ? '—' : Math.round((100 * propre) / Math.max(1, r.total)) + ' %'} | ${k === 'temoin' ? '100 %' : Math.round((100 * commun) / Math.max(1, r.total)) + ' %'} | ${sorties} |`);
}
if (DETAIL) for (const [k, r] of Object.entries(R)) {
  if (k === 'temoin') continue;
  console.log(`\n## ${DESTINS[k].nom}`);
  const l = Object.entries(r.scenes).sort((a, b) => b[1].n - a[1].n);
  const fmt = ([id, x]) => `- ${id} (${x.n}, ${x.cat}) ${String(x.txt).replace(/\s+/g, ' ').slice(0, 110)}`;
  console.log('Propres au destin :'); l.filter(([id]) => !T.scenes[id] || parAn(r, id) / parAn(T, id) >= 4).slice(0, 14).forEach((e) => console.log(fmt(e)));
  console.log('Communes avec un salarié ordinaire :'); l.filter(([id]) => T.scenes[id] && parAn(r, id) / parAn(T, id) < 4).slice(0, 14).forEach((e) => console.log(fmt(e)));
}
