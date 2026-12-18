// V1.9 · Des activités qui racontent : de temps en temps, une activité ouvre une petite histoire,
// parfois suivie d'une suite des années plus tard (graines). Ces scènes ne sont jamais tirées au hasard (w: 0) :
// seule l'activité correspondante les déclenche (histoireActivite, appelée par doActivity).
import { rnd, pick, chance, clamp } from '../engine/rng.js';
import { exposerFil, filDe } from '../engine/stories.js';
import { registerFx, newPerson } from '../engine/core.js';
import { CAREERS } from './careers.js';

const PF = ['Inès', 'Maëlle', 'Nora', 'Salomé', 'Awa', 'Romane', 'Zoé', 'Lou', 'Sofia', 'Anaïs'];
const PH = ['Yanis', 'Baptiste', 'Ilyes', 'Mathis', 'Ousmane', 'Jules', 'Axel', 'Noé', 'Karim', 'Hugo'];
const VILLES = ['Lisbonne', 'Naples', 'Essaouira', 'Kyoto', 'Valparaíso', 'Tbilissi', 'Oaxaca', 'Hoi An', 'Séville', 'Zanzibar'];
const personnage = (s, g = pick(['h', 'f'])) => {
  s.tmp.nomFil = pick(g === 'f' ? PF : PH);
  s.tmp.g = g;
  s.tmp.pil = g === 'f' ? 'elle' : 'il';
  s.tmp.Pil = g === 'f' ? 'Elle' : 'Il';
  s.tmp.pe = g === 'f' ? 'e' : '';
  s.tmp.plui = g === 'f' ? 'elle' : 'lui';
};
const data = (s, extra = {}) => ({ nomFil: s.tmp.nomFil, g: s.tmp.g, ...extra });
const suite = (id) => ({ w: 0, cond: (s) => filDe(s, id), pre: exposerFil });
const ami = (s) => s.relations.filter((r) => r.vivant && r.lien === 'ami').sort((a, b) => b.rel - a.rel)[0];
const libre = (s) => !(s.justice?.prison > 0) && !s.cavale;
const p = (k, d = 100) => (s) => clamp(s.stats[k] / d, 0.1, 0.9);

// Le personnage de l'histoire devient un ami
registerFx('nouvelAmi', (s) => {
  if (!s.tmp.nomFil || s.relations.filter((r) => r.vivant && r.lien === 'ami').length >= 10) return;
  const a = newPerson(s, 'ami', { genre: s.tmp.g, age: clamp(s.age + rnd(-5, 5), 8, 99), rel: rnd(60, 72) });
  a.prenom = s.tmp.nomFil;
  s.relations.push(a);
});

