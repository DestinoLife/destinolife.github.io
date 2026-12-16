// Audit V1.5 : ce que vit un nouveau joueur qui ne sait pas où chercher.
// « passif » clique seulement sur Vieillir ; « curieux » fait en plus 2 activités au hasard par an.
// Mesure les grands destins atteints (sport, musique, politique, entreprise…), la célébrité et les métiers jamais vus.
// Lancer : node scripts/nouveau-joueur.mjs
import { createLife } from '../src/engine/core.js';
import { randomConfig } from '../src/engine/random.js';
import { ageUp, choose, choicesView, continueResult, busy, presentNext, doActivity, migrate, migrate3, ACTIVITIES } from '../src/engine/flow.js';
import { pick } from '../src/engine/rng.js';
import { CAREERS } from '../src/data/careers.js';
import { PORTES } from '../src/data/portes.js';
import { DESTINS } from '../src/data/destins.js';
import { EV } from '../src/data/events.js';
import { pistes } from '../src/engine/decouverte.js';
import { createBusiness, bourseAction } from '../src/engine/economy.js';
import { instaPost } from '../src/engine/life2.js';
import { datingAction } from '../src/engine/digital.js';
import { BUSINESS } from '../src/data/world.js';
// V1.5 : une piste affichée doit réussir si le joueur l'essaie (essai sur une copie de la vie)
const moinsCher = Object.entries(BUSINESS).sort((a, b) => a[1].prix - b[1].prix)[0][0];
const ESSAI = { biz: (c) => createBusiness(c, moinsCher), bourse: (c) => bourseAction(c, 'placer', 1000), insta: (c) => instaPost(c, 'selfie'), appli: (c) => datingAction(c, -1, 'voir') };
const pistesVues = {}; let pistesKo = [];
// 4e argument : un rêve du menu (« Vivre ce destin »), ex. node scripts/nouveau-joueur.mjs 150 passif foot
const REVE = process.argv[4];
// Le menu ne doit citer que des intrigues qui existent
for (const [k, d] of Object.entries(DESTINS)) for (const id of [...(d.ev || []), ...(d.portes || [])]) if (!EV[id]) throw new Error(`destins.js : ${k} cite ${id}, qui n’existe pas`);
const tous = {};
const out = console.log; console.log = () => {}; console.warn = () => {};
const N = Number(process.argv[2]) || 150;
// Portes vers un grand destin (sport, art, réseaux, entreprise, politique) : vues avant 30 ans ?
const GRANDES = ['detection_foot', 'detection_basket', 'boxe_gala', 'freestyle', 'casting', 'expo', 'buzz', 'startup', 'porte_municipales'];
for (const profil of (process.argv[3] ? [process.argv[3]] : ['passif', 'curieux'])) {
  const pres = {}, lives = [];
  for (let i = 0; i < N; i++) {
    const s = createLife(REVE ? { ...randomConfig(), ...DESTINS[REVE].cfg, reve: REVE } : randomConfig(), {}); migrate(s); migrate3(s);
    const seen = {}, parAn = [], metiers = new Set(); let y = 0, anVide = 0, anDejaVu = 0, porte30 = false;
    const play = (log) => { let g = 0; while (busy(s) && g++ < 60) { if (s.current) { log.push(s.current.id); seen[s.current.id] = (seen[s.current.id] || 0) + 1; const ch = choicesView(s).filter((c) => c.ok); if (!ch.length) { s.current = null; break; } choose(s, pick(ch).i); } else if (s.result) continueResult(s); } };
    while (s.vivant && y++ < 95) {
      const log = [];
      if (profil === 'curieux') { const acts = ACTIVITIES.filter((a) => !a.prison && (!a.age || (s.age >= a.age[0] && s.age <= a.age[1]))); for (let k = 0; k < 2 && acts.length; k++) { doActivity(s, pick(acts).id); presentNext(s); play(log); } }
      const avant = new Set(Object.keys(seen));
      ageUp(s); play(log);
      for (const p of pistes(s)) { (pistesVues[p.k] ||= new Set()).add(i); const r = ESSAI[p.k](structuredClone(s)); if (r?.err && !(p.k === 'appli' && /profil/i.test(r.r))) pistesKo.push(`${p.k} à ${s.age} ans : ${r.r}`); }
      if (s.age < 30 && log.some((id) => GRANDES.includes(id))) porte30 = true;
      if (s.age <= 40) { if (!log.length) anVide++; else if (log.every((id) => avant.has(id))) anDejaVu++; parAn.push(log.length); }
      for (const j of [s.job?.id, s.job?.career, s.carriere?.id, typeof s.job === 'string' ? s.job : null]) if (j && CAREERS[j]) metiers.add(j);
    }
    for (const id of Object.keys(seen)) pres[id] = (pres[id] || 0) + 1;
    for (const m of metiers) tous[m] = (tous[m] || 0) + 1;
    lives.push({ porte30, cats: new Set([...metiers].map((m) => CAREERS[m].cat)), seen, anVide, anDejaVu, metiers: metiers.size, notor: s.stats.notoriete, biz: (s.business || []).length });
  }
  const moy = (f) => (lives.reduce((a, l) => a + f(l), 0) / N).toFixed(1);
  const communs = (l) => { const ids = Object.keys(l.seen); return ids.filter((id) => pres[id] / N >= 0.5).length / Math.max(1, ids.length); };
  out(`${profil} : ${moy((l) => Object.keys(l.seen).length)} événements différents par vie · années vides (0-40 ans) ${moy((l) => l.anVide)} · années sans rien de neuf ${moy((l) => l.anDejaVu)} · métiers tenus ${moy((l) => l.metiers)} · ${Math.round((lives.reduce((x, l) => x + communs(l), 0) / N) * 100)} % des événements d'une vie se retrouvent dans plus de la moitié des vies (${Object.values(pres).filter((n) => n / N >= 0.5).length} événements dans plus de la moitié des vies)`);
  out('  vies ayant touché : ' + ['sport', 'artiste', 'politique', 'business', 'crime', 'police', 'militaire'].map((c) => `${c} ${Math.round(lives.filter((l) => l.cats.has(c)).length / N * 100)}%`).join(' · ') + ` · grand destin proposé avant 30 ans ${Math.round(lives.filter((l) => l.porte30).length / N * 100)}% · célèbres (notoriété ≥ 50) ${Math.round(lives.filter((l) => l.notor >= 50).length / N * 100)}% · entreprise ${Math.round(lives.filter((l) => l.biz).length / N * 100)}% · métiers jamais vus ${Object.keys(CAREERS).filter((k) => !tous[k]).join(', ')}`);
  for (const k in tous) delete tous[k];
  out('  pistes vues : ' + Object.entries(pistesVues).map(([k, v]) => `${k} ${Math.round((v.size / N) * 100)}%`).join(' · ') + ` · pistes impossibles : ${pistesKo.length}${pistesKo.length ? ' (' + pistesKo.slice(0, 3).join(' ; ') + ')' : ''}`);
  out('  portes vues : ' + PORTES.map((id) => `${id} ${Math.round(((pres[id] || 0) / N) * 100)}%`).join(' · '));
  out('  les plus communs : ' + Object.entries(pres).filter(([, n]) => n / N >= 0.5).sort((a, b) => b[1] - a[1]).map(([id, n]) => `${id} ${Math.round((n / N) * 100)}%`).join(' · '));
}
