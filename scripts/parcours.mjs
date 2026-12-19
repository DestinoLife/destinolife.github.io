// Parcours dirigés (docs/ROADMAP_REJOUABILITE_ET_DESTINS.md § 14.2, 18.23, 20.12) : des choix imposés, et l'état
// vérifié à chaque étape (âge, chronologie, statut, équipe, sauvegarde). Échoue au premier écart.
// node scripts/parcours.mjs [police]
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
let gen = Math.random;
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
Math.random = () => gen();
const { createLife, setCareer, jobTitle, salary, newPerson } = await import('../src/engine/core.js');
const { randomConfig } = await import('../src/engine/random.js');
const { ageUp, choose, choicesView, continueResult, busy, migrate, migrate3, applyJob } = await import('../src/engine/flow.js');
const { canApply } = await import('../src/data/careers.js');
const { save, load, validerEtat } = await import('../src/engine/save.js');
console.warn = () => {};

let fautes = 0, etapes = 0;
const verifie = (ok, quoi) => { etapes++; if (!ok) { fautes++; console.log(`  ✗ ${quoi}`); } else console.log(`  ✓ ${quoi}`); };
const role = (s, r, lien = 'collegue') => s.relations.find((x) => x.vivant && x.lien === lien && x.role === r);

/** Répond aux scènes en attente : le choix dont le libellé contient `voulu` s'il existe, sinon le premier possible. */
function repondre(s, voulu = {}, vues = []) {
  for (let g = 0; busy(s) && g < 40; g++) {
    if (s.current) {
      vues.push(s.current.id);
      if (voulu.stop?.includes(s.current.id)) return vues;
      const ch = choicesView(s).filter((x) => x.ok);
      const v = voulu[s.current.id];
      const pris = (v && ch.find((x) => x.t.includes(v))) || ch.find((x) => !/Démissionner|Tout plaquer|quitter/i.test(x.t)) || ch[0];
      if (!pris) { s.current = null; break; }
      choose(s, pris.i);
    } else if (s.result) continueResult(s); else break;
  }
  return vues;
}
function vieAdulte(graine, age) {
  gen = mulberry32(graine);
  const s = createLife(randomConfig(), {}); migrate(s); migrate3(s);
  while (s.vivant && s.age < age) { ageUp(s); repondre(s); }
  // Profil qui remplit les conditions (le parcours teste la police, pas la chance d'y avoir droit)
  Object.assign(s.stats, { forme: 72, intel: 74, charisme: 70 });
  Object.assign(s.id, { statut: 'ne_france' });
  s.justice.casier = []; s.justice.prison = 0; s.justice.recherche = 0;
  delete s.cavale; s.flags.cavale = false;
  s.etudes.niveau = 'bac'; s.etudes.cursus = null;
  s.energie = 9;
  return s;
}
/** Passe le concours (une fois par an) jusqu'à l'admission. */
function concours(s, voulu = {}) {
  for (let an = 0; an < 6; an++) {
    s.energie = 9;
    const r = applyJob(s, 'police');
    verifie(!r.err && s.current?.id === 'police_concours', `${s.age} ans : inscription au concours, convocation aux épreuves`);
    const vues = repondre(s, { police_concours: 'L’écrit', ...voulu, stop: ['police_garde'] });
    if (s.current?.id === 'police_garde' || s.carriere?.ecole) return vues;
    verifie(canApply(s, 'police') === 'Le prochain concours a lieu l’an prochain.', 'recalé·e : pas de second concours la même année');
    ageUp(s); repondre(s);
  }
  return [];
}

