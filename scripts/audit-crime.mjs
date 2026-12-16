// Chantier Crime et justice · audit. Risque réel de chaque délit, parcours d'un guetteur, procès et prison, scènes vues.
// node scripts/audit-crime.mjs [vies = 150]
import { createLife, apply } from '../src/engine/core.js';
import { randomConfig } from '../src/engine/random.js';
import { ageUp, choose, choicesView, continueResult, busy, migrate, migrate3, doActivity, ACTIVITIES, presentNext } from '../src/engine/flow.js';
import { pick } from '../src/engine/rng.js';

const N = Number(process.argv[2]) || 150;
const SEUL = process.argv.find((a) => a.startsWith('--seul='))?.slice(7);
const p = (n, d = N) => `${Math.round((n / d) * 100)} %`;
const neuve = (age) => {
  const s = createLife(randomConfig(), {}); migrate(s); migrate3(s);
  while (s.age < age && s.vivant) { ageUp(s); s.queue = []; s.current = null; s.result = null; }
  return s;
};

if (!SEUL || SEUL === 'delits') {
// 1. Chaque délit, tenté une fois par une personne de 16 ans puis de 25 ans (savoir-faire criminel 20)
console.log('## Délits (une tentative)');
for (const a of ACTIVITIES.filter((x) => x.tab === 'crime')) {
  for (const age of [16, 25]) {
    let ok = 0, pris = 0, recherche = 0, n = 0;
    for (let i = 0; i < N; i++) {
      const s = neuve(age);
      if (!s.vivant) continue;
      s.stats.crime = 20; s.money = 5000;
      const c = a.cond ? a.cond(s) : true;
      if (c !== true) continue;
      n++;
      const r0 = s.justice.recherche;
      const res = doActivity(s, a.id);
      if (s.justice.pending || ['proces', 'juge_enfants'].some((e) => s.queue.includes(e) || s.current?.id === e)) pris++;
      else if (s.justice.recherche > r0) recherche++;
      if (res?.good) ok++;
    }
    if (n) console.log(`${a.id} à ${age} ans : réussi ${p(ok, n)} · pris sur le fait ${p(pris, n)} · recherché ${p(recherche, n)}`);
  }
}

}
// 2. Parcours : guetteur à 15 ans, braqueur à 25 ans, vie témoin. Choix au hasard jusqu'à 60 ans.
const PARCOURS = {
  temoin: [15, () => {}],
  guetteur: [15, (s) => apply(s, { job: 'reseau', crime: 6 })],
  escroc: [22, (s) => apply(s, { job: 'escroc', crime: 20 })],
};
for (const [nom, [age, mise]] of Object.entries(PARCOURS)) {
  if (SEUL && SEUL !== 'parcours') break;
  const vus = {}, rep = [], tous = {};
  let arret18 = 0, prison18 = 0, arrets = 0, condamn = 0, ans = 0, proces = 0, acquit = 0;
  for (let i = 0; i < N; i++) {
    const s = createLife(randomConfig(), {}); migrate(s); migrate3(s);
    let mis = false, arr = false, pr = false, cas0 = -1; const ids = [];
    while (s.vivant && s.age < 60) {
      if (s.age === age && !mis) { mis = true; mise(s); }
      ageUp(s);
      for (let g = 0; busy(s) && g < 60; g++) {
        if (s.current) {
          const id = s.current.id;
          if (mis) ids.push(id);
          if (id === 'proces') { proces++; cas0 = s.justice.casier.length; }
          const ch = choicesView(s).filter((c) => c.ok);
          if (!ch.length) { s.current = null; break; }
          choose(s, pick(ch).i);
          if (['proces', 'audience'].includes(id) && !s.justice.pending && s.justice.casier.length === cas0 && !s.flags.cavale && cas0 >= 0) { acquit++; cas0 = -1; }
          if (['interpellation', 'juge_enfants'].includes(id) && s.age < 18 && !arr) { arr = true; arret18++; }
        } else if (s.result) continueResult(s); else break;
      }
      if (s.justice.prison > 0 && s.age < 18 && !pr) { pr = true; prison18++; }
    }
    arrets += ids.filter((x) => x === 'interpellation').length;
    condamn += s.justice.casier.length;
    ans += s.justice.casier.reduce((t, c) => t + (parseInt(c.peine) || 0), 0);
    for (const id of new Set(ids)) vus[id] = (vus[id] || 0) + 1;
    for (const id of ids) tous[id] = (tous[id] || 0) + 1;
    const c = {}; for (const id of ids) c[id] = (c[id] || 0) + 1;
    rep.push(Math.max(0, ...Object.values(c)));
  }
  console.log(`\n## ${nom} (dès ${age} ans)`);
  console.log(`interpellations : ${(arrets / N).toFixed(1)} par vie · avant 18 ans : ${p(arret18)} · en prison avant 18 ans : ${p(prison18)}`);
  console.log(`procès : ${(proces / N).toFixed(1)} par vie, relaxe ${p(acquit, proces || 1)} · condamnations : ${(condamn / N).toFixed(1)} par vie · années de prison ferme : ${(ans / N).toFixed(1)} par vie`);
  console.log(`scène la plus répétée dans une vie : ${(rep.reduce((a, b) => a + b, 0) / N).toFixed(1)} fois en moyenne`);
  console.log(`  les plus répétées (fois par vie) : ${Object.entries(tous).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([id, n]) => `${id} ${(n / N).toFixed(1)}`).join(', ')}`);
  const top = Object.entries(vus).filter(([id]) => /juge_enf|controle|proces|interpel|prison|braqu|reseau|rue|crime|indic|balanc|guet|deal|vol|ombre|go_fast|stup|guerre|rival|cambri|evasion|cavale|garde/i.test(id)).sort((a, b) => b[1] - a[1]).slice(0, 20);
  console.log(`  ${top.map(([id, n]) => `${id} ${p(n)}`).join(', ')}`);
}

