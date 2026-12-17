// V1.9 · Monde vivant : un fil d'actualité qui continue après 2026 (élections, compétitions, technologies,
// tendances, scandales) et qui change les opportunités du joueur. Au plus deux nouvelles par an.
import { rnd, pick, chance, clamp } from './rng.js';
import { addLog, registerFx, setCareer } from './core.js';
import { anneeDe } from './epoque.js';
import { soupcons, repPro, repPublic } from './fame.js';
import { ANNEE_ACTUELLE, HISTOIRE } from '../data/epoques.js';
import { PARTIS, CAPS, POLITIQUES, CANDIDATS, COMPETITIONS, TECHS, TENDANCES, SCANDALES } from '../data/actu.js';

const MAX_PAR_AN = 2;

export function migrateActu(s) {
  if (s.actu && typeof s.actu === 'object') return;
  const a = anneeDe(s);
  // Une partie ancienne ne réécrit pas son passé : le fil commence cette année
  s.actu = { vu: a - 1, news: [], pres: null, tech: [], tendance: null, ferveur: null, prochaineTech: Math.max(a, ANNEE_ACTUELLE) + rnd(1, 4), paris: [], eco: null };
}

/** Faits marquants vécus, gardés pour l'album de fin (16 au plus : on retire ceux du milieu). */
function marquer(s, an, txt) {
  s.actu.marquants ??= [];
  s.actu.marquants.push({ an, age: s.age, txt });
  if (s.actu.marquants.length > 16) s.actu.marquants.splice(8, 1);
}

/** Ajoute une nouvelle au fil (app Actus) et au journal. */
export function nouvelle(s, an, txt, k = 'monde') {
  s.actu.news.push({ an, age: s.age, txt, k });
  if (s.actu.news.length > 40) s.actu.news.splice(0, s.actu.news.length - 40);
  if (k === 'tech' || (k === 'sport' && /remporte|moisson/.test(txt))) marquer(s, an, txt);
  if (s.age >= 6) addLog(s, `📰 ${an} · ${txt}`);
}

const auPouvoir = (s) => ['pays', 'regime'].includes(s.pouvoir?.type);
export const tendanceDe = (s) => (s.actu?.tendance && s.actu.tendance.jusqua >= anneeDe(s) ? TENDANCES.find((t) => t.id === s.actu.tendance.id) : null);
const ferveurDe = (s) => (s.actu?.ferveur && s.actu.ferveur.jusqua >= anneeDe(s) ? s.actu.ferveur.sport : null);

/** Multiplicateur de demande d'une entreprise selon la tendance et la ferveur sportive du moment. */
export function tendanceBiz(s, type) {
  let k = 1;
  if (tendanceDe(s)?.biz.includes(type)) k *= 1.2;
  if (ferveurDe(s) && ['club', 'salle'].includes(type)) k *= 1.15;
  return k;
}
/** Un loisir à la mode rend plus heureux et fait rencontrer plus de monde. */
export const loisirALaMode = (s, id) => tendanceDe(s)?.loisir === id || (ferveurDe(s) === 'foot' && id === 'foot');
/** Une technologie arrivée rend un métier plus recherché (embauche plus facile). */
export const bonusTech = (s, id) => ((s.actu?.tech || []).some((t) => TECHS.find((x) => x.id === t)?.ouvre.includes(id)) ? 0.08 : 0);
/** Cap économique du pouvoir en place (fictif ou joueur) : relance, rigueur ou centre. */
export const capPolitique = (s) => (auPouvoir(s) ? null : s.actu?.pres ? PARTIS[s.actu.pres.parti]?.cap : null);
/** Programme fiscal du président en place (null avant la première élection fictive ou si le joueur gouverne). */
export const politique = (s) => POLITIQUES[capPolitique(s)] || null;

