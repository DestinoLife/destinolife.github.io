// Logement, voisins, travaux, animaux.
import { E, c, x, S, annee, loge, immeuble, jardin, proprio, locataire, conj, st } from './outils.js';

const animal = (s) => !!(s.flags.chien || s.flags.chat);

export const MAISON = [
  E('log_punaises', 'Logement', [18, 85], 'Trois piqûres alignées sur le bras. Tu soulèves le matelas : des punaises de lit.', [
    c('Faire venir un professionnel', { money: -600, bonheur: -2 }, 'Deux passages, tout le linge à 60 °C, et tu redors enfin.'),
    x('Tout traiter toi-même', 0.35, [{ bonheur: 2, comp: { manuel: 10 } }, 'Vapeur, sacs, patience : elles sont parties.'], [{ money: -900, bonheur: -8, sante: -3 }, 'Elles reviennent. Chez les voisins aussi. Ambiance dans l’escalier.']),
    c('Jeter le lit et ne rien dire', { money: -400, karma: -5, bonheur: -4 }, 'Quelqu’un récupère le matelas sur le trottoir.'),
  ], { si: loge }),
  E('log_dpe', 'Logement', [24, 85], 'Ton logement est classé G. L’hiver, tu vois ta respiration dans le salon.', [
    c('Faire isoler', { money: -9000, sante: 5, bonheur: 6 }, 'Le premier matin sans pull, tu n’y crois pas.', { si: proprio }),
    x('Mettre la pression au propriétaire', S('charisme', 0.2), [{ sante: 3, bonheur: 5, comp: { droit: 10 } }, 'Le mot « indécent » dans un courrier recommandé, et les artisans arrivent.'], [{ bonheur: -4 }, '« Mettez un pull. »'], { si: locataire }),
    c('Vivre dans une seule pièce', { bonheur: -5, sante: -3 }, 'Le matelas près du radiateur. Comme au camping, en plus triste.'),
  ], { si: loge, an: 2008 }),
  E('log_copro', 'Logement', [26, 85], 'Assemblée de copropriété. Ordre du jour : la couleur de la porte du local à vélos. Il est 23 h 30.', [
    c('Proposer de devenir président{|e} du conseil', { karma: 2, charisme: 3, bonheur: -3, comp: { leadership: 20 } }, 'Tu as désormais 47 mails par semaine.'),
    c('Voter n’importe quoi pour rentrer', { bonheur: 2 }, 'La porte sera orange.'),
    x('Faire un grand discours', S('charisme', 0.25), [{ charisme: 3, reputation: 3 }, 'Standing ovation du troisième étage.'], [{ reputation: -2 }, 'Monsieur Vasseur demande un vote contre ton discours.']),
  ], { si: (s) => proprio(s) || immeuble(s) }),
  E('log_ascenseur', 'Voisinage', [10, 90], 'Coincé{e} dans l’ascenseur avec le voisin du sixième, celui à qui tu ne dis jamais bonjour.', [
    c('Engager la conversation', { bonheur: 5, charisme: 2 }, 'Deux heures plus tard, tu connais toute sa vie. Il sait tout de la tienne.'),
    c('Fixer le miroir en silence', { bonheur: -3 }, 'Les deux heures les plus longues de ta vie.'),
    c('Chanter', { bonheur: 4, art: 1 }, 'Il connaît la deuxième voix. Les pompiers applaudissent.'),
  ], { si: (s) => immeuble(s) || (s.chezParents && ['hlm', 'appart'].includes(s.logement)) }),
  E('log_cuisine', 'Logement', [26, 80], 'L’artisan a cassé le mur, encaissé l’acompte, et ne répond plus. Il y a un trou entre la cuisine et la salle de bains.', [
    x('L’attaquer', 0.45, [{ money: 3000, comp: { droit: 15 } }, 'Dix-huit mois plus tard, tu récupères ton acompte.'], [{ bonheur: -6 }, 'Société en liquidation. Il a déjà rouvert sous un autre nom.'], { cout: 400 }),
    c('Finir les travaux toi-même', { comp: { manuel: 45 }, bonheur: 3, sante: -2 }, 'Le carrelage n’est pas droit. Mais c’est ton carrelage.'),
    c('Reprendre quelqu’un', { money: -5000, bonheur: 2 }, 'Elle termine en neuf jours et t’explique tout ce que l’autre avait raté.'),
  ], { si: loge }),
  E('log_squat', 'Logement', [30, 85], 'Retour de vacances : la serrure a été changée. Il y a de la lumière dans ta cuisine. Et ton peignoir sur quelqu’un.', [
    c('Appeler la police immédiatement', { bonheur: -6 }, 'Plainte, préfecture, huissier : une semaine d’hôtel, mais tu récupères les clés.'),
    x('Discuter à travers la porte', S('charisme', 0.15), [{ karma: 3, bonheur: -2 }, 'Une mère et deux enfants. Vous trouvez une solution d’hébergement ensemble.'], [{ bonheur: -7 }, 'On te traite de voleur sur ton propre palier.']),
    c('Forcer l’entrée avec des amis', { casier: 'Violences légères', reputation: 4, bonheur: -3 }, 'La maison est vide. Le commissariat, lui, est plein.', { h: 'Illégal' }),
  ], { si: loge, w: 0.6 }),
  E('log_fete_voisins', 'Voisinage', [22, 90], 'Fête des voisins. Quelqu’un a glissé un mot sous ta porte : « On compte sur toi pour les quiches. »', [
    c('Descendre avec trois quiches', { money: -25, bonheur: 7, karma: 2 }, 'Tu découvres que ta voisine a été trapéziste.'),
    c('Descendre les mains vides', { bonheur: 3 }, 'On te le pardonne. Presque tous.'),
    c('Éteindre la lumière et attendre', { bonheur: -2 }, 'Tu entends les rires jusqu’à minuit.'),
  ], { si: loge, an: 2000 }),
  E('log_voisin_invisible', 'Voisinage', [22, 90], 'Le courrier du voisin déborde depuis trois semaines. Sa télévision est allumée, jour et nuit.', [
    c('Sonner, insister, appeler les secours', { karma: 8, bonheur: -2 }, 'Il était tombé. Les pompiers te disent : « Un jour de plus, et… »'),
    c('Demander aux autres voisins', { karma: 3 }, 'Personne ne connaît son prénom. Vous finissez par appeler, ensemble, à temps.'),
    c('Ne pas t’en mêler', { karma: -8, bonheur: -8 }, 'La télévision s’éteint un mardi. On apprend tout dans le journal.'),
  ], { si: loge }),
  E('log_arbre', 'Voisinage', [28, 88], 'Le figuier du voisin dépasse de quarante centimètres dans ton jardin. Il paraît que c’est « la guerre depuis 1987 ».', [
    c('Proposer de partager les figues', { bonheur: 5, karma: 3 }, 'Confiture commune chaque septembre. Trente ans de guerre finis à la cuillère.'),
    x('Invoquer la loi', 0.6, [{ bonheur: 1, comp: { droit: 10 } }, 'Les branches sont coupées. Les bonjours aussi.'], [{ money: -800, bonheur: -4 }, 'Arbre remarquable, protégé. C’est toi qui paies l’expertise.']),
    c('Couper la nuit', { karma: -4, crime: 1 }, 'Le lendemain, ton nain de jardin a disparu.'),
  ], { si: jardin }),
  E('log_potager', 'Loisir', [30, 90], 'Tu te lances dans un potager. Les limaces aussi.', [
    c('Persévérer', { bonheur: 6, sante: 4, forme: 2 }, 'Une récolte : quatre courgettes, dont une grande comme un enfant.'),
    c('Adopter deux poules', { money: -120, bonheur: 7 }, 'Plus de limaces. Et des œufs. Et plus aucun transat propre.'),
    c('Acheter tes tomates au marché', { money: -15, bonheur: 2 }, 'Tu dis aux invités qu’elles viennent du jardin.'),
  ], { si: jardin }),
  E('log_colocation', 'Logement', [19, 45], 'Ton colocataire ne fait jamais la vaisselle, mange ton fromage et laisse des mots passifs-agressifs signés « la maison ».', [
    c('Mettre les choses à plat', { charisme: 2, bonheur: 3 }, 'Réunion de crise. Il pleure. Vous achetez un lave-vaisselle.'),
    c('Répondre par des mots signés « le fromage »', { bonheur: 6, art: 2 }, 'La correspondance dure huit mois. Vous en faites un petit livre.'),
    c('Chercher ailleurs', { money: -500, logement: 'studio', bonheur: 3 }, 'Dix-huit mètres carrés, et tout le fromage pour toi.'),
  ], { si: (s) => s.logement === 'colocation' && !s.chezParents }),
  E('log_premier_chez_soi', 'Logement', [18, 35], 'Première nuit dans ton premier chez-toi. Pas de rideaux, pas d’ampoule, un matelas par terre.', [
    c('Inviter tout le monde quand même', { bonheur: 10, money: -40 }, 'Pizza sur des cartons. La plus belle fête de l’appartement.'),
    c('Savourer le silence', { bonheur: 7 }, 'Personne ne te demande où tu vas. Tu ne vas nulle part. C’est parfait.'),
    c('Appeler ta famille', { bonheur: 4, rel: { lien: 'parents', d: 7 } }, '« Tu as mangé au moins ? »'),
  ], { si: loge }),
  E('log_achat_coeur', 'Logement', [27, 65], 'Visite d’une petite maison à vendre. Onze couples dans l’entrée. L’agent demande une offre avant 18 h.', [
    x('Écrire une lettre aux vendeurs', S('charisme', 0.15), [{ bonheur: 9, comp: { negociation: 20 } }, 'Ils te préfèrent à plus offrant. Puis la banque te dit non. Mais quelle lettre.'], [{ bonheur: -4 }, 'Vendue au-dessus du prix, en liquide, à un investisseur.']),
    c('Revenir de nuit voir le quartier', { intel: 3 }, 'À 22 h, la boîte de nuit d’en face ouvre. Tu l’as échappé belle.'),
    c('Laisser tomber', { bonheur: -2 }, 'Tu continues de passer devant, « par hasard ».'),
  ], { si: locataire }),
  E('log_inondation', 'Logement', [20, 90], 'La rivière monte de dix centimètres par heure. La mairie demande d’évacuer. Tu as vingt minutes.', [
    c('Prendre les papiers et les photos', { bonheur: -5, money: -1200 }, 'L’eau prend tout le reste. L’essentiel tient dans un sac.'),
    c('Aider les voisins âgés à sortir', { karma: 10, reputation: 4, bonheur: -3, money: -1800 }, 'Vous formez une chaîne dans l’eau froide. Personne ne manque à l’appel.'),
    x('Rester à l’étage', 0.6, [{ bonheur: -6 }, 'Une nuit avec une lampe torche et le bruit de l’eau.'], [{ sante: -12, bonheur: -8 }, 'Hélitreuillé{e} à l’aube, en hypothermie.']),
  ], { si: jardin, w: 0.6 }),
  E('log_canicule', 'Santé', [20, 95], '42 °C dans l’immeuble, cinquième nuit sans sommeil. La voisine du dessous a 91 ans et pas de ventilateur.', [
    c('Aller la voir chaque jour', { karma: 7, bonheur: 4 }, 'Serviettes mouillées et sirop de menthe. Elle te raconte l’été 1976.'),
    c('Descendre ton ventilateur chez elle', { karma: 8, sante: -3 }, 'Tu dors dans la baignoire. Elle dort, tout court.'),
    c('Fuir à la mer', { money: -350, bonheur: 6 }, 'Trois jours les pieds dans l’eau. Tu penses quand même à elle.'),
  ], { si: immeuble, an: 1976 }),
  E('log_coupure', 'Vie', [8, 90], 'Panne d’électricité générale. Toute la ville est noire. On voit les étoiles.', [
    c('Sortir les bougies et les voisins', { bonheur: 8, karma: 2 }, 'Guitare, restes de congélateur, inconnus qui se parlent enfin.'),
    c('Aller te coucher', { sante: 3 }, 'Onze heures de sommeil. Record personnel.'),
    c('Paniquer pour le congélateur', { bonheur: -2, money: -60 }, 'Tu manges quatorze bâtonnets de poisson.'),
  ]),
  E('log_colis', 'Voisinage', [22, 90], 'Le livreur a laissé un colis chez toi pour la voisine. Il fait « miaou ».', [
    c('Courir chez elle', { karma: 3, bonheur: 4 }, 'C’est un jouet. Mais elle t’offre un café, et un fou rire.'),
    c('Ouvrir pour vérifier', { karma: -1, bonheur: 3 }, 'Une peluche à piles. Tu la rescotches très mal.'),
  ], { si: loge, an: 2010 }),
  E('log_bruit_toi', 'Voisinage', [20, 88], 'On sonne. C’est le voisin, en pyjama : « Ce serait possible de marcher moins fort ? »', [
    c('Acheter des patins et un tapis', { money: -80, karma: 3 }, 'Il t’offre du miel à Noël.'),
    c('Expliquer que tu ne fais que marcher', { bonheur: -1 }, '« Justement. »'),
    c('Marcher plus fort', { karma: -4, bonheur: 1 }, 'La guerre des talons dure tout l’hiver.'),
  ], { si: immeuble }),
  E('log_chaudiere', 'Logement', [24, 90], 'La chaudière rend l’âme le 24 décembre à 18 h. Douze invités arrivent à 19 h.', [
    c('Dépannage d’urgence', { money: -480, bonheur: 2 }, 'Le dépanneur a 70 ans, une barbe blanche et refuse le pourboire. Troublant.'),
    c('Réveillon en manteau', { bonheur: 8 }, 'Tout le monde danse pour se réchauffer. Meilleure soirée de la décennie.'),
    x('Taper dessus', 0.25, [{ bonheur: 7, comp: { manuel: 10 } }, 'Elle repart. Personne ne sait pourquoi. Surtout pas toi.'], [{ money: -900, bonheur: -3 }, 'Maintenant, elle fuit.']),
  ], { si: loge }),
  E('log_vis_a_vis', 'Voisinage', [22, 85], 'La personne d’en face dîne seule chaque soir à la même heure que toi. Ce soir, elle a levé son verre dans ta direction.', [
    c('Lever le tien', { bonheur: 5 }, 'Chaque soir, désormais. Vous ne connaissez pas vos prénoms.'),
    c('Écrire « Dimanche ? » sur une feuille', { bonheur: 7, charisme: 2, addRel: { lien: 'ami', rel: 60 } }, 'Réponse au feutre : « J’apporte le dessert. »'),
    c('Tirer le rideau', { bonheur: -2 }, 'Le lendemain, son rideau est tiré aussi.'),
  ], { si: immeuble }),
  E('log_bricolage', 'Logement', [22, 80], 'Une étagère. Quatre vis. Un dimanche après-midi. Que pourrait-il arriver ?', [
    x('Percer', 0.5, [{ bonheur: 5, comp: { manuel: 20 } }, 'Droite. Solide. Tu la regardes pendant vingt minutes.'], [{ money: -350, bonheur: -4 }, 'Tu as trouvé le tuyau. Du premier coup.']),
    c('Appeler un proche plus doué', { bonheur: 3, rel: { lien: 'ami', d: 4 } }, 'Six minutes, montre en main. Puis quatre heures d’apéro.'),
    c('Poser l’étagère par terre', { bonheur: 2 }, 'C’est un meuble bas, maintenant.'),
  ], { si: loge }),
  E('log_gardien', 'Voisinage', [20, 85], 'Le syndic veut supprimer la loge du gardien pour « optimiser les charges ». Il est là depuis vingt-six ans.', [
    x('Lancer une pétition', S('charisme', 0.35), [{ karma: 6, reputation: 4, comp: { leadership: 20 } }, 'Cent douze signatures. La loge reste. Il pleure dans ses géraniums.'], [{ karma: 5, bonheur: -5 }, 'Voté à trois voix près. Vous lui organisez un pot d’adieu géant.']),
    c('Voter l’économie', { money: 180, karma: -4 }, 'La boîte aux lettres déborde. L’ampoule du hall clignote depuis mars.'),
  ], { si: immeuble }),
  E('log_location_vacances', 'Argent', [24, 80], 'Tes voisins louent leur appartement à des touristes. Ils gagnent en un week-end ce que tu gagnes en deux semaines.', [
    x('Faire pareil pendant tes congés', 0.65, [{ money: 900, bonheur: 2 }, 'Des gens charmants. Ils ont même arrosé les plantes.'], [{ money: -700, bonheur: -5 }, 'Trente personnes, une fontaine de chocolat, et ton canapé.'], { si: loge }),
    c('T’engager pour que les logements restent des logements', { karma: 4, comp: { eloquence: 15 } }, 'Le conseil municipal vote une limite. Tu as pris la parole, la voix tremblante.'),
    c('Râler dans l’ascenseur', { bonheur: -1 }, 'Les valises à roulettes continuent.'),
  ], { an: 2012, si: loge }),
  E('log_demenagement_amis', 'Amitié', [19, 55], 'Déménagement. Cinquième étage sans ascenseur. Sur douze amis qui avaient dit oui, deux sont là.', [
    c('Monter quand même, à trois', { forme: 4, sante: -2, rel: { lien: 'ami', d: 8 } }, 'Le canapé est passé par la fenêtre. Vous ne reparlerez jamais du canapé.'),
    c('Payer des déménageurs', { money: -650, bonheur: 4 }, 'Deux heures. Ils montent la machine à laver en sifflant.'),
    c('Envoyer un message salé aux dix autres', { bonheur: 2, reputation: 2 }, 'Quatre arrivent dans l’heure, avec des croissants et des excuses.'),
  ], { si: loge }),
  E('log_guepes', 'Logement', [22, 88], 'Un nid de frelons gros comme un ballon sous ton toit.', [
    c('Faire venir un spécialiste', { money: -150 }, 'Combinaison, perche, dix minutes. Respect.'),
    x('T’en occuper avec un balai', 0.15, [{ reputation: 3, bonheur: 4 }, 'Contre toute logique, ça a marché.'], [{ sante: -14, bonheur: -5 }, 'Vingt-deux piqûres. Le balai est toujours là-haut.']),
  ], { si: jardin }),
  E('log_tresor', 'Logement', [28, 80], 'En cassant une cloison, tu tombes sur une boîte en fer : quatorze pièces d’or.', [
    c('Les déclarer', { money: 3200, karma: 3, bonheur: 6 }, 'La moitié revient à l’ancien propriétaire, l’autre à toi. C’est la loi, et ça te va.'),
    x('Les vendre discrètement', 0.6, [{ money: 5800, karma: -3 }, 'Un bijoutier peu curieux. Affaire conclue.'], [{ money: -1500, karma: -3, bonheur: -5 }, 'Le bijoutier était très curieux. Le fisc aussi.'], { h: 'Illégal' }),
    c('Les remettre dans le mur', { bonheur: 5, karma: 2 }, 'Avec un mot pour la personne suivante.'),
  ], { si: proprio, w: 0.4 }),
  // ---------- Animaux ----------
  E('ani_veto', 'Famille', [10, 88], 'Ton animal a avalé une chaussette. Entière. Le vétérinaire te montre la radio avec une certaine admiration.', [
    c('Opérer', { money: -850, bonheur: 4 }, 'La chaussette est encadrée dans la salle d’attente.', { si: (s) => s.age >= 18 }),
    x('Attendre que ça passe', 0.6, [{ bonheur: 3 }, 'C’est passé. On ne dira pas comment.'], [{ bonheur: -10, karma: -2 }, 'Nuit d’angoisse et opération en urgence. Il s’en sort de justesse.']),
  ], { si: animal }),
  E('ani_fugue', 'Famille', [8, 88], 'La porte est restée ouverte. Ton animal a disparu depuis deux jours.', [
    c('Coller deux cents affiches', { bonheur: 8, karma: 1 }, 'Une petite fille l’avait recueilli et renommé « Princesse ».'),
    c('Dormir dehors avec sa couverture', { bonheur: 7, sante: -2 }, 'À 5 heures, un museau froid contre ta joue.'),
    c('Attendre', { bonheur: -3 }, 'Il rentre seul, très content de lui, avec un collier qui n’est pas le sien.'),
  ], { si: animal }),
  E('ani_fin', 'Famille', [16, 92], 'Ton vieux compagnon ne se lève plus. Le vétérinaire parle doucement.', [
    c('Rester avec lui jusqu’au bout', { bonheur: -7, karma: 4, unflag: ['chien', 'chat'] }, 'Sa tête sur tes genoux. Tu lui racontes la plage.'),
    c('Attendre dehors', { bonheur: -10, unflag: ['chien', 'chat'] }, 'Tu le regrettes encore.'),
  ], { si: (s) => animal(s) && s.age - (s.lastSeen.chien_trouve ?? s.lastSeen.animal ?? s.age) >= 8, w: 2 }),
  E('ani_refuge', 'Famille', [22, 80], 'Au refuge, un vieux chien à trois pattes pose sa truffe sur ta main. « Personne ne le demande jamais. »', [
    c('L’adopter', { money: -200, flag: 'chien', bonheur: 11, karma: 6 }, 'Il court de travers et il court vite. Il dort déjà dans ton lit.'),
    c('Devenir bénévole le samedi', { karma: 5, bonheur: 5, forme: 2 }, 'Tu promènes tous ceux que personne ne demande.'),
    c('Partir vite, avant de craquer', { bonheur: -4 }, 'Tu y repenses toute la semaine.'),
  ], { si: (s) => loge(s) && !animal(s) }),
  E('ani_perroquet', 'Voisinage', [20, 85], 'Le perroquet du voisin répète vos disputes mot pour mot. Sur le balcon. Aux passants.', [
    c('Lui apprendre des compliments', { bonheur: 7, art: 1 }, 'Il crie « Quelle allure ! » à toute la rue. Le quartier va mieux.'),
    c('Vous disputer plus doucement', { bonheur: 3, rel: { lien: 'partenaire', d: 4 } }, 'Bizarrement, en chuchotant, on se dispute moins.'),
    c('Te plaindre', { bonheur: -1 }, 'Il a maintenant appris ta plainte.'),
  ], { si: (s) => immeuble(s) && conj(s).length > 0 }),
  E('log_panneau', 'Vie', [26, 85], 'Un promoteur veut raser le petit bois derrière chez toi pour y mettre un parking de 400 places.', [
    x('Monter un collectif', (s) => 0.25 + st(s, 'charisme') / 220, [{ karma: 7, reputation: 6, bonheur: 8, comp: { leadership: 30 } }, 'Deux ans de réunions. Le bois est classé. Une chouette s’en fiche.'], [{ karma: 5, bonheur: -6, comp: { leadership: 20 } }, 'Les arbres tombent un lundi matin. Vous en aviez sauvé onze.']),
    c('Signer la pétition en ligne', { karma: 1 }, 'Signature numéro 2 314.', { si: (s) => annee(s) >= 2008 }),
    c('Penser aux 400 places', { karma: -2 }, 'C’est vrai que tu ne trouves jamais à te garer.'),
  ], { si: loge }),
];
