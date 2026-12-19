// Vie de métier : gestes propres à chaque carrière, renom, échelons ajoutés, titres au féminin.
// Geste : [nom, description, stat qui aide, chance de base, effets si réussi, texte, effets si raté, texte]
// Le renom (0 à 100) mesure ce que tu vaux dans ton métier ; à 100, tu entres dans sa légende (premier champ : le but).
const G = {
  livreur: ['Le livreur que toute la ville connaît', [
    ['Battre ton record', 'Plus de courses, plus de risques.', 'forme', 0.6, { money: 240 }, '47 livraisons en un jour. Tes jambes ne te parlent plus.', { sante: -6 }, 'Portière ouverte, vol plané, pizza au plafond.'],
    ['Apprendre tous les raccourcis', 'Cours, passages, escaliers.', 'intel', 0.75, { intel: 1 }, 'Tu traverses la ville sans croiser un feu rouge.', { bonheur: -2 }, 'Un portail fermé, un chien, demi-tour.'],
    ['Défendre les autres livreurs', 'Créer un collectif.', 'charisme', 0.5, { karma: 5, charisme: 2 }, 'La plateforme recule sur la baisse des tarifs. Vous êtes deux cents à fêter ça.', { perf: -8 }, 'Ton compte est « suspendu par erreur » pendant dix jours.']]],
  plonge: ['Une table où l’on réserve un an à l’avance', [
    ['Créer un plat à toi', 'Ta signature dans l’assiette.', 'art', 0.5, { art: 3, bonheur: 4 }, 'Le plat reste à la carte. Les clients le prennent en photo avant d’y toucher.', { bonheur: -3 }, 'Le chef goûte, repose la cuillère, et ne dit rien.'],
    ['Tenir le coup de feu', 'Cent vingt couverts, une personne malade.', 'forme', 0.6, { forme: 1, charisme: 1 }, 'Pas une assiette en retard. La brigade tape sur les casseroles.', { sante: -3 }, 'Brûlure au poignet et trois tables qui s’en vont.'],
    ['Inviter un critique', 'Il ne sourit jamais.', 'art', 0.35, { notoriete: 4 }, 'Demi-page élogieuse. Le téléphone ne s’arrête plus.', { perf: -6 }, '« Une cuisine sage. » C’était la pire phrase possible.']]],
  chantier: ['Un ouvrage qui te survivra', [
    ['Finir avant la date', 'Prime au bout.', 'forme', 0.55, { money: 900 }, 'Livré avec six jours d’avance. La prime tombe.', { sante: -4 }, 'Une dalle à refaire. Les six jours d’avance deviennent douze de retard.'],
    ['Former un apprenti', 'Transmettre le métier.', 'charisme', 0.75, { karma: 4 }, 'Son premier mur est droit. Il le prend en photo pour sa mère.', { perf: -3 }, 'Il a confondu plâtre et ciment. Ça se démolit bien.'],
    ['Arrêter un chantier dangereux', 'Contre l’avis du patron.', 'charisme', 0.5, { karma: 8 }, 'L’échafaudage est refait. Deux jours plus tard, la tempête aurait tout emporté.', { perf: -10 }, '« On n’a pas de temps pour tes peurs. » Te voilà à l’écart.']]],
  caissier: ['Le magasin où les gens viennent pour toi', [
    ['Refaire le rayon à ta façon', 'Vendre mieux sans forcer.', 'intel', 0.6, { perf: 5 }, 'Les ventes du rayon doublent. La direction prend des photos.', { perf: -3 }, 'Les clients cherchent l’huile pendant trois semaines.'],
    ['Calmer un client furieux', 'Il a déjà jeté un panier.', 'charisme', 0.6, { charisme: 2 }, 'Il repart en s’excusant, avec des fleurs pour sa femme.', { bonheur: -4 }, 'Ça finit avec la sécurité et une vidéo en ligne.'],
    ['Sauver les invendus', 'Donner plutôt que jeter.', 'charisme', 0.65, { karma: 6 }, 'Quarante familles repartent chaque semaine avec un panier plein.', { perf: -3 }, 'Le siège invoque « la procédure » et tout part à la benne.']]],
  securite: ['La personne à qui on confie sa vie', [
    ['Former aux premiers secours', 'Pour toute l’équipe.', 'intel', 0.75, { intel: 1, karma: 3 }, 'Un mois plus tard, un collègue relance un cœur à l’accueil.', { bonheur: -1 }, 'Le mannequin fuit. La formation est reportée.'],
    ['Désamorcer une bagarre', 'Sans lever la main.', 'charisme', 0.55, { charisme: 2 }, 'Deux phrases, une blague. Ils repartent chacun de leur côté.', { sante: -7 }, 'Un coup part. C’est toi qui le prends.'],
    ['Protéger une célébrité', 'Une soirée, mille imprévus.', 'forme', 0.45, { money: 1500, notoriete: 2 }, 'Elle ne saura jamais combien de fois tu as évité le pire.', { perf: -7 }, 'Un fan monte sur scène avec un gâteau. Tout le monde a filmé.']]],
  aide_soignant: ['Des centaines de mains tenues', [
    ['Rester après l’heure', 'Pour une patiente seule.', 'charisme', 0.8, { karma: 6, bonheur: 2 }, 'Elle te raconte sa rencontre avec son mari. Pour la dernière fois, peut-être.', { sante: -2 }, 'Tu t’endors dans le bus et tu te réveilles au terminus.'],
    ['Proposer une autre organisation', 'Moins de course, plus de temps.', 'intel', 0.5, { perf: 6 }, 'Dix minutes de plus par patient. Tout le service respire.', { perf: -2 }, 'La note part dans un classeur nommé « À voir ».'],
    ['Préparer l’école d’infirmiers', 'Cours du soir.', 'intel', 0.6, { intel: 3 }, 'Reçu{e} aux examens blancs. Tes collègues te font un gâteau.', { bonheur: -2 }, 'Tu relis la même page quatre fois, puis tu dors dessus.']]],
  commercial: ['La voix qui vendrait du sable au désert', [
    ['Décrocher un très gros client', 'Trois mois de dîners.', 'charisme', 0.4, { money: 3500 }, 'Signature à 23 h 40. La commission paie tes vacances.', { bonheur: -4 }, 'Il signe avec ton concurrent, et t’envoie un selfie.'],
    ['Dire la vérité au client', 'Le produit n’est pas fait pour lui.', 'charisme', 0.65, { karma: 5 }, 'Il n’achète rien. Il t’envoie huit clients dans l’année.', { perf: -5 }, 'Ton chef écoutait l’appel.'],
    ['Motiver l’équipe', 'Fin de mois difficile.', 'charisme', 0.6, { charisme: 2 }, 'Objectif atteint à la dernière heure. Vous chantez dans l’open space.', { bonheur: -2 }, 'Ton discours finit dans un silence poli.']]],
  comptable: ['Le bilan que personne n’ose contester', [
    ['Trouver l’erreur', 'Il manque un centime.', 'intel', 0.65, { intel: 1, perf: 4 }, 'Page 214. Un centime, et derrière lui 80 000 € oubliés.', { bonheur: -2 }, 'Quatre nuits. Le centime court toujours.'],
    ['Sauver une petite boîte', 'Elle ferme dans un mois.', 'intel', 0.5, { karma: 6 }, 'Étalement, aide oubliée, nouveaux prix. Ils restent ouverts, et t’embrassent.', { bonheur: -3 }, 'Trop tard. Tu éteins la lumière avec eux.'],
    ['Refuser de maquiller les comptes', 'Le patron insiste.', 'charisme', 0.6, { karma: 8 }, 'Il cède. Six mois après, le contrôle fiscal ne trouve rien.', { perf: -12 }, 'Un autre signera. On te le fait bien sentir.']]],
  developpeur: ['Un programme que des millions de gens utilisent', [
    ['Coder un projet libre', 'La nuit, pour le plaisir.', 'intel', 0.5, { intel: 2, notoriete: 2 }, 'Douze mille étoiles en une semaine. Des inconnus te remercient en japonais.', { bonheur: -1 }, 'Zéro utilisateur. Mais le code est beau.'],
    ['Réparer la panne de trois heures du matin', 'Tout est rouge.', 'intel', 0.6, { perf: 7 }, 'Une virgule. Le site revient avant le café du patron.', { sante: -3 }, 'Tu redémarres tout. Il y avait une raison de ne pas le faire.'],
    ['Passer la sécurité au peigne fin', 'Avant que d’autres le fassent.', 'intel', 0.55, { money: 1200 }, 'Faille énorme, corrigée en silence. Prime et poignée de main.', { perf: -2 }, 'Rien trouvé. C’est ce qui t’inquiète.']]],
  infirmier: ['Le visage qu’on réclame au réveil', [
    ['Réussir la piqûre impossible', 'Veines invisibles, enfant terrifié.', 'forme', 0.65, { bonheur: 3 }, '« C’est déjà fini ? » Tu dessines un lion sur le pansement.', { bonheur: -2 }, 'Troisième essai. Lui pleure, toi presque.'],
    ['Tenir tête à un médecin', 'Le dosage te semble faux.', 'intel', 0.55, { karma: 6, intel: 1 }, 'Il vérifie. Il pâlit. Il te remercie devant tout le service.', { perf: -6 }, 'Le dosage était bon. Tu apprends quand même quelque chose.'],
    ['Souder l’équipe de nuit', 'Les nuits sont longues.', 'charisme', 0.65, { charisme: 2 }, 'Plus personne ne demande à changer d’horaires.', { sante: -2 }, 'Deux arrêts maladie la même semaine.']]],
  professeur: ['Des générations d’élèves', [
    ['Réveiller le fond de la classe', 'Ils n’ont jamais levé la main.', 'charisme', 0.55, { karma: 5, bonheur: 3 }, 'Au conseil, tout le monde demande ce qui s’est passé avec eux.', { bonheur: -2 }, 'Une boulette de papier. Puis une autre.'],
    ['Monter une pièce de théâtre', 'Avec ceux qui détestent lire.', 'art', 0.55, { art: 2, notoriete: 1 }, 'Le gymnase se lève pour applaudir. Un père pleure au fond.', { bonheur: -2 }, 'Le décor s’effondre à l’acte II. Ils en rient encore.'],
    ['Aider un élève en secret', 'Il dort dans une voiture.', 'charisme', 0.7, { karma: 10 }, 'Un logement en dix jours. Il a seize de moyenne au printemps.', { bonheur: -5 }, 'Il ne revient pas après les vacances.']]],
  avocat: ['Une plaidoirie qu’on cite encore', [
    ['Plaider l’indéfendable', 'Tout le monde l’a déjà condamné.', 'charisme', 0.42, { notoriete: 5, charisme: 2 }, 'Acquitté. La salle reste silencieuse une longue seconde.', { bonheur: -4 }, 'Vingt ans. Il te remercie quand même.'],
    ['Prendre un dossier gratuit', 'Une mère, une expulsion.', 'intel', 0.65, { karma: 8 }, 'Suspendue. Elle t’apporte des gâteaux chaque mois.', { bonheur: -3 }, 'Un vice de forme. Contre vous.'],
    ['Négocier un accord secret', 'Deux groupes, un café.', 'intel', 0.5, { money: 9000 }, 'Accord à six heures du matin. Tes honoraires ont beaucoup de zéros.', { perf: -6 }, 'La presse apprend tout avant la signature.']]],
  medecin: ['Une opération qui porte ton nom', [
    ['Tenter une opération rare', 'Onze heures debout.', 'intel', 0.48, { karma: 6, notoriete: 4 }, 'Il serre ta main au réveil. Tu ne sens plus tes jambes.', { bonheur: -8 }, 'Tu fais tout bien. Ça ne suffit pas.'],
    ['Publier une étude', 'Deux ans de données.', 'intel', 0.5, { intel: 3, notoriete: 2 }, 'Reprise dans le monde entier. Le protocole change partout.', { bonheur: -2 }, 'Refusée : « échantillon insuffisant ».'],
    ['Ouvrir une consultation gratuite', 'Le samedi, sans rendez-vous.', 'charisme', 0.75, { karma: 8, sante: -1 }, 'La file fait le tour du bâtiment. Tu restes jusqu’au dernier.', { perf: -2 }, 'La direction bloque la salle pour « travaux ».']]],
  police: ['L’enquête d’une vie', [
    ['Rouvrir une affaire classée', 'Une disparition, il y a vingt ans.', 'intel', 0.4, { karma: 8, notoriete: 4 }, 'Un détail sur une photo. Sa sœur sait enfin.', { bonheur: -4 }, 'Chaque piste mène à une tombe ou à un mur.'],
    ['Infiltrer une bande', 'Six mois sous un autre nom.', 'charisme', 0.45, { perf: 8, crime: 2 }, 'Quatorze arrestations à l’aube. Tu dors enfin.', { sante: -14 }, 'Ils savaient depuis le début.'],
    ['Faire du foot avec le quartier', 'Le mercredi, sans uniforme.', 'forme', 0.75, { karma: 5, bonheur: 3 }, 'L’été est plus calme que d’habitude. Personne ne sait pourquoi. Toi, si.', { bonheur: -1 }, '8-0. Ils t’appellent « la passoire ».']]],
  legion: ['Un nom gravé au mur du régiment', [
    ['Réussir le stage commando', 'Boue, froid, aucune excuse.', 'forme', 0.5, { forme: 4 }, 'Brevet cousu sur la manche. Tu dors quatorze heures.', { sante: -7 }, 'Cheville foulée au treizième jour.'],
    ['Partir en opération', 'Quatre mois loin de tout.', 'forme', 0.55, { money: 6000, karma: 2 }, 'Tout le monde rentre. C’est la seule phrase qui compte.', { sante: -16, bonheur: -8 }, 'Une mine sous le deuxième camion.'],
    ['Évacuer un village', 'Vingt minutes avant l’assaut.', 'charisme', 0.55, { karma: 12, notoriete: 2 }, 'Deux cent dix personnes. Une fillette ne lâche pas ton casque.', { bonheur: -8 }, 'Vous arrivez onze minutes trop tard.']]],
  entrepreneur: ['Une idée que tout le monde copie', [
    ['Convaincre des investisseurs', 'Douze minutes, dix diapos.', 'charisme', 0.42, { money: 15000 }, 'Ils parlent entre eux, puis demandent le RIB.', { bonheur: -4 }, '« Revenez quand vous aurez des clients. »'],
    ['Passer la semaine au service client', 'Entendre ce qui ne va pas.', 'intel', 0.7, { intel: 2, karma: 2 }, 'Tu supprimes un bouton. Les ventes montent de 18 %.', { bonheur: -3 }, 'Trois cents fois la même insulte, très bien tournée.'],
    ['Partager les bénéfices', 'Avec toute l’équipe.', 'charisme', 0.75, { karma: 8, bonheur: 3 }, 'Personne ne démissionne pendant deux ans.', { money: -3000 }, 'Deux associés menacent de partir.']]],
  reseau: ['Intouchable', [
    ['Changer tous les téléphones', 'Effacer les traces.', 'intel', 0.65, { recherche: -1 }, 'Trois mois d’écoutes réduites au silence.', { recherche: 1 }, 'Le vendeur de puces était un indic.'],
    ['Négocier une trêve', 'Deux bandes, une table.', 'charisme', 0.5, { karma: 4, reputation: 4 }, 'Poignée de main. Cet été, aucune mère ne pleure.', { sante: -10 }, 'Quelqu’un avait gardé une arme sous la table.'],
    ['Aider le quartier', 'Fournitures, loyers, packs d’eau.', 'charisme', 0.75, { karma: 3, reputation: 5 }, 'On ferme les volets quand la police pose des questions.', { reputation: -2 }, '« Ton argent sent mauvais », dit la vieille Mme Diop.']]],
  escroc: ['Le coup parfait', [
    ['Te créer une nouvelle identité', 'Passeport, passé, accent.', 'intel', 0.55, { recherche: -1 }, 'Tu es maintenant dans le commerce du thé. Tu t’y connais presque.', { recherche: 1 }, 'La photo du passeport a déjà servi à quatre personnes.'],
    ['Monter un faux gala', 'Les riches donnent bien à jeun.', 'charisme', 0.4, { money: 18000, sale: 18000, karma: -8 }, 'Champagne loué, orphelins imaginaires, vrais chèques.', { recherche: 2 }, 'Le vrai président de la vraie association est dans la salle.'],
    ['Rendre l’argent à une victime', 'Elle avait tout perdu.', 'charisme', 0.85, { karma: 12, money: -2000 }, 'Enveloppe dans la boîte aux lettres. Tu t’enfuis en courant, pour une fois à l’envers.', { recherche: 1 }, 'Elle te reconnaît à la fenêtre.']]],
  rappeur: ['Un stade qui connaît toutes les paroles', [
    ['Écrire toute la nuit', 'Une feuille, un beat, rien d’autre.', 'art', 0.6, { art: 4 }, 'Seize mesures sans une rature. Tu as la chair de poule.', { bonheur: -2 }, 'Tu déchires tout à l’aube.'],
    ['Faire un concert surprise', 'Sur le parking de ton enfance.', 'charisme', 0.6, { notoriete: 5, karma: 2 }, 'Quatre mille personnes sans une affiche. La vidéo tourne partout.', { notoriete: -2 }, 'Coupure de courant au deuxième morceau.'],
    ['Inviter un jeune du quartier sur ton morceau', 'Ce que personne n’avait fait pour toi.', 'charisme', 0.7, { karma: 6, notoriete: 2 }, 'Son couplet mange le tien. Tu souris quand même.', { bonheur: -2 }, 'Il ne vient jamais au studio.']]],
  acteur: ['Un rôle qu’on n’oublie pas', [
    ['Disparaître dans un rôle', 'Six mois de préparation.', 'art', 0.5, { art: 4, notoriete: 3 }, 'Ta mère ne te reconnaît pas à l’écran.', { sante: -4 }, 'Tu as perdu douze kilos pour une scène coupée au montage.'],
    ['Improviser', 'Le réalisateur a perdu son texte.', 'art', 0.5, { notoriete: 4 }, 'La réplique finit sur des tee-shirts.', { perf: -4 }, 'Silence. Puis : « On la refait, avec le texte. »'],
    ['Jouer au théâtre', 'Petite salle, aucun filet.', 'charisme', 0.65, { art: 3, bonheur: 3 }, 'Soixante personnes debout. Aucune caméra. C’est mieux.', { bonheur: -3 }, 'Un trou de mémoire de quarante secondes. Une vie entière.']]],
  artiste: ['Un mur devenu patrimoine', [
    ['Peindre un mur interdit', 'Sept étages, une nuit.', 'art', 0.5, { notoriete: 5, art: 3 }, 'Au matin, les gens s’arrêtent. La ville décide de le garder.', { recherche: 1 }, 'La nacelle se coince au troisième. La police attend en bas.'],
    ['Faire une fresque avec une école', 'Trente enfants, cent kilos de peinture.', 'charisme', 0.75, { karma: 6, bonheur: 4 }, 'Un dragon, des dinosaures, une mamie. Ton œuvre préférée.', { bonheur: -1 }, 'Il pleut. Le dragon fond.'],
    ['Détruire une toile en direct', 'Pendant sa vente.', 'art', 0.4, { money: 8000, notoriete: 6 }, 'Elle vaut le double, en morceaux.', { money: -1500 }, 'L’acheteur voulait surtout le cadre.']]],
  influenceur: ['Une voix qui compte', [
    ['Vivre un mois hors ligne', 'Et le raconter.', 'charisme', 0.55, { bonheur: 8, notoriete: 3 }, 'Ta vidéo la plus vue est celle où il ne se passe rien.', { notoriete: -5 }, 'L’algorithme t’a oublié{e}.'],
    ['Lancer une cagnotte', 'Pour une famille, en direct.', 'charisme', 0.6, { karma: 9, notoriete: 4 }, 'Cent quarante mille euros en une nuit. Tu pleures en direct, pour de vrai.', { notoriete: -3 }, 'Une rumeur dit que tu as gardé l’argent.'],
    ['Refuser un produit douteux', 'Une pilule miracle, 20 000 €.', 'intel', 0.8, { karma: 6 }, 'Trois concurrents l’ont prise. Trois excuses en vidéo le mois suivant.', { bonheur: -2 }, 'La marque raconte que tu demandais plus.']]],
  politique: ['Une loi à ton nom', [
    ['Défendre un texte toute la nuit', 'Salle à moitié vide.', 'charisme', 0.5, { charisme: 2, notoriete: 4, gouv: { pop: 4 } }, 'Adopté à quatre heures, à trois voix près.', { bonheur: -3 }, 'Rejeté. Personne ne l’avait lu, sauf toi.'],
    ['Recevoir les gens sans filtre', 'Samedi matin, porte ouverte.', 'charisme', 0.7, { karma: 4, gouv: { pop: 5 } }, 'Un poteau, un papier, un logement. Trente vies un peu moins lourdes.', { bonheur: -2 }, 'Un homme crie une heure. Il avait raison sur presque tout.'],
    ['Passer dans une émission grand public', 'Costume, blagues, pièges.', 'charisme', 0.5, { notoriete: 6, gouv: { pop: 4 } }, 'Ta réplique devient un refrain.', { notoriete: 2, gouv: { pop: -5 } }, 'On te demande le prix d’une baguette. Tu réponds huit euros.']]],
  dictateur: ['Une statue que personne n’ose renverser', [
    ['Présider un défilé', 'Deux heures de chars au soleil.', 'charisme', 0.65, { gouv: { loyaute: 6, pop: 3 } }, 'Pas un bouton de travers. Les généraux sourient, pour une fois.', { gouv: { loyaute: -3 } }, 'Un char cale juste devant la tribune.'],
    ['Faire écrire ta biographie', 'Trois tomes, obligatoires à l’école.', 'art', 0.6, { notoriete: 3, gouv: { pop: 3 } }, 'Selon le chapitre 4, tu marchais à six mois.', { notoriete: -2 }, 'L’écrivain s’enfuit avec le vrai manuscrit.'],
    ['Te promener incognito', 'Fausses lunettes, vrai marché.', 'charisme', 0.5, { karma: 5, gouv: { pop: 2, secu: 2 } }, 'Tu entends ce que personne n’ose te dire. Le prix du riz baisse le lendemain.', { sante: -6 }, 'Reconnu{e} au troisième étal. La garde te sort sous les tomates.']]],
  foot: ['Un numéro retiré à jamais', [
    ['Rester après l’entraînement', 'Cent coups francs par soir.', 'forme', 0.7, { forme: 3 }, 'Le quatre-vingt-dix-neuvième touche la barre et entre.', { sante: -5 }, 'L’adducteur lâche.'],
    ['Marquer dans le derby', 'Tout le monde t’attend.', 'forme', 0.4, { notoriete: 5, bonheur: 6 }, 'Tête, 91e minute. On te paie le café pendant un an.', { bonheur: -5 }, 'Penalty au-dessus. Le gardien adverse danse.'],
    ['Visiter un hôpital d’enfants', 'Sans journaliste.', 'charisme', 0.85, { karma: 8 }, 'Il te bat au jeu vidéo, quatre à zéro, perfusion au bras.', { bonheur: -5 }, 'Le lit du petit Yanis est vide.']]],
  basket: ['Une bannière au plafond de la salle', [
    ['Travailler ton tir', 'Mille tirs, tous les jours.', 'forme', 0.7, { forme: 3 }, 'Le filet ne fait presque plus de bruit.', { sante: -4 }, 'Tendinite au coude.'],
    ['Prendre le dernier tir', 'Deux secondes, un point de retard.', 'forme', 0.42, { notoriete: 5, bonheur: 5 }, 'Le ballon tourne, hésite, tombe. Dedans.', { bonheur: -5 }, 'Contré. La photo finit en poster chez l’adversaire.'],
    ['Rénover le terrain de ton quartier', 'Là où tout a commencé.', 'charisme', 0.8, { karma: 7, money: -2000 }, 'Nouveau sol, nouveaux paniers. Les petits jouent jusqu’à minuit.', { bonheur: -2 }, 'La mairie demande un formulaire, puis un autre.']]],
  boxe: ['Une ceinture et le respect', [
    ['Camp d’entraînement en montagne', 'Huit semaines sans téléphone.', 'forme', 0.65, { forme: 5 }, 'Tu redescends avec un autre regard.', { sante: -6 }, 'Côte fêlée à l’entraînement.'],
    ['Défier le favori', 'Devant les caméras.', 'charisme', 0.5, { notoriete: 5 }, 'Défi accepté. Les places partent en neuf minutes.', { notoriete: -3 }, 'Ton rival te regarde, bâille, et s’en va.'],
    ['Ouvrir la salle aux jeunes', 'Gants prêtés, respect exigé.', 'charisme', 0.8, { karma: 7 }, 'Une gamine de douze ans frappe plus juste que toi à son âge.', { bonheur: -1 }, 'Trois paires de gants disparaissent.']]],
  entraineur: ['Une équipe qui joue comme toi', [
    ['Inventer un système de jeu', 'Trois nuits de tableau blanc.', 'intel', 0.55, { intel: 2, perf: 5 }, 'L’adversaire ne comprend rien pendant une heure.', { perf: -5 }, 'Tes joueurs non plus.'],
    ['Lancer une recrue inconnue', 'Dix-sept ans, premier match.', 'charisme', 0.5, { karma: 4, notoriete: 2 }, 'But. Et un regard vers toi avant de fêter.', { perf: -4 }, 'Trop tôt. Tu prends tout sur toi devant les micros.'],
    ['Secouer le vestiaire', 'Trois buts de retard à la pause.', 'charisme', 0.45, { charisme: 3 }, 'Quatre à trois. Personne ne répétera ce que tu as dit.', { bonheur: -3 }, 'Six à zéro. Une bouteille d’eau contre le mur.']]],
  investisseur: ['Les entreprises de demain portent ta signature', [
    ['Écouter cent pitchs', 'Une semaine de présentations.', 'intel', 0.55, { intel: 2, perf: 5 }, 'Au quatre-vingt-dix-septième, tu sens quelque chose. Tu signes le soir même.', { bonheur: -3 }, 'Cent fois la même appli de livraison. Tu rentres vidé{e}.'],
    ['Miser gros sur une intuition', 'Contre l’avis de tes associés.', 'intel', 0.35, { money: 60000, notoriete: 3 }, 'L’entreprise vaut dix fois ta mise deux ans plus tard.', { money: -40000 }, 'Faillite en dix-huit mois. Tu gardes le tee-shirt.'],
    ['Accompagner tes fondateurs', 'Un dîner par mois avec chacun.', 'charisme', 0.65, { charisme: 2, karma: 3 }, 'Une fondatrice te remercie dans son discours d’introduction en Bourse.', { perf: -3 }, 'Ils écoutent poliment, puis font l’inverse.']]],
  consultant: ['La voix des grands soirs', [
    ['Prédire le résultat', 'En direct, sans filet.', 'intel', 0.4, { notoriete: 5 }, 'Score exact. On t’appelle « l’oracle » pendant une semaine.', { notoriete: -2 }, 'Tout l’inverse. Le montage est cruel.'],
    ['Faire pleurer la France', 'Raconter un adieu.', 'charisme', 0.55, { charisme: 2, notoriete: 2 }, 'Silence dans le studio. Même la régie renifle.', { bonheur: -2 }, 'Ton micro était coupé.'],
    ['Dénoncer un scandale', 'Dopage, matchs arrangés.', 'charisme', 0.5, { karma: 8 }, 'Une enquête s’ouvre. Des jeunes te remercient en privé.', { perf: -8 }, 'La chaîne coupe pour la publicité.']]],
  producteur: ['Le son de toute une époque', [
    ['Découvrir un talent', 'Quarante maquettes par jour.', 'art', 0.42, { notoriete: 4, money: 6000 }, 'Maquette 39. Tu rappelles avant la fin du morceau.', { bonheur: -2 }, 'Tu avais dit non. Le morceau est numéro un.'],
    ['Réparer un album raté', 'Dix jours avant la sortie.', 'art', 0.55, { art: 3, perf: 5 }, 'Tu enlèves presque tout. C’était ça.', { sante: -3 }, 'Le fichier s’appelle « final_final_7 ».'],
    ['Rendre ses droits à un artiste', 'Le contrat était injuste.', 'charisme', 0.8, { karma: 9, money: -4000 }, 'Il t’offre son prochain disque. Gratuitement.', { bonheur: -2 }, 'Tes associés ne te parlent plus.']]],
  realisateur: ['Un film qu’on montre dans les écoles', [
    ['Tourner une scène folle', 'Une seule prise, quatre cents figurants.', 'art', 0.48, { notoriete: 4, art: 3 }, '« Coupez. » Puis quatre cents personnes hurlent de joie.', { perf: -5 }, 'Un figurant regarde la caméra. Il fait coucou.'],
    ['Tenir tête à la production', 'On te réclame une fin heureuse.', 'charisme', 0.5, { art: 2, karma: 3 }, 'La salle sort en silence. C’était la bonne fin.', { perf: -6 }, 'On ajoute un chien qui revient à la maison.'],
    ['Filmer ta propre histoire', 'La vraie, cette fois.', 'art', 0.55, { art: 4, bonheur: 5, notoriete: 3 }, 'Ta famille reste assise jusqu’au bout du générique.', { bonheur: -5 }, 'Tu effaces tout la veille du montage.']]],
  directeur_artistique: ['Une image qui change une époque', [
    ['Imposer une idée risquée', 'La marque voulait du bleu.', 'art', 0.5, { notoriete: 4, art: 2 }, 'La campagne fait parler tout le pays.', { perf: -6 }, 'Ce sera bleu.'],
    ['Former des débutants', 'Regard neuf, zéro technique.', 'charisme', 0.75, { karma: 4 }, 'L’un d’eux te remplacera un jour. Ça te va.', { perf: -2 }, 'Ils ont tout centré. Tout.'],
    ['Travailler pour une cause', 'Gratuitement.', 'art', 0.65, { karma: 7, art: 2 }, 'L’affiche est dans toutes les écoles. Les appels au numéro d’aide doublent.', { bonheur: -2 }, 'Neuf versions, puis le projet s’arrête.']]],
};

