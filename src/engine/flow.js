import { rand } from './hitman.js';
import { rnd, pick, chance, clamp, weighted, euros, ans } from './rng.js';
import { DAY, HOUR, birthdayAt, setHour, rollMeteo, pickHour, hourOf, isWeekday } from './time.js';
import {
  apply, tpl, addLog, die, arrest, career, salary, jobTitle, changeLevel, setCareer, giveDiploma, partnerOf,
  parentsOf, childrenOf, ensureFriend, newPerson, createLife, partnerGenre, g,
} from './core.js';
import { EVENTS, EV } from '../data/events.js';
import { PORTES, PRIO_PORTE } from '../data/portes.js';
import { portesDuReve } from '../data/destins.js';
import { ACTIVITIES, ACT } from '../data/activities.js';
import { CAREERS, canApply, dipRank } from '../data/careers.js';
import { HOUSING, originScene } from '../data/housing.js';
import { MILIEUX, TRAITS, TALENTS } from '../data/identity.js';
import { randomLook } from '../data/look.js';
import { worldTick, migrate, patrimoine, eco, ecoEmbauche } from './economy.js';
import { life2Tick, migrate3, DISEASES, friendService } from './life2.js';
import { messagesTick, runPlan } from './messages.js';
import { energieMax } from '../data/unlocks.js';
import { transmettreFamille, legsGrandParent, souvenir, blesse, sen, trait, bilanSouvenirs } from './npc.js';
import { goalsTick, checkGoals } from './goals.js';
import { bankTick, succession, resteSur, solderSur, dette } from './bank.js';
import { defiTick } from './defis.js';
import { skillsTick, gagnerTout, bonusPromo, bonusEmbauche, revenuFreelance } from './skills.js';
import { fameTick, bonusRep } from './fame.js';
import { digitalTick } from './digital.js';
import { existe, histoireTick } from './epoque.js';
import { actuTick, bonusTech, politique } from './actu.js';
import { histoireActivite } from '../data/events13.js';
import { lifestyleTick, vehiculeCouts } from './lifestyle.js';
import { storiesTick } from './stories.js';
import { enqueteTick, syncJustice } from './justice.js';
import { metierTick, renom } from './metiers.js';
import { pouvoirTick, syncPouvoir, tauxPerso } from './pouvoir.js';
import { policeTick } from './police.js';
import { affaireTick } from './enquete.js';
import { hierarchieTick } from './hierarchie.js';
import { integriteTick } from './integrite.js';
import { serviceTick } from './service.js';
import { DEUIL_PAR_LIEN } from '../data/scenarios/deuils.js';
import { ACT_XP, FILIERES } from '../data/skills.js';
const DISEASE_NOM = new Proxy({}, { get: (_, k) => DISEASES[k]?.nom || 'Maladie' });

export const busy = (s) => !!(s.current || s.result);
export const inPrison = (s) => s.justice.prison > 0;

// ---------- Temps ----------
export function advanceTime(s, days, hourRange) {
  const limit = birthdayAt(s.birthT, s.age + 1) - 2 * HOUR;
  const prev = s.t;
  let t = setHour(prev + days * DAY, pickHour(hourRange));
  if (t <= prev) t = prev + rnd(1, 4) * HOUR;
  s.t = Math.min(t, limit);
  s.meteo = rollMeteo(s.t, s.id.ville);
}

// ---------- Scène courante ----------
export function currentScene(s) {
  if (!s.vivant) return 'rue';
  if (inPrison(s)) return 'prison';
  if (s.lieu) return s.lieu === 'pays' ? originScene(s.id.origine) : s.lieu;
  if (s.voyage) return s.voyage.scene === 'pays' ? originScene(s.id.origine) : s.voyage.scene;
  if (s.cavale) return s.cavale.scene;
  if (s.expat && s.logement !== 'villa' && hourOf(s.t) >= 18) return s.expat.scene;
  const h = hourOf(s.t);
  const work = isWeekday(s.t) && h >= 9 && h < 18;
  if (work && s.carriere && s.age >= 16) return career(s).scene;
  if (work && s.age >= 3 && s.etudes.cursus && s.id.statut !== 'au_pays') return 'ecole';
  const sc = HOUSING[s.logement]?.scene || 'rue';
  return sc === 'pays' ? originScene(s.id.origine) : sc;
}

/** Tenue de métier ou de situation ; sc : la scène affichée (celle de l'événement en cours, sinon celle du moment). */
export function outfitOf(s, sc = currentScene(s)) {
  if (s.age < 3) return 'bebe';
  if (inPrison(s)) return 'prison';
  if (!s.chezParents && s.logement === 'rue') return 'sdf';
  if (sc === 'plage') return 'plage';
  const c = career(s);
  if (c && s.age >= 16 && sc === c.scene) return c.outfit;
  if (c && ['rap', 'police', 'militaire'].includes(c.outfit) && sc !== 'plage') return c.outfit;
  if (s.money > 600000 && s.look.style === 'chic' && !s.look.tenue) return 'luxe'; // une garde-robe choisie n'est jamais remplacée
  return s.look.style || 'casual';
}

// ---------- Événements ----------
// Garde générale sur le texte : vaut pour toutes les scènes, y compris celles écrites plus tard
const CHEZ_SOI = /\b(chez toi|ton voisin|ta voisine|tes voisins|ton immeuble|ton appart|ton salon|ta cuisine|ton propriétaire)\b/i;
const BOULOT = /\b(ton chef|ta cheffe|ton patron|ta patronne|tes collègues|un collègue|une collègue|open space|entretien annuel)\b/i;
function decale(s, e) {
  const cav = s.flags.cavale || s.cavale, sdf = s.logement === 'rue' && !s.chezParents;
  const cat = s.carriere && CAREERS[s.carriere.id]?.cat;
  const sansPatron = s.age >= 16 && !['classique', 'police', 'militaire', 'crime'].includes(cat);
  if (!cav && !sdf && !sansPatron) return false;
  let t;
  try { t = typeof e.txt === 'function' ? e.txt(s) : e.txt; } catch { return false; }
  if (typeof t !== 'string') return false;
  return ((cav || sdf) && CHEZ_SOI.test(t)) || (sansPatron && BOULOT.test(t));
}
function eligible(s, e) {
  if (e.chain || e.forced) return false;
  if (e.once && s.seen[e.id]) return false;
  if (e.where === 'prison' ? !inPrison(s) : inPrison(s) && e.where !== 'any') return false;
  if (e.age && (s.age < e.age[0] || s.age > e.age[1])) return false;
  if (!existe(s, 'ev', e.id)) return false; // pas d'appli ni de crypto en 1975
  try {
    return (!e.cond || !!e.cond(s)) && !decale(s, e);
  } catch (err) {
    console.warn('cond', e.id, err);
    return false;
  }
}

// Grandes étapes du couple : chance propre chaque année, jamais noyée dans la masse des autres événements
const JALONS = { rupture: 0.35, demande_mariage: 0.35, bebe: 0.16, rencontre: 0.17 };
function jalonsTick(s) {
  for (const [id, p] of Object.entries(JALONS)) {
    if (!eligible(s, EV[id]) || s.queue.includes(id)) continue;
    // Un refus fait patienter deux ans
    if (s.age - (s.lastSeen[id] ?? -99) < (id === 'rencontre' ? 3 : 2) || !chance(p / (1 + (id === 'rencontre' ? 0.4 : 0.2) * (s.nbSeen?.[id] || 0)))) continue;
    s.queue.push(id);
    return;
  }
}

// V1.5 · Portes d'entrée : de 9 à 45 ans, si aucune porte ne s'est ouverte depuis 3 ans, une chance sur deux
// qu'un chemin réellement possible se présente (sport, art, politique, entreprise, métiers). Sans elles,
// un joueur qui ne connaît pas les onglets ne croisait presque jamais les grands destins.
function porteDeLAnnee(s) {
  if (s.age < 9 || s.age > 45 || s.justice.prison > 0 || s.cavale || s.flags.cavale) return null;
  const derniere = Math.max(-99, ...PORTES.map((id) => s.lastSeen[id] ?? -99));
  if (s.age - derniere < 3 || !chance(0.5)) return null;
  const ok = PORTES.map((id) => EV[id]).filter((e) => e && !s.nbSeen?.[e.id] && eligible(s, e));
  const reve = portesDuReve(s); // le rêve choisi au menu passe devant
  return ok.length ? weighted(ok, (e) => (PRIO_PORTE[e.id] || 1) * (reve.includes(e.id) ? 6 : 1)) : null;
}

