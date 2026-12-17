// Exercer le pouvoir : mairie, présidence, régime autoritaire, guerres.
// L'état vit dans s.pouvoir ; il suit la carrière (syncPouvoir) et avance une fois par an (pouvoirTick).
import { rnd, pick, chance, clamp, euros } from './rng.js';
import { addLog, apply, registerFx, changeLevel } from './core.js';
import { TAXES, BUDGETS, PROJETS, DECISIONS, RIVAUX, STRATEGIES, EVENTS_POUVOIR } from '../data/pouvoir.js';

const BASE = { ville: 100, pays: 300, regime: 300 };
const UNITE = { ville: 'M€', pays: 'Md€', regime: 'Md€' };
const grille = (p) => (p.type === 'ville' ? 'ville' : 'pays');
export const taxesDe = (p) => TAXES[grille(p)];
export const budgetsDe = (p) => BUDGETS[grille(p)];
export const projetsDe = (p) => PROJETS[grille(p)];
export const decisionsDe = (p) => DECISIONS[p.type];
export const argentPublic = (p, n) => `${n < 0 ? '−' : ''}${Math.abs(Math.round(n)).toLocaleString('fr-FR')} ${UNITE[p.type]}`;
export const rival = (id) => RIVAUX.find((r) => r.id === id);

/** Type de pouvoir correspondant au poste actuel (null : aucun). */
function typeVoulu(s) {
  const c = s.carriere;
  if (!c) return null;
  if (c.id === 'dictateur') return 'regime';
  if (c.id !== 'politique') return null;
  return c.niveau === 1 ? 'ville' : c.niveau === 5 ? 'pays' : null;
}
function nouveau(s, type) {
  const p = {
    type, nom: type === 'ville' ? s.id.ville : 'France', ans: 0, mandat: type === 'ville' ? 6 : 5, mandats: 1, dec: 3,
    taxes: {}, budgets: {}, projets: [], faits: [], gain: 0,
    pop: clamp(Math.round(46 + s.stats.charisme / 12 + rnd(-3, 5))), eco: rnd(46, 54), secu: rnd(44, 54), attrait: rnd(38, 46),
    armee: 42, aut: 0, loyaute: 60, sanctions: 0, tension: 0, tresor: type === 'ville' ? 35 : 45, dette: type === 'ville' ? 40 : 130,
    rel: Object.fromEntries(RIVAUX.map((r) => [r.id, rnd(40, 65)])), guerre: null, conquetes: [], hist: [],
  };
  for (const t of TAXES[type === 'ville' ? 'ville' : 'pays']) p.taxes[t.id] = t.def;
  for (const b of BUDGETS[type === 'ville' ? 'ville' : 'pays']) p.budgets[b.id] = 5;
  if (type === 'regime') {
    Object.assign(p, { nom: s.expat?.pays || s.cavale?.pays || 'Zarkovie', aut: 80, pop: rnd(34, 46), armee: 50, sanctions: 30, dette: 60 });
    p.rel[RIVAUX.find((r) => r.court === p.nom)?.id] = 100;
  }
  return p;
}
/** Aligne s.pouvoir sur le poste occupé. À appeler après toute action qui peut changer de métier. */
export function syncPouvoir(s) {
  const t = s.vivant ? typeVoulu(s) : null, p = s.pouvoir;
  if ((p?.type || null) === t) return;
  if (p && t && p.type !== 'ville' && t !== 'ville') { // président devenu dictateur, ou l'inverse : le pays continue
    p.type = t;
    if (t === 'regime') { p.aut = Math.max(80, p.aut); p.loyaute ??= 60; } else { p.mandat = 5; p.mandats = 1; p.aut = Math.min(p.aut, 20); }
    return;
  }
  if (p) {
    (s.mem.mandats ||= []).push({ a: s.age - p.ans, type: p.type, nom: p.nom, ans: p.ans, pop: Math.round(p.pop), attrait: Math.round(p.attrait), conquetes: p.conquetes.length });
    s.pouvoir = null;
  }
  if (t) s.pouvoir = nouveau(s, t);
}

