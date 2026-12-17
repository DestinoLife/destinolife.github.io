// Systèmes « open world business » : biens, entreprises, contacts, réseau, voyages, cavale, casino, téléphone.
import { rand } from './hitman.js';
import { rnd, pick, chance, clamp, euros } from './rng.js';
import { addLog, apply, newPerson, career, tpl, registerFx } from './core.js';
import { ASSETS, BUSINESS, ROLES, DESTS, MISSIONS, EMPLACEMENTS, CLANS } from '../data/world.js';
import { quartierBiz, clientsQuartier, loyerQuartier } from '../data/carte.js';
import { VEHICULES } from '../data/lifestyle.js';
import { DEPUIS } from '../data/epoques.js';
import { tendanceBiz, capPolitique } from './actu.js';
import { anneeDe } from './epoque.js';
import { CAREERS } from '../data/careers.js';
import { migrateBank, resteSur, solderSur } from './bank.js';
import { SECTEURS, PRIX, decisionSecteur } from './sectors.js';
// Start-up : modèle de revenus (v0.13)
export const MODELES = { freemium: { nom: 'Freemium', mrr: 0.9, g: 0 }, abonnement: { nom: 'Abonnement payant', mrr: 1.6, g: -0.12 }, pub: { nom: 'Gratuit avec publicité', mrr: 0.5, g: 0.1 } };
import { nameFor, surnameFor, ORIGINES, VILLES } from '../data/identity.js';

const gauss = () => (rand() + rand() + rand() - 1.5) / 1.5;
export const adult = (s) => s.age >= 18;
const inPrison = (s) => s.justice.prison > 0;

// Ajoute les champs V2 aux anciennes sauvegardes.
export function migrate(s) {
  s.biens ??= [];
  s.business ??= [];
  s.reseau ??= null;
  s.phone ??= { msgs: [], unread: 0 };
  s.voyage ??= null;
  s.cavale ??= null;
  s.securite ??= 0;
  s.sale ??= 0;
  // v1.9.2 : l'argent sale devient du liquide, à part du compte (avant, il était compté dedans)
  if (!s.liquide) {
    const x = Math.min(Math.max(0, s.sale), Math.max(0, s.money));
    s.money -= x;
    s.sale = x;
    s.liquide = 1;
  }
  s.annee ??= { sport: 0, medecin: 0 };
  s.avec ??= [];
  s.casino ??= { perdu: 0, gagne: 0 };
  migrateBank(s);
  return s;
}

/** Paie d'abord en liquide (argent sale), puis sur le compte. false si les deux réunis ne suffisent pas. */
export function payerLiquide(s, c) {
  if (s.sale + Math.max(0, s.money) < c) return false;
  const l = Math.min(s.sale, c);
  s.sale -= l;
  s.money -= c - l;
  return true;
}

// ---------- Téléphone ----------
export function sms(s, from, txt, role = '') {
  s.phone.msgs.push({ from, role, txt: tpl(txt, s), age: s.age, t: s.t, read: true });
  if (s.phone.msgs.length > 200) s.phone.msgs.splice(0, s.phone.msgs.length - 200);
}
export function readAll(s, from) {
  s.phone.msgs.forEach((m) => (!from || m.from === from) && (m.read = true));
  s.phone.unread = s.phone.msgs.filter((m) => !m.read).length;
}

// Messages d'ambiance de l'année : la famille, les potes, les contacts.
export function flavorSms(s) {
  if (s.age < 11) return;
  const mere = s.relations.find((r) => r.vivant && r.lien === 'mere');
  const ami = s.relations.find((r) => r.vivant && r.lien === 'ami');
  const p = s.relations.find((r) => r.vivant && (r.lien === 'partenaire' || r.lien === 'conjoint'));
  if (mere && chance(0.5)) sms(s, mere.prenom, pick(['T’as mangé ? Appelle ta mère de temps en temps 🙏', 'Bon anniversaire mon cœur ❤️ Je suis fière de toi.', 'Ton cousin s’est marié, t’étais où ??', 'Range ta chambre. Bisous.']), 'Mère');
  if (ami && chance(0.5)) sms(s, ami.prenom, pick(['Wesh t’es où ce soir ?', 'Frérot faut qu’on parle d’un plan…', 'T’as vu ce qui s’est passé au quartier ?', 'Ce week-end on sort, pas de discussion.']), 'Ami');
  if (p && chance(0.5)) sms(s, p.prenom, pick(['Tu rentres à quelle heure ?', 'Je t’aime ❤️', 'On doit parler.', 'J’ai réservé un resto pour ce soir 😏']), 'Couple');
  if (s.reseau && chance(0.6)) sms(s, 'Le petit du bâtiment C', pick(['Ça tourne bien au point, mais y’a des têtes bizarres ce matin.', 'Les keufs ont fait 3 passages aujourd’hui. On ferme ?', 'Le fournisseur a appelé, le prix monte.']), 'Réseau');
  if (s.money > 500000 && chance(0.4)) sms(s, 'Numéro inconnu', pick(['On sait où tu habites. Prépare 50 000 €.', 'Salut beau gosse, on s’est vus au club ? 😘', 'Placement exclusif, rendement 40 %, appelle-moi.']), '');
}

