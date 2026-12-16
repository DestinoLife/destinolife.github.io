// V1.9 · Monde vivant : le monde bouge-t-il sans le joueur, et la vie quotidienne raconte-t-elle quelque chose ?
// On joue des vies au hasard jusqu'à la mort (80 ans au plus) et on mesure, année par année.
// node scripts/audit-monde.mjs [vies = 200]
import { createLife } from '../src/engine/core.js';
import { randomConfig } from '../src/engine/random.js';
import { ageUp, choose, choicesView, continueResult, busy, migrate, migrate3, doActivity, canDo } from '../src/engine/flow.js';
import { ACTIVITIES } from '../src/data/activities.js';
import { pick } from '../src/engine/rng.js';
import { EVENTS } from '../src/data/events.js';
import { anneeDe } from '../src/engine/epoque.js';
import { ANNEE_ACTUELLE } from '../src/data/epoques.js';

// --actif : chaque année, le joueur fait aussi trois activités possibles au hasard (sinon : il ne fait que répondre)
const ACTIF = process.argv.includes('--actif');
const N = Number(process.argv.find((a) => /^\d+$/.test(a))) || 200;
const FORTS = /^(Naissance de |Mariage avec |Diplôme obtenu|Nouveau départ|Promotion|Condamné|Ambition accomplie|Consécration|Évadé|Tu obtiens la nationalité|Élu|Décès de )/;
const TRANCHES = [[0, 10, 'enfance'], [11, 17, 'ado'], [18, 29, 'jeune adulte'], [30, 59, 'adulte'], [60, 120, 'retraite']];
const tranche = (a) => TRANCHES.find(([x, y]) => a >= x && a <= y)[2];
const CAT = Object.fromEntries((EVENTS || []).map((e) => [e.id, e.cat || '?']));

const T = Object.fromEntries(TRANCHES.map(([, , n]) => [n, { annees: 0, vides: 0, scenes: 0, cats: {} }]));
const monde = { futur: 0, histoire: 0, eco: 0, ecoScenes: 0, pays: 0, annees: 0 };
const vus = {}, repet = {};
const act = { faites: 0, scenes: 0, parId: {} };
const fin = { vies: 0, age: 0, photos: 0, forts: 0, insta: 0, posts: 0, addic: 0, mandat: 0 };

for (let i = 0; i < N; i++) {
  const s = createLife(randomConfig(), {}); migrate(s); migrate3(s);
  const parVie = {};
  while (s.vivant && s.age < 80) {
    const logAvant = s.log.length, newsAvant = s.monde?.news.length ?? 0, phase = s.eco?.phase;
    const tr = T[tranche(s.age)];
    let n = 0;
    const jouer = (deAct) => {
    for (let g = 0; busy(s) && g < 60; g++) {
      if (s.current) {
        const id = s.current.id;
        n++; tr.scenes++;
        const c = CAT[id] || id.split('_')[0];
        tr.cats[c] = (tr.cats[c] || 0) + 1;
        vus[id] = (vus[id] || 0) + 1;
        parVie[id] = (parVie[id] || 0) + 1;
        if (['krach_boursier', 'recession_eco'].includes(id)) monde.ecoScenes++;
        const ch = choicesView(s).filter((x) => x.ok);
        if (!ch.length) { s.current = null; break; }
        choose(s, pick(ch).i);
        if (deAct) { act.scenes++; act.parId[deAct] = (act.parId[deAct] || 0) + 1; }
      } else if (s.result) continueResult(s); else break;
    }
    };
    if (ACTIF && s.age >= 6 && !busy(s)) {
      for (let k = 0; k < 3; k++) {
        const ok = ACTIVITIES.filter((a) => ['act', 'pro'].includes(a.tab) && canDo(s, a) === true && !(a.cost > s.money));
        if (!ok.length) break;
        const a = pick(ok);
        const r = doActivity(s, a.id);
        if (r.err) continue;
        act.faites++;
        jouer(a.id);
      }
    }
    ageUp(s);
    tr.annees++; monde.annees++;
    if (anneeDe(s) > ANNEE_ACTUELLE) monde.futur++;
    jouer(null);
    if (!n) tr.vides++;
    const nouv = s.log.slice(Math.min(logAvant, s.log.length));
    monde.histoire += nouv.filter((l) => l.txt.startsWith('📰')).length;
    monde.pays += Math.max(0, (s.monde?.news.length ?? 0) - newsAvant);
    if (s.eco && s.eco.phase !== phase) monde.eco++;
  }
  fin.vies++; fin.age += s.age;
  fin.photos += s.mem?.photos?.length || 0;
  fin.forts += s.log.filter((l) => FORTS.test(l.txt)).length;
  if (s.insta) { fin.insta++; fin.posts += s.insta.posts?.length || 0; }
  if (Math.max(...Object.values(s.addic || { a: 0 })) >= 60) fin.addic++;
  if (s.mem?.mandats?.length) fin.mandat++;
  for (const [id, k] of Object.entries(parVie)) if (k >= 5) repet[id] = (repet[id] || 0) + 1;
}

