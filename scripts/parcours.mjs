// Parcours dirigés (docs/ROADMAP_REJOUABILITE_ET_DESTINS.md § 14.2, 18.23, 20.12) : des choix imposés, et l'état
// vérifié à chaque étape (âge, chronologie, statut, équipe, sauvegarde). Échoue au premier écart.
// node scripts/parcours.mjs [police]
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
let gen = Math.random;
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
Math.random = () => gen();
const { createLife, setCareer, jobTitle, salary, newPerson, apply } = await import('../src/engine/core.js');
const { presentNext } = await import('../src/engine/flow.js');
const { AFFAIRES } = await import('../src/data/affaires.js');
const { affairesLibres } = await import('../src/engine/enquete.js');
const { equipier } = await import('../src/engine/police.js');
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

// ---------- Enquêtes (§ 20.6) ----------
function policier(graine) {
  const s = vieAdulte(graine, 26);
  apply(s, { ecolePolice: 1 });
  apply(s, { affectation: 'quartier' });
  Object.assign(s, { queue: [], current: null, result: null });
  return s;
}
/** Ouvre une affaire précise (id, version), comme le ferait le tirage annuel. */
function ouvrir(s, id, v) {
  s.carriere.enq ??= { faites: [], resolue: 0, libre: 0, erreur: 0, nullite: 0, classee: 0 };
  s.carriere.affaire = { id, v, an: s.age, visites: 2, vus: [], lu: 0, piste: null, coord: null, preuve: 0, retour: 0 };
  s.queue = ['enq_signal'];
  presentNext(s);
}
const conf = (s) => s.relations.find((r) => r.vivant && r.role === 'chefbrigade')?.conf ?? 50;
/** Joue une affaire en suivant un plan : { prendre, voir: [...libellés], lire, piste, coord, decider, fin }. */
function jouer(s, plan) {
  const vues = [];
  let i = 0;
  for (let g = 0; busy(s) && g < 30; g++) {
    if (s.result) { continueResult(s); continue; }
    if (!s.current) break;
    const id = s.current.id;
    vues.push(id);
    if (!id.startsWith('enq_')) { const ch = choicesView(s).filter((x) => x.ok); choose(s, ch[0].i); continue; }
    const ch = choicesView(s).filter((x) => x.ok);
    const veut = { enq_signal: plan.prendre, enq_terrain: plan.voir?.[i], enq_analyse: plan.lire, enq_piste: plan.piste, enq_coord: plan.coord, enq_decision: plan.decider }[id] ?? plan.fin;
    const pris = (veut && ch.find((x) => x.t.includes(veut))) || (id === 'enq_terrain' ? ch.find((x) => x.t.includes('Rentrer')) : null) || ch[0];
    if (id === 'enq_terrain') i++;
    if (plan.stop === id && g > 0) return vues; // la scène de départ se joue toujours
    choose(s, pris.i);
  }
  return vues;
}