// Sportifs de haut niveau : appelés en équipe de France pour la Coupe du monde, ou aux Jeux olympiques
export const bleu = (s) => s.carriere?.id === 'foot' && s.carriere.niveau >= 2 && s.stats.forme >= 70 && s.age <= 36 && !(s.justice?.prison > 0)
  && ((s.foot?.selections || 0) > 0 || s.queue.includes('selection_nationale'));
export const olympien = (s) => ['basket', 'boxe'].includes(s.carriere?.id) && s.carriere.niveau >= 2 && s.stats.forme >= 65 && s.age <= 36 && !(s.justice?.prison > 0);
export const anneeMondial = (an) => an % 4 === 2;

// ---------- Ce que l'année apporte ----------
function presidentielle(s, an) {
  if (auPouvoir(s)) return null; // c'est le joueur qui gouverne
  const sortant = s.actu.pres;
  const ids = Object.keys(PARTIS).filter((p) => !sortant || p !== sortant.parti || chance(0.35));
  const parti = pick(ids);
  // Un nom reste attaché à son parti ; le sortant de ce parti se représente souvent (deux mandats au plus)
  const elus = (s.actu.elus ||= {});
  const reelu = !!sortant && sortant.parti === parti && an - sortant.depuis < 10 && chance(0.6);
  let g = reelu ? sortant.g : pick(['h', 'f']), nom = reelu ? sortant.nom : null;
  if (!nom) {
    const libres = CANDIDATS[g].filter((n) => (!elus[n] || elus[n] === parti) && n !== sortant?.nom);
    nom = pick(libres.length ? libres : CANDIDATS[g]);
  }
  elus[nom] = parti;
  return {
    k: 'politique', txt: `Présidentielle : ${nom} (${PARTIS[parti].nom}) ${reelu ? 'est réélu' : 'l’emporte'}${g === 'f' ? (reelu ? 'e' : '') : ''} avec ${rnd(51, 58)} % des voix. ${CAPS[PARTIS[parti].cap]}`,
    fx: () => { s.actu.pres = { nom, parti, g, depuis: reelu ? sortant.depuis : an }; if (s.age >= 18) addLog(s, `Pour toi : ${POLITIQUES[PARTIS[parti].cap].court.toLowerCase()}.`); },
  };
}

function competition(s, an) {
  const id = Object.keys(COMPETITIONS).find((k) => an >= COMPETITIONS[k].depart && (an - COMPETITIONS[k].depart) % 4 === 0);
  if (!id) return null;
  const C = COMPETITIONS[id], r = rnd(0, 999) / 1000;
  // Le joueur en fait partie : c'est sa scène qui décide du résultat (effets 'mondial' et 'jo')
  if (id === 'mondial' && bleu(s)) return { k: 'sport', perso: 1, txt: `${C.nom[0].toUpperCase()}${C.nom.slice(1)} commence. Tu es sur la liste de l’équipe de France.`, fx: () => { s.queue.push('coupe_du_monde'); } };
  if (id === 'jo' && olympien(s)) return { k: 'sport', perso: 1, txt: 'Les Jeux olympiques commencent. Tu fais partie de la délégation française.', fx: () => { s.queue.push('actu_jo'); } };
  if (r < C.victoire) {
    return {
      k: 'sport', txt: id === 'jo' ? `La France termine dans le trio de tête des ${C.nom.replace('les ', '')} : une moisson historique de médailles d’or. Le sport amateur explose.` : `La France remporte ${C.nom} ! Le pays entier descend dans la rue.`,
      fx: () => {
        s.actu.ferveur = { sport: C.ferveur, jusqua: an + 2 };
        if (s.age >= 6) s.stats.bonheur = clamp(s.stats.bonheur + 4);
        if (['foot', 'basket', 'boxe', 'entraineur'].includes(s.carriere?.id)) repPublic(s, 3);
      },
    };
  }
  if (r < C.victoire + C.finale) return { k: 'sport', txt: id === 'jo' ? `Belle quinzaine pour la France aux ${C.nom.replace('les ', '')}, sans plus.` : `La France perd en finale de ${C.nom}. Déception immense.`, fx: () => { if (id === 'mondial' && s.age >= 6) s.stats.bonheur = clamp(s.stats.bonheur - 1); } };
  return { k: 'sport', txt: id === 'jo' ? 'Jeux olympiques décevants pour la France : une poignée de médailles seulement.' : `${C.nom[0].toUpperCase()}${C.nom.slice(1)} : la France sort dès les poules. On oublie vite.`, fx: () => {} };
}