const pc = (x, y) => `${Math.round((100 * x) / Math.max(1, y))} %`;
const r1 = (x) => Math.round(x * 10) / 10;
console.log(`\n# Monde vivant · ${N} vies au hasard\n`);
console.log('## Vie quotidienne par tranche d’âge\n');
console.log('| Tranche | Scènes par an | Années sans scène | Catégories les plus vues |');
console.log('|---|---|---|---|');
for (const [n, t] of Object.entries(T)) {
  const top = Object.entries(t.cats).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([c, k]) => `${c} ${pc(k, t.scenes)}`).join(', ');
  console.log(`| ${n} | ${r1(t.scenes / Math.max(1, t.annees))} | ${pc(t.vides, t.annees)} | ${top} |`);
}
console.log('\n## Le monde sans le joueur (par vie)\n');
console.log(`- Années vécues après ${ANNEE_ACTUELLE} (aucun repère historique) : ${pc(monde.futur, monde.annees)}`);
console.log(`- Nouvelles 📰 au journal (repères et actualité) : ${r1(monde.histoire / N)}`);
console.log(`- Changements de conjoncture : ${r1(monde.eco / N)} ; scènes qu’ils déclenchent : ${r1(monde.ecoScenes / N)}`);
console.log(`- Nouvelles des pays (Actus) : ${r1(monde.pays / N)}`);
console.log('\n## Album et traces d’une vie\n');
console.log(`- Âge moyen au décès (ou 80) : ${r1(fin.age / fin.vies)}`);
console.log(`- Photos d’album : ${r1(fin.photos / fin.vies)} ; grands moments écrits : ${r1(fin.forts / fin.vies)}`);
console.log(`- Compte Instapic : ${pc(fin.insta, fin.vies)} des vies ; posts : ${r1(fin.posts / Math.max(1, fin.insta))} par compte`);
console.log(`- Dépendance forte (≥ 60) : ${pc(fin.addic, fin.vies)} ; un mandat : ${pc(fin.mandat, fin.vies)}`);
if (ACTIF) {
  console.log(`\n## Activités\n\n- Faites : ${r1(act.faites / N)} par vie ; suivies d’une scène : ${pc(act.scenes, act.faites)}`);
  console.log(`- Activités qui mènent le plus souvent à une scène : ${Object.entries(act.parId).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} (${v})`).join(', ')}`);
}
console.log('\n## Scènes vues 5 fois ou plus dans une même vie\n');
for (const [id, k] of Object.entries(repet).sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log(`- ${id} : ${pc(k, N)} des vies`);
console.log('\n## Scènes les plus vues (toutes vies)\n');
for (const [id, k] of Object.entries(vus).sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log(`- ${id} : ${r1(k / N)} par vie`);
