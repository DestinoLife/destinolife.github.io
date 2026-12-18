// Chantier Crime et justice · étape 1 : un dossier d'enquête par crime, justice des mineurs.
// s.justice.dossiers = [{ m: motif, pe: [min, max] années encourues, pr: preuves 0 à 100, a: âge du dernier fait, n: faits }]
// La jauge visible s.justice.recherche (0 à 5) reste l'entrée de tous les effets existants : syncJustice la réconcilie
// avec les dossiers dans les deux sens (une hausse nourrit le dossier du motif, une baisse efface des preuves partout).
import { rnd, chance, clamp, pick } from './rng.js';
import { addLog, apply, registerFx, niveauRecherche, classerDossier, tpl } from './core.js';
import { newPerson } from './core.js';
import { blesse, souvenir } from './npc.js';
import { niveau } from './skills.js';
import { ASSETS } from '../data/world.js';
import { planter } from './stories.js';
import { QUESTIONS, INDICES, AVOCATS, REACTIONS, familleMotif, qualite } from '../data/proces.js';

const MAX = 6;
// Peine encourue selon le motif (années de prison ferme encourues, avant la décision du tribunal)
const PEINES = [
  [/tentative/i, [6, 14]],
  [/meurtre|assassinat|homicide/i, [15, 30]],
  [/incendie|bande armée/i, [3, 10]],
  [/informatique|espionnage/i, [1, 5]],
  [/braquage|main armée|enlèvement|fourgon/i, [5, 12]],
  [/bande organisée/i, [2, 6]],
  [/stup|trafic|importation|go-fast/i, [2, 7]],
  [/blanchi|fraude|escroquerie|corruption|initié|intérêts|abus|électorale/i, [1, 5]],
  [/cambriol|voiture|recel/i, [1, 4]],
  [/évasion|rébellion|violence/i, [1, 3]],
  [/vol|pickpocket|dégradation|tag|graff|dénigrement/i, [0, 1]],
];
export const peineDe = (m) => PEINES.find(([r]) => r.test(m || ''))?.[1] || [1, 4];
const GRAVE = /meurtre|assassinat|homicide|braquage|main armée|enlèvement|fourgon/i;
export const dossiers = (s) => (s.justice.dossiers ??= []);
export const dossierDe = (s, m) => dossiers(s).find((d) => d.m === m) || null;
export const principal = (s) => dossiers(s).reduce((a, d) => (!a || d.pr > a.pr ? d : a), null);

export function migrateJustice(s) {
  const j = s.justice;
  if (!Array.isArray(j.dossiers)) {
    j.dossiers = [];
    // Ancienne sauvegarde : la recherche en cours devient un dossier
    if (j.recherche > 0) j.dossiers.push({ m: j.motif || 'Affaires en cours', pe: peineDe(j.motif), pr: j.recherche * 20, a: s.age, n: 1 });
  }
  j.mineur ??= [];
  return s;
}

/** Un fait de plus dans le dossier de ce motif (ouvert au besoin). */
export function nourrir(s, motif, pr) {
  const L = dossiers(s), m = motif || 'Affaires en cours';
  let d = L.find((x) => x.m === m);
  if (!d) {
    if (L.length >= MAX) L.splice(L.indexOf(L.reduce((a, x) => (x.pr < a.pr ? x : a))), 1); // le plus mince est classé sans suite
    d = { m, pe: peineDe(m), pr: 0, a: s.age, n: 0 };
    L.push(d);
  }
  d.pr = clamp(d.pr + pr);
  d.a = s.age;
  d.n++;
  s.justice.recherche = niveauRecherche(s);
  s.justice.motif = principal(s).m;
  return d;
}

/** Réconcilie la jauge « recherché » avec les dossiers après chaque action. */
export function syncJustice(s) {
  const j = s.justice;
  migrateJustice(s);
  const n = niveauRecherche(s);
  if (j.recherche > n) nourrir(s, j.motif, (j.recherche - n) * 20);
  else if (j.recherche < n) {
    // Des traces effacées (indic, avocat, fuite à l'étranger…) : chaque dossier redescend au niveau voulu
    for (const d of j.dossiers) d.pr = Math.min(d.pr, j.recherche * 20);
    j.dossiers = j.dossiers.filter((d) => d.pr > 0);
  }
  j.recherche = niveauRecherche(s);
  if (j.recherche) j.motif = principal(s).m;
}

