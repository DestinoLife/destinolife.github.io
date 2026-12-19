// Contrôle des scénarios « Vraies vies » : textes, effets, choix possibles, récits à suites, accessibilité.
// Chaque scénario est joué en entier (tous les choix, plusieurs tirages) dans de vraies vies simulées.
// Lancer : npm run scenarios [-- nombre de vies]
import { SCENARIOS } from '../src/data/scenarios/index.js';
import { EVENTS, EV } from '../src/data/events.js';
import { CAREERS } from '../src/data/careers.js';
import { SKILLS } from '../src/data/skills.js';
import { createLife, setCareer } from '../src/engine/core.js';
import { randomConfig } from '../src/engine/random.js';
import { ageUp, choose, choicesView, continueResult, busy, presentNext, migrate, migrate3 } from '../src/engine/flow.js';
import { validerEtat } from '../src/engine/save.js';
import { pick } from '../src/engine/rng.js';

const N = Number(process.argv[2]) || 250;
const ESSAIS = 5; // situations différentes par scénario
const pbs = new Map();
const pb = (id, m) => pbs.set(`${id} : ${m}`, (pbs.get(`${id} : ${m}`) || 0) + 1);
let enCours = '(simulation)';
console.warn = (...a) => pb(enCours, 'avertissement ' + a.map(String).join(' ').slice(0, 160));

