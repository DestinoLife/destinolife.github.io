// Police à accès progressif, étape 1 (docs/ROADMAP_REJOUABILITE_ET_DESTINS.md § 20.5 et 20.6) :
// découverte, concours, garde des enfants, école, affectation, premier jour avec le binôme.
// Aucune de ces scènes n'est tirée au hasard (w: 0) : le moteur (src/engine/police.js, applyJob) les met en file.
import { E, c, x, S, conj, parent, catJob } from './outils.js';
import { canApply } from '../careers.js';
import { petitsEnfants, equipier } from '../../engine/police.js';

const peutPasser = (s) => canApply(s, 'police') === true;
const role = (r) => (s) => [equipier(s, r)].filter(Boolean);
// Réussite au concours : sans enfant en bas âge, l'école commence ; sinon il faut d'abord organiser la garde
const admis = (bonheur) => (s) => (petitsEnfants(s).length ? { bonheur, queue: 'police_garde' } : { bonheur, ecolePolice: 1 });
const reussite = 'Ton nom est sur la liste des admis. Un an d’école de police t’attend.';
const echec = 'Recalé{e}, à quelques points. Le prochain concours a lieu dans un an.';
const chance = (k) => (s) => 0.22 + s.stats[k] / 220 + (s.stats.forme + s.stats.intel + s.stats.charisme) / 1500;
const premier = { queue: 'police_premiere' };