// ---------- Comptes publics ----------
const livres = (p) => p.projets.filter((x) => x.reste <= 0).map((x) => projetsDe(p).find((y) => y.id === x.id)).filter(Boolean);
const somme = (L, k) => L.reduce((t, x) => t + (x[k] || 0), 0);
export function comptes(p) {
  const B = BASE[p.type], act = 0.6 + p.eco / 125, L = livres(p);
  let impots = 0;
  for (const t of taxesDe(p)) { const k = p.taxes[t.id] / t.def; impots += B * act * t.poids * k * (1 - 0.28 * Math.max(0, k - 1)); }
  const dubai = L.filter((x) => x.dubai).length;
  const investisseurs = B * Math.max(0, p.attrait - 48) / 52 * (dubai >= 3 ? 0.62 : dubai ? 0.34 : 0.14);
  const rentes = B * (somme(L, 'gain') + p.gain);
  const services = B * 0.96 * somme(budgetsDe(p).map((b) => ({ v: b.poids * p.budgets[b.id] / 5 })), 'v');
  const interets = p.dette * 0.035;
  const guerre = p.guerre ? B * 0.07 : 0;
  return { impots, investisseurs, rentes, services, interets, guerre, solde: impots + investisseurs + rentes - services - interets - guerre };
}
function cibles(p) {
  const T = taxesDe(p), D = budgetsDe(p), L = livres(p), g = p.guerre ? 1 : 0;
  const ecart = (k) => T.reduce((t, x) => t + x[k] * x.poids * (p.taxes[x.id] / x.def - 1), 0);
  const bud = (k) => D.reduce((t, b) => t + (b[k] || 0) * (p.budgets[b.id] - 5), 0);
  const attrait = 42 - 29 * ecart('chasse') + bud('attrait') * 1.8 + (p.secu - 50) * 0.16 + somme(L, 'attrait') * 0.55 - p.sanctions * 0.35 - g * 12 - Math.max(0, p.aut - 30) * 0.06;
  const charge = T.reduce((t, x) => t + x.poids * (p.taxes[x.id] / x.def - 1), 0);
  const eco = 48 + bud('eco') * 2 + (p.attrait - 45) * 0.24 - 9 * charge + somme(L, 'eco') * 0.5 - p.sanctions * 0.22 - g * 7;
  const secu = 50 + bud('secu') * 2.6 + somme(L, 'secu') * 0.8 + p.aut * 0.12 + (p.eco - 50) * 0.18;
  const pop = 46 - 20 * ecart('gene') + bud('pop') * 2 + (p.eco - 50) * 0.28 + (p.secu - 50) * 0.18 + somme(L, 'pop') * 0.3 - p.aut * 0.08 - g * 4 - Math.max(0, p.dette / BASE[p.type] - 0.8) * 10;
  const armee = 42 + bud('armee') * 3.4 + (p.type === 'regime' ? 8 : 0) + p.conquetes.length * 4;
  return { attrait, eco, secu, pop, armee };
}
/** Effet des impôts décidés par le joueur sur sa propre feuille d'impôt. */
export function tauxPerso(s) {
  const t = s.pouvoir?.taxes;
  if (!t) return null;
  return s.pouvoir.type === 'ville' ? { fonciere: t.fonciere / 35 } : { revenu: t.revenu / 45, societes: t.societes / 25, fortune: t.fortune / 1.5 };
}