function parcoursPolice() {
  console.log('\n# Employé qui découvre la police (§ 20.12, n° 3 et 4)');
  const s = vieAdulte(4242, 23);
  for (const r of s.relations) if (r.lien === 'enfant') r.vivant = false; // sans enfant : le cas parent est testé plus bas
  setCareer(s, 'caissier');
  const avant = jobTitle(s);
  concours(s);
  verifie(s.carriere?.id === 'police' && s.carriere.ecole === 1, `admis·e à ${s.age} ans : élève en école de police`);
  verifie(/^Élève gardien/.test(jobTitle(s)) && salary(s) === 1450, `titre « ${jobTitle(s)} », payé ${salary(s)} € par mois`);
  verifie(s.log.some((l) => l.txt.includes(`Tu quittes ton poste de ${avant}`)), `l'ancien poste (${avant}) est quitté et raconté`);
  verifie(!!role(s, 'formateur') && !!role(s, 'camarade'), 'un formateur et un camarade de promo');
  verifie(canApply(s, 'police') !== true, 'impossible de repasser le concours pendant l’école');
  const age0 = s.age;
  ageUp(s);
  const vues = repondre(s, { police_ecole: 'Viser la tête', police_affectation: 'La brigade de nuit', stop: ['police_premiere'] });
  verifie(!vues.some((id) => /^(mt_police|police_intervention|police_pot|police_bavure|corruption_flic|flic_)/.test(id)), 'aucune scène de service pendant l’école');
  verifie(vues.indexOf('police_ecole') >= 0 && vues.indexOf('police_ecole') < vues.indexOf('police_affectation'), `un an plus tard (${s.age} ans) : fin d’école puis affectation`);
  verifie(s.age === age0 + 1, 'l’école dure un an');
  const k = s.carriere;
  verifie(k.ecole === 0 && k.poste === 'nuit' && jobTitle(s) === (s.id.genre === 'f' ? 'Gardienne de la paix' : 'Gardien de la paix'), `affectation à la brigade de nuit, « ${jobTitle(s)} »`);
  const equipe = ['chefbrigade', 'binome', 'mentor', 'rival'].map((r) => role(s, r));
  verifie(equipe.every(Boolean), `équipe : ${equipe.map((r) => r && `${r.prenom} (${r.role})`).join(', ')}`);
  verifie(!!role(s, 'camarade', 'excollegue'), 'le camarade de promo devient un ancien collègue');
  verifie(s.current?.id === 'police_premiere' && s.current.txt.includes(role(s, 'binome').prenom), 'premier jour avec le binôme, nommé dans la scène');
  const rel0 = role(s, 'binome').rel;
  repondre(s, { police_premiere: 'Laisser' });
  verifie(role(s, 'binome').rel > rel0, `le binôme s’en souvient : affection ${rel0} → ${role(s, 'binome').rel}`);
  verifie(save(s) !== false && validerEtat(s) == null, 'sauvegarde valide');
  const l = load();
  verifie(l?.carriere?.poste === 'nuit' && l.carriere.ecole === 0, 'la sauvegarde rechargée garde le poste');
  // Quelques années de service : pas de retour à l'école, la carrière continue
  for (let i = 0; i < 4; i++) { ageUp(s); repondre(s); }
  verifie(s.carriere?.id !== 'police' || !s.carriere.ecole, `${s.age} ans : toujours en service (${jobTitle(s) || 'a quitté la police'})`);
}

function parcoursParent() {
  console.log('\n# Parent d’un enfant de 2 ans qui passe le concours (§ 20.3 et 20.12, n° 1)');
  const s = vieAdulte(777, 26);
  for (const r of s.relations) if (r.lien === 'enfant') r.vivant = false;
  const e = newPerson(s, 'enfant', { age: 2, rel: 80 }); s.relations.push(e);
  setCareer(s, 'commercial');
  concours(s);
  // Au moment du choix : ni couple, ni parents, ni argent
  for (const r of s.relations) if (['partenaire', 'conjoint', 'mere', 'pere'].includes(r.lien)) r.vivant = false;
  s.money = 0;
  verifie(s.current?.id === 'police_garde' && s.current.txt.includes(e.prenom), `admis·e : la scène de garde parle de ${e.prenom}, 2 ans`);
  const ch = choicesView(s), ok = ch.filter((x) => x.ok).map((x) => x.t);
  verifie(ok.length === 1 && /passer ton tour/.test(ok[0]), `seul, sans parents ni argent : seule issue « ${ok[0]} »`);
  verifie(ch.filter((x) => !x.ok).every((x) => x.h), 'les solutions impossibles disent pourquoi (' + ch.filter((x) => !x.ok).map((x) => x.h).join(' · ') + ')');
  repondre(s, { police_garde: 'passer ton tour' });
  verifie(s.carriere?.id !== 'police', `pas d’école sans solution de garde (${jobTitle(s) || 'sans emploi'})`);
  verifie(canApply(s, 'police') !== true, 'pas de second concours cette année');
  ageUp(s); repondre(s);
  s.money = 20000;
  concours(s);
  for (const r of s.relations) if (['partenaire', 'conjoint', 'mere', 'pere'].includes(r.lien)) r.vivant = false;
  repondre(s, { police_garde: 'nounou', stop: ['police_ecole'] });
  verifie(s.carriere?.ecole === 1 && s.carriere.garde === 'nounou' && s.money <= 11000, `l’an d’après : nounou payée (${s.money} € restants), école commencée`);
}

function ancienneSauvegarde() {
  console.log('\n# Ancienne sauvegarde : policier en poste avant ce lot');
  const s = vieAdulte(99, 30);
  setCareer(s, 'police');
  verifie(!s.carriere.ecole && /^Gardien/.test(jobTitle(s)), `titre conservé : ${jobTitle(s)}`);
  verifie(validerEtat(s) == null, 'état valide');
  ageUp(s);
  const vues = repondre(s);
  verifie(!vues.includes('police_affectation') && !vues.includes('police_ecole'), 'pas de retour à l’école');
}

const qui = process.argv[2] || 'police';
if (qui === 'police') { parcoursPolice(); parcoursParent(); ancienneSauvegarde(); }
console.log(`\n${etapes - fautes}/${etapes} vérifications réussies`);
if (fautes) process.exit(1);
