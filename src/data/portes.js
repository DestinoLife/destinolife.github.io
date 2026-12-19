// V1.5 · Portes d'entrée : les grands destins et les métiers viennent au joueur pendant sa vie.
// Un joueur qui ne connaît pas les onglets doit quand même se voir proposer un chemin au bon âge.
// Les portes sont tirées par porteDeLAnnee (flow.js) : jamais deux la même année, au plus une tous les 3 ans.
// Une porte n'est proposée que si elle est réellement possible (âge, époque, diplôme, papiers, casier : canApply).
import { CAREERS, canApply, dipRank } from './careers.js';

const peut = (id) => (s) => canApply(s, id) === true;
const libre = (s) => !s.carriere || CAREERS[s.carriere.id].cat === 'classique';
const petitBoulot = (s) => !s.carriere || ['plonge', 'caissier', 'livreur', 'chantier', 'securite'].includes(s.carriere.id);
const uneOffre = (...ids) => (s) => ids.some((id) => canApply(s, id) === true);
// La Légion : possible si seule la forme manque (on peut s'entraîner pour les tests)
const legionPossible = (s) => { const r = canApply(s, 'legion'); return r === true || String(r).startsWith('Forme'); };
const offre = (id, t, r) => ({ t, h: CAREERS[id].nom, c: peut(id), fx: { job: id, bonheur: 4 }, r });

