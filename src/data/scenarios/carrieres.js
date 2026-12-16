// V1.8 « Profondeur des carrières » : la fin d'une grande carrière n'est pas la fin du jeu.
// Après le palais : mémoires, conférences, fondation, conseil d'un industriel ou retour en politique.
import { c, x, suite, S } from './outils.js';

const mandat = (s) => s.mem?.mandats?.filter((m) => m.type === 'pays').at(-1);

export const CARRIERES = [
  suite('apres_palais', 'Après le pouvoir', (s) => `Cela fait ${s.tmp.ans || 1} an${(s.tmp.ans || 1) > 1 ? 's' : ''} que tu as quitté le palais${mandat(s) ? `, après ${mandat(s).ans} ans à la tête du pays` : ''}. Le téléphone sonne moins, mais il sonne : un éditeur, une université américaine, un industriel, et ton ancien parti.`, [
    x('Écrire tes mémoires', S('intel', 0.35),
      [{ money: 380000, notoriete: 6, repPublic: 4 }, 'Six cent mille exemplaires. Tes anciens ministres l’ouvrent tous par l’index, pour voir ce que tu dis d’eux.'],
      [{ money: 60000, repPublic: -3 }, 'Trop prudent pour les uns, trop tardif pour les autres. Le livre finit en pile à l’entrée des librairies.']),
    c('Donner des conférences dans le monde', { money: 240000, repPublic: -5, bonheur: 3 }, 'Une heure à Dubaï, une heure à Singapour. Le montant de tes cachets fait la une d’un hebdomadaire.'),
    c('Créer une fondation', { money: -50000, karma: 8, repPublic: 8, memoire: { t: 'Tu as créé une fondation en quittant le pouvoir.', w: 1 }, seme: ['apres_fondation', 3, 6] }, 'Des écoles, des bourses, un petit bureau sans dorures. Tu y vas tous les matins.'),
    c('Entrer au conseil d’un industriel', { money: 900000, repPublic: -8, seme: ['apres_enquete', 2, 4] }, 'Quatre réunions par an, un salaire de ministre par trimestre. Un sénateur parle de « pantouflage » à la tribune.', { h: 'Conflit d’intérêts' }),
    c('Préparer ton retour', { bonheur: -2, seme: ['apres_retour', 3, 5] }, 'Tu dînes avec les bons élus, tu ne dis jamais non. Tu attends que le pays se souvienne de toi.'),
  ]),
  suite('apres_fondation', 'Ta fondation', 'Ta fondation a {ans} ans. Une jeune boursière te remercie sur scène : elle est devenue chirurgienne. La salle se lève.', [
    c('Lui léguer une grande part de ta fortune', { money: -200000, karma: 10, repPublic: 6, memoire: { t: 'Tu as donné une grande part de ta fortune à ta fondation.', w: 2 } }, 'Ton nom restera sur une façade, et dans quelques vies.'),
    c('Passer la main à quelqu’un de plus jeune', { bonheur: 6, karma: 3 }, 'Tu gardes une clé du bureau, au cas où. Tu ne t’en sers jamais.'),
  ]),
  suite('apres_enquete', 'Affaire', 'Un juge financier s’intéresse à tes honoraires de conseil : l’industriel a gagné trois marchés publics pendant que tu siégeais à sa table.', [
    c('Rembourser et t’expliquer', { money: -300000, repPublic: -5, karma: 4 }, 'Tu rends l’argent devant les caméras. L’affaire se dégonfle, ton nom en garde une tache.'),
    x('Nier en bloc', 0.5,
      [{ repPublic: -8 }, 'Non-lieu, faute de preuve directe. Personne ne te croit vraiment, mais personne ne peut rien.'],
      [{ repPublic: -20, arrest: { motif: 'Prise illégale d’intérêts', peine: [1, 3] } }, 'Les mails de l’industriel sont versés au dossier. Un ancien chef d’État au tribunal : la photo fait le tour du monde.'], { h: 'Illégal' }),
  ]),
  suite('apres_retour', 'Retour', 'Ton ancien parti est en ruine. Ses cadres viennent te chercher jusque chez toi : « Il n’y a que toi. »', [
    x('Te présenter aux législatives', (s) => 0.35 + s.stats.charisme / 300 + ((s.rep?.public ?? 50) - 50) / 200,
      [{ job: 'politique', jobLvl: 2, notoriete: 8, bonheur: 10 }, 'Élu{e} député{e} dès le premier tour. À l’Assemblée, les jeunes élus se lèvent quand tu passes.'],
      [{ bonheur: -10, repPublic: -3 }, 'Battu{e} par une inconnue de trente ans. Le pays a tourné la page avant toi.']),
    c('Rester une voix qu’on consulte', { bonheur: 6, repPublic: 4 }, 'Tu refuses. Désormais, les candidats viennent te demander ta bénédiction, pas ta place.'),
  ], (s) => !s.carriere),
];