// ---------- Une année de pouvoir ----------
const BORNES = ['pop', 'eco', 'secu', 'attrait', 'armee', 'aut', 'loyaute', 'sanctions', 'tension'];
const borne = (p) => { for (const k of BORNES) p[k] = clamp(Math.round(p[k] * 10) / 10); p.dette = Math.round(clamp(p.dette, 0, BASE[p.type] * 4)); p.tresor = Math.round(clamp(p.tresor, -50, BASE[p.type] * 20)); };
// V1.6 · Dérive autoritaire graduée : le palier se lit dans la jauge d'autorité (aut) ; la dictature est un régime
export const PALIERS = [
  [0, 'Démocratie', 'La presse est libre, l’opposition aussi.'],
  [25, 'Démocratie autoritaire', 'Les journalistes se méfient. Tes alliés étrangers aussi.'],
  [50, 'Pouvoir concentré', 'Le Parlement plie. La rue, pas encore.'],
  [75, 'Au bord de la dictature', 'Un pas de plus, et tu ne rendras plus le pouvoir.'],
];
export function palierDe(p) {
  if (!p || p.type === 'ville') return null;
  if (p.type === 'regime') return { i: 4, nom: 'Dictature', txt: 'Plus d’élections. Seulement l’armée, et la peur.' };
  const i = PALIERS.reduce((r, [min], k) => (p.aut >= min ? k : r), 0);
  return { i, nom: PALIERS[i][1], txt: PALIERS[i][2] };
}

export function pouvoirTick(s) {
  syncPouvoir(s);
  const p = s.pouvoir;
  if (!p) return;
  const pl = palierDe(p);
  if (pl) {
    if (p.palier != null && pl.i > p.palier) addLog(s, `Ton pays bascule : ${pl.nom.toLowerCase()}. ${pl.txt}`);
    else if (p.palier != null && pl.i < p.palier) addLog(s, `Le pays respire : ${pl.nom.toLowerCase()}.`);
    p.palier = pl.i;
  }
  p.ans++;
  p.dec = 3;
  p.act = {};
  const c = comptes(p);
  p.tresor += c.solde;
  if (p.tresor < 0) { p.dette -= p.tresor; p.tresor = 0; }
  else if (p.tresor > BASE[p.type] * 0.4 && p.dette > 0) { const r = Math.min(p.dette, p.tresor * 0.15); p.dette -= r; p.tresor -= r; }
  for (const x of p.projets) {
    if (x.reste <= 0 || --x.reste > 0) continue;
    const d = projetsDe(p).find((y) => y.id === x.id);
    if (!d) continue;
    p.pop += d.pop || 0;
    p.hist.push({ age: s.age, txt: `${d.nom} : livré.` });
    addLog(s, `Inauguration : ${d.nom.toLowerCase()}.`);
  }
  const cible = cibles(p);
  for (const k of Object.keys(cible)) p[k] += (clamp(cible[k]) - p[k]) * 0.38 + rnd(-2, 2);
  p.sanctions -= p.type === 'regime' ? 2 : 5;
  p.tension -= 6;
  if (p.type === 'regime') p.loyaute += (48 + (p.budgets.armee - 5) * 5 - p.loyaute) * 0.25 + rnd(-5, 4);
  borne(p);
  p.hist = p.hist.slice(-14);
  const q = s.queue;
  if (p.guerre) {
    const r = rival(p.guerre.id);
    p.guerre.ans++;
    p.guerre.front = clamp(p.guerre.front + (p.armee - r.force) / 8 + rnd(-6, 6));
    p.guerre.moral = clamp(p.guerre.moral - rnd(3, 8));
    issueGuerre(s);
  }
  if (p.type === 'regime' && s.carriere.niveau < 2 && (p.ans >= (s.carriere.niveau ? 12 : 4) || p.conquetes.length > s.carriere.niveau)) changeLevel(s, 1);
  if (p.type !== 'regime') p.mandat--;
  if (p.type !== 'regime' && p.mandat <= 0) { p.mandat = 0; p.mandats++; q.push(p.type === 'ville' ? 'pouvoir_reelection_ville' : 'pouvoir_reelection_pays'); return; }
  const mal = p.pop < 14 && p.type !== 'ville' && p.ans > 1;
  if (mal && chance(p.type === 'regime' ? 0.45 - p.secu / 400 : 0.6)) q.push('pouvoir_destitution');
  else if (p.type === 'regime' && p.loyaute < 34 && chance(0.4)) q.push('pouvoir_putsch');
  else if (p.dette > BASE[p.type] * 1.5 && chance(0.6)) q.push('pouvoir_faillite');
  else if (!s.seen.pouvoir_dubai && p.attrait >= 78 && livres(p).filter((x) => x.dubai).length >= 3) q.push('pouvoir_dubai');
  else if (p.type !== 'ville' && !p.guerre && p.ans > 1 && chance(0.02 + p.tension / 500 + Math.max(0, 34 - p.armee) / 300)) {
    const r = RIVAUX.filter((x) => p.rel[x.id] < 60 && x.court !== p.nom && !p.conquetes.includes(x.id)).sort((a, b) => p.rel[a.id] - p.rel[b.id])[0];
    if (r) { ouvrirGuerre(p, r.id, 42); s.mem.ennemi = r.nom; q.push('guerre_agression'); }
  } else if (chance(0.62)) {
    const L = EVENTS_POUVOIR.filter((e) => !e.forced && (!e.once || !s.seen[e.id]) && (s.nbSeen?.[e.id] || 0) < 2 && s.age - (s.lastSeen[e.id] ?? -9) > 3 && e.cond(s));
    const g = p.guerre ? L.filter((e) => e.id.startsWith('guerre_')) : [];
    const e = pick(g.length ? g : L);
    if (e) q.push(e.id);
  }
}