function pickYearEvents(s) {
  jalonsTick(s);
  const pool = EVENTS.filter((e) => !JALONS[e.id] && eligible(s, e));
  const porte = porteDeLAnnee(s);
  // L'enfance et l'adolescence comptent autant que le reste : un peu plus de moments ces années-là
  let n = s.age < 3 ? (chance(0.8) ? 1 : 0) : 1 + (chance(s.age < 18 ? 0.68 : 0.55) ? 1 : 0) + (chance(0.2) ? 1 : 0);
  // v1.9.2 : une année déjà chargée (procès, guerre, élection, compétition…) laisse moins de place au hasard
  const deja = s.queue.length;
  if (s.age >= 3 && deja) n = Math.max(0, n - deja);
  if (porte) {
    s.queue.push(porte.id);
    if (pool.includes(porte)) pool.splice(pool.indexOf(porte), 1);
    n--;
  }
  while (n-- > 0 && pool.length) {
    const e = weighted(pool, (x) => {
      const w = typeof x.w === 'function' ? x.w(s) : x.w ?? 1;
      const recent = s.lastSeen[x.id] != null && s.age - s.lastSeen[x.id] < 4;
      // Anti-répétition : chaque fois qu'un événement a déjà eu lieu dans cette vie, il devient plus rare (3 fois maximum)
      const n = s.nbSeen?.[x.id] || 0;
      if (n >= 3) return 0;
      return (recent ? w * 0.1 : w) / (1 + 1.5 * n);
    });
    if (!e) break;
    pool.splice(pool.indexOf(e), 1);
    s.queue.push(e.id);
  }
}

function baseTmp(s) {
  const p = partnerOf(s);
  return { ami: s.age >= 5 ? ensureFriend(s).prenom : 'ton voisin', partenaire: p?.prenom || '', pays: s.id.pays };
}

// Scènes forcées qui ont un sens derrière les murs (leur texte s'adapte à la cellule)
export const EN_CELLULE = new Set(['audience', 'proces', 'juge_enfants', 'extradition', 'evasion_j1', 'evasion_j2', 'sortie_prison', 'parloir', 'symptome', 'manque',
  'enquete_ofast', 'descente_reseau', 'indic_equipe', 'fournisseur_trahit', 'guerre_gangs', 'krach_boursier', 'recession_eco', 'pays_crise']);
// L'horloge suit la scène : « 6 h du matin. On frappe… », « Jeudi, 23 h. », « Il est 2 h 10. » se jouent à cette heure-là
// (le lendemain si elle est passée). Les heures citées en passant (« jusqu'à 3 h », « le journal de 20 h ») ne comptent pas.
const HEURE_SCENE = /(?:^|[.!?»]\s+)(?:[A-ZÀ-Ý][^.!?,]{0,24},\s*)?([0-9]{1,2}) h(?: ([0-9]{2}))?\b(?! ?(?:par|de route|de trajet|de retard))|\bIl est ([0-9]{1,2}) h(?: ([0-9]{2}))?\b/;
export function heureScene(txt) {
  const m = String(txt || '').match(HEURE_SCENE);
  if (!m) return null;
  const h = +(m[1] ?? m[3]), mn = +(m[2] ?? m[4] ?? 0);
  return h < 24 && mn < 60 ? [h, mn] : null;
}
function caleHeure(s, txt) {
  const hm = heureScene(txt);
  if (!hm) return;
  let t = setHour(s.t, hm[0], hm[1]);
  if (t <= s.t) t += DAY;
  if (t >= birthdayAt(s.birthT, s.age + 1) - 2 * HOUR) return; // jamais par-dessus l'anniversaire
  s.t = t;
  s.meteo = rollMeteo(s.t, s.id.ville);
}
export function presentNext(s) {
  if (busy(s) || !s.vivant) return;
  // Sorti{e} de prison : les scènes reportées reviennent, si elles ont encore un sens
  if (!inPrison(s) && s.mem.reportees?.length) for (const id of s.mem.reportees.splice(0)) { const e = EV[id]; let ok = !!e; try { ok = ok && (!e.cond || !!e.cond(s)); } catch { ok = false; } if (ok && !s.queue.includes(id)) s.queue.push(id); }
  if (!s.queue.length && s.plans?.length && s.plans[0].at <= s.t) runPlan(s);
  while (s.queue.length) {
    let id = s.queue.shift();
    // En détention, un deuil se vit derrière les murs : jamais d'enterrement en liberté
    if (inPrison(s) && /^deuil/.test(id) && id !== 'deuil_prison' && EV.deuil_prison) {
      s.mem.deuil_prison = s.mem[id] || 'Un proche';
      s.mem.deuil_prison_e = s.mem[`${id}_e`] || '';
      id = 'deuil_prison';
    }
    // Mis en file avant l'incarcération : l'examen attend la sortie, la retraite reviendra l'an prochain
    if (inPrison(s) && ['bac', 'apres_bac'].includes(id)) { (s.mem.examens ??= []).push(id); continue; }
    if (inPrison(s) && ['brevet', 'orientation'].includes(id)) continue; // reviennent d'eux-mêmes tant que tu es au collège
    if ((inPrison(s) || s.cavale || s.flags.cavale) && id === 'retraite') continue; // mise en file avant la prison ou la cavale : elle reviendra
    const ev = EV[id];
    if (!ev) {
      console.warn('Événement inconnu', id);
      continue;
    }
    // Règle générale : en détention, seules les scènes pensées pour la cellule passent ; les autres attendent la sortie
    if (inPrison(s) && !ev.chain && ev.where !== 'prison' && ev.where !== 'any' && (!EN_CELLULE.has(id) || (ev.sms && !s.flags.tel_prison))) {
      const r = (s.mem.reportees ??= []);
      if (r.length < 4 && !r.includes(id)) r.push(id);
      continue;
    }
    if (!ev.chain && !ev.forced && !eligible(s, ev)) continue;
    // Le pouvoir a pu être perdu, ou la guerre finie, entre la mise en file et maintenant
    if (/^(pouvoir|guerre)_/.test(id) && (!s.pouvoir || (id.startsWith('guerre_') && !s.pouvoir.guerre))) continue;
    s.tmp = ev.chain ? { ...s.tmp, ...baseTmp(s) } : baseTmp(s);
    if (ev.pre) ev.pre(s);
    s.seen[id] = true;
    s.lastSeen[id] = s.age;
    s.nbSeen ??= {};
    s.nbSeen[id] = (s.nbSeen[id] || 0) + 1;
    if (ev.avec) s.avec = avecIds(s, ev.avec);
    if (ev.sms) {
      const from = tpl(ev.sms, s);
      // L'auteur exact (rid) : un homonyme ou un ancien collègue retiré des contacts ne peut pas être confondu
      apply(s, { sms: { from, txt: typeof ev.txt === 'function' ? ev.txt(s) : ev.txt, rid: s.tmp.pnjId } });
    }
    s.current = { id, txt: tpl(ev.txt, s), cat: tpl(ev.cat || 'Vie', s), major: ev.major || 0, sms: ev.sms ? tpl(ev.sms, s) : null };
    if (!ev.sms) caleHeure(s, s.current.txt);
    return;
  }
}

function avecIds(s, k) {
  const alive = s.relations.filter((r) => r.vivant);
  if (k === 'partenaire') return alive.filter((r) => r.lien === 'partenaire' || r.lien === 'conjoint').map((r) => r.id).slice(0, 1);
  if (k === 'enfant') return alive.filter((r) => r.lien === 'enfant').map((r) => r.id).slice(0, 2);
  if (k === 'famille') return alive.filter((r) => ['partenaire', 'conjoint', 'enfant'].includes(r.lien)).map((r) => r.id).slice(0, 3);
  if (k === 'parents') return alive.filter((r) => r.lien === 'mere' || r.lien === 'pere').map((r) => r.id).slice(0, 2);
  if (k === 'ami') return alive.filter((r) => r.lien === 'ami').map((r) => r.id).slice(0, 1);
  return [];
}

export function choicesView(s) {
  if (!s.current) return [];
  const ev = EV[s.current.id];
  return ev.ch
    .map((c, i) => ({ i, t: tpl(c.t, s), h: c.h ? tpl(c.h, s) : '', ok: !c.c || !!c.c(s), hide: c.hide && c.hide(s) }))
    .filter((c) => !c.hide);
}

