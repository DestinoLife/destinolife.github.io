// Hiérarchie de la police, étape 3 du plan police (docs/ROADMAP_REJOUABILITE_ET_DESTINS.md § 20.6) :
// le chef de brigade a un caractère et une mémoire ; il évalue chaque année sur des faits, propose (ou non) le grade
// suivant et les spécialités, recadre après plusieurs manquements, défend quand la critique est injuste.
// Données : src/data/specialites.js. Scènes : src/data/scenarios/hierarchie.js.
import { CAREERS } from '../data/careers.js';
import { GRADES, SPECIALITES } from '../data/specialites.js';
import { addLog, newPerson, registerFx, titreMetier } from './core.js';
import { souvenir } from './npc.js';
import { choisirEmployeur, nouvelleEquipe } from './skills.js';
import { chance, clamp, pick, rnd } from './rng.js';
import { POSTES, enService, equipier } from './police.js';
import { dossierIntegre } from './integrite.js';

export const CARACTERES = {
  exigeant: { nom: 'exigeant', fem: 'exigeante', dit: 'Je juge sur pièces.' },
  protecteur: { nom: 'protecteur', fem: 'protectrice', dit: 'Mon équipe d’abord.' },
  carriere: { nom: 'soucieux de son image', fem: 'soucieuse de son image', dit: 'Les chiffres, et ce qu’on en dit en haut.' },
};
const BILAN0 = { faites: [], resolue: 0, libre: 0, erreur: 0, nullite: 0, classee: 0 };
export const bilan = (s) => ({ ...BILAN0, sensible: 0, ...(s.carriere?.enq || {}) });
export const chef = (s) => equipier(s, 'chefbrigade');
export const confiance = (s) => chef(s)?.conf ?? 50;

/** Évalue une liste de conditions de données : [{ t, ok, val, besoin }]. */
function evaluer(s, conds) {
  const k = s.carriere, e = bilan(s), c = confiance(s);
  return conds.map(([t, f]) => {
    const r = f(s, k, e, c);
    return Array.isArray(r) ? { t, ok: r[0] >= r[1], val: Math.round(r[0]), besoin: r[1] } : { t, ok: !!r };
  });
}
/** Conditions du grade suivant (null au sommet). */
export function conditionsGrade(s) {
  const k = s.carriere, g = GRADES[k.niveau];
  if (!g || k.niveau >= CAREERS.police.niveaux.length - 1) return null;
  const conds = [[`${g.ans} ans de service`, () => [k.annees, g.ans]], [`${g.resolues} affaire${g.resolues > 1 ? 's' : ''} résolue${g.resolues > 1 ? 's' : ''}`, (s2, k2, e) => [e.resolue, g.resolues]], [`Confiance du chef (${g.confiance})`, (s2, k2, e, c) => [c, g.confiance]], ['Performance (55)', () => [k.perf, 55]]];
  if (g.formation) conds.push(['Formation suivie', () => !!k.form]);
  if (g.specialite) conds.push(['Une spécialité', () => !!k.spe]);
  // Une enquête interne en cours ou une sanction récente : pas de grade (src/engine/integrite.js)
  const d = dossierIntegre(s);
  conds.push([d.ok ? 'Dossier disciplinaire vierge' : d.t, () => d.ok]);
  return { grade: titreMetier('police', k.niveau + 1, s.id.genre), conds: evaluer(s, conds) };
}
export const gradeOuvert = (s) => { const g = conditionsGrade(s); return !!g && g.conds.every((c) => c.ok); };
export const conditionsSpecialite = (s, id) => evaluer(s, SPECIALITES[id].cond);
export const specialitesOuvertes = (s) => (s.carriere?.spe ? [] : Object.keys(SPECIALITES).filter((id) => conditionsSpecialite(s, id).every((c) => c.ok)));

// ---------- Équipe ----------
function collegue(s, role, [a, b], rel, o = {}) {
  const r = newPerson(s, 'collegue', { age: Math.max(22, s.age + rnd(a, b)), rel: rnd(rel - 6, rel + 6) });
  Object.assign(r, { role, de: 'police', ...o });
  s.relations.push(r);
  return r;
}
/** Le chef reçoit un caractère ; sa confiance part de 50. */
export function nouveauChef(r) {
  if (!r) return;
  r.trait ??= pick(Object.keys(CARACTERES));
  r.conf ??= 50;
}
/** Anciennes sauvegardes : un policier en poste sans affectation reçoit son commissariat et son équipe. */
export function equipePolice(s) {
  const k = s.carriere;
  k.poste = 'quartier';
  const col = s.relations.filter((r) => r.vivant && r.lien === 'collegue' && !r.role);
  const ch = col.find((r) => r.chef) || collegue(s, 'chefbrigade', [8, 18], 50);
  Object.assign(ch, { role: 'chefbrigade', de: 'police', chef: true });
  const pair = col.find((r) => r !== ch) || collegue(s, 'binome', [-3, 4], 55);
  Object.assign(pair, { role: 'binome', de: 'police', chef: false });
  if (!equipier(s, 'mentor')) collegue(s, 'mentor', [12, 24], 50);
  if (!equipier(s, 'rival')) collegue(s, 'rival', [-2, 4], 38);
  nouveauChef(ch);
  addLog(s, `Au commissariat, ton équipe : ${ch.prenom}, chef de brigade ; ${pair.prenom}, ton binôme.`);
}