function parcoursEnquetes() {
  console.log('\n# Enquêtes : neuf étapes, plusieurs issues (§ 20.6)');
  // Versions : la vérité change d'une partie à l'autre
  verifie(Object.values(AFFAIRES).every((A) => A.versions[0].vrai !== A.versions[1].vrai), 'chaque affaire a deux versions avec deux vérités différentes');
  verifie(Object.values(AFFAIRES).every((A) => A.versions.every((V) => V.lectures.some((l) => !l[2]) && V.lectures.some((l) => l[2]))), 'chaque version a au moins une fausse piste et une vraie');

  // 1. Bonne lecture, bonne piste : résolue, le chef s'en souvient, l'écho arrive l'an d'après
  let s = policier(501);
  const c0 = conf(s), perf0 = s.carriere.perf;
  ouvrir(s, 'tilleuls', 0);
  verifie(s.current?.id === 'enq_signal' && s.current.txt.includes(s.relations.find((r) => r.role === 'chefbrigade').prenom), 'signalement et briefing par le chef, nommé');
  let vues = jouer(s, { prendre: 'La prendre avec', voir: ['caméra', 'voisin', 'victime'], lire: 'société de nettoyage', piste: 'nettoyage', coord: 'directement', decider: 'interpellation', stop: 'enq_fin_resolue' });
  const ordre = ['enq_signal', 'enq_terrain', 'enq_analyse', 'enq_piste', 'enq_coord', 'enq_decision', 'enq_fin_resolue'];
  verifie(ordre.every((e, j) => j === 0 || vues.indexOf(e) > vues.indexOf(ordre[j - 1])), `étapes dans l’ordre : ${[...new Set(vues)].join(' → ')}`);
  verifie(vues.filter((v) => v === 'enq_terrain').length === 3, 'avec le binôme : trois démarches de terrain');
  const textes = s.log.slice(-12).map((l) => l.txt).join(' ');
  verifie(textes.includes('22 h 08'), 'le témoignage de la caméra est raconté');
  jouer(s, { fin: 'Partager le mérite' });
  verifie(s.carriere.enq.resolue === 1 && !s.carriere.affaire && s.carriere.echo?.res === 'resolue', 'affaire résolue, dossier fermé, conséquence prévue pour l’an prochain');
  verifie(conf(s) > c0 && s.carriere.perf > perf0, `le chef fait davantage confiance (${c0} → ${conf(s)}), performance ${perf0} → ${s.carriere.perf}`);
  verifie(s.relations.find((r) => r.role === 'chefbrigade').souv?.some((x) => x.t.includes('Cambriolages')), 'le chef garde le souvenir de l’affaire');
  verifie(save(s) !== false && validerEtat(s) == null, 'sauvegarde valide après l’affaire');
  s.carriere.annees = 1;
  const r0 = Math.random; gen = mulberry32(9); // pas de nouvelle affaire tirée cette année-là n'empêche pas l'écho
  ageUp(s);
  vues = jouer(s, {});
  verifie(vues.includes('enq_echo_resolue') && !s.carriere.echo, `un an plus tard : la lettre de remerciement (${s.age} ans)`);
  void r0;

  // 2. Peu de démarches, fausse piste évidente : erreur, l'innocent, le chef recadre
  s = policier(502);
  ouvrir(s, 'tilleuls', 0);
  const c1 = conf(s);
  vues = jouer(s, { prendre: 'Prendre l’affaire', voir: ['gardienne', 'Rentrer'], lire: 'Morel', piste: 'Morel', coord: 'directement', decider: 'interpellation', stop: 'enq_fin_erreur' });
  verifie(s.current?.id === 'enq_fin_erreur' && s.current.txt.includes('était la mauvaise'), 'fausse piste suivie : erreur, la vérité tombe après');
  const lect = choicesView(s);
  void lect;
  verifie(conf(s) < c1 - 10, `le chef retire de la confiance (${c1} → ${conf(s)})`);
  jouer(s, { fin: 'Assumer' });
  verifie(s.carriere.enq.erreur === 1, 'erreur comptée dans le bilan');

  // 3. Les lectures dépendent des démarches faites
  s = policier(503);
  ouvrir(s, 'roussel', 1);
  jouer(s, { prendre: 'Prendre l’affaire', voir: ['voisine', 'Rentrer'], stop: 'enq_analyse' });
  const lu = choicesView(s).map((x) => x.t);
  verifie(lu.some((t) => t.includes('Dylan')) && !lu.some((t) => t.includes('neveu')), `sans les bonnes démarches, seule la fausse piste se lit (${lu.join(' | ')})`);

  // 4. Bonne piste au hasard, sans rien de solide : le parquet ne suit pas
  s = policier(504);
  ouvrir(s, 'roussel', 1);
  jouer(s, { prendre: 'Prendre l’affaire', voir: ['voisine', 'Rentrer'], lire: 'Rien ne colle', piste: 'neveu', coord: 'directement', decider: 'interpellation', stop: 'enq_fin_libre' });
  verifie(s.current?.id === 'enq_fin_libre', 'bonne piste sans preuve : suspect relâché');
  jouer(s, { fin: 'Garder' });
  s.carriere.annees = 1;
  ageUp(s); vues = jouer(s, {});
  verifie(vues.includes('enq_echo_libre'), 'l’an d’après, l’affaire ressort : tu avais vu juste');

  // 5. Bonne piste sans preuve, mais un autre service confirme : résolue
  s = policier(505);
  ouvrir(s, 'roussel', 1);
  jouer(s, { prendre: 'Prendre l’affaire', voir: ['voisine', 'Rentrer'], lire: 'Rien ne colle', piste: 'neveu', coord: 'vérification', decider: 'interpellation', stop: 'enq_fin_resolue' });
  verifie(s.current?.id === 'enq_fin_resolue', 'vérification par un autre service : la preuve qui manquait');

  // 6. Aveux forcés : résolue avec reproche, ou procédure annulée
  const issues = new Set();
  for (let g = 0; g < 12; g++) {
    s = policier(600 + g);
    ouvrir(s, 'samedi', 0);
    jouer(s, { prendre: 'Prendre l’affaire', voir: ['urgences', 'Rentrer'], lire: 'bleus', piste: 'mari', coord: 'directement', decider: 'aveux', stop: 'never' });
    issues.add(s.carriere.echo?.res);
  }
  verifie(issues.has('resolue') && issues.has('nullite'), `aveux forcés : ${[...issues].join(' ou ')}`);

  // 7. Classer une affaire de violences : elle revient l'année suivante
  s = policier(507);
  ouvrir(s, 'samedi', 0);
  jouer(s, { prendre: 'Prendre l’affaire', voir: ['victime', 'Rentrer'], lire: 'maladroite', piste: 'accident', coord: 'directement', decider: 'classer', fin: 'Passer' });
  s.carriere.annees = 1;
  ageUp(s);
  vues = [];
  for (let g = 0; busy(s) && g < 30; g++) { if (s.result) { continueResult(s); continue; } if (!s.current) break; vues.push(s.current.id); if (s.current.id === 'enq_echo_classee') { verifie(s.current.txt.includes('tuméfié'), 'classée à tort : elle revient, blessée, porter plainte'); } choose(s, choicesView(s).filter((x) => x.ok)[0].i); }
  verifie(vues.includes('enq_echo_classee'), 'la conséquence du classement arrive l’an d’après');

  // 8. Disparition : pas d'aveux possibles, libellés adaptés ; délai accordé une seule fois
  s = policier(508);
  ouvrir(s, 'ines', 0);
  jouer(s, { prendre: 'Prendre l’affaire', voir: ['amie', 'Rentrer'], lire: 'Lucas', piste: 'Lucas', coord: 'directement', stop: 'enq_decision' });
  let ch = choicesView(s).map((x) => x.t);
  verifie(!ch.some((t) => t.includes('aveux')) && ch.some((t) => t.includes('Lancer les recherches')), 'disparition : on lance des recherches, pas d’aveux');
  jouer(s, { decider: 'encore un peu de temps', voir: ['messages'], lire: 'adresse', piste: 'grand-père', stop: 'enq_decision' });
  ch = choicesView(s).map((x) => x.t);
  verifie(s.carriere.affaire.vus.includes('messages') && !ch.some((t) => t.includes('encore un peu')), 'un délai : une démarche de plus, puis il faut trancher');
  jouer(s, { decider: 'Lancer', stop: 'enq_fin_resolue' });
  verifie(s.current?.id === 'enq_fin_resolue' && s.current.txt.includes('Fécamp'), 'Inès retrouvée chez son grand-père');

  // 9. Affaire interne : seulement après trois ans ; accuser son rival à tort se paie
  s = policier(509);
  verifie(!affairesLibres(s).includes('scelles'), 'pas d’affaire interne la première année');
  s.carriere.annees = 3;
  verifie(affairesLibres(s).includes('scelles'), 'affaire interne possible après trois ans');
  ouvrir(s, 'scelles', 0);
  const riv = s.relations.find((r) => r.role === 'rival'), rr = riv.rel;
  verifie(s.current.ch?.length !== 0 && choicesView(s).length > 0, 'scène ouverte');
  jouer(s, { prendre: 'Prendre l’affaire', voir: ['Interroger', 'Rentrer'], lire: 'détourne', piste: riv.prenom, coord: 'directement', decider: 'interpellation', fin: 'Assumer' });
  verifie(riv.rel <= rr - 20, `${riv.prenom}, accusé à tort, ne l’oublie pas (${rr} → ${riv.rel})`);

  // 10. Dix ans de service au hasard : des affaires, aucune bloquée, aucune scène d'enquête hors police
  let ouvertes = 0, scenes = 0, ans = 0, ouverts = 0;
  for (const graine of [510, 520, 530, 540]) {
    s = policier(graine);
    for (let an = 0; an < 10 && s.vivant && s.carriere?.id === 'police'; an++) {
      ageUp(s); ans++;
      const v = repondre(s);
      ouvertes += v.filter((x) => x === 'enq_signal').length;
      scenes += v.filter((x) => x.startsWith('enq_')).length;
      if (validerEtat(s) != null) { verifie(false, `état invalide à ${s.age} ans : ${validerEtat(s)}`); break; }
    }
    if (s.carriere?.affaire) ouverts++;
  }
  verifie(ans >= 8 && ouvertes >= ans * 0.3 && !ouverts, `${ans} ans de service sur quatre vies : ${ouvertes} affaires, ${scenes} scènes d’enquête, aucun dossier resté ouvert`);
  const civil = vieAdulte(511, 30);
  setCareer(civil, 'caissier');
  let hors = 0;
  for (let an = 0; an < 5; an++) { ageUp(civil); hors += repondre(civil).filter((x) => x.startsWith('enq_')).length; }
  verifie(hors === 0, 'aucune scène d’enquête pour un caissier');
}