export function choose(s, i) {
  if (!s.current) return;
  const ev = EV[s.current.id];
  if (!ev || !Number.isInteger(i) || i < 0 || i >= ev.ch.length) return;
  const c = ev.ch[i];
  if (!c || (c.c && !c.c(s))) return;
  apply(s, c.fx);
  let res = c;
  if (c.out && s.vivant) {
    for (let k = 0; k < c.out.length; k++) {
      const o = c.out[k];
      const p = typeof o.p === 'function' ? o.p(s) : o.p;
      if (k === c.out.length - 1 || rand() < clamp(p, 0, 1)) {
        res = o;
        break;
      }
    }
    if (res !== c) apply(s, res.fx);
  }
  const r = tpl(res.r ?? (res === c ? '' : c.r) ?? '', s);
  const next = res.next !== undefined ? res.next : c.next;
  const days = res.days ?? c.days ?? 0;
  if (r) addLog(s, r);
  syncPouvoir(s);
  if (s.vivant) checkGoals(s);
  if (days > 0 && s.vivant) advanceTime(s, days, res.hour || c.hour);
  s.current = null;
  syncJustice(s);
  if (next && s.vivant) s.queue.unshift(next);
  s.result = r ? { txt: r, cat: tpl(ev.cat || 'Vie', s), dead: !s.vivant, ev: ev.id } : null;
  if (!s.result) presentNext(s);
}

export function continueResult(s) {
  s.result = null;
  presentNext(s);
}

// ---------- Passage d'une année ----------
// L'album d'une vie : un portrait à quelques âges, avec la coiffure et la tenue du moment (écran de fin)
const AGES_PHOTO = [6, 16, 25, 40, 60, 80];
export function photo(s) {
  s.mem ??= {};
  const l = s.mem.photos ||= [];
  if (l.some((p) => p.a === s.age)) return;
  l.push({ a: s.age, o: outfitOf(s, career(s)?.scene || currentScene(s)), look: JSON.parse(JSON.stringify(s.look || {})) });
  if (l.length > 8) l.splice(0, l.length - 8);
}

export function ageUp(s) {
  if (!s.vivant || busy(s) || s.queue.length) return null;
  if (s.plans?.length) { runPlan(s); presentNext(s); return null; }
  if (s.voyage?.id === 'jour') s.voyage = null;
  const rep = { revenus: 0, depenses: 0 };
  s.age++;
  s.t = setHour(birthdayAt(s.birthT, s.age), rnd(8, 21));
  s.lieu = null;
  s.energie = inPrison(s) ? Math.min(3, energieMax(s.age)) : energieMax(s.age);
  s.relUsed = {};
  s.meteo = rollMeteo(s.t, s.id.ville);
  s.relations.forEach((r) => r.vivant && r.age++);
  if (AGES_PHOTO.includes(s.age)) photo(s);
  skillsTick(s);

  if (s.id.arrivee === s.age && s.id.statut === 'au_pays') s.queue.push('arrivee_france');
  school(s);
  careerTick(s);
  fameTick(s);
  digitalTick(s);
  lifestyleTick(s);
  finances(s, rep);
  bankTick(s, rep);
  life2Tick(s);
  worldTick(s);
  histoireTick(s);
  actuTick(s);
  justiceTick(s);
  health(s);
  family(s);
  if (s.vivant) goalsTick(s);
  if (s.vivant) storiesTick(s);
  if (s.vivant) pouvoirTick(s);
  if (s.vivant) metierTick(s);
  if (s.vivant) defiTick(s);
  if (s.vivant) pickYearEvents(s);
  if (s.vivant && !inPrison(s) && s.logement === 'rue' && !s.chezParents && s.relations.some((r) => r.vivant && r.lien === 'ami' && (r.conf ?? 0) >= 60) && chance(0.5)) s.queue.unshift('ami_heberge');
  messagesTick(s);
  presentNext(s);
  return rep;
}

function school(s) {
  const e = s.etudes;
  if (s.id.statut === 'au_pays' && s.age < 16) return;
  if (inPrison(s)) return; // en détention, la scolarité attend la sortie (pas de bac « devant les panneaux du lycée »)
  if (s.mem.examens?.length) { s.queue.push(...s.mem.examens); s.mem.examens = []; }
  if (s.age === 3 && e.cursus === 'ecole') addLog(s, 'Entrée en maternelle.');
  if (s.age === 6 && e.cursus === 'ecole') addLog(s, 'Entrée au CP.');
  if (s.age === 11 && e.cursus === 'ecole') addLog(s, 'Entrée au collège.');
  if (e.cursus === 'ecole') {
    s.stats.intel = clamp(s.stats.intel + rnd(0, 2));
    if (s.age >= 15) s.queue.push('brevet', 'orientation');
    return;
  }
  if (!e.cursus || inPrison(s)) return;
  const fail = ['fac', 'bts', 'medecine', 'droit', 'master'].includes(e.cursus) && chance(clamp(0.32 - s.stats.intel / 260, 0.03, 0.3));
  if (fail) {
    addLog(s, 'Tu redoubles ton année.');
    s.stats.bonheur = clamp(s.stats.bonheur - 5);
    return;
  }
  e.reste--;
  s.stats.intel = clamp(s.stats.intel + rnd(1, 3));
  if (e.reste > 0) return;
  const fin = { lycee: null, cap: 'cap', fac: 'licence', bts: 'bts', medecine: 'doctorat', droit: 'master', master: 'master', daeu: 'bac' }[e.cursus];
  if (e.cursus === 'lycee') s.queue.push('bac');
  else if (fin) {
    giveDiploma(s, fin);
    (e.diplomes ??= []).push({ d: fin, f: ['fac', 'bts', 'master'].includes(e.cursus) ? e.filiere : e.cursus, age: s.age });
    if (e.stage?.metier && !s.carriere) s.queue.push('offre_stage');
    addLog(s, `Diplôme obtenu : ${fin === 'doctorat' ? 'doctorat de médecine' : ['cap', 'bts', 'bac'].includes(fin) ? fin.toUpperCase() : fin}.`);
    s.stats.bonheur = clamp(s.stats.bonheur + 8);
  }
  e.cursus = null;
  e.reste = null;
}

function careerTick(s) {
  const c = career(s);
  if (!c) return;
  if (inPrison(s)) return;
  const k = s.carriere;
  k.annees++;
  if (policeTick(s)) return; // école de police : un an de formation, ni promotion ni service
  affaireTick(s); // police en service : l'écho de la dernière affaire, peut-être une nouvelle
  integriteTick(s); // une tentation, un silence qui pèse, ou l'inspection
  serviceTick(s); // la vie du service : les collègues vivent aussi
  hierarchieTick(s); // puis l'entretien avec le chef, qui seul propose le grade suivant
  if (c.fame) {
    // La célébrité s'use : plus tu es haut, plus il faut sortir des succès pour y rester
    const n0 = s.stats.notoriete;
    s.stats.notoriete = clamp(n0 - rnd(4, 7) - Math.max(0, Math.round((n0 - 45) * 0.14)) - (s.annee.sons || s.annee.posts || s.annee.scene ? 0 : 4));
    let lvl = 0;
    c.fame.forEach((f, i) => s.stats.notoriete >= f && (lvl = i));
    if (lvl !== k.niveau) changeLevel(s, lvl - k.niveau);
  // En politique : mairie à 26 ans, Assemblée à 28, ministère à 32 au plus tôt ; Matignon et l'Élysée seulement par leurs scènes
  } else if (k.niveau < c.niveaux.length - 1 && !(k.id === 'police' && k.poste) && (c.cat !== 'politique' || (k.niveau < 3 && s.age >= [26, 28, 32][k.niveau]))) {
    const p = (c.promo || 0.15) + (k.perf - 50) / 220 + (c.stat ? s.stats[c.stat] / 450 : 0) + (s.traits.includes('ambitieux') ? 0.06 : 0) + bonusPromo(s) + bonusRep(s) + renom(s) / 900;
    // Le sport de haut niveau est une pyramide : chaque palier est beaucoup plus dur que le précédent
    const pyramide = c.cat === 'sport' ? [1, 0.3, 0.08, 0.03, 0.015][k.niveau] * (s.stats.forme >= 70 ? 1 : 0.5) : c.cat === 'business' ? [1, 0.4, 0.12, 0.04][k.niveau] : Math.max(0.12, 1 - 0.18 * k.niveau);
    if (chance(p * pyramide)) changeLevel(s, 1);
  }
  if (c.cat === 'sport' && chance(0.09 + k.niveau * 0.02)) s.queue.push('blessure');
  k.perf = Math.round(k.perf + (55 - k.perf) * 0.3);
  if (c.retraite && s.age >= rnd(c.retraite[0], c.retraite[1])) s.queue.push(k.niveau >= 2 && !s.seen.jubile_sport ? 'jubile_sport' : 'fin_carriere_sport');
  if (['classique', 'police', 'business', 'militaire'].includes(c.cat) && s.age >= 64 && !s.seen.retraite && !s.flags.cavale && !s.cavale) s.queue.push('retraite');
  // Présidentielle à date fixe (tous les 5 ans depuis 2002, tous les 7 ans avant) : un ministre, ou un député très connu,
  // peut se présenter et retenter sa chance à l'élection suivante
  const an = new Date(s.t).getUTCFullYear();
  if (k.id === 'politique' && k.niveau < 5 && (k.niveau >= 3 || (k.niveau === 2 && s.stats.notoriete >= 60)) && s.age >= 35
    && ['ne_france', 'naturalise'].includes(s.id.statut) && (an >= 2002 ? an % 5 === 2 : (an - 1995) % 7 === 0) && !s.queue.includes('presidentielle')) s.queue.push('presidentielle');
  if (c.risque) {
    const p = c.risque[k.niveau] * (1 - s.stats.crime / 260) * (s.traits.includes('mefiant') ? 0.75 : 1);
    if (chance(p)) {
      s.justice.recherche = clamp(s.justice.recherche + rnd(1, 2), 0, 5);
      s.justice.motif = c.motif;
    }
    s.stats.crime = clamp(s.stats.crime + 2);
  }
}

