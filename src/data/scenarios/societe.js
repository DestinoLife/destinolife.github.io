// Santé, rencontres, citoyenneté et petits moments du quotidien.
import { E, c, x, S, annee, ami, conj, seul, salarie, loge, voiture, st } from './outils.js';

const femme = (s) => s.id.genre === 'f';
const homme = (s) => s.id.genre === 'h';

export const SOCIETE = [
  // ---------- Santé ----------
  E('san_boule', 'Santé', [30, 70], 'Sous la douche, tu sens une petite boule. Tu la cherches encore. Elle est toujours là.', [
    x('Consulter dès demain', 0.8, [{ bonheur: 5, sante: 2 }, 'Un kyste, bénin. Tu pleures de soulagement sur le parking.'], [{ sante: -8, bonheur: -6 }, 'Prise à temps. Le traitement est lourd, mais le médecin sourit : « Vous avez bien fait. »']),
    c('Attendre de voir', { bonheur: -9, sante: -6 }, 'Trois mois d’angoisse avant de pousser la porte du cabinet.'),
  ]),
  E('san_depistage', 'Santé', [50, 74], 'Pour tes 50 ans passés, la Sécu t’envoie un cadeau : un kit de dépistage à faire aux toilettes.', [
    x('Le faire', 0.9, [{ sante: 3, bonheur: 2 }, 'Tout va bien. Rendez-vous dans deux ans, même endroit.'], [{ sante: 5, bonheur: -3 }, 'Un polype retiré à temps. Cinq minutes gênantes t’ont sauvé la vie.']),
    c('Le poser derrière la porte', { sante: -2 }, 'Il y est encore. Avec celui d’il y a deux ans.'),
  ], { an: 2009 }),
  E('san_dos', 'Santé', [32, 75], 'Tu as ramassé une chaussette. Une seule. Ton dos a décidé que c’était fini.', [
    c('Kiné et exercices', { money: -80, sante: 6, forme: 3 }, 'Tu fais la planche tous les matins. Tu détestes la planche.'),
    c('Rester au lit trois semaines', { sante: -5, forme: -5, bonheur: -3 }, 'C’était exactement ce qu’il ne fallait pas faire.'),
    x('Le rebouteux de ta tante', 0.4, [{ sante: 5, bonheur: 3 }, 'Un craquement, un mot en patois, et tu remarches. Tu ne poses pas de questions.'], [{ sante: -7, money: -60 }, 'Un craquement. Le mauvais.']),
  ]),
  E('san_menopause', 'Santé', [46, 56], 'Bouffées de chaleur, nuits blanches, larmes devant la météo. Ton médecin hausse les épaules : « C’est l’âge. »', [
    c('Changer de médecin', { sante: 7, bonheur: 7 }, 'La nouvelle t’écoute quarante minutes. Il existait des solutions. Depuis longtemps.'),
    c('En parler sans gêne autour de toi', { charisme: 3, bonheur: 5, karma: 2 }, 'Au bureau, quatre ventilateurs apparaissent en une semaine.'),
    c('Serrer les dents', { bonheur: -7, sante: -2 }, 'Comme ta mère. Qui te dit au téléphone : « Surtout, ne fais pas comme moi. »'),
  ], { si: femme }),
  E('san_prostate', 'Santé', [52, 78], 'Tu te lèves cinq fois par nuit. Tu connais par cœur les bruits de la maison à 4 heures.', [
    c('En parler au médecin', { sante: 6, bonheur: 4 }, 'Deux questions gênantes, un traitement simple. Tu dors.'),
    c('Boire moins le soir', { sante: 1 }, 'Quatre fois par nuit.'),
    c('N’en parler à personne', { sante: -7, bonheur: -3 }, 'Tous tes amis ont le même problème. Aucun n’ose le dire.'),
  ], { si: homme }),
  E('san_depression', 'Santé', [18, 80], 'Tu ne sais plus à quand remonte la dernière douche. Les messages s’accumulent. Tu ne ressens rien, et c’est ça le pire.', [
    c('Appeler quelqu’un, même sans savoir quoi dire', { bonheur: 14, rel: { lien: 'ami', d: 6 } }, '« J’arrive. » Il a juste fait des pâtes et ouvert les volets.'),
    c('Voir un médecin', { money: -60, bonheur: 16, sante: 4 }, 'Un mot sur la maladie, un traitement, un suivi. La couleur revient par petits bouts.'),
    c('Attendre que ça passe', { bonheur: -6, sante: -5 }, 'Ça ne passe pas tout seul. C’est une maladie, pas un caractère.'),
  ], { si: (s) => st(s, 'bonheur') < 32, w: 2 }),
  E('san_arret_tabac', 'Santé', [25, 75], 'Deux étages, et tu t’arrêtes pour tousser. Le paquet vide te regarde. Cette fois, tu arrêtes de fumer.', [
    x('Net, sans aide', 0.25, [{ sante: 12, unflag: 'fumeur', bonheur: 3 }, 'Un an. Les fraises ont un goût. Les escaliers sont plus courts.'], [{ bonheur: -5 }, 'Onze jours. Puis un mariage.']),
    x('Avec un tabacologue', 0.6, [{ sante: 12, unflag: 'fumeur', bonheur: 5 }, 'Patchs, rechute, re-patchs. Puis plus rien. Libre.'], [{ sante: 2 }, 'Tu es passé{e} de vingt à six par jour. C’est un début.'], { cout: 90 }),
    c('Lundi prochain', { sante: -4 }, 'Quel lundi, tu n’as pas précisé.'),
  ], { si: (s) => !!s.flags.fumeur, multi: 1 }),
  E('san_verre', 'Santé', [30, 75], 'En sortant le verre à recycler, tu comptes les bouteilles. Tu recomptes. Le voisin te dit bonjour, tu caches le sac.', [
    c('Arrêter un mois, pour voir', { sante: 7, bonheur: 3 }, 'Les dix premiers jours sont longs. Au trentième, tu ne recommences pas.'),
    c('Pousser la porte d’un groupe de parole', { sante: 8, bonheur: 7, karma: 2 }, 'Au troisième rang, ton ancien proviseur. Il te fait un signe de tête.'),
    c('Changer de poubelle', { sante: -7, bonheur: -4 }, 'Celle d’en face est plus discrète.'),
  ]),
  E('san_don_sang', 'Santé', [18, 70], 'Collecte de sang au gymnase. On manque de ton groupe. Les aiguilles, ce n’est pas ton truc.', [
    c('Y aller quand même', { karma: 7, bonheur: 4 }, 'Tu tournes de l’œil. Puis tu manges trois sandwichs. Trois vies sauvées, peut-être.'),
    c('T’inscrire aussi pour la moelle osseuse', { karma: 9, bonheur: 3 }, 'On t’explique : une chance sur un million d’être appelé{e}.'),
    c('« La prochaine fois »', { karma: -1 }, 'C’est ce que disait l’affiche de l’an dernier.'),
  ]),
  E('san_greffe_rein', 'Santé', [24, 68], '{pnj} a besoin d’un rein. Les tests tombent : tu es compatible.', [
    c('Donner', { karma: 22, sante: -9, p: 40, bonheur: 8 }, 'Deux chambres voisines, deux cicatrices jumelles. Vous fêtez désormais le même anniversaire.'),
    c('Dire non, et l’assumer', { p: -6, bonheur: -9 }, 'C’est ton droit. {pnj} le sait et te le dit. Ça n’aide pas à dormir.'),
    c('Demander du temps', { bonheur: -4, p: -2 }, 'Un donneur est trouvé entre-temps. Vous n’en reparlez jamais vraiment.'),
  ], { qui: (s) => s.relations.filter((r) => r.vivant && ['fratrie', 'ami', 'conjoint'].includes(r.lien) && r.age >= 18 && r.age < 70 && r.rel >= 45), w: 0.4, an: 1975 }),
  E('san_urgences', 'Santé', [20, 85], 'Urgences, 2 heures du matin, onze heures d’attente. À côté de toi, un homme serre une horloge dans ses bras.', [
    c('Lui demander pourquoi', { bonheur: 6, karma: 2 }, 'C’est l’horloge de sa femme. Elle est derrière la porte. Vous attendez ensemble.'),
    c('Distribuer les cafés de la machine', { money: -12, karma: 5, bonheur: 4 }, 'La salle entière se met à parler. Une infirmière t’embrasse.'),
    c('Rentrer chez toi', { sante: -6 }, 'Mauvaise idée. Tu reviens le lendemain, au même siège.'),
  ]),
  E('san_marathon', 'Sport', [24, 66], 'Par défi, tu as dit « je cours un marathon » devant douze témoins. C’est dans six mois.', [
    x('T’entraîner sérieusement', (s) => 0.4 + st(s, 'forme') / 180, [{ forme: 14, sante: 6, bonheur: 13, reputation: 3 }, '42,195 km. Tu pleures à partir du 30e et tu souris à partir du 42e.'], [{ forme: 8, sante: -4, bonheur: 3 }, 'Abandon au 33e. Le public te porte quand même. Tu recommenceras.']),
    c('Négocier un 5 km déguisé{e} en banane', { forme: 3, bonheur: 8 }, 'Tu finis derrière un ananas. Mais devant une poussette.'),
    c('Te faire porter pâle', { reputation: -4, bonheur: -2 }, 'Les douze témoins ont bonne mémoire.'),
  ]),
  E('san_sourd', 'Santé', [48, 88], 'On te dit que tu fais répéter. « Que je fais quoi ? »', [
    c('Faire un test et t’équiper', { money: -300, sante: 4, bonheur: 7 }, 'Les oiseaux. Tu avais oublié qu’il y avait des oiseaux.'),
    c('Accuser les gens de marmonner', { bonheur: -3, rel: { lien: 'partenaire', d: -4 } }, 'Tout le monde marmonne, c’est une épidémie.'),
    c('En profiter', { bonheur: 5 }, 'Tu n’entends plus du tout quand on parle de vaisselle.'),
  ]),
  // ---------- Amitié ----------
  E('ami_perdu_vue', 'Amitié', [30, 75], 'Tu réalises que tu n’as pas parlé à {pnj} depuis quatorze mois. Aucune dispute. Juste la vie.', [
    c('Appeler maintenant, sans raison', { p: 16, bonheur: 7 }, 'Deux heures dix. Comme si on avait mis le film sur pause.'),
    c('Envoyer « Il faut qu’on se voie ! »', { p: 2 }, '« Carrément ! » Vous savez tous les deux ce que ça veut dire.'),
    c('Attendre son appel', { p: -10 }, '{pnj} attend le tien.'),
  ], { qui: ami }),
  E('ami_verite', 'Amitié', [22, 70], '{pnj} va épouser quelqu’un que personne ne supporte, et te demande en face ce que tu en penses.', [
    x('Dire la vérité', 0.5, [{ p: 12, karma: 3 }, 'Long silence. « Merci. Tu es la seule personne à avoir osé. » Le mariage est reporté.'], [{ p: -22, bonheur: -5 }, 'Tu n’es plus sur la liste des invités.']),
    c('« Si tu es bien, je suis bien »', { p: 5 }, 'Trois ans plus tard : « Pourquoi tu ne m’as rien dit ? »'),
  ], { qui: ami }),
  E('ami_malade', 'Amitié', [28, 78], '{pnj} a un cancer. « Surtout, ne me parle pas comme si j’étais déjà mort{pe}. »', [
    c('Venir à chaque chimio avec des films idiots', { p: 24, karma: 9, bonheur: -2 }, 'Les infirmières demandent le programme de la semaine.'),
    c('Envoyer des messages maladroits', { p: 6, karma: 2 }, 'Maladroits, mais tous les jours. C’est ça qui comptait.'),
    c('Disparaître par peur', { p: -28, karma: -7, bonheur: -8 }, '{Pil} guérit. Votre amitié, non.'),
  ], { qui: ami, w: 0.7 }),
  E('ami_argent_resto', 'Amitié', [22, 65], 'Au restaurant, {pnj} propose de diviser par six. Tu as pris une salade. Les cinq autres, du homard.', [
    c('Payer en silence', { money: -78, bonheur: -3 }, 'La salade la plus chère de ta vie.'),
    c('Dire en riant : « Moi, c’était la laitue »', { charisme: 3, bonheur: 3 }, 'Tout le monde rit, et quelqu’un avoue qu’il n’osait jamais le dire.'),
    c('Commander un deuxième homard', { money: -78, bonheur: 7 }, 'Tant qu’à faire.'),
  ], { qui: ami }),
  E('ami_colere_politique', 'Amitié', [22, 75], '{pnj} partage une vidéo complotiste. La lune serait creuse. Et louée.', [
    c('Vérifier les sources ensemble', { p: 8, karma: 3, intel: 2 }, 'À la quatrième vidéo, {pil} rit. À la cinquième, {pil} a honte.'),
    c('L’humilier en public', { p: -18 }, 'Tu as raison. {Pil} s’enferme avec ceux qui ne le disent pas.'),
    c('Demander le montant du loyer', { p: 4, bonheur: 5 }, '« Pour la lune ? Charges comprises ? »'),
  ], { qui: ami, an: 2010 }),
  E('ami_groupe_fini', 'Amitié', [28, 60], 'La bande ne part plus ensemble. Enfants, mutations, fatigue. Cette année, la maison de vacances est restée vide.', [
    c('Fixer un week-end sacré par an', { bonheur: 9, rel: { lien: 'ami', d: 8 } }, 'Même lit superposé, même playlist. Les genoux craquent.'),
    c('Te faire de nouveaux amis', { bonheur: 5, charisme: 2, addRel: { lien: 'ami', rel: 60 } }, 'Au cours de poterie, vous êtes tous nuls. C’est parfait.'),
    c('Regarder les anciennes photos', { bonheur: -4 }, 'On ne savait pas que c’était la dernière fois.'),
  ]),
  // ---------- Rue, ville, hasard ----------
  E('soc_train_lettre', 'Vie', [18, 85], 'Dans le train, quelqu’un a oublié un carnet sur le siège. Dernière phrase : « Si on me lit, c’est que j’ai osé. »', [
    c('Écrire une réponse et le laisser là', { bonheur: 7, art: 3 }, 'Trois ans plus tard, tu retrouves ton écriture dans un vrai livre. Page 112.'),
    c('Retrouver son propriétaire', { karma: 6, bonheur: 5 }, 'Une femme de 70 ans, rouge de honte et de joie.'),
    c('Le lire en entier et le garder', { karma: -3, bonheur: 2 }, 'C’est magnifique. Et ce n’est pas à toi.'),
  ]),
  E('soc_agression_metro', 'Rue', [16, 80], 'Dans la rame, deux hommes collent une étudiante contre la porte. Elle cherche un regard.', [
    c('« Salut ! Ça fait longtemps ! »', { karma: 9, charisme: 4 }, 'Tu fais semblant de la connaître. Elle comprend aussitôt. Vous descendez ensemble.'),
    x('T’interposer', S('forme', 0.35), [{ karma: 10, reputation: 5 }, 'Ils descendent. Toute la rame te regarde, un peu honteuse.'], [{ karma: 10, sante: -10 }, 'Un coup de poing. Mais elle a pu partir.']),
    c('Tirer le signal et prévenir les agents', { karma: 7 }, 'Ils sont interpellés à la station suivante.'),
    c('Monter le son de ta musique', { karma: -8, bonheur: -7 }, 'Tu revois ses yeux longtemps.'),
  ]),
  E('soc_enfant_seul', 'Rue', [18, 85], 'Minuit passé. Une petite fille en pyjama est assise à l’arrêt de bus. Elle attend « que maman ait fini de dormir ».', [
    c('Rester avec elle et appeler le 17', { karma: 11, bonheur: 1 }, 'La mère était en malaise diabétique. Les secours arrivent à temps. Grâce à une petite fille en pyjama.'),
    c('La ramener chez elle', { karma: 8, bonheur: -2 }, 'La porte est ouverte. Sa mère est au sol, vivante. Tu appelles les secours en lui tenant la main.'),
  ]),
  E('soc_manif', 'Vie', [17, 80], 'Un million de personnes dans la rue contre une réforme. Ton voisin te tend une pancarte en trop.', [
    c('Marcher', { karma: 3, bonheur: 5, reputation: 2 }, 'Huit kilomètres, une fanfare, une grand-mère qui connaît tous les slogans depuis 1968.'),
    c('Rester chez toi', {}, 'Tu les entends passer. La pancarte sert à caler une porte.'),
    x('Aller en tête de cortège', 0.6, [{ reputation: 5, bonheur: 3 }, 'Du gaz, des chants, des inconnus qui te rincent les yeux.'], [{ sante: -7, bonheur: -4 }, 'Un palet dans la jambe. Tu ne l’avais même pas vu partir.']),
  ]),
  E('soc_vote', 'Vie', [18, 90], 'Dimanche d’élection. Il manque un assesseur au bureau de vote. La présidente te regarde avec espoir.', [
    c('Rester toute la journée', { karma: 5, bonheur: 3, charisme: 1 }, '« A voté ! » 612 fois. Un monsieur de 99 ans met sa cravate pour venir.'),
    c('Voter et filer', { karma: 1 }, 'Ton devoir est fait, le poulet attend.'),
    c('Ne pas voter', { karma: -1 }, 'Ton candidat perd de onze voix dans la commune.'),
  ], { si: (s) => ['ne_france', 'naturalise'].includes(s.id.statut) }),
  E('soc_accident_fuite', 'Route', [18, 85], 'Sur une route de campagne, une moto est couchée dans le fossé. Aucune autre voiture. Il pleut.', [
    c('T’arrêter', { karma: 11, sante: -1, comp: { soin: 20 } }, 'Tu lui parles jusqu’aux secours. Il s’appelle Marc. Il t’enverra une photo de son fils chaque année.'),
    c('Appeler sans t’arrêter', { karma: 2, bonheur: -4 }, 'Les secours mettent du temps à trouver. Tu ne sauras jamais.'),
    c('Continuer', { karma: -14, bonheur: -10 }, 'La radio en parle le lendemain : « un témoin aurait pu… »'),
  ]),
  E('soc_covoit', 'Route', [19, 75], 'Covoiturage : six heures de route avec un chauffeur qui chante, une avocate en larmes et un furet.', [
    c('Demander à l’avocate ce qui se passe', { karma: 4, bonheur: 5, comp: { droit: 10 } }, 'Elle a gagné. Elle pleure parce qu’elle a gagné.'),
    c('Chanter aussi', { bonheur: 8, art: 2 }, 'À trois voix et un furet. Vous gardez contact.'),
    c('Faire semblant de dormir', { sante: 1 }, 'Le furet dort vraiment. Sur toi.'),
  ], { an: 2010 }),
  E('soc_langue_refugie', 'Vie', [20, 85], 'Une association cherche des gens pour apprendre le français à des réfugiés, le mardi soir.', [
    c('T’inscrire', { karma: 8, bonheur: 7, comp: { pedagogie: 35 }, addRel: { lien: 'ami', rel: 60 } }, 'Premier cours : « bonjour ». Dernier cours : une blague. Drôle, en plus.'),
    c('Donner des livres', { karma: 3 }, 'Ton vieux manuel de CP fait une deuxième carrière.'),
    c('Ne pas avoir le temps', { karma: -1 }, 'Le mardi soir, il y a ta série.'),
  ], { an: 1980 }),
  E('soc_video_virale', 'Réseaux', [18, 75], 'On t’a filmé{e} en train de glisser sur une banane. Une vraie banane. Neuf millions de vues.', [
    c('En rire et t’en servir', { notoriete: 7, bonheur: 6, money: 600 }, 'Une marque de chaussures antidérapantes t’appelle.'),
    c('Demander le retrait', { comp: { droit: 10 }, bonheur: -2 }, 'La vidéo disparaît. Les montages en musique, non.'),
    c('Arrêter les bananes', { bonheur: 1 }, 'On t’en offre à chaque anniversaire.'),
  ], { an: 2012 }),
  E('soc_detox', 'Réseaux', [18, 70], 'Ton téléphone t’annonce ton temps d’écran : 6 h 48 par jour. Il a l’air de te juger.', [
    c('Un mois sans réseaux', { bonheur: 9, intel: 4, sante: 3 }, 'Tu lis, tu dors, tu t’ennuies. C’était donc ça, le silence.'),
    c('Passer l’écran en noir et blanc', { bonheur: 3 }, 'Les photos de vacances des autres font beaucoup moins envie.'),
    c('Désactiver le rapport', { bonheur: -2 }, 'Problème réglé. 7 h 12.'),
  ], { an: 2018 }),
  E('soc_heritage_livre', 'Loisir', [20, 85], 'À la bibliothèque, un livre n’a pas été emprunté depuis 1987. Le dernier lecteur, c’était ta mère.', [
    c('L’emprunter', { bonheur: 8, intel: 3, rel: { lien: 'mere', d: 8 } }, 'Dans la marge, au crayon, son écriture : « Vrai. »'),
    c('Le lui apporter', { rel: { lien: 'mere', d: 12 }, bonheur: 6 }, 'Elle le reconnaît à l’odeur.', { si: (s) => s.relations.some((r) => r.vivant && r.lien === 'mere') }),
  ], { an: 1995, si: (s) => new Date(s.birthT).getUTCFullYear() >= 1970 && new Date(s.birthT).getUTCFullYear() <= 2000 }),
  E('soc_choriste', 'Musique', [25, 88], 'La chorale du quartier manque de voix. La cheffe t’a entendu{e} chanter en étendant ton linge.', [
    c('Y aller', { bonheur: 9, art: 5, sante: 2 }, 'Au concert de juin, tu as un solo de quatre secondes. Les plus belles.'),
    c('Dire que c’était la radio', { bonheur: -1 }, '« La radio chante très faux, alors. Venez quand même. »'),
  ]),
  E('soc_theatre', 'Loisir', [22, 80], 'Cours de théâtre amateur. Premier exercice : « Sois une tempête. »', [
    c('Être une tempête', { charisme: 6, art: 4, bonheur: 7 }, 'Tu renverses une plante. La prof applaudit. La plante survit.'),
    c('Être une légère brise', { charisme: 2, bonheur: 3 }, 'C’est un début. La tempête viendra en mars.'),
    c('Partir aux toilettes et ne pas revenir', { bonheur: -2 }, 'La fenêtre était plus haute que prévu.'),
  ]),
  E('soc_jury_gateau', 'Vie', [18, 88], 'On te nomme juré{e} du concours de tartes du village. La femme du maire participe. Sa tarte est immonde.', [
    c('Voter en ton âme et conscience', { karma: 5, reputation: 3, bonheur: 3 }, 'Une gamine de 11 ans gagne. Ton permis de construire prend deux ans.'),
    c('Élire la femme du maire', { karma: -4 }, 'Tout le village sait. Tout le village a goûté.'),
    c('Manger toutes les parts pour brouiller les preuves', { bonheur: 8, sante: -2 }, 'Aucun vainqueur possible. Légende locale.'),
  ]),
  E('soc_ovni_retour_ecole', 'Souvenir', [32, 78], 'Ton ancienne école ferme. Journée portes ouvertes. Les tables t’arrivent aux genoux.', [
    c('T’asseoir à ta place', { bonheur: 7 }, 'Sous le pupitre, tes initiales. Et celles de quelqu’un d’autre, dans un cœur.'),
    c('Repartir avec une chaise', { bonheur: 5, crime: 1 }, 'Elle est minuscule. Elle trône dans l’entrée.'),
    c('Retrouver ta maîtresse', { bonheur: 9, karma: 3 }, 'Elle a 88 ans. Elle te dit : « Toi, tu parlais trop. »'),
  ]),
  E('soc_vol_bicyclette', 'Rue', [20, 75], 'Ton vélo volé est en vente sur un site d’annonces. La photo est prise devant ton immeuble.', [
    x('Prendre rendez-vous et y aller avec la police', 0.7, [{ bonheur: 8, karma: 2 }, 'Il y en avait quarante dans le garage. Quarante personnes retrouvent leur vélo.'], [{ bonheur: -3 }, 'Personne au rendez-vous. L’annonce a disparu.']),
    c('L’essayer et ne jamais revenir', { bonheur: 10, forme: 2, reputation: 3 }, 'Tu n’as jamais pédalé aussi vite de ta vie.'),
    c('Le racheter', { money: -90, bonheur: -2 }, 'Tu as payé ton propre vélo. Il te reproche quelque chose.'),
  ], { an: 2008 }),
  E('soc_resto_inconnu', 'Vie', [25, 85], 'Le serveur t’apprend que ton repas a déjà été payé. « Par le monsieur qui vient de partir. Il a dit que vous comprendriez. »', [
    c('Payer celui de la table d’à côté', { money: -55, karma: 7, bonheur: 9 }, 'La chaîne aurait duré jusqu’à la fermeture.'),
    c('Courir dehors', { bonheur: 4 }, 'La rue est vide. Tu n’as jamais compris.'),
    c('Commander un dessert', { bonheur: 5 }, 'Quitte à ne pas comprendre, autant finir par du chocolat.'),
  ], { w: 0.7 }),
  E('soc_racisme_bus', 'Rue', [14, 85], 'Dans le bus, un passager insulte une femme voilée. Le chauffeur regarde droit devant lui.', [
    c('T’asseoir à côté d’elle et lui parler', { karma: 9, bonheur: 3 }, 'Vous parlez de la pluie. L’homme n’a plus de public. Il descend.'),
    c('Lui répondre fermement', { karma: 7, charisme: 3 }, 'Deux autres passagers se lèvent avec toi. Puis cinq.'),
    c('Baisser les yeux', { karma: -6, bonheur: -5 }, 'Elle descend à l’arrêt suivant. Ce n’était pas le sien.'),
  ], { an: 1985 }),
  E('soc_gare_bebe', 'Vie', [20, 70], 'Train bloqué en pleine voie, quatre heures. Wagon 7, une femme annonce calmement qu’elle est en train d’accoucher.', [
    c('Aider', { karma: 12, bonheur: 10, comp: { soin: 30 } }, 'Une sage-femme au téléphone, ton manteau par terre. Le bébé porte ton prénom en troisième.'),
    c('Chercher un médecin dans le train', { karma: 8, bonheur: 5 }, 'Voiture 12, un vétérinaire à la retraite. « C’est pareil, en plus poli. »'),
    c('Changer de wagon', { karma: -4 }, 'Tu entends le premier cri. Tout le train applaudit.'),
  ], { w: 0.6 }),
  E('soc_lettre_prison', 'Vie', [22, 85], 'Une association met en relation des détenus avec des gens qui écrivent bien. On te confie Kader, 31 ans, six ans à faire.', [
    c('Écrire chaque mois', { karma: 9, art: 3, bonheur: 5 }, 'Le jour de sa sortie, il t’écrit : « Vous étiez ma fenêtre. »'),
    c('Écrire une fois', { karma: 1, bonheur: -3 }, 'Il répond huit pages. Tu ne sais pas quoi dire.'),
  ], { si: (s) => !s.justice.casier.length }),
  E('soc_secte', 'Vie', [20, 70], 'Le stage de respiration dure maintenant depuis trois week-ends. Le maître t’invite à « couper avec les gens toxiques ». Tous.', [
    c('Partir', { intel: 3, bonheur: 4 }, 'On t’appelle quarante fois. Tu respires très bien tout seul{|e}.'),
    c('Rester encore un peu', { money: -2800, bonheur: -8, rel: { lien: 'ami', d: -12 } }, 'Il te faut un an et une amie têtue pour en sortir.'),
    c('Faire un signalement', { karma: 9 }, 'D’autres familles attendaient que quelqu’un parle.'),
  ], { an: 1980 }),
  E('soc_panne_autoroute', 'Route', [20, 85], 'Panne sur l’autoroute, un 15 août. 37 °C. La dépanneuse annonce trois heures.', [
    c('Partager ta glacière avec les voisins de bande d’arrêt', { bonheur: 7, karma: 3 }, 'Derrière la glissière, un pique-nique avec des Belges, des Lyonnais et un prêtre.'),
    c('Râler trois heures', { bonheur: -5, sante: -1 }, 'La dépanneuse arrive au bout de quatre.'),
  ], { si: voiture }),
  E('soc_fete_seul', 'Vie', [22, 88], 'C’est ton anniversaire. 21 h. Ton téléphone n’a pas sonné.', [
    c('Sortir et l’annoncer au premier bar', { money: -30, bonheur: 9, charisme: 2 }, 'Trente inconnus chantent. Le patron sort une bougie d’anniversaire… en forme de 4.'),
    c('Appeler toi-même tes proches', { bonheur: 5, rel: { lien: 'ami', d: 4 } }, '« On te croyait en voyage ! » Ils arrivent avec un gâteau de station-service.'),
    c('Te coucher tôt', { bonheur: -8 }, 'Douze messages t’attendent au matin. Le réseau était en panne.', { si: (s) => annee(s) >= 2000 }),
  ], { si: seul }),
  E('soc_double', 'Vie', [20, 80], 'Dans une ville inconnue, trois personnes te saluent par le même prénom. Ce n’est pas le tien.', [
    c('Répondre au troisième', { bonheur: 7, charisme: 2 }, 'Il t’emmène voir l’original. Vous vous regardez, longtemps. Même grain de beauté.'),
    c('Expliquer l’erreur', { bonheur: 1 }, '« Ah ! Très drôle. À demain au bureau ! »'),
  ], { w: 0.5 }),
  E('soc_livre_ecrire', 'Art', [26, 85], 'Tu as écrit un roman. En secret. 312 pages dans un tiroir.', [
    x('L’envoyer à vingt éditeurs', (s) => 0.12 + st(s, 'art') / 300, [{ art: 8, notoriete: 6, money: 2500, bonheur: 16 }, 'Dix-neuf refus. Un « oui ». Il est en vitrine, à côté des confitures.'], [{ art: 4, bonheur: -4 }, 'Vingt lettres types. L’une d’elles dit : « Continuez. » À la main.']),
    c('Le faire lire à une seule personne', { bonheur: 8, art: 3 }, 'Elle a lu toute la nuit. Elle a des cernes et un avis.'),
    c('Refermer le tiroir', { bonheur: -2 }, '313 pages, ce soir.'),
  ]),
  E('soc_langue_signes', 'Vie', [18, 80], 'Le nouveau boulanger est sourd. La file soupire. Il te montre une petite fiche : « Bonjour = ✋ ».', [
    c('Apprendre dix signes par semaine', { karma: 6, intel: 4, bonheur: 5 }, 'En mars, vous vous racontez des blagues. La file, elle, apprend.'),
    c('Montrer la baguette du doigt', { karma: 1 }, 'Ça marche. Il sourit. Tu te sens un peu bête.'),
  ]),
  E('soc_voyage_parent', 'Voyage', [24, 60], 'Tu offres à ta mère son premier voyage en avion. Elle a mis sa robe de mariage civil. « C’est une occasion. »', [
    c('Lui laisser le hublot', { money: -700, bonheur: 11, rel: { lien: 'mere', d: 18 } }, 'Elle ne dit rien pendant deux heures. Puis : « C’est tout petit, nos problèmes. »'),
    c('Reporter, c’est trop cher', { bonheur: -3, rel: { lien: 'mere', d: -3 } }, 'La robe retourne dans l’armoire.'),
  ], { si: (s) => s.relations.some((r) => r.vivant && r.lien === 'mere' && r.age < 85) }),
  E('soc_dispute_parking', 'Route', [20, 85], 'Supermarché, samedi. Quelqu’un te vole la place pour laquelle tu clignotais depuis quatre minutes.', [
    c('Laisser couler', { karma: 2, bonheur: 2 }, 'Tu trouves mieux, à l’ombre. La vie est bien faite.'),
    c('Bloquer sa voiture et faire tes courses lentement', { bonheur: 6, karma: -4 }, 'Tu as lu toutes les étiquettes de yaourts.'),
    x('T’expliquer', S('charisme', 0.3), [{ charisme: 2, bonheur: 3 }, 'Elle va accoucher. Tu lui portes ses sacs.'], [{ sante: -4, bonheur: -4 }, 'Coup de rétroviseur. Et de coude.']),
  ], { si: voiture }),
  E('soc_collegue_tel', 'Vie', [20, 60], 'Tu trouves un téléphone déverrouillé. Le dernier message : « Si tu ne réponds pas dans dix minutes, j’appelle la police. Papa. »', [
    c('Répondre tout de suite', { karma: 7, bonheur: 4 }, '« Elle a perdu son téléphone, tout va bien. » Il pleure. Puis il t’engueule. Puis il te remercie.'),
    c('Le déposer au poste', { karma: 3 }, 'Le père y était déjà.'),
    c('Le garder', { karma: -9, money: 120 }, 'Il sonne toute la nuit.'),
  ], { an: 2008 }),
];