// ---------- Hiérarchie (§ 20.6 « Être reconnu », « Progression ») ----------
const { SPECIALITES } = await import('../src/data/specialites.js');
const sansAffaire = (s) => { s.carriere.enq ??= { faites: [], resolue: 0, libre: 0, erreur: 0, nullite: 0, classee: 0 }; s.carriere.enq.faites = Object.keys(AFFAIRES); };
const chefDe = (s) => s.relations.find((r) => r.vivant && r.lien === 'collegue' && r.role === 'chefbrigade');
/** Une année : répond aux scènes, renvoie les scènes vues et les choix proposés à l'entretien. */
function annee(s, voulu = {}) {
  ageUp(s);
  const vues = [], offerts = {};
  for (let g = 0; busy(s) && g < 40; g++) {
    if (s.result) { continueResult(s); continue; }
    if (!s.current) break;
    const id = s.current.id;
    vues.push(id);
    const ch = choicesView(s).filter((x) => x.ok);
    offerts[id] = ch.map((x) => x.t);
    const v = voulu[id];
    // Hors police, le test décline (une porte « buzz » ou un casting changerait le métier)
    const decline = !/^(pol_|enq_)/.test(id) && (ch.find((x) => /^Refuser/i.test(x.t)) || ch.find((x) => /^(Ignorer|Laisser|Non|Passer ton|Décliner|Rester)/i.test(x.t)));
    // Tentations de l'intégrité : par défaut, le test reste honnête (le parcours « integrite » teste l'autre voie)
    const honnete = /^(int|svc)_/.test(id) && ch.find((x) => /^(Refuser|Répondre|Reprendre|Lui trouver|Te taire|Garder|Rester|Accepter la sanction|Faire ton travail)/.test(x.t));
    const pris = (v && ch.find((x) => x.t.includes(v))) || honnete || decline || ch.find((x) => !/Démissionner|Tout plaquer|quitter|mutation|Rejoindre|Accepter le grade/i.test(x.t)) || ch[0];
    choose(s, pris.i);
  }
  return { vues, offerts };
}