// ---------- Effets d'événements : { gouv: {…} } ----------
registerFx('gouv', (s, v) => {
  syncPouvoir(s);
  const p = s.pouvoir;
  if (!p) return;
  for (const [k, x] of Object.entries(v)) {
    if (BORNES.includes(k)) p[k] += x;
    else if (k === 'tresor') { p.tresor += x; if (p.tresor < 0) { p.dette -= p.tresor; p.tresor = 0; } }
    else if (k === 'dette') p.dette += x;
    else if (k === 'gain') p.gain += x;
    else if (k === 'mandat') p.mandat = x;
    else if (k === 'zero') p.taxes[x] = 0;
    else if (k === 'coupe') for (const b of budgetsDe(p)) p.budgets[b.id] = Math.max(0, p.budgets[b.id] - 1);
    else if (k === 'hausse') for (const t of taxesDe(p)) p.taxes[t.id] = Math.min(t.max, Math.round(Math.max(p.taxes[t.id], t.def * 0.4) * 1.2));
    else if (k === 'promesse') p.promesse = s.age;
    else if ((k === 'front' || k === 'moral') && p.guerre) p.guerre[k] = clamp(p.guerre[k] + x);
    else if (k === 'paixFacile' && p.guerre) p.guerre.facile = 1;
    else if (k === 'paix' && p.guerre) finGuerre(s, x);
  }
  borne(p);
  if (p.guerre && v.front) issueGuerre(s);
});

