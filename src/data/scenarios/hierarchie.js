// Hiérarchie de la police (moteur : src/engine/hierarchie.js, données : src/data/specialites.js).
// Mises en file chaque année de service par hierarchieTick : jamais tirées au hasard.
import { SPECIALITES } from '../specialites.js';
import { equipe } from '../../engine/enquete.js';
import { CARACTERES, chef, confiance, conditionsGrade, depuisEval, gradeOuvert, specialitesOuvertes } from '../../engine/hierarchie.js';
import { enService, equipier } from '../../engine/police.js';
import { clamp } from '../../engine/rng.js';

const AGE = [18, 70];
const pl = (n, a, b) => `${n} ${n > 1 ? b : a}`;
const scene = (id, txt, ch, si = enService) => ({ id, cat: 'Police', age: AGE, w: 0, chain: 1, cond: si, txt: (s) => equipe(s, txt(s)), ch });
const eq = (t) => (s) => equipe(s, typeof t === 'function' ? t(s) : t);
const sansChef = { t: 'Continuer', hide: (s) => !!chef(s), fx: { evaluation: 'rien' }, r: '', enchaine: 1 };
const contact = (role, d) => (s) => { const r = equipier(s, role); if (r) r.rel = clamp(r.rel + d); };
const conf = (d) => (s) => { const c = chef(s); if (c) c.conf = clamp((c.conf ?? 50) + d); };
const avec = (...f) => (fx) => (s) => { f.forEach((g) => g(s)); return fx; };

// Ce que dit le chef, selon son caractère et ce qu'il pense de toi
const JUGEMENT = {
  exigeant: ['« Peu de gens tiennent mes standards. Toi, oui. »', '« C’est bien. Ça peut être mieux. »', (f) => `« Je ne suis pas satisfait${f ? 'e' : ''}. Pas du tout. »`],
  protecteur: ['« Je dors mieux quand tu es de service. »', '« Continue comme ça. Et prends soin de toi. »', () => '« Je m’inquiète pour toi. Qu’est-ce qui ne va pas ? »'],
  carriere: ['« Tes résultats font du bien au commissariat. Là-haut, on le remarque. »', '« Correct. Il me faudrait des résultats plus visibles. »', () => '« Tes chiffres me mettent en difficulté. »'],
};
function entretien(s) {
  const c = chef(s), k = s.carriere, d = depuisEval(s);
  const T = CARACTERES[c.trait] || CARACTERES.exigeant;
  const faits = [d.resolue && pl(d.resolue, 'affaire résolue', 'affaires résolues'), d.libre && pl(d.libre, 'suspect relâché faute de preuves', 'suspects relâchés faute de preuves'), d.classee && pl(d.classee, 'affaire classée', 'affaires classées'), d.erreur + d.nullite && pl(d.erreur + d.nullite, 'erreur', 'erreurs')].filter(Boolean);
  const j = JUGEMENT[c.trait] || JUGEMENT.exigeant;
  const cf = confiance(s);
  const dit = cf >= 70 ? j[0] : cf >= 50 ? j[1] : j[2](c.genre === 'f');
  const g = gradeOuvert(s) ? ` Puis, en refermant ton dossier : « Je te propose pour le grade de ${conditionsGrade(s).grade.toLowerCase()}. »` : '';
  return `Entretien annuel avec ${c.prenom}, ${c.genre === 'f' ? T.fem : T.nom}. ${faits.length ? `Cette année : ${faits.join(', ')}.` : 'Pas d’affaire marquante cette année.'} ${k.perf >= 65 ? 'Au quotidien, ton travail est solide.' : k.perf >= 50 ? 'Au quotidien, ton travail est correct.' : 'Au quotidien, ton travail laisse à désirer.'} ${dit}${g}`;
}

