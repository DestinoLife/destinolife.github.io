import { rnd, pick, chance, clamp, euros, ans } from './rng.js';
import { CAREERS, dipRank } from '../data/careers.js';
import { feminin, roleNom } from '../data/metiers.js';
import { nameFor, surnameFor, MILIEUX } from '../data/identity.js';
import { randomLook, childLook } from '../data/look.js';
import { LIENS_V10 } from '../data/npc.js';
import { DESTINS } from '../data/destins.js';

export const STATS = ['bonheur', 'sante', 'intel', 'apparence', 'forme', 'art', 'crime', 'charisme', 'reputation', 'karma', 'notoriete'];
export const isF = (s) => s.id.genre === 'f';
export const g = (s, h, f) => (isF(s) ? f : h);

// ---------- Texte ----------
// {cle} -> valeur de s.tmp / s.mem, {€cle} -> montant formaté, {e} -> accord féminin, {a|b} -> masculin|féminin.
export function tpl(str, s) {
  if (typeof str === 'function') str = str(s);
  if (!str) return '';
  const ctx = { prenom: s.id.prenom, nom: s.id.nom, ville: s.id.ville, pays: s.id.pays, ...s.mem, ...s.tmp };
  str = str.replace(/\{(€?)(\w+)\}/g, (m, eur, k) => {
    if (k === 'e' || !(k in ctx) || ctx[k] == null || typeof ctx[k] === 'object') return m;
    return eur ? euros(ctx[k]) : String(ctx[k]);
  });
  const f = isF(s);
  return str.replace(/\{e\}/g, f ? 'e' : '').replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (f ? b : a));
}

export function addLog(s, txt) {
  const t = tpl(txt, s);
  if (!t) return;
  s.log.push({ age: s.age, txt: t });
  if (s.log.length > 500) s.log.splice(0, s.log.length - 500);
}

// ---------- Relations ----------
export const LIENS = {
  mere: ['Mère', 'Mère'], pere: ['Père', 'Père'], fratrie: ['Frère', 'Sœur'], ami: ['Ami', 'Amie'],
  partenaire: ['Copain', 'Copine'], conjoint: ['Mari', 'Femme'], enfant: ['Fils', 'Fille'], ex: ['Ex', 'Ex'], ...LIENS_V10,
};
export const lienNom = (r) => (r.role && roleNom(r)) || (LIENS[r.lien] || ['Proche', 'Proche'])[r.genre === 'f' ? 1 : 0];

function uniqueName(s, origine, genre) {
  const used = new Set([s.id.prenom, ...s.relations.map((r) => r.prenom)]);
  for (let i = 0; i < 25; i++) {
    const n = nameFor(i < 15 ? origine : pick(['france', 'maghreb', 'portugal', 'afrique_ouest', 'asie']), genre);
    if (!used.has(n)) return n;
  }
  return nameFor(origine, genre) + ' ' + String.fromCharCode(65 + rnd(0, 25)) + '.';
}

export function newPerson(s, lien, o = {}) {
  const genre = o.genre || pick(['h', 'f']);
  const origine = o.origine || s.id.origine;
  return {
    id: s.uid++, lien, genre,
    prenom: o.prenom || uniqueName(s, origine, genre),
    nom: o.nom || (['mere', 'pere', 'fratrie', 'enfant', 'petitenfant'].includes(lien) ? s.id.nom : surnameFor(origine)),
    age: o.age ?? s.age, rel: o.rel ?? rnd(55, 85), conf: o.conf ?? rnd(40, 70), vivant: true, depuis: s.age,
    look: o.look || randomLook(genre, origine),
  };
}
export const partnerOf = (s) => s.relations.find((r) => r.vivant && (r.lien === 'partenaire' || r.lien === 'conjoint'));
export const bestFriend = (s) => s.relations.filter((r) => r.vivant && r.lien === 'ami').sort((a, b) => b.rel - a.rel)[0];
export const childrenOf = (s) => s.relations.filter((r) => r.lien === 'enfant');
export const parentsOf = (s) => s.relations.filter((r) => r.vivant && (r.lien === 'mere' || r.lien === 'pere'));
export const partnerGenre = (s) => (s.id.attirance === 'hf' ? pick(['h', 'f']) : s.id.attirance || (isF(s) ? 'h' : 'f'));