export const EVENTS13 = [
  // ---------- Sport ----------
  { id: 'act_salle_partenaire', cat: 'Loisirs', w: 0, age: [14, 70], cond: libre, pre: (s) => personnage(s),
    txt: 'À la salle, {nomFil} s’entraîne aux mêmes heures que toi depuis des semaines. {Pil} te propose de faire équipe.', ch: [
      { t: 'Faire équipe', fx: (s) => ({ forme: 3, bonheur: 2, nouvelAmi: 1, graine: { id: 'act_salle_defi', min: 1, max: 3, data: data(s) } }), r: 'Vous vous motivez l’un l’autre. Les séances passent deux fois plus vite.' },
      { t: 'Garder ton rythme', fx: { forme: 1 }, r: 'Écouteurs vissés, tu restes dans ta bulle.' },
    ] },
  { id: 'act_salle_defi', cat: 'Loisirs', ...suite('act_salle_defi'),
    txt: '{nomFil} t’a inscrit{|e} en douce à un semi-marathon. Le départ est dans un mois.', ch: [
      { t: 'Relever le défi', out: [
        { p: p('forme', 110), fx: { bonheur: 8, forme: 3, charisme: 2, finFil: 1 }, r: 'Vingt et un kilomètres. Tu franchis la ligne main dans la main avec {nomFil}.' },
        { p: 1, fx: { sante: -4, bonheur: -2, finFil: 1 }, r: 'Crampe au quinzième kilomètre. {nomFil} t’attend à l’arrivée avec une couverture de survie.' },
      ] },
      { t: 'Refuser net', fx: { rel: { lien: 'ami', d: -3 }, finFil: 1 }, r: '{nomFil} court sans toi, et te le rappellera longtemps.' },
    ] },
  { id: 'act_course_quartier', cat: 'Loisirs', w: 0, age: [10, 75], cond: libre,
    txt: 'La course du quartier a lieu ce dimanche. Dossards, ravitaillement, toute la rue est dehors.', ch: [
      { t: 'Courir pour gagner', out: [
        { p: p('forme', 140), fx: { bonheur: 6, charisme: 2 }, r: 'Tu franchis la ligne en tête. Ta photo sera dans le journal du quartier.' },
        { p: 1, fx: { bonheur: 1, forme: 1 }, r: 'Milieu de peloton, mais quelle ambiance.' },
      ] },
      { t: 'Courir pour le plaisir', fx: { bonheur: 3, forme: 1 }, r: 'Tu discutes tout le long avec un voisin que tu ne connaissais pas.' },
    ] },

  // ---------- Études, lecture, écriture ----------
  { id: 'act_quiz', cat: 'Loisirs', w: 0, age: [10, 35], cond: libre,
    txt: (s) => `${s.age < 18 ? 'Ton établissement' : 'La médiathèque'} organise un grand concours de culture générale.`, ch: [
      { t: 'Participer', out: [
        { p: p('intel', 130), fx: (s) => ({ intel: 2, bonheur: 5, money: s.age >= 18 ? 500 : 0 }), r: 'Premier prix ! La dernière question, tu l’avais lue la veille.' },
        { p: 1, fx: { bonheur: -1, intel: 1 }, r: 'Éliminé{e} en demi-finale sur une question de géographie.' },
      ] },
      { t: 'Regarder depuis le public', fx: { bonheur: 1 }, r: 'Tu connaissais la moitié des réponses. L’année prochaine, peut-être.' },
    ] },
  { id: 'act_ecrire', cat: 'Loisirs', w: 0, age: [16, 80], cond: libre,
    txt: 'À force de lire, une idée d’histoire ne te quitte plus. Elle te réveille la nuit.', ch: [
      { t: 'Écrire le soir', fx: { intel: 2, art: 2, graine: { id: 'act_livre', min: 2, max: 6, data: {} } }, r: 'Une page par soir. Puis deux. Le roman prend forme.' },
      { t: 'Laisser l’idée filer', r: 'Elle finit par s’effacer, comme toutes les autres.' },
    ] },
  { id: 'act_livre', cat: 'Loisirs', ...suite('act_livre'),
    txt: 'Ton manuscrit est fini. Après des mois de refus, un petit éditeur répond enfin : il veut te publier.', ch: [
      { t: 'Signer', out: [
        { p: 0.25, fx: (s) => ({ money: rnd(8000, 40000), bonheur: 10, charisme: 3, finFil: 1 }), r: 'Le livre trouve son public : réimpressions, salons, lettres de lecteurs.' },
        { p: 1, fx: { money: 1500, bonheur: 5, finFil: 1 }, r: 'Trois cents exemplaires vendus. Mais ton nom est sur une couverture.' },
      ] },
      { t: 'Garder le manuscrit pour toi', fx: { bonheur: 2, finFil: 1 }, r: 'Certaines histoires ne s’écrivent que pour soi.' },
    ] },

  // ---------- Musique, dessin ----------
  { id: 'act_scene_ouverte', cat: 'Loisirs', w: 0, age: [14, 70], cond: libre,
    txt: 'Le bar du coin organise une scène ouverte. Tu as cinq minutes, une guitare et quarante inconnus.', ch: [
      { t: 'Monter sur scène', out: [
        { p: (s) => clamp((s.stats.art + s.stats.charisme) / 200, 0.15, 0.85), fx: { charisme: 3, art: 2, bonheur: 6 }, r: 'Au dernier refrain, la salle chante avec toi.' },
        { p: 1, fx: { bonheur: -3, art: 1 }, r: 'Trou de mémoire au deuxième couplet. Quelques applaudissements polis.' },
      ] },
      { t: 'Rester dans le public', fx: { bonheur: 1 }, r: 'Tu te promets d’oser la prochaine fois.' },
    ] },
  { id: 'act_expo', cat: 'Loisirs', w: 0, age: [10, 90], cond: libre,
    txt: 'Le café du quartier propose d’exposer tes dessins pendant un mois.', ch: [
      { t: 'Accepter', out: [
        { p: p('art', 120), fx: (s) => ({ money: s.age >= 16 ? rnd(200, 1500) : 0, bonheur: 6, art: 2 }), r: 'Un dessin trouve preneur dès la première semaine. Le patron en redemande.' },
        { p: 1, fx: { bonheur: 2 }, r: 'Des compliments, aucune vente. Ça fait plaisir quand même.' },
      ] },
      { t: 'Trop intimidant', fx: { bonheur: -1 }, r: 'Tes carnets restent dans le tiroir.' },
    ] },

  // ---------- Sorties, amis ----------
  { id: 'act_ami_ivre', cat: 'Amitié', w: 0, age: [16, 60], cond: (s) => libre(s) && !!ami(s),
    pre: (s) => { const a = ami(s); personnage(s, a.genre); s.tmp.nomFil = a.prenom; },
    txt: 'Fin de soirée : {nomFil} ne tient plus debout et cherche ses clés de voiture.', ch: [
      { t: 'Confisquer les clés et appeler un taxi', fx: { money: -40, rel: { lien: 'ami', d: 5 }, karma: 1 }, r: '{nomFil} râle, puis s’endort dans le taxi. Le lendemain : « Merci. Vraiment. »' },
      { t: 'Laisser faire', out: [
        { p: 0.25, fx: { bonheur: -8, karma: -2 }, r: 'Un poteau, à deux rues de là. {nomFil} s’en sort avec des points de suture. Tu y penses longtemps.' },
        { p: 1, fx: { bonheur: -1 }, r: '{nomFil} rentre sans encombre. Cette fois.' },
      ] },
    ] },
  { id: 'act_roadtrip', cat: 'Amitié', w: 0, age: [18, 45], cond: (s) => libre(s) && !!ami(s),
    txt: 'Tes amis montent un road-trip d’une semaine. Il reste une place dans la voiture.', ch: [
      { t: 'Embarquer', c: (s) => s.money >= 400, h: '400 €', fx: { money: -400, bonheur: 8, rel: { lien: 'ami', d: 4 } }, r: 'Pannes, fous rires, nuits à la belle étoile. Le genre de semaine qu’on raconte toute sa vie.' },
      { t: 'Pas cette fois', fx: { bonheur: -1 }, r: 'Les photos arrivent toute la semaine sur ton téléphone.' },
    ] },

  // ---------- Voyage ----------
  { id: 'act_voyage_coeur', cat: 'Voyage', w: 0, age: [18, 75], cond: libre, pre: (s) => { s.tmp.ville = pick(VILLES); },
    txt: 'Coup de cœur pour {ville}. Les ruelles, la lumière, les gens : tu te verrais bien y vivre.', ch: [
      { t: 'Prolonger le séjour', c: (s) => s.money >= 800, h: '800 €', fx: (s) => ({ money: -800, bonheur: 6, graine: { id: 'act_voyage_retour', min: 5, max: 15, data: { ville: s.tmp.ville } } }), r: 'Une semaine de plus. Tu as tes habitudes au petit café du coin.' },
      { t: 'Rentrer comme prévu', fx: { bonheur: 1 }, r: 'Tu rentres avec {ville} dans un coin de la tête.' },
    ] },
  { id: 'act_voyage_retour', cat: 'Voyage', ...suite('act_voyage_retour'),
    txt: 'Des années plus tard, tu retournes à {ville}. Le petit café est toujours là, et le patron te reconnaît.', ch: [
      { t: 'Rester une semaine', c: (s) => s.money >= 600, h: '600 €', fx: { money: -600, bonheur: 7, finFil: 1 }, r: 'Rien n’a changé, à part toi. C’est exactement ce qu’il te fallait.' },
      { t: 'Juste un café', fx: { bonheur: 3, finFil: 1 }, r: 'Un café, une accolade, et tu reprends la route.' },
    ] },

  // ---------- Bénévolat ----------
  { id: 'act_benevolat_aide', cat: 'Engagement', w: 0, age: [14, 90], cond: libre, pre: (s) => personnage(s),
    txt: 'À l’association, tu aides {nomFil} à remplir ses papiers et à chercher du travail. {Pil} n’a plus personne.', ch: [
      { t: 'Continuer à l’accompagner', fx: (s) => ({ karma: 3, bonheur: 3, graine: { id: 'act_benevolat_merci', min: 4, max: 10, data: data(s) } }), r: 'Chaque mardi, un café et une démarche de plus.' },
      { t: 'Faire ta part, sans plus', fx: { karma: 1 }, r: 'Tu ne peux pas sauver tout le monde.' },
    ] },
  { id: 'act_benevolat_merci', cat: 'Engagement', ...suite('act_benevolat_merci'),
    txt: 'Une lettre arrive : {nomFil}, que tu as aidé{pe} à l’association, a un travail stable et un appartement. {Pil} tient à te remercier.', ch: [
      { t: 'Prendre de ses nouvelles', fx: { bonheur: 6, karma: 1, nouvelAmi: 1, finFil: 1 }, r: 'Vous vous retrouvez autour d’un repas. Cette fois, c’est {nomFil} qui invite.' },
      { t: 'Garder la lettre', fx: { bonheur: 4, finFil: 1 }, r: 'Tu la ranges avec les choses précieuses.' },
    ] },

  // ---------- Jeunesse ----------
  { id: 'act_skate_figure', cat: 'Loisirs', w: 0, age: [8, 30], cond: libre,
    txt: 'Toute la bande regarde : tu tentes la figure que personne n’a jamais réussie au skatepark.', ch: [
      { t: 'Tenter', out: [
        { p: p('forme', 120), fx: { charisme: 3, bonheur: 5 }, r: 'Atterrissage parfait. Le skatepark explose.' },
        { p: 1, fx: { sante: -5, bonheur: -2 }, r: 'Chute sévère. Ton poignet a doublé de volume.' },
      ] },
      { t: 'Attendre d’être prêt{|e}', fx: { forme: 1 }, r: 'Encore quelques semaines d’entraînement.' },
    ] },
  { id: 'act_tournoi_jeu', cat: 'Loisirs', w: 0, age: [8, 50], cond: libre,
    txt: 'Un tournoi en ligne ouvre ses inscriptions. Une récompense pour le vainqueur.', ch: [
      { t: 'S’inscrire', out: [
        { p: 0.3, fx: (s) => ({ bonheur: 6, money: s.age >= 16 ? rnd(100, 800) : 0 }), r: 'Finale remportée au dernier round. Les messages pleuvent.' },
        { p: 1, fx: { bonheur: -1 }, r: 'Éliminé{e} au deuxième tour par un joueur de douze ans.' },
      ] },
      { t: 'Jouer pour le plaisir', fx: { bonheur: 2 }, r: 'Pas de pression, juste le plaisir du jeu.' },
    ] },

  // ---------- Plage, méditation, travail ----------
  { id: 'act_plage_sauvetage', cat: 'Loisirs', w: 0, age: [12, 75], cond: libre,
    txt: 'Un enfant est emporté par le courant, à vingt mètres du bord. Personne ne bouge.', ch: [
      { t: 'Plonger', out: [
        { p: p('forme', 110), fx: { karma: 5, bonheur: 8, charisme: 2 }, r: 'Tu le ramènes sur le sable. Ses parents ne savent plus comment te remercier.' },
        { p: 1, fx: { sante: -8, karma: 4, bonheur: 2 }, r: 'Les sauveteurs vous sortent tous les deux de l’eau. Tu as bu la tasse, mais l’enfant est sauf.' },
      ] },
      { t: 'Alerter les secours', fx: { karma: 1 }, r: 'Les sauveteurs arrivent vite. Plus de peur que de mal.' },
    ] },
  { id: 'act_meditation_retraite', cat: 'Loisirs', w: 0, age: [18, 90], cond: libre,
    txt: 'Ton professeur de méditation organise une retraite de silence d’une semaine à la campagne.', ch: [
      { t: 'Y aller', c: (s) => s.money >= 300, h: '300 €', fx: { money: -300, bonheur: 6, sante: 2 }, r: 'Sept jours sans parler. Tu reviens plus {léger|légère} que jamais.' },
      { t: 'Pas le temps', r: 'Une autre fois.' },
    ] },
  { id: 'act_heures_sup', cat: 'Travail', w: 0, age: [16, 70], cond: (s) => libre(s) && !!s.carriere && ['classique', 'police', 'militaire'].includes(CAREERS[s.carriere.id]?.cat) && s.carriere.voie !== 'freelance',
    txt: 'Ton chef a remarqué que tu restes tard tous les soirs.', ch: [
      { t: 'Demander une prime', out: [
        { p: 0.5, fx: (s) => ({ money: rnd(500, 3000), bonheur: 3 }), r: 'Prime accordée. Les efforts se voient, parfois.' },
        { p: 1, fx: { bonheur: -2 }, r: 'Il te remercie… d’un sourire.' },
      ] },
      { t: 'Ne rien demander', fx: { bonheur: -1 }, r: 'Tu continues. Quelqu’un finira bien par le voir.' },
    ] },
];

