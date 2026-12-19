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
};