function parcoursHierarchie() {
  console.log('\n# Hiérarchie : le chef évalue, propose, recadre (§ 20.6)');
  // 1. Jamais de promotion automatique : six ans, bonne performance, mais aucune affaire résolue
  let s = policier(701);
  sansAffaire(s);
  let evals = 0, grade = false;
  for (let an = 0; an < 6; an++) {
    s.carriere.perf = 70;
    const { vues, offerts } = annee(s);
    if (vues.includes('pol_eval')) evals++;
    if ((offerts.pol_eval || []).some((t) => t.includes('Accepter le grade'))) grade = true;
  }
  verifie(s.carriere.niveau === 0 && !grade, `six ans sans affaire résolue : toujours ${jobTitle(s)}, aucun grade proposé`);
  verifie(evals >= 5, `un entretien chaque année (${evals} en six ans)`);
  verifie(chefDe(s)?.trait, `le chef a un caractère (${chefDe(s)?.trait})`);

  // 2. Conditions réunies : le chef propose le grade, le joueur l'accepte
  s = policier(702);
  sansAffaire(s);
  Object.assign(s.carriere, { annees: 3, perf: 66 });
  s.carriere.enq.resolue = 1;
  chefDe(s).conf = 62;
  let r = annee(s, { pol_eval: 'Accepter le grade' });
  verifie(r.vues.includes('pol_eval') && s.carriere.niveau === 1, `trois ans, une affaire, la confiance du chef : ${jobTitle(s)}`);
  verifie(chefDe(s).souv?.some((x) => x.t.includes('sur sa proposition')), 'le chef se souvient de l’avoir proposé');
  verifie(s.log.slice(-15).some((l) => /Brigadi/.test(l.txt)), 'la promotion est racontée');

  // 3. Formation : refusée sans la confiance du chef, accordée avec
  s = policier(703); sansAffaire(s);
  chefDe(s).conf = 40; s.carriere.manq = 0;
  s.carriere.annees = 1;
  annee(s, { pol_eval: 'formation', pol_recadrage: 'seconde chance' });
  const refus = !s.carriere.form;
  chefDe(s).conf = 60;
  annee(s, { pol_eval: 'formation' });
  verifie(refus && s.carriere.form === 1, 'formation refusée à 40 de confiance, accordée à 60');

  // 4. Spécialités : conditions explicites, interlocuteur, affaires propres, dilemme
  s = policier(704); sansAffaire(s);
  Object.assign(s.carriere, { annees: 4, perf: 60 });
  s.carriere.enq.resolue = 1;
  s.stats.intel = 70; chefDe(s).conf = 62;
  r = annee(s, { pol_eval: 'spécialiser', pol_specialite: 'Rester' });
  const ouvertes = (r.offerts.pol_specialite || []).join(' | ');
  verifie(!s.carriere.spe && !ouvertes.includes('financière') && !ouvertes.includes('judiciaire'), `brigade financière fermée sans formation, PJ fermée avec une seule affaire résolue (ouvertes : ${ouvertes || 'aucune'})`);
  s.carriere.enq.resolue = 2; chefDe(s).conf = 66; delete s.carriere.integ; // l'année précédente ne doit pas peser ici
  integ(s).vus = ['int_rapport', 'int_proche', 'int_info', 'int_chiffres', 'int_scelles'];
  r = annee(s, { pol_eval: 'spécialiser', pol_specialite: 'police judiciaire' });
  const proposees = (r.offerts.pol_specialite || []).filter((t) => t.startsWith('Rejoindre'));
  verifie(s.carriere.spe === 'pj', `police judiciaire rejointe (proposées : ${proposees.join(', ')})`);
  verifie(!proposees.some((t) => t.includes('mineurs')), 'brigade des mineurs fermée sans affaire sensible bien menée');
  verifie(s.relations.some((x) => x.vivant && x.role === 'magistrat'), 'un juge d’instruction entre dans ta vie');
  s.carriere.enq.faites = Object.keys(AFFAIRES).filter((id) => id !== 'bijouterie' && id !== 'lilas');
  let vuesPJ = [];
  for (let an = 0; an < 4 && !vuesPJ.includes('pol_dil_pj'); an++) vuesPJ = vuesPJ.concat(annee(s).vues);
  verifie(vuesPJ.includes('pol_dil_pj'), 'le dilemme de la PJ arrive l’année suivante');
  verifie(s.carriere.enq.faites.includes('bijouterie') && !s.carriere.enq.faites.includes('lilas'), 'en PJ : l’affaire de la bijouterie, pas celle de la police de proximité');
  verifie(validerEtat(s) == null, 'sauvegarde valide avec une spécialité');

  // 5. Mineurs : ouverte seulement après une affaire sensible bien menée
  s = policier(705);
  ouvrir(s, 'samedi', 0);
  jouer(s, { prendre: 'Prendre l’affaire', voir: ['urgences', 'Rentrer'], lire: 'bleus', piste: 'mari', coord: 'directement', decider: 'interpellation', fin: 'Rentrer' });
  chefDe(s).conf = 60;
  verifie(s.carriere.enq.sensible === 1 && s.carriere.enq.resolue === 1, 'les cris du samedi bien menés : affaire sensible comptée');
  sansAffaire(s); s.carriere.annees = 1;
  r = annee(s, { pol_eval: 'spécialiser', pol_specialite: 'mineurs' });
  verifie(s.carriere.spe === 'mineurs' && s.relations.some((x) => x.vivant && x.role === 'educ'), 'brigade des mineurs, avec un éducateur ou une éducatrice');

  // 6. Manquements : le chef recadre ; la mutation change toute l'équipe
  s = policier(706); sansAffaire(s);
  Object.assign(s.carriere, { annees: 2, manq: 3, spe: 'proximite', speAn: s.age, dil: 1 });
  const ancien = chefDe(s);
  r = annee(s, { pol_recadrage: 'mutation' });
  verifie(r.vues.includes('pol_recadrage') && !r.vues.includes('pol_eval'), 'trois manquements : recadrage au lieu de l’entretien');
  const nouveau = chefDe(s);
  verifie(nouveau && nouveau !== ancien && ancien.lien === 'excollegue' && nouveau.trait, `mutation : nouveau chef (${nouveau?.prenom}, ${nouveau?.trait}), l’ancien devient un ancien collègue`);
  verifie(s.carriere.poste === 'loin' && !s.carriere.spe && !s.carriere.manq, 'nouveau poste, spécialité perdue, manquements effacés');

  // 7. Critique injuste : le chef te défend seulement s'il te fait confiance
  s = policier(707); chefDe(s).conf = 70;
  s.queue = ['pol_plainte']; presentNext(s);
  const defendu = s.current.txt.includes('Tu as fait ton travail');
  chefDe(s).conf = 40; Object.assign(s, { current: null }); s.queue = ['pol_plainte']; presentNext(s);
  verifie(defendu && s.current.txt.includes('Débrouille-toi'), 'vidéo coupée : défendu à 70 de confiance, lâché à 40');

  // 8. Le chef témoigne pour toi après une erreur, s'il te fait confiance
  s = policier(708); chefDe(s).conf = 80;
  s.carriere.echo = { id: 'tilleuls', v: 0, res: 'erreur', sus: 'morel', an: s.age - 1 };
  s.queue = ['enq_echo_erreur']; presentNext(s);
  verifie(s.current?.txt.includes('Une erreur, pas une faute'), 'convocation de l’inspection : le chef vient témoigner');

  // 9. Ancienne sauvegarde : policier en poste sans équipe
  s = vieAdulte(709, 32); setCareer(s, 'police'); s.carriere.annees = 4;
  sansAffaire(s);
  r = annee(s);
  verifie(s.carriere.poste === 'quartier' && chefDe(s)?.trait && ['binome', 'mentor', 'rival'].every((x) => s.relations.some((p) => p.vivant && p.role === x)), 'ancienne sauvegarde : commissariat, chef, binôme, ancien et rival');
  verifie(r.vues.includes('pol_eval') && validerEtat(s) == null, 'premier entretien, sauvegarde valide');
  verifie(Object.keys(SPECIALITES).length === 4, 'quatre spécialités');
}