export const EVENTS_PORTES = [
  // Enfance : le premier pas vers le sport (ouvre ensuite les détections foot, basket, boxe)
  { id: 'porte_club', cat: 'Sport', age: [8, 13], once: 1, w: 0, cond: (s) => s.stats.forme >= 35 && !s.flags.club_foot && !s.flags.club_basket && !s.flags.club_boxe,
    txt: 'En sport, tu as couru plus vite que toute la classe. Le prof te propose de t’inscrire dans un club.', ch: [
      { t: 'Le club de foot', fx: { forme: 5, flag: 'club_foot' }, r: 'Premier entraînement le mercredi. Tu adores déjà.' },
      { t: 'Le basket', fx: { forme: 5, flag: 'club_basket' }, r: 'Tu passes tes soirées au gymnase.' },
      { t: 'La boxe', fx: { forme: 5, flag: 'club_boxe' }, r: 'Le coach te trouve du cran.' },
      { t: 'Non merci', fx: { bonheur: 1 }, r: 'Le sport, ce sera pour le plaisir.' },
    ] },
  // Premier emploi : les petits boulots pour qui ne fait pas d'études
  { id: 'porte_interim', cat: 'Travail', age: [16, 28], once: 1, w: 0, cond: (s) => !s.carriere && !s.etudes.cursus && !s.pension && uneOffre('livreur', 'caissier', 'chantier', 'securite')(s),
    txt: 'Une agence d’intérim t’appelle : ils ont du travail dès lundi, si tu veux.', ch: [
      offre('livreur', 'Livrer à vélo', 'Premières courses, premières jambes en feu.'),
      offre('caissier', 'Tenir une caisse', 'Bip, bip, bip. Un salaire tombe à la fin du mois.'),
      offre('chantier', 'Aller sur un chantier', 'Le chef d’équipe te montre comment tenir une truelle.'),
      offre('securite', 'Faire de la sécurité', 'Costume noir, oreillette : te voilà agent de sécurité.'),
      { t: 'Pas maintenant', fx: {}, r: 'Tu raccroches. Il te rappellera peut-être.' },
    ] },
  // Fin d'études : le diplôme ouvre des métiers que le joueur n'aurait jamais cherchés
  { id: 'porte_diplome', cat: 'Travail', age: [19, 35], once: 1, w: 0, cond: (s) => dipRank(s.etudes.niveau) >= dipRank('bts') && !s.etudes.cursus && petitBoulot(s) && uneOffre('developpeur', 'comptable', 'infirmier', 'professeur', 'commercial')(s),
    txt: 'Ton diplôme en poche, ton CV commence à intéresser. Plusieurs réponses arrivent la même semaine.', ch: [
      offre('developpeur', 'Une start-up cherche un développeur', 'Premier jour : un ordinateur, un café et beaucoup de code.'),
      offre('comptable', 'Un cabinet comptable recrute', 'Les chiffres, c’est rassurant : ils ne mentent pas.'),
      offre('infirmier', 'L’hôpital cherche du renfort', 'Blouse, badge, première garde de nuit.'),
      offre('professeur', 'Un collège a besoin d’un prof', 'Trente élèves te regardent. Ils attendent.'),
      offre('commercial', 'Une entreprise cherche un commercial', 'Une voiture de fonction et des objectifs.'),
      { t: 'Continuer à chercher', fx: { bonheur: -1 }, r: 'Tu veux mieux. Tu verras bien.' },
    ] },
  // Armée : la Légion recrute ceux qui veulent tout recommencer
  { id: 'porte_legion', cat: 'Armée', age: [18, 32], once: 1, w: 0, cond: (s) => (s.stats.forme >= 40 || s.reve === 'militaire') && petitBoulot(s) && legionPossible(s),
    txt: 'Une affiche à la gare : « Légion étrangère. Une nouvelle vie. » Tu restes planté{e} devant.', ch: [
      { t: 'Se présenter au recrutement', c: peut('legion'), out: [{ p: (s) => 0.45 + s.stats.forme / 200, fx: { job: 'legion', forme: 4, bonheur: 6 }, r: 'Tu es pris{e}. Le crâne rasé, un nouveau nom, une nouvelle famille.' }, { p: 1, fx: { bonheur: -4 }, r: 'Recalé{e} aux tests physiques. Il faudra revenir plus fort{e}.' }] },
      { t: 'S’entraîner six mois, puis se présenter', h: 'Forme +8 à +12', out: [{ p: (s) => (s.stats.forme >= 35 ? 0.75 : 0.45), fx: { forme: 12, job: 'legion', bonheur: 5 }, r: 'Six mois de course à l’aube. Aux tests, tu tiens. Te voilà légionnaire.' }, { p: 1, fx: { forme: 8, bonheur: -2 }, r: 'Six mois d’efforts, mais pas assez pour les tests. Tu es quand même en bien meilleure forme.' }] },
      { t: 'Passer son chemin', fx: {}, r: 'Une autre vie, peut-être. Pas celle-là.' },
    ] },
  // Sport : transmettre plutôt que jouer
  { id: 'porte_entraineur', cat: 'Sport', age: [26, 60], once: 1, w: 0, cond: (s) => s.stats.forme >= 42 && libre(s) && canApply(s, 'entraineur') === true,
    txt: 'Le club du quartier cherche quelqu’un pour entraîner les jeunes. Le président a pensé à toi.', ch: [
      { t: 'Prendre l’équipe en main', fx: { job: 'entraineur', bonheur: 6, karma: 3 }, r: 'Sifflet autour du cou, quinze gamins t’écoutent.' },
      { t: 'Juste le week-end, bénévole', fx: { karma: 4, bonheur: 3, forme: 2 }, r: 'Le samedi matin devient ton moment préféré.' },
      { t: 'Refuser', fx: {}, r: 'Pas le temps. Le club trouvera quelqu’un.' },
    ] },
  // Politique : une place sur une liste municipale (mène à l'élection existante)
  { id: 'porte_municipales', cat: 'Politique', age: [25, 65], once: 1, w: 0,
    cond: (s) => ['ne_france', 'naturalise'].includes(s.id.statut) && !s.justice.casier.length && libre(s) && (s.stats.charisme >= 45 || s.stats.reputation >= 55 || s.stats.notoriete >= 30),
    txt: 'La tête de liste aux municipales te propose une place. « Les gens t’écoutent. On a besoin de toi. »', ch: [
      { t: 'Se lancer', h: 'Élection · décision majeure', fx: { queue: 'municipales' }, r: 'Tu acceptes. Les affiches avec ta tête arrivent la semaine prochaine.' },
      { t: 'Pas pour moi', fx: {}, r: 'La politique, très peu pour toi.' },
    ] },
];

// Poids dans le tirage des portes : celles qui ne durent qu'un temps (sortie d'études, premier emploi) passent devant
export const PRIO_PORTE = { porte_diplome: 5, porte_interim: 2, porte_club: 3, detection_foot: 2, detection_basket: 2, startup: 0.5 };

// Portes déjà écrites ailleurs (événements de détection et de découverte), tirées aussi par porteDeLAnnee
export const PORTES = ['porte_club', 'detection_foot', 'detection_basket', 'boxe_gala', 'freestyle', 'casting', 'expo', 'buzz', 'startup', 'porte_police', ...EVENTS_PORTES.map((e) => e.id).filter((id) => id !== 'porte_club')];