/** Chaque année : les dossiers solides avancent, les minces s'effacent, les vieux sont prescrits ; le plus lourd peut mener à l'interpellation. */
export function enqueteTick(s) {
  const j = s.justice;
  syncJustice(s);
  // Un crime grave bien documenté n'est jamais lâché ; un délit ordinaire s'use avec le temps, sauf dossier très lourd
  for (const d of j.dossiers) d.pr = clamp(d.pr + (GRAVE.test(d.m) && d.pr >= 40 ? rnd(0, 5) : d.pr >= 70 ? rnd(-4, 3) : -rnd(4, 11)));
  j.dossiers = j.dossiers.filter((d) => d.pr > 0 && s.age - d.a <= (GRAVE.test(d.m) ? 20 : 8));
  j.recherche = niveauRecherche(s);
  // Plus personne ne te cherche : la cavale en France est finie (la fuite à l'étranger, elle, se termine par un retour)
  if (s.flags.cavale && !s.cavale && !j.recherche) delete s.flags.cavale;
  heritageTick(s);
  const d = principal(s);
  if (d) j.motif = d.m;
  // Contrôles de police : un ado du réseau ou déjà connu se fait contrôler souvent, sans finir à chaque fois au tribunal
  if (s.age >= 13 && s.age < 18 && (s.carriere?.id === 'reseau' || d) && chance(0.22)) return 'controle_mineur';
  if (d && chance((d.pr / 100) * 0.55)) return 'interpellation';
  return null;
}

// ---------- Justice des mineurs ----------
// Mesure selon les antécédents et la gravité : rappel à la loi, mesure éducative, sursis probatoire, centre éducatif fermé.
const MESURES = ['Rappel à la loi', 'Mesure éducative', 'Sursis probatoire', 'Centre éducatif fermé'];
export function mesureMineur(s, bonus = 0) {
  const p = s.justice.pending;
  if (!p) return;
  const grave = GRAVE.test(p.motif) || p.peine[1] >= 5;
  const k = clamp(s.justice.mineur.length + bonus + (grave ? 1 : 0), 0, 3);
  const mesure = MESURES[k === 3 && !grave && s.justice.mineur.length < 3 ? 2 : k];
  s.justice.mineur.push({ age: s.age, motif: p.motif, mesure });
  classerDossier(s, p.motif);
  s.justice.pending = null;
  if (mesure === 'Centre éducatif fermé') {
    s.justice.prison = 1;
    s.justice.peineTotale = (s.justice.peineTotale || 0) + 1;
    s.justice.casier.push({ age: s.age, motif: p.motif, peine: 'Centre éducatif fermé' });
  }
  s.tmp.verdict = {
    'Rappel à la loi': 'Rappel à la loi. Le juge te regarde longtemps : « La prochaine fois, ce ne sera pas une discussion. »',
    'Mesure éducative': 'Mesure éducative : un éducateur te suivra pendant un an, et tu répareras ce que tu as abîmé.',
    'Sursis probatoire': 'Sursis probatoire : au prochain faux pas, tu pars en centre fermé.',
    'Centre éducatif fermé': 'Placement en centre éducatif fermé pour un an.',
  }[mesure];
  addLog(s, `Juge des enfants : ${mesure.toLowerCase()} pour ${p.motif.toLowerCase()}.`);
}
registerFx('mineur', (s, v) => mesureMineur(s, v || 0));

