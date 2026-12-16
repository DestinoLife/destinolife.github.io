// v0.14 « Réputation & Entertainment » : réputations par contexte (image publique, milieu professionnel,
// rue), contrats d'artistes et de sportifs, agents, saisons et compétitions, sponsors, scandales, reconversions.
import { rnd, pick, chance, clamp, euros } from './rng.js';
import { rand } from './hitman.js';
import { addLog, registerFx, setCareer, changeLevel, salary, careerHooks, tpl } from './core.js';
import { CAREERS } from '../data/careers.js';
import { souvenir, ressent } from './npc.js';
import { AGENTS, NOMS_AGENTS, EMPLOYEURS_ENT, COMPETITIONS, MARQUES, RECONVERSIONS } from '../data/fame.js';

export const ENT = Object.keys(EMPLOYEURS_ENT);
export const estEnt = (s) => !!s.carriere && ENT.includes(s.carriere.id);
export const estSportif = (s) => estEnt(s) && CAREERS[s.carriere.id].cat === 'sport';
const r2 = (x) => Math.round(x * 100) / 100;
const enPrison = (s) => (s.justice?.prison || 0) > 0;

export function migrateFame(s) {
  if (!s.rep) s.rep = { public: clamp(Math.round(50 + ((s.stats.karma ?? 50) - 50) / 2 - Math.min(16, (s.justice?.casier?.length || 0) * 4))), milieux: {} };
  if (!s.rep.milieux) s.rep.milieux = {};
  if (!s.ent) s.ent = { agent: null, contrat: null, palmares: [], sponsors: [], ansBas: 0, reconv: -99, offre: null, spOffre: null, trophee: null };
  if (s.carriere && s.rep.milieux[s.carriere.id] == null) s.rep.milieux[s.carriere.id] = clamp(30 + s.carriere.niveau * 12);
  return s;
}

export const repMilieu = (s) => (s.carriere ? s.rep?.milieux?.[s.carriere.id] ?? 30 : 0);
export function repPublic(s, d) { migrateFame(s); s.rep.public = clamp(Math.round(s.rep.public + d)); }
export function repPro(s, d, id = s.carriere?.id) {
  if (!id) return;
  migrateFame(s);
  s.rep.milieux[id] = clamp(Math.round((s.rep.milieux[id] ?? 30) + d));
}
// Bonus de promotion donné par la réputation dans le milieu (−0,05 à +0,12)
export const bonusRep = (s) => (s.carriere ? (repMilieu(s) - 45) / 450 : 0);

// ---------- V1.7 · Image contrastée ----------
// Face cachée : les choix illégaux des intrigues (V1.6). Ils nourrissent les soupçons sans être prouvés.
export const FACES = ['pol_dette', 'pol_marche', 'biz_maquille', 'foot_efface', 'ombre_sac', 'rap_argent', 'cine_silence', 'flic_indic', 'img_menace', 'img_achat'];
// Soupçons (0-100) : déduits de ce que le monde sait ou devine, jamais stockés
export function soupcons(s) {
  const faces = FACES.filter((f) => s.flags?.[f]).length;
  return clamp(Math.round((s.justice?.recherche || 0) * 12 + faces * 11 + Math.min(3, s.justice?.casier?.length || 0) * 8 + Math.max(0, 40 - (s.stats.karma ?? 50)) * 0.6));
}
// Ce que les gens disent de toi : les contradictions entre public, milieu, rue et soupçons
export const PROFILS = {
  adore: ['Aimé{|e} de tous', 'Le public t’adore et ton milieu te respecte.'],
  public_contre_milieu: ['Aimé{|e} du public, détesté{|e} du milieu', 'Les gens t’applaudissent ; tes collègues, beaucoup moins.'],
  milieu_contre_public: ['Respecté{|e} au travail, controversé{|e} en privé', 'Ton milieu te respecte, mais le public n’aime pas ce qu’il voit.'],
  soupconne: ['Populaire, mais soupçonné{|e}', 'On t’aime bien, mais des rumeurs circulent sur ce que tu caches.'],
  scandaleux: ['Célèbre, puis scandaleu{x|se}', 'Tout le monde te connaît. Pour les mauvaises raisons.'],
  eminence: ['Inconnu{|e} du public, influent{|e} dans ton milieu', 'Ton nom ne dit rien aux gens, mais dans ton milieu, il ouvre les portes.'],
  craint: ['Craint{|e} dans la rue', 'Dans le quartier, on baisse les yeux quand tu passes.'],
  double: ['Respecté{|e} dans la rue, insoupçonné{|e} ailleurs', 'Deux vies, deux réputations. Pour l’instant, elles ne se croisent pas.'],
};
export function profilImage(s) {
  if (!s.rep || s.age < 16) return null;
  const pub = s.rep.public, pro = s.carriere ? repMilieu(s) : null, rue = s.stats.reputation ?? 0, noto = s.stats.notoriete ?? 0, sp = soupcons(s);
  if (rue >= 50 && pub >= 50 && sp < 40) return 'double';
  if (rue >= 50) return 'craint';
  if (noto >= 40 && pub < 35) return 'scandaleux';
  if (pub >= 55 && sp >= 40) return 'soupconne';
  if (pro != null && pub >= 60 && pro <= 35) return 'public_contre_milieu';
  if (pro != null && pro >= 62 && pub <= 42) return 'milieu_contre_public';
  if (pro != null && noto < 20 && pro >= 75 && s.carriere.niveau >= 2) return 'eminence';
  if (pro != null && pub >= 65 && pro >= 65 && noto >= 25) return 'adore';
  return null;
}