// ---------- Actions du joueur ----------
const non = (r) => ({ r, err: true });
export function reglerTaxe(s, id, x) {
  const p = s.pouvoir, t = p && taxesDe(p).find((y) => y.id === id);
  if (!t || !Number.isFinite(x)) return non('Réglage impossible.');
  p.taxes[id] = clamp(Math.round(x * 2) / 2, t.min, t.max);
  return {};
}
export function reglerBudget(s, id, x) {
  const p = s.pouvoir;
  if (!p || !budgetsDe(p).some((y) => y.id === id) || !Number.isFinite(x)) return non('Réglage impossible.');
  p.budgets[id] = clamp(Math.round(x), 0, 10);
  return {};
}
export function projetOk(p, d) {
  if (p.projets.some((x) => x.id === d.id)) return 'Déjà lancé.';
  if (d.apres && !p.projets.some((x) => x.id === d.apres && x.reste <= 0)) return `Après : ${projetsDe(p).find((x) => x.id === d.apres).nom.toLowerCase()}.`;
  if (p.projets.filter((x) => x.reste > 0).length >= 3) return 'Trois chantiers à la fois, pas plus.';
  return p.tresor >= d.cout || `Il manque ${argentPublic(p, d.cout - p.tresor)}.`;
}
export function lancerProjet(s, id) {
  const p = s.pouvoir, d = p && projetsDe(p).find((x) => x.id === id);
  if (!d) return non('Projet inconnu.');
  const ok = projetOk(p, d);
  if (ok !== true) return non(ok);
  p.tresor -= d.cout;
  p.projets.push({ id, reste: d.ans });
  p.hist.push({ age: s.age, txt: `${d.nom} : premier coup de pioche.` });
  addLog(s, `Tu lances un grand projet : ${d.nom.toLowerCase()}.`);
  return { r: `Chantier lancé : ${d.nom}. Livraison dans ${d.ans} an${d.ans > 1 ? 's' : ''}.`, good: true };
}
export function decisionOk(p, d) {
  if (d.min && p.aut < d.min) return `Il te faut ${d.min} d’autorité.`;
  if (d.une && p.faits.includes(d.id)) return 'Déjà fait.';
  if (p.act?.[d.id]) return 'Déjà fait cette année.';
  if (p.dec <= 0) return 'Plus de décision cette année.';
  return !d.cout || p.tresor >= d.cout || 'Le trésor est vide.';
}
export function decider(s, id) {
  const p = s.pouvoir, d = p && decisionsDe(p).find((x) => x.id === id);
  if (!d) return non('Décision inconnue.');
  const ok = decisionOk(p, d);
  if (ok !== true) return non(ok);
  p.dec--;
  (p.act ||= {})[id] = 1;
  if (d.une) p.faits.push(id); else if (d.aut > 0 && !p.faits.includes(id)) p.faits.push(id);
  if (d.cout) p.tresor -= d.cout;
  if (d.karma) apply(s, { karma: d.karma });
  addLog(s, `${d.nom}.`);
  // Une dérive autoritaire peut se retourner contre toi tant que les contre-pouvoirs existent
  if (d.soupcon && chance(d.soupcon * (1 - p.aut / 130))) {
    p.pop -= rnd(6, 13);
    p.aut += Math.round(d.aut * 0.3);
    borne(p);
    return { r: 'La rue se remplit, la justice bloque le texte. Tu recules, mais l’idée a fait son chemin.', err: true };
  }
  for (const k of ['pop', 'eco', 'secu', 'attrait', 'armee', 'loyaute']) if (d[k]) p[k] += rnd(d[k][0], d[k][1]);
  if (d.aut) p.aut += d.aut;
  if (d.sanctions) p.sanctions += d.sanctions;
  if (d.tresor) p.tresor += d.tresor;
  if (d.dette) p.dette += d.dette;
  if (d.vol) apply(s, { money: d.vol, sale: d.vol });
  if (id === 'allocution') p.pop += Math.round((s.stats.charisme - 50) / 12);
  borne(p);
  if (d.suite) s.queue.unshift(d.suite);
  return { r: d.r + (d.vol ? ` ${euros(d.vol)} pour toi.` : ''), good: !d.aut || d.aut < 0 };
}