// ---------- Conjoncture : l'économie a des cycles (croissance, récession, krach) ----------
// mult : demande des commerces · val : valorisations des start-ups · fund : facilité à lever des fonds
// art : variation des biens de collection · bourse : rendement moyen des actions
export const ECO = {
  boom: { nom: 'Boom économique', mult: 1.12, val: 1.35, fund: 1.4, art: 0.06, bourse: 0.16 },
  croissance: { nom: 'Croissance', mult: 1.05, val: 1.1, fund: 1.15, art: 0.03, bourse: 0.08 },
  stable: { nom: 'Économie stable', mult: 1, val: 1, fund: 1, art: 0, bourse: 0.04 },
  recession: { nom: 'Récession', mult: 0.86, val: 0.7, fund: 0.55, art: -0.06, bourse: -0.1 },
  krach: { nom: 'Krach boursier', mult: 0.74, val: 0.5, fund: 0.3, art: -0.2, bourse: -0.32 },
};
const NEXT = {
  boom: [['boom', 35], ['croissance', 30], ['krach', 20], ['recession', 15]],
  croissance: [['croissance', 45], ['boom', 18], ['stable', 25], ['recession', 12]],
  stable: [['stable', 48], ['croissance', 30], ['recession', 14], ['krach', 8]],
  recession: [['recession', 45], ['stable', 35], ['croissance', 15], ['krach', 5]],
  krach: [['recession', 70], ['stable', 30]],
};
export const eco = (s) => ECO[s.eco?.phase || 'stable'];
// V1.9 : une conjoncture dure plusieurs années (au lieu d'un tirage chaque année) et chaque changement se voit
const DUREES = { boom: [2, 4], croissance: [3, 6], stable: [2, 5], recession: [1, 3], krach: [1, 1] };
const ANNONCES = {
  boom: 'L’économie s’emballe : les entreprises embauchent à tour de bras et la Bourse s’envole.',
  croissance: 'La croissance repart : l’emploi reprend des couleurs.',
  stable: 'L’économie se stabilise : ni crise, ni euphorie.',
  recession: 'Le pays entre en récession : les entreprises gèlent les embauches et licencient.',
  krach: 'Krach boursier : les marchés s’effondrent en quelques jours.',
};
export const dureePhase = (p) => rnd(DUREES[p][0], DUREES[p][1]);
/** Embauche plus facile en période faste, plus dure en crise. */
export const ecoEmbauche = (s) => ({ boom: 0.08, croissance: 0.04, stable: 0, recession: -0.08, krach: -0.12 })[s.eco?.phase || 'stable'];
function ecoTick(s) {
  s.eco ??= { phase: 'stable', ans: 0, hist: [] };
  s.eco.duree ??= dureePhase(s.eco.phase);
  const prev = s.eco.phase;
  let next = prev;
  if (s.eco.pousse) { next = s.eco.pousse; s.eco.pousse = null; } // une technologie (fusion) relance l'économie
  else if (s.eco.ans + 1 >= s.eco.duree) {
    // Le cap du pouvoir en place infléchit la suite : la relance favorise la croissance, la rigueur la stabilité
    const cap = capPolitique(s);
    const opts = NEXT[prev].filter(([k]) => k !== prev).map(([k, w]) => [k, w * (cap === 'relance' && ['croissance', 'boom'].includes(k) ? 1.3 : cap === 'rigueur' && k === 'stable' ? 1.4 : 1)]);
    let r = rand() * opts.reduce((t, [, w]) => t + w, 0);
    next = opts[opts.length - 1][0];
    for (const [k, w] of opts) { if ((r -= w) <= 0) { next = k; break; } }
  }
  s.eco.phase = next;
  s.eco.ans = next === prev ? s.eco.ans + 1 : 0;
  if (next !== prev) {
    s.eco.duree = dureePhase(next);
    if (s.actu) s.actu.eco = { an: anneeDe(s), txt: ANNONCES[next] };
  }
  s.eco.hist.push({ age: s.age, phase: next });
  if (s.eco.hist.length > 12) s.eco.hist.shift();
  // Bourse
  if (s.bourse > 0) {
    const rend = ECO[next].bourse + gauss() * 0.12;
    const avant = s.bourse;
    s.bourse = Math.max(0, Math.round(s.bourse * (1 + rend)));
    s.bourseRend = Math.round(rend * 1000) / 10;
    addLog(s, `Bourse : ${rend >= 0 ? '+' : ''}${s.bourseRend} % (${euros(s.bourse - avant)}).`);
  }
  if (next === prev || s.age < 18) return;
  const expose = s.business.length || s.bourse > 0 || s.money > 80000 || s.biens.some((b) => ASSETS[b.id].cat !== 'Voiture');
  if (next === 'krach' && expose) s.queue.push('krach_boursier');
  else if (next === 'recession' && s.business.length) s.queue.push('recession_eco');
  else if (next === 'recession' && s.carriere && CAREERS[s.carriere.id]?.cat === 'classique' && chance(0.3)) s.queue.push('licenciement_eco');
}
export function bourseAction(s, act, montant) {
  if (!adult(s)) return { r: 'Il faut être majeur pour ouvrir un compte-titres.', err: true };
  s.bourse ||= 0;
  if (act === 'placer') {
    if (inPrison(s)) return { r: 'Impossible en détention.', err: true };
    const m = Math.floor(montant === 'tout' ? Math.max(0, s.money) : Math.min(Number(montant), s.money));
    if (!Number.isFinite(m) || m <= 0) return { r: 'Pas assez d’argent sur ton compte.', err: true };
    s.money -= m;
    s.bourse += m;
    (((s.mem ||= {}).essaye ||= {}).bourse = 1); // V1.5 : pistes déjà essayées (decouverte.js)
    return { r: `${euros(m)} placés en bourse. Ça peut monter… ou chuter.`, good: true };
  }
  if (s.bourse <= 0) return { r: 'Tu n’as rien en bourse.', err: true };
  const m = s.bourse;
  s.money += m;
  s.bourse = 0;
  return { r: `Tu retires ${euros(m)} de la bourse.`, good: true };
}

// ---------- Biens ----------
export function buyAsset(s, id) {
  const a = Object.hasOwn(ASSETS, id) ? ASSETS[id] : null;
  if (!a) return { r: '', err: true };
  if (!adult(s)) return { r: 'Tu es mineur : pas de compte en banque.', err: true };
  if (inPrison(s)) return { r: 'Impossible en détention.', err: true };
  if (DEPUIS.bien?.[id] && new Date(s.t).getUTCFullYear() < DEPUIS.bien[id]) return { r: 'Ça n’existe pas encore à ton époque.', err: true };
  const V = VEHICULES[id];
  if (V?.permis && !s.permis) return { r: 'Il te faut le permis de conduire (onglet Biens).', err: true };
  if (s.money < a.prix) return { r: `Il te faut ${euros(a.prix)}.`, err: true };
  s.money -= a.prix;
  const bien = { uid: s.uid++, id, valeur: a.prix, achat: a.prix, depuis: s.age };
  if (a.loc) bien.loc = { loc: null, etat: 85, impaye: 0 };
  s.biens.push(bien);
  addLog(s, `Achat : ${a.nom} (${euros(a.prix)}).`);
  if (ASSETS[id].car) s.avec = [];
  return { r: `${a.nom} acheté${a.cat === 'Voiture' ? 'e' : ''} !`, good: true, uid: bien.uid };
}
export function sellAsset(s, uid) {
  const i = s.biens.findIndex((b) => b.uid === uid);
  if (i < 0) return { r: '', err: true };
  const b = s.biens[i];
  const rec = s.relations.find((r) => r.vivant && r.role === 'receleur');
  // Frais de revente : un marchand prend sa commission (voitures 15 %, art et bijoux 10 %)
  const frais = ASSETS[b.id].car ? 0.85 : ASSETS[b.id].loc ? 0.94 : 0.9;
  const bonus = rec && b.depuis < s.age && !ASSETS[b.id].loc;
  const prix = Math.round(b.valeur * frais * (bonus ? 1.15 : 1));
  // Bien financé à crédit : la banque est remboursée en premier sur le prix de vente
  const du = resteSur(s, 'bien', b.uid);
  if (du && s.money + prix < du) return { r: `La vente (${euros(prix)}) ne couvre pas ton crédit (${euros(du)} restants).`, err: true };
  s.money += prix - (du ? solderSur(s, 'bien', b.uid) : 0);
  s.biens.splice(i, 1);
  addLog(s, `Vente : ${ASSETS[b.id].nom} pour ${euros(prix)}.`);
  return { r: `Vendu ${euros(prix)} (${prix >= b.achat ? '+' : ''}${euros(prix - b.achat)})${bonus ? ' · +15 % grâce à ton receleur' : ' · commission du marchand déduite'}.`, good: prix >= b.achat };
}
export const bestCar = (s) => s.biens.filter((b) => ASSETS[b.id].car).sort((a, b) => b.valeur - a.valeur)[0];
export const bizValue = (b) => (BUSINESS[b.type].startup ? Math.round(b.valo * (b.part ?? 100) / 100) : b.valo);
export const patrimoine = (s) => s.biens.reduce((t, b) => t + b.valeur, 0) + s.business.reduce((t, b) => t + bizValue(b), 0) + (s.bourse || 0) + (s.banque?.epargne || 0);

function assetsTick(s) {
  const E = eco(s);
  for (const b of s.biens) {
    const a = ASSETS[b.id];
    const cycle = a.car && b.id !== 'collection' ? 0 : a.cat === 'Immobilier' ? E.art * 0.4 : E.art;
    b.valeur = Math.max(Math.round(a.prix * 0.05), Math.round(b.valeur * (1 + a.tend + cycle + gauss() * a.vol)));
  }
}

