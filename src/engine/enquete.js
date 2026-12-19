// Enquêtes jouables de la police (docs/ROADMAP_REJOUABILITE_ET_DESTINS.md § 20.6, étape 2 du plan police).
// Une affaire se joue en scènes enchaînées (src/data/scenarios/enquetes.js) :
//   signalement et briefing → terrain (démarches limitées) → analyse → piste → coordination → décision
//   → résultat et réaction du chef → conséquences l'année suivante.
// Le dossier vit dans s.carriere.affaire ; le bilan dans s.carriere.enq ; l'écho de l'an prochain dans s.carriere.echo.
import { AFFAIRES } from '../data/affaires.js';
import { AFFAIRES_SENSIBLES, SPECIALITES } from '../data/specialites.js';
import { addLog, apply, registerFx } from './core.js';
import { souvenir } from './npc.js';
import { chance, clamp, pick } from './rng.js';
import { enService, equipier } from './police.js';

export const RESULTATS = {
  resolue: 'Résolue', libre: 'Suspect relâché', erreur: 'Erreur', nullite: 'Procédure annulée', classee: 'Classée',
};
export const aff = (s) => s.carriere?.affaire || null;
/** L'affaire en cours, sa version et le dossier. */
export function dossier(s) {
  const a = aff(s);
  const A = a && AFFAIRES[a.id];
  return A ? { a, A, V: A.versions[a.v] } : null;
}
const prenom = (s, role, defaut) => equipier(s, role)?.prenom || defaut;
/** Remplace {chef}, {binome}, {mentor}, {rival} (et les interlocuteurs des spécialités) par les prénoms de ton équipe. */
const DEFAUT = { chef: ['chefbrigade', 'Ton chef'], binome: ['binome', 'Ton binôme'], mentor: ['mentor', 'Un ancien'], rival: ['rival', 'Un collègue'],
  mediateur: ['mediateur', 'Le médiateur'], magistrat: ['magistrat', 'Le juge'], analyste: ['analyste', 'L’analyste'], educ: ['educ', 'L’éducatrice'],
  recrue: ['recrue', 'La recrue'], admin: ['admin', 'Le secrétariat'], voisin: ['voisin', 'Le chef de la BAC'] };
export const equipe = (s, t) => (t || '').replace(/\{(chef|binome|mentor|rival|mediateur|magistrat|analyste|educ|recrue|admin|voisin)\}/g, (m, k) => prenom(s, DEFAUT[k][0], DEFAUT[k][1]));
export const piste = (s, k) => { const d = dossier(s); return d ? equipe(s, d.A.pistes[k]) : ''; };
export const source = (s, k) => { const d = dossier(s); return d ? equipe(s, d.A.sources[k]) : ''; };
/** Lectures possibles : seulement celles dont tu as fait les démarches. */
export const lectures = (s) => { const d = dossier(s); return d ? d.V.lectures.filter(([, req]) => req.every((r) => d.a.vus.includes(r))) : []; };

/** Affaires encore jamais confiées, accessibles avec ton ancienneté. */
export function affairesLibres(s) {
  const faites = s.carriere?.enq?.faites || [];
  return Object.keys(AFFAIRES).filter((id) => !faites.includes(id) && (s.carriere.annees || 0) >= (AFFAIRES[id].annees || 0) && (!AFFAIRES[id].spe || AFFAIRES[id].spe === s.carriere.spe));
}
/** Chaque année de service (policeTick) : l'écho de la dernière affaire, puis peut-être une nouvelle. */
export function affaireTick(s) {
  const k = s.carriere;
  if (!enService(s) || s.justice.prison > 0) return;
  if (k.affaire && k.affaire.an < s.age - 1) delete k.affaire; // dossier abandonné (scènes perdues) : on n'en garde rien
  if (k.echo && k.echo.an < s.age) s.queue.push(`enq_echo_${k.echo.res}`);
  if (k.affaire || !chance(SPECIALITES[k.spe]?.chanceAffaire ?? 0.5)) return; // une affaire tous les deux ans environ, plus en PJ
  const libres = affairesLibres(s);
  if (!libres.length) return;
  // Une spécialité donne d'abord ses propres affaires
  const id = pick(libres.filter((x) => AFFAIRES[x].spe).length ? libres.filter((x) => AFFAIRES[x].spe) : libres);
  k.affaire = { id, v: chance(0.5) ? 0 : 1, an: s.age, visites: 2, vus: [], lu: 0, piste: null, coord: null, preuve: 0, retour: 0 };
  k.enq ??= { faites: [], resolue: 0, libre: 0, erreur: 0, nullite: 0, classee: 0 };
  k.enq.faites.push(id);
  s.queue.push('enq_signal');
}

// Confiance du chef de brigade : monte avec le travail bien fait, baisse avec les erreurs (étape 3 : promotions, spécialités)
export function confianceChef(s, d, souv) {
  const c = equipier(s, 'chefbrigade');
  if (!c) return;
  c.conf = clamp((c.conf ?? 50) + d);
  if (souv) souvenir(s, c, souv, d > 0 ? 2 : -2);
}
const binome = (s, d, souv) => {
  const b = equipier(s, 'binome');
  if (!b) return;
  b.rel = clamp(b.rel + d);
  if (souv) souvenir(s, b, souv, d > 0 ? 1 : -1);
};