// ---------- Diplomatie et guerre ----------
export const DIPLO = [
  { id: 'visite', nom: 'Visite officielle', desc: 'Relations en hausse.' },
  { id: 'commerce', nom: 'Accord commercial', desc: 'Relations à 55 minimum. Économie et recettes.' },
  { id: 'sanction', nom: 'Sanctions', desc: 'Populaire ici, mal vu là-bas.' },
  { id: 'espion', nom: 'Espionner', desc: 'Affaiblit son armée, ou crée un scandale.' },
  { id: 'guerre', nom: 'Déclarer la guerre', desc: 'Tout le reste passe après.' },
];
export const chanceVote = (p, id) => (p.type === 'regime' ? 1 : clamp(0.08 + p.pop / 220 + p.aut / 130 + (60 - p.rel[id]) / 160 + p.tension / 260, 0.03, 0.97));
export const forceDe = (p, r) => Math.max(8, r.force - (p.usure?.[r.id] || 0));
function ouvrirGuerre(p, id, front = 50) {
  p.guerre = { id, front, moral: 72, ans: 0, pertes: 0 };
  p.rel[id] = 0;
}
function issueGuerre(s) {
  const g = s.pouvoir.guerre;
  if (!g || g.fin) return;
  s.mem.ennemi = rival(g.id).nom;
  if (g.front >= 100) { g.fin = 1; s.queue.unshift('guerre_victoire'); }
  else if (g.front <= 0) { g.fin = 1; s.queue.unshift('guerre_defaite'); }
}
function finGuerre(s, quoi) {
  const p = s.pouvoir, g = p.guerre, r = rival(g.id);
  p.guerre = null;
  const t = { annexe: `Annexion : ${r.court}.`, ami: `${r.court} : gouvernement allié.`, juste: `Paix signée avec ${r.nom}.`, traite: `Traité de paix avec ${r.nom}.`, cede: `Territoire cédé à ${r.nom}.`, defaite: `Guerre perdue contre ${r.nom}.` }[quoi];
  if (quoi === 'annexe') { p.conquetes.push(r.id); p.gain += r.butin; p.rel[r.id] = 0; for (const x of RIVAUX) if (x.id !== r.id) p.rel[x.id] = clamp(p.rel[x.id] - 15); }
  else if (quoi === 'ami') { p.gain += r.butin / 2; p.rel[r.id] = 85; }
  else if (quoi === 'juste') p.rel[r.id] = 90;
  else if (quoi === 'traite') p.rel[r.id] = 45;
  else if (quoi === 'defaite') { p.armee -= 22; p.attrait -= 14; p.eco -= 12; p.rel[r.id] = 25; }
  (s.mem.guerres ||= []).push({ pays: r.court, fin: quoi, ans: g.ans, age: s.age });
  p.hist.push({ age: s.age, txt: t });
  addLog(s, t);
}
export function diplomatie(s, quoi, id) {
  const p = s.pouvoir, r = rival(id);
  if (!p || p.type === 'ville' || !r || r.court === p.nom || p.conquetes.includes(id)) return non('Impossible.');
  if (p.guerre) return non('Impossible pendant une guerre.');
  if (p.dec <= 0) return non('Plus de décision cette année.');
  if (quoi === 'commerce' && p.rel[id] < 55) return non('Les relations sont trop froides.');
  if (quoi === 'commerce' && p.accords?.includes(id)) return non('Accord déjà signé.');
  if (!DIPLO.some((d) => d.id === quoi)) return non('Impossible.');
  p.dec--;
  let out;
  if (quoi === 'visite') { p.rel[id] = clamp(p.rel[id] + rnd(9, 18)); out = { r: `Dîner d’État avec ${r.nom}. Trop de plats, mais une vraie poignée de main.`, good: true }; }
  else if (quoi === 'commerce') { (p.accords ||= []).push(id); p.gain += 0.012; p.eco += 4; p.rel[id] = clamp(p.rel[id] + 8); out = { r: `Accord signé avec ${r.nom} : ${r.atout.toLowerCase()} contre technologies.`, good: true }; }
  else if (quoi === 'sanction') { p.rel[id] = clamp(p.rel[id] - 25); p.pop += 3; p.eco -= 2; p.tension += 8; out = { r: `Sanctions contre ${r.nom}. Ils ripostent sur le vin et les voitures.` }; }
  else if (quoi === 'espion') {
    if (chance(0.55 + p.secu / 400)) { (p.usure ||= {})[id] = Math.min(r.force * 0.4, (p.usure[id] || 0) + rnd(4, 9)); out = { r: 'Plans récupérés, deux radars hors service. Personne n’a rien vu.', good: true }; }
    else { p.rel[id] = clamp(p.rel[id] - 30); p.tension += 22; p.pop -= 4; out = { r: 'Ton agent est arrêté et filmé. Crise diplomatique.', err: true }; }
  } else {
    if (p.ans < 1 && p.type === 'pays') { p.dec++; return non('Ton gouvernement n’est pas encore en place.'); }
    if (!chance(chanceVote(p, id))) { p.pop -= 7; p.tension += 15; borne(p); return { r: 'Le Parlement refuse de voter la guerre. Des manifestations partout.', err: true }; }
    ouvrirGuerre(p, id);
    p.sanctions += p.type === 'regime' ? 22 : 14;
    apply(s, { karma: -12 });
    s.mem.ennemi = r.nom;
    addLog(s, `Guerre déclarée : ${r.court}.`);
    out = { r: `La guerre contre ${r.nom} commence à l’aube. Choisis ta stratégie.` };
  }
  borne(p);
  return out;
}
export function combattre(s, id) {
  const p = s.pouvoir, g = p?.guerre, st = STRATEGIES.find((x) => x.id === id);
  if (!g || g.fin || !st) return non('Aucune guerre en cours.');
  if (p.dec <= 0) return non('Plus d’ordre possible cette année.');
  if (p.tresor < st.cout) return non('Le trésor ne suit plus.');
  const r = rival(g.id), k = clamp(p.armee / forceDe(p, r), 0.35, 1.9) * (0.65 + g.moral / 200);
  p.dec--;
  p.tresor -= st.cout;
  if (st.paix) {
    if (chance(clamp(0.22 + (g.front - 45) / 85 + (g.facile ? 0.3 : 0) + g.ans * 0.05, 0.04, 0.95))) { s.queue.unshift('guerre_paix'); return { r: 'Ils acceptent de discuter.', good: true }; }
    g.moral = clamp(g.moral - 3);
    return { r: 'Refus. Ils pensent encore pouvoir gagner.', err: true };
  }
  let d, mal = false;
  if (chance(clamp(st.risque / k, 0, 0.85))) { d = -rnd(st.recul[0], st.recul[1]); mal = true; } else d = Math.round(rnd(st.av[0], st.av[1]) * k);
  g.front = clamp(g.front + d);
  g.moral = clamp(g.moral + rnd(st.moral[0], st.moral[1]) + (mal ? -7 : d > 10 ? 4 : 0));
  g.pertes += Math.round((mal ? rnd(1500, 5200) : rnd(150, 1400)) * (id === 'defense' ? 0.4 : 1));
  if (st.karma) apply(s, { karma: st.karma });
  if (st.sanctions) p.sanctions += st.sanctions;
  if (mal) p.pop -= 3; else if (d > 12) p.pop += 3;
  borne(p);
  issueGuerre(s);
  const txt = mal ? pick(['L’offensive s’enlise. Les ambulances remontent à vide et redescendent pleines.', 'Embuscade dans le col. Le front recule.', 'Le renseignement s’était trompé de vallée.'])
    : d > 12 ? pick(['Percée. Deux villes libérées en une nuit.', 'Le front ennemi craque par le milieu.', 'Trois jours d’avance sur le plan. Personne n’ose y croire.'])
      : d > 0 ? pick(['Quelques kilomètres, chèrement payés.', 'Une colline, un pont, un village.', 'Le front avance lentement.']) : 'Les lignes tiennent. Rien ne bouge, et c’est déjà ça.';
  return { r: `${txt} Front : ${d >= 0 ? '+' : ''}${d}.`, good: d > 0, err: mal };
}
/** Contrôle d'intégrité utilisé par la sauvegarde et l'anti-triche. */
export function pouvoirValide(p) {
  if (p == null) return true;
  const n = (x, a, b) => Number.isFinite(x) && x >= a && x <= b;
  return ['ville', 'pays', 'regime'].includes(p.type) && BORNES.every((k) => n(p[k], 0, 100)) && n(p.dec, 0, 3) && n(p.tresor, -60, BASE[p.type] * 21) && n(p.dette, 0, BASE[p.type] * 4.1)
    && taxesDe(p).every((t) => n(p.taxes[t.id], t.min, t.max)) && budgetsDe(p).every((b) => n(p.budgets[b.id], 0, 10)) && Array.isArray(p.projets) && p.projets.every((x) => projetsDe(p).some((d) => d.id === x.id));
}