// 3. Procès : même affaire (cambriolage, 1 à 4 ans ; braquage, 5 à 12 ans), réponses toujours bonnes, toujours mauvaises, ou le conseil suivi
if (!SEUL || SEUL === 'proces') {
  const { QUESTIONS, qualite } = await import('../src/data/proces.js');
  console.log('\n## Procès (relaxe · peine ferme moyenne)');
  for (const [motif, peine] of [['Cambriolage', [1, 4]], ['Braquage', [5, 12]]]) for (const pr of [25, 55, 85]) for (const av of ['office', 'ami', 'tenor']) {
    const res = {};
    for (const strat of ['bonnes', 'conseil', 'mauvaises']) {
      let rel = 0, ans = 0;
      for (let i = 0; i < N; i++) {
        const s = createLife(randomConfig(), { age: 25 }); migrate(s); migrate3(s);
        s.money = 30000; s.queue = []; s.current = null; s.result = null;
        s.justice.dossiers = [{ m: motif, pe: peine, pr, a: 25, n: 1 }];
        if (av === 'ami') s.relations.push({ ...s.relations[0], id: 'av' + i, destin: 'avocat', conf: 80, vivant: true, prenom: 'Maître' });
        apply(s, { arrest: { motif, peine } });
        presentNext(s);
        for (let g = 0; busy(s) && g < 12; g++) {
          if (s.current?.id === 'proces') { const k = choicesView(s).find((c) => c.ok && c.t.includes({ office: 'commis', ami: 'ami d’enfance', tenor: 'ténor' }[av])); choose(s, k.i); }
          else if (s.current?.id === 'audience') {
            const p = s.justice.pending, [f, j] = p.q[p.n];
            const notes = p.o.map((k) => qualite(QUESTIONS[f][j][1 + k][1], p.pr, p.av));
            choose(s, strat === 'conseil' ? p.cs : notes.indexOf(strat === 'bonnes' ? Math.max(...notes) : Math.min(...notes)));
          } else if (s.current) choose(s, choicesView(s).find((c) => c.ok).i);
          else if (s.result) continueResult(s); else break;
        }
        if (!s.justice.casier.length) rel++; ans += s.justice.prison || 0;
      }
      res[strat] = `${p(rel)} · ${(ans / N).toFixed(1)} an(s)`;
    }
    console.log(`${motif} preuves ${pr} ${av} : bonnes ${res.bonnes} | conseil ${res.conseil} | mauvaises ${res.mauvaises}`);
  }
}

