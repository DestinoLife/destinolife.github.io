// V1.8 · Profondeur des carrières : chaque grande carrière a-t-elle ses propres scènes, ses sommets, ses fins, une suite ?
// On place des vies dans chaque carrière, on joue au hasard jusqu'à 80 ans et on mesure.
// node scripts/audit-carrieres.mjs [vies par carrière = 120]
import { createLife, apply } from '../src/engine/core.js';
import { randomConfig } from '../src/engine/random.js';
import { ageUp, choose, choicesView, continueResult, busy, migrate, migrate3, doActivity } from '../src/engine/flow.js';
import { faireGeste } from '../src/engine/metiers.js';
import { METIERS } from '../src/data/metiers.js';
import { pick } from '../src/engine/rng.js';
import { CAREERS } from '../src/data/careers.js';

const N = Number(process.argv.find((a) => /^\d+$/.test(a))) || 120;
// --assidu : chaque année, le joueur fait les gestes de son métier (et sort deux sons s'il rappe)
const ASSIDU = process.argv.includes('--assidu');
const MISES = {
  aucune: [18, () => {}],
  politique: [30, (s) => apply(s, { job: 'politique' })],
  foot: [17, (s) => { apply(s, { job: 'foot' }); s.stats.forme = Math.max(s.stats.forme, 72); }],
  basket: [17, (s) => { apply(s, { job: 'basket' }); s.stats.forme = Math.max(s.stats.forme, 72); }],
  boxe: [18, (s) => { apply(s, { job: 'boxe' }); s.stats.forme = Math.max(s.stats.forme, 72); }],
  entrepreneur: [26, (s) => apply(s, { job: 'entrepreneur' })],
  rappeur: [19, (s) => apply(s, { job: 'rappeur' })],
  acteur: [22, (s) => apply(s, { job: 'acteur' })],
  entraineur: [34, (s) => apply(s, { job: 'entraineur' })],
  producteur: [32, (s) => apply(s, { job: 'producteur' })],
  realisateur: [34, (s) => apply(s, { job: 'realisateur' })],
  consultant: [34, (s) => apply(s, { job: 'consultant' })],
  investisseur: [35, (s) => { apply(s, { job: 'investisseur' }); s.money = Math.max(s.money, 200000); }],
};
// --seul=foot,boxe : ne mesurer que ces carrières (la vie témoin « aucune » est toujours jouée)
const SEUL = process.argv.find((a) => a.startsWith('--seul='))?.slice(7).split(',');
if (SEUL) for (const k of Object.keys(MISES)) if (k !== 'aucune' && !SEUL.includes(k)) delete MISES[k];

const res = {};
for (const [nom, [age, mise]] of Object.entries(MISES)) {
  const r = (res[nom] = { vus: {}, vies: [] });
  for (let i = 0; i < N; i++) {
    const s = createLife(randomConfig(), {}); migrate(s); migrate3(s);
    const v = { ids: [], annees: 0, nivMax: 0, sortie: null, apres: null, a60: null, ages: [] };
    let mis = false, dedans = false;
    while (s.vivant && s.age < 80) {
      if (s.age === age && !mis) { mis = true; mise(s); dedans = nom !== 'aucune'; }
      const avant = s.carriere?.id;
      if (ASSIDU && s.carriere && !busy(s) && s.justice.prison <= 0) {
        for (const g of METIERS[s.carriere.id]?.gestes || []) { const r = faireGeste(s, g); apply(s, r.fx); }
        if (['rappeur', 'artiste'].includes(s.carriere?.id)) { doActivity(s, 'son'); doActivity(s, 'son'); }
      }
      ageUp(s);
      for (let g = 0; busy(s) && g < 60; g++) {
        if (s.current) {
          if (dedans || nom === 'aucune') v.ids.push(s.current.id);
          const ch = choicesView(s).filter((c) => c.ok);
          if (!ch.length) { s.current = null; break; }
          const idAvant = s.current.id, kAvant = s.carriere?.id;
          const c0 = pick(ch); choose(s, c0.i);
          if (dedans && kAvant === nom && s.carriere?.id !== nom) v.cause = `${idAvant} « ${String(c0.t).slice(0, 28)} »`;
        } else if (s.result) continueResult(s); else break;
      }
      if (dedans) {
        if (s.carriere?.id === nom) { v.annees++; v.nivMax = Math.max(v.nivMax, s.carriere.niveau); }
        else { dedans = false; v.sortie = s.age; v.apres = s.carriere?.id || (s.justice.prison > 0 ? 'prison' : 'rien'); }
      }
      if (s.age === 60) v.a60 = s.carriere?.id || 'rien';
      void avant;
    }
    if (dedans) v.sortie = s.vivant ? 'jamais' : 'mort';
    for (const id of new Set(v.ids)) r.vus[id] = (r.vus[id] || 0) + 1;
    r.vies.push(v);
  }
}

