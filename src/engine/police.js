// Police à accès progressif (docs/ROADMAP_REJOUABILITE_ET_DESTINS.md § 20.5 à 20.8, docs/AUDIT_REJOUABILITE.md § 5).
// Étape 1 : on ne devient pas policier en postulant. Concours (scènes de scenarios/police.js), un an d'école payée,
// garde des jeunes enfants, affectation selon le classement, puis une équipe qui revient : chef de brigade, binôme,
// collègue expérimenté, rival. Toutes les données vivent dans s.carriere (ecole, poste, garde) : rien à migrer.
import { addLog, registerFx, setCareer, jobTitle, newPerson } from './core.js';
import { choisirEmployeur, nouvelleEquipe } from './skills.js';
import { clamp, pick, rnd } from './rng.js';

export const POSTES = {
  quartier: { nom: 'Commissariat de quartier', log: 'au commissariat de quartier, près de chez toi' },
  nuit: { nom: 'Brigade de nuit', log: 'à la brigade de nuit' },
  loin: { nom: 'Commissariat de Seine-Saint-Denis', log: 'en Seine-Saint-Denis, loin de tes proches' },
};
export const GARDES = { conjoint: 'ton couple', grandsparents: 'tes parents', nounou: 'une nounou' };
const ECOLES = ['Nîmes', 'Rouen', 'Montbéliard', 'Saint-Malo', 'Reims', 'Périgueux', 'Oissel', 'Sens'];

/** Enfants de moins de 6 ans : l'année d'école demande une solution de garde. */
export const petitsEnfants = (s) => s.relations.filter((r) => r.vivant && r.lien === 'enfant' && r.age < 6);
export const enService = (s) => s.carriere?.id === 'police' && !s.carriere.ecole;
/** Membre de l'équipe de police par rôle (chefbrigade, binome, mentor, rival, formateur, camarade). */
export const equipier = (s, role) => s.relations.find((r) => r.vivant && r.lien === 'collegue' && r.role === role);

function collegue(s, role, [a, b], rel, o = {}) {
  const r = newPerson(s, 'collegue', { age: Math.max(19, s.age + rnd(a, b)), rel: rnd(rel - 6, rel + 6) });
  Object.assign(r, { role, de: 'police', ...o });
  s.relations.push(r);
  return r;
}

// Admis{e} au concours : un an d'école, payée. Valeur : 1, ou la solution de garde trouvée pour les petits.
registerFx('ecolePolice', (s, garde) => {
  if (s.carriere) addLog(s, `Tu quittes ton poste de ${jobTitle(s)} pour l’école de police.`);
  const e = choisirEmployeur('police');
  e.nom = `École de police de ${pick(ECOLES)}`;
  s.tmp.empForce = e;
  setCareer(s, 'police', { ecole: 1, ...(GARDES[garde] && { garde }) });
  s.tmp.empForce = null;
  // Le chef et le pair créés par l'embauche sont ici un formateur et un camarade de promotion
  const col = s.relations.filter((r) => r.vivant && r.lien === 'collegue');
  const [form, cam] = col.slice(-2);
  if (form) Object.assign(form, { role: 'formateur', de: 'police' });
  if (cam) Object.assign(cam, { role: 'camarade', de: 'police', chef: false });
  if (GARDES[garde]) addLog(s, `Pendant l’école, les enfants sont gardés par ${GARDES[garde]}.`);
});

// Sortie d'école : affectation, nouvelle équipe (chef de brigade, binôme, collègue expérimenté, rival)
registerFx('affectation', (s, poste) => {
  const k = s.carriere;
  if (k?.id !== 'police' || !k.ecole || !POSTES[poste]) return;
  k.ecole = 0;
  k.poste = poste;
  delete k.garde;
  const e = choisirEmployeur('police');
  e.nom = POSTES[poste].nom;
  const [chef, pair] = nouvelleEquipe(s, e);
  Object.assign(chef, { role: 'chefbrigade', de: 'police' });
  Object.assign(pair, { role: 'binome', de: 'police', age: Math.max(21, s.age + rnd(-3, 4)) });
  collegue(s, 'mentor', [12, 24], 50);
  collegue(s, 'rival', [-2, 4], 38);
  addLog(s, `Affectation : ${POSTES[poste].log}. Gardien${s.id.genre === 'f' ? 'ne' : ''} de la paix stagiaire.`);
  // Partir loin éloigne : le couple et les enfants le sentent
  if (poste === 'loin') for (const r of s.relations) if (r.vivant && ['partenaire', 'conjoint'].includes(r.lien)) r.rel = clamp(r.rel - 6);
});

/** Chaque année (careerTick) : l'école dure un an ; ensuite la carrière suit son cours. Rend true pendant l'école. */
export function policeTick(s) {
  const k = s.carriere;
  if (k?.id !== 'police' || !k.ecole) return false;
  if (k.annees >= 1) s.queue.push('police_ecole', 'police_affectation');
  return true;
}
