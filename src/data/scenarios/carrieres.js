// V1.8 « Profondeur des carrières » : la fin d'une grande carrière n'est pas la fin du jeu.
// Après le palais : mémoires, conférences, fondation, conseil d'un industriel ou retour en politique.
// Entourage : chaque grande carrière a ses personnages (entraîneur, coéquipier, rival, directeur de cabinet, associé,
// producteur…), créés par entourage() dans engine/metiers.js. Ils reviennent d'une scène à l'autre et se souviennent.
import { E, c, x, suite, S, job, enf } from './outils.js';

// Personnes de l'entourage qui ont ce rôle (option : condition sur la personne, anciens collègues compris)
const role = (id, f = () => true, ex = false) => (s) => s.relations.filter((r) => r.vivant && r.role === id && (r.lien === 'collegue' || (ex && r.lien === 'excollegue')) && f(r));
const proche = (r) => r.rel >= 62;
const rancune = (r) => (r.sen?.ranc || 0) >= 10 || r.rel <= 30;
const sport = job('foot', 'basket');
const niv = (a, b = 9) => (s) => (s.carriere?.niveau ?? -1) >= a && s.carriere.niveau <= b;
const et = (...f) => (s) => f.every((g) => g(s));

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
  ], { qui: role('rival', (r) => r.de === 'boxe', true) }),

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

  // ---------- Scènes propres : basket ----------
  E('bk_dernier_tir', 'Basket', [18, 38], 'Match 5 des play-offs. Deux points de retard, quatre secondes. Le coach dessine l’action sur sa tablette : le ballon est pour toi.', [
    x('Prendre le tir à trois points', S('forme', 0.25), [{ notoriete: 10, perf: 8, renom: 4, bonheur: 10 }, 'Filet. La salle explose. Tes coéquipiers te portent jusqu’au vestiaire.'], [{ bonheur: -6, perf: -3 }, 'Le ballon tourne sur le cercle… et ressort. Le silence dure tout le trajet du retour.']),
    c('Feinter et servir le joueur seul dans le coin', { karma: 3, perf: 5, repPro: 3 }, 'Ton coéquipier marque. Le lendemain, les journaux parlent de ta passe, pas de son tir.'),
  ], { si: job('basket') }),
  E('bk_etranger', 'Basket', [19, 34], 'Un club de Chine t’offre trois fois ton salaire pour deux saisons. Loin de tout, et loin de l’équipe de France.', [
    c('Partir', { money: 90000, notoriete: -4, bonheur: -3, repPro: -2 }, 'Des salles pleines, des fans qui crient ton prénom mal prononcé, et des nuits très longues au téléphone.'),
    c('Rester pour jouer l’Euroligue', { perf: 4, repPro: 3 }, 'Moins d’argent, plus de grands matchs. Le sélectionneur l’a noté.'),
  ], { si: et(job('basket'), niv(1, 2)) }),
  E('bk_draft', 'Basket', [19, 26], 'Des recruteurs américains sont dans les tribunes depuis trois matchs. Ton agent parle de la draft.', [
    x('Te présenter à la draft', (s) => 0.15 + s.stats.forme / 400, [{ jobLvl: 1, notoriete: 20, money: 150000, bonheur: 15 }, 'Ton nom est appelé au premier tour. Tu montes sur l’estrade avec une casquette trop grande.'], [{ bonheur: -10, notoriete: 2 }, 'Personne n’appelle ton nom. Tu rentres en Europe avec une valise de questions.']),
    c('Attendre une saison de plus', { perf: 5 }, 'Encore un an pour progresser. Les recruteurs reviendront, ou pas.'),
  ], { si: et(job('basket'), niv(2, 2)) }),
  E('bk_selection', 'Basket', [20, 36], 'Convocation en équipe nationale pour le tournoi qualificatif. Ton club te supplie de rester te reposer.', [
    c('Rejoindre l’équipe nationale', { notoriete: 6, repPublic: 4, sante: -4, bonheur: 6 }, 'L’hymne, le maillot, une qualification arrachée de deux points. Ton club fait la tête.'),
    c('Écouter ton club', { repPublic: -4, perf: 4 }, 'Tu regardes le tournoi depuis ton canapé. Les commentaires sur toi sont durs.'),
  ], { si: et(job('basket'), niv(1)) }),

  // ---------- Scènes propres : boxe ----------
  E('bx_combine', 'Boxe', [19, 38], 'Un promoteur te propose une grosse bourse pour tomber au cinquième round. « Personne ne verra rien, tout le monde parie sur toi. »', [
    x('Accepter de tomber', 0.7, [{ money: 40000, karma: -10, repPro: -3 }, 'Tu tombes au cinquième. Tu rentres chez toi avec l’argent et un goût de sang qui ne part pas.'], [{ money: 40000, karma: -10, arrest: { motif: 'Corruption sportive', peine: [1, 2] } }, 'La fédération ouvre une enquête sur les paris. Le promoteur parle le premier.'], { h: 'Illégal' }),
    x('Refuser et gagner quand même', S('forme', 0.3), [{ notoriete: 8, money: 8000, karma: 4 }, 'KO au troisième. Le promoteur ne te regarde pas en quittant la salle.'], [{ sante: -10 }, 'Tu perds aux points. Au moins, tu as perdu pour de vrai.']),
  ], { si: et(job('boxe'), niv(1)) }),
  E('bx_salle_quartier', 'Boxe', [22, 45], 'La salle de boxe de ton quartier, celle où tout a commencé, va fermer. Il manque 20 000 € pour refaire le toit.', [
    c('Payer le toit', { money: -20000, karma: 8, repPublic: 5, bonheur: 5 }, 'Une plaque à ton nom au-dessus du ring. Le samedi, tu viens corriger la garde des gamins.'),
    c('Organiser un gala pour la sauver', { notoriete: 4, karma: 5, repPublic: 3 }, 'Tous les boxeurs du coin viennent. La salle est sauvée, et le quartier a fait la fête.'),
    c('Laisser faire', { bonheur: -3 }, 'Une salle de sport franchisée ouvre à la place. Il y a des écrans partout.'),
  ], { si: job('boxe') }),
  E('bx_las_vegas', 'Boxe', [22, 40], 'Las Vegas. Un combat pour le titre mondial, devant vingt mille personnes et des millions d’écrans. La bourse a six zéros.', [
    x('Monter sur le ring', (s) => 0.25 + s.stats.forme / 350, [{ jobLvl: 1, money: 600000, notoriete: 20, renom: 8, bonheur: 20 }, 'Champion{|ne} du monde. Tu lèves la ceinture et tu ne sens plus tes mains.'], [{ money: 250000, sante: -20, notoriete: 4 }, 'Arrêt de l’arbitre au neuvième round. Tu rentres plus riche, et la tête lourde pendant des semaines.']),
    c('Refuser : ce n’est pas encore le moment', { repPro: -4 }, 'Ton entourage ne comprend pas. Le titre part à un autre.'),
  ], { si: et(job('boxe'), niv(3, 3)) }),
  E('bx_regime', 'Boxe', [18, 40], 'Pesée dans dix jours, et tu as quatre kilos de trop. Ton préparateur propose une méthode « qui marche toujours ».', [
    c('Couper le poids à l’ancienne, sans eau', { sante: -8, perf: 3 }, 'Tu passes la pesée à cent grammes près. Le soir du combat, tes jambes sont en coton.'),
    c('Demander à combattre plus lourd', { perf: -2, karma: 2 }, 'L’adversaire accepte de monter. Tu donnes moins d’arguments à ton corps pour lâcher.'),
  ], { si: job('boxe') }),

  // ---------- Scènes propres : cinéma ----------
  E('cn_transformation', 'Cinéma', [20, 60], 'Un grand rôle t’attend, à condition de prendre quinze kilos et de te raser la tête.', [
    x('Te transformer', 0.45, [{ notoriete: 12, renom: 6, sante: -6, apparence: -4 }, 'Personne ne te reconnaît à l’écran. La critique parle de « métamorphose ».'], [{ sante: -6, apparence: -4 }, 'Le film est raté. Tu mets un an à retrouver ton corps.']),
    c('Refuser', { bonheur: 2 }, 'Le rôle part à quelqu’un d’autre, qui y gagne un prix.'),
  ], { si: et(job('acteur'), niv(1)) }),
  E('cn_festival', 'Cinéma', [20, 70], 'Ton film est en sélection dans un grand festival. Montée des marches, flashs, et ta mère qui t’appelle toutes les dix minutes.', [
    c('Profiter de chaque seconde', { bonheur: 10, notoriete: 6 }, 'Le film repart avec une mention. Tu gardes ton badge dans un tiroir pour toujours.'),
    c('Faire passer un message sur les marches', { notoriete: 10, repPublic: 4, repPro: -3 }, 'Ta pancarte fait le tour du monde. Certains producteurs n’oublieront pas.'),
  ], { si: et(job('acteur', 'realisateur'), niv(1)) }),
  E('cn_tournage_temoin', 'Cinéma', [18, 65], 'Sur le tournage, une jeune comédienne sort en pleurs de la loge du réalisateur. Elle te demande de ne rien dire.', [
    c('L’aider à porter plainte', { karma: 10, repPublic: 6, repPro: -6 }, 'L’affaire fait la une. Des portes se ferment pour toi, d’autres s’ouvrent pour elle.'),
    c('Lui donner le numéro d’une association', { karma: 4 }, 'Tu respectes son choix. Tu restes à côté d’elle à chaque pause.'),
    c('Faire comme si tu n’avais rien vu', { karma: -6, bonheur: -4 }, 'Le tournage se termine dans les temps. Tu dors mal.'),
  ], { si: job('acteur') }),
  E('cn_serie', 'Cinéma', [22, 60], 'Une plateforme te propose le rôle principal d’une série : six saisons, beaucoup d’argent, et le risque d’être ce personnage à vie.', [
    c('Signer pour la série', { money: 120000, notoriete: 12, renom: -2 }, 'On t’appelle par le nom de ton personnage dans la rue. Les chèques arrivent.'),
    c('Rester au cinéma', { renom: 3, perf: 3 }, 'Tu choisis les rôles qui font peur. Moins d’argent, plus de fierté.'),
  ], { si: et(job('acteur'), niv(1, 2)) }),

  // ---------- Scènes propres : métiers de reconversion ----------
  E('co_vestiaire', 'Sport', [30, 70], 'Les cadres du vestiaire ne t’écoutent plus. L’un d’eux a liké un message qui demande ton départ.', [
    c('L’écarter du groupe', { perf: 4, repPro: -2 }, 'Le vestiaire comprend qui décide. L’ambiance est glaciale, les résultats suivent.'),
    c('Lui donner le brassard', { perf: 3, charisme: 2 }, 'Pari risqué : il se sent responsable, et le groupe se resserre.'),
    c('Démissionner', { job: null, bonheur: -6, repPro: 2 }, 'Tu pars la tête haute. Le club enchaîne trois entraîneurs dans l’année.'),
  ], { si: job('entraineur') }),
  E('co_selection', 'Sport', [38, 70], 'La fédération t’appelle. Le poste de sélectionneur national est libre.', [
    x('Accepter', 0.6, [{ jobLvl: 1, notoriete: 15, renom: 6, bonheur: 10 }, 'Première liste, première conférence de presse : soixante millions de sélectionneurs te regardent.'], [{ notoriete: 5, bonheur: -6 }, 'Deux défaites en amical. La fédération choisit finalement quelqu’un d’autre.']),
    c('Rester en club', { perf: 4 }, 'Le quotidien du terrain te manquerait trop.'),
  ], { si: et(job('entraineur'), niv(2, 2)) }),
  E('co_agent_commission', 'Sport', [30, 70], 'Un agent te propose une commission sur chaque joueur que tu fais recruter par ton club.', [
    x('Accepter', 0.75, [{ money: 50000, karma: -8, repPro: -2 }, 'Trois recrues médiocres dans l’été. Ton compte, lui, se porte bien.'], [{ karma: -8, repPro: -8, job: null, arrest: { motif: 'Corruption privée', peine: [1, 2] } }, 'La brigade financière remonte les virements de l’agent. Le club te licencie le jour même.'], { h: 'Illégal' }),
    c('Refuser et prévenir le club', { karma: 5, repPro: 3 }, 'L’agent est interdit de stade. Les autres agents t’évitent.'),
  ], { si: job('entraineur') }),
  E('pr_sample', 'Musique', [24, 70], 'Ton plus gros tube repose sur un sample que tu n’as jamais déclaré. Les ayants droit viennent de s’en rendre compte.', [
    c('Négocier à l’amiable', { money: -40000, repPro: -1 }, 'Tu rends la moitié des droits. Le morceau continue de tourner.'),
    x('Plaider la coïncidence', 0.35, [{ repPro: 2 }, 'Le juge n’entend pas la ressemblance. Tu as eu de la chance.'], [{ money: -120000, repPro: -5 }, 'L’expert musical te démonte en dix minutes. Dommages et intérêts record.']),
  ], { si: job('producteur') }),
  E('pr_major', 'Musique', [28, 75], 'Une major veut racheter ton catalogue. Une somme énorme, et tes artistes n’auraient plus leur mot à dire.', [
    c('Vendre', { money: 400000, repPro: -6, karma: -3 }, 'Tu deviens riche en une signature. Deux de tes artistes ne te parlent plus.'),
    c('Garder ton indépendance', { repPro: 6, renom: 4 }, 'Tu restes petit, libre, et respecté.'),
  ], { si: et(job('producteur'), niv(2)) }),
  E('pr_beat_vole', 'Musique', [22, 70], 'Une star internationale vient de sortir un single construit sur un de tes beats. Personne ne t’a demandé ton avis.', [
    c('Les attaquer en justice', { money: 60000, repPro: 4, notoriete: 4 }, 'Accord trouvé avant le procès. Ton nom apparaît enfin dans les crédits.'),
    c('Le prendre comme une carte de visite', { notoriete: 6 }, 'Les commandes affluent : tout le monde veut « le son du single ».'),
  ], { si: job('producteur') }),
  E('re_final_cut', 'Cinéma', [28, 75], 'Le producteur veut couper vingt minutes de ton film et changer la fin « pour le public ».', [
    c('Céder', { money: 30000, renom: -3 }, 'Le film marche. Tu ne le regardes jamais en entier.'),
    c('Retirer ton nom du générique', { renom: 4, repPro: -4, money: -10000 }, 'Le film sort sous pseudonyme. Ta version circule sous le manteau, et devient culte.'),
    x('Te battre jusqu’au bout', 0.4, [{ renom: 6, repPro: 2 }, 'Le producteur cède à la dernière minute. Ta fin reste.'], [{ repPro: -6, perf: -6 }, 'On te retire le montage. Ta réputation de « difficile » te suit.']),
  ], { si: job('realisateur') }),
  E('re_budget', 'Cinéma', [26, 75], 'Le tournage a trois semaines de retard et le budget explose. L’assureur menace de tout arrêter.', [
    c('Couper des scènes', { perf: 3 }, 'Tu sacrifies tes plus belles idées. Le film sort à l’heure.'),
    c('Mettre ton propre argent', { money: -50000, renom: 3 }, 'Tu hypothèques ta tranquillité. Le film est entier.'),
  ], { si: job('realisateur') }),
  E('re_premier_long', 'Cinéma', [26, 70], 'Une productrice a vu tes séries. Elle te propose de réaliser ton premier long métrage.', [
    x('Te lancer', S('art', 0.3), [{ jobLvl: 1, notoriete: 8, renom: 5 }, 'Le film fait salle comble en avant-première. Tu passes au long.'], [{ money: -20000, bonheur: -5 }, 'Le film passe inaperçu. Tu retournes aux séries, un peu plus sage.']),
    c('Attendre un meilleur scénario', { art: 2 }, 'Tu écris la nuit. Ce sera pour plus tard.'),
  ], { si: et(job('realisateur'), niv(1, 1)) }),
  E('cs_gaffe', 'Médias', [30, 75], 'En direct, une phrase t’échappe. Le plateau se fige. Sur les réseaux, l’extrait tourne déjà.', [
    c('T’excuser à l’antenne', { repPublic: -2, karma: 2 }, 'Excuses sobres, le soir même. La polémique dure deux jours.'),
    c('Assumer et doubler la mise', { notoriete: 8, repPublic: -8 }, 'Les audiences montent. Les annonceurs, eux, commencent à hésiter.'),
  ], { si: job('consultant') }),
  E('cs_concurrence', 'Médias', [30, 75], 'Une chaîne concurrente t’offre ta propre émission, en première partie de soirée.', [
    x('Partir', 0.5, [{ jobLvl: 1, money: 30000, notoriete: 10 }, 'Ton émission trouve son public dès la troisième semaine.'], [{ notoriete: -4, bonheur: -6 }, 'Audiences catastrophiques. L’émission est arrêtée au bout de six numéros.']),
    c('Rester fidèle', { repPro: 4, perf: 4 }, 'Ta chaîne te remercie avec une augmentation et un meilleur créneau.'),
  ], { si: et(job('consultant'), niv(0, 1)) }),
  E('cs_invite', 'Médias', [30, 75], 'Ton invité du soir craque en direct : il raconte une dépression dont il n’a jamais parlé.', [
    c('Laisser le silence durer', { karma: 4, repPublic: 4 }, 'Une minute sans un mot à l’antenne. Des milliers de messages arrivent le lendemain.'),
    c('Enchaîner vite sur la suite', { perf: 2 }, 'L’émission reste dans les temps. Ton invité ne revient jamais.'),
  ], { si: job('consultant') }),
  E('cs_plume', 'Médias', [32, 75], 'Un éditeur te propose d’écrire un livre sur les coulisses de ton métier. Il veut des noms.', [
    c('Tout raconter', { money: 60000, notoriete: 6, repPro: -8 }, 'Le livre se vend très bien. On ne t’invite plus à certains dîners.'),
    c('Écrire sans balancer', { money: 15000, repPro: 2 }, 'Un livre honnête, qui se vend honnêtement.'),
  ], { si: job('consultant') }),

  // ---------- Fins et reconversions ----------
  suite('sp_retour', 'Sport', (s) => `Cela fait ${s.tmp.ans > 1 ? `${s.tmp.ans} ans` : 'un an'} que tu as raccroché. Un club de deuxième division t’appelle : il lui manque une âme dans le vestiaire, et un nom sur l’affiche.`, [
    x('Revenir', (s) => 0.2 + s.stats.forme / 250, [(s) => ({ job: s.tmp.sport || 'foot', jobLvl: 1, notoriete: 8, bonheur: 10 }), 'Le stade se lève à ton entrée. Tu marques au troisième match, et tu pleures comme à dix-sept ans.'], [{ sante: -10, bonheur: -8, repPublic: -3 }, 'Claquage à la première séance. Tu rentres chez toi avant d’avoir porté le maillot.']),
    c('Rester à la retraite', { bonheur: 3 }, 'Tu regardes le match du canapé. C’est très bien, le canapé.'),
  ], (s) => !s.carriere && s.age < 42),
  E('art_adieu', 'Carrière', [36, 75], 'Tu remplis encore les salles, mais tu sens que la meilleure façon de rester grand{e}, c’est peut-être de partir avant qu’on te le demande.', [
    c('Faire tes adieux en beauté', (s) => ({ graine: { id: 'art_retour', min: 3, max: 6, data: { art: s.carriere?.id || '' } }, job: null, money: 150000, notoriete: 8, bonheur: 10, repPublic: 4 }), 'Dernier soir, dernière salle. Le public ne veut pas partir, toi non plus.'),
    c('Continuer tant que le public est là', { bonheur: 1 }, 'Tu repousses la question. Le public, lui, ne pose pas de question.'),
  ], { si: et(job('rappeur', 'acteur'), niv(2)) }),
  suite('art_retour', 'Retour', 'Tes adieux remontent à {ans} ans. Les plateformes te supplient, les fans aussi : « Un dernier. »', [
    x('Revenir', 0.5, [(s) => ({ job: s.tmp.art || 'rappeur', notoriete: 30, money: 80000, bonheur: 10 }), 'Le retour fait la une. Certains crient au génie, d’autres à l’argent. Les salles sont pleines.'], [(s) => ({ job: s.tmp.art || 'rappeur', notoriete: 15, repPublic: -4, bonheur: -6 }), 'Le retour de trop. Les critiques parlent d’un musée qui rouvre pour rien.']),
    c('Rester une légende', { repPublic: 3, bonheur: 3 }, 'Tu refuses. Ton silence vaut plus cher que n’importe quel contrat.'),
  ], (s) => !s.carriere),
  E('biz_politique', 'Politique', [36, 65], 'Le maire sortant ne se représente pas. Plusieurs élus viennent te voir : ta réussite parle pour toi, ils veulent que tu mènes la liste.', [
    x('Mener la liste', (s) => 0.25 + s.stats.charisme / 300 + ((s.rep?.public ?? 50) - 50) / 200, [{ job: 'politique', jobLvl: 1, notoriete: 8, bonheur: 10 }, 'Élu{e} maire au second tour. Tu confies les clés de ton entreprise à ton bras droit.'], [{ repPublic: -2, bonheur: -5 }, 'Battu{e} de peu. Tes salariés sont soulagés de te garder.']),
    x('Être simple colistier', 0.7, [{ job: 'politique', notoriete: 3 }, 'Te voilà {conseiller|conseillère} municipal{|e}. Tu apprends le métier par le bas.'], [{ bonheur: -2 }, 'La liste perd. Tu retournes à ton bureau avec une expérience de plus.']),
    c('Rester à la tête de ton entreprise', { bonheur: 1 }, 'La politique attendra. Ou pas.'),
  ], { si: et(job('entrepreneur'), niv(1)) }),
  E('biz_succession', 'Business', [58, 80], 'Ton entreprise a vieilli avec toi. {pnj}, {plien}, connaît chaque bureau depuis l’enfance.', [
    c('Transmettre l’entreprise à {pnj}', { job: null, bonheur: 6, p: 15, pnj: { adm: 10, souv: 'Tu lui as transmis ton entreprise.', w: 3 } }, 'Tu lui donnes les clés un lundi matin. Tu passes « juste dire bonjour » tous les jours pendant un mois.'),
    c('Vendre au plus offrant', (s) => ({ job: null, money: [250000, 900000, 3500000, 15000000, 40000000][s.carriere?.niveau || 0], pnj: { rel: -6 } }), 'Une signature, un chèque, et le silence. Ton nom reste sur la façade quelques mois.'),
    c('Rester aux commandes jusqu’au bout', { bonheur: 2, perf: 3 }, 'Tant que tu peux monter l’escalier, tu le montes.'),
  ], { si: job('entrepreneur'), qui: enf(22, 60) }),

  // ---------- Investissement (sportif reconverti) ----------
  E('inv_pitch', 'Business', [28, 75], 'Deux dossiers sur ton bureau. Une appli de rencontres brillante, et une petite usine de batteries qui ne fait rêver personne.', [
    x('Miser sur l’appli', 0.3, [{ money: 200000, notoriete: 4 }, 'Rachetée par un géant deux ans plus tard. Ta mise est multipliée par huit.'], [{ money: -50000 }, 'Les utilisateurs partent aussi vite qu’ils sont venus.']),
    x('Miser sur les batteries', 0.55, [{ money: 120000, karma: 3, renom: 4 }, 'L’usine devient fournisseur de trois constructeurs. Personne n’en parle, et ça te va.'], [{ money: -30000 }, 'Un concurrent asiatique casse les prix. L’usine ferme.']),
  ], { si: job('investisseur') }),
  E('inv_bulle', 'Business', [28, 75], 'Tout le monde s’arrache la même start-up. Sa valeur a triplé en six mois. Tes parts valent une fortune, sur le papier.', [
    c('Vendre maintenant', { money: 150000, repPro: -2 }, 'Six mois plus tard, la start-up s’effondre. On te traite de génie.'),
    x('Garder et attendre plus', 0.35, [{ money: 400000 }, 'Elle double encore. Tu vends enfin, en tremblant.'], [{ money: -80000, bonheur: -6 }, 'La bulle éclate un mardi. Tes parts ne valent plus rien.']),
  ], { si: job('investisseur') }),
  E('inv_fraude', 'Business', [28, 75], '{pnj}, {plien}, gonfle ses chiffres de vente avant la prochaine levée de fonds. Tu es la seule personne à avoir vu les vrais.', [
    c('Le signaler aux autres investisseurs', { karma: 8, money: -60000, repPro: 4, p: -30, pnj: { ranc: 20, souv: 'Tu as révélé ses faux chiffres.', w: -3 } }, 'La levée est annulée. Tu perds ta mise, pas ton nom.'),
    x('Te taire et revendre tes parts avant', 0.6, [{ money: 200000, karma: -8 }, 'Tu sors au bon moment. Six mois plus tard, la fraude éclate. Tu n’y étais déjà plus.'], [{ money: 100000, karma: -8, repPro: -10, arrest: { motif: 'Délit d’initié', peine: [1, 3] } }, 'Les enquêteurs remontent la date de ta revente. Le juge n’aime pas les coïncidences.'], { h: 'Illégal' }),
  ], { si: job('investisseur'), qui: role('fondateur') }),
  E('inv_fonds', 'Business', [32, 75], 'Des banques te proposent de lever ton propre fonds. Deux cents millions, ton nom sur la porte, et des comptes à rendre.', [
    x('Lever le fonds', S('intel', 0.3), [{ jobLvl: 1, notoriete: 6, money: 100000 }, 'Le fonds est bouclé en trois mois. Ton ancien coach t’appelle pour te féliciter.'], [{ repPro: -3, bonheur: -4 }, 'Les banques se retirent après un mauvais trimestre.']),
    c('Rester libre, avec ton propre argent', { bonheur: 3 }, 'Tu continues à signer seul{e}. Plus petit, plus libre.'),
  ], { si: et(job('investisseur'), niv(1, 2)) }),
];