// ---------- Intégrité (§ 20.7 « Corruption et policier ripou ») ----------
const { integ, decision, preuves } = await import('../src/engine/integrite.js');
const { conditionsGrade } = await import('../src/engine/hierarchie.js');
/** Présente une scène et choisit l'option dont le libellé contient `choix` ; renvoie les libellés proposés. */
function scene(s, id, choix) {
  Object.assign(s, { current: null, result: null }); s.queue = [id]; presentNext(s);
  if (s.current?.id !== id) return null;
  const ch = choicesView(s).filter((x) => x.ok);
  const pris = ch.find((x) => x.t.includes(choix));
  if (!pris) return ch.map((x) => x.t);
  choose(s, pris.i);
  for (let g = 0; s.result && g < 5; g++) continueResult(s);
  s.queue = []; s.current = null;
  return ch.map((x) => x.t);
}
const flic = (g) => { const s = policier(g); sansAffaire(s); Object.assign(s.carriere, { annees: 4, perf: 66 }); return s; };
const procedure = (s, motif) => { integ(s).igpn = { an: s.age - 1, motif, faux: !integ(s).fautes.length }; };

function parcoursIntegrite() {
  console.log('\n# Intégrité : soupçon, enquête, preuves, décision (§ 20.7)');
  // 1. Une faute ne se voit pas tout de suite
  let s = flic(801);
  const choix = scene(s, 'int_rapport', 'Signer');
  const I = integ(s);
  verifie(choix?.length === 3 && I.fautes.length === 1 && I.traces > 0 && s.carriere?.id === 'police', `compte rendu signé : une faute, des traces (${I.traces}), toujours en poste`);
  // 2. Les traces finissent par faire naître un soupçon
  I.traces = 80; let vu = false;
  for (let an = 0; an < 8 && !vu; an++) vu = annee(s, { int_igpn_soupcon: 'Nier' }).vues.includes('int_igpn_soupcon');
  verifie(vu && integ(s).igpn?.nie, 'des traces visibles : l’inspection convoque, simple soupçon');
  verifie(conditionsGrade(s)?.conds.some((c) => !c.ok && c.t.includes('enquête interne')), 'pas de grade pendant l’enquête interne');

  // 3. Une accusation n'est pas une culpabilité : l'innocent dénoncé est blanchi
  s = flic(802); const c0 = chefDe(s).conf;
  procedure(s, 'denonciation');
  let t = scene(s, 'int_igpn_soupcon', 'Répondre à tout');
  verifie(t && !t.some((x) => x.includes('reconnaître')), 'innocent : rien à reconnaître, rien à nier');
  verifie(decision(s) === 'blanchi', 'innocent dénoncé : décision « blanchi »');
  scene(s, 'int_igpn_decision', 'qui t’a dénoncé');
  verifie(s.carriere?.id === 'police' && !integ(s).igpn && chefDe(s).conf > c0 && !integ(s).sanction, 'blanchi : en poste, dossier blanc, le chef te fait davantage confiance');

  // 4. Coupable sans preuves suffisantes : classé, mais la faute continue de peser
  s = flic(803);
  apply(s, { faute: ['chiffres', 1] }); integ(s).traces = 20;
  procedure(s, 'chiffres'); scene(s, 'int_igpn_soupcon', 'avocat');
  verifie(decision(s) === 'doute' && preuves(s) < 35, `faute réelle, preuves faibles (${preuves(s)}) : classé au bénéfice du doute`);
  t = scene(s, 'int_igpn_decision', 'Reprendre');
  verifie(t.some((x) => x.includes('Tout reconnaître')) && integ(s).fautes.length === 1 && !integ(s).sanction, 'classé : on peut encore avouer, la faute reste au dossier caché');

  // 5. Des preuves : la sanction suit les faits ; les aveux l'adoucissent
  const fautif = (g, aveu) => { const x = flic(g); apply(x, { faute: ['scelles', 2, 1] }); apply(x, { faute: ['rapport', 2] }); integ(x).traces = 65; procedure(x, 'scelles'); scene(x, 'int_igpn_soupcon', aveu ? 'Tout reconnaître' : 'Nier'); return x; };
  s = fautif(804, false);
  const argent = s.money, d1 = decision(s);
  scene(s, 'int_igpn_decision', 'Accepter');
  verifie(d1 === 'suspension' && s.money < argent && s.carriere?.id === 'police', `deux fautes, preuves solides, nié : suspension sans salaire (${argent - s.money} €)`);
  verifie(conditionsGrade(s)?.conds.some((c) => !c.ok && c.t.startsWith('Sanction')), 'sanction récente : pas de grade avant trois ans');
  vu = false; for (let an = 0; an < 3 && !vu; an++) vu = annee(s).vues.includes('int_reparer');
  verifie(vu, 'après la sanction : le temps de se reconstruire');
  s = fautif(805, true);
  verifie(decision(s) === 'blame', 'mêmes fautes, avouées : un blâme au lieu de la suspension');

  // 6. S'enfoncer : argent, preuves accablantes, déni → révocation et poursuites
  s = flic(806);
  apply(s, { faute: ['enveloppe', 3, 1] }); apply(s, { faute: ['enveloppe', 2, 1] }); integ(s).traces = 95;
  procedure(s, 'enveloppe'); scene(s, 'int_igpn_soupcon', 'Nier');
  verifie(decision(s) === 'poursuites', 'enveloppes répétées, preuves accablantes, nié : poursuites');
  scene(s, 'int_igpn_decision', 'Accepter');
  verifie(!s.carriere && s.justice.pending?.motif === 'Corruption passive', 'révoqué{e}, puis jugé{e} : le procès suit');

  // 7. Chantage : refuser, c'est être dénoncé ; se dénoncer, c'est avouer
  s = flic(807);
  scene(s, 'int_info', 'Prendre l’argent');
  verifie(integ(s).tenu && integ(s).fautes[0]?.argent && s.money > 0, 'une info vendue : quelqu’un te tient');
  scene(s, 'int_chantage', 'Refuser');
  verifie(integ(s).igpn?.motif === 'chantage' && integ(s).temoin, 'chantage refusé : la photo arrive à l’inspection');
  s = flic(808); scene(s, 'int_info', 'Prendre l’argent'); scene(s, 'int_chantage', 'toi-même');
  verifie(integ(s).igpn?.aveu && !integ(s).tenu, 'se dénoncer soi-même : la procédure s’ouvre avec les aveux, le chantage tombe');

  // 8. Signaler : le prix dépend du chef et des collègues
  s = flic(809); chefDe(s).trait = 'exigeant'; let cf = chefDe(s).conf, bi = equipier(s, 'binome').rel;
  scene(s, 'int_rapport', 'signaler');
  verifie(chefDe(s).conf > cf && equipier(s, 'binome').rel < bi - 20 && integ(s).signal === 1, 'signaler le binôme : un chef exigeant approuve, le binôme ne pardonne pas');
  s = flic(810); chefDe(s).trait = 'carriere'; cf = chefDe(s).conf;
  scene(s, 'int_rapport', 'signaler');
  verifie(chefDe(s).conf < cf, 'avec un chef soucieux de son image, signaler coûte sa confiance');
  // 9. Le silence pèse ; le lanceur d'alerte ; l'intégrité reconnue
  s = flic(811); scene(s, 'int_scelles', 'Te taire');
  vu = false; for (let an = 0; an < 10 && !vu; an++) vu = annee(s).vues.includes('int_remords');
  verifie(vu, 'le silence revient, des années plus tard');
  s = flic(812); scene(s, 'int_scelles', 'journaliste');
  vu = false; for (let an = 0; an < 3 && !vu; an++) vu = annee(s, { int_lanceur: 'visage' }).vues.includes('int_lanceur');
  verifie(vu && integ(s).signal >= 1, 'lanceur d’alerte : l’article sort, tu témoignes');
  s = flic(813); integ(s).signal = 2;
  verifie(annee(s).vues.includes('int_reconnu'), 'deux signalements, aucune faute : la direction te propose d’être référent');
  // 10. Les anciennes scènes passent par l'inspection pour un policier affecté
  s = flic(814); scene(s, 'police_pot_de_vin', 'Prendre');
  verifie(s.carriere?.id === 'police' && integ(s).fautes.length === 1 && !s.justice.pending, 'pot-de-vin d’un policier affecté : une faute, pas une arrestation tirée au sort');
  verifie(validerEtat(s) == null, 'sauvegarde valide avec une procédure et des fautes');
  // 11. En simulation : des tentations, et pas que des chutes
  let tent = 0, procs = 0;
  for (let g = 0; g < 6; g++) { const x = flic(820 + g); for (let an = 0; an < 12 && x.carriere?.id === 'police'; an++) { const v = annee(x).vues; tent += v.filter((id) => /^int_(rapport|proche|info|chiffres|scelles)$/.test(id)).length; procs += v.includes('int_igpn_soupcon'); } }
  verifie(tent >= 6, `six carrières de douze ans : ${tent} tentations, ${procs} procédures`);
}