// ---------- Procès (étape 2) ----------
// s.justice.pending pendant l'audience : av (avocat), pr (preuves), sc (score des réponses), n / nq (questions), f (famille),
// q (questions tirées), o (ordre des réponses à l'écran), jg (genre du président), cs (réponse conseillée)
const melange = (n) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function ouvrirAudience(s, av) {
  const p = s.justice.pending;
  if (!p || !AVOCATS[av]) return;
  p.av = av;
  p.pr = dossierDe(s, p.motif)?.pr ?? 80; // pris sur le fait : flagrant délit, dossier solide
  p.sc = 0;
  p.n = 0;
  p.nq = p.peine[1] >= 5 ? 3 : 2;
  p.f = familleMotif(p.motif);
  // La dernière question est toujours générale (« quelque chose à ajouter ? », récidive)
  p.q = [...melange(QUESTIONS[p.f].length).slice(0, p.nq - 1).map((i) => [p.f, i]), ['general', rnd(1, 2)]];
  p.jg = chance(0.5) ? 'f' : 'm';
}
registerFx('audience', (s, v) => ouvrirAudience(s, v));

export function preparerQuestion(s) {
  const p = s.justice.pending;
  if (!p?.q) return;
  const [f, i] = p.q[Math.min(p.n, p.q.length - 1)];
  const [question, ...rep] = QUESTIONS[f][i];
  p.o = melange(3);
  s.tmp.juge = p.jg === 'f' ? 'La présidente' : 'Le président';
  s.tmp.question = question;
  s.tmp.indice = p.n === 0 ? pick(INDICES.find(([min]) => p.pr >= min)[1]) + ' ' : '';
  p.o.forEach((k, pos) => (s.tmp['r' + pos] = tpl(rep[k][0], s)));
  // L'avocat souffle une réponse : la meilleure s'il a bien préparé le dossier, une autre sinon
  const notes = p.o.map((k) => qualite(rep[k][1], p.pr, p.av));
  const best = notes.indexOf(Math.max(...notes));
  p.cs = chance(AVOCATS[p.av].fiable) ? best : pick([0, 1, 2].filter((x) => x !== best));
  s.tmp.cs = p.cs;
  s.tmp.conseil = { ami: `{avocat} te souffle : celle-là`, tenor: 'Ton avocat te fait un signe discret', office: 'L’avocat commis d’office te glisse un mot' }[p.av];
}

export function plaider(s, pos) {
  const p = s.justice.pending;
  if (!p?.q || !Array.isArray(p.o)) return;
  const [f, i] = p.q[Math.min(p.n, p.q.length - 1)];
  const type = QUESTIONS[f][i][1 + p.o[pos]]?.[1];
  const q = qualite(type, p.pr, p.av);
  p.sc += q;
  p.n++;
  s.tmp.rep = tpl(pick(REACTIONS[q]), s);
  s.tmp.verdict = '';
  if (p.n < p.nq) { s.queue.unshift('audience'); return; }
  // Délibéré : la relaxe dépend de l'avocat, du dossier et des réponses ; sinon la peine est modulée par les réponses
  const n = clamp(p.sc / (2 * p.nq), -1, 1);
  const a = AVOCATS[p.av];
  const relaxe = clamp(a.relaxe + (p.av === 'office' ? (s.stats.charisme || 0) / 400 : 0) + n * 0.15 + (40 - p.pr) / 150, 0.02, 0.8);
  if (chance(relaxe)) apply(s, { acquitte: true });
  else apply(s, { condamne: a.facteur * (1 - 0.35 * n) });
  s.tmp.verdict = `Délibéré. ${s.tmp.verdict}`;
}
registerFx('plaide', (s, v) => plaider(s, v));

// ---------- Balancer (étape 3) ----------
// Les personnes du milieu ont un rôle (gérant, tête du réseau, complice, préparateur, conseiller fiscal).
// Les balancer les envoie vraiment en prison (r.libere = leur âge à la sortie) ; ta peine baisse, ta réputation de rue s'effondre,
// et les représailles peuvent tomber des années plus tard (graines « represailles » et « balance_sortie »).
export const PEINES_ROLE = { tete: [8, 15], gerant: [4, 8], complice: [3, 7], preparateur: [1, 3], conseiller: [2, 5] };
const VENGEANCE = { tete: 0.85, gerant: 0.7, complice: 0.6, conseiller: 0.25, preparateur: 0.2 };
export const enPrison = (r) => r.libere != null && r.libere > r.age;
export const cible = (s, role) => s.relations.find((r) => r.vivant && r.role === role && !enPrison(r));
export const cibles = (s) => Object.keys(PEINES_ROLE).map((k) => cible(s, k)).filter(Boolean);