export const HIERARCHIE = [
  scene('pol_eval', (s) => (chef(s) ? entretien(s) : 'Entretien annuel. Ton chef est absent ; tu signes la feuille seul{e}.'), [
    { t: (s) => `Accepter le grade de ${conditionsGrade(s)?.grade.toLowerCase() || ''}`, hide: (s) => !gradeOuvert(s), fx: { evaluation: 'grade', jobLvl: 1, promoPolice: 1, bonheur: 8 },
      r: 'Un nouveau grade sur l’épaule. Le soir, tu le regardes longtemps dans le miroir.' },
    { t: 'Demander à te spécialiser', hide: (s) => !specialitesOuvertes(s).length, fx: { evaluation: 'specialite' }, r: '', enchaine: 1 },
    { t: 'Demander une formation', hide: (s) => !!s.carriere?.form, fx: { evaluation: 'formation' },
      r: (s) => equipe(s, s.carriere?.form ? '{chef} signe ta demande : trois semaines de formation, et une ligne de plus dans ton dossier.' : '{chef} refuse : « Montre-moi d’abord que tu tiens la route. »') },
    { t: 'Parler de tes horaires et de ta famille', hide: (s) => !s.relations.some((r) => r.vivant && ['conjoint', 'partenaire', 'enfant'].includes(r.lien)), fx: { evaluation: 'famille', bonheur: 3 },
      r: (s) => equipe(s, chef(s)?.trait === 'protecteur' ? '{chef} t’écoute, et change ton planning dès la semaine suivante.' : chef(s)?.trait === 'exigeant' ? '{chef} soupire : « Tout le monde a une famille. » Ton planning ne bouge pas.' : '{chef} promet d’y réfléchir. Rien ne change.') },
    { t: 'Écouter, et repartir au travail', hide: (s) => !chef(s), fx: { evaluation: 'rien', perf: 1 }, r: 'Tu signes la feuille d’entretien. Retour au terrain.' },
    sansChef,
  ]),

  scene('pol_specialite', () => '{chef} sort une liste : « Il y a des places ailleurs. Pour certaines, tu as ce qu’il faut. »', [
    ...Object.entries(SPECIALITES).map(([id, S]) => ({ t: `Rejoindre la ${S.nom.replace('Police', 'police').replace('Brigade', 'brigade')}`, hide: (s) => !specialitesOuvertes(s).includes(id), fx: { specialite: id }, r: `${S.desc}` })),
    { t: 'Rester où tu es', r: eq('{chef} hoche la tête : « Ici aussi, on a besoin de toi. »') },
  ]),

  scene('pol_recadrage', (s) => `Convocation dans le bureau de {chef}, porte fermée. « ${(s.carriere.manq || 0) >= 3 ? `${['Trois', 'Quatre', 'Cinq', 'Six'][s.carriere.manq - 3] || 'Trop de'} dossiers mal tenus. ` : ''}Je ne peux plus te confier d’affaire sensible. Explique-moi. »`, [
    { t: 'Demander une seconde chance', fx: { recadrage: 'chance' }, r: eq('{chef} te fixe longtemps. « Une. Pas deux. »') },
    { t: 'Demander ta mutation', fx: { recadrage: 'mutation', bonheur: -4 }, r: 'Tu vides ton casier un vendredi soir. Lundi, tout recommence ailleurs, avec d’autres visages.' },
    { t: 'L’accuser d’acharnement', fx: { recadrage: 'conteste', bonheur: 2 }, r: '« Sors de mon bureau. » La porte claque derrière toi.' },
  ]),

  // Une critique injuste : le chef défend ceux en qui il a confiance
  scene('pol_plainte', (s) => `Une vidéo coupée de ton intervention circule : on n’y voit que la fin, quand tu plaques un homme au sol. Les commentaires pleuvent. ${confiance(s) >= 60 ? '{chef} a déjà demandé la vidéo entière : « Je m’en occupe. Tu as fait ton travail. »' : '{chef}, sèchement : « Débrouille-toi avec ça. »'}`, [
    { t: 'Laisser ta hiérarchie répondre', fx: (s) => (confiance(s) >= 60 ? { bonheur: 2 } : { bonheur: -5 }),
      r: (s) => (confiance(s) >= 60 ? 'La vidéo entière sort le lendemain : l’homme te menaçait avec un couteau. Les commentaires se taisent.' : 'Personne ne répond. La vidéo tourne une semaine, puis une autre.') },
    { t: 'Répondre toi-même en ligne', out: [
      { p: 0.4, fx: { bonheur: 3 }, r: 'Ton message est sobre, précis. Il est plus partagé que la vidéo.' },
      { p: 1, fx: avec(conf(-5))({ perf: -5, bonheur: -5 }), r: eq('Ton message est repris partout, sorti de son contexte. {chef} te convoque.') },
    ] },
    { t: 'Aller voir l’homme et sa famille', fx: { karma: 3, bonheur: -1 }, r: 'Une conversation tendue, puis moins. Il retire ses accusations, pas sa colère.' },
  ]),

  // Les dilemmes des spécialités, l'année qui suit l'arrivée
  scene('pol_dil_proximite', () => 'Yanis, quinze ans, que tu connais depuis tes débuts dans le quartier, est pris avec dix barrettes de résine sur lui. {mediateur}, le médiateur du quartier, te prend à part : « Si tu le fais tomber maintenant, il est perdu. »', [
    { t: 'Faire la procédure, comme pour n’importe qui', fx: avec(contact('mediateur', -8))({ perf: 3 }), r: 'Procédure faite. Yanis ne te dit plus bonjour ; sa mère non plus.' },
    { t: 'Le confier au médiateur et à sa mère', fx: avec(contact('mediateur', 8), conf(-3))({ karma: 3, perf: -2 }), r: eq('{mediateur} tient parole : un stage, un patron, des horaires. Ton chef, lui, n’aime pas ça.') },
    { t: 'Lui faire peur, puis le laisser filer', fx: { karma: -1 }, r: 'Il part en courant. Tu ne sauras jamais si ça a servi.' },
  ], (s) => enService(s) && s.carriere.spe === 'proximite'),
  scene('pol_dil_pj', () => '{magistrat}, juge d’instruction, veut une interpellation avant la fin de la semaine : « La presse s’impatiente. » Ton dossier n’est pas prêt.', [
    { t: 'Obéir et interpeller', fx: avec(contact('magistrat', 5))({ karma: -2, perf: 2, renom: 1 }), r: 'L’interpellation fait la une. Le dossier, lui, reste fragile.' },
    { t: 'Demander quinze jours de plus', fx: avec(contact('magistrat', -6))({ karma: 2, perf: 3 }), r: '« Quinze jours. Pas un de plus. » Ils suffisent : le dossier tient.' },
    { t: 'Prévenir ton chef de la pression', fx: avec(conf(4), contact('magistrat', -3))({}), r: eq('{chef} appelle le juge lui-même. Tu ne sais pas ce qu’ils se sont dit, mais la pression retombe.') },
  ], (s) => enService(s) && s.carriere.spe === 'pj'),
  scene('pol_dil_financiere', () => 'Dans les comptes que tu épluches, un nom revient : le patron de la plus grosse entreprise de la ville, qui finance le club de foot du quartier. {analyste} baisse la voix : « On y va quand même ? »', [
    { t: 'On y va, comme pour tout le monde', fx: (s) => { conf(chef(s)?.trait === 'carriere' ? -4 : 2)(s); contact('analyste', 5)(s); return { karma: 3, perf: 4 }; }, r: 'Trois mois plus tard, il est mis en examen. Le club cherche un nouveau sponsor.' },
    { t: 'Attendre d’avoir un dossier en béton', fx: { perf: 1 }, r: 'Tu attends. Le dossier grossit, lentement, sans bruit.' },
    { t: 'Le laisser tranquille, pour le club', fx: avec(contact('analyste', -8))({ karma: -4 }), r: eq('{analyste} referme le classeur sans un mot. Ce genre de choses ne s’oublie pas.') },
  ], (s) => enService(s) && s.carriere.spe === 'financiere'),
  scene('pol_dil_mineurs', () => 'Un garçon de sept ans vient à l’école avec les mêmes vêtements depuis une semaine. Les parents sont charmants, la maison est propre. {educ} hésite : « Signaler, c’est peut-être abîmer une famille. Ne pas signaler… »', [
    { t: 'Faire un signalement au juge des enfants', fx: avec(contact('educ', 4))({ karma: 2 }), r: 'L’enquête sociale trouve un père au chômage depuis un an et une mère qui ne dort plus. Une aide se met en place.' },
    { t: 'Passer à la maison, sans uniforme', fx: { karma: 3, bonheur: -2 }, r: 'Un café, une heure de silence, puis la mère pleure. Tu laisses ton numéro sur la table.' },
    { t: 'Attendre de voir', fx: { karma: -2 }, r: 'Trois semaines plus tard, l’école rappelle. Cette fois, c’est plus grave.' },
  ], (s) => enService(s) && s.carriere.spe === 'mineurs'),
];