// 4. Balancer : la tête du réseau est donnée au procès ; cinq ans plus tard, est-elle en prison, et les représailles sont-elles venues ?
if (!SEUL || SEUL === 'balance') {
  const { entourage } = await import('../src/engine/metiers.js');
  const { enPrison } = await import('../src/engine/justice.js');
  let repr = 0, geole = 0, sortie = 0, vagues = 0, peine = 0;
  for (let i = 0; i < N; i++) {
    const s = createLife(randomConfig(), { age: 24 }); migrate(s); migrate3(s);
    s.queue = []; s.current = null; s.result = null;
    apply(s, { job: 'reseau' }); entourage(s);
    apply(s, { arrest: { motif: 'Trafic de stupéfiants', peine: [2, 7] } }); presentNext(s);
    choose(s, choicesView(s).find((c) => c.t.startsWith('Négocier')).i); continueResult(s);
    choose(s, choicesView(s).find((c) => c.t.includes('tête du réseau')).i); continueResult(s);
    peine += s.justice.pending?.peine[1] || 0;
    const t = s.relations.find((r) => r.balance);
    let vu = false;
    for (let a = 0; a < 5 + (s.justice.prison || 0) + 4 && s.vivant; a++) {
      ageUp(s);
      for (let g = 0; busy(s) && g < 40; g++) {
        if (s.current) { const id = s.current.id; if (id === 'represailles') { vagues++; if (!vu) { vu = true; repr++; } } const ch = choicesView(s).filter((c) => c.ok); choose(s, pick(ch).i); }
        else if (s.result) continueResult(s); else break;
      }
    }
    if (t && enPrison(t)) geole++;
    if (s.seen.balance_sortie) sortie++;
  }
  console.log(`\n## Balancer la tête du réseau (${N} vies)`);
  console.log(`peine encourue : 7 → ${(peine / N).toFixed(1)} ans · représailles vues : ${p(repr)} (${(vagues / N).toFixed(1)} par vie) · encore en prison à la fin : ${p(geole)} · revient à sa sortie : ${p(sortie)}`);
}

// 5. S'en prendre à quelqu'un : par méthode, part des vies où la personne meurt, puis où tu es condamné{e} dans les 12 ans
if (!SEUL || SEUL === 'meurtre') {
  const { relAction } = await import('../src/engine/flow.js');
  console.log(`\n## S'en prendre à quelqu'un (${N} vies par méthode, cible : un ami, puis un parent d'un milieu aisé)`);
  const T = { menacer: 'peur', frapper: 'leçon', accident: 'accident', poison: 'empoisonner', tueur: 'Payer', face: 'en face' };
  for (const lien of ['ami', 'mere']) for (const [m, mot] of Object.entries(T)) {
    let morts = 0, cond = 0, ans = 0, her = 0;
    for (let i = 0; i < N; i++) {
      const s = createLife(randomConfig(), { age: 30 }); migrate(s); migrate3(s);
      s.queue = []; s.current = null; s.result = null; s.money = 30000; if (lien === 'mere') s.milieu = 'aisee';
      let r = s.relations.find((x) => x.vivant && x.lien === lien);
      if (!r) { r = { ...s.relations[0], id: 9000 + i, lien, vivant: true, rel: 50, age: 55 }; s.relations.push(r); }
      relAction(s, r.id, 'attaquer');
      choose(s, choicesView(s).find((c) => c.t.includes(mot)).i); continueResult(s);
      if (!r.vivant) morts++;
      const c0 = s.justice.casier.length;
      for (let a = 0; a < 12 && s.vivant; a++) {
        ageUp(s);
        for (let g = 0; busy(s) && g < 40; g++) {
          if (s.current) { const ch = choicesView(s).filter((c) => c.ok && !c.t.startsWith('Fuir') && !c.t.startsWith('Négocier')); choose(s, (ch.find((c) => /commis/.test(c.t)) || pick(ch)).i); }
          else if (s.result) continueResult(s); else break;
        }
      }
      const cc = s.justice.casier.slice(c0).filter((c) => /meurtre|assassinat|violences|menaces/i.test(c.motif));
      if (cc.length) { cond++; ans += cc.reduce((t, c) => t + (parseInt(c.peine) || 0), 0); }
      if (s.log.some((l) => /héritage est débloqué/.test(l.txt))) her++;
    }
    console.log(`${lien} · ${m} : mort ${p(morts)} · condamné ${p(cond)} (${cond ? (ans / cond).toFixed(1) : 0} ans en moyenne)${lien === 'mere' ? ` · héritage débloqué ${p(her)}` : ''}`);
  }
}