export function yearlyCosts(s) {
  if (inPrison(s)) return 0;
  // Un enfant coûte plus cher quand les revenus montent (activités, vacances, chambre en plus) ; les petits revenus ont les aides
  // Les allocations familiales suivent le gouvernement en place (V1.9)
  const coutEnfant = 3000 + (politique(s)?.enfant || 0) + Math.min(6000, Math.round(Math.max(0, yearlyIncome(s) - 20000) * 0.12));
  const kids = childrenOf(s).filter((c) => c.vivant && c.age < 18).length * coutEnfant;
  const auto = vehiculeCouts(s);
  if (s.chezParents) return kids + auto;
  const h = HOUSING[s.logement] || HOUSING.hlm;
  return (h.vie || 7000) + (s.proprio ? h.entretien || 0 : h.loyer || 0) + kids + auto;
}
export const isCrime = (s) => !!s.carriere && career(s).cat === 'crime';
export const isBoss = (s) => !!s.carriere && career(s).cat === 'business';
export const isStar = (s) => !!s.carriere && career(s).cat === 'artiste';
const isSport = (s) => !!s.carriere && career(s).cat === 'sport';
// Train de vie : part de ce qui reste après impôts et dépenses fixes, plus une part du patrimoine au-delà de 150 000 €.
// Le joueur choisit son style dans Biens.
export const TRAIN = {
  modeste: { nom: 'Modeste', part: 0.25, fortune: 0.005, desc: 'Tu mets de côté. Moins de fun, moins de prestige.' },
  normal: { nom: 'Normal', part: 0.6, fortune: 0.025, desc: 'Tu profites, sans exagérer.' },
  flambeur: { nom: 'Flambeur', part: 0.8, fortune: 0.05, desc: 'Grosses voitures, entourage, soirées : le bonheur et la notoriété montent, le compte fond.' },
};
export function trainDeVie(s, reste) {
  const t = TRAIN[s.trainDeVie || 'normal'];
  const total = Math.max(0, reste - 4000) * t.part + Math.max(0, s.money - 150000) * t.fortune;
  return Math.round(s.money < 0 ? total * 0.4 : total); // à découvert, on se serre la ceinture
}
// Un entrepreneur n'a pas de salaire fixe : revenu « moyen attendu » ici (affichage, impôts), le vrai est tiré chaque année.
export const yearlyIncome = (s) => (inPrison(s) ? 0 : (isCrime(s) ? 0 : isBoss(s) ? Math.round(salary(s) * 12 * 0.55 * eco(s).mult) : isStar(s) ? Math.round(salary(s) * 12 * 0.42) : isSport(s) ? Math.round(salary(s) * 12 * 0.9) : salary(s) * 12) + s.pension * 12);

// Impôt sur le revenu (barème simplifié, par part).
export function impot(revenu) {
  const T = [[11300, 0], [28800, 0.11], [82300, 0.3], [177100, 0.41], [Infinity, 0.45]];
  let reste = revenu, prev = 0, tax = 0;
  for (const [lim, taux] of T) {
    const part = Math.max(0, Math.min(reste, lim - prev));
    tax += part * taux;
    reste -= part;
    prev = lim;
    if (reste <= 0) break;
  }
  return Math.round(tax);
}
export const legalIncome = (s) => yearlyIncome(s) + (s.business || []).reduce((t, b) => t + Math.max(0, b.benef || 0), 0);

// Fiscalité complète : dépend du revenu, de la famille, des entreprises, de la propriété et de la fortune.
export function fiscalite(s) {
  const z = { revenu: 0, societes: 0, fonciere: 0, fortune: 0, social: 0, loyers: 0, parts: 1, total: 0, fortuneNette: 0, regime: 'normal' };
  if (s.age < 18 || inPrison(s)) return z;
  const marie = s.relations.some((r) => r.vivant && r.lien === 'conjoint');
  const kids = childrenOf(s).filter((k) => k.vivant && k.age < 18).length;
  z.parts = 1 + (marie ? 1 : 0) + Math.min(kids, 2) * 0.5 + Math.max(0, kids - 2);
  z.revenu = Math.round(impot(yearlyIncome(s) / z.parts) * z.parts);
  // Indépendants (artistes, entrepreneurs) : cotisations sociales ~22 % du revenu
  z.social = isStar(s) || isBoss(s) || s.carriere?.voie === 'freelance' ? Math.round(yearlyIncome(s) * 0.22) : 0;
  z.societes = Math.round((s.business || []).reduce((t, b) => { const bf = Math.max(0, b.benef || 0); return t + Math.min(bf, 42500) * 0.15 + Math.max(0, bf - 42500) * 0.25; }, 0));
  const h = HOUSING[s.logement];
  const immo = s.proprio && h?.achat ? h.achat : 0;
  z.fonciere = Math.round(immo * 0.005);
  // Revenus fonciers nets de l'an passé : ~30 % (prélèvements sociaux + impôt). Fortune imposée nette des dettes.
  const an = s.banque?.an;
  z.loyers = an ? Math.round(Math.max(0, an.loyers - an.charges) * 0.3) : 0;
  z.fortuneNette = Math.max(0, Math.max(0, s.money) + patrimoine(s) + immo - dette(s));
  if (z.fortuneNette > 1300000) {
    const T = [[800000, 0], [1300000, 0.005], [2570000, 0.007], [5000000, 0.01], [10000000, 0.0125], [Infinity, 0.015]];
    let prev = 0;
    for (const [lim, taux] of T) { z.fortune += Math.max(0, Math.min(z.fortuneNette, lim) - prev) * taux; prev = lim; if (z.fortuneNette <= lim) break; }
    z.fortune = Math.round(z.fortune);
  }
  if (s.flags.exil_fiscal) { z.regime = 'exil'; z.revenu = Math.round(z.revenu * 0.2); z.fortune = 0; z.fonciere = Math.round(z.fonciere * 0.5); }
  else if (s.flags.offshore) { z.regime = 'offshore'; z.revenu = Math.round(z.revenu * 0.4); z.fortune = Math.round(z.fortune * 0.3); z.societes = Math.round(z.societes * 0.4); }
  else if (s.flags.optimisation) { z.regime = 'optimise'; z.revenu = Math.round(z.revenu * 0.8); z.fortune = Math.round(z.fortune * 0.75); z.societes = Math.round(z.societes * 0.85); }
  // Programme du président élu (V1.9) : hauts revenus, sociétés et fortunes plus ou moins taxés
  const pol = politique(s);
  if (pol) {
    z.revenu = Math.round(z.revenu * (yearlyIncome(s) > 60000 ? pol.haut : pol.bas));
    z.societes = Math.round(z.societes * pol.societes);
    z.fortune = Math.round(z.fortune * pol.fortune);
  }
  // Maire, président ou dictateur : tu paies aux taux que tu as fixés
  const tp = tauxPerso(s);
  if (tp) for (const [k, t] of Object.entries(tp)) z[k] = Math.round(z[k] * t);
  z.total = z.revenu + z.societes + z.fonciere + z.fortune + z.social + z.loyers;
  return z;
}