// ---------- Contrats et agents ----------
const agentDe = (s) => (s.ent?.agent ? AGENTS[s.ent.agent.tier] : null);
function appliquerContrat(s) {
  if (!s.carriere) return;
  const c = s.ent.contrat, ag = agentDe(s);
  const brut = c ? c.mult : 0.8; // sans contrat : cachets et piges, revenus irréguliers
  s.carriere.mult = r2(clamp(brut * (1 - (ag?.commission || 0)), 0.5, 1.8));
}
export function offreContrat(s, saut = 0) {
  const id = s.carriere.id, E = EMPLOYEURS_ENT[id], ag = agentDe(s);
  const niv = Math.min(CAREERS[id].niveaux.length - 1, s.carriere.niveau + saut);
  // V1.7 : un label ou un studio regarde aussi ton image publique ; un club, un peu
  const image = ((s.rep?.public ?? 50) - 50) / (estSportif(s) ? 800 : 400);
  const mult = r2(clamp(0.82 + repMilieu(s) / 220 + image + (ag?.bonus || 0) + saut * 0.12 + (rand() - 0.5) * 0.22, 0.6, 1.8));
  const duree = estSportif(s) ? rnd(2, 5) : rnd(2, 3);
  const nom = E.liste[Math.min(niv, E.liste.length - 1)][0];
  const brut = Math.round(CAREERS[id].niveaux[niv][1] * mult * 12);
  return { nom, type: E.type, mult, duree, saut, annuel: brut };
}
function exposerOffre(s, o) {
  s.ent.offre = o;
}
// Au moment d'afficher l'événement : variables de texte ({oNom}, {€oAnnuel}, {marque}, {trophee}…)
export function exposer(s) {
  const e = s.ent;
  if (!e) return;
  const o = e.offre;
  if (o) {
    s.tmp.oNom = o.nom;
    s.tmp.oDuree = `${o.duree} an${o.duree > 1 ? 's' : ''}`;
    s.tmp.oAnnuel = o.annuel;
  }
  s.tmp.cNom = e.contrat?.nom || 'ton employeur';
  if (e.spOffre) { s.tmp.marque = e.spOffre.marque; s.tmp.somme = e.spOffre.somme; }
  if (e.trophee) s.tmp.trophee = e.trophee;
}
export function signer(s, o = s.ent?.offre) {
  if (!o || !estEnt(s)) return;
  s.ent.contrat = { nom: o.nom, type: o.type, mult: o.mult, reste: o.duree, debut: s.age };
  if (o.saut > 0) changeLevel(s, o.saut);
  appliquerContrat(s);
  addLog(s, `Contrat signé avec ${o.nom} pour ${o.duree} an${o.duree > 1 ? 's' : ''}.`);
  s.ent.offre = null;
}

