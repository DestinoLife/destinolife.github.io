// Défi de la semaine : les mêmes conditions de départ pour tout le monde, un objectif et un âge limite.
// Un défi par semaine (du lundi au dimanche), dans cet ordre, puis le cycle recommence.
// cfg : réglages imposés au départ (le reste de l'identité est tiré au hasard).
// ok(s) : objectif atteint ; perdu(s) : défi raté avant l'âge limite (une condamnation, par exemple).
import { patrimoineNet } from '../engine/bank.js';

const mandat = (s, type) => s.pouvoir?.type === type || (s.mem?.mandats || []).some((m) => m.type === type);
const enfants = (s) => s.relations.filter((r) => r.lien === 'enfant').length;
const condamne = (s) => s.justice.casier.length > 0;

export const DEFIS = [
  { id: 'mairie', titre: 'De la cité à la mairie', txt: 'Tu pars de la précarité. Deviens maire avant 40 ans.', cfg: { milieu: 'precaire' }, limite: 40, ok: (s) => mandat(s, 'ville') },
  { id: 'million', titre: 'Le premier million', txt: 'Famille modeste, aucun héritage. Atteins 1 000 000 € de patrimoine avant 40 ans.', cfg: { milieu: 'modeste' }, limite: 40, ok: (s) => patrimoineNet(s) >= 1e6, prog: (s) => `Patrimoine : ${Math.round(patrimoineNet(s) / 1000).toLocaleString('fr-FR')} k€ sur 1 000 k€` },
  { id: 'propre', titre: 'Riche, casier vierge', txt: '500 000 € de patrimoine avant 45 ans, sans aucune condamnation.', cfg: {}, limite: 45, ok: (s) => patrimoineNet(s) >= 5e5, perdu: condamne, prog: (s) => `Patrimoine : ${Math.round(patrimoineNet(s) / 1000).toLocaleString('fr-FR')} k€ sur 500 k€` },
  { id: 'famille', titre: 'Grande famille', txt: 'Un mariage et trois enfants avant 45 ans.', cfg: {}, limite: 45, ok: (s) => enfants(s) >= 3 && s.relations.some((r) => r.vivant && r.lien === 'conjoint'), prog: (s) => `Enfants : ${Math.min(3, enfants(s))} sur 3` },
  { id: 'star', titre: 'Célèbre avant 30 ans', txt: 'Fais monter ta notoriété à 75 avant tes 30 ans.', cfg: { talent: 'musique' }, limite: 30, ok: (s) => (s.stats.notoriete || 0) >= 75, prog: (s) => `Notoriété : ${Math.round(s.stats.notoriete || 0)} sur 75` },
  { id: 'zero', titre: 'Partir de zéro', txt: 'Tu arrives sans papiers. Obtiens des papiers et mets 50 000 € de côté avant 35 ans.', cfg: { origine: 'afrique_ouest', statut: 'sans_papiers', milieu: 'precaire' }, limite: 35, ok: (s) => ['titre', 'naturalise'].includes(s.id.statut) && patrimoineNet(s) >= 5e4, prog: (s) => `${['titre', 'naturalise'].includes(s.id.statut) ? 'Papiers en règle' : 'Toujours sans papiers'} · patrimoine : ${Math.round(patrimoineNet(s) / 1000).toLocaleString('fr-FR')} k€ sur 50 k€` },
  { id: 'roi', titre: 'Le roi du quartier', txt: 'Réputation de rue à 80 avant 35 ans, sans jamais aller en prison.', cfg: { milieu: 'modeste' }, limite: 35, ok: (s) => (s.stats.reputation || 0) >= 80, perdu: (s) => (s.justice.peineTotale || 0) > 0 || s.justice.prison > 0, prog: (s) => `Réputation de rue : ${Math.round(s.stats.reputation || 0)} sur 80` },
  { id: 'legende', titre: 'Une légende', txt: 'Entre dans la légende de ton métier avant 45 ans.', cfg: {}, limite: 45, ok: (s) => (s.mem?.legendes || []).length > 0 },
  { id: 'elysee', titre: 'L’Élysée', txt: 'Prends la tête du pays avant 60 ans.', cfg: { milieu: 'moyenne' }, limite: 60, ok: (s) => mandat(s, 'pays') },
  { id: 'centenaire', titre: '95 bougies', txt: 'Vis jusqu’à 95 ans. Ton corps se souvient de tout.', cfg: {}, limite: 95, ok: (s) => s.age >= 95 },
];
export const DEFI = Object.fromEntries(DEFIS.map((d) => [d.id, d]));

const JOUR = 864e5;
/** Numéro de la semaine (lundi → dimanche) pour un instant donné, et le défi correspondant. */
export const semaine = (t) => Math.floor((t / JOUR + 3) / 7);
export const defiDeLaSemaine = (t) => DEFIS[((semaine(t) % DEFIS.length) + DEFIS.length) % DEFIS.length];
/** Jours restants avant le prochain défi (1 le dimanche). */
export const joursRestants = (t) => 7 - (Math.floor(t / JOUR + 3) % 7);