function finances(s, rep) {
  let inc = yearlyIncome(s);
  const dep = yearlyCosts(s);
  // Artiste : une année de hits ou de flops. Le label et le manager prennent ~40 %.
  if (isStar(s) && !inPrison(s)) {
    const k = (0.1 + rand() * 0.85 + (s.annee.sons ? 0.15 : 0)) * 0.5;
    inc = Math.round(salary(s) * 12 * k) + s.pension * 12;
  }
  // Entrepreneur : bonnes et mauvaises années, crises, et parfois la faillite
  // Indépendant (voie choisie dans un métier salarié) : revenus variables selon les compétences
  if (s.carriere?.voie === 'freelance' && !inPrison(s)) inc = revenuFreelance(s, rand()) + s.pension * 12;
  if (isBoss(s) && !inPrison(s)) {
    const k = (0.05 + rand() * 0.95 + (rand() - 0.5) * 0.6 + (s.carriere.perf || 0) / 300) * eco(s).mult;
    inc = Math.round(salary(s) * 12 * k) + s.pension * 12;
    if (k < 0.15 && chance(0.35)) s.queue.push('faillite_boite');
  }
  let poche = 0;
  if (s.chezParents && s.age >= 12 && s.age < 18) poche = MILIEUX[s.milieu].poche;
  const fz = fiscalite(s);
  // Le train de vie suit tout ce qui rentre : salaire, bénéfices des entreprises, argent sale
  const bizBenef = (s.business || []).reduce((t, b) => t + Math.max(0, b.benef || 0), 0);
  const salePrev = isCrime(s) ? Math.round(salary(s) * 12 * 0.75) : s.reseau ? 60000 : 0;
  const train = s.age >= 18 && !inPrison(s) ? trainDeVie(s, inc + bizBenef + salePrev - dep - fz.total) : 0;
  if (train && s.trainDeVie === 'flambeur') { s.stats.bonheur = clamp(s.stats.bonheur + 3); s.stats.notoriete = clamp(s.stats.notoriete + 1); }
  if (train && s.trainDeVie === 'modeste') s.stats.bonheur = clamp(s.stats.bonheur - 1);
  rep.train = train;
  const tax = fz.total;
  rep.impots = tax;
  s.mem.impotsAvant = s.mem.impotsAn || 0;
  s.mem.impotsAn = tax;
  s.mem.fraudeCumul = s.flags.offshore ? (s.mem.fraudeCumul || 0) + Math.round(tax * 1.2) : 0;
  // Avis d'imposition : seulement la 1re fois, ou quand la facture change nettement (pas chaque année)
  if (tax >= 500 && (!s.flags.avis_impot || tax > (s.mem.impotsAvant || 0) * 1.6 || (fz.fortune && !s.flags.avis_ifi))) {
    s.flags.avis_impot = true;
    if (fz.fortune) s.flags.avis_ifi = true;
    const det = [fz.revenu && `revenu ${euros(fz.revenu)}`, fz.societes && `sociétés ${euros(fz.societes)}`, fz.fonciere && `foncière ${euros(fz.fonciere)}`, fz.fortune && `fortune ${euros(fz.fortune)}`, fz.social && `cotisations ${euros(fz.social)}`, fz.loyers && `loyers ${euros(fz.loyers)}`].filter(Boolean).join(', ');
    s.phone.msgs.push({ from: 'Impôts.gouv', txt: `Ton avis d’imposition est disponible : ${euros(tax)} à payer cette année (${det}). Détail dans l’onglet Biens.`, age: s.age, t: s.t, read: true });
  }
  // Gains illégaux : variables, selon ton rang et ton activité de l'année (argent sale)
  let sale = 0;
  if (isCrime(s) && !inPrison(s)) {
    sale = Math.round(salary(s) * 12 * (0.25 + rand() * 0.5 + Math.min(0.5, s.carriere.perf / 200)));
    s.sale += sale;
  }
  // Aides sociales aux petits revenus, selon le gouvernement en place (V1.9)
  const aide = s.age >= 18 && !s.chezParents && !inPrison(s) && !isCrime(s) && inc < 15000 ? politique(s)?.aide || 0 : 0;
  inc += aide;
  // Un ado dépense son argent de poche (sorties, fringues, jeux)
  const ado = s.age < 18 && s.money > 0 ? Math.round(s.money * 0.35) : 0;
  s.money += inc - dep + poche - tax - ado - train;
  // Le liquide (argent sale) paie d'abord le train de vie : sorties, fringues, voitures
  const cash = Math.min(s.sale, train);
  s.sale -= cash;
  s.money += cash;
  rep.liquide = cash;
  rep.revenus = inc + poche + sale;
  rep.depenses = dep + tax + ado + train;
  if (inc || dep || sale) addLog(s, `Bilan : ${euros(inc + poche)} de revenus${aide ? ` (dont ${euros(aide)} d’aides)` : ''}${sale ? `, ${euros(sale)} d’argent sale en liquide` : ''}, ${euros(dep)} de dépenses${tax ? `, ${euros(tax)} d’impôts (${[fz.revenu && `revenu ${euros(fz.revenu)}`, fz.societes && `sociétés ${euros(fz.societes)}`, fz.fonciere && `foncière ${euros(fz.fonciere)}`, fz.fortune && `fortune ${euros(fz.fortune)}`].filter(Boolean).join(', ')})` : ''}.`);
  if (s.money < -4000 && !s.chezParents && !['rue', 'bidonville', 'pays'].includes(s.logement) && !inPrison(s)) s.queue.unshift('expulsion');
}

function justiceTick(s) {
  const j = s.justice;
  if (j.prison > 0) {
    if (s.flags.perpetuite) j.prison = Math.max(j.prison, 999);
    j.prison--;
    s.stats.bonheur = clamp(s.stats.bonheur - rnd(2, 6));
    if (j.prison === 0) {
      s.flags.exdetenu = true;
      s.mem.peine = j.peineTotale;
      s.queue.unshift('sortie_prison');
      if (s.id.statut === 'sans_papiers') s.queue.push('oqtf');
    }
    return;
  }
  // Chantier Crime et justice : chaque dossier d'enquête avance ou s'efface ; le plus lourd peut mener à l'interpellation
  if (s.cavale) return syncJustice(s);
  const suite = enqueteTick(s);
  if (suite === 'interpellation') s.queue.unshift(s.relations.some((r) => r.vivant && r.destin === 'flic' && (r.conf ?? 50) >= 50) && chance(0.6) ? 'ami_flic_previent' : 'interpellation');
  else if (suite) s.queue.push(suite);
}

function health(s) {
  const st = s.stats;
  if (s.age > 40 && chance(0.4)) st.sante -= 1;
  if (s.age > 60) st.sante -= rnd(0, 2);
  if (s.age > 75) st.sante -= rnd(1, 4);
  if (s.age < 55) st.sante += rnd(1, 3);
  else if (s.age < 72) st.sante += rnd(0, 2);
  if (s.flags.fumeur) st.sante -= 1;
  st.sante = clamp(st.sante);
  st.bonheur = clamp(st.bonheur + Math.round((55 - st.bonheur) * 0.12));
  if (s.age > 35) st.forme = clamp(st.forme - rnd(0, 2));
  if (st.karma > 60 && chance((st.karma - 60) / 40)) st.karma -= 1; // les bonnes actions d’hier s’oublient
  if (st.sante <= 0) {
    const m = (s.maladies || []).find((x) => x.stade >= 2 && DISEASES[x.id]?.letal);
    const add = Object.entries(s.addic || {}).sort((a, b) => b[1] - a[1])[0];
    return die(s, m ? DISEASE_NOM[m.id] : add && add[1] > 50 ? 'Épuisement dû aux addictions' : s.age > 70 ? 'Corps usé par l’âge' : 'Santé trop dégradée');
  }
  // Mortalité naturelle : quasi nulle chez l'enfant, faible avant 50 ans, puis croissante
  let p = s.age < 18 ? 0.0001 : s.age < 50 ? 0.0005 : s.age < 65 ? 0.003 : s.age < 75 ? 0.012 : s.age < 83 ? 0.045 : s.age < 92 ? 0.13 : 0.32;
  if (st.sante < 25) p *= 2.5;
  if (chance(p)) die(s, s.age >= 75 ? 'Mort paisible, de vieillesse' : s.age < 35 ? pick(['Maladie foudroyante', 'Rupture d’anévrisme']) : pick(['Crise cardiaque', 'Accident vasculaire cérébral', 'Maladie foudroyante']));
}