// Échelons ajoutés en haut des grilles (toujours à la fin : les anciennes sauvegardes gardent leur place)
export const ECHELONS = {
  livreur: [['Responsable de dépôt', 2700], ['Directeur logistique', 4600]], plonge: [['Chef étoilé', 6800]], chantier: [['Directeur de travaux', 5600]],
  caissier: [['Directeur régional', 6200]], securite: [['Directeur de la sécurité', 5900]], aide_soignant: [['Responsable d’équipe soignante', 2500]],
  commercial: [['Directeur général', 12500]], comptable: [['Directeur financier', 9800]], developpeur: [['Directeur technique mondial', 15500]],
  infirmier: [['Directeur des soins', 4900]], professeur: [['Proviseur', 4500], ['Recteur d’académie', 7600]], avocat: [['Bâtonnier', 29000]],
  medecin: [['Professeur de médecine', 14000]], police: [['Commissaire divisionnaire', 7400], ['Préfet de police', 10800]],
  legion: [['Major de régiment', 3600], ['Commandant', 5200], ['Général', 8600]], entrepreneur: [['Magnat mondial', 110000]], escroc: [['Cerveau de réseau', 42000]],
};

export const METIERS = Object.fromEntries(Object.entries(G).map(([id, [but, gestes]]) => [id, {
  but, gestes: gestes.map(([nom, desc, stat, p, ok, r, ko, rko], i) => ({ id: `m_${id}_${i}`, nom, desc, stat, p, ok, r, ko, rko })),
}]));
export const PALIERS = [[25, 'Nom qui circule'], [50, 'Référence du métier'], [75, 'Grand nom'], [100, 'Légende du métier']];
export const palier = (n) => PALIERS.filter(([x]) => n >= x).at(-1)?.[1] || 'Encore dans l’ombre';

