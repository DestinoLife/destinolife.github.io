// V1.7 « Réputation, influence et image publique » : le scandale devient une intrigue de plusieurs années.
// Ta réponse (reconnaître, nier, contre-attaquer, te retirer) décide de la suite : enquête, rival, couple,
// retour, rédemption. Tes proches s'en souviennent (effet memoire). Le même personnage ({nomFil}) suit l'affaire.
import { E, c, x, suite, job, S, conj } from './outils.js';
import { pick } from '../../engine/rng.js';
import { estEnt } from '../../engine/fame.js';

const libre = (s) => s.justice.prison === 0 && !s.cavale;
const elu = (s) => job('politique')(s) && (s.carriere?.niveau ?? 0) >= 1;
const patron = (s) => (s.business || []).length > 0 || job('entrepreneur')(s);
const enVue = (s) => s.stats.notoriete >= 25;
const AFFAIRES = ['une vidéo de toi en soirée qui tourne mal', 'des messages privés sortis de leur contexte', 'une altercation avec un photographe', 'un vieux tweet très maladroit'];

// Les quatre réponses possibles à un scandale, communes à tous les milieux
const reponses = (perte = {}) => [
  c('Reconnaître et t’excuser', { repPublic: -4, karma: 3, memoire: { t: 'Tu as reconnu tes torts devant tout le monde.', w: 1 }, seme: ['img_redemption', 2, 5] }, 'Tes excuses sont plutôt bien reçues. L’affaire retombe, mais on s’en souviendra.'),
  x('Nier en bloc', 0.45,
    [{ repPublic: -2, seme: ['img_enquete', 1, 3] }, 'Personne ne peut rien prouver. Pour l’instant. {nomFil}, journaliste, continue de creuser.'],
    [{ repPublic: -16, notoriete: -3, ...perte, memoire: { t: 'Tu as menti devant tout le monde.', w: -2 }, seme: ['img_enquete', 1, 2] }, 'De nouvelles preuves sortent. {nomFil}, journaliste, signe l’article qui te démolit.']),
  c('Contre-attaquer sur les réseaux', { repPublic: -9, notoriete: 5, seme: ['img_rival', 1, 3] }, 'Le clash fait des millions de vues. Un rival, {nomFil}, en profite pour se placer.'),
  c('Te retirer un temps', { notoriete: -6, repPublic: 3, bonheur: -4, seme: ['img_retour', 2, 4] }, 'Tu coupes tes réseaux et tu disparais. Le silence calme le jeu.'),
];

// Accroche : l'affaire du jour (pour la scène de départ seulement)
const avecAffaire = (ev) => {
  const pre = ev.pre;
  ev.pre = (s) => { pre?.(s); s.tmp.affaire = AFFAIRES[Math.floor(s.age % AFFAIRES.length)]; };
  return ev;
};

// Mémoire du monde : proches qui gardent un souvenir fort d'au moins deux ans, pas encore évoqué
const PROCHES_MEM = ['mere', 'pere', 'conjoint', 'partenaire', 'enfant', 'ami', 'fratrie'];
// Seuls les souvenirs qui s'adressent à toi (« Tu as… ») peuvent être cités
const vieux = (s, r, f) => (r.souv || []).filter((m) => !m.dit && s.age - m.a >= 2 && /^Tu\b/.test(m.t) && f(m));
const prochesAvec = (s, f) => s.relations.filter((r) => r.vivant && PROCHES_MEM.includes(r.lien) && (r.lien !== 'enfant' || r.age >= 12) && vieux(s, r, f).length);
// Le souvenir cité est marqué « dit » : il ne revient pas deux fois
const avecSouvenir = (ev, f) => {
  const pre = ev.pre;
  ev.pre = (s) => {
    pre?.(s);
    const r = s.relations.find((x) => x.id === s.tmp.pnjId);
    const m = r && pick(vieux(s, r, f).length ? vieux(s, r, f) : (r.souv || []).filter((y) => f(y) && !y.dit));
    if (!m) return;
    m.dit = 1;
    Object.assign(s.tmp, { souvTxt: m.t, ecart: Math.max(1, s.age - m.a) });
  };
  return ev;
};