// ---------- Vie du service (§ 20.8) ----------
const { svc } = await import('../src/engine/service.js');
const membre = (s, r) => s.relations.find((p) => p.vivant && p.lien === 'collegue' && p.role === r);
function parcoursService() {
  console.log('\n# Vie du service : une équipe qui vit (§ 20.8)');
  // 1. Le noyau complet, y compris pour une ancienne sauvegarde
  let s = flic(901);
  annee(s);
  verifie(['chefbrigade', 'binome', 'mentor', 'rival', 'admin', 'voisin'].every((r) => membre(s, r)) && svc(s).rituel, `noyau complet : chef, binôme, ancien, rival, secrétaire, chef de la BAC ; rituel « ${svc(s).rituel} »`);
  verifie(membre(s, 'recrue'), 'quatre ans de service : une recrue à former');
  verifie(validerEtat(s) == null, 'sauvegarde valide');

  // 2. Chaque collègue a son parcours
  const evt = (s, id, qui, choix) => { const r = membre(s, qui); svc(s).evt = { id: r.id, type: id }; scene(s, id, choix); return r; };
  s = flic(902); annee(s);
  const m = membre(s, 'mentor'); m.rel = 85;
  evt(s, 'svc_retraite', 'mentor', 'discours');
  verifie(m.lien === 'ami' && !membre(s, 'mentor'), `retraite de ${m.prenom}, devenu${m.genre === 'f' ? 'e' : ''} un ami proche (lien « ami »)`);
  const c = membre(s, 'chefbrigade'); c.conf = 80;
  evt(s, 'svc_nouveau_chef', 'chefbrigade', 'Remercier');
  const n = membre(s, 'chefbrigade');
  verifie(n && n !== c && n.trait && n.conf === 65 && c.lien === 'excollegue', `changement de chef : ${n?.prenom} (${n?.trait}), confiance de départ 65 grâce au mot de l’ancien`);
  const b = evt(s, 'svc_blesse', 'binome', 'hôpital');
  verifie(b.blesse === s.age && b.rel > 60, 'binôme blessé en intervention : tu passes à l’hôpital');
  s.age += 1; b.rel = 90;
  const rc = membre(s, 'recrue');
  evt(s, 'svc_retour', 'binome', 'accueillir');
  verifie(svc(s).evt.quitte ? membre(s, 'binome') === rc : b.lien === 'collegue' && !b.blesse, svc(s).evt.quitte ? 'le binôme démissionne : la recrue formée devient ton binôme' : 'le binôme revient au service');
  const rv = membre(s, 'rival'), vo = membre(s, 'voisin');
  evt(s, 'svc_rival_promu', 'rival', 'Féliciter');
  verifie(rv.role === 'voisin' && vo.lien === 'excollegue' && rv.rel > 40, 'le rival prend la tête de la BAC ; tes félicitations changent votre relation');
  s = flic(903); annee(s); const r2 = membre(s, 'rival'); r2.rel = 20;
  evt(s, 'svc_disgrace', 'rival', 'cartons');
  verifie(r2.lien === 'excollegue' && r2.rel >= 40 && svc(s).journal.some((j) => j.t.includes('disgrâce')), 'disgrâce du rival : muté d’office, et tu l’aides à porter ses cartons');
  const bi = membre(s, 'binome'); bi.depuis = s.age - 7;
  evt(s, 'svc_depart', 'binome', 'raconter');
  verifie(bi.lien !== 'collegue' && membre(s, 'binome') && membre(s, 'binome') !== bi, 'mutation du binôme : pot de départ, un nouveau binôme arrive');

  // 3. Les collègues vivent sans qu'on le leur demande
  let vues = new Set(), journal = 0;
  for (let g = 0; g < 8; g++) { const x = flic(910 + g); for (let an = 0; an < 15 && x.carriere?.id === 'police'; an++) annee(x).vues.forEach((v) => vues.add(v)); journal += svc(x).journal.length; }
  const svcVues = [...vues].filter((v) => v.startsWith('svc_'));
  verifie(svcVues.length >= 10, `huit carrières de quinze ans : ${svcVues.length} scènes de service différentes (${svcVues.join(', ')})`);
  verifie(journal >= 8 && vues.has('svc_retraite'), `les collègues ont leur parcours : ${journal} événements dans les journaux du service`);
  // 4. La mémoire : le briefing cite ta première affaire ; la célébration rappelle le rituel
  s = flic(904); annee(s); s.carriere.enq.faites = ['tilleuls']; s.carriere.enq.resolue = 1;
  s.queue = ['svc_briefing']; Object.assign(s, { current: null, result: null }); presentNext(s);
  verifie(s.current?.txt.includes(AFFAIRES.tilleuls.titre), 'briefing : le chef cite ta première affaire devant les nouveaux');
  s.current = null; s.queue = ['svc_celebration']; presentNext(s);
  verifie(s.current?.txt.includes(RITUELS[svc(s).rituel].fete), 'célébration : le rituel du commissariat revient');
}
const { RITUELS } = await import('../src/engine/service.js');

const qui = process.argv[2] || 'tout';
if (['police', 'tout'].includes(qui)) { parcoursPolice(); parcoursParent(); ancienneSauvegarde(); }
if (['enquetes', 'tout'].includes(qui)) parcoursEnquetes();
if (['hierarchie', 'tout'].includes(qui)) parcoursHierarchie();
if (['integrite', 'tout'].includes(qui)) parcoursIntegrite();
if (['service', 'tout'].includes(qui)) parcoursService();
console.log(`\n${etapes - fautes}/${etapes} vérifications réussies`);
if (fautes) process.exit(1);
