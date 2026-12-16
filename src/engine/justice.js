// Chantier Crime et justice · étape 1 : un dossier d'enquête par crime, justice des mineurs.
// s.justice.dossiers = [{ m: motif, pe: [min, max] années encourues, pr: preuves 0 à 100, a: âge du dernier fait, n: faits }]
// La jauge visible s.justice.recherche (0 à 5) reste l'entrée de tous les effets existants : syncJustice la réconcilie
// avec les dossiers dans les deux sens (une hausse nourrit le dossier du motif, une baisse efface des preuves partout).
import { rnd, chance, clamp, pick } from './rng.js';
import { addLog, apply, registerFx, niveauRecherche, classerDossier, tpl } from './core.js';
import { newPerson } from './core.js';
import { blesse } from './npc.js';
import { planter } from './stories.js';
import { QUESTIONS, INDICES, AVOCATS, REACTIONS, familleMotif, qualite } from '../data/proces.js';

const MAX = 6;
// Peine encourue selon le motif (années de prison ferme encourues, avant la décision du tribunal)
const PEINES = [
  [/meurtre|assassinat|homicide/i, [15, 30]],
  [/braquage|main armée|enlèvement/i, [5, 12]],
  [/stup|trafic|importation|go-fast/i, [2, 7]],
  [/blanchi|fraude|escroquerie|corruption|initié|intérêts|abus|électorale/i, [1, 5]],
  [/cambriol|voiture|recel/i, [1, 4]],
  [/évasion|rébellion|violence/i, [1, 3]],
  [/vol|pickpocket|dégradation|tag|graff/i, [0, 1]],
];
export const peineDe = (m) => PEINES.find(([r]) => r.test(m || ''))?.[1] || [1, 4];
const GRAVE = /meurtre|assassinat|homicide|braquage|main armée|enlèvement/i;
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