function family(s) {
  for (const r of s.relations) {
    if (!r.vivant) continue;
    const p = r.age < 55 ? 0.002 : r.age < 70 ? 0.012 : r.age < 80 ? 0.05 : r.age < 90 ? 0.14 : 0.35;
    if (!chance(p)) continue;
    r.vivant = false;
    r.dec = new Date(s.t).getUTCFullYear();
    s.mem.deuil = `${r.prenom}`;
    s.mem.deuil_accord = r.genre === 'f' ? 'e' : '';
    s.mem.deuil_pron = r.genre === 'f' ? 'la' : 'le';
    addLog(s, `Décès de ${r.prenom} (${ans(r.age)}).`);
    const elargi = ['grandparent', 'oncle', 'cousin', 'neveu', 'ex'].includes(r.lien);
    s.stats.bonheur = clamp(s.stats.bonheur - (elargi ? (r.rel > 60 ? 8 : 2) : r.rel > 60 ? 15 : 6));
    if (r.lien === 'mere' || r.lien === 'pere') {
      const brut = Math.round(MILIEUX[s.milieu].heritage * (0.6 + rand() * 0.8) / Math.max(1, parentsOf(s).length + 1));
      // Droits de succession (ligne directe, simplifiés) : 100 000 € d'abattement, puis 20 % jusqu'à 1,8 M€, 40 % au-delà
      const taxable = Math.max(0, brut - 100000);
      const droits = Math.round(Math.min(taxable, 1700000) * 0.2 + Math.max(0, taxable - 1700000) * 0.4);
      const her = brut - droits;
      // Vie sanctionnée par le coffre : les biens restent saisis, l'héritage aussi
      if (her > 0 && s.age >= 18 && s.hitman) addLog(s, 'L’héritage de tes parents est saisi par la justice.');
      else if (her > 0 && s.age >= 18) {
        s.money += her;
        addLog(s, `Héritage reçu : ${euros(her)}${droits ? ` (après ${euros(droits)} de droits de succession)` : ''}.`);
      }
      if (s.chezParents && !parentsOf(s).length) s.chezParents = s.age < 18;
    }
    if (r.lien === 'grandparent') {
      const legs = legsGrandParent(s, r);
      if (legs > 0) {
        s.money += legs;
        addLog(s, `${r.prenom} te laisse ${euros(legs)} en héritage.`);
      }
    }
    const typeDeuil = s.age < 13 ? 'deuil_petit' : DEUIL_PAR_LIEN[r.lien] || 'deuil';
    s.mem[typeDeuil] = r.prenom;
    s.mem[`${typeDeuil}_e`] = r.genre === 'f' ? 'e' : '';
    if (r.lien === 'conjoint') r.veuvage = true; // distingue un veuvage d’un divorce
    if (r.lien === 'partenaire' || r.lien === 'conjoint') r.lien = 'ex';
    // V1.9 : après trois deuils joués, seuls les proches très chers ont encore leur scène (le journal garde les autres)
    const lasse = (s.nbSeen?.[typeDeuil] || 0) >= 3 && r.rel < 85 && !['conjoint', 'enfant', 'mere', 'pere'].includes(r.lien);
    if (s.age >= 4 && (!elargi || r.rel > 60) && !lasse && !s.queue.includes(typeDeuil)) s.queue.push(typeDeuil);
  }
  const p = partnerOf(s);
  if (p) p.rel = clamp(p.rel - rnd(0, 5));
  childrenOf(s).forEach((c) => c.vivant && c.age === 18 && addLog(s, `${c.prenom} fête ses 18 ans.`));
}

// ---------- Actions ----------
export function canDo(s, a) {
  if (!s.vivant) return 'Partie terminée.';
  if (!existe(s, 'activite', a.id)) return 'Ça n’existe pas encore à ton époque.';
  if (a.prison ? !inPrison(s) : inPrison(s)) return inPrison(s) ? 'Impossible en prison.' : 'Seulement en prison.';
  if (a.age && (s.age < a.age[0] || s.age > a.age[1])) return a.age[0] > s.age ? `À partir de ${a.age[0]} ans.` : 'Plus de ton âge.';
  if (a.cond) {
    const r = a.cond(s);
    if (r !== true) return r || 'Indisponible.';
  }
  const cost = typeof a.cost === 'function' ? a.cost(s) : a.cost || 0;
  if (cost > 0 && s.money < cost) return `Il te faut ${euros(cost)}.`;
  return true;
}

export function doActivity(s, id) {
  const a = Object.hasOwn(ACT, id) ? ACT[id] : null;
  if (!a || busy(s)) return { r: '' };
  const ok = canDo(s, a);
  if (ok !== true) return { r: ok, err: true };
  if (!a.free && s.energie <= 0) return { r: 'Plus d’énergie cette année. Passe à l’année suivante.', err: true };
  if (!a.free) s.energie--;
  s.avec = [];
  if (['sport', 'courir', 'muscu_prison', 'foot_prison', 'jouer'].includes(a.id)) s.annee.sport++;
  if (a.id === 'medecin') s.annee.medecin++;
  const cost = typeof a.cost === 'function' ? a.cost(s) : a.cost || 0;
  s.money -= cost;
  s.tmp = baseTmp(s);
  const out = a.run(s) || {};
  apply(s, out.fx);
  if (!out.err) gagnerTout(s, ACT_XP[a.id]);
  syncPouvoir(s);
  syncJustice(s);
  if (s.vivant) {
    if (a.days) advanceTime(s, rnd(a.days[0], a.days[1]), a.hour);
    const lieu = typeof a.lieu === 'function' ? a.lieu(s) : a.lieu;
    if (lieu !== undefined) s.lieu = lieu;
    if (s.lieu === 'plage' && a.id !== 'courir') s.meteo = { type: 'soleil', temp: rnd(25, 32) };
  }
  if (out.queue) s.queue.push(...[].concat(out.queue));
  else if (!out.err && s.vivant) { const h = histoireActivite(s, a.id); if (h) s.queue.push(h); } // V1.9 : l'activité peut ouvrir une petite histoire
  const r = tpl(out.r || '', s);
  if (r) addLog(s, r);
  presentNext(s);
  return { r, good: out.good };
}

export function applyJob(s, id) {
  if (!Object.hasOwn(CAREERS, id)) return { r: '', err: true };
  const ok = canApply(s, id);
  if (ok !== true) return { r: ok, err: true };
  if (s.energie <= 0) return { r: 'Plus d’énergie cette année.', err: true };
  s.energie--;
  advanceTime(s, rnd(3, 14));
  // Police : pas d'embauche directe, un concours (scenarios/police.js), puis l'école
  if (id === 'police') {
    s.queue.push('police_concours');
    presentNext(s);
    return { r: tpl('Inscription au concours de gardien de la paix : te voilà convoqué{e} aux épreuves.', s), good: true };
  }
  const c = CAREERS[id];
  let p = 0.5 + s.stats.intel / 300 + s.stats.charisme / 300 - (c.diplome === 'aucun' ? -0.15 : 0) + bonusEmbauche(s, id) + bonusTech(s, id) + ecoEmbauche(s);
  if (s.justice.casier.length) p -= 0.15;
  if (chance(clamp(p, 0.1, 0.95))) {
    setCareer(s, id);
    if (s.etudes.cursus === 'ecole' || s.etudes.cursus === 'lycee') s.etudes.cursus = null;
    return { r: tpl(`Embauché{e} : ${jobTitle(s)} (${euros(salary(s))}/mois).`, s), good: true };
  }
  if (s.id.origine !== 'france' && s.id.origine !== 'europe_est' && chance(0.3) && !s.seen.discrimination) s.queue.push('discrimination');
  presentNext(s);
  return { r: 'Candidature refusée. Réessaie ou améliore ton profil.', err: true };
}