// 6. Braquages : par cible et par véhicule, réussite (butin touché) et condamnation dans les 8 ans
if (!SEUL || SEUL === 'braquage') {
  console.log(`\n## Braquages (${N} vies par combinaison, équipe de pros, plan discret, savoir-faire criminel 30)`);
  for (const [cible, mc] of [['bijouterie', 'bijouterie'], ['fourgon', 'fourgon'], ['banque', 'bancaire'], ['entrepot', 'entrepôt']]) for (const [v, mv] of [['suv', 'Ton véhicule'], ['volee', 'Voler'], ['location', 'Louer'], ['pied', 'À pied']]) {
    let butin = 0, n = 0, cond = 0, gain = 0;
    for (let i = 0; i < N; i++) {
      const s = createLife(randomConfig(), { age: 30 }); migrate(s); migrate3(s);
      s.queue = []; s.current = null; s.result = null; s.money = 20000; s.stats.crime = 30; s.stats.reputation = 50;
      if (v === 'suv') s.biens = [...(s.biens || []), { id: 'suv', valeur: 60000 }];
      doActivity(s, 'braquage');
      const pickT = (mot) => { const c = choicesView(s).find((x) => x.ok && x.t.includes(mot)); if (!c) return false; choose(s, c.i); continueResult(s); return true; };
      if (!pickT(mc) || !pickT('pros') || !pickT('Discret') || !pickT(mv)) continue;
      n++;
      const m0 = s.money, c0 = s.justice.casier.length;
      for (let g = 0; busy(s) && g < 10; g++) { if (s.current?.id?.startsWith('braq_')) { const ch = choicesView(s).filter((x) => x.ok); choose(s, ch[0].i); } else break; if (s.result) continueResult(s); }
      if (s.money > m0) { butin++; gain += s.money - m0; }
      for (let a = 0; a < 8 && s.vivant; a++) {
        ageUp(s);
        for (let g = 0; busy(s) && g < 40; g++) {
          if (s.current) { const ch = choicesView(s).filter((c) => c.ok && !c.t.startsWith('Fuir') && !c.t.startsWith('Négocier')); choose(s, (ch.find((c) => /commis/.test(c.t)) || pick(ch)).i); }
          else if (s.result) continueResult(s); else break;
        }
      }
      if (s.justice.casier.slice(c0).some((c) => /braquage|main armée|fourgon|bande organisée/i.test(c.motif))) cond++;
    }
    if (n) console.log(`${cible} · ${v} : butin touché ${p(butin, n)} (${Math.round(gain / Math.max(1, butin)).toLocaleString('fr-FR')} € en moyenne) · condamné ${p(cond, n)}`);
    else console.log(`${cible} · ${v} : impossible`);
  }
}
