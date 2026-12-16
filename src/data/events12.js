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
];