export function agentsDispo(s) {
  migrateFame(s);
  return Object.entries(AGENTS).map(([tier, a]) => {
    const ok = estEnt(s) && s.carriere.niveau >= a.min.niveau && repMilieu(s) >= a.min.rep;
    return { tier, ...a, ok, actuel: s.ent.agent?.tier === tier, raison: !estEnt(s) ? 'Réservé aux artistes et sportifs' : ok ? '' : `Il faut le niveau ${a.min.niveau + 1} et ${a.min.rep} de réputation dans ton milieu` };
  });
}
export function engagerAgent(s, tier) {
  migrateFame(s);
  const a = agentsDispo(s).find((x) => x.tier === tier);
  if (!a || !a.ok || a.actuel) return { r: a?.raison || 'Impossible.', err: true };
  s.ent.agent = { tier, nom: pick(NOMS_AGENTS), depuis: s.age };
  appliquerContrat(s);
  addLog(s, `${s.ent.agent.nom} devient ton agent (${Math.round(AGENTS[tier].commission * 100)} % de commission).`);
  return { r: `${s.ent.agent.nom} s’occupe désormais de ta carrière.`, good: true };
}
export function renvoyerAgent(s) {
  migrateFame(s);
  if (!s.ent.agent) return { r: 'Tu n’as pas d’agent.', err: true };
  const n = s.ent.agent.nom;
  s.ent.agent = null;
  appliquerContrat(s);
  addLog(s, `Tu te sépares de ton agent, ${n}.`);
  return { r: tpl('Tu gères seul{e} ta carrière.', s) };
}

// Changement de métier : le contrat est lié à l'employeur ; l'agent ne suit que les artistes et sportifs
careerHooks.push((s, id) => {
  if (!s.ent) return;
  if (!id || !ENT.includes(id)) {
    s.ent.contrat = null;
    s.ent.agent = null;
    return;
  }
  const E = EMPLOYEURS_ENT[id];
  s.ent.contrat = { nom: E.liste[0][0], type: E.type, mult: 1, reste: 2, debut: s.age };
  if (s.rep?.milieux && s.rep.milieux[id] == null) s.rep.milieux[id] = 30;
  appliquerContrat(s);
});

// ---------- Saison ou année d'activité ----------
function saison(s) {
  const id = s.carriere.id, k = s.carriere, C = COMPETITIONS[id];
  const max = CAREERS[id].niveaux.length - 1;
  const sport = estSportif(s);
  const score = sport
    ? (s.stats.forme / 100) * 0.4 + (k.perf / 100) * 0.25 + (repMilieu(s) / 100) * 0.2 + rand() * 0.35
    : (s.stats.notoriete / 100) * 0.25 + ((s.stats.art || 0) / 100) * 0.15 + (repMilieu(s) / 100) * 0.2 + ((s.rep.public - 50) / 100) * 0.15 + (k.niveau / Math.max(1, CAREERS[id].niveaux.length - 1)) * 0.12 + (s.annee?.sons || s.annee?.posts ? 0.08 : 0) + rand() * 0.35;
  const i = Math.min(C.trophees.length - 1, Math.round((k.niveau / Math.max(1, max)) * (C.trophees.length - 1)));
  const titre = C.trophees[i];
  if (score > 0.78) {
    const prime = Math.round(salary(s) * 12 * C.prime);
    s.money += prime;
    s.ent.palmares.push({ age: s.age, titre });
    if (s.ent.palmares.length > 30) s.ent.palmares.shift();
    s.stats.notoriete = clamp(s.stats.notoriete + rnd(3, 7));
    s.stats.bonheur = clamp(s.stats.bonheur + 6);
    repPro(s, 6);
    repPublic(s, 2);
    addLog(s, `🏆 ${titre} ! Une saison mémorable (prime de ${euros(prime)}).`);
    return 'titre';
  }
  if (score > 0.62 && chance(0.45)) {
    s.ent.trophee = titre;
    s.queue.push(sport && id !== 'boxe' ? 'finale_sport' : sport ? null : 'ceremonie');
    s.queue = s.queue.filter(Boolean);
    return 'finale';
  }
  if (score < 0.36) {
    repPro(s, -3);
    s.stats.notoriete = clamp(s.stats.notoriete - 2);
    addLog(s, `Une ${sport ? 'saison' : 'année'} décevante : on parle moins de toi.`);
    return 'bof';
  }
  repPro(s, 1);
  return 'ok';
}