export function enroll(s, cursus, filiere) {
  const RS = {
    fac: { need: 'bac', reste: 3, nom: 'Licence à la fac' },
    bts: { need: 'bac', reste: 2, nom: 'BTS' },
    master: { need: 'licence', reste: 2, nom: 'Master' },
    medecine: { need: 'bac', reste: 9, nom: 'Études de médecine', intel: 65 },
    droit: { need: 'bac', reste: 5, nom: 'Droit (jusqu’au master)' },
    daeu: { need: 'aucun', reste: 1, nom: 'DAEU (équivalent du bac)' },
    cap: { need: 'aucun', reste: 2, nom: 'CAP' },
  };
  const R = Object.hasOwn(RS, cursus) ? RS[cursus] : null;
  if (!R) return { r: '', err: true };
  if (s.age < (['fac', 'master', 'medecine', 'droit', 'bts'].includes(cursus) ? 17 : 15)) return { r: 'Tu es trop jeune.', err: true };
  if (s.energie <= 0) return { r: 'Plus d’énergie cette année.', err: true };
  if (s.etudes.cursus) return { r: 'Tu es déjà en études.', err: true };
  if (inPrison(s)) return { r: 'Impossible en prison.', err: true };
  if (dipRank(s.etudes.niveau) < dipRank(R.need)) return { r: `Diplôme requis : ${R.need.toUpperCase()}.`, err: true };
  if (R.intel && s.stats.intel < R.intel) return { r: `Intelligence ${R.intel} requise.`, err: true };
  if (['fac', 'bts', 'master'].includes(cursus)) {
    const f = Object.hasOwn(FILIERES, filiere) ? filiere : cursus === 'master' && FILIERES[s.etudes.filiere] ? s.etudes.filiere : null;
    if (!f) return { r: 'Choisis d’abord une filière.', err: true };
    s.etudes.filiere = f;
  }
  s.etudes.stage = null;
  s.etudes.cursus = cursus;
  s.etudes.reste = R.reste;
  if (s.carriere && !['crime', 'artiste', 'sport'].includes(career(s).cat) && R.reste > 1) setCareer(s, null);
  const fil = ['fac', 'bts', 'master'].includes(cursus) ? ` · ${FILIERES[s.etudes.filiere].nom}` : '';
  addLog(s, `Inscription : ${R.nom}${fil}.`);
  return { r: tpl(`Inscrit{e} : ${R.nom}${fil}.`, s), good: true };
}

// ---------- Logement ----------
export function housingOptions(s, credit = false) {
  const inc = salary(s) + s.pension;
  return Object.entries(HOUSING)
    .filter(([k]) => !['pays'].includes(k) || s.id.statut === 'au_pays')
    .map(([k, h]) => {
      let why = true;
      if (s.age < 16) why = 'Trop jeune.';
      else if (inPrison(s)) why = 'Impossible en prison.';
      else if (s.logement === k && !s.chezParents) why = 'Tu y vis déjà.';
      else if (k === 'foyer' && !['rue', 'bidonville'].includes(s.logement)) why = 'Réservé aux personnes sans logement.';
      else if (k === 'pays' && s.id.statut !== 'au_pays') why = 'Indisponible.';
      else if (s.id.statut === 'au_pays' && !['pays', 'rue'].includes(k)) why = 'Tu vis au pays.';
      else if (!credit && h.revenu && inc < h.revenu && !(h.achat && s.money >= h.achat)) why = `Revenus de ${euros(h.revenu)}/mois requis.`;
      else if (!credit && k === 'villa' && s.money < h.achat) why = `Prix : ${euros(h.achat)}.`;
      else if (k === 'hlm' && s.id.statut === 'sans_papiers') why = 'Dossier HLM impossible sans papiers.';
      return { id: k, ...h, ok: why === true, why };
    });
}

export function moveTo(s, id, buy, credit = false) {
  const o = housingOptions(s, credit).find((h) => h.id === id);
  if (!o || !o.ok) return { r: o?.why || '', err: true };
  if (buy && !o.achat) return { r: 'Ce logement se loue uniquement.', err: true };
  if (!buy && !o.loyer && o.achat && o.id === 'villa') return { r: 'La villa s’achète uniquement.', err: true };
  const saleVal = s.proprio && HOUSING[s.logement]?.achat ? Math.round(HOUSING[s.logement].achat * 0.9) : 0;
  // Logement acheté à crédit : la vente rembourse d'abord la banque
  const duMaison = saleVal ? resteSur(s, 'logement', s.logement) : 0;
  if (buy && s.money + saleVal - duMaison < o.achat) return { r: `Il te faut ${euros(o.achat)}${duMaison ? ` (ta vente rembourse d’abord ${euros(duMaison)} de crédit)` : ''}.`, err: true };
  if (saleVal && s.money + saleVal - duMaison < 0) return { r: `Vendre ton logement ne couvrirait pas ton crédit (${euros(duMaison)} restants).`, err: true };
  if (saleVal > 0) {
    s.money += saleVal;
    addLog(s, `Tu revends ton logement : ${euros(saleVal)}.`);
    if (duMaison) s.money -= solderSur(s, 'logement', s.logement);
  }
  if (buy) s.money -= o.achat;
  s.logement = id;
  s.chezParents = false;
  s.proprio = !!buy;
  s.lieu = null;
  advanceTime(s, rnd(5, 20));
  addLog(s, `${buy ? 'Achat' : 'Emménagement'} : ${o.nom}.`);
  return { r: `Bienvenue chez toi : ${o.nom}.`, good: true };
}

// ---------- Relations ----------
export function relActions(s, r) {
  if (!r.vivant) return [];
  if (r.lien === 'contact') return [['temps', 'Boire un verre'], ['negocier', 'Négocier le tarif'], ['supprimer', 'Supprimer le contact']].map(([a, t]) => ({ a, t, ok: !s.relUsed[`${r.id}:${a}`] && !inPrison(s) }));
  const used = (a) => s.relUsed[`${r.id}:${a}`];
  const list = [['temps', 'Passer du temps']];
  if (s.age >= 8) list.push(['confier', 'Se confier']);
  if (r.destin && r.age >= 21) list.push(['service', 'Demander un service']);
  if (['mere', 'pere'].includes(r.lien) && s.age >= 10) list.push(['argent', 'Demander de l’argent']);
  if (['partenaire', 'conjoint', 'ami', 'fratrie', 'mere', 'pere', 'enfant'].includes(r.lien) && s.age >= 12) list.push(['cadeau', 'Offrir un cadeau (150 €)']);
  if (r.lien === 'partenaire' && s.age >= 18) list.push(['mariage', 'Demander en mariage']);
  if (['partenaire', 'conjoint'].includes(r.lien) && s.age >= 18 && s.age <= 50) list.push(['enfant', 'Avoir un enfant']);
  if (['partenaire', 'conjoint'].includes(r.lien)) list.push(['rompre', g(s, 'Rompre', 'Rompre')]);
  if (sen(r, 'ranc') >= 25) list.push(['excuses', 'Présenter des excuses']);
  list.push(['dispute', 'Se disputer']);
  // Crime et justice : s'en prendre à quelqu'un, proche compris (16 ans et plus)
  if (s.age >= 16 && r.age >= 16) list.push(['attaquer', `S’en prendre à ${r.genre === 'f' ? 'elle' : 'lui'}`]);
  return list.map(([a, t]) => ({ a, t, ok: !used(a) && !inPrison(s) && !(a === 'cadeau' && s.money < 150) }));
}