function technologie(s, an) {
  if (an < s.actu.prochaineTech) return null;
  const T = TECHS.find((t) => !s.actu.tech.includes(t.id));
  if (!T) return null;
  return {
    k: 'tech', txt: T.txt,
    fx: () => {
      s.actu.tech.push(T.id);
      s.actu.prochaineTech = an + rnd(4, 8);
      if (T.eco && s.eco) s.eco.pousse = 'croissance';
      const libre = !(s.justice?.prison > 0) && !s.cavale;
      if (libre && s.carriere && T.menace.includes(s.carriere.id) && s.age < 62) { s.actu.menace = T.id; s.queue.push('actu_menace'); }
      else if (libre && s.age >= 21 && s.age < 70 && s.money >= 3000 && !s.actu.paris.length && (s.nbSeen?.actu_invest || 0) < 3 && chance(0.6)) { s.actu.opportunite = T.id; s.queue.push('actu_invest'); }
    },
  };
}

function tendance(s, an) {
  if (tendanceDe(s) || !chance(0.45)) return null;
  const ok = TENDANCES.filter((t) => (!t.depuis || an >= t.depuis) && t.id !== s.actu.tendance?.id);
  const T = pick(ok);
  return { k: 'tendance', txt: T.txt, fx: () => { s.actu.tendance = { id: T.id, jusqua: an + rnd(2, 4) }; } };
}

function scandale(s, an) {
  if (an <= ANNEE_ACTUELLE || !chance(0.2)) return null;
  const S = pick(SCANDALES);
  return {
    k: 'scandale', txt: S.txt,
    fx: () => {
      if (!s.carriere || !S.milieu.includes(s.carriere.id)) return;
      // Les journalistes fouillent tout le milieu : un passé propre ressort grandi, un passé trouble inquiète
      if (soupcons(s) >= 35) { repPublic(s, -4); addLog(s, 'Les journalistes fouillent tout ton milieu. Ton nom revient dans quelques articles.'); }
      else { repPro(s, 3); addLog(s, 'Dans un milieu éclaboussé, ton nom inspire confiance.'); }
    },
  };
}

// Paris sur une technologie : ils se dénouent quelques années plus tard
function parisTick(s, an) {
  for (const p of [...s.actu.paris]) {
    if (an < p.fin) continue;
    s.actu.paris = s.actu.paris.filter((x) => x !== p);
    const k = p.k;
    const gain = Math.round(p.mise * k);
    s.money += gain;
    addLog(s, k >= 1.5 ? `Ton pari sur ${p.nom} paie : ${gain.toLocaleString('fr-FR')} € récupérés.` : k >= 0.8 ? `Ton placement dans ${p.nom} revient à peu près à l’équilibre.` : `${p.nom[0].toUpperCase()}${p.nom.slice(1)} : la bulle a éclaté. Il ne reste que ${gain.toLocaleString('fr-FR')} € de ta mise.`);
  }
}