export function ensureFriend(s) {
  let f = bestFriend(s);
  if (!f) {
    f = newPerson(s, 'ami', { genre: chance(0.7) ? s.id.genre : undefined, age: s.age + rnd(-1, 2) });
    s.relations.push(f);
  }
  return f;
}

function relDelta(s, lien, d) {
  let list;
  if (lien === 'ami') list = [bestFriend(s)];
  else if (lien === 'partenaire') list = [partnerOf(s)];
  else if (lien === 'parents') list = parentsOf(s);
  else list = s.relations.filter((r) => r.vivant && r.lien === lien);
  list.filter(Boolean).forEach((r) => (r.rel = clamp(r.rel + d)));
}

function birth(s) {
  const p = partnerOf(s);
  const genre = pick(['h', 'f']);
  const look = childLook(s.look, p?.look, genre);
  const kid = newPerson(s, 'enfant', { genre, age: 0, rel: 90, look, nom: s.id.nom });
  s.relations.push(kid);
  s.tmp.bebe = kid.prenom;
  addLog(s, `Naissance de ${genre === 'f' ? 'ta fille' : 'ton fils'}, ${kid.prenom}.`);
}

// ---------- Carrière ----------
export const career = (s) => (s.carriere ? CAREERS[s.carriere.id] : null);
// Intitulé d'un échelon, accordé au genre
export const titreMetier = (id, n, genre) => (genre === 'f' ? feminin(CAREERS[id].niveaux[n][0]) : CAREERS[id].niveaux[n][0]);
export const jobTitle = (s) => (!s.carriere ? null : s.carriere.ecole ? (s.id.genre === 'f' ? 'Élève gardienne de la paix' : 'Élève gardien de la paix') : titreMetier(s.carriere.id, s.carriere.niveau, s.id.genre));
// Salaire de la grille × multiplicateur du contrat (taille de l'employeur, négociations, voie choisie)
export const SALAIRE_ELEVE = 1450; // élève en école de police : payé, mais moins qu'un titulaire
export const salary = (s) => (s.carriere?.ecole ? SALAIRE_ELEVE : s.carriere ? Math.round(career(s).niveaux[s.carriere.niveau][1] * (s.carriere.mult || 1) * primeRenom(s)) : 0);
// Un nom reconnu dans le métier se paie : +5 % par palier de renom (sauf élus et régime)
export const primeRenom = (s) => (s.carriere && career(s).cat !== 'politique' ? 1 + Math.floor((s.renoms?.[s.carriere.id] || 0) / 25) * 0.05 : 1);

// Modules qui réagissent à un changement de métier (employeur, collègues…) sans import circulaire
export const careerHooks = [];
export function setCareer(s, id, o = {}) {
  if (!id) {
    if (s.carriere) addLog(s, `Tu quittes ton poste de ${jobTitle(s)}.`);
    s.carriere = null;
    careerHooks.forEach((f) => f(s, null));
    return;
  }
  if (!CAREERS[id]) return console.warn('Carrière inconnue', id);
  s.carriere = { id, niveau: 0, annees: 0, perf: 55, mult: 1, ...o };
  careerHooks.forEach((f) => f(s, id));
  addLog(s, `Nouveau départ : ${jobTitle(s)}${s.carriere.emp ? ` chez ${s.carriere.emp.nom}` : ''}.`);
}