export const POLICE = [
  // Découverte (porte de l'année, entre 18 et 32 ans)
  E('porte_police', 'Police', [18, 32], 'À l’arrêt de bus, une affiche : « La police nationale recrute. Concours de gardien de la paix, inscriptions ouvertes. » Sur la photo, une patrouille qui sourit un peu trop.', [
    c('T’inscrire au concours', { queue: 'police_concours' }, 'Formulaire rempli le soir même. La convocation arrive trois semaines plus tard.'),
    c('Te renseigner d’abord', { flag: 'info_police' }, 'Bac, nationalité française, casier vierge, bonne forme, moins de 35 ans. Un concours par an, puis un an d’école payée. L’inscription se fait depuis l’onglet Carrière.'),
    c('Ce n’est pas pour toi', {}, 'Le bus arrive. L’affiche reste là, un peu décollée.'),
  ], { si: (s) => peutPasser(s) && (!s.carriere || catJob(s) === 'classique'), w: 0 }),

  // Le concours : trois épreuves, une préparation à choisir
  E('police_concours', 'Concours', [17, 34], 'Concours de gardien de la paix. Le sport à 8 h, l’écrit l’après-midi, l’oral le lendemain. Il te reste un mois : sur quoi mettre tes forces ?', [
    x('Le sport : courir, encore', chance('forme'), [admis(10), reussite], [{ bonheur: -6, forme: 2 }, echec], { h: 'Ta forme compte le plus' }),
    x('L’écrit : réviser le droit', chance('intel'), [admis(10), reussite], [{ bonheur: -6, intel: 2 }, echec], { h: 'Ton intelligence compte le plus' }),
    x('L’oral : répéter devant le miroir', chance('charisme'), [admis(10), reussite], [{ bonheur: -6, charisme: 2 }, echec], { h: 'Ton charisme compte le plus' }),
  ], { si: peutPasser, multi: 1, w: 0 }),

  // Admis{e} avec un enfant en bas âge : sans solution de garde, pas d'école cette année
  { ...E('police_garde', 'Famille', [17, 40], 'Admis{e} à l’école de police. Un an de formation, loin de la maison toute la semaine. Et {pnj}, {page} ans, qu’il faut faire garder.', [
    c('Compter sur ton couple', { ecolePolice: 'conjoint', bonheur: 3 }, 'Vous vous organisez : l’un fait les soirs de semaine, l’autre les week-ends. Le frigo se couvre de plannings.', { si: (s) => conj(s).length > 0, h: 'Avec ton couple' }),
    c('Demander à tes parents', { ecolePolice: 'grandsparents' }, 'Ta mère dit oui avant que tu aies fini ta phrase. {pnj} aura sa chambre chez ses grands-parents.', { si: (s) => parent()(s).some((r) => r.age < 78 && r.rel >= 40), h: 'Un parent proche et en forme' }),
    c('Prendre une nounou à plein temps', { money: -9000, ecolePolice: 'nounou' }, 'Une nounou douce et ponctuelle. Neuf mille euros sur l’année : l’école te paiera à peine plus.'),
    c('Laisser passer ton tour', { bonheur: -5 }, 'Tu renonces à ta place. Il faudra repasser le concours l’an prochain, quand {pnj} sera plus grand{|e}.'),
  ], { qui: petitsEnfants, multi: 1, w: 0 }), chain: 1 },

  // Fin de l'année d'école : le classement décide de l'affectation
  E('police_ecole', 'École de police', [18, 36], 'Dernières semaines à l’école de police. Tir, procédure pénale, gestes d’intervention. {pnj}, {plien}, se noie dans tout ce qui touche au droit.', [
    x('Viser la tête du classement', S('intel', 0.35), [{ perf: 12, intel: 2, sante: -2 }, 'Dans les premiers du classement : tu choisiras ton affectation parmi les premiers.'], [{ perf: 3 }, 'Milieu de classement. D’autres choisiront avant toi.']),
    c('Faire réviser {pnj} le soir', { p: 10, perf: 4, karma: 2, pnj: { souv: 'Tu l’as fait réviser le soir, à l’école de police.', w: 2 } }, '{Pil} réussit ses examens. « Je te dois une. Je ne l’oublierai pas. »'),
    c('Profiter de la promotion, sans plus', { perf: -4, bonheur: 6 }, 'Soirées, fous rires, douze de moyenne. Le classement, tant pis.'),
  ], { qui: role('camarade'), multi: 1, w: 0 }),

  E('police_affectation', 'Affectation', [18, 36], 'Sortie d’école. Dans l’amphithéâtre, on appelle les élèves dans l’ordre du classement pour choisir un poste. Ton tour arrive.', [
    c('Le commissariat de quartier, près de chez toi', { affectation: 'quartier', ...premier }, 'Tu restes près des tiens. Le quartier, tu le connais déjà ; lui va apprendre à te connaître.', { si: (s) => s.carriere?.perf >= 62, h: 'Bon classement de sortie' }),
    c('La brigade de nuit', { affectation: 'nuit', bonheur: -2, ...premier }, 'Tu travailleras quand la ville dort. Les nuits sont longues, les équipes soudées.'),
    c('La Seine-Saint-Denis, où il manque du monde', { affectation: 'loin', perf: 6, ...premier }, 'Une valise, un studio, et des journées qui ne ressemblent à aucune autre.', { h: 'Loin de tes proches' }),
  ], { si: (s) => s.carriere?.id === 'police' && s.carriere.ecole === 1, multi: 1, w: 0 }),

  // Premier jour : le binôme qui va compter
  E('police_premiere', 'Police', [18, 36], 'Premier jour. {pnj}, {plien}, te lance les clés de la voiture : « Tu conduis, je regarde. » Dix minutes plus tard, la radio : une dispute qui dégénère devant une boulangerie.', [
    x('Prendre la situation en main', S('charisme', 0.3), [{ perf: 8, p: 6, pnj: { souv: 'Le premier jour, tu as calmé la dispute de la boulangerie.', w: 2 } }, 'Tu sépares les deux hommes, tu parles doucement. {pnj} hoche la tête : « Pas mal, pour un premier jour. »'], [{ perf: -3, bonheur: -3 }, 'Tu cries plus fort qu’eux, et ça empire. {pnj} reprend la main sans un mot.']),
    c('Laisser {pnj} mener et observer', { p: 8, perf: 2 }, '{Pil} parle peu et regarde beaucoup. Tu apprends plus en dix minutes qu’en un an d’école.'),
    c('Appeler le chef de brigade avant de bouger', { perf: -4, p: -3 }, 'Le temps qu’on te réponde, la dispute est finie. {pnj} soupire : « On n’appelle pas le chef pour ça. »'),
  ], { qui: role('binome'), multi: 1, w: 0 }),
];
