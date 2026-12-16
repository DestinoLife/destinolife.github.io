// V1.6 · Les intrigues vont-elles au bout ? On place des vies dans chaque situation (élu, sportif, patron, milieu du crime)
// et on compte les étapes atteintes, avec des choix au hasard. node scripts/audit-intrigues.mjs [vies par intrigue = 80]
import { createLife, apply } from '../src/engine/core.js';
import { randomConfig } from '../src/engine/random.js';
import { ageUp, choose, choicesView, continueResult, busy, migrate, migrate3, presentNext } from '../src/engine/flow.js';
import { pick } from '../src/engine/rng.js';
import { EV } from '../src/data/events.js';

const N = Number(process.argv[2]) || 80;
const SEUL = process.argv[3];
const DOMAINES = {
  politique: { a: 30, mise: (s, i) => { apply(s, { job: 'politique' }); s.carriere.niveau = i % 2 ? 5 : 1; }, ids: ['pol_industriel', 'pol_faveur', 'pol_journaliste', 'pol_derive', 'pol_vengeance'] },
  sport: { a: 19, mise: (s) => apply(s, { job: 'foot' }), ids: ['foot_soiree', 'foot_video', 'foot_coach', 'foot_chantage'] },
  entreprise: { a: 27, mise: (s) => apply(s, { job: 'entrepreneur' }), ids: ['biz_associe', 'biz_proche', 'biz_journaliste', 'biz_aveu', 'biz_debauche'] },
  rap: { a: 19, mise: (s) => apply(s, { job: 'rappeur' }), ids: ['rap_label', 'rap_clash', 'rap_descente', 'rap_seul'] },
  cinema: { a: 22, mise: (s) => apply(s, { job: 'acteur' }), ids: ['cine_role', 'cine_accident', 'cine_proces', 'cine_ceremonie', 'cine_temoins'] },
  police: { a: 23, mise: (s) => apply(s, { job: 'police' }), ids: ['flic_indic', 'flic_igpn', 'flic_menace', 'flic_vengeance'] },
  image: { a: 26, mise: (s) => { apply(s, { job: 'foot' }); s.stats.notoriete = 45; s.queue.push('scandale'); presentNext(s); }, ids: ['scandale', 'img_enquete', 'img_rival', 'img_couple', 'img_retour', 'img_redemption'] },
  memoire: { a: 14, mise: () => {}, ids: ['mem_rancune', 'mem_fierte', 'mem_enfant_question'] },
  scandale_memoire: { a: 34, mise: (s) => { apply(s, { job: 'politique' }); s.carriere.niveau = 2; s.queue.push('img_scandale_elu'); presentNext(s); }, ids: ['img_scandale_elu', 'mem_rancune', 'mem_fierte', 'mem_enfant_question'] },
  elu: { a: 32, mise: (s) => { apply(s, { job: 'politique' }); s.carriere.niveau = 2; s.queue.push('img_scandale_elu'); presentNext(s); }, ids: ['img_scandale_elu', 'img_enquete', 'img_rival', 'img_alliance', 'img_couple', 'img_redemption'] },
  proches: { a: 30, mise: (s) => { s.flags.biz_maquille = 1; }, ids: ['proche_double_vie', 'proche_promesse', 'enfant_double_vie'] },
  palais: { a: 52, mise: (s) => { s.money = Math.max(s.money, 120000); apply(s, { graine: { id: 'apres_palais', min: 1, max: 2 } }); }, ids: ['apres_palais', 'apres_fondation', 'apres_enquete', 'apres_retour'] },
  fin_sport: { a: 33, mise: (s) => { apply(s, { job: 'foot' }); s.carriere.niveau = 2; s.stats.forme = 75; }, ids: ['jubile_sport', 'fin_carriere_sport', 'sp_retour'] },
  succession: { a: 50, mise: (s) => { apply(s, { job: 'entrepreneur' }); s.carriere.niveau = 2; }, ids: ['biz_politique', 'biz_succession'] },
  adieux: { a: 36, mise: (s) => { apply(s, { job: 'rappeur' }); s.stats.notoriete = 70; }, ids: ['art_adieu', 'art_retour'] },
  ombre: { a: 21, mise: (s) => { s.stats.crime = 35; }, ids: ['ombre_ami', 'ombre_dette', 'ombre_sortie', 'ombre_retour'] },
};
let erreurs = 0;
for (const [nom, d] of Object.entries(DOMAINES).filter(([n]) => !SEUL || SEUL.split(',').includes(n))) {
  for (const id of d.ids) if (!EV[id]) { console.log('absent :', id); erreurs++; }
  const vues = {}, etapes = [], fin = {};
  for (let i = 0; i < N; i++) {
    const s = createLife(randomConfig(), {}); migrate(s); migrate3(s);
    const vu = []; let mis = false;
    while (s.vivant && s.age < 70) {
      if (s.age === d.a && !mis) { mis = true; d.mise(s, i); }
      ageUp(s);
      for (let g = 0; busy(s) && g < 60; g++) {
        if (s.current) {
          if (d.ids.includes(s.current.id)) vu.push(s.current.id);
          const ch = choicesView(s).filter((c) => c.ok);
          if (d.ids.includes(s.current.id)) { const txt = JSON.stringify([s.current, ch.map((c) => c.t)]); const trou = txt.match(/\{[A-Za-z]+\}/); if (trou) { console.log(`texte non rempli dans ${s.current.id} : ${trou[0]}`); erreurs++; } }
          if (!ch.length) { s.current = null; break; }
          choose(s, pick(ch).i);
        } else if (s.result) continueResult(s); else break;
      }
    }
    for (const id of new Set(vu)) vues[id] = (vues[id] || 0) + 1;
    etapes.push(vu.length);
    if (s.carriere?.id === 'dictateur') fin.dictateur = (fin.dictateur || 0) + 1;
  }
  const p = (n) => `${Math.round((n / N) * 100)} %`;
  console.log(`${nom} : intrigue commencée ${p(etapes.filter((n) => n >= 1).length)} · 3 étapes ou plus ${p(etapes.filter((n) => n >= 3).length)} · ` + d.ids.map((id) => `${id} ${p(vues[id] || 0)}`).join(' · ') + (fin.dictateur ? ` · devenus dictateurs ${p(fin.dictateur)}` : ''));
}
if (erreurs) process.exit(1);