/** Fait entrer dans l'entourage la personne de ce rôle (préparateur après un dopage, conseiller après un montage). */
export function recruter(s, role) {
  if (!PEINES_ROLE[role] || s.relations.some((r) => r.vivant && r.role === role)) return;
  const r = newPerson(s, 'collegue', { age: Math.max(18, s.age + rnd(2, 15)), rel: rnd(45, 60) });
  r.role = role;
  r.de = s.carriere?.id || null;
  s.relations.push(r);
}
registerFx('recrue', (s, v) => recruter(s, v));

export function balancer(s, role) {
  const r = cible(s, role);
  if (!r) return;
  const [a, b] = PEINES_ROLE[role];
  const ans = rnd(a, b);
  r.libere = r.age + ans;
  r.balance = true;
  r.rel = Math.min(r.rel, 5);
  r.conf = 0;
  blesse(s, r, 70, 'Tu l’as balancé{e} à la police.');
  s.tmp.balance = r.prenom;
  s.tmp.anscible = ans;
  s.tmp.bpe = r.genre === 'f' ? 'e' : '';
  s.tmp.bil = r.genre === 'f' ? 'elle' : 'il';
  const p = s.justice.pending;
  if (p && !p.deal) { p.deal = 1; p.peine = [Math.floor(p.peine[0] / 2), Math.max(0, Math.round(p.peine[1] / 2))]; }
  apply(s, { reputation: -25, karma: 3, flag: 'balance', log: `${r.prenom} (${role === 'tete' ? 'tête du réseau' : role}) condamné${r.genre === 'f' ? 'e' : ''} à ${ans} ans de prison grâce à ta déposition.` });
  const data = { nomFil: r.prenom, g: r.genre, rid: r.id, role, v: 1 };
  if (chance(VENGEANCE[role])) planter(s, 'represailles', 1, 4, data);
  if (['tete', 'gerant', 'complice'].includes(role)) planter(s, 'balance_sortie', ans, ans + 1, data);
}
registerFx('balance', (s, v) => balancer(s, v));

/** Représailles : la menace monte d'un cran (menace, tirs sur ta façade, un proche visé), ou s'éteint. */
registerFx('escalade', (s) => {
  const d = s.filActif?.data;
  s.filActif = null;
  if (d && d.v < 3) planter(s, 'represailles', 1, 3, { ...d, v: d.v + 1 });
});

// ---------- S'en prendre à quelqu'un (étape 4) ----------
// Méthodes : [chance de réussite, preuves si réussite, preuves si échec, motif si réussite, motif si échec]
// Les textes restent sobres : le jeu raconte les conséquences, jamais le mode opératoire.
export const METHODES = {
  menacer: { p: (s) => 0.8, pr: [10, 30], mort: false, motif: 'Menaces de mort' },
  frapper: { p: (s) => 0.45 + (s.stats.forme || 0) / 250, pr: [35, 55], mort: false, motif: 'Violences volontaires' },
  accident: { p: (s) => 0.35 + (s.stats.intel || 0) / 300 + (s.stats.crime || 0) / 400, pr: [20, 32], mort: true, motif: 'Meurtre', rate: 'Tentative de meurtre' },
  poison: { p: (s) => 0.5 + (s.stats.intel || 0) / 400, pr: [25, 45], mort: true, motif: 'Meurtre', rate: 'Tentative de meurtre' },
  tueur: { p: (s) => 0.8, pr: [3, 35], mort: true, motif: 'Assassinat', rate: 'Tentative d’assassinat', cout: 20000 },
  face: { p: (s) => 0.4 + (s.stats.forme || 0) / 300, pr: [62, 78], mort: true, motif: 'Meurtre', rate: 'Tentative de meurtre' },
};
const FAMILLE = ['mere', 'pere', 'fratrie', 'enfant', 'grandparent', 'partenaire', 'conjoint', 'petitenfant'];