export function changeLevel(s, d) {
  if (!s.carriere) return;
  const max = career(s).niveaux.length - 1;
  const n = clamp(s.carriere.niveau + d, 0, max);
  if (n === s.carriere.niveau) return;
  s.carriere.niveau = n;
  if (career(s).fame) s.stats.notoriete = Math.max(s.stats.notoriete, career(s).fame[n]);
  addLog(s, d > 0 ? `Promotion : ${jobTitle(s)}.` : `Rétrogradation : ${jobTitle(s)}.`);
}

export function giveDiploma(s, d) {
  if (dipRank(d) > dipRank(s.etudes.niveau)) s.etudes.niveau = d;
}

// ---------- Justice ----------
// Chantier Crime et justice : niveau de recherche = le dossier d'enquête le plus lourd (voir engine/justice.js)
export const niveauRecherche = (s) => Math.min(5, Math.ceil(Math.max(0, ...(s.justice.dossiers || []).map((d) => d.pr)) / 20));
/** Le dossier jugé est clos ; les autres enquêtes continuent. */
export function classerDossier(s, motif) {
  const j = s.justice;
  if (Array.isArray(j.dossiers)) j.dossiers = j.dossiers.filter((d) => d.m !== motif);
  j.recherche = Array.isArray(j.dossiers) ? niveauRecherche(s) : 0;
  j.motif = j.recherche ? j.dossiers.reduce((a, d) => (d.pr > a.pr ? d : a)).m : null;
}
export function arrest(s, { motif, peine }) {
  if (!s.vivant) return;
  // Mineur : garde à vue, puis le juge des enfants (jamais le tribunal correctionnel)
  if (s.age < 18) {
    s.justice.pending = { motif, peine: peine[1] <= 0 ? [0, 0] : peine };
    if (!s.queue.includes('juge_enfants')) s.queue.unshift('juge_enfants');
    addLog(s, `Garde à vue pour ${motif.toLowerCase()}. Tes parents viennent te chercher au commissariat.`);
    return;
  }
  if (peine[1] <= 0) {
    s.justice.casier.push({ age: s.age, motif, peine: 'Amende' });
    s.money -= 300;
    s.justice.recherche = Math.max(0, s.justice.recherche - 1);
    addLog(s, `Garde à vue pour ${motif.toLowerCase()}. Amende de 300 €.`);
    return;
  }
  s.justice.pending = { motif, peine };
  if (!s.queue.includes('proces')) s.queue.unshift('proces');
  addLog(s, `Arrêté{e} pour ${motif.toLowerCase()}.`);
}

export function condamne(s, factor) {
  const p = s.justice.pending;
  if (!p) return;
  const y = Math.max(0, Math.round(rnd(p.peine[0], p.peine[1]) * factor));
  s.justice.pending = null;
  classerDossier(s, p.motif);
  delete s.flags.cavale;
  s.justice.casier.push({ age: s.age, motif: p.motif, peine: y > 0 ? `${y} an${y > 1 ? 's' : ''} ferme` : 'Sursis' });
  // Crime et justice : condamné pour la mort d'un parent, on ne peut plus en hériter ; la famille ne pardonne pas
  if (/meurtre|assassinat|homicide/i.test(p.motif)) {
    if (s.justice.heritage?.motif === p.motif) { s.justice.heritage = null; addLog(s, 'Déclaré{e} indigne de succéder : l’héritage est perdu.'); }
    for (const r of s.relations) if (r.vivant && ['mere', 'pere', 'fratrie', 'enfant', 'grandparent', 'partenaire', 'conjoint'].includes(r.lien)) r.rel = clamp(r.rel - 35);
  }
  if (y <= 0) {
    s.tmp.verdict = 'Condamné{e} avec sursis. Tu ressors libre, mais ton casier est marqué.';
    addLog(s, `Condamné{e} avec sursis pour ${p.motif.toLowerCase()}.`);
    return;
  }
  s.justice.prison = y;
  s.justice.peineTotale = y;
  // Saisie des avoirs criminels (AGRASC) : tout le liquide et 30 % du compte sont confisqués
  if (/stup|blanchi|trafic|importation|fraude|escroquerie|braquage/i.test(p.motif) && (s.sale > 0 || s.money > 20000)) {
    const compte = Math.round(Math.max(0, s.money) * 0.3);
    const saisie = (s.sale || 0) + compte;
    if (saisie > 0) {
      s.money -= compte;
      s.sale = 0;
      addLog(s, `Saisie des avoirs criminels : ${euros(saisie)} confisqués par la justice.`);
      s.tmp.saisie = saisie;
    }
  }
  s.lieu = null;
  if (s.carriere && career(s).cat !== 'crime') setCareer(s, null);
  if (partnerOf(s) && chance(0.35)) {
    partnerOf(s).lien = 'ex';
    addLog(s, 'Ton couple ne survit pas à la condamnation.');
  }
  s.tmp.verdict = `Condamné{e} à ${y} an${y > 1 ? 's' : ''} de prison ferme.`;
  addLog(s, `Condamné{e} à ${y} an${y > 1 ? 's' : ''} de prison pour ${p.motif.toLowerCase()}.`);
}

