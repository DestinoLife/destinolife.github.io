// Récits en deux temps : un choix d'aujourd'hui revient des années plus tard.
import { E, c, x, suite, loge, salarie } from './outils.js';

export const RECITS = [
  // 1. L'apprenti
  E('rec_apprenti', 'Travail', [28, 58], '{nomFil}, 16 ans, vient de rater son premier jour : en retard, en larmes, en baskets. Ton chef veut {ple} renvoyer.', [
    c('Te porter garant{|e}', { karma: 7, perf: -2, seme: ['rec_apprenti_b', 8, 18] }, '{Pil} arrive avec une heure d’avance, tous les jours, pendant deux ans.'),
    c('Laisser faire', { karma: -3, seme: ['rec_apprenti_c', 8, 18] }, 'Tu revois son sac à dos passer la grille.'),
  ], { si: salarie, inconnu: 1 }),
  suite('rec_apprenti_b', 'Souvenir', 'Une grande enseigne vient d’ouvrir en ville. Au-dessus de la porte, un nom : celui de {nomFil}. {Pil} te cherche des yeux dans la foule.', [
    c('Couper le ruban ensemble', { bonheur: 14, reputation: 4 }, '« Sans cette personne, je serais resté{pe} dehors. » Tu n’entends plus rien après.'),
    c('Applaudir du fond', { bonheur: 9, karma: 2 }, '{Pil} t’a vu{e} quand même. {Pil} a toujours été à l’heure, depuis.'),
  ]),
  suite('rec_apprenti_c', 'Souvenir', 'À la caisse du garage, {nomFil}. {Pil} te reconnaît aussitôt : « C’est vous qui n’avez rien dit, ce jour-là. »', [
    c('Présenter tes excuses', { karma: 6, bonheur: 2 }, '« J’ai fini par trouver quelqu’un qui a parlé. Ça va. »'),
    c('Payer et sortir', { karma: -3, bonheur: -5 }, 'Le plein n’a jamais été aussi long.'),
  ]),
  // 2. La lettre à soi-même
  E('rec_lettre_soi', 'Souvenir', [15, 35], 'Un atelier d’écriture te demande une lettre à toi-même, à ouvrir dans vingt ans.', [
    c('Y mettre tes rêves les plus fous', { bonheur: 5, art: 2, seme: ['rec_lettre_soi_b', 18, 24] }, 'Tu colles l’enveloppe. Avec du scotch, par sécurité.'),
    c('Y mettre tes peurs', { bonheur: 3, karma: 1, seme: ['rec_lettre_soi_c', 18, 24] }, 'Écrites, elles prennent beaucoup moins de place.'),
    c('Rendre une feuille blanche', { bonheur: -1 }, 'L’animatrice la met quand même dans une enveloppe.'),
  ]),
  suite('rec_lettre_soi_b', 'Souvenir', 'Une enveloppe couverte de scotch tombe d’un livre. Ton écriture d’il y a {ans} ans : « Alors ? On l’a fait ? »', [
    c('« Pas tout. Mais des choses que tu n’imaginais pas. »', { bonheur: 11 }, 'Tu réponds au dos, et tu remets du scotch.'),
    c('Choisir un rêve et t’y mettre lundi', { bonheur: 9, comp: { mental: 30 } }, 'Le numéro 4. Le plus ridicule. Le meilleur.'),
    c('La brûler', { bonheur: -6 }, 'Le scotch brûle très mal.'),
  ]),
  suite('rec_lettre_soi_c', 'Souvenir', 'Une vieille enveloppe : la liste de tes peurs, il y a {ans} ans. Tu coches. Presque aucune n’est arrivée.', [
    c('Écrire une nouvelle liste', { bonheur: 7 }, 'Elle est plus courte.'),
    c('Téléphoner à quelqu’un pour en rire', { bonheur: 10, rel: { lien: 'ami', d: 6 } }, '« Tu avais peur des pigeons ?! » Toujours, en fait.'),
  ]),
  // 3. Le témoin
  E('rec_temoin', 'Justice', [20, 60], 'Tu as vu l’accident, la plaque, et le visage du conducteur. C’est le fils d’un homme puissant. On te conseille d’avoir « mal vu ».', [
    c('Témoigner', { karma: 10, bonheur: -4, seme: ['rec_temoin_b', 4, 10] }, 'Deux ans de procédure. Tu ne changes pas un mot.'),
    c('Accepter 8 000 € pour te taire', { money: 8000, karma: -15, seme: ['rec_temoin_c', 4, 10] }, 'L’enveloppe est très propre. Pas toi.', { h: 'Illégal' }),
    c('Dire que tu ne sais plus', { karma: -8, bonheur: -6, seme: ['rec_temoin_c', 4, 10] }, 'L’affaire est classée en onze minutes.'),
  ], { w: 0.7 }),
  suite('rec_temoin_b', 'Justice', 'Une jeune femme en fauteuil t’attend devant chez toi. C’est elle, l’accident. « Je voulais voir à quoi ressemble quelqu’un qui dit la vérité. »', [
    c('L’inviter à entrer', { bonheur: 13, karma: 3 }, 'Elle est devenue avocate. Elle ne perd presque jamais.'),
    c('Dire que c’était normal', { bonheur: 9 }, '« Non. Vous étiez sept à avoir vu. »'),
  ]),
  suite('rec_temoin_c', 'Justice', 'Le même conducteur, la même route, une autre victime. Ton téléphone sonne : « Vous aviez vu quelque chose, à l’époque ? »', [
    c('Tout dire, enfin', { karma: 12, bonheur: -5, casier: 'Faux témoignage' }, 'Tu es condamné{e} pour ton silence. Il est condamné pour le reste.'),
    c('Raccrocher', { karma: -14, bonheur: -15 }, 'Le téléphone reste décroché dans ta tête.'),
  ]),
  // 4. Le musicien de rue
  E('rec_musicien', 'Rue', [17, 60], '{nomFil} joue du violon dans le métro, les doigts gelés. Quatre pièces dans l’étui.', [
    c('Donner 20 € et tes gants', { money: -20, karma: 6, seme: ['rec_musicien_b', 5, 15] }, '{Pil} joue ta chanson préférée. Tu n’avais rien demandé.'),
    c('Rester écouter', { bonheur: 6, karma: 2, seme: ['rec_musicien_b', 8, 18] }, 'Tu rates trois métros. Les autres gens finissent par s’arrêter aussi.'),
    c('Presser le pas', {}, 'La mélodie te suit toute la journée.'),
  ], { inconnu: 1 }),
  suite('rec_musicien_b', 'Musique', 'Salle comble, orchestre, lumières. Au premier violon, {nomFil}. Dans le programme, une ligne : « À la personne des gants, station République. »', [
    c('Aller en coulisses', { bonheur: 15, amiFil: 1 }, '{Pil} les a gardés. Ils sont troués. Vous ne vous quittez plus.'),
    c('Garder le secret', { bonheur: 11, karma: 4 }, 'Tu applaudis plus fort que tout le monde. Ta voisine te demande si tu connais.'),
  ]),
  // 5. L'enfant des marches
  E('rec_marcheur', 'Voisinage', [25, 70], '{nomFil}, 9 ans, s’assoit chaque soir sur tes marches. Il fait froid. Chez lui, ça crie.', [
    c('Laisser la lumière et un goûter', { karma: 7, seme: ['rec_marcheur_b', 12, 22] }, 'Vous faites les divisions à deux chiffres. {Pil} adore les divisions.'),
    c('Alerter le 119', { karma: 10, bonheur: -2, seme: ['rec_marcheur_b', 12, 22] }, 'On l’écoute, on l’aide, on {ple} met à l’abri. {Pil} part sans te dire au revoir.'),
    c('Fermer les volets', { karma: -10, bonheur: -5 }, 'Un soir, les marches sont vides.'),
  ], { si: loge, inconnu: 1, an: 1990, w: 0.8 }),
  suite('rec_marcheur_b', 'Souvenir', 'Un adulte en blouse blanche se penche sur ton lit d’hôpital, vérifie ta perfusion, puis s’arrête. « Les divisions à deux chiffres. C’était vous ? »', [
    c('« Tu t’en souviens encore ? »', { bonheur: 14, sante: 6 }, '« De chaque soir. » Tu as la meilleure chambre de l’étage.'),
    c('Pleurer un peu', { bonheur: 12, sante: 5 }, '{nomFil} aussi. Derrière son dossier.'),
  ]),
  // 6. La boîte sous le tilleul
  E('rec_capsule', 'École', [8, 13], 'La classe enterre une boîte à souvenirs au pied du tilleul. Chacun y met un objet.', [
    c('Ta bille porte-bonheur', { bonheur: 3, karma: 1, seme: ['rec_capsule_b', 22, 34] }, 'Elle manque à ta poche pendant une semaine.'),
    c('Un mot pour {ami}', { bonheur: 4, rel: { lien: 'ami', d: 5 }, seme: ['rec_capsule_b', 22, 34] }, 'Plié en huit. Personne ne sait ce qu’il y a dedans.'),
    c('Ton sandwich', { bonheur: 6 }, 'La maîtresse n’a rien vu. Le tilleul, si.'),
  ]),
  suite('rec_capsule_b', 'Souvenir', 'Travaux dans la cour de ton ancienne école : on a retrouvé la boîte. {ans} ans sous terre. Vous êtes onze autour d’elle.', [
    c('Ouvrir la boîte ensemble', { bonheur: 13, addRel: { lien: 'ami', rel: 68 } }, 'Tout est là. Même l’odeur. Vous finissez au café, à parler tous en même temps.'),
    c('En remettre une nouvelle', { bonheur: 10, karma: 3 }, 'Vos enfants y ajoutent des choses que personne ne comprendra dans trente ans.'),
  ]),
  // 7. Le prêt sans papier
  E('rec_voisin_invention', 'Argent', [24, 62], '{nomFil} bricole dans son garage un appareil qui purifie l’eau avec du soleil. Il lui manque 1 500 €. Aucune banque n’a compris.', [
    c('Les avancer, sur une poignée de main', { money: -1500, karma: 4, seme: ['rec_invention_b', 5, 12] }, 'Une poignée de main pleine de cambouis.'),
    c('L’aider à écrire son dossier', { karma: 4, comp: { marketing: 15 }, seme: ['rec_invention_c', 5, 12] }, 'Vous passez six soirées à remplacer « truc » par « dispositif ».'),
    c('Souhaiter bonne chance', { bonheur: -1 }, 'Le garage reste allumé tard.'),
  ], { inconnu: 1, si: loge }),
  suite('rec_invention_b', 'Argent', 'Le facteur t’apporte un pli recommandé de {nomFil}. Dix-sept villages ont l’eau potable. Et la poignée de main valait un contrat.', [
    c('Encaisser ta part', { money: 16000, bonheur: 10 }, 'La lettre se termine par une trace de pouce, au cambouis.'),
    c('Tout réinvestir pour un dix-huitième village', { karma: 16, bonheur: 14 }, 'On t’envoie une photo de la fontaine. Il y a ton prénom, mal orthographié.'),
  ]),
  suite('rec_invention_c', 'Vie', 'À la télévision, {nomFil} reçoit un prix et cherche ses mots. « Je voudrais remercier la personne qui m’a appris le mot dispositif. »', [
    c('Hurler dans ton salon', { bonheur: 12 }, 'Les voisins cognent au mur. Tu cognes en retour.'),
    c('Lui écrire', { bonheur: 9, amiFil: 1 }, 'Réponse immédiate : « Cher dispositif. »'),
  ]),
  // 8. Le mensonge
  E('rec_cv', 'Travail', [20, 40], 'Pour ce poste, il te faudrait un diplôme que tu n’as pas. Personne ne vérifie jamais, paraît-il.', [
    c('L’ajouter sur ton CV', { salMult: 0.1, karma: -6, seme: ['rec_cv_b', 6, 16] }, 'Félicitations, te voilà diplômé{e}. En quatre secondes.', { h: 'Risqué' }),
    c('Postuler tel{|le} que tu es', { karma: 4, charisme: 2 }, '« Enfin un CV où rien ne brille. » Tu restes en contact avec la recruteuse.'),
  ], { si: salarie }),
  suite('rec_cv_b', 'Travail', 'Audit interne : on demande à chacun l’original de ses diplômes. Avant vendredi.', [
    x('Avouer à ta direction', (s) => 0.35 + (s.carriere?.perf || 0) / 250, [{ karma: 6, bonheur: 5, salMult: -0.05 }, 'Un long silence. « Vous faites ce travail depuis des années. Repassez-le, ce diplôme. »'], [{ job: null, bonheur: -10 }, 'Licenciement pour faute. Tes collègues, eux, te regrettent.']),
    x('Fabriquer un faux', 0.35, [{ karma: -6, bonheur: -6 }, 'Ça passe. Tu ne respires plus normalement au mot « audit ».'], [{ job: null, casier: 'Faux et usage de faux', bonheur: -14 }, 'La police de caractères n’existait pas à l’époque.'], { h: 'Illégal' }),
    c('Démissionner jeudi', { job: null, bonheur: -5 }, 'Pot de départ très émouvant. Tu culpabilises à chaque petit four.'),
  ], salarie),
  // 9. La bouteille
  E('rec_bouteille', 'Voyage', [6, 45], 'Au bout de la jetée, une bouteille vide et un crayon. La mer descend.', [
    c('Écrire ton adresse et « Réponds-moi »', { bonheur: 6, seme: ['rec_bouteille_b', 4, 25] }, 'Elle disparaît derrière la première vague.'),
    c('Écrire un secret', { bonheur: 7, seme: ['rec_bouteille_b', 6, 28] }, 'La mer sait garder ça. Normalement.'),
    c('La mettre au recyclage', { karma: 2 }, 'La mer te remercie à sa manière : elle te mouille les pieds.'),
  ]),
  suite('rec_bouteille_b', 'Voyage', 'Une lettre avec un timbre inconnu. Une plage d’Irlande, une écriture de vieux monsieur : « Votre bouteille a mis {ans} ans. Excusez mon retard. »', [
    c('Aller le voir', { money: -450, bonheur: 17 }, 'Il a mis la bouteille sur la cheminée, et deux tasses sur la table.'),
    c('Lui répondre', { bonheur: 11 }, 'Vous vous écrivez jusqu’au bout. Sa petite-fille t’envoie la dernière lettre.'),
  ]),
  // 10. Le commentaire
  E('rec_reponse_haine', 'Réseaux', [16, 45], 'Fatigue, colère, 1 heure du matin. Sous la photo d’une inconnue, tu as un commentaire cruel au bout des doigts.', [
    c('L’effacer', { karma: 4, bonheur: 1 }, 'Tu poses le téléphone. Elle ne saura jamais. Toi, si.'),
    c('L’envoyer', { karma: -8, seme: ['rec_reponse_haine_b', 3, 12] }, '214 personnes sont d’accord avec toi. Tu t’endors mal.'),
    c('Écrire un mot gentil à la place', { karma: 7, bonheur: 4 }, 'Elle répond dans la minute : « Vous n’imaginez pas. Merci. »'),
  ], { an: 2010 }),
  suite('rec_reponse_haine_b', 'Passé', 'Ta nouvelle voisine de table, à un mariage, est drôle et brillante. Elle raconte les années où elle n’osait plus sortir. À cause de commentaires. Tu reconnais la photo.', [
    c('Lui dire que c’était toi', { karma: 10, bonheur: -6 }, 'Elle reste silencieuse jusqu’au dessert. Puis : « Au moins un qui a un visage. »'),
    c('Te taire', { karma: -6, bonheur: -9 }, 'Elle te ressert du vin. Tu ne finis pas ton assiette.'),
  ]),
  // 11. Le don d'organes
  E('rec_don_organe', 'Famille', [30, 68], 'Un proche éloigné vient de mourir. L’hôpital vous demande, très doucement, s’il aurait voulu donner ses organes.', [
    c('Dire oui : il aurait dit oui', { karma: 8, bonheur: -3, seme: ['rec_don_organe_b', 1, 4] }, 'Une infirmière te serre le bras, longtemps.'),
    c('Dire que vous ne savez pas', { bonheur: -5 }, 'Au repas, on réalise que personne ne sait rien des souhaits de personne. Vous en parlez enfin.'),
  ], { an: 1980, w: 0.7 }),
  suite('rec_don_organe_b', 'Souvenir', 'Une lettre anonyme, transmise par l’hôpital. « Je ne connais pas votre nom. Ce matin, j’ai couru derrière mon fils. »', [
    c('La lire à toute la famille', { bonheur: 13, karma: 2 }, 'Personne ne parle. Puis quelqu’un dit : « Il courait très mal, lui. » Et tout le monde rit.'),
    c('La garder dans ton portefeuille', { bonheur: 11 }, 'Pour les jours où tu doutes des gens.'),
  ]),
  // 12. Le pari
  E('rec_promesse', 'Amitié', [17, 28], 'Minuit sur un toit avec {ami}. « Si à 40 ans on n’a pas vu les aurores boréales, on y va. Juré ? »', [
    c('« Juré. »', { bonheur: 7, rel: { lien: 'ami', d: 8 }, seme: ['rec_promesse_b', 14, 22] }, 'Vous crachez par terre. Officiel.'),
    c('« On verra »', { bonheur: 2 }, '« Nul. » Vous regardez quand même les étoiles.'),
  ]),
  suite('rec_promesse_b', 'Voyage', 'Un message à 7 heures du matin : deux billets pour Tromsø et quatre mots. « Tu avais juré, hein. »', [
    c('Partir', { money: -1100, bonheur: 20, rel: { lien: 'ami', d: 20 } }, 'Le ciel devient vert. Vous ne dites rien. Vous avez dix-sept ans.'),
    c('Demander un report', { bonheur: -6, rel: { lien: 'ami', d: -12 } }, '« Bien sûr. Une autre fois. » Vous savez tous les deux.'),
  ]),
];