// ---------- Entreprises ----------
// Commerce : CA = base × niveau^0,85 × demande ; bénéfice = CA × marge brute − charges fixes (loyer, salaires).
// Agrandir augmente le CA mais aussi les charges : ça ne rapporte que si la réputation et l'économie suivent.
// Start-up : qualité cachée du produit (la plupart échouent), levées de fonds qui diluent ta part.
export function createBusiness(s, type, nom, quartier) {
  const B = Object.hasOwn(BUSINESS, type) ? BUSINESS[type] : null;
  if (!B) return { r: '', err: true };
  if (!adult(s)) return { r: 'Il faut être majeur.', err: true };
  if (s.justice.prison > 0) return { r: 'Impossible depuis la prison.', err: true };
  if (B.cond) {
    const ok = B.cond(s);
    if (ok !== true) return { r: ok, err: true };
  }
  if (s.business.length >= 3) return { r: 'Trois entreprises, c’est déjà beaucoup à gérer seul.', err: true };
  if (s.money < B.prix) return { r: `Il te faut ${euros(B.prix)}.`, err: true };
  s.money -= B.prix;
  const b = { uid: s.uid++, type, nom: nom || `${B.nom} ${s.id.nom}`, niveau: 1, rep: 45 + rnd(0, 10), emp: B.emp, ca: 0, benef: 0, valo: Math.round(B.prix * 0.6), investi: B.prix, annees: 0, hist: [], lave: 0, pertes: 0 };
  if (quartierBiz(quartier)) b.quartier = quartier;
  SECTEURS[type]?.init(b);
  if (B.startup) {
    const q = Math.min(1, Math.max(0, rand() ** 1.8 + (s.stats.intel - 50) / 400));
    Object.assign(b, { q, users: 1500, mrr: 0, burn: 9000, cash: 110000, valo: 30000, part: 100, tour: 0, g: 0 });
  }
  s.business.push(b);
  (((s.mem ||= {}).essaye ||= {}).biz = 1); // V1.5 : pistes déjà essayées (decouverte.js)
  addLog(s, `Ouverture : ${b.nom}.`);
  return { uid: b.uid, r: B.startup ? `${b.nom} est lancée, avec 80 000 € de « love money » de tes proches en plus de ta mise. 9 start-ups sur 10 ne passent pas 5 ans…` : `${b.nom} ouvre ses portes ! Les premières années sont les plus dures.`, good: true };
}

export function businessAction(s, uid, act) {
  const b = s.business.find((x) => x.uid === uid);
  if (!b) return { r: '', err: true };
  const B = BUSINESS[b.type];
  // v0.13 : décisions propres au secteur, positionnement prix, modèle de revenus d'une start-up
  const [a0, a1, a2] = String(act).split(':');
  if (a0 === 'sx') return decisionSecteur(s, b, a1, a2);
  if (a0 === 'prix' && !B.startup && Object.hasOwn(PRIX, a1)) {
    b.px = PRIX[a1].k;
    return { r: `${PRIX[a1].nom} chez ${b.nom}.`, good: true };
  }
  if (a0 === 'modele' && B.startup && Object.hasOwn(MODELES, a1)) {
    b.modele = a1;
    return { r: `Nouveau modèle : ${MODELES[a1].nom.toLowerCase()}.`, good: true };
  }
  const pay = (c) => {
    if (s.money < c) return false;
    s.money -= c;
    return true;
  };
  switch (act) {
    case 'investir': {
      if (b.investiAn === s.age) return { r: 'Un agrandissement par an : il faut le temps que ça tourne.', err: true };
      const c = Math.round(B.prix * 0.6 * b.niveau);
      if (!pay(c)) return { r: `Il te faut ${euros(c)}.`, err: true };
      b.investiAn = s.age;
      b.niveau++;
      b.investi += c;
      b.emp += Math.ceil(B.emp / 2);
      if (B.startup) { b.cash += c; return { r: `Tu recrutes. Niveau ${b.niveau} : plus de dépenses, plus de vitesse… si le produit plaît.`, good: true }; }
      return { r: `Agrandissement : niveau ${b.niveau}. Plus de clients possibles, mais plus de charges. Rentable seulement si la demande suit.`, good: true };
    }
    case 'marketing': {
      if (b.pubAn === s.age) return { r: 'Tu as déjà lancé une campagne cette année.', err: true };
      const c = 8000 * b.niveau;
      if (!pay(c)) return { r: `Il te faut ${euros(c)}.`, err: true };
      b.pubAn = s.age;
      const gain = Math.round(rnd(4, 12) * (1 - b.rep / 120));
      b.rep = clamp(b.rep + gain);
      if (B.startup) {
        const k = 1 + (0.05 + b.q * 0.35) * (0.6 + rand() * 0.8);
        b.users = Math.round(b.users * k);
        return { r: b.q < 0.25 ? 'Les inscriptions montent… puis repartent. Le produit ne retient pas les gens.' : 'La campagne amène du monde.', good: b.q >= 0.25 };
      }
      return { r: `Campagne lancée : réputation +${gain}.`, good: true };
    }
    case 'blanchir': {
      const cap = B.lav * b.niveau - b.lave;
      const m = Math.min(cap, s.sale);
      if (m <= 0) return { r: cap <= 0 ? 'Capacité de blanchiment atteinte cette année.' : 'Tu n’as pas d’argent sale à blanchir.', err: true };
      s.sale -= m;
      s.money += m;
      b.lave += m;
      s.flags.compta_creative = true;
      s.justice.recherche = Math.max(0, s.justice.recherche - (m > 30000 ? 1 : 0));
      if (chance(B.startup ? 0.12 : 0.06)) {
        apply(s, { arrest: { motif: 'Blanchiment d’argent', peine: [1, 4] } });
        return { r: B.startup ? 'Tes « investisseurs » n’existent pas. Tracfin a vérifié…' : 'Un contrôle URSSAF tombe pile ce jour-là…', err: true };
      }
      return { r: B.startup ? `${euros(m)} blanchis via de faux investisseurs dans ${b.nom} : ils arrivent sur ton compte. Plus risqué qu’un resto.` : `${euros(m)} blanchis via ${b.nom} : ils arrivent sur ton compte.`, good: true };
    }
    case 'vendre': {
      const prix = Math.round(bizValue(b) * (0.88 + rand() * 0.14));
      // Prêt professionnel : remboursé sur le prix de cession (s'il ne suffit pas, le reste est dû sur ton compte)
      s.money += prix - solderSur(s, 'biz', b.uid);
      s.business = s.business.filter((x) => x !== b);
      addLog(s, `Revente de ${b.nom} : ${euros(prix)}.`);
      return { r: `${b.nom} vendu ${euros(prix)}${B.startup && b.part < 100 ? ` (tu détenais ${Math.round(b.part)} %)` : ''}.`, good: prix >= b.investi };
    }
    case 'lever': {
      if (!B.startup) return { r: '', err: true };
      if (b.leveAn === s.age) return { r: 'Tu as déjà tenté une levée de fonds cette année.', err: true };
      if (s.energie <= 0) return { r: 'Plus d’énergie cette année.', err: true };
      s.energie--;
      b.leveAn = s.age;
      const p = Math.min(0.8, Math.max(0.04, 0.08 + Math.max(0, b.g) * 0.9 + b.rep / 600 + (s.stats.charisme - 50) / 400 + ((s.rep?.public ?? 50) - 50) / 300 - (s.justice?.recherche || 0) * 0.03) * eco(s).fund);
      if (chance(p)) {
        const m = Math.min(60000000, Math.round(b.valo * (0.18 + rand() * 0.1)));
        b.part = Math.round(b.part * (b.valo / (b.valo + m)) * 10) / 10;
        b.valo += m;
        b.cash += m;
        b.tour++;
        const T = ['d’amorçage', 'de série A', 'de série B', 'de série C', 'de série D'][Math.min(4, b.tour - 1)];
        return { r: `Levée ${T} réussie : ${euros(m)} ! Tu ne détiens plus que ${Math.round(b.part)} % de ta boîte.`, good: true };
      }
      return { r: (s.rep?.public ?? 50) < 40 ? 'Les investisseurs ont lu la presse sur toi. Ils ne veulent pas que leur nom soit associé au tien.' : b.g < 0.1 ? 'Les investisseurs veulent voir de la croissance. Là, ça stagne.' : 'Les investisseurs ne sont pas convaincus. Peut-être l’an prochain.', err: true };
    }
  }
  return { r: '' };
}