/** Le mobile que la police trouvera : héritage, assurance-vie, conflit récent. */
export function mobile(s, r) {
  if (['mere', 'pere', 'grandparent'].includes(r.lien) && ['aisee', 'riche'].includes(s.milieu)) return 'l’héritage';
  if (r.lien === 'conjoint') return 'l’assurance-vie';
  if ((r.conflit != null && s.age - r.conflit <= 2) || (r.sen?.ranc || 0) >= 40 || r.rel < 25) return 'vos disputes';
  return null;
}
export const cibleAttaque = (s) => s.relations.find((r) => r.id === s.justice.cible && r.vivant) || null;

export function preparerAttaque(s) {
  const r = cibleAttaque(s);
  if (!r) return;
  s.tmp.cib = r.prenom;
  s.tmp.cil = r.genre === 'f' ? 'elle' : 'il';
  s.tmp.cpe = r.genre === 'f' ? 'e' : '';
  s.tmp.cle = r.genre === 'f' ? 'la' : 'le';
  s.tmp.mob = mobile(s, r);
}

export function attaquer(s, methode) {
  const r = cibleAttaque(s), m = METHODES[methode];
  s.justice.cible = null;
  if (!r || !m) return;
  if (m.cout) s.money -= m.cout;
  const ok = chance(m.p(s));
  const mob = mobile(s, r);
  // Preuves : la méthode, puis le mobile (+25) ; le savoir-faire criminel efface un peu les traces
  const pr = clamp((ok ? m.pr[0] : m.pr[1]) + (mob ? 25 : 0) - Math.round((s.stats.crime || 0) / 6) + rnd(-5, 5), 5, 95);
  const g = r.genre === 'f' ? 'e' : '';
  s.tmp.cib = r.prenom;
  if (!m.mort) {
    blesse(s, r, methode === 'frapper' ? 50 : 30, methode === 'frapper' ? 'Tu l’as roué' + g + ' de coups.' : 'Tu l’as menacé' + g + ' de mort.');
    r.rel = clamp(r.rel - (methode === 'frapper' ? 45 : 30));
    r.conf = 0;
    s.tmp.issue = ok ? (methode === 'frapper' ? `${r.prenom} finit aux urgences. Plainte déposée dans la soirée.` : `${r.prenom} a compris. ${g ? 'Elle' : 'Il'} change de trottoir quand ${g ? 'elle' : 'il'} te voit.`)
      : `${r.prenom} se défend et appelle la police.`;
    if (!ok || chance(methode === 'frapper' ? 0.7 : 0.35)) nourrir(s, m.motif, pr);
    apply(s, { karma: methode === 'frapper' ? -10 : -5, reputation: 3 });
    return;
  }
  if (!ok && methode === 'accident') {
    // Accident raté : la personne s'en sort sans savoir ; la police, elle, se pose des questions
    nourrir(s, m.rate, pr);
    s.tmp.issue = `${r.prenom} s’en sort de justesse. ${g ? 'Elle' : 'Il'} ne se souvient de rien, mais la police se pose des questions.`;
    apply(s, { karma: -20, bonheur: -8 });
    return;
  }
  if (!ok) {
    // Raté : la personne survit, sait ou soupçonne, et la police ouvre une enquête lourde
    blesse(s, r, 100, 'Tu as voulu sa mort.');
    r.rel = 0; r.conf = 0;
    nourrir(s, m.rate, clamp(pr + 15, 5, 95));
    s.tmp.issue = methode === 'tueur' ? `Le tueur s’est fait repérer avant d’agir. ${r.prenom} est sous protection policière, et ton nom est dans le dossier.` : `${r.prenom} survit. Aux enquêteurs, ${g ? 'elle' : 'il'} donne ton nom.`;
    apply(s, { karma: -25, bonheur: -10 });
    return;
  }
  // Réussi : la personne meurt ; l'enquête démarre, plus ou moins vite selon les preuves
  r.vivant = false;
  r.dec = new Date(s.t).getUTCFullYear();
  r.tue = true;
  s.mem.deuil = r.prenom;
  s.mem.deuil_accord = g;
  s.mem.deuil_pron = g ? 'la' : 'le';
  addLog(s, `Décès de ${r.prenom}. ${methode === 'accident' ? 'La police conclut d’abord à un accident.' : methode === 'poison' ? 'Le médecin parle d’abord d’un malaise.' : 'Une enquête pour homicide est ouverte.'}`);
  nourrir(s, m.motif, pr);
  // L'héritage d'un parent tué reste gelé tant que l'enquête court ; perdu en cas de condamnation (indignité successorale)
  if (['mere', 'pere', 'grandparent'].includes(r.lien) && s.age >= 18) s.justice.heritage = { m: Math.round((MILIEU_HERITAGE[s.milieu] || 0) * rnd(60, 140) / 100), motif: m.motif };
  if (methode === 'tueur' && chance(0.25)) planter(s, 'tueur_parle', 2, 8, { nomFil: r.prenom, g: r.genre, motif: m.motif });
  // Les proches : chagrin pour la famille, soupçons si un mobile est connu
  for (const p of s.relations) if (p.vivant && FAMILLE.includes(p.lien)) { p.rel = clamp(p.rel - (mob ? 12 : 4)); if (mob) souvenir(s, p, `On te soupçonne pour la mort de ${r.prenom}.`, -1); }
  s.tmp.issue = methode === 'accident' ? `${r.prenom} est mort${g}. Officiellement, un accident.` : methode === 'poison' ? `${r.prenom} est mort${g}. Les médecins hésitent.` : methode === 'tueur' ? `${r.prenom} est mort${g}. Tu étais à l’autre bout de la ville, devant témoins.` : `${r.prenom} est mort${g}. Tu rentres chez toi les mains qui tremblent.`;
  s.tmp.issue += mob ? ` Mais tout le monde connaît ${mob === 'vos disputes' ? 'vos disputes' : 'la question de ' + mob} : les enquêteurs aussi.` : '';
  apply(s, { karma: -45, bonheur: -12, flag: 'meurtrier', crime: 5 });
}
registerFx('attaque', (s, v) => attaquer(s, v));
const MILIEU_HERITAGE = { precaire: 0, modeste: 15000, moyenne: 60000, aisee: 250000, riche: 1500000 };

