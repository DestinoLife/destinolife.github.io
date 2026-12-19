// La vie du service, étape 5 du plan police (docs/ROADMAP_REJOUABILITE_ET_DESTINS.md § 20.8).
// Un petit noyau de collègues récurrents, chacun avec son propre parcours (promotion, mutation, disgrâce, blessure,
// retraite, amitié) ; une culture du service (un rituel, une mémoire) ; des scènes de vie professionnelle.
// Une scène de service par an au plus, mise en file par serviceTick. Scènes : src/data/scenarios/service.js (svc_*).
import { addLog, newPerson, registerFx } from './core.js';
import { souvenir } from './npc.js';
import { chance, clamp, pick, rnd } from './rng.js';
import { enService, equipier } from './police.js';
import { nouveauChef } from './hierarchie.js';

// Chaque commissariat a ses habitudes : tirées une fois, rappelées ensuite
export const RITUELS = {
  croissants: { nom: 'les croissants du vendredi', fete: 'Quelqu’un a apporté les croissants du vendredi, même si on est mardi.' },
  surnoms: { nom: 'le tableau des surnoms', fete: 'Sur le tableau des surnoms, quelqu’un a ajouté une étoile à côté du tien.' },
  babyfoot: { nom: 'le baby-foot de la salle de repos', fete: 'Le baby-foot de la salle de repos tourne jusqu’à minuit.' },
  cafe: { nom: 'la cafetière que personne ne lave', fete: 'Pour l’occasion, quelqu’un a lavé la cafetière. Un événement en soi.' },
};
export const svc = (s) => (s.carriere ? (s.carriere.svc ??= { vus: [], journal: [] }) : { vus: [], journal: [] });
const pers = (s, id) => s.relations.find((r) => r.id === id);
/** Le collègue dont parle la scène en cours (il peut déjà être parti). */
export const concerne = (s) => pers(s, svc(s).evt?.id);
const police = (s) => s.relations.filter((r) => r.vivant && r.lien === 'collegue' && r.de === 'police');
const ans = (s, r) => s.age - (r.depuis ?? s.age);
const famille = (s) => s.relations.find((r) => r.vivant && (['conjoint', 'partenaire'].includes(r.lien) || (r.lien === 'enfant' && r.age < 16)));

function recruter(s, role, [a, b], rel) {
  const r = newPerson(s, 'collegue', { age: Math.max(20, s.age + rnd(a, b)), rel: rnd(rel - 6, rel + 6) });
  Object.assign(r, { role, de: 'police' });
  s.relations.push(r);
  return r;
}
/** Le noyau complet (§ 20.8) : on complète ce qui manque, y compris pour les anciennes sauvegardes. */
function completer(s) {
  const V = svc(s);
  V.rituel ??= pick(Object.keys(RITUELS));
  if (!equipier(s, 'admin')) recruter(s, 'admin', [5, 20], 55);
  if (!equipier(s, 'voisin')) recruter(s, 'voisin', [3, 12], 45);
  if (!equipier(s, 'binome')) recruter(s, 'binome', [-4, 4], 55);
}
const ac = (r, m, f) => (r.genre === 'f' ? f : m);
const noter = (s, t) => { const V = svc(s); V.journal.push({ an: s.age, t }); if (V.journal.length > 6) V.journal.shift(); };

// Les parcours des collègues : ce qui peut leur arriver cette année, par ordre de priorité
const TRAJETS = [
  { id: 'svc_retraite', qui: 'mentor', si: (s, r) => r.age >= 60 },
  { id: 'svc_nouveau_chef', qui: 'chefbrigade', si: (s, r) => ans(s, r) >= 6 && chance(0.35) },
  { id: 'svc_retour', qui: 'binome', si: (s, r) => r.blesse && s.age > r.blesse },
  { id: 'svc_blesse', qui: 'binome', si: (s, r) => !r.blesse && ans(s, r) >= 2 && chance(0.08) },
  { id: 'svc_depart', qui: 'binome', si: (s, r) => ans(s, r) >= 6 && chance(0.25) },
  { id: 'svc_rival_promu', qui: 'rival', si: (s, r) => ans(s, r) >= 4 && chance(0.2) },
  { id: 'svc_disgrace', qui: 'rival', si: (s, r) => ans(s, r) >= 3 && r.rel < 30 && chance(0.12) },
  { id: 'svc_ami', qui: 'binome', si: (s, r) => r.rel >= 82 && !r.proche },
  { id: 'svc_ami', qui: 'mentor', si: (s, r) => r.rel >= 82 && !r.proche },
  { id: 'svc_recrue_erreur', qui: 'recrue', si: (s, r) => ans(s, r) >= 1 && !svc(s).vus.includes('svc_recrue_erreur') },
];
// La vie de tous les jours : chaque scène revient rarement
const QUOTIDIEN = [
  { id: 'svc_pause', si: (s) => !!equipier(s, 'rival') },
  { id: 'svc_desaccord', si: (s) => !!equipier(s, 'rival') && !!equipier(s, 'binome') },
  { id: 'svc_celebration', si: (s) => s.carriere.echo?.res === 'resolue' && s.carriere.echo.an >= s.age - 1 },
  { id: 'svc_soutien', si: (s) => ['erreur', 'nullite'].includes(s.carriere.echo?.res) || (s.carriere.enq?.sensible > (svc(s).sensible || 0)) },
  { id: 'svc_briefing', si: (s) => (s.carriere.enq?.resolue || 0) > 0 },
  { id: 'svc_admin', si: (s) => !!equipier(s, 'admin') },
  { id: 'svc_autre_service', si: (s) => !!equipier(s, 'voisin') },
  { id: 'svc_astreinte', si: (s) => !!famille(s) },
];