function faillite(s, b, txt) {
  s.business = s.business.filter((x) => x !== b);
  addLog(s, txt);
  if (resteSur(s, 'biz', b.uid)) addLog(s, `Tu t’étais porté{e} caution : le prêt professionnel de ${b.nom} reste à rembourser.`);
  s.stats.bonheur = clamp(s.stats.bonheur - 12);
  sms(s, 'Le mandataire judiciaire', `Liquidation judiciaire de ${b.nom}. Les actifs sont vendus pour payer les créanciers.`, 'Business');
}

const BIZ_EVENTS = ['biz_assurance', 'biz_concurrent', 'biz_bad_buzz', 'biz_vol_gerant', 'biz_prudhommes', 'biz_greve', 'biz_compta', 'biz_incendie', 'biz_rachat', 'biz_controle', 'biz_hygiene', 'biz_fournisseur'];
const SU_EVENTS = ['su_pivot', 'su_faille', 'su_cto', 'su_rachat'];
export function businessTick(s) {
  const E0 = eco(s);
  for (const b of [...s.business]) {
    const B = BUSINESS[b.type];
    const kt = tendanceBiz(s, b.type); // V1.9 : tendance du moment, ferveur sportive
    const E = kt === 1 ? E0 : { ...E0, mult: E0.mult * kt };
    // Anciennes sauvegardes (avant v0.8)
    b.investi ??= Math.round(B.prix * (1 + 0.3 * b.niveau * (b.niveau - 1)));
    b.pertes ??= 0;
    if (B.startup) { b.q ??= 0.35; b.part ??= 100; b.tour ??= 0; }
    b.annees++;
    b.lave = 0;
    if (B.startup) {
      const pot = 40000 + b.q * b.q * 2500000;
      b.g = Math.round(((-0.15 + (MODELES[b.modele]?.g || 0) + b.q * 1.45 + (b.rep - 50) / 300 + (s.stats.intel - 50) / 400 + gauss() * 0.3) * (0.7 + 0.3 * E.mult)) * 100) / 100;
      b.users = Math.max(50, Math.round(b.users * (1 + b.g * Math.max(0, 1 - b.users / pot))));
      b.mrr = Math.round(b.users * (MODELES[b.modele]?.mrr ?? 0.9));
      b.burn = Math.round(6000 + b.emp * 3800 + b.users * 0.12);
      b.cash += (b.mrr - b.burn) * 12;
      b.ca = b.mrr * 12;
      b.benef = (b.mrr - b.burn) * 12;
      const mult = Math.min(16, Math.max(1.5, 4 + b.g * 12));
      b.valo = Math.max(Math.round(b.cash * 0.3), 20000, Math.round(b.ca * mult * E.val));
      b.rep = clamp(b.rep + rnd(-5, 4));
      if (b.cash < 0) { faillite(s, b, `${b.nom} fait faillite : plus de trésorerie.`); continue; }
    } else {
      const S = SECTEURS[b.type];
      if (S) {
        // Modèle sectoriel : ventes, capacité et chaque coût sont visibles dans le compte de résultat
        if (!b.sx) S.init(b);
        const r = S.annee(s, b, E);
        // Loyer du quartier (v1.9.2) : appliqué aux lignes de loyer de tous les secteurs
        const lq = loyerQuartier(b.quartier);
        if (lq !== 1) for (const l of r.lignes) if (/^Loyer|^Licence/.test(l[0])) l[1] = Math.round(l[1] * (l[0] === 'Loyer et charges' ? lq : 1 + (lq - 1) * 0.45));
        if (b.assure) r.lignes.push(['Assurance multirisque', Math.round(b.investi * 0.015)]);
        b.ca = Math.round(r.ca);
        b.benef = b.ca - r.lignes.reduce((t, l) => t + l[1], 0);
        b.detail = { ventes: r.ventes, cap: r.cap, lignes: r.lignes, extra: r.extra || '' };
        // Rapport qualité-prix : des prix au-dessus de la qualité offerte abîment la réputation, l'inverse la renforce
        if (!S.noPrix) b.rep = clamp(Math.round(b.rep + ((b.qual ?? 50) - 50 * (b.px || 1)) / 4));
      } else {
        const demande = (0.6 + b.rep / 125) * E.mult * (0.85 + rand() * 0.3) * (b.choc || 1);
        b.ca = Math.round(B.base * b.niveau ** 0.8 * demande * clientsQuartier(b.type, b.quartier));
        b.benef = Math.round(b.ca * B.mb - B.fixe * b.niveau ** 0.95 * ((b.salaires || 1) + 0.45 * (loyerQuartier(b.quartier) - 1)) - (b.assure ? b.investi * 0.015 : 0));
      }
      b.choc = 1;
      const moy = [...b.hist.slice(-2).map((h) => h.benef), b.benef].reduce((t, v) => t + v, 0) / (Math.min(2, b.hist.length) + 1);
      b.valo = Math.max(0, Math.round(b.investi * 0.3 + Math.max(0, moy) * 3.5 * E.val ** 0.5));
      b.rep = clamp(Math.round(b.rep + (50 - b.rep) * 0.12 + rnd(-4, 3)));
      if (s.justice.prison === 0) s.money += b.benef;
      else b.benef = Math.round(b.benef * 0.5) - 10000;
      b.pertes = b.benef < 0 ? b.pertes + 1 : 0;
      if (b.pertes >= 3 || (b.pertes >= 2 && s.money < 0)) { faillite(s, b, `${b.nom} est en liquidation après ${b.pertes} années de pertes.`); continue; }
    }
    b.hist.push({ age: s.age, ca: b.ca, benef: b.benef, users: b.users });
    if (b.hist.length > 12) b.hist.shift();
  }
  // Un imprévu par an pour un patron (pas systématique)
  const actifs = s.business.filter((x) => x.annees >= 1);
  if (actifs.length && s.justice.prison === 0 && chance(0.6)) {
    const b = pick(actifs);
    s.mem.biz = b.uid;
    s.queue.push(pick(BUSINESS[b.type].startup ? SU_EVENTS : BIZ_EVENTS));
  }
}

// ---------- Contacts ----------
export function findContact(s, role) {
  role ||= pick(Object.keys(ROLES).filter((r) => !ROLES[r].crime || s.stats.crime >= 10 || s.stats.reputation >= 20));
  const o = pick(Object.keys(ORIGINES));
  const genre = chance(0.75) ? 'h' : 'f';
  const c = newPerson(s, 'contact', { genre, origine: o, prenom: nameFor(o, genre), nom: surnameFor(o), age: s.age + rnd(-8, 15), rel: rnd(35, 60) });
  c.role = role;
  c.tarif = Math.round((0.7 + rand() * 0.6) * 100) / 100; // 0.7 = très avantageux
  c.qualite = Math.round((0.75 + rand() * 0.55) * 100) / 100;
  c.fiab = Math.round((0.6 + rand() * 0.4) * 100) / 100;
  s.relations.push(c);
  sms(s, c.prenom, pick(['On m’a parlé de toi. On peut faire affaire.', 'Salut, c’est le contact de ton pote. Je suis dispo.', 'Enregistre mon numéro. Discrétion avant tout.']), ROLES[role].nom);
  return c;
}
export const contactsOf = (s, role) => s.relations.filter((r) => r.vivant && r.lien === 'contact' && (!role || r.role === role));