// L'enfant ne pose la question qu'une fois
const avecQuestion = (ev) => {
  const pre = ev.pre;
  ev.pre = (s) => { pre?.(s); const r = s.relations.find((x) => x.id === s.tmp.pnjId); if (r) r.question = 1; };
  return ev;
};

export const IMAGE = [
  // ---------- Départs : un par milieu ----------
  // Artistes et sportifs : mis en file par fameTick (poids nul, peut revenir plusieurs fois dans une vie)
  avecAffaire(E('scandale', 'Image', [16, 99], 'Polémique : {affaire} fait le tour des réseaux. Les journalistes attendent ta réaction.',
    reponses({ perdreSponsors: 1 }), { si: (s) => estEnt(s) && libre(s), inconnu: true, multi: true, w: 0 })),
  E('img_scandale_elu', 'Politique', [25, 85], 'Tes notes de frais fuitent dans la presse : dîners, voyages, un week-end « de travail » au ski. L’opposition réclame ta démission.',
    [...reponses({ gouv: { pop: -10 }, repPro: -6 }).slice(0, 3),
      c('Sacrifier ton chef de cabinet', { repPublic: 2, karma: -8, repPro: -3, memoire: { t: 'Tu as laissé quelqu’un tomber à ta place.', w: -1 }, seme: ['img_alliance', 1, 3] }, 'Il démissionne « pour raisons personnelles ». Tes alliés ont tout vu.', { h: 'Sans scrupule' })],
    { si: (s) => elu(s) && libre(s), inconnu: true, w: 2 }),
  E('img_scandale_patron', 'Business', [25, 80], 'Une ancienne salariée raconte sur les réseaux l’enfer de travailler pour toi : pression, insultes, heures sup’ jamais payées. Le message est partagé 200 000 fois.',
    [...reponses({ repPro: -8 }).slice(0, 3),
      c('Payer pour que l’affaire s’arrête', { money: -40000, karma: -8, flag: 'img_achat', seme: ['img_enquete', 2, 4] }, 'Un accord confidentiel est signé. Le message disparaît. Les captures, elles, restent.', { h: 'Illégal' })],
    { si: (s) => patron(s) && libre(s) && (enVue(s) || s.money >= 200000), inconnu: true, w: 2 }),
  E('img_scandale_star', 'Image', [18, 80], 'Un ancien proche raconte tout dans une interview : ta face cachée, tes colères, ce que tu dis des autres en privé.',
    reponses(), { si: (s) => enVue(s) && !estEnt(s) && !elu(s) && libre(s), inconnu: true, w: 1.5 }),

  // ---------- Suites ----------
  suite('img_enquete', 'Image', '{nomFil}, journaliste, publie une longue enquête sur toi. Documents, témoins, dates : tout y est, ou presque.', [
    c('Coopérer et tout dire', { repPublic: 6, repPro: -4, karma: 5, memoire: { t: 'Tu as fini par dire toute la vérité.', w: 1 }, seme: ['img_redemption', 2, 4] }, 'Tu réponds à toutes les questions. L’article est dur, mais il dit que tu as parlé.'),
    x('Te défendre avec de bons avocats', S('intel'), [{ money: -15000, repPublic: 5 }, 'Ton avocat démonte trois accusations sur quatre. Le journal publie un rectificatif.'],
      [{ money: -30000, repPublic: -10, perdreSponsors: 1, seme: ['img_couple', 1, 2] }, 'Le procès en diffamation tourne mal. Les preuves étaient solides.']),
    x('Faire pression sur {nomFil}', 0.4, [{ karma: -12, flag: 'img_menace' }, 'Un coup de fil, une allusion à sa famille. L’article suivant ne sort jamais.'],
      [{ repPublic: -20, arrest: { motif: 'Menaces envers un journaliste', peine: [1, 2] } }, '{nomFil} a enregistré l’appel. Garde à vue, puis tribunal.'], { h: 'Illégal' }),
  ]),
  suite('img_rival', 'Image', '{nomFil}, ton rival dans le milieu, se sert de ta polémique pour se faire un nom. Les médias vous opposent à chaque occasion.', [
    x('Répondre coup pour coup', S('charisme'), [{ notoriete: 6, repPublic: 2 }, 'Ta réplique fait mouche. Le public choisit ton camp.'],
      [{ repPublic: -8, repPro: -4, seme: ['img_couple', 1, 2] }, 'Le clash dérape. Ton milieu en a assez de vos histoires.']),
    c('L’ignorer et travailler', { repPro: 4, bonheur: -2 }, 'Tu ne réponds plus. Au bout d’un an, c’est {pil} qu’on trouve fatigant.'),
    c('Proposer une trêve en public', { repPublic: 5, repPro: 2, karma: 4, memoire: { t: 'Tu as tendu la main à ton pire rival.', w: 1 } }, 'Une photo de vous deux fait le tour des réseaux. Personne ne s’y attendait.'),
  ]),
  suite('img_couple', 'Couple', 'À la maison, l’ambiance a changé. Ta moitié en a assez de lire ton nom dans les journaux, et des regards des voisins.', [
    c('Tout lui expliquer, sans rien cacher', { rel: { lien: 'partenaire', d: 8 }, karma: 3 }, 'La nuit est longue. Au matin, vous êtes encore ensemble.'),
    x('Faire passer ta carrière d’abord', 0.45, [{ rel: { lien: 'partenaire', d: -10 }, bonheur: -3 }, 'Tu sauves ta saison. Ton couple, de justesse.'],
      [{ rupture: 1, bonheur: -12, memoire: { t: 'Ta carrière est passée avant ta famille.', w: -2 } }, 'Un soir, ses affaires ont disparu. Il ne reste qu’un mot sur la table.']),
    c('Partir loin de tout, ensemble', { money: -4000, rel: { lien: 'partenaire', d: 12 }, bonheur: 8, notoriete: -2 }, 'Dix jours sans réseau. Vous vous retrouvez.'),
  ], (s) => conj(s).length > 0),
  suite('img_alliance', 'Politique', '{nomFil}, ton allié{pe} de toujours, prend ses distances avant les élections. « Je ne coulerai pas avec toi. »', [
    c('L’acheter avec un poste', { repPro: 3, karma: -5, gouv: { loyaute: 5 } }, '{Pil} reste. Tout le monde sait à quel prix.'),
    c('Le laisser partir', { repPro: -6, karma: 2, gouv: { pop: -3 } }, 'Ton camp se divise. Tu perds des voix, mais tu gardes ta parole.'),
    x('Ressortir un vieux dossier sur {plui}', 0.5, [{ repPro: 4, karma: -10, flag: 'img_menace' }, '{Pil} revient dans le rang sans un mot. Tu as gagné. Tu as aussi un ennemi.'],
      [{ repPublic: -12, repPro: -8, gouv: { pop: -8 } }, '{Pil} raconte tout à la presse : le chantage fait la une.'], { h: 'Illégal' }),
  ]),
  suite('img_retour', 'Image', 'Ça fait un moment qu’on ne t’a pas vu. Les propositions reviennent : une émission, un projet, une interview.', [
    x('Revenir par la grande porte', S('charisme'), [{ notoriete: 10, repPublic: 6, bonheur: 8 }, 'Ton retour est l’événement de la saison. On t’avait oublié{e} ; plus maintenant.'],
      [{ notoriete: 2, repPublic: -3 }, 'Le retour est poussif. Le public est passé à autre chose.']),
    c('Revenir discrètement, par le travail', { repPro: 6, repPublic: 3 }, 'Pas d’annonce, pas de plateau télé. Juste le travail, et le respect qui revient.'),
    c('Ne pas revenir : changer de vie', { notoriete: -10, bonheur: 10, memoire: { t: 'Tu as choisi les tiens plutôt que la lumière.', w: 2 } }, 'Tu refuses tout. Ta famille te retrouve.'),
  ]),
  suite('img_redemption', 'Image', 'Des années après ta chute, on te propose de raconter ton histoire : ce que tu as fait, ce que tu as appris.', [
    c('Tout raconter, sincèrement', { repPublic: 10, karma: 4, money: 8000, memoire: { t: 'Tu as raconté ta chute sans te chercher d’excuses.', w: 2 } }, 'Le livre se vend bien. Surtout, des inconnus t’écrivent pour te remercier.'),
    c('T’engager pour une cause', { money: -5000, repPublic: 8, karma: 8, bonheur: 5 }, 'Tu prêtes ton nom à une association. Cette fois, on parle de toi pour une bonne raison.'),
    c('Refuser : la page est tournée', { bonheur: 3 }, 'Tu n’as plus rien à prouver à personne.'),
  ]),

  // ---------- Mémoire du monde : les proches reparlent de ce qu'ils ont retenu ----------
  avecSouvenir(E('mem_rancune', 'Famille', [14, 99], '{pnj} ({plien}) ressort une histoire d’il y a {ecart} ans : « {souvTxt} » Visiblement, ça ne passe toujours pas.', [
    c('T’excuser, enfin', { pnj: { rel: 10, souv: 'Tu as fini par t’excuser pour une vieille blessure.', w: 2 }, karma: 2 }, '{Pil} ne dit rien pendant un long moment. Puis {pil} hoche la tête. Quelque chose se dénoue.'),
    x('T’expliquer', S('charisme'), [{ pnj: { rel: 4 } }, '{Pil} t’écoute jusqu’au bout. {Pil} ne t’a pas pardonné, mais {pil} comprend mieux.'],
      [{ pnj: { rel: -8, souv: 'Tu n’as jamais reconnu tes torts.', w: -1 } }, 'Tu t’enfonces. « Tu n’as pas changé. » La porte claque.']),
    c('Changer de sujet', { pnj: { rel: -4 } }, 'Tu parles d’autre chose. {Pil} n’insiste pas, mais ça reviendra.'),
  ], { qui: (s) => prochesAvec(s, (m) => m.w <= -2), multi: true, w: 1 }), (m) => m.w <= -2),
  avecSouvenir(E('mem_fierte', 'Famille', [14, 99], '{pnj} ({plien}) te regarde un moment. « Tu sais ce que je n’oublierai jamais ? » Et {pil} raconte, {ecart} ans après : « {souvTxt} »', [
    c('Serrer {ple} dans tes bras', { pnj: { rel: 6 }, bonheur: 6 }, 'Vous restez comme ça un moment. Il y a des choses qu’on ne se dit pas assez.'),
    c('En rire, gêné{e}', { pnj: { rel: 3 }, bonheur: 3 }, 'Tu fais une blague pour cacher l’émotion. {Pil} n’est pas dupe.'),
  ], { qui: (s) => prochesAvec(s, (m) => m.w >= 2), multi: true, w: 1 }), (m) => m.w >= 2),
  avecQuestion(E('mem_enfant_question', 'Famille', [30, 99], '{pnj}, {page} ans, a tapé ton nom sur Internet. {Pil} te tend son téléphone : un vieil article sur toi. « C’est vrai, ça ? »', [
    c('Tout lui raconter', { pnj: { rel: 6, souv: 'Tu lui as tout raconté, sans mentir.', w: 2 }, karma: 2 }, 'Tu racontes tout, même ce qui ne te donne pas le beau rôle. {Pil} écoute sans rien dire.'),
    x('Minimiser', 0.5, [{}, '« Les journalistes exagèrent toujours. » {Pil} a l’air de te croire.'],
      [{ pnj: { rel: -8, souv: 'Tu lui as menti, et {pil} l’a découvert.', w: -2 } }, '{Pil} a lu la suite de l’article. Il dit le contraire de ce que tu viens d’affirmer.']),
    c('« Ce ne sont pas tes affaires »', { pnj: { rel: -6 } }, '{Pil} repart dans sa chambre. La question restera entre vous.'),
  ], { qui: (s) => (s.flags.img_affaire ? s.relations.filter((r) => r.vivant && r.lien === 'enfant' && r.age >= 12 && !r.question) : []), w: 2 })),
];