// ---------- Tour annuel ----------
export function fameTick(s) {
  migrateFame(s);
  const e = s.ent;
  // Image publique : revient lentement vers ce que tes actes (karma) et ton casier disent de toi
  const cible = clamp(48 + (s.stats.karma - 50) * 0.5 - Math.min(20, s.justice.casier.length * 4) + Math.min(8, s.stats.notoriete / 12));
  s.rep.public = clamp(Math.round(s.rep.public + (cible - s.rep.public) * 0.12));
  // Réputation dans le milieu : la performance de l'année
  if (s.carriere && !enPrison(s)) repPro(s, Math.round((s.carriere.perf - 50) / 9 + rnd(-1, 2)));
  // Les milieux quittés s'oublient doucement
  for (const id of Object.keys(s.rep.milieux)) if (id !== s.carriere?.id && s.rep.milieux[id] > 20) s.rep.milieux[id] = clamp(s.rep.milieux[id] - 2);
  // Ce que les gens disent de toi : noté dans le journal quand ça change
  const pf = profilImage(s);
  if (pf && pf !== s.rep.profil) addLog(s, `On dit de toi : « ${tpl(PROFILS[pf][0], s).toLowerCase()} ». ${PROFILS[pf][1]}`);
  s.rep.profil = pf;
  // Sponsors : versement annuel, fin de contrat, rupture si l'image s'effondre
  for (const sp of [...e.sponsors]) {
    if (s.rep.public < 28) {
      e.sponsors = e.sponsors.filter((x) => x !== sp);
      addLog(s, `${sp.marque} rompt son contrat : ton image est devenue trop risquée.`);
      continue;
    }
    s.money += sp.montant;
    if (--sp.reste <= 0) {
      e.sponsors = e.sponsors.filter((x) => x !== sp);
      addLog(s, `Fin du partenariat avec ${sp.marque}.`);
    }
  }
  if (!estEnt(s) || enPrison(s)) { e.ansBas = 0; return; }
  const k = s.carriere, ag = agentDe(s);
  if (ag) s.stats.notoriete = clamp(s.stats.notoriete + { debutant: 1, reconnu: 2, star: 3 }[e.agent.tier]);
  e.offre = null;
  e.spOffre = null;
  e.trophee = null;
  const res = saison(s);
  // Un seul rendez-vous de carrière par an (en plus d'une éventuelle finale)
  let evt = null;
  if (e.contrat) {
    e.contrat.reste = Math.max(0, e.contrat.reste - 1);
    if (e.contrat.reste <= 0) {
      exposerOffre(s, offreContrat(s));
      // V1.9 : après trois renégociations, une fois sur deux le contrat est simplement prolongé
      if ((s.nbSeen?.fin_contrat || 0) >= 3 && chance(0.75) && e.offre) signer(s, e.offre);
      else evt = 'fin_contrat';
    }
  } else if (chance(0.6)) { exposerOffre(s, offreContrat(s)); evt = 'offre_contrat'; }
  const max = CAREERS[k.id].niveaux.length - 1;
  if (!evt && e.contrat && k.niveau < max && chance(0.05 + (ag?.offres || 0) + Math.max(0, repMilieu(s) - 50) / 400 + (res === 'titre' ? 0.15 : 0))) {
    exposerOffre(s, offreContrat(s, 1));
    evt = 'offre_rivale';
  }
  const enVue = s.stats.notoriete >= 30 || k.niveau >= 2;
  if (!evt && e.sponsors.length < (s.stats.notoriete >= 65 ? 2 : 1) && enVue && s.rep.public >= 48 && chance(0.16 + (ag?.offres || 0) / 2)) {
    e.spOffre = { marque: pick(MARQUES.filter((m) => !e.sponsors.some((x) => x.marque === m))), somme: Math.min(2e6, Math.round((2000 + s.stats.notoriete * s.stats.notoriete * 4.5) * (1 + (ag?.bonus || 0) / 2) / 100) * 100) };
    evt = 'sponsor_offre';
  }
  if (!evt && enVue && chance(0.05 + (s.stats.karma < 40 ? 0.05 : 0) + (s.traits?.includes('fetard') ? 0.04 : 0))) evt = 'scandale';
  // Reconversion : une carrière d'artiste qui s'essouffle (pas avant 30 ans ni 6 ans de métier, V1.8), ou l'âge
  e.ansBas = s.stats.notoriete < 22 && !estSportif(s) ? e.ansBas + 1 : 0;
  if (!evt && RECONVERSIONS[k.id] && s.age - e.reconv >= 5 && ((!estSportif(s) && s.age >= 30 && k.annees >= 6 && (e.ansBas >= 3 || (s.age >= 46 && k.niveau < max))) || (estSportif(s) && s.age >= 31 && k.niveau <= 1))) {
    e.reconv = s.age;
    evt = 'reconversion';
  }
  if (evt) s.queue.push(evt);
}