// ---------- Titres au féminin ----------
const FEM = {
  Livreur: 'Livreuse', Plongeur: 'Plongeuse', Cuisinier: 'Cuisinière', Chef: 'Cheffe', étoilé: 'étoilée', Maçon: 'Maçonne', Conducteur: 'Conductrice', Employé: 'Employée', Caissier: 'Caissière',
  principal: 'principale', Directeur: 'Directrice', général: 'générale', régional: 'régionale', financier: 'financière', Agent: 'Agente', 'Aide-soignant': 'Aide-soignante', référent: 'référente',
  Commercial: 'Commerciale', commercial: 'commerciale', Assistant: 'Assistante', Développeur: 'Développeuse', Infirmier: 'Infirmière', spécialisé: 'spécialisée', Professeur: 'Professeure', certifié: 'certifiée',
  agrégé: 'agrégée', Proviseur: 'Proviseure', Recteur: 'Rectrice', Avocat: 'Avocate', collaborateur: 'collaboratrice', associé: 'associée', Bâtonnier: 'Bâtonnière', Gardien: 'Gardienne', Brigadier: 'Brigadière',
  Lieutenant: 'Lieutenante', Commandant: 'Commandante', Préfet: 'Préfète', Caporal: 'Caporale', Sergent: 'Sergente', Adjudant: 'Adjudante', Général: 'Générale', Fondateur: 'Fondatrice', Patron: 'Patronne',
  Entrepreneur: 'Entrepreneuse', Guetteur: 'Guetteuse', Charbonneur: 'Charbonneuse', Gérant: 'Gérante', Baron: 'Baronne', Arnaqueur: 'Arnaqueuse', Fraudeur: 'Fraudeuse', Rappeur: 'Rappeuse', Figurant: 'Figurante',
  Graffeur: 'Graffeuse', reconnu: 'reconnue', exposé: 'exposée', 'Micro-influenceur': 'Micro-influenceuse', Influenceur: 'Influenceuse', Créateur: 'Créatrice', Conseiller: 'Conseillère', municipal: 'municipale',
  Député: 'Députée', Premier: 'Première', Président: 'Présidente', Dictateur: 'Dictatrice', Boxeur: 'Boxeuse', Champion: 'Championne', Joueur: 'Joueuse', Entraîneur: 'Entraîneuse', adjoint: 'adjointe',
  Consultant: 'Consultante', Investisseur: 'Investisseuse', Associé: 'Associée', Producteur: 'Productrice', Réalisateur: 'Réalisatrice', indépendant: 'indépendante',
};
export const feminin = (t) => t.split(' ').map((m) => FEM[m] || m).join(' ');