/** Héritage gelé : versé quand l'affaire est close sans condamnation. */
export function heritageTick(s) {
  const h = s.justice.heritage;
  if (!h || s.justice.pending || dossiers(s).some((d) => d.m === h.motif)) return;
  s.justice.heritage = null;
  if (h.m > 0 && !s.hitman) { s.money += h.m; addLog(s, `L’enquête est close : l’héritage est débloqué (${h.m.toLocaleString('fr-FR')} €).`); }
}
registerFx('preuves', (s, v) => v?.motif && nourrir(s, v.motif, v.d || 20));
// Une attaque contre un réseau rival appelle une riposte (même mécanique que les représailles, au deuxième cran)
registerFx('rivalite', (s, v) => chance(v || 0.5) && planter(s, 'represailles', 1, 3, { nomFil: 'le réseau d’en face', g: 'h', v: 2 }));

// ---------- Braquages au choix (étape 5) ----------
// s.justice.coup = { c: cible, e: équipe, p: plan, v: véhicule } ; tout alimente le dossier d'enquête.
export const CIBLES = {
  bijouterie: { nom: 'la bijouterie du centre-ville', butin: [18000, 48000], diff: 0, motif: 'Vol à main armée' },
  fourgon: { nom: 'un fourgon blindé', butin: [60000, 150000], diff: 0.12, motif: 'Attaque de fourgon blindé', gros: true },
  banque: { nom: 'une agence bancaire', butin: [40000, 110000], diff: 0.08, motif: 'Braquage de banque' },
  entrepot: { nom: 'un entrepôt de téléphones, la nuit', butin: [15000, 40000], diff: -0.06, motif: 'Vol en bande organisée' },
};
export const EQUIPES = { ami: { ok: 0, part: 0.5 }, pros: { ok: 0.12, part: 0.3 }, seul: { ok: -0.08, part: 0 } };
export const PLANS = { discret: { ok: 0.12, pr: -10, butin: 0.8 }, arme: { ok: 0.05, pr: 0, butin: 1 }, interieur: { ok: 0.18, pr: 10, butin: 1, cout: 5000 } };
// Véhicules : bonus de fuite, preuves (ta plaque mène à toi), capacité pour un fourgon
export const ENGINS = {
  citadine: [0, 35, 0], compacte: [0.15, 35, 1], suv: [0.1, 35, 1], sportive: [0.2, 40, 1], collection: [-0.1, 50, 0], electrique: [0.05, 35, 0],
  velo: [-0.05, 20, 0], scooter: [0.08, 30, 0], moto: [0.15, 32, 0],
  volee: [0.08, 5, 1], location: [0.05, 12, 1], pied: [-0.15, 0, 0],
};
export const coup = (s) => (s.justice.coup ??= {});
export const vehiculesPossedes = (s) => (s.biens || []).filter((b) => ENGINS[b.id] && ['Voiture', 'Deux-roues'].includes(ASSETS[b.id]?.cat)).map((b) => b.id);
export const vehiculeOk = (s, v) => !(CIBLES[coup(s).c]?.gros && !ENGINS[v]?.[2]) && !(v === 'pied' && ['fourgon', 'banque'].includes(coup(s).c));
registerFx('coup', (s, v) => Object.assign(coup(s), v));

