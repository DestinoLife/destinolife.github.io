// Affaires fictives de la police (docs/ROADMAP_REJOUABILITE_ET_DESTINS.md § 20.6 « Enquêter sur le terrain »).
// Chaque affaire a deux versions tirées au hasard : la vérité, les témoignages et la fausse piste changent,
// pour qu'une deuxième partie ne se joue pas de mémoire. Tout reste au niveau du récit : aucune technique réelle.
//
// sources  : démarches de terrain (libellé du choix). On n'a pas le temps de toutes les faire.
// pistes   : ce qu'on peut présenter au chef (suspect, ou hypothèse pour une disparition).
// versions : dit = ce que révèle chaque démarche ; lectures = [ce que tu en conclus, démarches nécessaires, juste ?] ;
//            vrai = la piste exacte ; verite = ce qui s'est réellement passé.
// {chef}, {binome}, {mentor}, {rival} : prénoms de ton équipe (src/engine/enquete.js).
export const AFFAIRES = {
  tilleuls: {
    titre: 'Cambriolages, résidence des Tilleuls', type: 'Vol',
    signal: 'Trois appartements cambriolés en un mois, résidence des Tilleuls. Aucune porte forcée, aucune trace sur les serrures.',
    brief: '« Pas d’effraction, donc quelqu’un a les clés. Le quartier commence à parler. Je te le confie. »',
    sources: { gardienne: 'Interroger la gardienne', voisin: 'Frapper chez le voisin du troisième', camera: 'Récupérer la caméra du parking', victime: 'Réentendre la dernière victime' },
    pistes: { nettoyage: 'L’agent de la société de nettoyage', morel: 'Le fils Morel, déjà condamné', neveu: 'Le neveu de la gardienne' },
    versions: [
      {
        vrai: 'nettoyage',
        dit: {
          gardienne: '« Le fils Morel traîne dans le hall tous les soirs. Avec son casier, vous voyez ce que je veux dire. »',
          voisin: '« Le soir du dernier vol, vers 22 h, un chariot dans l’escalier. Comme ceux des agents d’entretien. »',
          camera: 'Sur l’image du parking, la camionnette de la société de nettoyage entre à 22 h 08. Elle ne travaille jamais le soir.',
          victime: '« Les doubles des clés ? La gardienne en a un. Et la société de nettoyage, pour les caves. »',
        },
        lectures: [['La société de nettoyage, là un soir où elle ne travaille pas', ['camera'], 1], ['Un chariot d’entretien, et des doubles chez la société', ['voisin', 'victime'], 1], ['Le fils Morel, toujours dans le hall', ['gardienne'], 0]],
        verite: 'un agent de la société de nettoyage gardait un double de toutes les clés. Les bijoux dormaient dans son garage.',
      },
      {
        vrai: 'neveu',
        dit: {
          gardienne: '« Mon neveu ? Il tient la loge le week-end, c’est tout. Regardez plutôt le fils Morel. »',
          voisin: '« Des pas légers vers minuit, un samedi. Puis un scooter qui démarre en bas. »',
          camera: 'Un scooter sort du parking à 0 h 12, le samedi du dernier vol. La plaque est floue, le casque rouge bien visible.',
          victime: '« La gardienne range nos doubles dans sa loge. Et le week-end, c’est son neveu qui la tient. »',
        },
        lectures: [['Tous les vols ont lieu le week-end, quand le neveu tient la loge', ['victime'], 1], ['Un scooter qui part à minuit, juste après le bruit', ['voisin', 'camera'], 1], ['Le fils Morel et son casier', ['gardienne'], 0]],
        verite: 'le neveu de la gardienne empruntait les doubles de la loge le week-end. Le casque rouge pendait dans son entrée.',
      },
    ],
  },

  ines: {
    titre: 'Disparition d’Inès, 16 ans', type: 'Disparition', agir: 'Lancer les recherches sur cette piste', classer: 'Attendre qu’elle rentre d’elle-même', sansAveux: 1,
    signal: 'Une mère signale la disparition de sa fille, Inès, 16 ans. « Depuis deux jours. Elle ne répond plus. »',
    brief: '« Une mineure. On ne laisse rien traîner, et on ne panique personne. Tu t’en occupes, tout de suite. »',
    sources: { mere: 'Réentendre la mère', amie: 'Voir sa meilleure amie', lycee: 'Passer au lycée', messages: 'Lire ses derniers messages, avec la mère' },
    pistes: { papy: 'Elle est partie chez son grand-père', lucas: 'Elle a suivi « Lucas », connu en ligne', copine: 'Elle se cache chez une copine' },
    rPiste: 'Tu concentres les recherches là-dessus.',
    versions: [
      {
        vrai: 'papy',
        dit: {
          mere: '« Une dispute, rien de grave. Son grand-père ? On ne se parle plus depuis des années. »',
          amie: '« Elle parlait à un certain Lucas, en ligne. Mais surtout, elle disait que son papy lui manquait. »',
          lycee: 'La CPE est formelle : Inès est absente depuis cinq jours, pas deux. La mère n’a jamais rappelé le lycée.',
          messages: 'Dernier message, il y a cinq jours : « C’est quoi l’adresse déjà, à Fécamp ? » Envoyé à un numéro enregistré « Papy ».',
        },
        lectures: [['Une question d’adresse envoyée à « Papy »', ['messages'], 1], ['Cinq jours d’absence, pas deux : la mère cache une dispute', ['lycee', 'mere'], 1], ['Ce Lucas en ligne, plus âgé qu’elle', ['amie'], 0]],
        verite: 'Inès était chez son grand-père, à Fécamp, saine et sauve. Elle avait fui les disputes. Un juge des enfants suit la famille.',
      },
      {
        vrai: 'copine',
        dit: {
          mere: '« Elle a pris ses affaires de cours. Elle n’est pas partie loin, je le sens. »',
          amie: 'Maëlle, sa meilleure amie : « Je ne sais rien. » Elle évite ton regard ; son téléphone vibre sans arrêt.',
          lycee: 'La CPE l’a aperçue hier devant le lycée, de loin, avec Maëlle. Inès s’est éloignée en la voyant.',
          messages: 'Plus rien depuis deux jours. Avant : des dizaines de messages par jour avec un certain Lucas.',
        },
        lectures: [['Vue devant le lycée avec Maëlle, qui dit ne rien savoir', ['lycee', 'amie'], 1], ['Elle a emporté ses affaires de cours : elle reste dans le coin', ['mere'], 1], ['Les dizaines de messages avec Lucas', ['messages'], 0]],
        verite: 'Inès dormait chez Maëlle depuis deux jours, cachée dans sa chambre. Elle ne voulait plus rentrer. Un éducateur prend le relais.',
      },
    ],
  },

  roussel: {
    titre: 'L’argent de Mme Roussel', type: 'Escroquerie',
    signal: 'Mme Roussel, 84 ans, a perdu 3 000 € d’économies. Elle ne sait plus vraiment comment. Sa banque a donné l’alerte.',
    brief: '« Les escroqueries aux personnes âgées, c’est rarement un seul coup. Trouve qui, et vérifie s’il y en a d’autres. »',
    sources: { victime: 'Écouter Mme Roussel, sans la presser', banque: 'Demander les opérations à la banque', voisine: 'Parler à la voisine de palier', pharmacien: 'Passer à la pharmacie du coin' },
    pistes: { faux: 'Les faux dépanneurs de la camionnette', dylan: 'Dylan, le jeune voisin qui fait ses courses', neveu: 'Son neveu, criblé de dettes' },
    versions: [
      {
        vrai: 'faux',
        dit: {
          victime: '« Un monsieur très poli, en bleu de travail. Il a dit que mes tuyaux allaient exploser. C’était mardi… ou l’autre mardi. »',
          banque: 'Retrait de 3 000 € au guichet, un mardi. L’employée s’en souvient : la dame était accompagnée d’un homme en bleu de travail.',
          voisine: '« C’est forcément le petit Dylan. Il fait ses courses, il connaît son code. »',
          pharmacien: '« Une camionnette “Dépannage Express” tourne dans toutes les rues où vivent des personnes âgées. »',
        },
        lectures: [['L’homme en bleu, au guichet comme chez elle', ['victime', 'banque'], 1], ['Une camionnette qui vise les rues des personnes âgées', ['pharmacien'], 1], ['Dylan connaît son code', ['voisine'], 0]],
        verite: 'deux faux dépanneurs écumaient le quartier : onze victimes, toutes âgées. La camionnette est saisie.',
      },
      {
        vrai: 'neveu',
        dit: {
          victime: '« Mon neveu passe le dimanche. Il est gentil. Il m’a aidée à remplir un papier pour la banque, je crois. »',
          banque: 'Aucun retrait au guichet : trois virements en ligne, un dimanche soir, vers le compte d’une société inconnue.',
          voisine: '« C’est forcément le petit Dylan. Il fait ses courses, il connaît son code. »',
          pharmacien: '« Son neveu est venu chercher ses médicaments. Il m’a parlé de ses dettes sans que je demande rien. »',
        },
        lectures: [['Des virements le dimanche, le jour où vient le neveu', ['victime', 'banque'], 1], ['Un neveu endetté qui « aide » pour les papiers', ['pharmacien'], 1], ['Dylan connaît son code', ['voisine'], 0]],
        verite: 'le neveu avait fait signer une procuration à sa tante. Il remboursait ses dettes avec les économies de la vieille dame.',
      },
    ],
  },

  samedi: {
    titre: 'Les cris du samedi soir', type: 'Violences',
    signal: 'Appel des voisins, un samedi à 23 h : des cris, puis plus rien. Sur place, une femme au visage marqué ouvre la porte.',
    brief: '« Elle dit qu’elle est tombée. Les voisins disent autre chose. Prends le temps qu’il faut, mais ne la mets pas en danger. »',
    sources: { victime: 'Lui parler seul{e} à seule', voisin: 'Entendre le voisin qui a appelé', urgences: 'Interroger le médecin des urgences', fille: 'Parler doucement à sa fille' },
    pistes: { mari: 'Son mari', ex: 'Son ancien compagnon', chute: 'Un accident, comme elle le dit' },
    versions: [
      {
        vrai: 'mari',
        dit: {
          victime: '« Je suis tombée dans l’escalier. Je suis maladroite. » Elle garde des manches longues, en plein mois de juin.',
          voisin: '« Des cris presque tous les samedis. Le mari rentre tard, il claque les portes. Après, plus rien. »',
          urgences: 'Trois passages aux urgences en un an. Le médecin note des bleus d’âges différents, « peu compatibles avec une chute ».',
          fille: 'Sa fille, douze ans, ne dit presque rien. Puis, tout bas : « Papa, il crie quand il a bu. Après, maman pleure. »',
        },
        lectures: [['Des bleus d’âges différents : pas une seule chute', ['urgences'], 1], ['Les cris du samedi, quand le mari rentre', ['voisin', 'fille'], 1], ['Elle dit qu’elle est maladroite', ['victime'], 0]],
        verite: 'le mari frappait depuis des années. Le juge l’éloigne du domicile ; elle et sa fille sont mises à l’abri.',
      },
      {
        vrai: 'ex',
        dit: {
          victime: '« Je suis tombée. » Puis, en voyant ton regard : « Ce n’est pas mon mari. Ne lui faites pas de mal. »',
          voisin: '« Des cris le samedi, oui. Pas le mari : un autre homme, qui sonne et qui hurle dans l’interphone. »',
          urgences: 'Trois passages aux urgences, toujours un samedi soir, toujours quand le mari était de garde à l’hôpital.',
          fille: 'Sa fille, douze ans : « Le monsieur d’avant, il attend maman en bas. Papa veut porter plainte, maman a peur. »',
        },
        lectures: [['Les blessures arrivent quand le mari travaille', ['urgences'], 1], ['Un autre homme qui hurle dans l’interphone', ['voisin', 'fille'], 1], ['Elle protège son mari', ['victime'], 0]],
        verite: 'l’ancien compagnon la harcelait depuis leur rupture. Il est interpellé en bas de l’immeuble ; elle porte enfin plainte.',
      },
    ],
  },

  scelles: {
    titre: 'L’argent des scellés', type: 'Affaire interne', annees: 3,
    signal: 'Contrôle de routine : il manque 6 000 € dans la salle des scellés de ton propre commissariat.',
    brief: '« Ça reste entre nous, pour l’instant. Je n’ai confiance qu’en peu de monde ici. Ne me déçois pas. »',
    sources: { registre: 'Éplucher le registre des scellés', camera: 'Visionner la caméra de la salle', rival: 'Interroger {rival}', mentor: 'Prendre un café avec {mentor}' },
    pistes: { rival: '{rival}, qui t’a toujours eu dans le nez', nuit: 'Le brigadier de l’équipe de nuit', greffe: 'L’agent du greffe' },
    versions: [
      {
        vrai: 'nuit',
        dit: {
          registre: 'Le registre a été corrigé au crayon : 18 000 € saisis, 12 000 € inscrits. La correction date d’une nuit de mars.',
          camera: 'La caméra de la salle est « en panne » depuis trois semaines. Personne n’a jamais demandé sa réparation.',
          rival: '{rival} hausse les épaules : « Demande à l’équipe de nuit. Leur brigadier signe toujours le registre sans témoin. »',
          mentor: '{mentor}, à voix basse : « Ça traîne depuis des années, ces histoires. Fais attention à qui tu poses la question. »',
        },
        lectures: [['Une correction faite de nuit, signée sans témoin', ['registre', 'rival'], 1], ['Une caméra en panne que personne ne fait réparer', ['camera'], 1], ['{rival} détourne l’attention un peu vite', ['rival'], 0]],
        verite: 'le brigadier de nuit se servait dans les saisies depuis deux ans. L’inspection générale prend le dossier.',
      },
      {
        vrai: 'greffe',
        dit: {
          registre: 'Les chiffres du registre sont justes. Mais trois scellés sont partis « au tribunal » sans bordereau de retour.',
          camera: 'La caméra marche. On y voit l’agent du greffe sortir avec une boîte, un vendredi à 18 h 40, après la fermeture.',
          rival: '{rival} : « Moi, je ne mets jamais les pieds dans cette salle. Va voir le greffe, ils ont toutes les clés. »',
          mentor: '{mentor} : « Le greffe ? Un type discret. Il s’est acheté une voiture neuve en février, ça m’a étonné. »',
        },
        lectures: [['Des scellés partis sans bordereau de retour', ['registre'], 1], ['Une boîte qui sort après la fermeture', ['camera'], 1], ['{rival} évite la salle des scellés', ['rival'], 0]],
        verite: 'l’agent du greffe revendait des objets saisis. L’inspection générale le suspend ; il avoue dès la première audition.',
      },
    ],
  },
  // ---------- Affaires des spécialités (src/data/specialites.js) ----------
  lilas: {
    titre: 'Les scooters des Lilas', type: 'Vols en série', spe: 'proximite',
    signal: 'Onze scooters volés en deux mois dans le quartier des Lilas. Les habitants parlent de rodéos la nuit, et de « ceux d’en face ».',
    brief: '« Tu connais le quartier mieux que personne. Trouve d’où ça vient avant que ça tourne mal. »',
    sources: { commercants: 'Faire le tour des commerçants', educ: 'Voir l’éducateur de rue', parking: 'Interroger le gardien du parking', square: 'Discuter avec les mères au square' },
    pistes: { garage: 'Le garagiste de la rue des Lilas', bande: 'Une bande venue d’une autre cité', gamins: 'Les gamins du quartier qui font les rodéos' },
    versions: [
      {
        vrai: 'garage',
        dit: {
          commercants: '« Les gamins font du bruit, mais ils n’ont pas de quoi revendre onze scooters. Ça part quelque part. »',
          educ: '« Les rodéos ? Toujours les trois mêmes scooters, ceux des grands frères. Pas des volés. »',
          parking: 'Le gardien a noté une camionnette de dépannage, garée à 3 h du matin, deux nuits de vols sur trois.',
          square: '« Le garagiste vend des pièces de scooter à moitié prix depuis cet été. Tout le monde en achète. »',
        },
        lectures: [['Une dépanneuse dans le parking les nuits de vols', ['parking'], 1], ['Des pièces à moitié prix chez le garagiste', ['square', 'commercants'], 1], ['Les rodéos des gamins, toutes les nuits', ['educ'], 0]],
        verite: 'le garagiste démontait les scooters volés et revendait les pièces. Les rodéos n’avaient rien à voir.',
      },
      {
        vrai: 'bande',
        dit: {
          commercants: '« Ils arrivent à quatre, casques intégraux, et ils repartent vers le périphérique. Pas des têtes d’ici. »',
          educ: '« Les petits d’ici ont peur. Quelqu’un est venu leur dire de se taire. »',
          parking: 'Sur le registre du gardien, deux voitures immatriculées dans le département voisin, les nuits des vols.',
          square: '« Le garagiste vend des pièces de scooter à moitié prix depuis cet été. Tout le monde en achète. »',
        },
        lectures: [['Des voitures d’ailleurs, les nuits des vols', ['parking'], 1], ['Des visages inconnus, qui repartent vers le périphérique', ['commercants', 'educ'], 1], ['Les pièces bon marché du garagiste', ['square'], 0]],
        verite: 'une bande d’une cité voisine volait sur commande et intimidait les gamins pour qu’ils se taisent.',
      },
    ],
  },

  bijouterie: {
    titre: 'Le braquage de la bijouterie Arnal', type: 'Vol à main armée', spe: 'pj',
    signal: 'Bijouterie Arnal, 9 h 40 : deux hommes cagoulés, une arme, quatre minutes. Butin estimé à 180 000 €. Personne n’est blessé.',
    brief: '« C’est une affaire de PJ, une vraie. Le juge suit ça de près. Ne te trompe pas de cible. »',
    sources: { employee: 'Réentendre la vendeuse', patron: 'Interroger M. Arnal', assurance: 'Demander le contrat d’assurance', associe: 'Retrouver l’ancien associé' },
    pistes: { vendeuse: 'La vendeuse, complice de l’intérieur', arnal: 'M. Arnal lui-même, pour l’assurance', associe: 'L’ancien associé, évincé l’an dernier' },
    versions: [
      {
        vrai: 'vendeuse',
        dit: {
          employee: '« Ils savaient où était le coffre. Moi ? J’étais à la réserve. » L’alarme a été coupée avec le code du personnel.',
          patron: '« Ma vendeuse est arrivée en retard ce matin-là. Pour la première fois en six ans. »',
          assurance: 'Le contrat d’assurance est ancien, sans rien de suspect. M. Arnal perd de l’argent dans l’affaire.',
          associe: '« Arnal ? Un voleur, mais pas comme ça. Et moi, j’étais à Lyon. » Son alibi tient.',
        },
        lectures: [['L’alarme coupée avec le code du personnel', ['employee'], 1], ['Un retard, pour la première fois en six ans', ['patron'], 1], ['Un associé évincé qui en veut à Arnal', ['associe'], 0]],
        verite: 'la vendeuse avait donné le code et l’heure à son compagnon, endetté. Les bijoux sont retrouvés dans un box à Montreuil.',
      },
      {
        vrai: 'arnal',
        dit: {
          employee: '« M. Arnal a vidé la vitrine du fond la veille, pour un inventaire. Il ne le fait jamais. »',
          patron: '« Une catastrophe. » Il le répète trois fois, et cite le montant au centime près.',
          assurance: 'La garantie a été augmentée de 60 % trois semaines avant le braquage, à la demande de M. Arnal.',
          associe: '« Arnal ? Il est criblé de dettes depuis deux ans. Je suis parti pour ça. »',
        },
        lectures: [['Une assurance augmentée trois semaines avant', ['assurance'], 1], ['Une vitrine vidée la veille et des dettes', ['employee', 'associe'], 1], ['La vendeuse était à la réserve', ['employee'], 0]],
        verite: 'M. Arnal avait organisé son propre braquage avec deux connaissances. Les bijoux n’avaient jamais quitté son coffre personnel.',
      },
    ],
  },

  club: {
    titre: 'Les comptes du club de foot', type: 'Détournement', spe: 'financiere',
    signal: 'Le club de foot municipal est au bord de la faillite. Il manque 240 000 € de subventions, et personne ne sait où ils sont passés.',
    brief: '« Des factures, des virements, des gens respectés. Tu vas te faire des ennemis. Fais-le bien. »',
    sources: { tresorier: 'Interroger le trésorier', president: 'Rencontrer le président du club', factures: 'Éplucher les factures', banque: 'Suivre les virements' },
    pistes: { tresorier: 'Le trésorier', president: 'Le président et un prestataire ami', entraineur: 'L’entraîneur, payé en liquide' },
    versions: [
      {
        vrai: 'tresorier',
        dit: {
          tresorier: '« Je fais ça bénévolement depuis vingt ans. » Il a racheté la maison de sa mère l’an dernier, comptant.',
          president: '« Je signe ce qu’on me présente. Le trésorier, c’est un ami d’enfance. »',
          factures: 'Les factures sont propres. Mais trente-deux chèques de remboursement de frais, tous signés par le trésorier.',
          banque: 'Les remboursements de frais finissent sur un compte au nom de la mère du trésorier.',
        },
        lectures: [['Des remboursements de frais vers le compte de sa mère', ['banque'], 1], ['Trente-deux chèques signés par une seule personne', ['factures'], 1], ['L’entraîneur est payé en liquide', ['president'], 0]],
        verite: 'le trésorier se remboursait des frais fictifs depuis huit ans. Le club est sauvé par la mairie ; lui, mis en examen.',
      },
      {
        vrai: 'president',
        dit: {
          tresorier: '« Le président m’a dit de payer sans poser de questions. Je les ai gardées, les questions. » Il te tend un carnet.',
          president: '« Tout est en règle. » Son beau-frère dirige l’entreprise qui a refait les vestiaires.',
          factures: 'Les vestiaires ont été payés trois fois : trois factures, trois montants, un seul chantier.',
          banque: 'Les virements partent vers l’entreprise de travaux, puis reviennent en partie sur un compte à l’étranger.',
        },
        lectures: [['Un seul chantier payé trois fois', ['factures'], 1], ['L’entreprise du beau-frère, et l’argent qui revient', ['president', 'banque'], 1], ['Le trésorier paie sans poser de questions', ['tresorier'], 0]],
        verite: 'le président faisait surfacturer les travaux par l’entreprise de son beau-frère. Le trésorier, lui, avait tout noté.',
      },
    ],
  },

  compte: {
    titre: 'Le compte anonyme', type: 'Harcèlement', spe: 'mineurs', sansAveux: 1,
    signal: 'Lina, 13 ans, ne va plus au collège. Un compte anonyme publie des photos d’elle retouchées, et ses messages privés.',
    brief: '« Une gamine qui ne sort plus de sa chambre. Ça peut finir très mal. Trouve qui est derrière ce compte. »',
    sources: { lina: 'Parler avec Lina, chez elle', amie: 'Voir son ancienne meilleure amie', cpe: 'Rencontrer la CPE du collège', plateforme: 'Demander les données à la plateforme' },
    pistes: { classe: 'Un groupe de sa classe', amie: 'Son ancienne meilleure amie', adulte: 'Un adulte inconnu' },
    versions: [
      {
        vrai: 'amie',
        dit: {
          lina: '« Les messages privés, je ne les ai envoyés qu’à une personne. Avant qu’on se fâche. »',
          amie: 'Chloé, l’ancienne meilleure amie : « Moi ? Je ne lui parle plus. » Elle connaît pourtant le nom du compte avant toi.',
          cpe: '« Toute la classe a vu les photos. Certains en rient, oui. Mais rire, ce n’est pas publier. »',
          plateforme: 'Le compte a été créé depuis le wifi d’un immeuble de la rue Pasteur. Chloé habite rue Pasteur.',
        },
        lectures: [['Des messages envoyés à une seule personne', ['lina'], 1], ['Un compte créé depuis la rue de Chloé', ['plateforme'], 1], ['Toute la classe en rit', ['cpe'], 0]],
        verite: 'Chloé avait créé le compte après leur dispute. Une mesure éducative, une médiation ; Lina retourne au collège en septembre.',
      },
      {
        vrai: 'classe',
        dit: {
          lina: '« Ça a commencé après le voyage scolaire. Je ne sais pas pourquoi. »',
          amie: 'Chloé : « Je ne lui parle plus, mais je n’ai rien fait. » Elle te montre les messages de soutien qu’elle lui a envoyés.',
          cpe: '« Trois garçons de sa classe ont été punis pendant le voyage, sur plainte de Lina. Depuis, ils ricanent. »',
          plateforme: 'Le compte est alimenté depuis trois téléphones différents, toujours aux heures de cours.',
        },
        lectures: [['Trois garçons punis après une plainte de Lina', ['cpe'], 1], ['Trois téléphones, aux heures de cours', ['plateforme'], 1], ['Chloé et Lina se sont fâchées', ['amie'], 0]],
        verite: 'trois garçons de sa classe se vengeaient d’avoir été punis. Conseil de discipline, mesures éducatives ; le compte disparaît.',
      },
    ],
  },
};
