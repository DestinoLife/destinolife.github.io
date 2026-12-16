// V1.8 « Profondeur des carrières » : la fin d'une grande carrière n'est pas la fin du jeu.
// Après le palais : mémoires, conférences, fondation, conseil d'un industriel ou retour en politique.
// Entourage : chaque grande carrière a ses personnages (entraîneur, coéquipier, rival, directeur de cabinet, associé,
// producteur…), créés par entourage() dans engine/metiers.js. Ils reviennent d'une scène à l'autre et se souviennent.
import { E, c, x, suite, S, job } from './outils.js';

// Personnes de l'entourage qui ont ce rôle (option : condition sur la personne, anciens collègues compris)
const role = (id, f = () => true, ex = false) => (s) => s.relations.filter((r) => r.vivant && r.role === id && (r.lien === 'collegue' || (ex && r.lien === 'excollegue')) && f(r));
const proche = (r) => r.rel >= 62;
const rancune = (r) => (r.sen?.ranc || 0) >= 10 || r.rel <= 30;
const sport = job('foot', 'basket');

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

  // ---------- Football et basket : l'entraîneur, le coéquipier ----------
  E('ent_banc', 'Sport', [17, 36], '{pnj}, {plien}, te laisse sur le banc pour le match de dimanche. L’annonce tombe devant tout le vestiaire.', [
    c('Aller {plui} demander pourquoi', { p: 6, perf: 4, pnj: { adm: 6, souv: 'Tu es venu{e} lui demander des comptes, les yeux dans les yeux.', w: 1 } }, '« Parce que tu peux mieux. » Tu t’entraînes deux fois plus la semaine suivante.'),
    c('Le dire à la presse', { p: -15, notoriete: 4, repPro: -4, pnj: { ranc: 15, souv: 'Tu l’as critiqué{pe} dans la presse.', w: -2 } }, 'L’article fait du bruit. À l’entraînement, {pnj} ne te regarde plus.'),
    c('Encaisser sans rien dire', { bonheur: -3, perf: 2 }, 'Tu regardes le match depuis le banc, la mâchoire serrée.'),
  ], { si: sport, qui: role('coach') }),
  E('ent_brassard', 'Sport', [20, 36], 'Fin d’entraînement. {pnj}, {plien}, te tend le brassard de capitaine : « Je ne vois personne d’autre. »', [
    c('L’accepter', { p: 6, charisme: 2, perf: 5, repPro: 3, pnj: { souv: 'Tu as porté le brassard qu’{pil} t’a confié.', w: 2 } }, 'Premier match avec le brassard. Tu parles plus que jamais dans le vestiaire.'),
    c('Dire que tu n’es pas prêt{e}', { p: -3 }, '{pnj} hoche la tête. {Pil} donne le brassard à un autre, et te regarde un peu différemment.'),
  ], { si: sport, qui: role('coach', proche) }),
  E('ent_vire', 'Sport', [19, 37], 'Le club vient de licencier {pnj}, {plien}. {Pil} t’appelle le soir même : un mot de toi devant les caméras pourrait peser.', [
    c('Prendre sa défense en public', { p: 15, karma: 3, repPro: -3, pnj: { adm: 10, souv: 'Tu l’as défendu{pe} devant les caméras quand le club l’a viré{pe}.', w: 3 } }, 'Le président du club n’apprécie pas. {pnj} ne l’oubliera jamais.'),
    c('Te taire', { p: -10, pnj: { ranc: 10, souv: 'Tu n’as rien dit quand {pil} a été viré{pe}.', w: -2 } }, 'Tu as un contrat à protéger. {pnj} comprend. Ou fait semblant.'),
  ], { si: sport, qui: role('coach') }),
  E('coeq_concurrence', 'Sport', [17, 34], '{pnj}, {plien}, joue au même poste que toi. L’entraîneur n’en gardera qu’un titulaire.', [
    x('Travailler plus que {plui}', S('forme', 0.3), [{ perf: 8, pnj: { jal: 10 } }, 'C’est toi qui joues samedi. {pnj} te félicite, du bout des lèvres.'], [{ bonheur: -4 }, '{pnj} garde sa place. Tu restes sur le banc.']),
    c('Proposer de vous entraîner ensemble', { p: 12, perf: 3, pnj: { adm: 8, souv: 'Vous vous êtes entraînés ensemble au lieu de vous battre.', w: 2 } }, 'Le coach finit par vous faire jouer tous les deux. Ça marche.'),
    c('Le pousser à la faute à l’entraînement', { p: -20, karma: -6, perf: 5, pnj: { ranc: 20, souv: 'Tu l’as blessé{pe} exprès à l’entraînement.', w: -3 } }, 'Cheville tordue, trois semaines d’arrêt. Tu prends sa place, et un regard que tu n’oublieras pas.', { h: 'Coup bas' }),
  ], { si: sport, qui: role('coequipier') }),
  E('coeq_dettes', 'Sport', [19, 36], '{pnj}, {plien}, ne dort plus. Des dettes de jeu, et des types qui l’attendent à la sortie du stade.', [
    c('Payer ses dettes', { money: -15000, p: 15, pnj: { adm: 10, souv: 'Tu l’as sorti{pe} de ses dettes de jeu.', w: 3 } }, 'Les types ne reviennent pas. {pnj} te rembourse, un peu chaque mois, sans que tu demandes.'),
    c('Prévenir le club', { p: -5, karma: 4, pnj: { souv: 'Tu as prévenu le club de ses dettes.', w: -1 } }, '{pnj} t’en veut, puis entre en cure. Un an plus tard, {pil} te remercie.'),
    c('Ne pas t’en mêler', { p: -8 }, 'Tu changes de vestiaire pour te changer. Ça ne règle rien.'),
  ], { si: sport, qui: role('coequipier', proche) }),
  E('coeq_jubile', 'Sport', [30, 45], '{pnj}, {plien}, fait son match d’adieu. {Pil} veut une seule personne pour la dernière passe : toi.', [
    c('Y aller', { bonheur: 8, p: 8, pnj: { souv: 'Tu étais là pour la dernière passe de son match d’adieu.', w: 2 } }, 'Le stade chante vos deux noms. La photo de l’accolade finit encadrée chez {plui}.'),
    c('Tourner une publicité ce jour-là', { money: 20000, p: -12 }, 'Le cachet est confortable. Le soir, tu regardes les images du jubilé sur ton téléphone.'),
  ], { qui: role('coequipier', proche, true) }),

  // ---------- Boxe : l'entraîneur de coin, le rival ----------
  E('boxe_coin', 'Boxe', [18, 36], '{pnj}, {plien}, veut te faire monter d’une catégorie de poids : des adversaires plus durs, des bourses plus grosses.', [
    x('Suivre son plan', S('forme', 0.3), [{ notoriete: 6, money: 15000, perf: 6, p: 6, pnj: { adm: 8 } }, 'Trois victoires dans la nouvelle catégorie. {pnj} pleure en silence dans le vestiaire.'], [{ sante: -10, perf: -5 }, 'Trop lourd, trop lent. Tu te réveilles sur le ring, {pnj} penché sur toi.']),
    c('Refuser', { p: -6 }, 'Tu restes dans ta catégorie. {pnj} soupire : « C’est toi qui prends les coups. »'),
  ], { si: job('boxe'), qui: role('coach') }),
  E('boxe_rival_presse', 'Boxe', [18, 36], 'Conférence de presse. {pnj}, {plien}, se moque de ta garde devant toutes les caméras.', [
    x('Répondre par une phrase qui fait rire la salle', S('charisme', 0.3), [{ notoriete: 6, repPublic: 3, pnj: { jal: 10 } }, 'La vidéo tourne partout. {pnj} ne rit pas.'], [{ notoriete: 2 }, 'Personne ne rit. {pnj}, si.']),
    c('Le bousculer', { notoriete: 8, repPublic: -4, pnj: { ranc: 15, souv: 'Tu l’as bousculé{pe} en conférence de presse.', w: -2 } }, 'Les gardes du corps vous séparent. La vente des billets explose.'),
    c('Ne rien répondre', { karma: 2 }, 'Tu fixes {pnj} sans un mot. Les journalistes adorent.'),
  ], { si: job('boxe'), qui: role('rival') }),
  E('boxe_revanche', 'Boxe', [20, 38], '{pnj}, {plien}, réclame une revanche. Toute la ville veut voir ce combat.', [
    x('Accepter le combat', S('forme', 0.25), [{ money: 30000, notoriete: 10, renom: 5 }, 'Victoire à l’unanimité. Dans le couloir, {pnj} te serre la main, pour la première fois.'], [{ sante: -15, notoriete: -4 }, 'Coupure à l’arcade au sixième round. {pnj} lève les bras.']),
    c('Refuser', { repPro: -3, pnj: { jal: 5 } }, 'On te traite de lâche sur les réseaux. Tu dors bien.'),
  ], { si: job('boxe'), qui: role('rival', rancune) }),
  E('boxe_rival_hopital', 'Boxe', [24, 45], '{pnj}, {plien} de toujours, est à l’hôpital. Commotion après un combat. Les médecins parlent de fin de carrière.', [
    c('Aller {plui} rendre visite', { p: 25, bonheur: 2, pnj: { rancZero: 1, souv: 'Tu es venu{e} à l’hôpital quand {pil} est tombé{pe}.', w: 3 } }, 'Vous parlez deux heures. De vos combats, de vos pères, de la peur.'),
    c('Envoyer des fleurs', { p: 5 }, 'Une carte, trois mots. {pnj} la garde.'),
  ], { qui: role('rival', () => true, true) }),

  // ---------- Politique : le directeur de cabinet, le rival ----------
  E('dircab_fidele', 'Politique', [26, 75], '{pnj}, {plien}, a passé la nuit sur ton discours. Le matin, un ministre te propose de {ple} recruter.', [
    c('Garder {pnj} auprès de toi', { p: 8, pnj: { adm: 6 } }, '{pnj} reste. Tes discours gardent leur voix.'),
    c('Laisser partir {pnj}', { p: -4, karma: 2, pnj: { souv: 'Tu l’as laissé{pe} partir vers un meilleur poste.', w: 1 } }, 'Tu perds ta meilleure plume. Tu gagnes un allié au gouvernement.'),
  ], { si: job('politique'), qui: role('dircab') }),
  E('dircab_dossier', 'Politique', [26, 75], '{pnj}, {plien}, pose un dossier sur ton bureau : de quoi couler ton rival. Obtenu comment ? {Pil} préfère ne pas le dire.', [
    x('L’utiliser', 0.6, [{ karma: -6, repPro: 4, pnj: { adm: 5 } }, 'Ton rival se retire de la course. Personne ne remonte jusqu’à toi.'], [{ repPublic: -15, karma: -6, pnj: { ranc: 10, souv: 'Tu l’as laissé{pe} seul{pe} quand l’affaire du dossier a éclaté.', w: -3 } }, 'La presse découvre d’où vient le dossier. Tu accuses ton cabinet.'], { h: 'Illégal' }),
    c('Le brûler', { karma: 6, pnj: { souv: 'Tu as refusé d’utiliser le dossier.', w: 1 } }, '{pnj} regarde les feuilles brûler. « Tu le regretteras peut-être. »'),
  ], { si: job('politique'), qui: role('dircab') }),
  E('pol_rival_debat', 'Politique', [26, 75], '{pnj}, {plien}, te défie dans un débat télévisé. Deux heures, en direct, sans notes.', [
    x('Accepter', S('charisme', 0.25), [{ notoriete: 6, repPublic: 4, pnj: { jal: 10 } }, 'Ta réplique de la quarante-septième minute tourne en boucle. {pnj} sort par la porte de derrière.'], [{ repPublic: -5 }, 'Un trou de mémoire sur un chiffre. {pnj} n’en demandait pas tant.']),
    c('Refuser le débat', { repPublic: -2 }, '« Fuite », titre la presse. Tu as évité le piège, ou la chance.'),
  ], { si: job('politique'), qui: role('rival') }),
  E('pol_rival_alliance', 'Politique', [32, 75], '{pnj}, {plien} depuis des années, te propose une alliance pour la prochaine élection.', [
    c('Accepter', { p: 20, notoriete: 3, pnj: { rancZero: 1, souv: 'Vous avez fait alliance après des années de combat.', w: 2 } }, 'Vos électeurs n’y comprennent rien. Ensemble, vous êtes intouchables.'),
    c('Refuser', { p: -5 }, 'Tu préfères un ennemi qu’on connaît à un allié qu’on surveille.'),
  ], { si: job('politique'), qui: role('rival') }),

  // ---------- Entreprise : l'associé ----------
  E('asso_vision', 'Business', [22, 65], '{pnj}, {plien}, veut lever des fonds et grandir vite. Toi, tu voulais rester aux commandes.', [
    x('Lui faire confiance', 0.5, [{ money: 60000, p: 8, pnj: { adm: 6 } }, 'La levée réussit. Vous embauchez trente personnes en un an.'], [{ money: -30000, p: -6 }, 'Les investisseurs imposent leurs règles. Vous ne décidez plus de grand-chose.']),
    c('Imposer ta vision', { p: -12, pnj: { ranc: 10, souv: 'Tu as imposé ta vision contre la sienne.', w: -1 } }, 'La boîte reste petite et à vous. {pnj} parle moins aux réunions.'),
  ], { si: job('entrepreneur'), qui: role('associe') }),
  E('asso_depart', 'Business', [28, 70], '{pnj}, {plien}, veut se retirer. {Pil} te propose de racheter ses parts.', [
    c('Racheter ses parts', { money: -80000, p: 6, pnj: { souv: 'Tu as racheté ses parts au juste prix.', w: 1 } }, 'Tu es seul{e} aux commandes. {pnj} t’envoie une carte postale de Lisbonne.'),
    c('Faire entrer un fonds à sa place', { repPro: -2, p: -4 }, 'Le fonds arrive avec ses tableaux et ses objectifs trimestriels.'),
  ], { si: job('entrepreneur'), qui: role('associe') }),

  // ---------- Rap : le producteur, le rival ----------
  E('rap_prod_label', 'Rap', [17, 40], '{pnj}, {plien}, fait tous tes sons depuis le début. Un grand label veut te signer, sans {plui}.', [
    c('Exiger qu’{pil} vienne avec toi', { p: 15, pnj: { adm: 10, souv: 'Tu as refusé de signer sans {plui}.', w: 2 } }, 'Le label cède. Vous entrez dans le grand studio ensemble.'),
    c('Signer seul{e}', { money: 40000, p: -25, pnj: { ranc: 20, souv: 'Tu as signé en {ple} laissant derrière.', w: -3 } }, 'L’avance est énorme. {pnj} ne répond plus à tes messages.'),
  ], { si: job('rappeur'), qui: role('producteur') }),
  E('rap_rival_feat', 'Rap', [26, 55], 'Des années après vos piques, {pnj}, {plien}, te propose un featuring.', [
    c('Accepter', { notoriete: 8, p: 20, pnj: { rancZero: 1, souv: 'Vous avez fait un morceau ensemble après des années de clash.', w: 2 } }, 'Le morceau bat des records. Les réseaux n’en reviennent pas.'),
    c('Refuser', { p: -5 }, 'Certaines rivalités sont plus belles que les réconciliations.'),
  ], { si: job('rappeur'), qui: role('rival') }),

  // ---------- Cinéma : le réalisateur fétiche, le rival ----------
  E('cine_role_sur_mesure', 'Cinéma', [20, 60], '{pnj}, {plien}, t’écrit un rôle sur mesure. Un tout petit budget, et un an de ta vie.', [
    x('Accepter', 0.45, [{ notoriete: 10, renom: 6, p: 10, pnj: { souv: 'Tu as joué le rôle qu’{pil} avait écrit pour toi.', w: 2 } }, 'Le film fait le tour des festivals. On parle enfin de ton jeu.'], [{ bonheur: -4, p: 5 }, 'Le film sort dans trois salles. Vous en êtes fiers quand même.']),
    c('Préférer un gros film', { money: 60000, p: -10 }, 'Tu joues le méchant d’une suite à gros budget. {pnj} va voir le film, seul{pe}.'),
  ], { si: job('acteur'), qui: role('cineaste') }),
  E('cine_rival_role', 'Cinéma', [20, 60], '{pnj}, {plien}, a obtenu le rôle que tu voulais.', [
    c('Féliciter {pnj}', { p: 10, karma: 2 }, 'Un message sincère. {pil} te répond par un cœur, puis par un café.'),
    c('Glisser une rumeur à la presse', { p: -20, karma: -6, pnj: { ranc: 15, souv: 'Tu as lancé une rumeur sur {plui} pour un rôle.', w: -2 } }, 'La rumeur fait trois jours de bruit. Tout le milieu sait d’où elle vient.', { h: 'Coup bas' }),
  ], { si: job('acteur'), qui: role('rival') }),

  // ---------- Reconversions : entraîneur, producteur, réalisateur ----------
  E('coach_prodige', 'Sport', [30, 70], '{pnj}, {plien}, a dix-neuf ans. Un grand club étranger {ple} veut.', [
    c('Pousser {pnj} à partir', { p: 15, karma: 4, perf: -4, pnj: { adm: 10, souv: 'Tu l’as poussé{pe} à partir, même si ça affaiblissait ton équipe.', w: 2 } }, 'Ton équipe perd son meilleur élément. Ta carrière d’entraîneur{|e} gagne un nom.'),
    c('Convaincre {pnj} de rester', { p: -5, perf: 6 }, 'Encore une saison ensemble. {pnj} regarde souvent son téléphone.'),
  ], { si: job('entraineur'), qui: role('prodige') }),
  E('coach_president', 'Sport', [30, 70], '{pnj}, {plien}, veut des résultats. Sinon, ce sera ta tête.', [
    c('Jouer la sécurité', { perf: 4, p: 3 }, 'Des matchs nuls, des points, pas de rêve. Tu restes.'),
    x('Lancer les jeunes', 0.5, [{ renom: 5, perf: 6 }, 'Les gamins gagnent le derby. {pnj} fait semblant d’y avoir cru.'], [{ perf: -8, p: -10 }, 'Quatre défaites de suite. {pnj} commence à recevoir d’autres entraîneurs.']),
  ], { si: job('entraineur'), qui: role('president') }),
  E('prod_protege', 'Musique', [28, 70], '{pnj}, {plien}, est numéro un des ventes. Un concurrent lui propose le double de ton contrat.', [
    c('Lui rendre sa liberté', { p: 20, karma: 4, repPro: 3, pnj: { souv: 'Tu lui as rendu sa liberté quand {pil} est devenu{pe} une star.', w: 3 } }, '{pnj} part, puis te remercie dans chaque interview.'),
    c('Faire valoir le contrat', { money: 50000, p: -25, pnj: { ranc: 20, souv: 'Tu l’as retenu{pe} par son contrat.', w: -2 } }, 'Tu gagnes au tribunal. L’album suivant est le plus triste de sa carrière.'),
  ], { si: job('producteur'), qui: role('protege') }),
  E('real_muse', 'Cinéma', [28, 75], '{pnj}, {plien}, refuse de tourner la dernière scène. Toute l’équipe attend.', [
    c('Réécrire la scène avec {plui}', { p: 10, renom: 3 }, 'À deux heures du matin, la nouvelle scène est meilleure. Vous le savez tous les deux.'),
    c('Remplacer {pnj}', { money: -20000, p: -20, pnj: { ranc: 15, souv: 'Tu l’as remplacé{pe} à la fin du tournage.', w: -2 } }, 'Le film sort. Personne ne remarque le changement, sauf {pnj}.'),
  ], { si: job('realisateur'), qui: role('muse') }),
];
