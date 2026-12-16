// V1.9 · Monde vivant : les scènes que l'actualité déclenche (jamais tirées au hasard, w: 0).
import { TECHS } from './actu.js';
import { CAREERS } from './careers.js';

const tech = (s, k) => TECHS.find((t) => t.id === s.actu?.[k]);
const libre = (s) => !(s.justice?.prison > 0) && !s.cavale;

export const EVENTS12 = [
  { id: 'actu_menace', cat: 'Travail', w: 0, cond: (s) => libre(s) && !!s.carriere && !!tech(s, 'menace')?.menace.includes(s.carriere.id),
    pre: (s) => { s.tmp.metier = CAREERS[s.carriere.id].nom.toLowerCase(); },
    txt: (s) => `${tech(s, 'menace').txt} Dans ton métier ({metier}), les postes commencent à fondre. Ton chef parle de « réorganisation ».`, ch: [
      { t: 'Te former pour travailler avec', c: (s) => s.money >= 1500, h: '1 500 € · une année chargée', fx: { money: -1500, intel: 3, bonheur: -2, actu: 'adapte' }, r: 'Des soirées entières à apprendre. Tu deviens {celui|celle} qu’on garde.' },
      { t: 'Changer de voie maintenant', h: 'Tu quittes ton poste', fx: { intel: 1, bonheur: -2, actu: 'quitte' }, r: 'Tu sautes du navire avant qu’il coule. Reste à trouver la suite.' },
      { t: 'Faire comme si de rien n’était', fx: { actu: 'ignore' }, r: 'Ça ne te concerne pas. Pour l’instant.' },
    ] },
  { id: 'actu_invest', cat: 'Argent', w: 0, cond: (s) => libre(s) && !!tech(s, 'opportunite') && s.money >= 3000,
    pre: (s) => { s.tmp.secteur = tech(s, 'opportunite').invest; },
    txt: 'Tout le monde ne parle que de {secteur}. Un ami t’assure que c’est maintenant ou jamais pour investir.', ch: [
      { t: 'Miser gros', h: 'Un quart de ton argent · très risqué', fx: { parier: 0.25 }, r: 'Tu mets une belle somme sur l’avenir. Réponse dans quelques années.' },
      { t: 'Miser un peu', h: 'Un dixième de ton argent', fx: { parier: 0.1 }, r: 'Une petite mise, pour ne pas regretter.' },
      { t: 'Passer ton tour', r: 'Les modes passent. Ton argent reste où il est.' },
    ] },
  // Coupe du monde vécue par un footballeur appelé en équipe de France (après la demi-finale de coupe_du_monde)
  { id: 'finale_mondial', chain: 1, w: 0, major: 30, cat: 'Coupe du monde', txt: 'Finale de la Coupe du monde. 1-1 après prolongations, tirs au but. Le sélectionneur te regarde : le cinquième tir est pour toi ?', ch: [
      { t: 'Prendre le ballon', h: 'Tout se joue sur toi', out: [
        { p: (s) => 0.45 + s.stats.forme / 400, fx: { notoriete: 25, bonheur: 25, money: 400000, mondial: 'victoire' }, r: 'Contre-pied, petit filet. {Champion|Championne} du monde. Ton nom est sur tous les maillots.', days: 10 },
        { p: 1, fx: { notoriete: -3, bonheur: -14, mondial: 'finale' }, r: 'Sur le poteau. Tu t’effondres sur la pelouse, le stade se tait.', days: 10 }] },
      { t: 'Laisser ce tir à un autre', out: [
        { p: 0.5, fx: { notoriete: 15, bonheur: 20, money: 400000, mondial: 'victoire' }, r: 'Ton coéquipier marque. Vous êtes champions du monde. Tu pleures sans honte.', days: 10 },
        { p: 1, fx: { bonheur: -8, mondial: 'finale' }, r: 'Arrêté. Le rêve s’arrête à un tir.', days: 10 }] },
    ] },
  // Jeux olympiques vécus par un basketteur ou un boxeur de haut niveau
  { id: 'actu_jo', w: 0, major: 30, cat: 'Jeux olympiques', cond: (s) => libre(s) && ['basket', 'boxe'].includes(s.carriere?.id),
    txt: (s) => (s.carriere.id === 'boxe' ? 'Jeux olympiques, finale. Ton adversaire a battu tout le monde en deux rounds. Le gong va sonner.' : 'Jeux olympiques, finale. Dix secondes à jouer, la France est menée d’un point. Le ballon est pour toi.'), ch: [
      { t: 'Tout donner', h: 'Risque de blessure', out: [
        { p: (s) => 0.3 + s.stats.forme / 400, fx: { notoriete: 20, bonheur: 20, money: 80000, jo: 'or' }, r: 'Médaille d’or. La Marseillaise, le drapeau sur les épaules : la plus belle minute de ta vie.', days: 15 },
        { p: 0.75, fx: { notoriete: 8, bonheur: 6, jo: 'argent' }, r: 'Médaille d’argent. Une déception ce soir, une fierté pour toujours.', days: 15 },
        { p: 1, fx: { notoriete: 4, sante: -15, forme: -10, jo: 'argent' }, r: 'Tu te blesses dans l’effort. Médaille d’argent, et des mois de rééducation.', days: 15 }] },
      { t: 'Jouer juste, sans te griller', out: [
        { p: 0.35, fx: { notoriete: 14, bonheur: 16, money: 50000, jo: 'or' }, r: 'Le collectif fait la différence. Médaille d’or !', days: 15 },
        { p: 1, fx: { notoriete: 6, bonheur: 4, jo: 'argent' }, r: 'Médaille d’argent. Tu rentres avec du métal autour du cou.', days: 15 }] },
    ] },
];