// Activité → histoires possibles
const HIST_ACT = {
  sport: ['act_salle_partenaire', 'act_course_quartier'], courir: ['act_course_quartier', 'act_salle_partenaire'],
  etudier: ['act_quiz', 'act_ecrire'], lire: ['act_ecrire', 'act_quiz'],
  musique: ['act_scene_ouverte'], groupe: ['act_scene_ouverte'], dessin: ['act_expo'],
  soiree: ['act_ami_ivre'], boire: ['act_ami_ivre'], amis: ['act_roadtrip', 'act_ami_ivre'],
  voyage: ['act_voyage_coeur'], benevolat: ['act_benevolat_aide'], skate: ['act_skate_figure'], console: ['act_tournoi_jeu'],
  plage: ['act_plage_sauvetage'], meditation: ['act_meditation_retraite'], bosser: ['act_heures_sup'],
};
const EV13 = Object.fromEntries(EVENTS13.map((e) => [e.id, e]));

/** Après une activité : parfois (deux fois par an au plus), une petite histoire qui en découle. */
export function histoireActivite(s, id) {
  const L = HIST_ACT[id];
  if (!L || (s.annee.histAct || 0) >= 2 || !chance(0.3)) return null;
  const ok = L.filter((k) => {
    const e = EV13[k];
    if ((s.nbSeen?.[k] || 0) >= 3 || s.age - (s.lastSeen?.[k] ?? -99) < 2) return false;
    if (s.age < e.age[0] || s.age > e.age[1]) return false;
    try { return !e.cond || !!e.cond(s); } catch { return false; }
  });
  if (!ok.length) return null;
  s.annee.histAct = (s.annee.histAct || 0) + 1;
  return pick(ok);
}