export function serviceTick(s) {
  const k = s.carriere;
  if (!enService(s) || s.justice.prison > 0 || !k.poste) return;
  completer(s);
  const V = svc(s);
  if (k.annees < 1 || s.queue.some((id) => id.startsWith('svc_'))) return;
  // Une recrue à former, une fois qu'on a de la bouteille
  if (!V.recrue && (k.annees >= 4 || k.niveau >= 1)) { V.recrue = 1; V.evt = { id: recruter(s, 'recrue', [-14, -6], 55).id }; s.queue.push('svc_recrue'); return; }
  // Le parcours d'un collègue, sinon une scène du quotidien (pas tous les ans)
  for (const T of TRAJETS) {
    const r = equipier(s, T.qui);
    if (r && T.si(s, r)) { V.evt = { id: r.id, type: T.id }; s.queue.push(T.id); return; }
  }
  if (!chance(0.55)) return;
  const libres = QUOTIDIEN.filter((q) => q.si(s) && (V.vus.filter((x) => x === q.id).length < 2) && V.dernier !== q.id);
  if (!libres.length) return;
  const q = pick(libres);
  V.vus.push(q.id); V.dernier = q.id;
  if (q.id === 'svc_soutien') V.sensible = k.enq?.sensible || 0;
  s.queue.push(q.id);
}

/** Le collègue part : il devient un ancien collègue (ou un ami, s'il l'était devenu). */
function partir(s, r, pourquoi) {
  if (!r) return;
  if (r.proche || r.rel >= 80) Object.assign(r, { lien: 'ami', role: undefined, de: undefined });
  else Object.assign(r, { lien: 'excollegue' });
  noter(s, `${r.prenom} : ${pourquoi}`);
}
// Les suites d'un parcours, appliquées quel que soit le choix (l'état reste cohérent)
registerFx('trajet', (s) => {
  const V = svc(s), r = concerne(s), t = V.evt?.type;
  if (!r || V.evt.fait) return;
  V.evt.fait = 1;
  V.vus.push(t);
  if (t === 'svc_retraite') { partir(s, r, 'à la retraite'); addLog(s, `${r.prenom} prend sa retraite. Le service perd sa mémoire.`); }
  if (t === 'svc_nouveau_chef') {
    const ancien = r.conf ?? 50;
    partir(s, r, ac(r, 'promu commissaire ailleurs', 'promue commissaire ailleurs'));
    const n = recruter(s, 'chefbrigade', [6, 16], 50);
    nouveauChef(n);
    n.conf = clamp(50 + Math.round((ancien - 50) / 2)); // l'ancien chef a laissé un mot sur toi
    addLog(s, `Nouveau chef de brigade : ${n.prenom}.`);
  }
  if (t === 'svc_blesse') { r.blesse = s.age; noter(s, `${r.prenom} : ${ac(r, 'blessé', 'blessée')} en intervention`); }
  if (t === 'svc_retour') {
    delete r.blesse;
    if (r.rel < 60 || chance(0.3)) { partir(s, r, 'a quitté la police'); remplacer(s); V.evt.quitte = 1; }
    else noter(s, `${r.prenom} : de retour au service`);
  }
  if (t === 'svc_depart') { partir(s, r, ac(r, 'muté', 'mutée')); remplacer(s); }
  if (t === 'svc_rival_promu') {
    const v = equipier(s, 'voisin');
    if (v) partir(s, v, ac(v, 'parti à la retraite', 'partie à la retraite'));
    Object.assign(r, { role: 'voisin', promu: 1 });
    noter(s, `${r.prenom} : ${ac(r, 'promu', 'promue')} à la tête de la BAC`);
  }
  if (t === 'svc_disgrace') { partir(s, r, ac(r, 'muté d’office, en disgrâce', 'mutée d’office, en disgrâce')); }
  if (t === 'svc_ami') { r.proche = 1; noter(s, `${r.prenom} : ${ac(r, 'devenu un ami', 'devenue une amie')}`); }
});
/** Un nouveau binôme : la recrue formée, si elle existe, sinon quelqu'un d'autre. */
function remplacer(s) {
  const rc = equipier(s, 'recrue');
  if (rc) { rc.role = 'binome'; svc(s).promu = rc.id; return; }
  recruter(s, 'binome', [-4, 4], 50);
}
registerFx('service', (s, v) => { if (v === 'tuteur') svc(s).tuteur = 1; });

/** Pour « Ton métier » : l'équipe et ce qui s'y est passé. */
export const equipeService = (s) => police(s);
export const journalService = (s) => svc(s).journal || [];
