// V1.9 · Monde vivant : un fil d'actualité qui continue après 2026 (élections, compétitions, technologies,
// tendances, scandales) et qui change les opportunités du joueur. Au plus deux nouvelles par an.
import { rnd, pick, chance, clamp } from './rng.js';
import { addLog, registerFx, setCareer } from './core.js';
import { anneeDe } from './epoque.js';
import { soupcons, repPro, repPublic } from './fame.js';
import { ANNEE_ACTUELLE, HISTOIRE } from '../data/epoques.js';
import { PARTIS, CAPS, POLITIQUES, CANDIDATS, COMPETITIONS, TECHS, TENDANCES, SCANDALES } from '../data/actu.js';
import { BUSINESS, ASSETS } from '../data/world.js';
import { CAREERS } from '../data/careers.js';

// v1.9.2 · « À la une » : chaque nouvelle dit ce qu'elle change pour toi (pour) et où agir (lien = onglet)
const POUR_ECO = {
  boom: 'Tout monte : bourse, ventes, embauches. Les booms finissent souvent en krach.',
  croissance: 'Bon moment pour demander une augmentation, ouvrir une entreprise ou lever des fonds.',
  recession: 'Les embauches ralentissent, tes entreprises vendent moins et la bourse baisse.',
  krach: 'La bourse s’effondre : tes placements fondent et les entreprises souffrent.',
};
const eur = (v) => `${Math.round(v).toLocaleString('fr-FR')} €`;
const biensDe = (s, cat) => (s.biens || []).filter((b) => ASSETS[b.id]?.cat === cat);
const salarie = (s) => !!s.carriere && CAREERS[s.carriere.id]?.cat === 'classique';
// v1.9.2 · Lois et faits de société : chaque nouvelle a un effet réel sur ta vie (fx renvoie le « pour toi »)
const LOIS = [
  { id: 'plan_stups', txt: 'Plan national contre le trafic de drogue : la police double ses patrouilles dans les quartiers.', lien: 'crime',
    poids: (s) => (s.reseau ? 4 : 1),
    fx: (s) => {
      if (s.reseau) { s.reseau.chaleur = clamp(s.reseau.chaleur + 15); return 'Ton réseau chauffe : +15 de chaleur. Des guetteurs en plus t’aideront.'; }
      return s.stats.crime >= 30 ? 'Les policiers sont partout : fais profil bas un moment.' : '';
    } },
  { id: 'fisc', txt: 'Le fisc lance une grande traque à l’argent sale : contrôles bancaires renforcés pendant deux ans.', lien: 'crime',
    poids: (s) => (s.sale > 0 ? 4 : 1),
    fx: (s, an) => { s.actu.fisc = an + 2; return s.sale > 0 || s.reseau ? 'Blanchir ton liquide devient plus risqué pendant deux ans.' : ''; } },
  { id: 'immo_haut', txt: 'L’immobilier s’envole : les prix des logements grimpent de 12 % en un an.', lien: 'biens',
    poids: (s) => (biensDe(s, 'Immobilier').length ? 3 : 1),
    fx: (s) => {
      let g = 0;
      for (const b of biensDe(s, 'Immobilier')) { const v = Math.round(b.valeur * 0.12); b.valeur += v; g += v; }
      return g ? `Tes biens immobiliers prennent ${eur(g)}.` : '';
    } },
  { id: 'immo_bas', txt: 'Le marché immobilier se retourne : les prix des logements baissent de 10 %.', lien: 'biens',
    poids: (s) => (biensDe(s, 'Immobilier').length ? 2 : 0.5),
    fx: (s) => {
      let p = 0;
      for (const b of biensDe(s, 'Immobilier')) { const v = Math.round(b.valeur * 0.1); b.valeur -= v; p += v; }
      return p ? `Tes biens immobiliers perdent ${eur(p)}.` : '';
    } },
  { id: 'smic', txt: 'Le SMIC augmente de 6 % au 1er janvier.', lien: 'pro',
    poids: (s) => (salarie(s) || s.business?.length ? 3 : 1),
    fx: (s) => {
      const out = [];
      if (salarie(s) && !(s.justice?.prison > 0)) { s.money += 900; out.push('Ta paie augmente : 900 € de plus cette année.'); }
      if (s.business?.length) { const c = 1500 * s.business.length; s.money -= c; out.push(`Tes salariés coûtent plus cher : ${eur(c)} de plus cette année.`); }
      return out.join(' ');
    } },
  { id: 'essence', txt: 'Le prix de l’essence explose : le plein coûte un tiers de plus.', lien: 'biens',
    poids: (s) => (biensDe(s, 'Voiture').length ? 2 : 0.5),
    fx: (s) => { const n = biensDe(s, 'Voiture').length; if (!n) return ''; s.money -= 400 * n; return `Rouler te coûte ${eur(400 * n)} de plus cette année.`; } },
  { id: 'canicule', txt: 'Canicule historique : 45 °C dans le Sud, les hôpitaux débordent.',
    poids: (s) => (s.age >= 70 ? 3 : 1),
    fx: (s) => { if (s.age < 70) return ''; s.stats.sante = clamp(s.stats.sante - 6); return 'À ton âge, la chaleur t’épuise : santé −6.'; } },
];
function loi(s, an) {
  if (an <= ANNEE_ACTUELLE || !chance(0.4)) return null;
  s.actu.lois ??= {};
  const ok = LOIS.filter((l) => !(an - (s.actu.lois[l.id] ?? -99) < 8) && l.poids(s) > 0);
  if (!ok.length) return null;
  let r = (rnd(0, 1000) / 1000) * ok.reduce((t, l) => t + l.poids(s), 0);
  let L = ok[ok.length - 1];
  for (const l of ok) { if ((r -= l.poids(s)) <= 0) { L = l; break; } }
  let pour = '';
  return { k: 'loi', txt: L.txt, lien: L.lien, fx: () => { s.actu.lois[L.id] = an; pour = L.fx(s, an); }, pour: () => pour };
}
const metiers = (ids) => ids.map((id) => CAREERS[id]?.nom.toLowerCase()).filter(Boolean).join(', ');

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
  const n = { an, age: s.age, txt, k };
  s.actu.news.push(n);
  if (s.actu.news.length > 40) s.actu.news.splice(0, s.actu.news.length - 40);
  if (k === 'tech' || (k === 'sport' && /remporte|moisson/.test(txt))) marquer(s, an, txt);
  if (s.age >= 6) addLog(s, `📰 ${an} · ${txt}`);
  return n;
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
    pour: () => (s.age >= 18 ? `${POLITIQUES[PARTIS[parti].cap].court}.` : ''), lien: 'biens',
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
      lien: 'act', pour: () => (ferveurDe(s) ? 'Le sport est à la mode : en faire rend plus heureux et fait rencontrer du monde.' : ''),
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
    k: 'tech', txt: T.txt, lien: 'pro',
    pour: () => {
      if (s.actu.menace === T.id && s.queue.includes('actu_menace')) return 'Ton métier est menacé : une décision t’attend.';
      if (s.actu.opportunite === T.id && s.queue.includes('actu_invest')) return `Une occasion d’investir dans ${T.invest} se présente.`;
      if (s.carriere && T.ouvre.includes(s.carriere.id)) return 'Ton métier est plus recherché : embauches et promotions plus faciles.';
      return T.ouvre.length ? `Les métiers qui recrutent plus : ${metiers(T.ouvre)}.` : '';
    },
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
  return {
    k: 'tendance', txt: T.txt, lien: T.biz.length ? 'biens' : 'act',
    fx: () => { s.actu.tendance = { id: T.id, jusqua: an + rnd(2, 4) }; },
    pour: () => {
      const b = (s.business || []).find((x) => T.biz.includes(x.type));
      const biz = b ? `${b.nom} vend plus tant que ça dure.` : T.biz.length ? `Bon moment pour ouvrir : ${T.biz.map((id) => BUSINESS[id]?.nom.toLowerCase()).filter(Boolean).join(', ')}.` : '';
      return `${biz}${T.loisir ? `${biz ? ' ' : ''}Pratiquer ce loisir rend plus heureux et fait rencontrer du monde.` : ''}`;
    },
  };
}