// ---------- Blanchiment par d'autres (v1.9.2) ----------
// Un contact (blanchisseur, banquier) ou un proche qui a un métier fait passer ton liquide dans ses comptes,
// contre une commission. Plafond par personne et par an ; le contact négocié (tarif) prend moins.
export const BLANCHIMENT = {
  blanchisseur: { cap: 60000, com: 0.25, risque: 0.05 },
  banquier: { cap: 400000, com: 0.15, risque: 0.03 },
  proche: { cap: 20000, com: 0.1, risque: 0.04 },
};
const LIENS_PROCHES = ['ami', 'fratrie', 'cousin', 'oncle', 'tante', 'conjoint', 'partenaire', 'mere', 'pere'];
const typeBlanchiment = (r) => (r.lien === 'contact' ? (BLANCHIMENT[r.role] && r.role !== 'proche' ? r.role : null) : LIENS_PROCHES.includes(r.lien) && r.age >= 25 && r.rel >= 60 && r.job ? 'proche' : null);
export function offreBlanchiment(s, r) {
  const t = r?.vivant ? typeBlanchiment(r) : null;
  if (!t || s.age < 18) return null;
  const B = BLANCHIMENT[t];
  const deja = r.lave?.age === s.age ? r.lave.m : 0;
  const com = Math.min(0.5, Math.round(B.com * (r.lien === 'contact' ? r.tarif || 1 : 1) * 100) / 100);
  return { type: t, reste: Math.max(0, B.cap - deja), com, refus: r.lave?.age === s.age && r.lave.refus };
}
export const blanchisseurs = (s) => s.relations.filter((r) => offreBlanchiment(s, r));
export function blanchirAvec(s, rid) {
  const r = s.relations.find((x) => x.id === rid);
  const o = offreBlanchiment(s, r);
  if (!o) return { r: '', err: true };
  if (o.refus) return { r: `${r.prenom} t’a déjà dit non cette année.`, err: true };
  const m = Math.min(o.reste, s.sale);
  if (m <= 0) return { r: o.reste <= 0 ? `${r.prenom} ne peut plus rien passer cette année.` : 'Tu n’as pas de liquide à blanchir.', err: true };
  // Un proche peut refuser : il risque gros pour toi
  if (o.type === 'proche' && !chance(0.3 + r.rel / 200 - (r.lien === 'mere' || r.lien === 'pere' ? 0.15 : 0))) {
    r.lave = { age: s.age, m: 0, refus: 1 };
    r.rel = clamp(r.rel - 12);
    return { r: `${r.prenom} refuse : « Je ne veux pas être mêlé${r.genre === 'f' ? 'e' : ''} à ça. »`, err: true };
  }
  const net = Math.round(m * (1 - o.com));
  s.sale -= m;
  s.money += net;
  r.lave = { age: s.age, m: (r.lave?.age === s.age ? r.lave.m : 0) + m };
  s.flags.compta_creative = true;
  // Traque du fisc (actualité) : risque ×1,6 pendant deux ans
  if (chance((BLANCHIMENT[o.type].risque + (s.justice.recherche || 0) * 0.02) * (s.actu?.fisc >= anneeDe(s) ? 1.6 : 1))) {
    if (o.type === 'proche') r.rel = clamp(r.rel - 25);
    apply(s, { arrest: { motif: 'Blanchiment d’argent', peine: [1, 4] } });
    return { r: o.type === 'proche' ? `Tracfin remonte les virements jusqu’à ${r.prenom}. Vous êtes convoqués tous les deux.` : `Le circuit de ${r.prenom} était surveillé. La police t’attendait.`, err: true };
  }
  if (o.type === 'proche') r.rel = clamp(r.rel - 3);
  addLog(s, `${euros(m)} blanchis par ${r.prenom} : ${euros(net)} sur ton compte.`);
  return { r: `${r.prenom} fait passer ${euros(m)} dans ses comptes : ${euros(net)} arrivent sur ton compte (commission ${euros(m - net)}).`, good: true };
}

// ---------- Réseau ----------
export function startNetwork(s) {
  if (s.reseau) return { r: 'Tu as déjà ton réseau.', err: true };
  if (s.stats.crime < 30 && s.carriere?.id !== 'reseau') return { r: 'Savoir-faire criminel 30 requis.', err: true };
  if (!payerLiquide(s, 15000)) return { r: 'Il te faut 15 000 € de mise de départ (liquide ou compte).', err: true };
  s.reseau = { points: 1, lieux: ['cite'], infl: { cite: 60 }, guetteurs: 2, vendeurs: 2, bras: 0, fournisseur: null, chaleur: 15, tension: 20, hist: [] };
  addLog(s, 'Tu montes ton propre réseau.');
  return { r: 'Ton point est ouvert. Il te faut maintenant un fournisseur.', good: true };
}
export function networkAction(s, act, arg) {
  const n = s.reseau;
  if (!n) return { r: '', err: true };
  if (act === 'fournisseur') {
    n.fournisseur = Number(arg);
    const c = s.relations.find((r) => r.id === n.fournisseur);
    sms(s, c.prenom, `Deal. Prix ${c.tarif < 0.9 ? 'd’ami' : c.tarif > 1.1 ? 'salé, mais la qualité suit' : 'correct'}. Livraison jeudi.`, 'Fournisseur');
    return { r: `${c.prenom} devient ton fournisseur.`, good: true };
  }
  if (act === 'implanter' || act === 'force' || act === 'defendre') return influenceAction(s, act, arg);
  if (act === 'quitter') {
    const L = lieuxReseau(n);
    const e = L.find((x) => x.id === arg);
    if (!e) return { r: '', err: true };
    if (L.length < 2) return { r: 'C’est ton dernier point : ferme plutôt le réseau.', err: true };
    n.lieux = n.lieux.filter((id) => id !== arg);
    n.points = n.lieux.length;
    n.infl[arg] = 30;
    n.chaleur = clamp(n.chaleur - Math.round(e.police / 2));
    n.tension = clamp(n.tension - Math.round(e.conv / 4));
    addLog(s, `Ton réseau quitte ${e.nom.toLowerCase()}.`);
    return { r: `Tu laisses ${e.nom.toLowerCase()}. Moins de chaleur, moins de rivaux.`, good: true };
  }
  if (act === 'chercher') {
    if (s.energie <= 0) return { r: 'Plus d’énergie cette année.', err: true };
    s.energie--;
    const role = ['fournisseur', 'blanchisseur', 'banquier'].includes(arg) ? arg : 'fournisseur';
    const c = findContact(s, role);
    return { r: `${c.prenom} ${c.nom} (${ROLES[role].nom.toLowerCase()}) t’envoie un message. Il est dans tes contacts.`, good: true };
  }
  if (act === 'guetteur' || act === 'vendeur') {
    n[act + 's']++;
    return { r: `Un ${act} de plus dans l’équipe.`, good: true };
  }
  if (act === 'bras') {
    n.bras = (n.bras || 0) + 1;
    return { r: 'Un gros bras de plus : ta force de frappe monte.', good: true };
  }
  if (act === 'virer_bras') {
    if (!n.bras) return { r: '', err: true };
    n.bras--;
    return { r: 'Un gros bras de moins.', good: true };
  }
  if (act === 'virer') {
    if (n.vendeurs > 1) n.vendeurs--;
    else if (n.guetteurs > 0) n.guetteurs--;
    return { r: 'Tu réduis l’équipe.', good: true };
  }
  if (act === 'fermer') {
    s.reseau = null;
    addLog(s, 'Tu fermes ton réseau.');
    return { r: 'Réseau fermé. Tu redeviens discret.', good: true };
  }
  const m = MISSIONS.find((x) => x.id === act);
  if (!m) return { r: '', err: true };
  if (s.energie <= 0) return { r: 'Plus d’énergie cette année.', err: true };
  if (s.sale + Math.max(0, s.money) < m.cout) return { r: `Il te faut ${euros(m.cout)} (liquide ou compte).`, err: true };
  s.energie--;
  payerLiquide(s, m.cout);
  const ok = chance(m.p + s.stats.crime / 400 + s.stats.reputation / 500);
  n.chaleur = clamp(n.chaleur + rnd(3, 10));
  if (!ok) {
    if (m.id === 'go_fast' && chance(0.5)) {
      apply(s, { arrest: { motif: 'Importation de stupéfiants', peine: [4, 10] } });
      return { r: 'Go-fast intercepté par les douanes sur l’A7. La voiture était pleine.', err: true };
    }
    if (chance(0.35)) apply(s, { recherche: 1, motif: 'Trafic de stupéfiants' });
    if (m.id === 'rival' && chance(0.3)) apply(s, { sante: -25 });
    return { r: `Mission ratée : ${m.nom.toLowerCase()}.`, err: true };
  }
  if (m.id === 'dette') {
    s.sale += 8000;
  }
  if (m.id === 'rival') {
    n.tension = clamp((n.tension ?? 20) - 30);
    s.stats.reputation = clamp(s.stats.reputation + 10);
  }
  if (m.id === 'flic') n.chaleur = clamp(n.chaleur - 30);
  if (m.id === 'go_fast') {
    const g = rnd(35000, 90000);
    s.sale += g;
  }
  return { r: `Mission réussie : ${m.nom.toLowerCase()}.`, good: true };
}