/** Chaque anniversaire : les nouvelles de l'année écoulée (au plus deux), puis leurs effets. */
export function actuTick(s) {
  migrateActu(s);
  const a = anneeDe(s);
  if (a <= s.actu.vu) return;
  for (let an = s.actu.vu + 1; an <= a; an++) {
    // Les vrais repères historiques (avant 2026) vont aussi dans l'app Actus ; histoireTick les écrit au journal
    for (const [y, txt] of HISTOIRE) if (y === an) { s.actu.news.push({ an, age: s.age, txt, k: 'histoire' }); marquer(s, an, txt); }
    const prevues = [];
    if (s.actu.eco && s.actu.eco.an === an) prevues.push({ k: 'eco', txt: s.actu.eco.txt, fx: () => {} });
    if (an > ANNEE_ACTUELLE) {
      if ((an - 2027) % 5 === 0) prevues.push(presidentielle(s, an));
      const comp = competition(s, an);
      if (comp?.perso) prevues.unshift(comp); // ce qui concerne le joueur passe avant tout
      prevues.push(comp?.perso ? null : comp, technologie(s, an), scandale(s, an));
    }
    prevues.push(tendance(s, an));
    for (const n of prevues.filter(Boolean).slice(0, MAX_PAR_AN)) { nouvelle(s, an, n.txt, n.k); n.fx(); }
  }
  if (s.actu.news.length > 40) s.actu.news.splice(0, s.actu.news.length - 40);
  s.actu.vu = a;
  parisTick(s, a);
  fragileTick(s, a);
}

// Un métier menacé qu'on n'a pas adapté : chaque année, le poste peut disparaître
function fragileTick(s, a) {
  const f = s.actu.fragile;
  if (!f) return;
  if (a > f.jusqua || s.carriere?.id !== f.id) { s.actu.fragile = null; return; }
  if (s.justice?.prison > 0 || !chance(0.22)) return;
  s.actu.fragile = null;
  addLog(s, 'Ton poste est supprimé : une machine fait désormais ton travail.');
  setCareer(s, null);
  s.stats.bonheur = clamp(s.stats.bonheur - 6);
}

// Effets des scènes d'actualité
registerFx('actu', (s, v) => {
  if (v === 'adapte') s.actu.fragile = null;
  else if (v === 'ignore' && s.carriere) s.actu.fragile = { id: s.carriere.id, jusqua: anneeDe(s) + 5 };
  else if (v === 'quitte') setCareer(s, null);
});
registerFx('parier', (s, v) => { parier(s, v); });
// Fin de la Coupe du monde ou des JO vécus par le joueur : la nouvelle suit ce qu'il a joué
registerFx('mondial', (s, v) => {
  const an = anneeDe(s);
  if (an < COMPETITIONS.mondial.depart) return; // avant 2030, l'histoire du monde ne bouge pas
  if (v === 'victoire') { s.actu.ferveur = { sport: 'foot', jusqua: an + 2 }; repPublic(s, 6); nouvelle(s, an, 'La France remporte la Coupe du monde ! Le pays entier descend dans la rue.', 'sport'); }
  else if (v === 'finale') { repPublic(s, 2); nouvelle(s, an, 'La France perd la finale de la Coupe du monde aux tirs au but. Déception immense.', 'sport'); }
  else nouvelle(s, an, 'La France sort de la Coupe du monde en demi-finale, au bout du suspense.', 'sport');
});
registerFx('jo', (s, v) => {
  const an = anneeDe(s);
  if (v === 'or') { repPublic(s, 5); marquer(s, an, `Médaille d’or olympique pour toi en ${an}.`); }
  else if (v === 'argent') repPublic(s, 2);
});

/** Choix d'investir dans une technologie (scène actu_invest). */
export function parier(s, part) {
  const T = TECHS.find((t) => t.id === s.actu?.opportunite);
  if (!T) return;
  const mise = Math.min(Math.round(s.money * part), 60000);
  if (mise <= 0) return;
  s.money -= mise;
  // Une bulle sur trois éclate ; une fois sur cinq, c'est le jackpot
  const k = chance(0.33) ? rnd(5, 40) / 100 : chance(0.3) ? rnd(250, 600) / 100 : rnd(90, 180) / 100;
  s.actu.paris.push({ nom: T.invest, mise, k, fin: anneeDe(s) + rnd(3, 6) });
  return mise;
}