export function relAction(s, rid, a) {
  const r = s.relations.find((x) => x.id === rid);
  if (!r || !r.vivant || busy(s)) return { r: '' };
  if (!relActions(s, r).some((x) => x.a === a && x.ok)) return { r: '', err: true };
  s.relUsed[`${r.id}:${a}`] = true;
  s.avec = r.lien === 'contact' ? [] : [r.id];
  if (a === 'attaquer') {
    s.justice.cible = r.id;
    s.queue.unshift('attaque_personne');
    presentNext(s);
    return { r: '' };
  }
  let out = '';
  if (a === 'temps' && sen(r, 'ranc') >= 50) {
    r.rel = clamp(r.rel + rnd(0, 3));
    out = `${r.prenom} reste froid${r.genre === 'f' ? 'e' : ''}. La rancune est tenace.`;
  } else if (a === 'temps') {
    r.rel = clamp(r.rel + rnd(4, 12));
    r.conf = clamp((r.conf ?? 50) + rnd(1, 3));
    s.stats.bonheur = clamp(s.stats.bonheur + rnd(1, 4));
    out = `Bon moment avec ${r.prenom}.`;
  } else if (a === 'argent') {
    const base = { precaire: 50, modeste: 200, moyenne: 800, aisee: 3000, riche: 25000 }[s.milieu];
    if (r.rel > 45 && sen(r, 'ranc') < 50 && chance(clamp(0.6 + bilanSouvenirs(r) * 0.03, 0.2, 0.85))) {
      const m = Math.round(base * (0.5 + rand()));
      s.money += m;
      r.rel = clamp(r.rel - 4);
      out = `${r.prenom} te donne ${euros(m)}.`;
    } else {
      r.rel = clamp(r.rel - 6);
      out = `${r.prenom} refuse sèchement.`;
    }
  } else if (a === 'cadeau') {
    s.money -= 150;
    r.rel = clamp(r.rel + rnd(8, 15));
    souvenir(s, r, 'Tu lui as offert un cadeau.', 1);
    if (['mere', 'pere', 'fratrie', 'enfant', 'grandparent', 'petitenfant'].includes(r.lien)) s.cpt.aide = (s.cpt.aide || 0) + 1;
    out = `${r.prenom} adore ton cadeau.`;
  } else if (a === 'dispute') {
    r.rel = clamp(r.rel - rnd(10, 22));
    r.conf = clamp((r.conf ?? 50) - rnd(3, 8));
    s.stats.bonheur = clamp(s.stats.bonheur - 3);
    blesse(s, r, 12, 'Vous vous êtes violemment disputés.');
    out = `Grosse dispute avec ${r.prenom}.`;
  } else if (a === 'mariage') {
    if (chance(r.rel / 110)) {
      apply(s, { marier: true, bonheur: 15, money: -6000 });
      souvenir(s, r, 'Vous vous êtes mariés.', 3);
      out = `${r.prenom} a dit oui ! Le mariage coûte 6 000 €.`;
    } else {
      r.rel = clamp(r.rel - 15);
      out = `${r.prenom} n’est pas prêt${r.genre === 'f' ? 'e' : ''}.`;
    }
  } else if (a === 'enfant') {
    if (childrenOf(s).length >= 6) out = 'Vous avez déjà une grande famille.';
    else if (chance(0.65)) {
      apply(s, { enfant: true, bonheur: 10 });
      out = `Bienvenue à ${s.tmp.bebe} !`;
    } else out = 'Pas de bébé cette année.';
  } else if (a === 'confier') {
    if (r.rel > 50 && rand() < 0.75) {
      r.conf = clamp((r.conf ?? 50) + rnd(5, 12));
      s.stats.bonheur = clamp(s.stats.bonheur + 3);
      out = `${r.prenom} t’écoute. Vous êtes plus proches.`;
    } else {
      r.conf = clamp((r.conf ?? 50) - 8);
      out = `${r.prenom} a répété ce que tu lui as dit…`;
    }
  } else if (a === 'service') {
    const res = friendService(s, r);
    out = res.r;
  } else if (a === 'negocier') {
    if (chance(0.35 + s.stats.charisme / 250 + r.rel / 300)) {
      r.tarif = Math.max(0.55, Math.round((r.tarif - 0.1) * 100) / 100);
      out = `${r.prenom} baisse son tarif.`;
    } else {
      r.rel = clamp(r.rel - 8);
      out = `${r.prenom} refuse : « C’est déjà un prix d’ami. »`;
    }
  } else if (a === 'supprimer') {
    s.relations = s.relations.filter((x) => x !== r);
    s.liens = (s.liens || []).filter((l) => l.a !== r.id && l.b !== r.id);
    if (s.reseau?.fournisseur === r.id) s.reseau.fournisseur = null;
    out = `${r.prenom} est supprimé de tes contacts.`;
  } else if (a === 'excuses') {
    if (chance(clamp(0.45 + s.stats.charisme / 300 - (trait(r, 'rancunier') ? 0.2 : 0) + (trait(r, 'chaleureux') ? 0.15 : 0), 0.1, 0.9))) {
      r.sen.ranc = Math.max(0, r.sen.ranc - 40);
      r.rel = clamp(r.rel + rnd(6, 12));
      souvenir(s, r, 'Tu as su t’excuser.', 1);
      out = `${r.prenom} accepte tes excuses.`;
    } else {
      r.sen.ranc = clamp(r.sen.ranc + 5);
      out = `${r.prenom} n’est pas prêt${r.genre === 'f' ? 'e' : ''} à te pardonner.`;
    }
  } else if (a === 'rompre') {
    blesse(s, r, 30, `Tu l’as quitté${r.genre === 'f' ? 'e' : ''}.`);
    apply(s, { rupture: true, bonheur: -8 });
    out = `C’est fini avec ${r.prenom}.`;
  }
  addLog(s, out);
  checkGoals(s);
  return { r: out };
}

// ---------- Héritage : continuer avec un enfant ----------
export function continueAsChild(s, rid) {
  const c = s.relations.find((x) => x.id === rid);
  if (!c || !c.vivant) return null;
  // Succession : les dettes sont réglées avant tout partage (v0.11)
  const livretHeritier = s.banque?.enfants?.[rid] || 0;
  const reg = succession(s);
  const heirs = childrenOf(s).filter((x) => x.vivant).length;
  const totalCash = Math.max(0, s.money) + Math.max(0, s.bourse || 0);
  const part = Math.max(0, Math.round((totalCash * 0.8) / heirs));
  const milieu = part + patrimoine(s) > 1000000 ? 'riche' : part + patrimoine(s) > 150000 ? 'aisee' : part > 30000 ? 'moyenne' : part > 3000 ? 'modeste' : 'precaire';
  const traits = Object.keys(TRAITS).sort(() => rand() - 0.5).slice(0, 2);
  const ns = createLife({
    prenom: c.prenom, nom: c.nom, genre: c.genre, attirance: c.genre === 'f' ? 'h' : 'f', origine: s.id.origine, pays: s.id.pays,
    statut: 'ne_france', ville: s.id.statut === 'au_pays' ? s.id.villeCible : s.id.ville, milieu,
    look: c.look || randomLook(c.genre, s.id.origine), traits, talent: pick(Object.keys(TALENTS)),
  }, { age: Math.max(c.age, 1), t: s.t, gen: s.gen + 1, noFamily: true });
  const other = partnerOf(s) || s.relations.find((r) => r.lien === 'ex' && r.vivant);
  if (other) ns.relations.push({ ...other, lien: other.genre === 'f' ? 'mere' : 'pere', rel: rnd(50, 85) });
  childrenOf(s).filter((x) => x.vivant && x.id !== rid).forEach((x) => ns.relations.push({ ...x, lien: 'fratrie', rel: rnd(40, 80) }));
  transmettreFamille(s, ns, c);
  ns.money = part;
  if (s.biens?.length) ns.biens = s.biens.map((b) => ({ ...b, uid: ns.uid++ }));
  if (s.business?.length) ns.business = s.business.map((b) => ({ ...b, uid: ns.uid++, hist: [...(b.hist || [])] }));
  if (ns.age >= 18 && s.proprio) {
    ns.logement = s.logement;
    ns.proprio = true;
    ns.chezParents = false;
  } else if (ns.age >= 18) {
    ns.chezParents = false;
    ns.logement = milieu === 'precaire' ? 'hlm' : MILIEUX[milieu].logement;
  }
  ns.mem.parent = s.id.prenom;
  if (livretHeritier) {
    ns.money += livretHeritier;
    addLog(ns, `Tu récupères le livret que ${s.id.prenom} t’avait constitué : ${euros(livretHeritier)}.`);
  }
  if (reg.assurance) addLog(ns, `L’assurance emprunteur solde le crédit immobilier (${euros(reg.assurance)}).`);
  if (reg.dettes) addLog(ns, `Les dettes de ${s.id.prenom} (${euros(reg.dettes)}) ont été réglées sur la succession${reg.eteint ? `, ${euros(reg.eteint)} n’ont pas pu l’être et sont éteints` : ''}.`);
  addLog(ns, `Génération ${ns.gen}. ${g(s, 'Ton père', 'Ta mère')} ${s.id.prenom} est décédé${s.id.genre === 'f' ? 'e' : ''}. Tu hérites de ${euros(part)}.`);
  return ns;
}

export { ACTIVITIES, CAREERS, migrate, migrate3 };
