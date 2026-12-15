// Vie de couple, séparations et nouvelles rencontres.
import { E, c, x, S, conj, marie, seul, ex, enf, loge, salarie, st } from './outils.js';

export const COUPLE = [
  E('cpl_charge', 'Amour', [25, 60], '{pnj} a collé une feuille sur le frigo : tout ce qui se fait dans la maison, et qui le fait. Ta colonne est presque vide.', [
    c('Reprendre la moitié de la liste', { bonheur: -1, karma: 3, p: 12 }, 'Les premières semaines piquent. Puis l’ambiance change vraiment.'),
    c('Payer une aide ménagère', { money: -1800, p: 5 }, 'Deux heures par semaine. Vous respirez.'),
    c('Dire que tu travailles plus', { p: -14, bonheur: -3 }, 'La feuille reste sur le frigo. Le silence aussi.'),
  ], { qui: conj, si: loge }),
  E('cpl_lits', 'Amour', [35, 75], 'Tu ronfles. {pnj} dort sur le canapé depuis trois mois et propose de faire chambre à part.', [
    c('Essayer les deux chambres', { sante: 3, p: 4 }, 'Vous dormez enfin. Et vous vous donnez rendez-vous.'),
    x('Faire un test du sommeil', 0.6, [{ sante: 8, p: 6 }, 'Apnée du sommeil. Avec l’appareil, tu revis.'], [{ sante: 1 }, 'Rien de grave. Il reste les bouchons d’oreilles.']),
    c('Te vexer', { p: -8, bonheur: -3 }, 'Le canapé devient une habitude.'),
  ], { qui: conj, si: loge }),
  E('cpl_compte', 'Amour', [23, 50], '{pnj} propose d’ouvrir un compte commun. Vous ne gagnez pas du tout la même chose.', [
    c('Chacun verse selon son salaire', { p: 8, comp: { compta: 10 } }, 'Juste, simple, sans rancune.'),
    c('Moitié-moitié', { p: -3, money: 300 }, 'Équitable sur le papier. L’un de vous se prive en silence.'),
    c('Garder chacun son argent', { p: -2 }, 'Vous vous envoyez des virements pour le papier toilette.'),
  ], { qui: conj }),
  E('cpl_distance', 'Amour', [22, 50], '{pnj} décroche le poste de ses rêves à 700 km. C’est oui ou non avant vendredi.', [
    x('Tenter la distance', 0.55, [{ p: 8, money: -600 }, 'Les trains du vendredi soir deviennent votre rituel.'], [{ rupture: 1, bonheur: -14 }, 'Un dimanche, sur le quai, vous comprenez tous les deux.']),
    c('Lui demander de refuser', { p: -15 }, '{Pil} reste. Mais {pil} n’oubliera pas.'),
    c('Tout quitter et suivre', { job: null, p: 20, bonheur: 4 }, 'Nouveau départ, sans travail, mais à deux.', { si: salarie, h: 'Tu perds ton emploi' }),
  ], { qui: conj }),
  E('cpl_message', 'Amour', [20, 60], 'Le téléphone de {pnj} s’allume sur la table : « Hier c’était fou. Hâte de recommencer. »', [
    x('Lui poser la question calmement', 0.6, [{ p: 5, bonheur: 2 }, 'C’était une partie d’escalade avec des collègues. Vous en riez… un peu jaune.'], [{ rupture: 1, bonheur: -18 }, '{Pil} baisse les yeux. Ça durait depuis quatre mois.']),
    x('Fouiller tout le téléphone', 0.5, [{ p: -15 }, 'Tu ne trouves rien. Sauf que maintenant, {pil} le sait.'], [{ rupture: 1, bonheur: -20 }, 'Tu as trouvé. Et tu aurais préféré ne pas lire.']),
    c('Ne rien dire', { bonheur: -8 }, 'Tu y penses en te couchant. Tous les soirs.'),
  ], { qui: conj, an: 2002 }),
  E('cpl_therapie', 'Amour', [28, 70], 'Vous ne vous disputez même plus. {pnj} a pris rendez-vous chez une conseillère conjugale et te demande de venir.', [
    x('Y aller vraiment', S('charisme', 0.4), [{ p: 20, bonheur: 8 }, 'Dix séances. Vous réapprenez à vous parler.'], [{ p: -5, bonheur: -3 }, 'Vous y mettez des mots. Ce ne sont pas les bons.'], { cout: 600 }),
    c('Y aller à reculons', { p: 3 }, 'Tu regardes l’horloge. La conseillère aussi.'),
    c('Refuser', { p: -15 }, '« Alors j’irai seul{pe}. »'),
  ], { qui: conj }),
  E('cpl_belle_famille', 'Famille', [22, 60], 'Ta belle-mère a un double des clés. Elle est passée « juste ranger un peu » pendant votre absence.', [
    c('Lui reprendre les clés', { p: -4, bonheur: 4 }, 'Scène de théâtre au téléphone. Mais vous êtes chez vous.'),
    c('Laisser {pnj} gérer', { p: 3 }, 'La conversation dure deux heures. Les clés reviennent.'),
    c('Ne rien dire, la maison brille', { bonheur: 1 }, 'Elle a même trié tes chaussettes. C’est gênant et pratique.'),
  ], { qui: conj, si: loge }),
  E('cpl_anniversaire', 'Amour', [22, 85], 'Tu viens de comprendre pourquoi {pnj} fait la tête depuis ce matin : c’était votre anniversaire.', [
    x('Improviser une soirée folle', S('charisme', 0.35), [{ p: 12, bonheur: 5 }, 'Pique-nique sur un toit. C’est le plus beau de tous.'], [{ p: -4 }, 'Restaurant complet, pluie, kebab. Vous finissez par en rire.'], { cout: 150 }),
    c('Avouer et t’excuser', { p: 3 }, '« Au moins tu es honnête. »'),
    c('Accuser le travail', { p: -10 }, 'L’an dernier aussi, c’était le travail.'),
  ], { qui: conj }),
  E('cpl_pma', 'Famille', [27, 42], 'Deux ans d’essais, et toujours rien. Le médecin vous parle de PMA : piqûres, rendez-vous, attente.', [
    x('Vous lancer ensemble', 0.45, [{ enfant: 1, bonheur: 22, p: 15 }, 'La troisième tentative est la bonne. Bienvenue, {bebe}.'], [{ bonheur: -14, p: 5 }, 'Trois échecs. Vous vous serrez l’un contre l’autre dans la voiture.']),
    c('Faire une pause', { bonheur: 2, p: 4 }, 'Vous partez une semaine sans parler de calendrier.'),
    c('Accepter une vie à deux', { bonheur: 4, p: 6 }, 'Ce n’est pas un renoncement. C’est votre vie.'),
  ], { qui: conj, si: (s) => !enf(0, 99)(s).length, an: 1985 }),
  E('cpl_adoption', 'Famille', [30, 50], 'Après quatre ans d’agrément, le téléphone sonne : une enfant de 3 ans attend une famille.', [
    c('Dire oui tout de suite', { addRel: { lien: 'enfant', genre: 'f', age: 3, rel: 55 }, bonheur: 18, karma: 6, p: 10 }, 'Elle arrive avec un petit sac et un doudou sans oreille.'),
    c('Demander une nuit de réflexion', { p: -2, bonheur: -4 }, 'Le lendemain, une autre famille a dit oui.'),
  ], { qui: marie, si: (s) => enf(0, 99)(s).length < 2 && st(s, 'karma') >= 45, w: 0.5 }),
  E('cpl_fausse_couche', 'Amour', [22, 43], 'À l’échographie, le silence du médecin dure trop longtemps. La grossesse s’est arrêtée.', [
    c('En parler, à deux puis aux proches', { bonheur: -9, p: 14 }, 'Tu découvres combien de gens ont vécu la même chose sans le dire.'),
    c('Faire comme si de rien n’était', { bonheur: -14, p: -8 }, 'Chacun pleure dans une pièce différente.'),
    c('Consulter une psychologue', { money: -240, bonheur: -5, p: 8 }, 'Mettre un nom sur ce deuil aide à avancer.'),
  ], { qui: conj, w: 0.5 }),
  E('cpl_mariage_budget', 'Amour', [22, 55], 'Le devis du mariage vient de tomber : 22 000 €. Vous aviez dit « simple ».', [
    x('Tout faire soi-même avec les amis', 0.65, [{ money: -4000, bonheur: 10, p: 8, marier: 1 }, 'Salle des fêtes, guirlandes, ta tante au buffet. Inoubliable.'], [{ money: -6000, bonheur: 4, marier: 1 }, 'Le gâteau s’effondre, la sono lâche. On en parlera encore dans vingt ans.'], { h: 'Environ 5 000 €', si: (s) => s.money >= 6000 }),
    c('La totale', { money: -22000, bonheur: 12, p: 8, marier: 1 }, 'Château, photographe, fanfare. Le compte est vide, le cœur est plein.'),
    c('La mairie, deux témoins', { money: -300, bonheur: 7, marier: 1 }, 'Vingt minutes à la mairie, puis une pizza en tenue de fête.'),
    c('Repousser', { p: -8 }, '« L’année prochaine. » Encore.'),
  ], { qui: (s) => conj(s).filter((r) => r.lien === 'partenaire' && r.rel >= 60 && s.age - r.depuis >= 2) }),
  E('cpl_enterrement_vie', 'Fête', [23, 45], '{pnj} se marie samedi. On te confie l’organisation de son enterrement de vie de célibataire.', [
    c('Week-end surprise à la mer', { money: -450, bonheur: 8, p: 10 }, 'Personne ne dort. Tout le monde s’en souvient. Presque.'),
    x('Soirée déguisée en ville', 0.6, [{ bonheur: 7, p: 8 }, '{pnj} traverse la ville en costume de homard.'], [{ bonheur: -2, money: -135 }, 'La police met fin au karaoké de 4 heures du matin.']),
    c('Refiler l’organisation', { p: -8 }, 'Quelqu’un d’autre le fait. Et te le rappelle.'),
  ], { qui: (s) => s.relations.filter((r) => r.vivant && r.lien === 'ami' && r.age >= 22 && r.age <= 50) }),
  E('cpl_temoin', 'Amitié', [22, 60], 'Tu es témoin de mariage. Le micro arrive vers toi : c’est l’heure du discours, et tu n’as rien préparé.', [
    x('Parler avec ton cœur', S('charisme', 0.3), [{ charisme: 4, bonheur: 7, comp: { eloquence: 25 } }, 'La salle rit, puis pleure. On te demande si tu fais ça souvent.'], [{ bonheur: -5 }, 'Tu racontes l’anecdote qu’il ne fallait pas. Silence chez les grands-parents.']),
    c('Lire un poème trouvé à la hâte', { bonheur: 1 }, 'Applaudissements polis.'),
  ], {}),
  E('cpl_ex_enfants', 'Famille', [25, 60], 'Le week-end de garde tombe pendant la finale de {pnj}. Ton ex refuse d’échanger.', [
    c('Négocier sans crier', { p: 8, charisme: 2, karma: 2 }, 'Un échange contre un jour férié. {pnj} gagne sa finale.'),
    x('Saisir le juge', 0.45, [{ p: 3 }, 'Le planning est réécrit noir sur blanc.'], [{ bonheur: -6, p: -4 }, 'Dix mois d’attente pour une décision qui ne change rien.'], { cout: 1200 }),
    c('Laisser tomber', { p: -8, bonheur: -5 }, '{pnj} cherche ton visage dans les gradins.'),
  ], { qui: enf(6, 16), si: (s) => ex(s).length > 0 && seul(s) }),
  E('cpl_pension', 'Argent', [26, 60], 'La pension alimentaire n’a pas été versée depuis cinq mois. Ton ex promet « la semaine prochaine ».', [
    x('Passer par l’organisme de recouvrement', 0.75, [{ money: 1800, bonheur: 3 }, 'Les arriérés arrivent directement sur ton compte.'], [{ bonheur: -4 }, 'Dossier incomplet. Il faut tout recommencer.']),
    c('Attendre encore', { bonheur: -4 }, 'La semaine prochaine devient l’été prochain.'),
    c('Y renoncer pour la paix', { karma: 1, bonheur: 1 }, 'Tu serres le budget. Au moins, plus de disputes.'),
  ], { si: (s) => ex(s).length > 0 && enf(0, 17)(s).length > 0 && seul(s), an: 2000 }),
  E('cpl_recompose', 'Famille', [28, 60], 'Premières vacances avec les enfants de {pnj}. Le plus grand te lance : « {T’es pas mon père|T’es pas ma mère}. »', [
    c('« C’est vrai. Tu veux une glace ? »', { p: 10, bonheur: 4 }, 'Il ne sourit pas. Mais il prend deux boules.'),
    c('Imposer des règles', { p: -8 }, 'Le séjour se passe en deux camps.'),
    c('Laisser du temps', { p: 5, karma: 2 }, 'Un an plus tard, c’est toi qu’il appelle pour une panne de scooter.'),
  ], { qui: conj }),
  E('cpl_menage_trois', 'Amour', [24, 55], '{pnj} aborde le sujet au petit-déjeuner, l’air de rien : et si vous étiez un couple ouvert ?', [
    x('Essayer, avec des règles', 0.4, [{ bonheur: 6, p: 5 }, 'Beaucoup de discussions, un agenda partagé, et ça vous va.'], [{ rupture: 1, bonheur: -14 }, 'Les règles ont tenu trois semaines. Votre couple aussi.']),
    c('Dire non clairement', { p: -3, bonheur: 1 }, '{Pil} comprend. Vous cherchez ensemble ce qui manquait.'),
    c('Te mettre en colère', { p: -14 }, 'Les tartines refroidissent.'),
  ], { qui: conj, an: 1995 }),
  E('cpl_tout_plaquer', 'Vie', [28, 60], '{pnj} a trouvé une vieille ferme à retaper en Ardèche. Prix dérisoire. Toit aussi.', [
    x('Signer sur un coup de tête', 0.5, [{ bonheur: 14, p: 12, comp: { manuel: 40 } }, 'Deux ans de poussière, puis des tomates et des amis tous les étés.'], [{ money: -9000, bonheur: -6 }, 'La charpente était mangée. Vous revendez à perte.'], { cout: 18000 }),
    c('Y passer d’abord un hiver', { bonheur: 4, p: 4 }, 'Trois semaines de neige sans chauffage. Vous rentrez guéris.'),
    c('Garder les pieds sur terre', { p: -5 }, 'L’annonce reste ouverte dans un onglet.'),
  ], { qui: conj }),
  E('cpl_violence', 'Amour', [18, 65], 'Au cours d’une dispute, {pnj} t’a attrapé{e} par le bras et plaqué{e} contre le mur. Ce n’est pas la première fois.', [
    c('Partir et porter plainte', { rupture: 1, bonheur: 6, karma: 2, charisme: 3 }, 'Au 3919, une voix calme t’aide à préparer la suite. Tu es en sécurité.'),
    c('Te réfugier chez tes proches', { rupture: 1, bonheur: -4, sante: 2 }, 'On t’ouvre la porte sans poser de questions.'),
    c('Lui pardonner', { sante: -10, bonheur: -15 }, '{Pil} jure que c’est fini. Trois semaines plus tard, ça recommence.'),
  ], { qui: (s) => conj(s).filter((r) => r.rel < 55), w: 0.5 }),
  E('cpl_appli', 'Amour', [25, 70], 'Premier rendez-vous depuis des lustres. La personne en face a dix ans de plus que sur ses photos.', [
    c('En rire ensemble', { bonheur: 5, charisme: 1 }, 'Elle avoue tout. Vous passez une excellente soirée, sans lendemain.'),
    c('Prétexter une urgence', { bonheur: -1, karma: -2 }, 'Ton « chat malade » n’a trompé personne.'),
    c('Dire franchement ce que tu penses', { karma: 1, charisme: 1 }, 'Gênant trois minutes. Plus honnête que les photos.'),
  ], { si: seul, an: 2012 }),
  E('cpl_arnaque_coeur', 'Argent', [35, 85], 'Depuis quatre mois, tu échanges chaque soir avec quelqu’un de merveilleux. Un chirurgien en mission. Il lui faut 3 000 € pour rentrer.', [
    c('Envoyer l’argent', { money: -3000, bonheur: -16 }, 'Le profil disparaît le lendemain. Les photos étaient celles d’un inconnu.'),
    c('Demander un appel vidéo', { bonheur: -5, intel: 3 }, 'La caméra est toujours « en panne ». Tu as compris.'),
    c('En parler à un proche', { bonheur: -2, karma: 1 }, 'Ensemble, vous retrouvez les mêmes photos sous douze noms.'),
  ], { si: seul, an: 2008 }),
  E('cpl_collegue', 'Amour', [23, 60], 'Au séminaire d’entreprise, vous avez parlé jusqu’à 3 heures du matin. Demain, vous serez de nouveau bureau contre bureau.', [
    c('Tenter votre chance', { bonheur: 7, perf: -4 }, 'Vous vous cachez à la cantine. Tout le monde sait.'),
    c('Garder ça pour le séminaire', { bonheur: 1, perf: 2 }, 'Un sourire à la machine à café, et rien d’autre.'),
    c('Changer de service', { perf: -6, bonheur: 3 }, 'Plus simple pour tout le monde. Surtout pour vous.'),
  ], { si: (s) => seul(s) && salarie(s) }),
  E('cpl_bague', 'Amour', [23, 60], 'En rangeant, tu trouves un écrin caché dans une chaussette de {pnj}.', [
    c('Remettre l’écrin et jouer la surprise', { bonheur: 8, p: 6 }, 'Trois semaines à faire semblant. Ta tête, le jour J, est parfaite.'),
    c('Faire ta demande en premier', { marier: 1, bonheur: 12, p: 12 }, '{pnj} éclate de rire, puis de larmes : « J’avais tout prévu ! »'),
    c('Paniquer', { p: -10, bonheur: -4 }, 'Tu deviens si bizarre que l’écrin retourne au magasin.'),
  ], { qui: (s) => conj(s).filter((r) => r.lien === 'partenaire' && r.rel >= 70) }),
  E('cpl_lettres', 'Amour', [40, 90], 'Au fond d’un carton, tu retrouves les lettres que {pnj} t’écrivait au début.', [
    c('Les lire à voix haute ce soir', { bonheur: 9, p: 12 }, 'Vous riez de vos fautes et de vos promesses. Presque toutes tenues.'),
    c('Lui écrire une nouvelle lettre', { bonheur: 6, p: 14 }, '{Pil} la range avec les autres, sans un mot, les yeux brillants.'),
    c('Refermer le carton', { bonheur: -2 }, 'Vous étiez si jeunes.'),
  ], { qui: (s) => conj(s).filter((r) => s.age - r.depuis >= 8) }),
  E('cpl_vacances_separees', 'Amour', [30, 75], '{pnj} rêve de montagne, toi de ne rien faire sur une serviette. Chaque été, c’est la guerre.', [
    c('Partir chacun de son côté', { bonheur: 7, p: 3 }, 'Vous vous retrouvez avec plein de choses à raconter.'),
    c('Céder et marcher', { forme: 5, p: 7, bonheur: -1 }, 'Au sommet, tu ne dis rien. C’est quand même beau.'),
    x('Tirer au sort', 0.5, [{ bonheur: 5 }, 'La serviette gagne.'], [{ forme: 3, bonheur: -2 }, 'Refuge, dortoir, ronflements.']),
  ], { qui: conj }),
  E('cpl_divorce_amiable', 'Amour', [28, 70], 'Vous êtes d’accord sur tout, sauf sur le fait de rester ensemble. {pnj} prononce le mot en premier : divorce.', [
    c('Se séparer proprement', { money: -1200, rupture: 1, bonheur: -5, karma: 3 }, 'Deux avocats, une signature, et un dernier café qui ressemble à un merci.'),
    c('Faire la guerre', { money: -6000, rupture: 1, bonheur: -14, karma: -5 }, 'Vous vous battez pour un grille-pain. Les avocats sont ravis.'),
    x('Demander une dernière chance', 0.35, [{ p: 25, bonheur: 8 }, 'Vous partez trois jours sans téléphone. Quelque chose repart.'], [{ rupture: 1, bonheur: -12 }, '{Pil} secoue doucement la tête.']),
  ], { qui: (s) => marie(s).filter((r) => r.rel < 60), w: 0.7 }),
  E('cpl_seul_resto', 'Vie', [25, 80], 'Samedi soir. « Une table pour combien ? » Pour une personne, et c’est la première fois.', [
    c('T’installer au milieu de la salle', { money: -40, bonheur: 7, charisme: 2 }, 'Personne ne te regarde. Le dessert est entièrement pour toi.'),
    c('Faire demi-tour', { bonheur: -3 }, 'Soupe et série. Il y a pire.'),
  ], { si: seul }),
  E('cpl_secret_dette', 'Argent', [25, 70], '{pnj} cache des lettres de relance depuis un an : 8 000 € de crédits à la consommation.', [
    c('Tout rembourser d’un coup', { money: -8000, p: 14 }, '{Pil} pleure de honte, puis de soulagement.'),
    c('Faire un plan à deux', { p: 10, bonheur: -3, comp: { compta: 20 } }, 'Les cartes de crédit finissent découpées sur la table.'),
    c('Séparer vos comptes', { p: -14, bonheur: -4 }, 'L’argent est à l’abri. La confiance, moins.'),
  ], { qui: conj }),
  E('cpl_noces_argent', 'Amour', [45, 80], 'Vingt-cinq ans ensemble. Vos proches préparent quelque chose et mentent très mal.', [
    c('Jouer le jeu', { bonheur: 11, p: 8 }, 'Diaporama, chorale ratée, et des visages que tu n’avais pas vus depuis dix ans.'),
    c('Vous enfuir à deux', { money: -700, bonheur: 12, p: 12 }, 'La fête a lieu sans vous. Vous recevez les photos dans un train de nuit.'),
  ], { qui: (s) => conj(s).filter((r) => s.age - r.depuis >= 24) }),
];