function acquitte(s) {
  const m = s.justice.pending?.motif;
  s.justice.pending = null;
  classerDossier(s, m);
  s.tmp.verdict = 'Relaxé{e} ! Tu sors du tribunal libre.';
  addLog(s, 'Relaxé{e} par le tribunal.');
}

export function die(s, cause) {
  if (!s.vivant) return;
  s.vivant = false;
  s.mort = { age: s.age, cause: tpl(cause, s), t: s.t };
  s.queue = [];
  addLog(s, `Décès à ${ans(s.age)} : ${cause}.`);
}

// ---------- Effets ----------
const FX = {
  money: (s, v) => (s.money += Math.round(v)),
  log: (s, v) => addLog(s, v),
  recherche: (s, v) => (s.justice.recherche = clamp(s.justice.recherche + v, 0, 5)),
  motif: (s, v) => (s.justice.motif = v),
  casier: (s, v) => v && s.justice.casier.push({ age: s.age, motif: v, peine: 'Mention' }),
  arrest: (s, v) => arrest(s, v),
  condamne: (s, v) => condamne(s, v),
  acquitte: (s) => acquitte(s),
  prisonAdd: (s, v) => {
    if (!Number.isFinite(v) || (s.flags.perpetuite && v < 0)) return;
    s.justice.prison = Math.max(0, s.justice.prison + v);
    s.justice.peineTotale = (s.justice.peineTotale || 0) + v;
  },
  evade: (s) => {
    if (s.flags.perpetuite) return addLog(s, 'Hitman te surveille : l’évasion échoue avant même de commencer.');
    s.flags.evade_prison = true;
    s.justice.prison = 0;
    s.justice.recherche = 5;
    s.justice.motif = 'Évasion';
    // Un vrai dossier : la police te cherche pendant des années, pas seulement le temps d'une saison
    (s.justice.dossiers ??= []).push({ m: 'Évasion', pe: [1, 3], pr: 100, a: s.age, n: 1 });
    s.flags.cavale = true;
    s.lieu = 'rue';
    if (s.carriere && career(s).cat !== 'crime') setCareer(s, null); // un évadé ne retourne pas au bureau
    addLog(s, 'Évadé{e} de prison. Tu es en cavale.');
  },
  // Prendre la fuite en France : plus de bureau ni de patron (le milieu, lui, continue)
  flag: (s, v) => [].concat(v).forEach((f) => { s.flags[f] = true; if (f === 'cavale' && s.carriere && career(s).cat !== 'crime') setCareer(s, null); }),
  unflag: (s, v) => [].concat(v).forEach((f) => delete s.flags[f]),
  job: (s, v) => setCareer(s, v),
  jobLvl: (s, v) => changeLevel(s, v),
  perf: (s, v) => s.carriere && (s.carriere.perf = clamp(s.carriere.perf + v)),
  logement: (s, v) => {
    s.logement = v;
    s.chezParents = false;
    s.proprio = false;
  },
  chezParents: (s, v) => {
    s.chezParents = v;
    if (v) {
      s.logement = s.logementFamille;
      s.proprio = false;
    }
  },
  lieu: (s, v) => (s.lieu = v),
  statut: (s, v) => {
    s.id.statut = v;
    addLog(s, { titre: 'Tu obtiens un titre de séjour.', naturalise: 'Tu obtiens la nationalité française.', sans_papiers: 'Tu es désormais sans papiers.' }[v] || '');
  },
  diplome: (s, v) => giveDiploma(s, v),
  etudes: (s, v) => {
    s.etudes.cursus = v.cursus;
    s.etudes.reste = v.reste;
  },
  rel: (s, v) => relDelta(s, v.lien, v.d),
  addRel: (s, v) => s.relations.push(newPerson(s, v.lien, v)),
  couple: (s) => {
    const c = s.tmp.candidat;
    if (!c) return;
    c.lien = 'partenaire';
    c.depuis = s.age;
    c.rel = rnd(65, 85);
    s.relations.push(c);
    addLog(s, `Tu es en couple avec ${c.prenom}.`);
  },
  marier: (s) => {
    const p = partnerOf(s);
    if (!p) return;
    p.lien = 'conjoint';
    p.rel = clamp(p.rel + 15);
    addLog(s, `Mariage avec ${p.prenom}.`);
  },
  enfant: (s) => birth(s),
  rupture: (s) => {
    const p = partnerOf(s);
    if (!p) return;
    addLog(s, `Séparation avec ${p.prenom}.`);
    p.lien = 'ex';
    p.rel = 20;
  },
  mort: (s, v) => die(s, v),
  queue: (s, v) => s.queue.unshift(...[].concat(v)),
  energie: (s, v) => (s.energie = Math.max(0, s.energie + v)),
  expulse: (s) => {
    s.id.ville = s.id.pays;
    s.id.statut = 'au_pays';
    s.logement = 'pays';
    s.chezParents = false;
    s.justice.recherche = 0;
    if (s.carriere && career(s).cat !== 'sport') setCareer(s, null);
    addLog(s, 'Retour au pays : {pays}.');
  },
  sms: (s, v) => {
    s.phone.msgs.push({ from: tpl(v.from, s), role: v.role || '', txt: tpl(v.txt, s), age: s.age, t: s.t, read: true, ...(Number.isInteger(v.rid) ? { rid: v.rid } : {}) });
  },
  // Argent sale : la somme, versée par « money » juste avant dans le même effet, part en liquide (hors compte)
  sale: (s, v) => {
    if (v > 0) {
      s.money -= v;
      s.sale += v;
    } else s.sale = Math.max(0, s.sale + v);
  },
  avec: (s, v) => (s.avec = [].concat(v)),
  securite: (s, v) => (s.securite = Math.max(0, s.securite + v)),
  cavaleFin: (s) => {
    s.cavale = null;
    delete s.flags.cavale;
  },
  revenir: (s, v) => {
    s.id.ville = s.id.villeCible;
    s.id.statut = v;
    s.logement = 'bidonville';
    s.chezParents = false;
    addLog(s, 'Tu reviens en France, à {ville}.');
  },
};