// ---------- Chaque année de service ----------
export function hierarchieTick(s) {
  const k = s.carriere;
  if (!enService(s) || s.justice.prison > 0) return;
  if (!k.poste) equipePolice(s);
  nouveauChef(chef(s));
  if (k.annees < 1) return;
  // Le dilemme de la spécialité, l'année qui suit l'arrivée
  if (k.spe && !k.dil && s.age > k.speAn) { k.dil = 1; s.queue.push(`pol_dil_${k.spe}`); }
  // Une critique injuste, de temps en temps : le chef te défend… s'il te fait confiance
  if (chance(0.1) && !s.lastSeen?.pol_plainte) s.queue.push('pol_plainte');
  // Plusieurs manquements ou plus de confiance : le chef recadre au lieu d'évaluer
  s.queue.push(chef(s) && (confiance(s) < 35 || (k.manq || 0) >= 3) ? 'pol_recadrage' : 'pol_eval');
}

/** Ce qui s'est passé depuis le dernier entretien (affaires) : la base du jugement du chef. */
export function depuisEval(s) {
  const e = bilan(s), p = s.carriere.ev || {};
  const d = {};
  for (const r of ['resolue', 'libre', 'erreur', 'nullite', 'classee']) d[r] = (e[r] || 0) - (p[r] || 0);
  return d;
}
const photo = (s) => { const e = bilan(s); s.carriere.ev = { resolue: e.resolue, libre: e.libre, erreur: e.erreur, nullite: e.nullite, classee: e.classee }; };

// Effets de l'entretien. Valeur : ce que tu demandes.
registerFx('evaluation', (s, v) => {
  const k = s.carriere, c = chef(s);
  if (!k || k.id !== 'police') return;
  const d = depuisEval(s);
  if (d.resolue > 0 && !d.erreur && !d.nullite) k.manq = Math.max(0, (k.manq || 0) - 1);
  photo(s);
  const conf = (x) => { if (c) c.conf = clamp((c.conf ?? 50) + x); };
  switch (v) {
    case 'specialite':
      if (specialitesOuvertes(s).length) s.queue.unshift('pol_specialite');
      return;
    case 'formation':
      if (confiance(s) >= 50) { k.form = 1; k.perf = clamp(k.perf + 3); s.stats.intel = clamp(s.stats.intel + 2); addLog(s, 'Formation suivie, sur recommandation de ton chef.'); }
      return;
    case 'famille':
      conf(c?.trait === 'protecteur' ? 2 : c?.trait === 'exigeant' ? -2 : 0);
      return;
    default:
  }
});
// Un acte remarqué (infiltration réussie…) : la confiance du chef, pas un grade d'office
registerFx('confChef', (s, v) => { const c = chef(s); if (c) { c.conf = clamp((c.conf ?? 50) + v); souvenir(s, c, 'Ton coup de filet après l’infiltration.', 2); } });
// Le grade est accepté à l'entretien (choix visible seulement si toutes les conditions sont réunies)
registerFx('promoPolice', (s) => {
  const c = chef(s);
  if (c) souvenir(s, c, `Tu es passé${s.id.genre === 'f' ? 'e' : ''} ${titreMetier('police', s.carriere.niveau, s.id.genre).toLowerCase()} sur sa proposition.`, 2);
});
registerFx('specialite', (s, id) => {
  const k = s.carriere, S = SPECIALITES[id];
  if (!S || k.spe || !specialitesOuvertes(s).includes(id)) return;
  k.spe = id;
  k.speAn = s.age;
  if (S.mult) k.mult = Math.min(1.8, (k.mult || 1) + S.mult);
  const [role, ecart, rel] = S.contact;
  collegue(s, role, ecart, rel);
  addLog(s, `Tu rejoins la ${S.nom.toLowerCase().replace('pj', 'PJ')}.`);
});
// Recadrage : une seconde chance, une mutation, ou la contestation
registerFx('recadrage', (s, v) => {
  const k = s.carriere, c = chef(s);
  photo(s);
  if (v === 'chance') { k.manq = 0; if (c) { c.conf = clamp(Math.max(c.conf ?? 0, 38) + 4); souvenir(s, c, 'Tu lui as demandé une seconde chance.', 1); } }
  if (v === 'conteste') { if (c) { c.conf = clamp((c.conf ?? 50) - 8); c.rel = clamp(c.rel - 10); souvenir(s, c, 'Tu l’as accusé d’acharnement.', -3); } }
  if (v === 'mutation') {
    const poste = k.poste === 'loin' ? 'nuit' : 'loin';
    const e = choisirEmployeur('police');
    e.nom = POSTES[poste].nom;
    const [ch, pair] = nouvelleEquipe(s, e);
    Object.assign(ch, { role: 'chefbrigade', de: 'police' });
    Object.assign(pair, { role: 'binome', de: 'police' });
    nouveauChef(ch);
    collegue(s, 'mentor', [12, 24], 50);
    collegue(s, 'rival', [-2, 4], 38);
    k.poste = poste;
    k.manq = 0;
    if (SPECIALITES[k.spe]?.mult) k.mult = Math.max(0.5, k.mult - SPECIALITES[k.spe].mult);
    delete k.spe; delete k.dil; delete k.speAn;
    addLog(s, `Mutation : ${POSTES[poste].log}. Tout est à refaire.`);
  }
});