// Réseau (v1.9.2). Chaque point a un emplacement (EMPLACEMENTS) : son attractivité fait les ventes et le nombre de
// vendeurs qu'il fait vivre, sa convoitise attire les rivaux, ses passages de police font monter la chaleur.
// Les vendeurs vont d'abord aux meilleurs points. Un guetteur couvre deux vendeurs : sans lui, ils vendent 40 % de moins.
// Les guetteurs en plus freinent la chaleur. Gros gains, gros risques : descentes, guerres, saisie du liquide.
export const SALAIRES = { guetteur: 6000, vendeur: 9000, bras: 12000 };
const EMPL = Object.fromEntries(EMPLACEMENTS.map((e) => [e.id, e]));
const ORDRE_DEFAUT = ['cite', 'parking', 'zone', 'fac', 'gare', 'nuit', 'four'];
export const capLieu = (e) => 2 + Math.floor(e.attr / 20);
/** Les emplacements du réseau, accordés au nombre de points (anciennes sauvegardes, événements qui ôtent un point). */
export function lieuxReseau(n) {
  n.lieux = (Array.isArray(n.lieux) ? n.lieux : []).filter((id, i, a) => EMPL[id] && a.indexOf(id) === i);
  while (n.lieux.length < n.points) {
    const libre = ORDRE_DEFAUT.find((id) => !n.lieux.includes(id));
    if (!libre) break;
    n.lieux.push(libre);
  }
  while (n.lieux.length > Math.max(1, n.points)) n.lieux.pop();
  if (!n.lieux.length) n.lieux = ['zone'];
  n.points = n.lieux.length;
  n.tension ??= 20;
  n.bras ??= 0;
  // Influence (v1.9.2) : au moins 50 % sur tes points, moins de 50 % ailleurs
  n.infl ||= {};
  for (const id of Object.keys(EMPL)) {
    const tenu = n.lieux.includes(id);
    if (tenu && !(n.infl[id] >= 50)) n.infl[id] = 70;
    if (!tenu && n.infl[id] >= 50) n.infl[id] = 40;
  }
  return n.lieux.map((id) => EMPL[id]);
}
export function bilanReseau(s) {
  const n = s.reseau;
  const f = s.relations.find((r) => r.id === n.fournisseur && r.vivant);
  const L = lieuxReseau(n).slice().sort((a, b) => b.attr - a.attr);
  let reste = n.vendeurs, gardes = n.guetteurs * 2, brut = 0, actifs = 0, sansGuetteur = 0;
  const parLieu = {};
  for (const e of L) {
    const v = Math.min(reste, capLieu(e));
    const cov = Math.min(v, gardes);
    reste -= v;
    gardes -= cov;
    actifs += v;
    sansGuetteur += v - cov;
    parLieu[e.id] = v;
    brut += (cov + (v - cov) * 0.6) * 800 * e.attr + 600 * e.attr; // chaque vendeur, plus les clients de passage
  }
  const vente = Math.round(f ? brut * f.qualite * (n.boost ?? 1) : n.vendeurs * 3000);
  const achat = Math.round(f ? vente * 0.3 * f.tarif : 0);
  const salaires = n.guetteurs * SALAIRES.guetteur + n.vendeurs * SALAIRES.vendeur + (n.bras || 0) * SALAIRES.bras;
  // Chaleur : la police suit les points fréquentés ; les guetteurs en plus la tiennent à distance
  const police = L.reduce((t, e) => t + e.police, 0);
  const chaleur = Math.round(police + n.vendeurs - n.guetteurs * 2 - 3);
  // Tension : les rivaux veulent les points convoités ; ta réputation et tes guetteurs les dissuadent
  const conv = Math.max(...L.map((e) => e.conv));
  const tension = Math.round(conv * 0.3 + (L.length - 1) * 3 - s.stats.reputation / 10 - Math.max(0, n.guetteurs - n.vendeurs / 2) - 4);
  return { vente, achat, salaires, net: vente - achat - salaires, actifs, inutiles: n.vendeurs - actifs, sansGuetteur, fournisseur: f, parLieu, lieux: L, chaleur, tension, convoite: L[0] };
}
/** Gain annuel d'un emplacement tenu au complet (vendeurs et guetteurs), avec ton fournisseur. */
export function gainEmplacement(s, e) {
  const f = s.relations.find((r) => r.id === s.reseau?.fournisseur && r.vivant);
  const v = capLieu(e), g = Math.ceil(v / 2);
  const vente = (v * 800 * e.attr + 600 * e.attr) * (f?.qualite || 1);
  return Math.round(vente * (1 - 0.3 * (f?.tarif || 1)) - v * SALAIRES.vendeur - g * SALAIRES.guetteur);
}
// ---------- Influence et guerres de territoire (v1.9.2) ----------
// Un point ne s'achète pas : il se prend. S'implanter (lent), coup de force (rapide, risqué), défendre ses points.
// Tout se paie (liquide d'abord) : marchandise offerte, voitures, armes, renforts.
export const clanDe = (e) => CLANS[e.clan];
/** Ta force de frappe : gros bras d'abord, puis équipe, réputation et savoir-faire. */
export const puissance = (s) => {
  const n = s.reseau;
  return Math.round((n?.bras || 0) * 10 + (n?.guetteurs || 0) * 1.5 + (n?.vendeurs || 0) + s.stats.reputation / 3 + s.stats.crime / 5);
};
/** Ce que rapporte un point tenu au complet, en référence (fournisseur moyen) : la base de tous les prix de guerre. */
export const rendement = (e) => {
  const v = capLieu(e);
  return Math.max(10000, Math.round((v * 800 * e.attr + 600 * e.attr) * 0.7 - v * SALAIRES.vendeur - Math.ceil(v / 2) * SALAIRES.guetteur));
};
// Les prix suivent la rentabilité du point : un petit point se prend pour presque rien, le « four » coûte cher
const arrondi = (x) => Math.round(x / 500) * 500;
export const coutImplant = (e) => Math.max(1500, arrondi(rendement(e) * 0.06));
export const coutForce = (e) => Math.max(3000, arrondi(rendement(e) * 0.15));
export const coutDefense = (e) => Math.max(2000, arrondi(rendement(e) * 0.08));
export const coutRiposte = (e) => Math.max(3000, arrondi(rendement(e) * 0.12));
export const coutRenforts = (e) => Math.max(6000, arrondi(rendement(e) * 0.25));
export const chanceForce = (s, e) => Math.max(0.1, Math.min(0.9, 0.5 + (puissance(s) - clanDe(e).force) / 120));
const rapport = (s, e, min, max) => Math.max(min, Math.min(max, puissance(s) / clanDe(e).force));
/** Ce que tes rivaux grignotent chaque année sur un de tes points (avant le hasard). */
export function pressionClan(s, e) {
  const n = s.reseau;
  const pression = (e.conv / 8) * (clanDe(e).force / 60) * (0.6 + (n.tension ?? 20) / 100);
  // Tes gros bras et guetteurs se partagent entre tous tes points
  const defense = ((n.bras || 0) * 2.5 + n.guetteurs * 0.4) / Math.sqrt(Math.max(1, n.lieux?.length || 1)) + s.stats.reputation / 25;
  return Math.round(pression - defense);
}
function prendre(s, e) {
  const n = s.reseau;
  n.lieux.push(e.id);
  n.points = n.lieux.length;
  n.tension = clamp(n.tension + Math.round(e.conv / 5));
  s.stats.reputation = clamp(s.stats.reputation + Math.round(e.attr / 15));
  addLog(s, `${clanDe(e).nom} recule : ${e.nom} est à toi.`);
  return ` ${clanDe(e).nom} recule : ${e.nom.toLowerCase()} est à toi !`;
}
function influenceAction(s, act, id) {
  const n = s.reseau;
  const e = EMPL[id];
  if (!e) return { r: '', err: true };
  const L = lieuxReseau(n);
  const tenu = L.some((x) => x.id === id);
  const clan = clanDe(e);
  if (act === 'defendre' ? !tenu : tenu) return { r: '', err: true };
  if (s.energie <= 0) return { r: 'Plus d’énergie cette année.', err: true };
  const cout = act === 'implanter' ? coutImplant(e) : act === 'force' ? coutForce(e) : coutDefense(e);
  if (!payerLiquide(s, cout)) return { r: `Il te faut ${euros(cout)} (liquide ou compte).`, err: true };
  s.energie--;
  const avant = n.infl[id] || 0;
  if (act === 'implanter') {
    // Marchandise à prix cassé, petits vendeurs envoyés sur place : lent, mais peu de risques
    const g = Math.round(rnd(6, 12) * rapport(s, e, 0.4, 1.6));
    n.infl[id] = Math.min(100, avant + g);
    n.chaleur = clamp(n.chaleur + Math.round(e.police / 4));
    const pris = n.infl[id] >= 50 ? prendre(s, e) : '';
    return { r: `Tes gars s’installent discrètement : influence ${avant} → ${n.infl[id]} %.${pris}`, good: true };
  }
  if (act === 'defendre') {
    const g = Math.round(rnd(12, 22) * rapport(s, e, 0.6, 1.4));
    n.infl[id] = Math.min(100, avant + g);
    n.tension = clamp(n.tension - 8);
    return { r: `Renforts, rondes, voitures devant le point : influence ${avant} → ${n.infl[id]} %. ${clan.nom} le voit.`, good: true };
  }
  // Coup de force : voitures, armes, une nuit pour tout jouer
  s.stats.crime = clamp(s.stats.crime + 3);
  n.chaleur = clamp(n.chaleur + Math.round(e.police / 2));
  if (chance(chanceForce(s, e))) {
    n.infl[id] = Math.min(100, avant + rnd(25, 40));
    s.stats.reputation = clamp(s.stats.reputation + 4);
    const pris = n.infl[id] >= 50 ? prendre(s, e) : '';
    return { r: `Le coup de force passe : ${clan.nom} perd du terrain (influence ${avant} → ${n.infl[id]} %).${pris}`, good: true };
  }
  n.infl[id] = Math.max(0, avant - rnd(5, 12));
  n.tension = clamp(n.tension + 10);
  let r = `${clan.nom} vous attendait. Retraite (influence ${avant} → ${n.infl[id]} %).`;
  if (n.bras > 0 && chance(0.4)) {
    n.bras--;
    r += ' Un de tes gros bras ne revient pas.';
  }
  if (chance(0.45)) {
    apply(s, { sante: -rnd(15, 40) });
    r += ' Tu es blessé{e}.';
  }
  if (chance(0.2 + clan.force / 400)) {
    apply(s, { recherche: 1, motif: 'Violences en bande organisée' });
    r += ' La police a des noms.';
  }
  return { r, err: true };
}

