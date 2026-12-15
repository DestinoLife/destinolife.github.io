// La retraite et le grand âge : une vraie partie de la vie, pas seulement sa fin.
import { E, c, x, S, annee, petit, enf, ami, conj, marie, seul, veuf, retraite, loge, immeuble, jardin, proprio, locataire, voiture, st } from './outils.js';
import { partnerGenre } from '../../engine/core.js';
import { rnd } from '../../engine/rng.js';

const couple = (n) => (s) => conj(s).filter((r) => s.age - r.depuis >= n);

export const VIEILLESSE = [
  // ---------- Retraite ----------
  E('sen_premier_lundi', 'Vie', [60, 72], 'Premier lundi de retraite. 7 heures. Le réveil n’a pas sonné et tu es quand même debout, habillé{e}, devant la porte.', [
    c('Sortir marcher, sans but', { bonheur: 8, sante: 3 }, 'La ville, un lundi à 10 heures, est pleine de gens que tu n’avais jamais vus.'),
    c('Faire la liste de tout ce que tu as repoussé', { bonheur: 6, intel: 1 }, 'Quarante-sept lignes. La première : « dormir ».'),
    c('Appeler tes anciens collègues', { bonheur: -3 }, 'Ils sont gentils. Et en réunion.'),
  ], { si: (s) => s.pension > 0 && !s.carriere, w: 3 }),
  E('sen_couple_maison', 'Amour', [60, 80], 'Depuis la retraite, {pnj} et toi êtes ensemble vingt-quatre heures sur vingt-quatre. Ce matin, vous vous êtes disputés pour une éponge.', [
    c('Vous inventer chacun un jardin secret', { bonheur: 7, p: 8 }, 'Le mardi, interdit de demander où l’autre était. Le mercredi, vous avez enfin des choses à vous dire.'),
    c('Instaurer le partage de l’éponge', { p: 3, bonheur: 2 }, 'Un tableau, deux colonnes. Elle a sa propre ligne.'),
    c('Acheter une deuxième éponge', { p: 5, bonheur: 4 }, 'Simple. Génial. Vous auriez dû y penser en 40 ans.'),
  ], { qui: couple(10), si: retraite }),
  E('sen_benevole', 'Vie', [60, 85], 'L’association du quartier a besoin de quelqu’un le jeudi pour l’aide aux devoirs. Tu n’as pas fait de fractions depuis longtemps.', [
    c('Y aller', { karma: 8, bonheur: 9, comp: { pedagogie: 30 } }, 'Moussa, 9 ans, t’explique les fractions. Tu fais semblant d’avoir toujours su.'),
    c('Préférer la distribution de repas', { karma: 7, bonheur: 6, forme: 2 }, 'On t’appelle « {le|la} chef{|fe} de la soupe ». Titre non officiel.'),
    c('Dire que tu as déjà donné', { bonheur: -2 }, 'Le jeudi est très long.'),
  ], { si: retraite }),
  E('sen_universite', 'École', [60, 88], 'L’université ouvre ses cours aux retraités. Amphi B, histoire de l’art. La moyenne d’âge des autres : 19 ans.', [
    c('T’inscrire', { money: -120, intel: 7, bonheur: 8 }, 'On te prend pour le professeur. Puis on te demande tes notes. Elles sont les meilleures.'),
    c('Passer l’examen, en plus', { money: -120, intel: 9, bonheur: 10, sante: -1 }, 'Mention bien. Ta photo avec la toque fait le tour de la famille.'),
    c('Regarder des documentaires', { intel: 2, bonheur: 2 }, 'Tu sais tout sur les pieuvres. Absolument tout.'),
  ], { si: retraite, an: 1975 }),
  E('sen_retour_travail', 'Argent', [62, 76], 'La pension tombe. Tu relis le chiffre. Une fois le loyer payé, il reste 210 € pour le mois.', [
    c('Reprendre un petit travail', { money: 4800, sante: -5, bonheur: -2 }, 'Distribution de prospectus à 6 heures. Tu croises d’autres cheveux blancs.'),
    c('Vérifier tes droits', { money: 1900, bonheur: 4, comp: { droit: 10 } }, 'Trois trimestres oubliés et une aide jamais demandée. Une sur trois ne la demande pas.'),
    c('Prendre un étudiant à la maison', { money: 2200, bonheur: 7, karma: 3 }, 'Loyer modeste contre présence le soir. Il t’apprend les mèmes, tu lui apprends la blanquette.', { si: loge }),
  ], { si: (s) => retraite(s) && s.money < 12000 }),
  E('sen_tour_monde', 'Voyage', [60, 78], 'Vous aviez dit « à la retraite, on part ». C’est la retraite. La mappemonde prend la poussière.', [
    c('Partir trois mois', { money: -7500, bonheur: 18, sante: 2, intel: 4 }, 'Un train de nuit, un temple, un mal de ventre, et une lumière que tu ne sauras jamais raconter.'),
    c('Partir trois semaines en car', { money: -1300, bonheur: 10 }, 'Quarante-neuf retraités, un chauffeur nommé Didier, et la meilleure ambiance d’Europe.'),
    c('Remettre à l’an prochain', { bonheur: -4 }, 'La mappemonde tourne toute seule quand on ouvre la fenêtre.'),
  ], { si: retraite }),
  E('sen_atelier', 'Loisir', [60, 88], 'Au fond du garage, ton vieux projet : un bateau en bois commencé il y a trente ans.', [
    x('Le terminer', S('forme', 0.5), [{ bonheur: 15, comp: { manuel: 60 }, reputation: 2 }, 'Mise à l’eau devant quarante personnes. Il flotte. Tu ne respires qu’après.'], [{ bonheur: 8, comp: { manuel: 40 } }, 'Il coule avec une grande élégance. Applaudissements.']),
    c('Le finir avec un jeune du quartier', { bonheur: 12, karma: 7 }, 'Il entre en apprentissage chez un charpentier de marine à la rentrée.'),
    c('En faire un bac à fleurs', { bonheur: 5 }, 'Le plus beau bac à fleurs du département.'),
  ], { si: (s) => retraite(s) && loge(s) }),
  E('sen_permis_rendre', 'Route', [74, 92], 'Tu as pris le rond-point à l’envers. Personne n’a rien eu. Tes mains tremblent encore.', [
    c('Vendre la voiture', { money: 2600, karma: 6, bonheur: -5 }, 'Tu gardes le porte-clés dans ta poche. Par habitude.'),
    c('Passer une visite et des heures de remise à niveau', { money: -180, sante: 1, bonheur: 3 }, 'Le moniteur : « Vous conduisez mieux que mes élèves. » De jour seulement, d’accord.'),
    x('Ne rien dire', 0.6, [{ bonheur: -4 }, 'Tu évites désormais ce rond-point. Et celui d’après.'], [{ sante: -16, money: -2000, bonheur: -10, karma: -4 }, 'Un mois plus tard, une poussette. De justesse. Tu ne reprends plus jamais le volant.']),
  ], { si: voiture }),
  // ---------- Petits-enfants ----------
  E('sen_petit_naissance', 'Famille', [42, 88], 'On te pose {pnj} dans les bras, quelques jours de vie à peine. Tout petit poids. Tu comptes ses doigts, comme autrefois.', [
    c('Chanter ce qu’on te chantait', { bonheur: 14, p: 10 }, 'Tu avais oublié que tu connaissais encore les paroles.'),
    c('Donner quarante conseils', { bonheur: 3, rel: { lien: 'enfant', d: -5 } }, '« On ne couche plus les bébés comme ça. » Ah.'),
    c('Promettre d’être là', { bonheur: 11, karma: 3, p: 8 }, 'Tout bas, rien que pour vous deux.'),
  ], { qui: petit(0, 1), w: 2 }),
  E('sen_garde_petits', 'Famille', [48, 84], 'Ton enfant te demande de garder {pnj} tous les mercredis. Et les vacances. Et « juste ce soir ».', [
    c('Dire oui à tout', { p: 14, bonheur: 6, sante: -4 }, 'Tu dors à 20 h 30, en même temps. Parfois avant.'),
    c('Dire oui au mercredi, non au reste', { p: 10, bonheur: 7 }, 'Le mercredi devient sacré. Crêpes, bêtises, secrets.'),
    c('Dire que tu as une vie', { rel: { lien: 'enfant', d: -7 }, bonheur: 3 }, 'C’est vrai. Le tango, c’est le mercredi.'),
  ], { qui: petit(2, 11), w: 1.5 }),
  E('sen_petit_question', 'Famille', [52, 90], '{pnj} te demande, la bouche pleine de tartine : « Tu vas mourir quand ? »', [
    c('« Pas avant d’avoir fini cette tartine »', { p: 10, bonheur: 9 }, '« Alors mange très lentement. »'),
    c('Répondre sérieusement', { p: 12, karma: 2 }, 'Vous parlez du chat, des étoiles et des feuilles mortes. {Pil} comprend très bien.'),
    c('T’étouffer avec ton café', { bonheur: 4 }, '« Là ? »'),
  ], { qui: petit(4, 8) }),
  E('sen_petit_ado', 'Famille', [56, 92], '{pnj} débarque un soir avec un sac : « Je peux rester ? Pas un mot aux parents. »', [
    c('Faire un chocolat chaud et attendre', { p: 18, karma: 4, bonheur: 5 }, 'À minuit, tout sort. Au matin, c’est {pil} qui appelle ses parents.'),
    c('Prévenir les parents en cachette', { p: -5, rel: { lien: 'enfant', d: 8 } }, '{Pil} l’apprend. Mais reconnaît, plus tard, que tu avais raison.'),
    c('Ouvrir le canapé et ta collection de vinyles', { p: 16, bonheur: 8 }, '{Pil} repart trois jours après avec ton meilleur disque.'),
  ], { qui: petit(13, 18) }),
  E('sen_petit_techno', 'Famille', [58, 92], '{pnj} a décidé de t’apprendre à te servir de ton téléphone. Deuxième leçon. Tu as appelé les pompiers.', [
    c('Persévérer', { p: 9, intel: 4, bonheur: 6 }, 'Tu envoies ton premier selfie. On y voit surtout ton front.'),
    c('Offrir des gâteaux aux pompiers', { karma: 4, bonheur: 6 }, 'Ils t’ajoutent à leur calendrier. Dans les remerciements.'),
    c('Ressortir ton carnet d’adresses', { bonheur: 2 }, 'Lui, au moins, n’a jamais eu besoin de mise à jour.'),
  ], { qui: petit(8, 20), an: 2008 }),
  E('sen_petit_peche', 'Famille', [55, 88], 'Au bord de l’eau, {pnj} tient sa première canne. Trois heures. Aucun poisson. Aucun écran.', [
    c('Ne rien dire, et être bien', { p: 14, bonheur: 10 }, 'Au retour : « C’était la meilleure journée. » Vous n’avez rien pris.'),
    c('Raconter ta plus belle prise', { p: 9, bonheur: 7 }, 'Elle mesurait quarante centimètres. Elle en fait maintenant quatre-vingts.'),
    c('Passer chez le poissonnier en rentrant', { money: -18, p: 8, bonheur: 8 }, 'Le mensonge du siècle. Vous n’avez jamais avoué.'),
  ], { qui: petit(5, 13) }),
  // ---------- Amour et solitude ----------
  E('sen_veuvage_matin', 'Deuil', [55, 95], 'Tu as encore sorti deux bols ce matin.', [
    c('Laisser le deuxième sur la table', { bonheur: -2, karma: 1 }, 'Tu lui racontes ta journée. Ça ne regarde personne.'),
    c('Aller à ce groupe dont on t’a parlé', { bonheur: 9 }, 'Ils sont six. Chacun a son histoire de bol.'),
    c('Changer toute la vaisselle', { money: -90, bonheur: 3 }, 'Tu gardes un bol. Le sien. Tout en haut.'),
  ], { si: veuf, w: 3 }),
  E('sen_affaires', 'Deuil', [55, 95], 'Deux ans après, son manteau est toujours dans l’entrée.', [
    c('Le donner', { karma: 5, bonheur: 4 }, 'En hiver, tu le croises dans la rue, sur les épaules d’un inconnu. Il a l’air d’avoir chaud.'),
    c('Le porter', { bonheur: 5 }, 'Dans la poche, une liste de courses. « Surprise pour… » Et ton prénom.'),
    c('Le laisser là', { bonheur: -3 }, 'Les invités ne posent plus la question.'),
  ], { si: veuf, w: 2 }),
  E('sen_bal', 'Amour', [62, 90], 'Thé dansant, dimanche, 15 heures. Quelqu’un s’incline devant toi : « Vous m’accordez celle-ci ? »', [
    c('Accepter', { bonheur: 12, forme: 3, addRel: { lien: 'ami', rel: 72 } }, 'Vous ne savez plus danser, ni l’un ni l’autre. Vous ne vous arrêtez pas.'),
    c('Prétexter ton genou', { bonheur: -3 }, 'Ton genou battait la mesure. Tout le monde l’a vu.'),
    c('Inviter quelqu’un d’autre', { charisme: 4, bonheur: 8 }, 'À ton âge, on n’attend plus.'),
  ], { si: seul }),
  E('sen_amour_tardif', 'Amour', [65, 90], 'Tu es amoureu{x|se}. Tu avais oublié que ça donnait mal au ventre. Vos enfants trouvent ça « un peu rapide ».', [
    c('Vivre votre histoire au grand jour', (s) => ({ bonheur: 16, rel: { lien: 'enfant', d: -4 }, addRel: { lien: 'partenaire', genre: partnerGenre(s), age: Math.max(60, s.age - rnd(0, 6)), rel: 82 } }), '« Rapide ? On n’a pas quarante ans devant nous. » Silence. Puis des rires.'),
    c('Rester chacun chez soi', { bonheur: 11, addRel: { lien: 'ami', rel: 85 } }, 'Trois nuits sur sept, et un seul bouquet par semaine.'),
    c('Renoncer', { bonheur: -10 }, 'Les enfants sont rassurés. Pas toi.'),
  ], { si: (s) => seul(s) && enf(20, 90)(s).length > 0, w: 0.6 }),
  E('sen_noces_or', 'Amour', [66, 100], (s) => `${s.age - s.relations.find((r) => r.id === s.tmp.pnjId).depuis} ans avec {pnj}. Le maire refait la cérémonie. « Acceptez-vous toujours ? »`, [
    c('« Faut voir »', { bonheur: 14, p: 10 }, 'La salle s’écroule de rire. {pnj} le savait : tu avais dit pareil la première fois.'),
    c('« Plus que jamais »', { bonheur: 13, p: 14, karma: 2 }, 'Sa main cherche la tienne, comme chaque soir.'),
  ], { qui: (s) => marie(s).filter((r) => s.age - r.depuis >= 40), w: 4 }),
  E('sen_conjoint_memoire', 'Amour', [66, 95], '{pnj} a oublié le chemin de la boulangerie. Puis le mot « boulangerie ». Ce soir, {pil} te demande si vous êtes mariés.', [
    c('Refaire ta demande', { bonheur: 2, p: 18, karma: 6 }, '{Pil} dit oui. Tous les soirs, désormais.'),
    c('Demander de l’aide', { money: -900, sante: 4, p: 5 }, 'Un accueil de jour, deux fois par semaine. Tu redeviens un peu toi.'),
    c('Tout porter, seul{e}', { sante: -11, bonheur: -8, p: 12 }, 'Tu maigris. C’est la pharmacienne qui finit par te prendre la main.'),
  ], { qui: (s) => couple(15)(s).filter((r) => r.age >= 68), w: 0.8 }),
  E('sen_dispute_voeux', 'Amour', [60, 92], '{pnj} découvre, quarante ans après, que tu n’as jamais aimé son gratin.', [
    c('Avouer', { p: 4, bonheur: 6 }, '« Moi non plus. Je le faisais pour toi. » Quarante ans. De gratin.'),
    c('Reprendre une part en souriant', { p: 7, bonheur: 1 }, 'L’amour a un goût de trop cuit.'),
  ], { qui: couple(20) }),
  // ---------- Amis, quartier ----------
  E('sen_cafe_habitues', 'Vie', [62, 95], 'Le café des habitués ferme. Le patron a 71 ans. Personne ne veut reprendre.', [
    c('Le reprendre à plusieurs', { money: -1500, bonheur: 13, reputation: 5, karma: 6, comp: { management: 30 } }, 'Quatorze associés, 1 040 ans à eux tous. Le café le plus lent et le plus vivant de la ville.'),
    c('Organiser la dernière soirée', { bonheur: 8, karma: 3 }, 'On chante jusqu’à 4 heures. Le maire finit sous une table.'),
    c('Emporter ton tabouret', { bonheur: 2 }, 'Il te connaît mieux que beaucoup de gens.'),
  ]),
  E('sen_petanque', 'Loisir', [58, 92], 'Finale du tournoi de pétanque. Ton adversaire, 84 ans, mesure au millimètre et accuse tout le monde depuis 1973.', [
    x('Tirer', (s) => 0.3 + st(s, 'forme') / 250, [{ bonheur: 11, reputation: 5 }, 'Carreau parfait. Il demande à vérifier la boule. Puis le terrain. Puis la météo.'], [{ bonheur: 2 }, 'Raté de loin. Il t’offre le pastis. Trop gentiment.']),
    c('Pointer tranquillement', { bonheur: 6 }, 'Défaite d’un centimètre. Dispute de deux heures. Dimanche idéal.'),
    c('Laisser gagner le vieux', { karma: 6, bonheur: 5 }, 'Sa femme te glisse : « Merci. C’est son dernier été. »'),
  ]),
  E('sen_annonces', 'Deuil', [68, 98], 'Tu lis désormais le journal par la fin. Ce matin, dans les avis de décès, un nom que tu connais. Puis deux.', [
    c('Aller aux obsèques', { karma: 4, bonheur: -3 }, 'Vous étiez douze au départ. Vous êtes quatre. Vous riez beaucoup, au café, après.'),
    c('Appeler ceux qui restent', { bonheur: 7, rel: { lien: 'ami', d: 9 } }, '« Toujours là ? » « Toujours là. »'),
    c('Arrêter le journal', { bonheur: 1 }, 'Tu prends les mots croisés à la place.'),
  ]),
  E('sen_ami_ehpad', 'Amitié', [66, 94], '{pnj} est entré{pe} en maison de retraite. Au téléphone, une seule phrase : « Sors-moi d’ici. »', [
    c('Organiser une évasion d’une journée', { money: -60, p: 22, bonheur: 12 }, 'Fruits de mer, casino, retour à 23 heures. Le directeur est furieux. {pnj} rayonne.'),
    c('Venir jouer aux cartes chaque semaine', { p: 16, karma: 5, bonheur: 5 }, 'Vous trichez tous les deux. Les aides-soignantes prennent les paris.'),
    c('Promettre de passer', { p: -10, bonheur: -5 }, 'L’hiver passe. Tu as un peu honte.'),
  ], { qui: (s) => ami(s).filter((r) => r.age >= 68) }),
  E('sen_jeune_voisin', 'Voisinage', [66, 95], 'Le nouveau voisin, 24 ans, capuche et musique forte, sonne chez toi. Il tient un plat. « Ma mère dit qu’on doit se présenter. »', [
    c('Le faire entrer', { bonheur: 11, karma: 3, addRel: { lien: 'ami', rel: 66 } }, 'Il monte tes courses. Tu relis ses lettres de motivation. Il est pris.'),
    c('Prendre le plat par la porte entrouverte', { bonheur: 1 }, 'C’était délicieux. Il faut bien rendre le plat, maintenant.'),
    c('Ne pas ouvrir', { bonheur: -5 }, 'Le plat reste sur le paillasson. Avec un mot gentil.'),
  ], { si: immeuble }),
  E('sen_banc', 'Vie', [68, 98], 'Chaque jour, même banc, même heure. Aujourd’hui, quelqu’un pleure à ta place.', [
    c('T’asseoir à côté, sans rien dire', { karma: 6, bonheur: 6 }, 'Au bout de dix minutes : « Merci de ne pas avoir demandé. »'),
    c('Offrir ton sandwich', { karma: 7, bonheur: 7 }, 'Un examen raté. Tu racontes les tiens. Il y en a beaucoup.'),
    c('Prendre le banc d’en face', { bonheur: -1 }, 'La vue est moins bonne. Dans tous les sens.'),
  ]),
  E('sen_doyen', 'Vie', [88, 110], 'Tu es désormais la personne la plus âgée de la commune. Le journal t’interroge sur ton secret.', [
    c('« Un verre de rouge et aucune réunion »', { notoriete: 4, bonheur: 10, reputation: 4 }, 'La phrase fait le tour du pays. On l’imprime sur des tabliers.'),
    c('« Les gens »', { bonheur: 9, karma: 5 }, 'La journaliste pose son stylo et reste dîner.'),
    c('« Le dentiste »', { bonheur: 7 }, 'C’est vrai. Personne ne te croit.'),
  ], { w: 4 }),
  E('sen_centenaire', 'Fête', [100, 101], '100 ans. Le gâteau nécessite deux personnes pour les bougies et un extincteur « au cas où ».', [
    c('Souffler d’un coup', { bonheur: 16, sante: -1 }, 'Il en reste trois. Ton dentier est dans la crème. Ovation.'),
    c('Faire souffler le plus jeune de la famille', { bonheur: 18, karma: 4 }, 'Cent ans d’écart. La photo est parfaite.'),
  ], { w: 20 }),
  // ---------- Corps et autonomie ----------
  E('sen_chute_escalier', 'Santé', [70, 98], 'Tu es au pied de l’escalier. Tu ne sais pas très bien comment. Ta hanche, elle, sait.', [
    x('Suivre toute la rééducation', S('forme', 0.5), [{ sante: 4, forme: 5, bonheur: 4 }, 'Quatre mois. Tu remontes l’escalier sous les applaudissements de ta kiné.'], [{ sante: -8, bonheur: -5 }, 'La canne restera. Tu en choisis une avec une tête de canard.']),
    c('Rentrer trop tôt', { sante: -13 }, 'Deuxième chute. Cette fois, dans la baignoire.'),
    c('Installer ta chambre au rez-de-chaussée', { money: -600, sante: -3, bonheur: 2 }, 'L’étage devient le royaume des petits-enfants et des cartons.', { si: jardin }),
  ]),
  E('sen_memoire', 'Santé', [66, 92], 'Tu as retrouvé tes lunettes dans le frigo. Pour la deuxième fois.', [
    x('Faire un bilan', 0.7, [{ bonheur: 7, sante: 2 }, '« Vous êtes juste distrait{e}. » Tu ressors en chantant. Sans ton parapluie.'], [{ sante: -6, bonheur: -7 }, 'Les premiers signes. Tu décides d’en parler, et d’écrire tout ce qui compte.']),
    c('Faire des mots croisés par précaution', { intel: 3, bonheur: 2 }, 'En six lettres : « fraîcheur de lunettes ».'),
    c('Ne le dire à personne', { bonheur: -6 }, 'Tu colles des étiquettes partout. Même sur le frigo.'),
  ]),
  E('sen_arnaque_petitfils', 'Argent', [68, 98], '« Mamie ? Papi ? C’est moi. J’ai eu un accident, il me faut 4 000 €, un coursier passe dans une heure. Ne dis rien à personne. »', [
    c('Demander le nom de son doudou', { intel: 2, bonheur: 5 }, 'Silence. Puis on raccroche. Le vrai n’aurait jamais oublié Lapinou.'),
    c('Donner l’argent', { money: -4000, bonheur: -15 }, 'Le coursier était très poli. Ta vraie famille t’appelle le soir, pour rien de spécial.'),
    c('Faire patienter et prévenir la police', { karma: 8, reputation: 4, bonheur: 9 }, 'Le coursier est attendu derrière la porte. Tu lui avais même préparé un café.'),
  ], { an: 2005 }),
  E('sen_residence', 'Logement', [72, 96], 'Tes enfants ont trouvé « une très jolie résidence, avec atelier mosaïque ». Ta valise n’a rien demandé.', [
    c('Visiter, sans promettre', { bonheur: 3 }, 'Le couscous est bon, la mosaïque est laide, et il y a une bande de joueurs de poker. Intéressant.'),
    c('T’y installer', { money: -5000, bonheur: 6, sante: 6, logement: 'appart', addRel: { lien: 'ami', rel: 65 } }, 'En un mois, tu es élu{e} au conseil des résidents sur un programme simple : moins de mosaïque.'),
    c('Rester chez toi', { bonheur: 5, rel: { lien: 'enfant', d: -4 } }, '« Je partirai d’ici les pieds devant. Et encore, je négocierai. »'),
  ], { si: (s) => locataire(s) && enf(25, 90)(s).length > 0 }),
  E('sen_aide_domicile', 'Vie', [74, 100], 'Nadia vient trois fois par semaine. Elle a vingt-huit minutes pour la toilette, le repas et le ménage. Elle reste toujours quarante.', [
    c('Écrire à son employeur', { karma: 8, reputation: 2 }, 'Ta lettre est lue en réunion. Puis au journal local. Puis à la préfecture.'),
    c('Préparer le café pour deux', { bonheur: 8, karma: 4 }, 'Les douze minutes de trop sont les meilleures de ta semaine.'),
    c('Compter les cuillères après son passage', { karma: -8, bonheur: -5 }, 'Elles sont toutes là. Elle a vu. Elle revient quand même.'),
  ], { an: 1985 }),
  E('sen_teleconsult', 'Santé', [68, 95], 'Ton médecin part à la retraite. Le suivant est un écran, dans une cabine, au supermarché.', [
    c('Essayer', { sante: 3, bonheur: 2 }, 'Elle est compétente, drôle, et à 800 km. Derrière toi, quelqu’un attend avec un melon.'),
    c('Faire soixante kilomètres pour un vrai cabinet', { money: -120, sante: 5 }, 'Il te prend la tension et le bras. Le bras, ça compte.'),
    c('Te soigner toi-même', { sante: -9 }, 'L’armoire à pharmacie date de 1998.'),
  ], { an: 2020 }),
  E('sen_gym_douce', 'Sport', [62, 92], 'Gymnastique douce, mardi 9 heures. Le prof a 81 ans et fait le grand écart en parlant du beau temps.', [
    c('Y retourner chaque semaine', { forme: 7, sante: 6, bonheur: 5 }, 'En juin, tu touches tes pieds. Vous vous étiez perdus de vue.'),
    c('Y aller une fois', { sante: -1, bonheur: 2 }, 'Tu découvres des muscles dont tu ignorais l’existence. Et la rancune.'),
  ]),
  // ---------- Transmettre ----------
  E('sen_testament', 'Administration', [62, 95], 'Le notaire pousse une feuille vers toi. « Alors. Qui aura quoi ? »', [
    c('Tout partager également, et l’expliquer', { money: -350, karma: 5, rel: { lien: 'enfant', d: 7 } }, 'Vous en parlez tous ensemble, vivants, autour d’un rôti. C’est plus simple.'),
    c('Léguer une part à une association', { money: -350, karma: 10, rel: { lien: 'enfant', d: -2 } }, 'Un refuge portera une petite plaque. « De la part d’un vieil ami des bêtes. »'),
    c('Tout laisser au dernier qui a appelé', { bonheur: 6, rel: { lien: 'enfant', d: 3 } }, 'Le téléphone n’a jamais autant sonné.'),
  ]),
  E('sen_memoires', 'Souvenir', [64, 96], 'Ton petit voisin t’enregistre pour un exposé : « La vie d’avant ». Au bout de trois heures, il n’a plus de batterie. Toi, si.', [
    c('Écrire la suite', { art: 6, bonheur: 11, intel: 2 }, '211 pages, trois exemplaires reliés. Le plus vieux secret est page 140.'),
    c('Tout raconter, même le pire', { karma: 5, bonheur: 5 }, 'Il a eu 18 sur 20. Et il revient le dimanche, sans micro.'),
    c('N’en dire que le beau', { bonheur: 4 }, 'C’est aussi une version.'),
  ], { an: 1990 }),
  E('sen_arbre', 'Vie', [68, 98], 'Tu veux planter un noyer. « Il donnera dans quinze ans », prévient le pépiniériste.', [
    c('Le planter', { bonheur: 11, karma: 5 }, '« Je ne le plante pas pour moi. » Il baisse la tête et te fait le prix.'),
    c('Choisir des radis', { bonheur: 5 }, 'Dix-huit jours. À ton âge, on aime les résultats.'),
  ], { si: jardin }),
  E('sen_obseques', 'Administration', [68, 98], 'Les pompes funèbres te présentent le modèle « Sérénité », le modèle « Horizon » et un paiement facilité en 48 mois.', [
    c('Tout organiser toi-même', { money: -3200, bonheur: 5, karma: 4 }, 'Playlist, buffet, interdiction de porter du noir. Le conseiller rit, puis prend des notes.'),
    c('« 48 mois ? Vous êtes optimiste ! »', { bonheur: 8 }, 'Il rougit jusqu’aux oreilles. Vous prenez un café.'),
    c('Laisser les autres se débrouiller', { bonheur: 1 }, 'Après tout, tu ne seras pas là pour critiquer.'),
  ]),
  E('sen_maison_vider', 'Logement', [66, 92], 'Tu tries. Soixante ans dans des cartons. À gauche « garder », à droite « donner ». La pile de gauche touche le plafond.', [
    c('Faire venir toute la famille', { bonheur: 9, karma: 3, rel: { lien: 'enfant', d: 7 } }, 'Chacun repart avec un objet et son histoire. Même la lampe affreuse.'),
    c('Tout vendre sur un coup de tête', { money: 1600, bonheur: 4 }, 'Une maison vide résonne. C’est presque une danse.'),
    c('Tout remettre dans les placards', { bonheur: 2 }, 'On verra ça dans vingt ans.'),
  ], { si: loge }),
  E('sen_viager', 'Logement', [72, 94], 'Un couple de trentenaires propose d’acheter ta maison en viager. Ils sont charmants. Ils te demandent souvent comment tu vas.', [
    c('Signer', { money: 15000, bonheur: 6 }, 'Tu te mets au yoga, aux légumes et à la marche nordique. Ils t’encouragent de moins en moins.'),
    c('Refuser', { bonheur: 1 }, 'Ils t’envoient quand même une carte à Noël. On ne sait jamais.'),
  ], { si: (s) => proprio(s) && jardin(s), w: 0.7 }),
  E('sen_pardon', 'Souvenir', [66, 96], 'Une vieille dispute te réveille la nuit. Cinquante ans. L’autre habite toujours la même rue.', [
    c('Aller sonner', { karma: 8, bonheur: 11 }, 'La porte s’ouvre : « Tu en as mis, du temps. Entre, il fait froid. »'),
    c('Écrire', { karma: 5, bonheur: 5 }, 'La réponse tient en un mot, au dos d’une carte postale : « Pareil. »'),
    c('Te rendormir', { bonheur: -4 }, 'Tu apprends son départ au marché, entre deux salades.'),
  ]),
  E('sen_fin_de_vie', 'Santé', [72, 100], 'Le médecin te demande ce que tu voudrais, si un jour tu ne pouvais plus le dire toi-même.', [
    c('Écrire tes directives', { karma: 3, bonheur: 5, sante: 1 }, 'Deux pages. La dernière ligne : « Et de la musique. »'),
    c('En parler d’abord avec tes proches', { bonheur: 4, rel: { lien: 'enfant', d: 8 } }, 'Conversation difficile, mains serrées. Après, tout le monde respire mieux.'),
    c('« Je verrai bien »', { bonheur: -1 }, 'Il laisse le formulaire sur la table. Sans insister.'),
  ], { an: 2005 }),
  E('sen_rever_mer', 'Voyage', [70, 98], 'Tu n’as jamais vu un éléphant en liberté. C’est idiot. Tu y penses tous les soirs.', [
    c('Partir le voir', { money: -4200, bonheur: 20, sante: -3 }, 'Il te regarde. Vous avez à peu près le même âge, et les mêmes rides.'),
    c('Parrainer un bébé éléphant', { money: -60, bonheur: 7, karma: 3 }, 'Il s’appelle Banjo. Sa photo est sur le frigo, avec les petits-enfants.'),
    c('Te dire que c’est trop tard', { bonheur: -6 }, 'C’est la seule phrase de ta vie que tu regrettes vraiment.'),
  ]),
  E('sen_dernier_anniv', 'Fête', [78, 99], 'Toute la famille est là. Quatre générations, trois chiens, un bébé sous la table. Ils attendent ton discours.', [
    c('« Mangez, ça refroidit »', { bonheur: 12, charisme: 2 }, 'Le plus beau discours jamais prononcé dans cette salle à manger.'),
    c('Dire à chacun un mot', { bonheur: 14, karma: 5, rel: { lien: 'enfant', d: 10 } }, 'Ça dure une heure. Le rôti est froid. Tout le monde pleure. Parfait.'),
    c('Danser avec le bébé', { bonheur: 15, forme: 1 }, 'Quatre-vingts ans d’écart et le même sens du rythme : aucun.'),
  ], { si: (s) => enf(25, 90)(s).length > 0 }),
  E('sen_photo_jeune', 'Souvenir', [66, 98], 'Au marché, quelqu’un vend de vieilles photos au kilo. Sur l’une d’elles, en arrière-plan, c’est toi. À 20 ans. Tu ris.', [
    c('L’acheter', { money: -2, bonheur: 11 }, 'Tu ne te souviens pas de la blague. Elle devait être excellente.'),
    c('Chercher les gens au premier plan', { bonheur: 8, intel: 2 }, 'Leur fille te répond. Ils t’avaient toujours appelé{e} « l’inconnu{e} qui rit ».'),
  ]),
  E('sen_cours_jeunes', 'École', [66, 95], 'Une institutrice t’invite à raconter ton enfance à ses CM2. Une main se lève : « Est-ce qu’il y avait déjà la couleur ? »', [
    c('« Non, on est passés à la couleur vers 1970 »', { bonheur: 11, charisme: 2 }, 'Ils te croient tous. La maîtresse met un mois à rectifier.'),
    c('Raconter vraiment', { karma: 5, bonheur: 8, comp: { pedagogie: 20 } }, 'On entend une mouche voler. Puis trente dessins arrivent par la poste.'),
  ], { an: 1990 }),
  E('sen_hiver_froid', 'Argent', [68, 98], 'Pour payer le chauffage, tu as réduit la viande. Puis le chauffage. Tu dînes en manteau.', [
    c('Accepter l’aide de la mairie', { money: 450, sante: 5, bonheur: 3 }, 'Tu avais honte. La dame te dit : « Vous avez cotisé toute votre vie. »'),
    c('Passer tes journées à la médiathèque', { bonheur: 6, intel: 4, sante: 2 }, 'Chauffée, gratuite, pleine de monde. Tu lis tout le rayon policier.'),
    c('Ne rien dire à ta famille', { sante: -9, bonheur: -5 }, 'Ta fille, ton fils ou ton voisin finit toujours par toucher le radiateur.'),
  ], { si: (s) => s.money < 4000 }),
  E('sen_dessin_tatouage', 'Vie', [66, 92], 'Tu passes devant un tatoueur. Tu entres. « C’est pour offrir ? » « Non. »', [
    c('Une petite hirondelle au poignet', { money: -90, bonheur: 10, reputation: 3 }, 'Tes enfants hurlent. Tes petits-enfants te vénèrent.'),
    c('Demander juste le prix', { bonheur: 2 }, 'Tu ressors avec le dessin sur papier. Il est sur ta table de nuit.'),
  ], { an: 1990 }),
];