function scandale(s, an) {
  if (an <= ANNEE_ACTUELLE || !chance(0.2)) return null;
  const S = pick(SCANDALES);
  return {
    k: 'scandale', txt: S.txt, lien: 'pro',
    pour: () => (!s.carriere || !S.milieu.includes(s.carriere.id) ? '' : soupcons(s) >= 35 ? 'Ton milieu est fouillé : ton nom revient dans quelques articles.' : 'Ton milieu est éclaboussé, mais toi, tu inspires confiance.'),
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
  const une = [];
  for (let an = s.actu.vu + 1; an <= a; an++) {
    // Les vrais repères historiques (avant 2026) vont aussi dans l'app Actus ; histoireTick les écrit au journal
    for (const [y, txt] of HISTOIRE) if (y === an) { const h = { an, age: s.age, txt, k: 'histoire' }; s.actu.news.push(h); une.push(h); marquer(s, an, txt); }
    const prevues = [];
    if (s.actu.eco && s.actu.eco.an === an) prevues.push({ k: 'eco', txt: s.actu.eco.txt, fx: () => {}, pour: () => (s.age >= 16 ? POUR_ECO[s.eco?.phase] || '' : ''), lien: 'biens' });
    if (an > ANNEE_ACTUELLE) {
      if ((an - 2027) % 5 === 0) prevues.push(presidentielle(s, an));
      const comp = competition(s, an);
      if (comp?.perso) prevues.unshift(comp); // ce qui concerne le joueur passe avant tout
      prevues.push(comp?.perso ? null : comp, technologie(s, an), loi(s, an), scandale(s, an));
    }
    prevues.push(tendance(s, an));
    for (const n of prevues.filter(Boolean).slice(0, MAX_PAR_AN)) {
      const e = nouvelle(s, an, n.txt, n.k);
      n.fx();
      const p = n.pour?.();
      if (p) e.pour = p;
      if (n.lien) e.lien = n.lien;
      une.push(e);
    }
  }
  if (s.actu.news.length > 40) s.actu.news.splice(0, s.actu.news.length - 40);
  s.actu.vu = a;
  // « À la une » de l'année, affichée au passage d'année (l'interface ne l'écrit jamais)
  s.actu.une = s.age >= 6 && une.length ? { an: a, age: s.age, items: une.slice(-3) } : null;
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