// Permet à d'autres modules (économie) d'ajouter des effets sans import circulaire.
const EXTRA_FX = {};
export const registerFx = (k, fn) => (EXTRA_FX[k] = fn);

// Hitman : condamnation à perpétuité et saisie de tous les avoirs du tricheur.
export function hitmanSanction(s, raison) {
  const premiere = !s.hitman;
  s.hitman = { raison, age: s.age, n: (s.hitman?.n || 0) + 1 };
  s.money = 0;
  s.sale = 0;
  s.bourse = 0;
  s.biens = [];
  s.business = [];
  if (s.banque) {
    s.banque.epargne = 0;
    s.banque.enfants = {};
  }
  for (const k of Object.keys(s.stats || {})) s.stats[k] = Number.isFinite(s.stats[k]) ? clamp(s.stats[k]) : 50;
  if (!Number.isFinite(s.age) || s.age < 0 || s.age > 130) s.age = 30;
  s.justice.prison = 999;
  s.justice.peineTotale = 999;
  s.justice.pending = null;
  s.justice.recherche = 0;
  s.justice.motif = null;
  if (premiere) s.justice.casier.push({ age: s.age, motif: 'Triche détectée par Hitman', peine: 'Perpétuité' });
  s.flags.perpetuite = true;
  delete s.flags.cavale;
  s.cavale = null;
  s.voyage = null;
  s.lieu = null;
  s.queue = [];
  s.current = null;
  s.result = null;
  if (s.carriere) apply(s, { job: null });
  if (premiere) addLog(s, `Hitman t’a détecté (${raison}). Tous tes avoirs sont saisis. Condamné{e} à la réclusion criminelle à perpétuité.`);
}