function networkTick(s) {
  const n = s.reseau;
  if (!n || s.justice.prison > 0) return;
  const f = s.relations.find((r) => r.id === n.fournisseur && r.vivant);
  const r = bilanReseau(s);
  n.boost = 1;
  const net = r.net;
  n.dernier = { vente: r.vente, achat: r.achat, salaires: r.salaires };
  // Les gains arrivent en liquide (argent sale) ; une année à perte se paie en liquide, puis sur le compte
  if (net >= 0) s.sale += net;
  else {
    const l = Math.min(s.sale, -net);
    s.sale -= l;
    s.money -= -net - l;
  }
  n.chaleur = clamp(n.chaleur + r.chaleur + rnd(-4, 4));
  n.tension = clamp(n.tension + r.tension + rnd(-5, 5));
  n.hist.push({ age: s.age, net });
  if (n.hist.length > 10) n.hist.shift();
  addLog(s, `Réseau : ${net >= 0 ? '+' : ''}${euros(net)} sur l’année, en liquide.`);
  if (chance(n.chaleur / 150)) s.queue.unshift('descente_reseau');
  // Guerres de territoire : chaque clan grignote ton influence sur les points qu'il veut reprendre
  let front = null;
  for (const e of r.lieux) {
    const perte = Math.max(0, pressionClan(s, e) + rnd(-3, 3));
    n.infl[e.id] = Math.max(0, (n.infl[e.id] ?? 70) - perte);
    if (n.infl[e.id] < 50 && n.lieux.length > 1) {
      n.lieux = n.lieux.filter((id) => id !== e.id);
      n.points = n.lieux.length;
      addLog(s, `${clanDe(e).nom} reprend ${e.nom.toLowerCase()}.`);
      sms(s, 'Numéro masqué', `${clanDe(e).nom} a repris ${e.nom.toLowerCase()}. Tes gars ont dû partir.`, '');
    } else if (n.infl[e.id] < 62 && (!front || n.infl[e.id] < n.infl[front.id])) front = e;
  }
  for (const id of Object.keys(n.infl)) if (!n.lieux.includes(id)) n.infl[id] = Math.max(0, n.infl[id] - rnd(2, 5));
  if (front && chance(0.6)) {
    s.mem.pointConvoite = front.nom;
    s.mem.pointConvoiteId = front.id;
    s.mem.clanRival = clanDe(front).nom;
    s.mem.coutRiposte = coutRiposte(front);
    s.mem.coutRenforts = coutRenforts(front);
    s.queue.push('guerre_gangs');
  }
  if (n.chaleur >= 45 && chance(0.25)) s.queue.push(chance(0.5) ? 'enquete_ofast' : 'indic_equipe');
  if (f && chance((1 - f.fiab) * 0.5)) s.queue.push('fournisseur_trahit');
}