// Les étapes. Valeur : la démarche, la lecture, la piste… Chaque effet met la scène suivante en file.
registerFx('enq', (s, [etape, v]) => {
  const d = dossier(s);
  if (!d) return;
  const { a, A, V } = d;
  const suite = (id) => s.queue.unshift(id);
  switch (etape) {
    case 'prendre': // briefing : seul, avec le binôme, ou on laisse l'affaire
      if (v === 'binome') { a.visites = 3; a.avec = 1; binome(s, 3); }
      if (v === 'laisser') {
        confianceChef(s, -6);
        s.carriere.manq = (s.carriere.manq || 0) + 1;
        s.carriere.enq.faites.pop();
        delete s.carriere.affaire;
        return;
      }
      addLog(s, `Nouvelle affaire : ${A.titre}.`);
      return suite('enq_terrain');
    case 'voir':
      if (!a.vus.includes(v)) a.vus.push(v);
      a.visites--;
      return suite(a.visites > 0 && a.vus.length < 4 ? 'enq_terrain' : 'enq_analyse');
    case 'bureau':
      a.visites = 0;
      return suite('enq_analyse');
    case 'lire': { // v : indice de la lecture retenue, -1 si rien ne colle
      const l = lectures(s)[v];
      a.lu = l ? (l[2] ? 1 : -1) : 0;
      return suite('enq_piste');
    }
    case 'piste':
      a.piste = v;
      return suite(a.coord ? 'enq_decision' : 'enq_coord');
    case 'coord':
      a.coord = v;
      if (v === 'labo' && a.piste === V.vrai) a.preuve = 1;
      if (v === 'mentor') { const m = equipier(s, 'mentor'); if (m) m.rel = clamp(m.rel + 4); }
      if (v === 'binome') binome(s, 3);
      return suite('enq_decision');
    case 'temps': // le chef accorde un délai : une démarche de plus, puis on reprend l'analyse
      a.retour = 1;
      a.visites = 1;
      confianceChef(s, -3);
      return suite('enq_terrain');
    case 'decider':
      return decider(s, d, v);
    default:
  }
});

/** Résultat d'une décision : il dépend de la piste, de ce que tu as compris et des preuves, pas d'une seule bonne réponse. */
function decider(s, { a, A, V }, choix) {
  const juste = a.piste === V.vrai;
  const solide = a.lu === 1 || a.preuve > 0;
  let res;
  if (choix === 'classer') res = 'classee';
  else if (choix === 'aveux') res = juste ? (chance(0.5) ? 'resolue' : 'nullite') : 'erreur';
  else res = !juste ? 'erreur' : solide ? 'resolue' : 'libre';
  a.res = res;
  a.force = choix === 'aveux' ? 1 : 0;
  const k = s.carriere;
  k.enq[res]++;
  // Manquements (le chef recadre à partir de trois) et affaires sensibles bien menées (brigade des mineurs)
  if (['erreur', 'nullite', 'classee'].includes(res)) k.manq = (k.manq || 0) + 1;
  if (res === 'resolue' && !a.force && AFFAIRES_SENSIBLES.includes(a.id)) k.enq.sensible = (k.enq.sensible || 0) + 1;
  const sus = piste(s, a.piste);
  const effets = {
    resolue: { perf: a.force ? 4 : 10 + (a.coord === 'seul' ? 3 : 0), renom: a.force ? 1 : 3, bonheur: 6, karma: a.force ? -4 : 1 },
    libre: { perf: -2, bonheur: -3 },
    erreur: { perf: -10, bonheur: -8, karma: -3 },
    nullite: { perf: -8, bonheur: -6, karma: -4 },
    classee: { perf: -4, bonheur: -3 },
  }[res];
  apply(s, effets);
  const conf = { resolue: a.force ? 2 : 10, libre: -3, erreur: -15, nullite: -12, classee: -4 }[res];
  const souv = { resolue: `Tu as résolu l’affaire « ${A.titre} »${a.force ? ', en forçant des aveux' : ''}.`, erreur: `Ton erreur sur l’affaire « ${A.titre} ».`, nullite: `Tes aveux arrachés dans l’affaire « ${A.titre} ».` }[res];
  confianceChef(s, conf, souv);
  if (a.avec) binome(s, res === 'resolue' ? 4 : -2, res === 'resolue' ? `Vous avez résolu ensemble l’affaire « ${A.titre} ».` : null);
  // Accuser à tort ton rival : il ne l'oublie pas
  if (res === 'erreur' && a.piste === 'rival') { const r = equipier(s, 'rival'); if (r) { r.rel = clamp(r.rel - 25); souvenir(s, r, 'Tu l’as accusé à tort dans l’affaire des scellés.', -3); } }
  addLog(s, `Affaire « ${A.titre} » : ${RESULTATS[res].toLowerCase()}${res === 'erreur' ? ` (${sus.toLowerCase()} était innocent)` : ''}.`);
  s.queue.unshift(`enq_fin_${res}`);
}

// Fin de l'affaire : le choix du joueur après le résultat ferme le dossier et prépare l'écho de l'an prochain
registerFx('enqClore', (s) => {
  const a = aff(s);
  if (!a) return;
  s.carriere.echo = { id: a.id, v: a.v, res: a.res, sus: a.piste, an: s.age };
  delete s.carriere.affaire;
});
registerFx('enqEcho', (s) => { if (s.carriere) delete s.carriere.echo; });