// ---------- Contrôles statiques ----------
const ids = new Set();
const textes = new Map();
const cles = new Set('trajet service faute tenu enveloppe silence lanceur signale seDenoncer denonce igpn igpnFin reparer confChef evaluation promoPolice specialite recadrage enq enqClore enqEcho queue ecolePolice affectation renom gouv perdreSponsors bonheur sante intel apparence forme art crime charisme reputation karma notoriete money casier flag unflag job jobLvl perf logement rel addRel couple marier enfant rupture salMult pnj comp graine finFil amiFil coupleFil repPro repPublic memoire sale use chezParents etudes diplome log recherche motif arrest cure diagnostic licenciement changeEmployeur voie energie lieu'.split(' '));
const anciens = new Set(EVENTS.filter((e) => !SCENARIOS.includes(e)).map((e) => e.id));
const verifFx = (id, fx) => {
  if (!fx || typeof fx === 'function') return;
  for (const [k, v] of Object.entries(fx)) {
    if (!cles.has(k)) pb(id, `effet inconnu « ${k} »`);
    if (k === 'arrest' && !(typeof v?.motif === 'string' && Array.isArray(v.peine))) pb(id, 'arrest attend { motif, peine: [min, max] }');
    if (k === 'job' && v && !CAREERS[v]) pb(id, `métier inconnu « ${v} »`);
    if (k === 'comp') for (const c of Object.keys(v)) if (!SKILLS[c]) pb(id, `compétence inconnue « ${c} »`);
  }
};
for (const e of SCENARIOS) {
  if (ids.has(e.id)) pb(e.id, 'identifiant en double');
  if (anciens.has(e.id)) pb(e.id, 'identifiant déjà pris');
  ids.add(e.id);
  if (EV[e.id] !== e) pb(e.id, 'absent du jeu ou masqué');
  if (typeof e.txt === 'string') {
    if (textes.has(e.txt)) pb(e.id, 'même texte que ' + textes.get(e.txt));
    textes.set(e.txt, e.id);
    if (e.txt.length > 230) pb(e.id, `texte long (${e.txt.length})`);
  }
  if (e.ch.length < 2 || e.ch.length > 6) pb(e.id, `${e.ch.length} choix`);
  if (e.ch.every((c) => c.c)) pb(e.id, 'aucun choix gratuit et sans condition : le joueur pourrait rester bloqué');
  for (const c of e.ch) {
    if (c.t.length > 62) pb(e.id, `choix long (${c.t.length}) : ${c.t}`);
    verifFx(e.id, c.fx);
    (c.out || []).forEach((o) => verifFx(e.id, o.fx));
    for (const r of c.out ? c.out.map((o) => o.r) : [c.r]) if (!c.enchaine && !r || (typeof r === 'string' && r.length > 190)) pb(e.id, `résultat vide ou long (${r?.length || 0})`);
    if (/['"]/.test([e.txt, c.t, c.r, ...(c.out || []).map((o) => o.r)].filter((t) => typeof t === 'string').join(''))) pb(e.id, 'apostrophe ou guillemet droit');
  }
}

// ---------- Contrôles en situation ----------
const vus = {};
const a45 = { vies: 0, enfants: 0 };
const troue = (t) => /[{}]|undefined|NaN|\bnull\b/.test(t || '');
function essayer(s, e) {
  enCours = e.id;
  // Tri rapide avant de copier la vie (la copie coûte cher)
  if ((e.age && (s.age < e.age[0] || s.age > e.age[1])) || (e.once && s.seen[e.id]) || s.justice.prison > 0 || !e.cond(s)) return false;
  const clone = () => JSON.parse(JSON.stringify(s));
  const base = clone();
  base.queue = [e.id]; base.current = null; base.result = null;
  presentNext(base);
  if (base.current?.id !== e.id) return false;
  if (troue(base.current.txt)) pb(e.id, 'texte troué : ' + base.current.txt);
  const vue = choicesView(base);
  for (const c of vue) if (troue(c.t) || troue(c.h)) pb(e.id, 'choix troué : ' + c.t);
  const ok = vue.filter((c) => c.ok);
  if (!ok.length) pb(e.id, 'aucun choix possible');
  for (const c of ok) for (let k = 0; k < (e.ch[c.i].out ? 4 : 1); k++) {
    const z = JSON.parse(JSON.stringify(base));
    choose(z, c.i);
    if (z.result && troue(z.result.txt)) pb(e.id, 'résultat troué : ' + z.result.txt);
    const err = validerEtat(z);
    if (err) pb(e.id, `état invalide (${err}) après « ${c.t} »`);
    for (const f of z.fils || []) if (!EV[f.id]) pb(e.id, 'suite inconnue ' + f.id);
  }
  return true;
}
const METIERS = Object.keys(CAREERS);
for (let n = 0; n < N; n++) {
  const s = migrate3(migrate(createLife(randomConfig(), { age: 0 })) || null) || null;
  if (!s) throw new Error('vie non créée');
  s.queue = [];
  const metier = METIERS[n % METIERS.length];
  for (let a = 0; a < 104 && s.vivant; a++) {
    enCours = '(simulation)';
    ageUp(s);
    for (let g = 0; g < 40 && busy(s); g++) {
      if (s.current) {
        const ch = choicesView(s).filter((c) => c.ok);
        if (!ch.length) { pb(s.current.id, 'bloqué sans choix'); s.current = null; break; }
        choose(s, pick(ch).i);
      } else continueResult(s);
    }
    if (!s.vivant) break;
    if (s.age === 45) { a45.vies++; if (s.relations.some((r) => r.lien === 'enfant')) a45.enfants++; }
    if (s.age > 60) s.stats.sante = Math.max(s.stats.sante, 70); // des vies longues, pour voir aussi le grand âge
    if (s.age >= 22 && s.age < 60 && !s.carriere && !s.etudes.cursus && s.justice.prison === 0 && n % 5) setCareer(s, metier);
    if (n % 3 === 0 && s.age === 30) { s.chezParents = false; s.logement = 'maison'; s.proprio = true; s.biens.push({ id: 'citadine', valeur: 9000, age: 0 }); }
    if (n % 7 === 0 && s.age === 20) s.flags.fumeur = true;
    for (const e of SCENARIOS) {
      if ((vus[e.id] || 0) >= ESSAIS) continue;
      if (e.cat === 'Deuil' && e.forced) continue;
      const suite = /_[bc]$/.test(e.id) && e.w === 0;
      if (suite) { if (s.age < 30 || n % 4) continue; s.filActif = { id: e.id, depuis: s.age - 12, min: 5, max: 15, data: { nomFil: 'Awa', g: 'f' } }; }
      if (essayer(s, e)) vus[e.id] = (vus[e.id] || 0) + 1;
      if (suite) s.filActif = null;
    }
  }
}
// Garde-fou : les nouveaux scénarios ne doivent pas noyer les grandes étapes (rencontre, mariage, bébé)
const part = Math.round((100 * a45.enfants) / Math.max(1, a45.vies));
if (a45.vies >= 100 && part < 30) pb('grandes étapes', `seulement ${part} % des vies ont un enfant à 45 ans`);
const rares = [];
for (const e of SCENARIOS) if (!vus[e.id] && !(e.cat === 'Deuil' && e.forced)) rares.push(e.id);
console.log(`${SCENARIOS.length} scénarios, ${SCENARIOS.reduce((n, e) => n + e.ch.length, 0)} choix · ${EVENTS.length} événements dans le jeu`);
console.log(`Vies avec enfant à 45 ans : ${part} %`);
console.log(`Joués en situation : ${Object.keys(vus).length} · problèmes : ${pbs.size}`);
if (rares.length) console.log(`Jamais rencontrés en ${N} vies (situations rares) : ${rares.join(', ')}`);
for (const [m, n] of [...pbs].slice(0, 80)) console.log(`  ⚠ ${m}${n > 1 ? ` (×${n})` : ''}`);
process.exit(pbs.size ? 1 : 0);
