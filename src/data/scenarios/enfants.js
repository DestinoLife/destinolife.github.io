// Élever un enfant, du premier cri au départ de la maison, puis rester parent d'un adulte.
import { E, c, x, S, annee, enf, loge, salarie, seul } from './outils.js';

export const ENFANTS = [
  // ---------- Tout-petits ----------
  E('kid_nuits', 'Famille', [18, 55], '3 h 40. {pnj} hurle pour la quatrième fois. Demain, une grosse journée t’attend.', [
    c('Te lever encore', { p: 6, sante: -4, bonheur: -2 }, 'Tu t’endors debout, {pnj} contre l’épaule.'),
    c('Appeler quelqu’un à la rescousse', { bonheur: 3, rel: { lien: 'parents', d: 4 } }, '« Dors, je m’en occupe. » La plus belle phrase du monde.'),
    c('Sortir respirer cinq minutes', { sante: 1, karma: 1 }, 'Poser le bébé dans son lit et souffler : c’est exactement ce qu’il fallait faire.'),
  ], { qui: enf(0, 1) }),
  E('kid_creche', 'Famille', [20, 48], 'Aucune place en crèche. Vous étiez 214 familles pour 30 berceaux.', [
    c('Une assistante maternelle', { money: -2400, p: 2 }, '{pnj} l’adore. Ton compte en banque un peu moins.'),
    c('Arrêter de travailler un an', { job: null, p: 12, bonheur: 2 }, 'Une année de compotes et de siestes. Rien ne la remplacera.', { si: salarie, h: 'Tu quittes ton emploi' }),
    x('Camper à la mairie chaque lundi', 0.4, [{ charisme: 2, bonheur: 5 }, 'Au neuvième lundi, une place se libère par miracle.'], [{ bonheur: -4 }, 'On te connaît par ton prénom. Toujours pas de place.']),
  ], { qui: enf(0, 2), an: 1980 }),
  E('kid_premier_mot', 'Famille', [18, 55], '{pnj} vient de dire son premier mot. C’est le nom du chat des voisins.', [
    c('Filmer et l’envoyer à tout le monde', { bonheur: 7 }, 'Toute la famille fond. Le chat s’en fiche.'),
    c('Inviter le chat à dîner', { bonheur: 6, p: 3 }, 'Il a désormais sa chaise à table.'),
    c('Répéter « maman, papa » en boucle', { bonheur: 2 }, '{pnj} te regarde et répète : le nom du chat.'),
  ], { qui: enf(0, 2), an: 1995 }),
  E('kid_supermarche', 'Famille', [20, 55], 'Rayon confiseries. {pnj} se roule par terre en hurlant. Tout le magasin te regarde.', [
    c('T’asseoir par terre et attendre', { p: 5, karma: 2, bonheur: 1 }, 'Deux minutes. Une dame âgée te glisse : « Bravo. »'),
    c('Acheter le paquet', { money: -4, p: 2 }, 'Silence immédiat. {pnj} a tout compris du système.'),
    c('Abandonner le caddie et sortir', { bonheur: -3 }, 'Ce soir, ce sera des pâtes. Sans rien.'),
  ], { qui: enf(2, 5) }),
  E('kid_chute', 'Santé', [20, 60], '{pnj} tombe du toboggan. Son bras fait un angle qui n’existe pas.', [
    c('Foncer aux urgences', { p: 6, bonheur: -4 }, 'Six heures d’attente, un plâtre bleu, et des signatures partout.'),
    c('Appeler le 15 et ne pas bouger', { p: 6, karma: 1, comp: { soin: 15 } }, 'Le médecin te guide par téléphone. Le bras est immobilisé comme il faut.'),
  ], { qui: enf(3, 9) }),
  E('kid_dys', 'École', [24, 58], 'La maîtresse de {pnj} te demande de rester. Les lettres se mélangent, les devoirs finissent en larmes. Elle pense à une dyslexie.', [
    c('Faire le bilan et les séances', { money: -500, p: 10, bonheur: 2 }, 'Enfin une explication. {pnj} relève la tête.'),
    c('Attendre que ça passe', { p: -6 }, 'L’année suivante, {pnj} ne veut plus aller à l’école. Vous commencez enfin le bilan.'),
    c('Apprendre à l’aider toi-même', { p: 9, comp: { pedagogie: 35 } }, 'Lettres en pâte à modeler, lectures à deux voix. Ça avance.'),
  ], { qui: enf(6, 9), an: 1985 }),
  E('kid_pere_noel', 'Famille', [25, 55], '{pnj} te regarde droit dans les yeux : « Le père Noël, il existe ? Dis la vérité. »', [
    c('Dire la vérité', { p: 4, karma: 1 }, '« Je le savais. Mais je dirai rien aux petits. »'),
    c('Lui demander son avis', { p: 5, intel: 1 }, '« Je pense que c’est toi. Mais je veux bien encore un an. »'),
    c('Mentir avec aplomb', { bonheur: 3 }, 'Tu sors la preuve : une carotte à moitié mangée.'),
  ], { qui: enf(6, 9) }),
  E('kid_anniversaire', 'Famille', [24, 55], 'Quinze enfants dans ton salon pour l’anniversaire de {pnj}. Le clown vient d’annuler.', [
    x('Faire le clown toi-même', S('charisme', 0.35), [{ p: 10, bonheur: 7, charisme: 2 }, 'Tu es un triomphe. On te réserve déjà pour avril.'], [{ p: 2, bonheur: -2 }, 'Un enfant pleure. Puis quatre. Puis toi, intérieurement.']),
    c('Lancer une chasse au trésor', { p: 8, bonheur: 4 }, 'Le salon est dévasté. Les enfants sont aux anges.'),
    c('Mettre un dessin animé', { bonheur: 1 }, 'Quarante minutes de paix. Le gâteau, lui, n’a pas survécu.'),
  ], { qui: enf(4, 9), si: loge }),
  E('kid_harceleur', 'École', [26, 58], 'Le directeur t’appelle. Tu te prépares au pire : on embête {pnj} ? Non. C’est {pnj} qui embête un autre.', [
    c('Écouter, puis sanctionner', { p: -4, karma: 5 }, '{pnj} va s’excuser, seul{pe}. Ta main tremblait plus que la sienne.'),
    c('Chercher ce qui ne va pas', { p: 10, karma: 3 }, 'Derrière la méchanceté, il y avait une grosse peur d’être la prochaine cible.'),
    c('Prendre sa défense', { p: 3, karma: -6 }, 'L’autre enfant change d’école.'),
  ], { qui: enf(8, 14) }),
  E('kid_question_bebe', 'Famille', [24, 55], 'En plein repas de famille, {pnj} demande très fort comment on fait les bébés.', [
    c('Expliquer simplement', { p: 5, intel: 1 }, 'Ton explication est claire. Tonton a recraché son vin.'),
    c('« Demande à mamie »', { bonheur: 6 }, 'Mamie explique. Avec beaucoup trop de détails.'),
    c('Changer de sujet', { bonheur: -1 }, '{pnj} ira chercher la réponse ailleurs.'),
  ], { qui: enf(4, 8) }),
  E('kid_hamster', 'Famille', [24, 58], 'Le hamster de {pnj} est mort pendant l’école. L’animalerie vend le même, en à peine plus gros.', [
    c('Dire la vérité', { p: 6, karma: 3 }, 'Enterrement au pied de l’arbre. Discours. Dignité.'),
    x('Le remplacer en douce', 0.5, [{ bonheur: 3 }, '« Il a bien mangé aujourd’hui. »'], [{ p: -8 }, '« C’est pas lui. Lui, il avait une tache. »'], { cout: 20 }),
  ], { qui: enf(4, 10) }),
  E('kid_etoile', 'Sport', [26, 58], 'L’entraîneur est formel : {pnj} a un don rare. Il faudrait l’internat sportif, à 300 km, à même pas 14 ans.', [
    c('Laisser {pnj} décider', { p: 12, bonheur: -3 }, '{Pil} part avec un sac plus grand que son dos. Tu pleures dans la voiture.'),
    c('Refuser, c’est trop tôt', { p: -7 }, '« Tu me coupes les ailes. » Peut-être. Ou peut-être pas.'),
    c('Pousser à fond', { p: -10, bonheur: 2 }, 'Les médailles arrivent. Les sourires s’en vont.'),
  ], { qui: enf(11, 13) }),
  E('kid_lecture_soir', 'Famille', [24, 55], 'Comme chaque soir, {pnj} réclame une histoire. Ce soir, ce sera la tienne : « Quand t’étais petit{e}. »', [
    c('Raconter ta plus grosse bêtise', { p: 10, bonheur: 6 }, '« Et tu t’es fait gronder ? » « Encore aujourd’hui. »'),
    c('Raconter un moment triste', { p: 9, karma: 1 }, '{pnj} te caresse la joue. « Maintenant ça va. »'),
    c('Lire le livre habituel', { p: 3 }, 'Pour la deux-centième fois, le loup perd.'),
  ], { qui: enf(4, 9) }),
  E('kid_ami_imaginaire', 'Famille', [23, 52], '{pnj} a un ami imaginaire. Depuis ce matin, il faut lui mettre une assiette. Et il n’aime pas les courgettes.', [
    c('Mettre l’assiette', { p: 7, bonheur: 4 }, 'Il s’appelle Gérard. Il est très poli.'),
    c('Discuter avec Gérard', { p: 9, bonheur: 6, art: 2 }, 'Gérard te raconte, par la voix de {pnj}, ce qui se passe vraiment à l’école.'),
    c('Dire qu’il n’existe pas', { p: -5 }, '« C’est méchant de dire ça devant lui. »'),
  ], { qui: enf(3, 6) }),
  E('kid_perdu_plage', 'Famille', [22, 55], 'Plage bondée. Tu tournes la tête dix secondes. {pnj} n’est plus là.', [
    c('Courir au poste de secours', { p: 4, bonheur: -5 }, 'Au micro, ton prénom. {pnj} mange une glace offerte par les sauveteurs.'),
    x('Chercher dans l’eau d’abord', 0.8, [{ bonheur: -6, forme: 1 }, '{Pil} creusait un trou, derrière un parasol. Tu t’écroules dans le sable.'], [{ bonheur: -12, sante: -3 }, 'Un nageur {ple} ramène, tremblant{pe} mais vivant{pe}. Tu n’oublieras jamais ces minutes.']),
  ], { qui: enf(3, 7) }),
  // ---------- Adolescence ----------
  E('kid_porte', 'Famille', [30, 62], '{pnj} ne sort plus de sa chambre. Les assiettes s’empilent devant la porte. « Ça va. »', [
    c('T’asseoir derrière la porte et parler', { p: 12, bonheur: 2 }, 'Vingt minutes dans le vide. Puis la porte s’entrouvre.'),
    c('Prendre rendez-vous avec un psy', { money: -240, p: 8, karma: 2 }, '{pnj} y va en râlant. Puis y retourne sans qu’on le demande.'),
    c('Couper Internet', { p: -10 }, 'La porte s’ouvre. Pour hurler.', { si: (s) => annee(s) >= 2004 }),
  ], { qui: enf(13, 17) }),
  E('kid_mal', 'Famille', [30, 62], 'En plein été, {pnj} garde ses manches longues. En triant le linge, tu comprends : {pil} se fait du mal.', [
    c('Lui dire que tu sais, sans crier', { p: 15, bonheur: -5, karma: 4 }, '{pnj} s’effondre dans tes bras. Le lendemain, vous allez consulter ensemble.'),
    c('Chercher de l’aide pour trouver les mots', { p: 10, karma: 3, bonheur: -3 }, 'Une écoutante te guide. Rendez-vous rapide à la maison des adolescents.'),
    c('Faire comme si tu n’avais rien vu', { p: -12, bonheur: -10 }, 'C’est l’infirmière du lycée qui t’appelle, un mois plus tard.'),
  ], { qui: enf(13, 17), w: 0.5, an: 1995 }),
  E('kid_tatouage', 'Famille', [32, 62], '{pnj} rentre avec un tatouage sur l’avant-bras. C’est ton prénom. Avec une faute.', [
    c('Éclater de rire', { p: 12, bonheur: 8 }, 'Vous en pleurez tous les deux. La faute est devenue ton surnom.'),
    c('Payer la correction', { money: -180, p: 6 }, 'Le tatoueur transforme la faute en oiseau.'),
    c('Faire la morale', { p: -8 }, '« C’était pour toi. »'),
  ], { qui: enf(18, 24), an: 1990 }),
  E('kid_coming_out', 'Famille', [32, 68], '{pnj} tourne autour du pot depuis le dessert : « Faut que je te dise un truc. Je suis homo. »', [
    c('« Et cette personne a un prénom ? »', { p: 22, bonheur: 8, karma: 4 }, '{pnj} souffle enfin. Vous parlez jusqu’à minuit.'),
    c('Avoir besoin de temps', { p: -6, bonheur: -2 }, 'Tu mets trois semaines à rappeler. Mais tu rappelles.'),
    c('Mal réagir', { p: -35, karma: -8 }, '{pnj} prend sa veste. La chaise reste vide longtemps.'),
  ], { qui: enf(16, 26) }),
  E('kid_fete_maison', 'Famille', [33, 62], 'Tu rentres un jour plus tôt. Soixante jeunes dans le salon, et quelqu’un nage tout habillé dans la baignoire.', [
    c('Couper la musique', { p: -6, reputation: 2 }, 'Trente secondes plus tard, la maison est vide. Sauf la baignoire.'),
    c('Raccompagner les plus éméchés', { p: 5, karma: 5, bonheur: -1 }, 'Quatre allers-retours, deux sacs en plastique, et des parents qui te remercient.'),
    c('Réveiller {pnj} à 7 heures pour nettoyer', { p: -2, karma: 1, bonheur: 3 }, 'L’aspirateur n’a jamais paru aussi bruyant. Leçon comprise.'),
  ], { qui: enf(15, 18), si: loge }),
  E('kid_permis', 'Route', [34, 65], 'Conduite accompagnée : {pnj} au volant, toi à côté, une main sur la poignée, l’autre sur le cœur.', [
    c('Respirer et encourager', { p: 9, bonheur: 3 }, 'Au bout de 3 000 km, {pil} conduit mieux que toi.'),
    c('Freiner dans le vide', { p: -3, sante: -2 }, 'Ton pied droit a fait plus de kilomètres que la voiture.'),
    c('Payer des leçons en plus', { money: -600, p: 4 }, 'Un vrai moniteur, avec de vraies pédales.'),
  ], { qui: enf(15, 18), an: 1987 }),
  E('kid_parcoursup', 'École', [34, 62], 'Les résultats d’orientation tombent : {pnj} est en attente partout. Rang 1 842 pour 60 places.', [
    c('L’aider à préparer un plan B', { p: 10, comp: { pedagogie: 15 } }, 'Une fac moins connue, dans une ville qu’{pil} va adorer.'),
    c('Payer une école privée', { money: -7500, p: 8 }, 'Le couloir est en marbre. Les cours, on verra.'),
    c('« Fais une pause d’un an »', { p: 7, bonheur: 2 }, 'Service civique dans une association. {Pil} revient changé{pe}.'),
  ], { qui: enf(17, 18), an: 2018 }),
  E('kid_bac_fiesta', 'École', [34, 62], '{pnj} a son bac. Au rattrapage, d’un demi-point, mais c’est fait.', [
    c('Sortir le champagne', { money: -60, bonheur: 10, p: 8 }, 'Tu pleures plus que le jour de ton propre examen.'),
    c('Lui offrir un voyage avec ses amis', { money: -500, p: 12 }, 'Une seule carte postale, un seul mot : « Merci. »'),
    c('Faire remarquer le demi-point', { p: -9 }, 'Le sourire s’efface d’un coup.'),
  ], { qui: enf(17, 19) }),
  E('kid_arret_etudes', 'École', [36, 65], '{pnj} arrête la fac en novembre. « Ce que j’aime, c’est le bois. Je veux être ébéniste. »', [
    c('Lui trouver un atelier', { p: 14, karma: 2 }, 'À Noël, tu reçois un tabouret. Bancal. Magnifique.'),
    c('Exiger de finir l’année', { p: -8 }, '{Pil} finit l’année. Et part en apprentissage en juin.'),
    c('Couper les vivres', { p: -18, bonheur: -3 }, '{Pil} se débrouille sans toi. Et sans te le dire.'),
  ], { qui: enf(18, 22) }),
  E('kid_racket', 'Famille', [30, 60], 'Il manque 50 € dans ton portefeuille. Puis encore 50 €. {pnj} évite ton regard.', [
    c('En parler à table, sans accuser', { p: 8, karma: 2 }, 'On rackette {pnj} depuis deux mois. Vous allez au commissariat ensemble.'),
    c('Tendre un piège', { p: -8 }, 'Le billet marqué réapparaît dans sa trousse. Et après ?'),
    c('Fermer les yeux', { bonheur: -5 }, 'Ça continue. Jusqu’au jour où {pnj} rentre avec un œil au beurre noir.'),
  ], { qui: enf(12, 17) }),
  E('kid_jeux_video', 'Famille', [30, 60], '{pnj} a dépensé 840 € dans un jeu avec ta carte bancaire.', [
    x('Demander le remboursement', 0.5, [{ bonheur: 3 }, 'Dix-sept mails plus tard, tu es remboursé{e}.'], [{ money: -840, bonheur: -4 }, '« L’achat a été validé par le titulaire du compte. »']),
    c('Le faire rembourser en corvées', { money: -840, p: -2, karma: 2 }, 'Pelouse, vaisselle, vitres. Pour les sept prochaines années, selon vos calculs.'),
    c('Demander à jouer aussi', { money: -840, p: 12, bonheur: 5 }, 'Tu es nul{|le}. Mais {pnj} te protège.'),
  ], { qui: enf(8, 15), an: 2012 }),
  E('kid_chantage_photo', 'Famille', [32, 60], '{pnj} est livide : un inconnu a piraté son compte et menace de tout diffuser si on ne le paie pas.', [
    c('Porter plainte tout de suite', { p: 16, karma: 4, bonheur: -3 }, 'Captures d’écran, commissariat, signalement. Le compte est fermé, l’auteur retrouvé.'),
    c('Appeler le 3018', { p: 14, karma: 3 }, 'On vous aide à tout bloquer en quelques heures.', { si: (s) => annee(s) >= 2021 }),
    c('Payer', { money: -400, p: 3, bonheur: -8 }, 'Le lendemain, le chantage reprend. Deux fois plus cher.'),
  ], { qui: enf(13, 17), an: 2012, w: 0.6 }),
  E('kid_manif', 'Famille', [32, 62], 'Le commissariat t’appelle : {pnj} a été contrôlé{pe} pendant une manifestation. Au téléphone, sa voix déborde de fierté.', [
    c('Aller {ple} chercher sans un mot', { p: 6 }, 'Dans la voiture, tu finis par demander : « C’était pour quoi ? »'),
    c('La prochaine fois, y aller ensemble', { p: 13, bonheur: 4 }, 'Vous peignez la pancarte sur la table de la cuisine.'),
    c('Interdire de sortir', { p: -9 }, 'La fenêtre du rez-de-chaussée, elle, n’a rien interdit.'),
  ], { qui: enf(15, 18) }),
  E('kid_meme_fringue', 'Famille', [32, 58], '{pnj} te demande de ne plus t’approcher à moins de cent mètres du collège. « Rien contre toi. »', [
    c('Respecter les cent mètres', { p: 8, bonheur: 1 }, 'Vous avez un code : deux appels de phares, et {pil} arrive en courant.'),
    c('Venir en pantoufles', { p: -5, bonheur: 8, reputation: 1 }, 'Légendaire. {pnj} t’en parlera encore à son mariage.'),
    c('Te vexer', { bonheur: -4 }, 'Toi aussi, à cet âge, tu faisais pareil. Tu t’en souviens un peu tard.'),
  ], { qui: enf(11, 14) }),
  E('kid_premier_chagrin', 'Amour', [30, 60], 'Premier chagrin d’amour. {pnj} pleure à table, dans la douche, et devant une publicité pour des yaourts.', [
    c('Sortir la couverture et les films idiots', { p: 11, bonheur: 4 }, 'Trois comédies plus tard, un rire. Petit, mais un rire.'),
    c('Raconter le tien', { p: 12, karma: 1 }, '« Et tu t’en es remis{e} ? » « Presque. »'),
    c('« Un de perdu, dix de retrouvés »', { p: -5 }, 'La porte claque. Tu l’avais entendue à son âge, cette phrase.'),
  ], { qui: enf(13, 18) }),
  // ---------- Enfant devenu adulte ----------
  E('kid_nid_vide', 'Famille', [38, 68], 'Le dernier carton de {pnj} est dans la camionnette. La chambre résonne.', [
    c('En faire un atelier rien qu’à toi', { bonheur: 6, art: 4 }, 'La première semaine, tu culpabilises. La deuxième, tu chantes.'),
    c('La garder telle quelle', { bonheur: -3, p: 4 }, 'Les posters jaunissent. Le lit est toujours fait.'),
    c('Partir en voyage', { money: -1200, bonheur: 11 }, 'Avant d’être parent, tu étais quelqu’un. Vous refaites connaissance.'),
  ], { qui: enf(18, 25), si: loge }),
  E('kid_boomerang', 'Famille', [42, 75], '{pnj} revient vivre à la maison, deux valises et un cœur en miettes. « Juste quelques semaines. »', [
    c('Ouvrir grand la porte', { p: 14, bonheur: 3 }, 'Huit mois plus tard, {pil} repart, réparé{pe}.'),
    c('Poser des règles claires', { p: 4, karma: 1 }, 'Une étagère du frigo, une date de départ. Ça marche.'),
    c('Refuser', { p: -20, karma: -3 }, '{Pil} dort sur un canapé d’ami. Tu dors mal.'),
  ], { qui: enf(26, 38), si: loge }),
  E('kid_gendre', 'Famille', [42, 78], '{pnj} vous présente enfin l’amour de sa vie. Qui a ton âge.', [
    c('Garder le sourire', { p: 4, bonheur: -3 }, 'Vous aimez les mêmes chansons. C’est ça, le pire.'),
    c('Exploser', { p: -18 }, 'Le rôti refroidit. La porte claque.'),
    c('Apprendre à te lier', { p: 11, karma: 3 }, 'La gouttière est réparée et {pnj} rayonne. Bon.'),
  ], { qui: enf(22, 35) }),
  E('kid_metier_risque', 'Famille', [40, 78], '{pnj} s’engage chez les pompiers, en zone de feux de forêt. Tu l’apprends entre deux bouchées.', [
    c('Dire ta fierté', { p: 13, bonheur: 4 }, 'Chaque été, tu regardes la météo avant l’heure.'),
    c('Avouer ta peur', { p: 8, bonheur: -2 }, '« Moi aussi j’ai peur. C’est pour ça que je fais attention. »'),
    c('Essayer de {ple} faire changer d’avis', { p: -10 }, 'La caserne l’emporte.'),
  ], { qui: enf(19, 35) }),
  E('kid_reproche', 'Famille', [45, 85], 'Un dimanche, {pnj} te dit d’une voix calme : « Tu n’étais jamais là. »', [
    c('Écouter sans te défendre', { p: 18, bonheur: -3, karma: 5 }, 'C’est long, c’est dur. À la fin, {pil} te prend la main.'),
    c('Expliquer que c’était pour {plui}', { p: -5 }, '« Je sais. Je voulais juste que tu sois là. »'),
    c('Te lever de table', { p: -20, bonheur: -8 }, 'La phrase reste dans la pièce.'),
  ], { qui: enf(22, 60) }),
  E('kid_caution', 'Argent', [42, 80], '{pnj} a trouvé un appartement. Il manque juste une signature de garant : la tienne, pour 900 € par mois.', [
    x('Signer', 0.75, [{ p: 10 }, 'Jamais un retard. On t’invite même à pendre la crémaillère.'], [{ money: -3600, p: 4, bonheur: -4 }, 'Quatre loyers impayés. C’est toi qu’on appelle.']),
    c('Proposer une garantie d’État', { p: 4, intel: 1 }, 'Un dossier en ligne, et tout le monde est couvert.', { si: (s) => annee(s) >= 2018 }),
    c('Refuser', { p: -9 }, 'L’appartement part dans l’heure.'),
  ], { qui: enf(19, 35) }),
  E('kid_expat', 'Famille', [42, 82], '{pnj} part vivre à Montréal. Un aller simple.', [
    c('L’accompagner à l’aéroport', { p: 10, bonheur: -5 }, 'Tu agites la main longtemps après le contrôle.'),
    c('Promettre une visite chaque hiver', { money: -900, p: 14, bonheur: 3 }, 'Premier séjour : −28 °C. Tu tiens parole quand même.'),
    c('Jouer l’indifférence', { p: -8, bonheur: -6 }, 'Le soir, tu calcules l’heure qu’il est là-bas.'),
  ], { qui: enf(21, 40) }),
  E('kid_prenom_bebe', 'Famille', [45, 85], '{pnj} attend un bébé et t’annonce le prénom choisi. Tu crois d’abord à une blague.', [
    c('« C’est… original ! »', { p: 5, bonheur: 2 }, 'Au bout de six mois, aucun autre prénom ne lui irait.'),
    c('Dire franchement ce que tu penses', { p: -12 }, 'Le prénom reste. L’invitation à la fête, moins.'),
    c('Proposer celui de ta grand-mère', { p: 1 }, 'Ce sera le deuxième prénom. Petite victoire.'),
  ], { qui: enf(22, 42) }),
  E('kid_entreprise', 'Famille', [45, 82], '{pnj} veut ouvrir un café associatif et cherche 10 000 €. Le plan tient sur une serviette en papier.', [
    x('Investir', 0.45, [{ money: 14000, p: 16, bonheur: 9 }, 'Deux ans plus tard, le café est plein et on te rend plus que ta mise.'], [{ p: 5, bonheur: -5 }, 'Fermeture au bout de onze mois. {pnj} a beaucoup appris. Toi aussi.'], { cout: 10000 }),
    c('L’aider à faire un vrai dossier', { p: 9, comp: { compta: 25, management: 15 } }, 'La banque suit. Tu n’as rien déboursé.'),
    c('Dire que c’est une folie', { p: -10 }, 'Le café ouvre quand même. Tu n’es pas sur la liste des invités.'),
  ], { qui: enf(22, 42) }),
  E('kid_rentree_parent', 'École', [28, 58], 'Élection des parents d’élèves. Silence dans la salle. Tous les regards glissent vers toi.', [
    c('Te dévouer', { karma: 4, charisme: 3, comp: { leadership: 25 } }, 'Tu découvres un monde de kermesses et de guerres de cantine.'),
    c('Regarder tes chaussures', { bonheur: 1 }, 'Elles sont très bien, ces chaussures.'),
  ], { qui: enf(3, 14) }),
  E('kid_solo', 'Famille', [22, 55], 'Parent solo. {pnj} a 39 °C, la garde refuse les enfants malades et la journée est déjà pleine.', [
    c('Poser un jour enfant malade', { p: 7, perf: -5 }, 'Dessins animés et sirop. Ton chef s’en remettra.', { si: salarie }),
    c('Appeler une voisine', { p: 3, karma: 2, bonheur: 2 }, 'Madame Keller monte avec un bouillon. Tu pourrais l’embrasser.'),
    c('L’emmener partout avec toi', { p: 4, reputation: 1 }, '{pnj} s’endort sur ton manteau. Personne n’ose rien dire.'),
  ], { qui: enf(1, 8), si: seul }),
  E('kid_film_enfance', 'Souvenir', [48, 90], '{pnj} a numérisé les vieilles vidéos. Sur l’écran, tu as vingt-cinq ans de moins et tu danses dans la cuisine.', [
    c('Danser encore', { bonheur: 10, p: 8, forme: 1 }, 'Même chanson, même cuisine, moins de souplesse.'),
    c('Pleurer un bon coup', { bonheur: 5, p: 7 }, 'Les voix surtout. Tu avais oublié les voix.'),
  ], { qui: enf(24, 65), an: 2005 }),
  E('kid_emprunt_voiture', 'Route', [38, 65], '{pnj} te rend la voiture avec une portière d’une autre couleur.', [
    c('Demander d’abord si tout le monde va bien', { p: 10, karma: 2 }, '« Oui. » Et là seulement, tu regardes la portière.'),
    c('Lui faire payer la réparation', { p: -4, karma: 1 }, '60 € par mois pendant un an. {Pil} conduit beaucoup mieux.'),
    c('Garder la portière', { bonheur: 3, p: 4 }, 'Au moins, tu la retrouves vite sur les parkings.'),
  ], { qui: enf(18, 26) }),
  E('kid_silence', 'Famille', [48, 88], 'Cela fait deux ans que {pnj} ne répond plus. Aujourd’hui, c’est son anniversaire.', [
    x('Écrire une vraie lettre', 0.55, [{ p: 30, bonheur: 12 }, 'Dix jours plus tard, le téléphone sonne. Personne ne parle, au début.'], [{ bonheur: -6 }, 'La lettre ne revient pas. C’est déjà quelque chose.']),
    c('Aller sonner à sa porte', { p: 8, bonheur: 3 }, 'Dix minutes sur le palier. C’est un début.'),
    c('Attendre un signe', { bonheur: -8 }, 'Un an de plus.'),
  ], { qui: (s) => enf(22, 65)(s).filter((r) => r.rel < 50) }),
];