// ---------- Voyages & cavale ----------
export function destsFor(s) {
  return DESTS.map((d) => (d.id === 'pays' ? { ...d, ville: s.id.pays, pays: s.id.pays, hide: s.id.origine === 'france' } : d)).filter((d) => !d.hide);
}
export function travel(s, id) {
  const d = destsFor(s).find((x) => x.id === id);
  if (!d) return { r: '', err: true };
  if (s.id.statut === 'sans_papiers') return { r: 'Impossible de voyager sans papiers.', err: true };
  if (s.money < d.prix) return { r: `Il te faut ${euros(d.prix)}.`, err: true };
  if (s.energie <= 0) return { r: 'Plus d’énergie cette année.', err: true };
  s.energie--;
  s.money -= d.prix;
  s.voyage = { ville: d.ville, pays: d.pays, scene: d.scene, id: d.id };
  s.cpt = s.cpt || { voyages: 0, aide: 0 };
  s.cpt.voyages = (s.cpt.voyages || 0) + 1;
  s.lieu = null;
  s.stats.bonheur = clamp(s.stats.bonheur + rnd(10, 18));
  s.stats.sante = clamp(s.stats.sante + 2);
  addLog(s, `Voyage : ${d.ville}.`);
  sms(s, 'Air France', `Bon vol vers ${d.ville} ✈️ Embarquement porte 32.`, '');
  s.queue.push(pick(['voyage_rencontre', 'voyage_galere', 'voyage_fete', 'voyage_coup']));
  return { r: `Bienvenue à ${d.ville} !`, good: true, days: rnd(5, 14) };
}
export function flee(s, id) {
  const d = destsFor(s).find((x) => x.id === id);
  if (!d) return { r: '', err: true };
  const cost = d.prix * 4 + 5000;
  if (s.money < cost) return { r: `Il te faut ${euros(cost)} (billet, faux passeport, planque).`, err: true };
  s.money -= cost;
  const faux = s.relations.some((r) => r.vivant && r.role === 'faussaire');
  if (!faux && chance(0.25)) {
    apply(s, { arrest: { motif: (s.justice.motif || 'Fuite') + ' et tentative de fuite', peine: [2, 6] } });
    return { r: 'Contrôle à l’aéroport. Ton nom sort sur l’écran…', err: true };
  }
  s.cavale = { ville: d.ville, pays: d.pays, scene: d.scene, secu: d.secu, depuis: s.age };
  s.voyage = null;
  s.flags.cavale = true;
  if (s.carriere && !['crime', 'artiste'].includes(career(s).cat)) apply(s, { job: null });
  addLog(s, `Cavale : tu fuis à ${d.ville}.`);
  sms(s, 'Numéro masqué', 'Bien arrivé ? Change de puce. Personne doit savoir où t’es.', '');
  return { r: `Tu atterris à ${d.ville}${faux ? ' avec un faux passeport' : ''}. Nouvelle vie, sous un faux nom.`, good: true };
}
export function comeBack(s) {
  if (!s.cavale) return { r: '', err: true };
  const w = s.justice.recherche;
  s.cavale = null;
  delete s.flags.cavale;
  if (w > 0 && chance(0.3 + w * 0.1)) {
    apply(s, { arrest: { motif: s.justice.motif || 'Mandat d’arrêt', peine: [2, 6] } });
    return { r: 'Arrêté{e} à la descente de l’avion.', err: true };
  }
  return { r: 'Retour en France. Profil bas.', good: true };
}

export function moveCity(s, ville) {
  if (!VILLES.includes(ville)) return { r: '', err: true };
  if (!adult(s)) return { r: 'Il faut être majeur.', err: true };
  if (inPrison(s)) return { r: 'Impossible en détention.', err: true };
  if (s.money < 3000) return { r: 'Il te faut 3 000 €.', err: true };
  if (s.id.statut === 'au_pays') return { r: 'Tu vis au pays.', err: true };
  s.money -= 3000;
  s.id.ville = ville;
  s.chezParents = false;
  if (!s.logement || s.logement === 'pays') s.logement = 'hlm';
  addLog(s, `Déménagement à ${ville}.`);
  s.queue.push('nouvelle_ville');
  return { r: `Bienvenue à ${ville} !`, good: true };
}

// ---------- Casino ----------
const ROUGE = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const misePasOk = (s, bet) => !Number.isFinite(bet) || bet <= 0 || bet > s.money || !adult(s) || inPrison(s);
export function roulette(s, bet, choice) {
  bet = Math.floor(bet);
  if (misePasOk(s, bet)) return { r: 'Mise invalide.', err: true };
  if (bet > 500000) return { r: 'Limite de la table : 500 000 € par mise.', err: true };
  const n = rnd(0, 36);
  const color = n === 0 ? 'vert' : ROUGE.includes(n) ? 'rouge' : 'noir';
  let mult = 0;
  if (choice === color) mult = color === 'vert' ? 36 : 2;
  else if (choice === 'pair' && n && n % 2 === 0) mult = 2;
  else if (choice === 'impair' && n % 2 === 1) mult = 2;
  else if (String(n) === String(choice)) mult = 36;
  return settle(s, bet, mult, { n, color });
}
const SYM = ['7', '★', '♦', '♣', '♥', 'BAR'];
export function slots(s, bet) {
  bet = Math.floor(bet);
  if (misePasOk(s, bet)) return { r: 'Mise invalide.', err: true };
  if (bet > 500000) return { r: 'Limite de la table : 500 000 € par mise.', err: true };
  const r = [0, 1, 2].map(() => pick(SYM));
  let mult = 0;
  if (r[0] === r[1] && r[1] === r[2]) mult = r[0] === '7' ? 50 : r[0] === 'BAR' ? 20 : 10;
  else if (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) mult = 1;
  return settle(s, bet, mult, { reels: r });
}
function settle(s, bet, mult, res) {
  const delta = Math.round(bet * mult - bet);
  s.money += delta;
  if (delta >= 0) s.casino.gagne += delta;
  else s.casino.perdu -= delta;
  s.stats.bonheur = clamp(s.stats.bonheur + (delta > 0 ? 2 : -1));
  if (Math.abs(delta) > 100000) addLog(s, `Casino : ${delta > 0 ? 'gain' : 'perte'} de ${euros(Math.abs(delta))}.`);
  if (s.casino.perdu > 200000 && !s.flags.accro_jeu) {
    s.flags.accro_jeu = true;
    s.queue.push('accro_casino');
  }
  return { ...res, delta, mult, win: delta > 0 };
}

// ---------- Santé : le sport et le médecin deviennent essentiels ----------
function healthTick(s) {
  if (s.age >= 16) {
    if (!s.annee.sport) {
      s.stats.forme = clamp(s.stats.forme - rnd(1, 3));
      if (s.age > 35 && s.stats.forme < 30) s.stats.sante = clamp(s.stats.sante - 1);
    } else s.stats.sante = clamp(s.stats.sante + Math.min(3, s.annee.sport));
    if (s.age > 55 && !s.annee.medecin && chance(0.5)) s.stats.sante = clamp(s.stats.sante - rnd(1, 2));
  }
  s.annee = { sport: 0, medecin: 0, use: {}, posts: 0, sons: 0 };
}

function cavaleTick(s) {
  if (!s.cavale) return;
  if (chance(s.cavale.secu * (s.justice.recherche >= 3 ? 1.3 : 0.8))) s.queue.unshift('extradition');
}

// Appelé une fois par an par le moteur.
export function worldTick(s) {
  ecoTick(s);
  assetsTick(s);
  businessTick(s);
  networkTick(s);
  healthTick(s);
  cavaleTick(s);
  s.voyage = null;
  s.avec = [];
  if (s.securite > 0 && s.justice.prison === 0) s.money -= s.securite * 42000;
}

registerFx('contact', (s, role) => findContact(s, role === true ? null : role));

export { ASSETS, BUSINESS, ROLES, DESTS, MISSIONS, EMPLACEMENTS, CLANS };