// V1.8 : entourage des grandes carrières. Deux personnes du métier (lien collègue + rôle) qui reviennent dans les scènes
// de scenarios/carrieres.js et se souviennent de tes choix. Rôle : [nom au masculin, nom au féminin].
export const ROLES = {
  coach: ['entraîneur', 'entraîneure'], coequipier: ['coéquipier', 'coéquipière'], rival: ['rival', 'rivale'],
  dircab: ['directeur de cabinet', 'directrice de cabinet'], associe: ['associé', 'associée'], producteur: ['producteur', 'productrice'],
  cineaste: ['réalisateur fétiche', 'réalisatrice fétiche'], prodige: ['joueur prodige', 'joueuse prodige'],
  // Chantier Crime et justice : les personnes que l'on peut balancer
  gerant: ['gérant du point', 'gérante du point'], tete: ['tête du réseau', 'tête du réseau'], complice: ['complice', 'complice'],
  preparateur: ['préparateur physique', 'préparatrice physique'], conseiller: ['conseiller fiscal', 'conseillère fiscale'],
  // Police à accès progressif (plan rejouabilité, § 20.8) : l'équipe qui revient d'une scène à l'autre
  formateur: ['formateur', 'formatrice'], camarade: ['camarade de promo', 'camarade de promo'], chefbrigade: ['chef de brigade', 'cheffe de brigade'],
  binome: ['binôme', 'binôme'], mentor: ['collègue expérimenté', 'collègue expérimentée'],
  // Interlocuteurs des spécialités de police (src/data/specialites.js)
  mediateur: ['médiateur du quartier', 'médiatrice du quartier'], magistrat: ['juge d’instruction', 'juge d’instruction'],
  analyste: ['analyste financier', 'analyste financière'], educ: ['éducateur', 'éducatrice'],
  // La vie du service (src/engine/service.js)
  recrue: ['jeune collègue à former', 'jeune collègue à former'], admin: ['secrétaire du commissariat', 'secrétaire du commissariat'], voisin: ['chef de la BAC', 'cheffe de la BAC'],
  president: ['président de club', 'présidente de club'], fondateur: ['fondateur', 'fondatrice'], protege: ['protégé', 'protégée'], muse: ['acteur fétiche', 'actrice fétiche'],
};
// Par carrière : [rôle, écart d'âge [min, max], affection de départ, supérieur, même genre que toi (sport)]
export const ENTOURAGE = {
  foot: [['coach', [12, 25], 50, 1], ['coequipier', [-2, 3], 62, 0, 1]],
  basket: [['coach', [12, 25], 50, 1], ['coequipier', [-2, 3], 62, 0, 1]],
  boxe: [['coach', [15, 30], 60, 1], ['rival', [-3, 3], 35, 0, 1]],
  politique: [['dircab', [-8, 6], 60], ['rival', [-5, 10], 30]],
  entrepreneur: [['associe', [-4, 6], 65]],
  rappeur: [['producteur', [-2, 6], 65], ['rival', [-3, 3], 30]],
  acteur: [['cineaste', [8, 25], 58], ['rival', [-3, 4], 40]],
  entraineur: [['prodige', [-18, -14], 55], ['president', [10, 25], 45, 1]],
  producteur: [['protege', [-14, -6], 60]],
  realisateur: [['muse', [-15, 0], 55]],
  investisseur: [['fondateur', [-15, -5], 55]],
  reseau: [['gerant', [3, 10], 45, 1], ['tete', [12, 25], 30, 1]],
  escroc: [['complice', [-3, 6], 55]],
};
const voyelle = (t) => /^[aeéèêiîoôuh]/i.test(t);
/** « ton entraîneure », « ta rivale », « ton ancien coéquipier » : un rôle avec son déterminant. */
export const roleBas = (r) => {
  const n = ROLES[r.role]?.[r.genre === 'f' ? 1 : 0];
  if (!n) return null;
  if (r.lien === 'excollegue') return `${r.genre === 'f' ? 'ton ancienne' : 'ton ancien'} ${n}`;
  return `${r.genre === 'f' && !voyelle(n) ? 'ta' : 'ton'} ${n}`;
};
/** « Entraîneure », « Ancien rival » : le rôle comme titre de fiche. */
export const roleNom = (r) => {
  const n = ROLES[r.role]?.[r.genre === 'f' ? 1 : 0];
  if (!n) return null;
  return r.lien === 'excollegue' ? `${r.genre === 'f' ? 'Ancienne' : 'Ancien'} ${n}` : n[0].toUpperCase() + n.slice(1);
};