// Karma : facile à gagner quand il est bas, lent à monter quand il est haut ; un faux pas coûte plus cher à qui a bonne conscience
export function bougerKarma(s, v) {
  const k = s.stats.karma;
  const f = v > 0 ? (k <= 50 ? 1 : Math.max(0.15, 1 - (k - 50) / 40)) : k > 70 ? 1.3 : 1;
  const d = Math.abs(v) * f;
  const n = Math.floor(d) + (chance(d % 1) ? 1 : 0);
  s.stats.karma = clamp(k + Math.sign(v) * n);
}

export function apply(s, fx) {
  if (!fx) return;
  if (typeof fx === 'function') {
    const r = fx(s);
    if (r && typeof r === 'object') apply(s, r);
    return;
  }
  for (const [k, v] of Object.entries(fx)) {
    if (!s.vivant && k !== 'log') break;
    if (FX[k]) FX[k](s, v);
    else if (k === 'karma') bougerKarma(s, v);
    else if (STATS.includes(k)) {
      s.stats[k] = clamp(s.stats[k] + v);
      if (k === 'sante' && v <= -10) s.blessure = s.age;
    }
    else if (EXTRA_FX[k]) EXTRA_FX[k](s, v);
    else console.warn('Effet inconnu :', k);
  }
}

