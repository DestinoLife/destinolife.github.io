// Progression dans la police (docs/ROADMAP_REJOUABILITE_ET_DESTINS.md § 20.6 « Être reconnu » et « Progression »).
// Les conditions sont des données : le moteur (src/engine/hierarchie.js) les vérifie, « Ton métier » les affiche.
// Chaque condition : [libellé, (s, k, e) => [valeur, besoin]] (nombre) ou (s, k, e) => vrai/faux.
// k = s.carriere, e = bilan des enquêtes, c = confiance du chef (0-100).

/** Pour passer au grade suivant (niveau actuel → +1). Affaires résolues plafonnées : cinq affaires communes et une par spécialité. Jamais automatique : c'est le chef qui propose, à l'entretien. */
export const GRADES = [
  // Gardien de la paix → Brigadier
  { ans: 3, resolues: 1, confiance: 55 },
  // Brigadier → Major
  { ans: 6, resolues: 2, confiance: 60 },
  // Major → Lieutenant : une formation est obligatoire
  { ans: 9, resolues: 3, confiance: 62, formation: 1 },
  // Lieutenant → Commandant
  { ans: 13, resolues: 4, confiance: 65, formation: 1, specialite: 1 },
  // Commandant → Commissaire
  { ans: 17, resolues: 4, confiance: 68, formation: 1, specialite: 1 },
  { ans: 22, resolues: 5, confiance: 70, formation: 1, specialite: 1 },
  { ans: 26, resolues: 5, confiance: 72, formation: 1, specialite: 1 },
];

/** Spécialités : chacune a ses conditions, son interlocuteur, ses affaires (src/data/affaires.js, champ spe) et son dilemme. */
export const SPECIALITES = {
  proximite: {
    nom: 'Police de proximité', court: 'proximité',
    desc: 'Le quartier, ses commerçants, ses gamins. Moins d’enquêtes, plus de visages.',
    cond: [['2 ans de service', (s, k) => [k.annees, 2]], ['Bonne réputation (karma 55)', (s) => [s.stats.karma, 55]]],
    contact: ['mediateur', [5, 25], 55], chanceAffaire: 0.45,
  },
  pj: {
    nom: 'Police judiciaire', court: 'PJ',
    desc: 'Les affaires longues et graves, sous l’autorité d’un juge. La voie des enquêteurs.',
    cond: [['2 affaires résolues', (s, k, e) => [e.resolue, 2]], ['Confiance du chef (60)', (s, k, e, c) => [c, 60]], ['Intelligence (55)', (s) => [s.stats.intel, 55]]],
    contact: ['magistrat', [5, 20], 45], chanceAffaire: 0.65, mult: 0.06,
  },
  financiere: {
    nom: 'Brigade financière', court: 'brigade financière',
    desc: 'Comptes, factures, sociétés écrans. Les coupables portent des costumes.',
    cond: [['Formation suivie', (s, k) => !!k.form], ['1 affaire résolue', (s, k, e) => [e.resolue, 1]], ['Intelligence (65)', (s) => [s.stats.intel, 65]]],
    contact: ['analyste', [-5, 10], 50], chanceAffaire: 0.5, mult: 0.06,
  },
  mineurs: {
    nom: 'Brigade des mineurs', court: 'brigade des mineurs',
    desc: 'Les enfants en danger, les familles qui craquent. Le service où l’on ne s’habitue jamais.',
    cond: [['Une affaire sensible bien menée (Inès ou les cris du samedi)', (s, k, e) => e.sensible > 0], ['Confiance du chef (55)', (s, k, e, c) => [c, 55]]],
    contact: ['educ', [0, 20], 55], chanceAffaire: 0.5,
  },
};
/** Affaires « sensibles » : les bien mener ouvre la brigade des mineurs. */
export const AFFAIRES_SENSIBLES = ['ines', 'samedi'];