// ---------- Effets pour les événements ----------
registerFx('signer', (s) => signer(s));
registerFx('libre', (s) => {
  if (!s.ent) return;
  s.ent.offre = null;
  s.ent.contrat = null;
  appliquerContrat(s);
  addLog(s, 'Tu choisis de rester libre de tout contrat.');
});
registerFx('negocier', (s, v) => {
  const o = s.ent?.offre;
  if (!o) return;
  const ag = agentDe(s);
  if (ag || chance(v ?? 0.5)) {
    o.mult = r2(clamp(o.mult + (ag ? 0.12 + ag.bonus / 3 : 0.1), 0.6, 1.8));
    signer(s, o);
  } else {
    addLog(s, `${o.nom} retire son offre : tu as trop tiré sur la corde.`);
    s.ent.offre = null;
  }
});
registerFx('prolongerMieux', (s) => {
  const c = s.ent?.contrat;
  if (!c) return;
  const ag = agentDe(s);
  if (ag || chance(0.5)) {
    c.mult = r2(clamp(c.mult + 0.1, 0.6, 1.8));
    c.reste += 1;
    appliquerContrat(s);
    addLog(s, `${c.nom} revalorise ton contrat pour te garder.`);
  } else addLog(s, `${c.nom} refuse de renégocier. L’ambiance se tend.`);
});
registerFx('transfert', (s) => {
  const o = s.ent?.offre;
  if (!o) return;
  if (estSportif(s)) {
    const indemnite = Math.round(o.annuel * 0.12);
    s.money += indemnite;
    addLog(s, `Prime à la signature : ${euros(indemnite)}.`);
  }
  signer(s, o);
});
registerFx('sponsor', (s) => {
  const o = s.ent?.spOffre;
  if (!o) return;
  s.ent.spOffre = null;
  if (s.ent.sponsors.length >= 2) return;
  s.ent.sponsors.push({ marque: o.marque, montant: Math.max(0, Math.min(2e6, o.somme || 0)), reste: 3 });
  addLog(s, `Contrat de sponsoring avec ${o.marque} : ${euros(o.somme)} par an pendant 3 ans.`);
});
registerFx('sponsorNon', (s) => s.ent && (s.ent.spOffre = null));
registerFx('libreOffre', (s) => s.ent && (s.ent.offre = null));
registerFx('repPublic', (s, v) => repPublic(s, v));
registerFx('repPro', (s, v) => repPro(s, v));
// V1.7 · Mémoire du monde : parents, partenaire, enfants (10 ans et plus) et amis proches retiennent les grandes
// décisions publiques. Le souvenir s'affiche sur leur fiche ; une blessure nourrit la rancune, un beau geste l'admiration.
const PROCHES = ['mere', 'pere', 'conjoint', 'partenaire', 'enfant', 'ami', 'fratrie'];
registerFx('memoire', (s, v) => {
  const txt = tpl(v.t, s), w = v.w || 0;
  if (w < 0) s.flags.img_affaire = 1; // une affaire publique : tes enfants la retrouveront un jour en ligne
  for (const r of s.relations) {
    if (!r.vivant || !PROCHES.includes(r.lien) || (r.lien === 'enfant' && r.age < 10) || (r.lien === 'ami' && r.rel < 50)) continue;
    souvenir(s, r, txt, w);
    r.souv.at(-1).m = 1; // souvenir public (scandale, aveu…) : un enfant peut le retrouver en ligne
    if (w) ressent(r, w < 0 ? 'ranc' : 'adm', Math.abs(w) * 4);
  }
});
registerFx('perdreSponsors', (s) => {
  if (!s.ent?.sponsors.length) return;
  addLog(s, `Tes sponsors (${s.ent.sponsors.map((x) => x.marque).join(', ')}) prennent leurs distances.`);
  s.ent.sponsors = [];
});
registerFx('trophee', (s) => {
  const t = s.ent?.trophee;
  if (!t) return;
  s.ent.trophee = null;
  s.ent.palmares.push({ age: s.age, titre: t });
  if (s.ent.palmares.length > 30) s.ent.palmares.shift();
  const prime = s.carriere ? Math.round(salary(s) * 12 * (COMPETITIONS[s.carriere.id]?.prime || 0.1)) : 0;
  s.money += prime;
  repPro(s, 7);
  addLog(s, `🏆 ${t} !${prime ? ` Prime de ${euros(prime)}.` : ''}`);
});
registerFx('reconversion', (s, i) => {
  const id = s.carriere?.id, opt = RECONVERSIONS[id]?.[i];
  if (!opt) return;
  const [nv, niveau, msg] = opt;
  const ancien = repMilieu(s);
  setCareer(s, nv);
  if (niveau) changeLevel(s, niveau);
  repPro(s, Math.round(ancien * 0.3), nv); // le réseau de l'ancienne carrière aide un peu
  addLog(s, msg);
});