export function reussiteCoup(s) {
  const k = coup(s);
  return clamp(0.35 + (PLANS[k.p]?.ok || 0) + (EQUIPES[k.e]?.ok || 0) - (CIBLES[k.c]?.diff || 0) + (s.stats.crime || 0) / 250
    + (s.traits.includes('calme') ? 0.1 : 0) - (s.traits.includes('impulsif') ? 0.08 : 0), 0.05, 0.92);
}
export const fuiteCoup = (s) => clamp(0.3 + (s.stats.crime || 0) / 300 + (ENGINS[coup(s).v]?.[0] || 0), 0.05, 0.9);

/** Le coup a eu lieu : le butin est fixé, le dossier s'ouvre avec les traces laissées (véhicule, plan, équipe). */
export function frapperCoup(s, reduit = 1) {
  const k = coup(s), c = CIBLES[k.c] || CIBLES.bijouterie;
  const motif = k.p === 'arme' && k.c === 'entrepot' ? 'Vol à main armée' : c.motif;
  k.butin = Math.round(rnd(c.butin[0], c.butin[1]) * (PLANS[k.p]?.butin || 1) * reduit);
  k.motif = motif;
  const pr = clamp(20 + (ENGINS[k.v]?.[1] || 0) + (PLANS[k.p]?.pr || 0) + (k.e === 'ami' ? 10 : k.e === 'seul' ? -5 : 0) - Math.round((s.stats.crime || 0) / 8), 5, 95);
  nourrir(s, motif, pr);
  s.tmp.butin = k.butin;
}
registerFx('frapperCoup', (s, v) => frapperCoup(s, v || 1));
registerFx('arretCoup', (s) => { const k = coup(s), c = CIBLES[k.c] || CIBLES.bijouterie; s.justice.coup = null; apply(s, { arrest: { motif: k.motif || c.motif, peine: peineDe(k.motif || c.motif) } }); });

/** Partage du butin : selon l'équipe, ce qui revient vraiment au joueur. */
export function partageCoup(s, tout) {
  const k = coup(s), butin = k.butin || 0;
  const part = tout ? butin : Math.round(butin * (1 - (EQUIPES[k.e]?.part || 0)));
  s.justice.coup = null;
  apply(s, { money: part, sale: part, crime: 6, karma: -10, reputation: 8, flag: 'braqueur' });
  s.tmp.part = part;
}
registerFx('partage', (s, v) => partageCoup(s, !!v));