// Une scène est « propre » à une carrière si on la voit au moins 4 fois plus souvent qu'en moyenne ailleurs (et dans 5 % des vies au moins).
const noms = Object.keys(MISES);
const p = (n) => `${Math.round((n / N) * 100)} %`;
for (const nom of noms.filter((n) => n !== 'aucune')) {
  const r = res[nom];
  const propres = Object.entries(r.vus).filter(([id, n]) => {
    const ailleurs = noms.filter((m) => m !== nom).map((m) => res[m].vus[id] || 0);
    const moy = ailleurs.reduce((a, b) => a + b, 0) / ailleurs.length;
    return n >= N * 0.05 && n >= 4 * Math.max(moy, 0.5);
  }).sort((a, b) => b[1] - a[1]);
  const set = new Set(propres.map(([id]) => id));
  const parVie = r.vies.map((v) => v.ids.filter((id) => set.has(id)).length);
  const rep = r.vies.map((v) => { const c = {}; for (const id of v.ids) if (set.has(id)) c[id] = (c[id] || 0) + 1; return Math.max(0, ...Object.values(c)); });
  const max = CAREERS[nom].niveaux.length - 1;
  const moy = (t) => (t.reduce((a, b) => a + b, 0) / t.length).toFixed(1);
  const apres = {}; for (const v of r.vies) apres[v.apres || v.sortie] = (apres[v.apres || v.sortie] || 0) + 1;
  const a60 = {}; for (const v of r.vies) a60[v.a60 || 'mort'] = (a60[v.a60 || 'mort'] || 0) + 1;
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k} ${p(n)}`).join(', ');
  console.log(`\n## ${nom}`);
  console.log(`années dans la carrière : ${moy(r.vies.map((v) => v.annees))} · sommet (niveau ${max}) atteint : ${p(r.vies.filter((v) => v.nivMax >= max).length)} · niveau 2 ou plus : ${p(r.vies.filter((v) => v.nivMax >= 2).length)}`);
  console.log(`scènes propres : ${propres.length} différentes · ${moy(parVie)} par vie · même scène répétée au plus ${moy(rep)} fois en moyenne (max ${Math.max(...rep)})`);
  console.log(`  ${propres.slice(0, 30).map(([id, n]) => `${id} ${p(n)}`).join(', ')}`);
  const ag = r.vies.map((v) => v.sortie).filter((x) => typeof x === 'number').sort((a, b) => a - b);
  console.log(`âge de sortie : médiane ${ag[ag.length >> 1] ?? '–'} (quart ${ag[ag.length >> 2] ?? '–'} à ${ag[(ag.length * 3) >> 2] ?? '–'}) · départ avant 30 ans : ${p(ag.filter((x) => x < 30).length)}`);
  const causes = {}; for (const v of r.vies) if (v.sortie !== 'jamais') causes[v.cause || 'hors scène'] = (causes[v.cause || 'hors scène'] || 0) + 1;
  console.log(`causes de sortie : ${top(causes)}`);
  console.log(`après la carrière : ${top(apres)}`);
  console.log(`à 60 ans : ${top(a60)}`);
}