// ---------- Création d'une vie ----------
export function createLife(cfg, opts = {}) {
  const startAge = opts.age || 0;
  // v0.16 : l'année de naissance est choisie (1950 à aujourd'hui) ; par défaut, aujourd'hui
  const anDebut = cfg.annee ? Math.max(1950, Math.min(2026, Math.round(cfg.annee))) + startAge : 2026;
  const now = opts.t || Date.UTC(anDebut, rnd(0, 11), rnd(1, 28), rnd(0, 23), rnd(0, 59));
  const birthT = startAge ? now - Math.round(startAge * 365.25) * 86400000 : now;
  const immigrant = cfg.statut !== 'ne_france' && !startAge;
  const trait = (t) => cfg.traits.includes(t);
  const talentBoost = (list) => (list.includes(cfg.talent) ? rnd(12, 20) : 0);
  const s = {
    v: 1, gen: opts.gen || 1, uid: 1,
    id: {
      prenom: cfg.prenom, nom: cfg.nom, genre: cfg.genre, attirance: cfg.attirance, origine: cfg.origine, pays: cfg.pays,
      ville: immigrant ? cfg.pays : cfg.ville, villeCible: cfg.ville,
      statut: immigrant ? 'au_pays' : cfg.statut, statutCible: cfg.statut,
      arrivee: immigrant ? (cfg.statut === 'sans_papiers' ? rnd(8, 15) : rnd(3, 12)) : null,
    },
    look: cfg.look, traits: cfg.traits, talent: cfg.talent, milieu: cfg.milieu,
    ...(Object.hasOwn(DESTINS, cfg.reve || '') && { reve: cfg.reve }), // V1.5 : rêve choisi au menu
    ...(typeof cfg.defi === 'string' && { defi: { id: cfg.defi, sem: cfg.defiSem | 0, fin: null } }), // défi de la semaine
    birthT, t: now, age: startAge,
    stats: {
      bonheur: rnd(62, 82), sante: rnd(78, 95),
      intel: clamp(rnd(30, 65) + (trait('malin') ? 10 : 0) + (cfg.talent === 'tech' || cfg.talent === 'business' ? 8 : 0)),
      apparence: rnd(35, 75), forme: clamp(rnd(15, 35) + talentBoost(['football', 'basket', 'boxe'])),
      art: clamp(rnd(5, 25) + talentBoost(['musique', 'dessin', 'comedie'])), crime: 0,
      charisme: clamp(rnd(25, 55) + (trait('charismatique') ? 18 : 0) + (cfg.talent === 'comedie' ? 8 : 0)),
      reputation: 0, karma: 50, notoriete: 0,
    },
    money: 0, chezParents: startAge < 18, logement: immigrant ? 'pays' : MILIEUX[cfg.milieu].logement, logementFamille: MILIEUX[cfg.milieu].logement,
    proprio: false, lieu: null,
    etudes: { niveau: 'aucun', cursus: startAge < 15 ? 'ecole' : null, reste: null },
    carriere: null, pension: 0,
    justice: { recherche: 0, casier: [], prison: 0, peineTotale: 0, pending: null, motif: null },
    relations: [], flags: {}, seen: {}, lastSeen: {}, relUsed: {}, mem: {}, log: [], queue: [], current: null, result: null, tmp: {},
    energie: startAge < 3 ? 0 : startAge < 6 ? 1 : startAge < 12 ? 2 : startAge < 16 ? 3 : 4, meteo: { type: 'soleil', temp: 20 }, vivant: true, mort: null,
    biens: [], business: [], reseau: null, phone: { msgs: [], unread: 0 }, voyage: null, cavale: null, securite: 0, sale: 0,
    annee: { sport: 0, medecin: 0 }, avec: [], casino: { perdu: 0, gagne: 0 },
  };
  if (immigrant) s.logementFamille = cfg.milieu === 'riche' || cfg.milieu === 'aisee' ? s.logementFamille : 'pays';
  if (cfg.milieu === 'precaire' && cfg.statut === 'sans_papiers') s.logementFamille = 'pays';
  if (startAge >= 15 && startAge < 18) Object.assign(s.etudes, { niveau: 'brevet', cursus: 'lycee', reste: 18 - startAge });
  if (startAge >= 18) s.etudes.niveau = chance(0.75) ? 'bac' : 'brevet';
  if (startAge >= 22 && chance(0.4)) s.etudes.niveau = 'licence';

  if (!opts.noFamily) {
    const mere = newPerson(s, 'mere', { genre: 'f', age: startAge + rnd(22, 36), rel: rnd(65, 90) });
    s.relations.push(mere);
    if (!chance(0.14)) s.relations.push(newPerson(s, 'pere', { genre: 'h', age: mere.age + rnd(-2, 6), rel: rnd(55, 85) }));
    else s.flags.pere_absent = true;
    for (let i = 0; i < pick([0, 1, 1, 2, 2, 3]); i++) s.relations.push(newPerson(s, 'fratrie', { age: Math.max(0, startAge + rnd(-6, 8)), rel: rnd(50, 85) }));
  }
  if (cfg.milieu === 'riche') s.flags.heritier = true;
  const lieuNaiss = immigrant ? `${cfg.pays}` : cfg.ville;
  addLog(s, startAge ? `Tu reprends le flambeau à ${startAge} an${startAge > 1 ? 's' : ''}.` : `Naissance à ${lieuNaiss}. Bienvenue au monde, ${cfg.prenom}.`);
  if (s.flags.pere_absent && !startAge) addLog(s, 'Ton père n’est pas là. Ta mère t’élève seule.');
  return s;
}
