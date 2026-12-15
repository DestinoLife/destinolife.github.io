// Grandir : la petite enfance, l'école, le collège et le lycée. Ces années construisent tout le reste,
// elles doivent être aussi variées que la vie adulte. Quatre récits commencés ici reviennent à l'âge adulte.
import { E, c, x, S, parent, ami, suite } from './outils.js';

const chezSoi = (s) => s.chezParents;
const parents = parent();

export const GRANDIR = [
  // ---------- Petite enfance (2 à 6 ans) ----------
  E('gr_creche', 'Enfance', [2, 4], 'Premier matin à la crèche. La porte se referme. Ton parent est de l’autre côté de la vitre.', [
    c('Hurler jusqu’à son retour', { bonheur: -4, rel: { lien: 'parents', d: 3 } }, 'Huit heures de chagrin. Le soir, tu ne veux plus repartir. Le lendemain non plus.'),
    c('Aller voir les cubes', { bonheur: 4, charisme: 2 }, 'À midi, tu diriges une équipe de construction de trois enfants.'),
    c('Pleurer un peu, puis manger de la pâte à sel', { bonheur: 2, sante: -1 }, 'Ce n’est pas bon. Tu en reprends quand même.'),
  ]),
  E('gr_mur', 'Enfance', [2, 5], 'Un feutre. Un grand mur blanc tout neuf. Personne dans la pièce.', [
    c('Dessiner la famille en entier', { art: 3, bonheur: 5, rel: { lien: 'parents', d: -2 } }, 'Gros soupir des parents. Le dessin reste trois ans. Personne n’a eu le cœur de repeindre.'),
    c('Signer ton prénom', { intel: 2, bonheur: 3 }, 'Tu as signé le crime. Les enquêteurs n’ont pas eu de mal.'),
    c('Dessiner sur une feuille', { karma: 2, art: 1 }, 'On l’accroche sur le frigo. Il y a des chefs-d’œuvre partout dans cette cuisine.'),
  ]),
  E('gr_legumes', 'Enfance', [2, 6], 'Des épinards dans ton assiette. Tu n’en mangeras pas. Ton parent non plus ne lâchera pas.', [
    c('Les cacher dans ta serviette', { crime: 1, bonheur: 3 }, 'Plan parfait jusqu’au moment de débarrasser.'),
    c('Goûter une bouchée', { sante: 2, intel: 1 }, 'C’est… pas si mal ? Tu ne l’avoueras jamais.'),
    c('Négocier : trois bouchées contre un dessert', { charisme: 2, bonheur: 2 }, 'Accord signé. Ta carrière de négociateur commence.'),
  ]),
  E('gr_pourquoi', 'Enfance', [3, 6], 'Tu es dans l’âge des « pourquoi ». Pourquoi le ciel est bleu, pourquoi on meurt, pourquoi la voisine a une moustache.', [
    c('Poser LA question qui fâche, devant la voisine', { charisme: 1, bonheur: 4, rel: { lien: 'parents', d: -1 } }, 'Tes parents ont changé d’immeuble dans leur tête.'),
    c('Demander où vont les gens qui meurent', { intel: 3, rel: { lien: 'parents', d: 3 } }, 'Ton parent cherche longtemps ses mots. C’est votre première vraie conversation.'),
    c('Demander pourquoi, encore et encore', { intel: 2 }, 'Au trentième, la réponse devient « parce que ». Tu as gagné.'),
  ]),
  E('gr_caprice', 'Enfance', [2, 5], 'Au supermarché, un paquet de bonbons géant. On te dit non. Tout le magasin te regarde.', [
    c('Te rouler par terre', { bonheur: -3, reputation: -1, rel: { lien: 'parents', d: -3 } }, 'Rayon surgelés, au sol, en apnée. Pas de bonbons. Une légende du magasin.'),
    c('Faire les yeux doux à la caissière', { charisme: 3, bonheur: 4 }, 'Elle te donne une sucette. Tes parents n’ont rien pu dire.'),
    c('Bouder en silence', { intel: 1 }, 'Tu boudes jusqu’à la voiture. Puis tu oublies pourquoi.'),
  ]),
  E('gr_orage', 'Enfance', [3, 6], 'Orage en pleine nuit. Un éclair, et la maison entière tremble.', [
    c('Compter entre l’éclair et le tonnerre', { intel: 3, bonheur: 2 }, 'Ton parent t’a appris l’astuce. L’orage s’éloigne, tu deviens scientifique.'),
    c('Filer dans le lit des parents', { bonheur: 4, rel: { lien: 'parents', d: 3 } }, 'Il y a déjà ton frère, le chien et une lampe de poche.'),
    c('Faire le brave sous la couette', { charisme: 1, bonheur: -2 }, 'Tu ne dors pas, mais tu as tenu. Personne ne le sait. Tu es fier{|e}.'),
  ]),
  E('gr_chat', 'Enfance', [2, 5], 'Le chat de la maison dort, la queue qui pend du canapé. Elle bouge un peu. Elle t’appelle.', [
    c('Tirer dessus', { sante: -2, intel: 2 }, 'Une griffure sur la main et une leçon pour la vie.'),
    c('Le caresser tout doucement', { karma: 3, bonheur: 4 }, 'Il ronronne. C’est le début d’une amitié de quinze ans.'),
  ], { si: chezSoi }),

  // ---------- Enfance (5 à 10 ans) ----------
  E('gr_roulettes', 'Enfance', [5, 8], 'On enlève les petites roues de ton vélo. Ton parent tient la selle. « Je te lâche pas, promis. »', [
    c('Pédaler à fond', { forme: 3, bonheur: 6 }, 'Tu te retournes : personne ne tient la selle depuis cinquante mètres. Tu tombes de surprise.'),
    c('Exiger qu’on remette les roues', { bonheur: -2 }, 'Encore un été avec les roues. Tu les enlèveras toi-même, plus tard.'),
  ]),
  E('gr_tables', 'École', [7, 10], 'Interrogation surprise sur les tables de multiplication. 7 × 8. Toute la classe te regarde.', [
    c('Répondre 56 sans hésiter', { intel: 3, bonheur: 3 }, 'La maîtresse sourit. Tu as révisé dans le bain.', { si: (s) => s.stats.intel >= 45 }),
    c('Répondre au hasard', { bonheur: -2 }, '« 54 ? » Rires. Tu les apprends tous le soir même.'),
    c('Faire semblant d’avoir mal au ventre', { crime: 1, charisme: 1 }, 'Infirmerie. Tu rates aussi la récréation. Mauvais calcul.'),
  ]),
  E('gr_pere_noel', 'Enfance', [6, 9], 'L’étiquette du cadeau du Père Noël a exactement la même écriture que la liste de courses de ta mère.', [
    c('Garder le secret pour les plus petits', { karma: 4, intel: 2 }, 'Tu deviens complice des adultes. C’est un nouveau monde.'),
    c('L’annoncer à toute la classe', { reputation: 2, karma: -3 }, 'Des larmes en CP. Deux parents se plaignent à l’école.'),
    c('Faire semblant d’y croire encore un an', { money: 20, bonheur: 4 }, 'Stratégie payante : un cadeau de plus.'),
  ]),
  E('gr_colo', 'Voyage', [7, 12], 'Première colonie de vacances. Deux semaines loin de la maison. Le car démarre.', [
    c('Te faire des amis dès le car', { charisme: 3, bonheur: 6, addRel: { lien: 'ami', rel: 70 } }, 'Vous vous écrirez toute l’année. Enfin, trois lettres.'),
    x('Faire le mur la nuit pour voir les étoiles', 0.6, [{ bonheur: 8, art: 1 }, 'La Voie lactée, en vrai. Tu n’as jamais rien vu d’aussi grand.'], [{ bonheur: -3, reputation: 1 }, 'L’animateur t’attendait avec une lampe torche. Corvée de vaisselle.']),
    c('Appeler la maison tous les soirs', { bonheur: -2, rel: { lien: 'parents', d: 4 } }, 'Le mal du pays. Tu reviens bronzé{e} et grandi{e} quand même.'),
  ]),
  E('gr_kermesse', 'École', [5, 10], 'Kermesse de l’école. Pêche aux canards, chamboule-tout et un concours de gâteaux.', [
    c('Viser la grande peluche au chamboule-tout', { forme: 1, bonheur: 5 }, 'Trois balles, trois ratés, une peluche quand même : le parent d’élève a eu pitié.'),
    c('Tenir le stand avec un parent', { karma: 3, rel: { lien: 'parents', d: 4 }, charisme: 1 }, 'Tu rends la monnaie mieux que lui.'),
    c('Manger tout le concours de gâteaux', { bonheur: 5, sante: -2 }, 'Tu étais le jury. Tu as tout noté 10.'),
  ]),
  E('gr_classe_verte', 'Voyage', [8, 11], 'Classe verte à la montagne. Chambrée de six, une lampe torche, et une histoire de fantôme qui circule.', [
    c('Raconter l’histoire la plus effrayante', { charisme: 3, art: 2, bonheur: 4 }, 'Personne ne dort. Tu deviens une légende de la classe.'),
    c('Dormir, tu as une randonnée demain', { forme: 2, sante: 1 }, 'Tu es le seul debout le lendemain. Tu portes le sac de deux copains.'),
    c('Faire peur à tout le monde avec un drap', { bonheur: 6, reputation: 1 }, 'Hurlements. Le prof arrive. Il rit aussi, en cachette.'),
  ]),
  E('gr_poisson', 'Enfance', [5, 9], 'Ton poisson rouge flotte sur le dos. Il s’appelait Capitaine.', [
    c('Lui faire un vrai enterrement', { bonheur: -3, art: 1, karma: 2 }, 'Discours, boîte d’allumettes, fleurs du jardin. Toute la famille est venue.'),
    c('Remarquer qu’il a changé de couleur', { intel: 2, rel: { lien: 'parents', d: -1 } }, 'Le nouveau Capitaine est plus orange. On ne t’a rien dit. Tu as tout compris.'),
  ]),
  E('gr_cartes', 'Enfance', [7, 11], 'Un grand de CM2 te propose d’échanger ta carte la plus rare contre « cinq super cartes ».', [
    c('Accepter', { bonheur: -4, intel: 2 }, 'Cinq doublons. Ta carte brille maintenant dans son classeur. Première leçon de commerce.'),
    c('Refuser et marchander', { charisme: 2, intel: 1, bonheur: 2 }, 'Il finit par proposer dix cartes et un paquet de chips. Affaire conclue.'),
    c('Garder ta carte, elle est à toi', { bonheur: 2 }, 'Tu la gardes trente ans. Elle vaut peut-être une fortune. Ou rien.'),
  ]),
  E('gr_billes', 'Enfance', [6, 10], 'Récréation, partie de billes. Tu as misé ta grosse calot, et tu es en train de perdre.', [
    x('Tout miser sur un dernier tir', 0.45, [{ bonheur: 7, reputation: 1 }, 'Le tir parfait. Tu repars les poches pleines. Le roi de la cour.'], [{ bonheur: -4 }, 'Tout perdu. Tu rentres les poches vides et la leçon pleine.']),
    c('Arrêter pendant qu’il est temps', { intel: 2 }, 'Tu sauves ta calot. Les autres te traitent de poule mouillée. Tu t’en fiches.'),
  ]),
  E('gr_signature', 'École', [8, 12], 'Le carnet de correspondance doit être signé. Le mot du prof parle de bavardages. Tes parents ne sont pas rentrés.', [
    c('Imiter la signature', { crime: 2, art: 1, bonheur: 2 }, 'Elle est presque parfaite. Presque.'),
    c('Attendre et assumer', { karma: 3, rel: { lien: 'parents', d: 2 }, bonheur: -2 }, 'Une soirée sans écran. Et un parent qui apprécie ta franchise.'),
    c('Le montrer au parent le plus cool', { charisme: 2 }, 'Il signe en soupirant. L’autre ne saura jamais.'),
  ], { si: (s) => parents(s).length > 0 }),
  E('gr_premier_portable', 'Famille', [10, 12], 'Tes parents t’offrent ton premier téléphone. « Pour nous appeler. Pas pour autre chose. »', [
    c('Promettre de ne pas y passer tes nuits', { bonheur: 5, karma: 1 }, 'La promesse tient onze jours.'),
    c('Tout de suite rejoindre le groupe de la classe', { charisme: 2, bonheur: 4 }, '417 messages non lus. Tu es enfin au courant de tout.'),
    c('Demander un modèle plus récent', { bonheur: -2, rel: { lien: 'parents', d: -3 } }, 'Ils échangent un regard. Tu as perdu un point de crédit.'),
  ], { an: 2006 }),
  E('gr_cache_cache', 'Enfance', [5, 9], 'Partie de cache-cache géante. Tu as trouvé la cachette parfaite : le placard de la buanderie.', [
    c('Ne bouger sous aucun prétexte', { bonheur: -3, intel: 1 }, 'Quarante minutes. Ils jouaient déjà à autre chose. Tu étais imbattable et seul{e}.'),
    c('Sortir au bout de cinq minutes', { bonheur: 3 }, 'Trouvé{e}. Mais tu as encore des amis.'),
  ]),
  E('gr_spectacle_absent', 'Famille', [6, 11], 'Spectacle de fin d’année. Tu as un rôle avec une réplique. La chaise de {pnj} est vide.', [
    c('Jouer quand même, à fond', { charisme: 3, art: 2, bonheur: -1 }, 'Tu as dit ta réplique très fort. Peut-être assez fort pour qu’on l’entende d’où {pil} était.'),
    c('Bouder sur scène', { bonheur: -5, p: -5 }, 'Tu as gardé les bras croisés. Personne n’a compris ton rôle de nuage.'),
    c('Lui en parler le soir', { p: 6, intel: 1 }, '{Pil} s’excuse pour de vrai. Le travail. Le soir même, tu rejoues ta réplique dans le salon.'),
  ], { qui: parents }),
  E('gr_voisine', 'Voisinage', [6, 12], 'Madame Ferreira, la voisine du dessous, fait des gâteaux tous les dimanches. Elle vit seule et l’odeur monte jusqu’à chez toi.', [
    c('Sonner pour lui tenir compagnie', { karma: 5, bonheur: 4, art: 1 }, 'Elle t’apprend sa recette secrète. Tu ne la donneras jamais à personne.'),
    c('Lui voler une part sur le rebord de la fenêtre', { crime: 1, bonheur: 3 }, 'Le lendemain, elle laisse deux parts. Et un mot : « Pour le voleur. »'),
  ], { si: chezSoi }),
  E('gr_lunettes', 'Santé', [6, 12], 'Tu plisses les yeux devant le tableau depuis des semaines. Verdict de l’ophtalmo : il te faut des lunettes.', [
    c('Choisir une monture qui te ressemble', { bonheur: 3, intel: 1, apparence: 1 }, 'Tu découvres que les arbres ont des feuilles une par une. Le monde est beaucoup plus détaillé.'),
    c('Les « oublier » pour ne pas te faire moquer', { intel: -2, bonheur: -2 }, 'Tu rates deux contrôles. Tu finis par les mettre. Personne n’a rien dit.'),
  ]),
  E('gr_anniv_vide', 'Enfance', [7, 11], 'Ta fête d’anniversaire. Douze invitations. Une heure après le début, il n’y a que ton cousin.', [
    c('Faire la fête à deux', { bonheur: 2, karma: 3 }, 'Vous mangez tout le gâteau. C’est l’un de tes meilleurs anniversaires. Tu ne sais pas pourquoi.'),
    c('Pleurer dans ta chambre', { bonheur: -6, rel: { lien: 'parents', d: 3 } }, 'Ton parent vient s’asseoir sur le lit. Il te raconte un anniversaire raté à lui. Ça aide.'),
    c('Demander à la classe pourquoi, lundi', { charisme: 2, bonheur: -2 }, 'Les invitations étaient restées au fond de ton cartable. Tout le monde vient la semaine suivante.'),
  ]),
  E('gr_neige', 'Enfance', [5, 10], 'Il a neigé toute la nuit. L’école est fermée. Tout le quartier est blanc.', [
    c('Bataille de boules de neige générale', { bonheur: 7, forme: 2, charisme: 1 }, 'Tu as touché le grand du troisième. Il va te le faire payer jusqu’à la fonte.'),
    c('Construire le plus gros bonhomme', { art: 2, bonheur: 6 }, 'Deux mètres, une carotte et les lunettes de ton père. Il tient trois jours.'),
    c('Faire de la luge sur le capot de la voiture', { bonheur: 5, sante: -2 }, 'Très rapide. Très bête. Une bosse et un souvenir.'),
  ]),
  E('gr_film_interdit', 'Enfance', [8, 11], 'Les grands regardent un film d’horreur interdit aux moins de 16 ans. Ils te proposent de rester.', [
    c('Rester jusqu’au bout', { bonheur: -4, charisme: 1 }, 'Pendant un mois, tu dors lumière allumée. Tu dis que c’était trop nul.'),
    c('Partir avant la première scène', { intel: 1, bonheur: 1 }, 'Tu entends les cris depuis ta chambre. C’est déjà assez.'),
  ]),
  E('gr_harcele', 'École', [8, 11], 'Dans la cour, trois élèves s’en prennent toujours au même nouveau, {nomFil}. Personne ne dit rien.', [
    c('Te mettre à côté de {plui}', { karma: 8, reputation: -1, charisme: 2, seme: ['gr_harcele_b', 14, 24] }, 'Tu manges avec {plui} à la cantine. Les trois se lassent. {Pil} ne l’oubliera pas.'),
    c('Prévenir la maîtresse', { karma: 5, seme: ['gr_harcele_b', 14, 24] }, 'Les trois sont punis. {nomFil} te sourit pour la première fois.'),
    c('Regarder ailleurs', { karma: -4, seme: ['gr_harcele_c', 16, 26] }, 'Ce n’est pas ton problème. Tu y repenses quand même, le soir.'),
  ], { inconnu: 1 }),
  E('gr_capsule', 'Enfance', [9, 12], 'Avec {ami}, vous enterrez une boîte en fer au fond du parc : une lettre, une photo, une bille. « On l’ouvre dans vingt ans. »', [
    c('Écrire ce que tu veux devenir', { bonheur: 5, art: 1, seme: ['gr_capsule_b', 18, 24] }, 'Vous dessinez la carte du trésor. Chacun en garde une moitié.'),
    c('Y mettre ta carte la plus précieuse', { bonheur: 3, seme: ['gr_capsule_b', 18, 24] }, 'Un vrai sacrifice. Le trésor vaut maintenant quelque chose.'),
  ], { si: (s) => ami(s).length > 0 || s.age >= 9 }),

  // ---------- Collège (11 à 14 ans) ----------
  E('gr_sixieme', 'Collège', [11, 11], 'Premier jour de sixième. Le collège est immense, les troisièmes ont des barbes, et tu as perdu ta salle.', [
    c('Demander ton chemin à un grand', { charisme: 2, bonheur: 2 }, 'Il t’emmène jusqu’à la salle. Il te salue toute l’année. Tu as un protecteur.'),
    c('Suivre la foule au hasard', { bonheur: -2 }, 'Tu atterris en cours d’allemand. Tu ne fais pas allemand.'),
    c('Lire le plan de l’établissement', { intel: 2 }, 'Tu es le seul à arriver à l’heure. Le prof retient ton nom.'),
  ]),
  E('gr_croissance', 'Collège', [12, 14], 'Neuf centimètres en un été. Tes pantalons s’arrêtent aux chevilles et tu te cognes partout.', [
    c('Te mettre au basket', { forme: 3, bonheur: 3 }, 'Tes nouvelles jambes servent enfin à quelque chose.'),
    c('Porter les vêtements trop courts', { apparence: -2, bonheur: -2 }, 'On t’appelle « marée basse » pendant un trimestre.'),
    c('Récupérer les vêtements d’un cousin', { apparence: 1, karma: 1 }, 'Un peu démodés. Mais à ta taille, et c’est déjà ça.'),
  ]),
  E('gr_groupe_classe', 'Réseaux', [11, 14], 'Dans le groupe de discussion de la classe, quelqu’un poste une photo moqueuse d’un élève, {nomFil}. Les rires pleuvent.', [
    c('Écrire « Arrêtez, c’est pas drôle »', { karma: 6, reputation: -1, charisme: 2 }, 'Deux personnes te soutiennent. La photo est supprimée. Ça a suffi.'),
    c('Ajouter une moquerie', { karma: -5, reputation: 2 }, 'Ça fait rire. Le lendemain, {nomFil} n’est pas venu{pe} en cours.'),
    c('Quitter le groupe', { bonheur: 2, intel: 1 }, 'Le calme. Tu rates aussi toutes les infos des devoirs.'),
  ], { an: 2012, inconnu: 1 }),
  E('gr_premier_bisou', 'Amour', [13, 15], 'Fête d’anniversaire chez {ami}. Jeu de la bouteille. Elle tourne… et s’arrête devant toi.', [
    c('Jouer le jeu', { bonheur: 6, charisme: 2 }, 'Un bisou rapide, des joues en feu et les rires de tout le monde. Ton premier.'),
    c('Prétendre que la bouteille a glissé', { charisme: 1 }, 'Le jeu change. Tu n’étais pas prêt{e}, et c’est très bien comme ça.'),
  ]),
  E('gr_rumeur', 'Collège', [11, 14], 'Une rumeur circule sur toi au collège. Elle est fausse, mais tout le monde la répète.', [
    c('Trouver qui l’a lancée', { intel: 2, charisme: 1, bonheur: -2 }, 'Ton ancienne meilleure amie. Vous vous expliquez. Ça ne sera plus comme avant.'),
    c('En rire plus fort que les autres', { charisme: 3, bonheur: 1 }, 'Une rumeur dont on se moque ne vit pas longtemps.'),
    c('En parler à la CPE', { karma: 2, bonheur: -1 }, 'Convocation, excuses, silence gêné. La rumeur s’éteint.'),
  ]),
  E('gr_prof', 'École', [12, 15], '{nomFil}, qui t’enseigne le français, te garde après le cours : « Ta rédaction. Tu écris vraiment bien, tu sais. »', [
    c('Lui demander des livres', { intel: 3, art: 3, seme: ['gr_prof_b', 15, 30] }, '{Pil} t’en prête trois. Tu les lis tous. Quelqu’un a cru en toi.'),
    c('Hausser les épaules', { bonheur: 1, seme: ['gr_prof_c', 15, 30] }, 'Tu ranges la copie. Le compliment, lui, reste quelque part.'),
  ], { inconnu: 1 }),
  E('gr_vestiaire', 'Collège', [11, 14], 'Après le sport, un téléphone a disparu des vestiaires. Le prof regarde toute la classe. Puis il te regarde, toi.', [
    c('Vider ton sac devant tout le monde', { reputation: 2, bonheur: -2 }, 'Rien dedans. Le téléphone est retrouvé le lendemain sous un banc. Pas d’excuses.'),
    c('Dire que tu as vu quelqu’un', { karma: -1, charisme: 1 }, 'Tu avais vraiment vu quelque chose. Il le rend. Tu es la balance officielle.'),
    c('Refuser d’être fouillé{e}', { charisme: 2, rel: { lien: 'parents', d: -2 } }, 'Tes parents sont convoqués. Ils te soutiennent quand même.'),
  ]),
  E('gr_billet', 'Argent', [10, 14], 'Un billet de 50 € par terre, dans la rue. Personne autour.', [
    c('Le garder', { money: 50, bonheur: 4 }, 'Tu le dépenses en une après-midi. Il ne te reste rien, sauf des bonbons.'),
    c('Le rapporter à la boulangerie d’à côté', { karma: 6 }, 'La boulangère connaît la dame qui l’a perdu. Elle te garde un croissant tous les samedis.'),
    c('Le mettre de côté', { money: 50, intel: 1 }, 'Première économie. Tu regardes ta tirelire avec respect.'),
  ]),
  E('gr_ami_part', 'Amitié', [10, 14], '{pnj} t’annonce que sa famille déménage à l’autre bout du pays. Dans un mois.', [
    c('Profiter de chaque jour', { bonheur: 3, p: 8 }, 'Un mois de souvenirs. Le dernier jour, vous ne dites rien. Vous savez.'),
    c('Promettre de s’appeler tous les jours', { bonheur: 1, p: 4 }, 'Tous les jours, puis toutes les semaines, puis aux anniversaires. C’est déjà beaucoup.'),
    c('L’éviter pour avoir moins mal', { bonheur: -4, p: -6 }, 'Le jour du départ, tu regardes le camion depuis ta fenêtre. Tu regrettes.'),
  ], { qui: ami }),
  E('gr_selection', 'Sport', [11, 14], 'Ton entraîneur t’inscrit aux sélections départementales. Le niveau est élevé.', [
    x('Tout donner', 0.55, [{ forme: 3, charisme: 2, bonheur: 7 }, 'Sélectionné{e} ! Ton nom est sur la liste. Tu la prends en photo.'], [{ forme: 2, bonheur: -3 }, 'Pas cette fois. L’entraîneur te dit : « L’année prochaine. » Tu le crois.']),
    c('Y aller pour t’amuser', { bonheur: 4, forme: 1 }, 'Pas sélectionné{e}, mais tu as joué contre les meilleurs du département.'),
  ], { si: (s) => s.stats.forme >= 40 }),
  E('gr_voix', 'Musique', [11, 15], 'Au cours de musique, la prof t’entend chanter et s’arrête net. « Tu as déjà pris des cours ? »', [
    c('Rejoindre la chorale', { art: 4, charisme: 2, bonheur: 4 }, 'Premier concert à l’église du quartier. Ta famille au premier rang.'),
    c('Rougir et ne plus jamais chanter en classe', { bonheur: -1 }, 'Tu chantes seulement sous la douche, maintenant. Très bien, d’ailleurs.'),
  ], { si: (s) => s.stats.art >= 15 }),
  E('gr_marques', 'Collège', [11, 14], 'Au collège, tout le monde porte la même marque de baskets. Les tiennes viennent du marché. On le remarque.', [
    c('Les porter fièrement', { charisme: 2, bonheur: -1 }, 'Après une semaine, plus personne n’en parle. Tu as appris quelque chose sur les gens.'),
    c('Supplier pour une paire de marque', { bonheur: 2, rel: { lien: 'parents', d: -3 } }, 'Ils les paient en trois fois. Tu le sais. Tu les gardes très propres.'),
    c('Les customiser au feutre', { art: 3, reputation: 1 }, 'Trois personnes te demandent de faire les leurs.'),
  ]),
  E('gr_heure', 'Famille', [12, 15], 'Il fallait rentrer à 19 h. Il est 21 h, ton téléphone est éteint, et tu es devant ta porte.', [
    c('Dire la vérité', { karma: 2, rel: { lien: 'parents', d: 1 }, bonheur: -2 }, 'Ils étaient morts d’inquiétude. Privé{e} de sortie, mais pas de confiance.'),
    c('Inventer une panne de bus', { crime: 1, charisme: 1 }, 'Ça passe. Jusqu’à ce que ta mère croise le chauffeur.'),
    c('Rentrer par la fenêtre', { forme: 1, rel: { lien: 'parents', d: -4 } }, 'Ils t’attendaient dans ta chambre. Assis. Dans le noir.'),
  ], { si: chezSoi }),
  E('gr_maths', 'École', [11, 14], 'Ton prof de maths te propose de passer le concours national de mathématiques. Un samedi matin.', [
    c('Le passer', { intel: 4, bonheur: 2 }, 'Tu finis dans les cent premiers de ton académie. Le diplôme est affiché dans ta chambre.'),
    c('Préférer ta grasse matinée', { bonheur: 3 }, 'Le samedi matin est sacré. Le prof est un peu déçu.'),
  ], { si: (s) => s.stats.intel >= 55 }),
  E('gr_defi', 'Réseaux', [11, 15], 'Un « défi » dangereux tourne sur les réseaux. Des élèves de ta classe veulent le filmer à la sortie.', [
    c('Refuser et prévenir un adulte', { karma: 5, intel: 2, reputation: -1 }, 'On te traite de rabat-joie. Une semaine plus tard, le journal parle d’un accident dans une autre ville.'),
    c('Filmer sans participer', { reputation: 1, karma: -2 }, 'La vidéo fait des vues. Tu te sens bizarre en la regardant.'),
    x('Le faire', 0.7, [{ reputation: 2, sante: -3 }, 'Ça s’est bien passé. Cette fois.'], [{ sante: -15, bonheur: -8 }, 'Les urgences. Tes parents dans le couloir. Tu ne recommenceras jamais.']),
  ], { an: 2016 }),

  // ---------- Lycée (14 à 17 ans) ----------
  E('gr_stage_3e', 'Orientation', [14, 15], 'Stage d’observation de troisième : une semaine en entreprise. Il faut trouver où.', [
    c('Dans un hôpital', { comp: { soin: 10 }, intel: 1 }, 'Tu as vu un vrai bloc opératoire depuis le couloir. Tu y penses encore.'),
    c('Dans un garage', { comp: { manuel: 10 }, forme: 1 }, 'Le mécanicien t’a laissé changer une roue. Seul{e}. Presque.'),
    c('Chez un avocat', { comp: { droit: 10 }, charisme: 1 }, 'Une audience au tribunal. Tu as compris un mot sur quatre et tu as adoré.'),
    c('Dans le magasin de ton oncle', { bonheur: 2, comp: { negociation: 6 } }, 'Tu as surtout rangé des cartons. Mais tu as vendu un aspirateur.'),
  ]),
  E('gr_premiere_soiree', 'Fête', [15, 17], 'Ta première vraie soirée. Musique forte, des grands du lycée, et quelqu’un te tend un gobelet.', [
    c('Prendre un soda', { bonheur: 4, charisme: 1 }, 'Tu danses toute la nuit. Tu te souviens de tout. D’autres non.'),
    c('Goûter, juste un peu', { bonheur: 5, sante: -1 }, 'C’est amer. Tu ne comprends pas ce qu’ils y trouvent. Pas encore.'),
    x('Faire comme les grands', 0.5, [{ bonheur: 6, reputation: 2, sante: -3 }, 'Une soirée mémorable, dont tu ne te rappelles pas grand-chose.'], [{ sante: -6, bonheur: -6, rel: { lien: 'parents', d: -5 } }, 'Tes parents viennent te chercher à 2 h du matin. Le silence dans la voiture.']),
  ]),
  E('gr_conduite', 'Vie', [15, 17], 'Tu peux commencer la conduite accompagnée. Ton parent est sur le siège passager, une main sur le frein à main.', [
    c('Conduire prudemment', { intel: 2, rel: { lien: 'parents', d: 3 } }, 'Mille kilomètres de dimanches matin. Vous vous parlez comme jamais.'),
    c('Caler au premier feu, devant tout le lycée', { bonheur: -2, charisme: 1 }, 'Trois fois. Tu ris avec eux, à la fin.'),
    c('Attendre d’avoir 18 ans', { bonheur: 1 }, 'Rien ne presse.'),
  ], { si: (s) => parents(s).length > 0 }),
  E('gr_oral_francais', 'Lycée', [16, 17], 'Oral de français du bac. L’examinateur tire ton texte : celui que tu as le moins révisé.', [
    x('Improviser avec aplomb', S('charisme', 0.35), [{ charisme: 3, intel: 2, bonheur: 5 }, '16 sur 20. Il a souri deux fois. Tu ne sais toujours pas comment.'], [{ bonheur: -4 }, 'Tu as parlé de tout, sauf du texte. 8 sur 20.']),
    c('Avouer que tu le connais mal, et analyser quand même', { intel: 3, karma: 2 }, 'Il apprécie l’honnêteté. 12 sur 20.'),
  ], { si: (s) => s.etudes.cursus === 'lycee' || s.etudes.cursus === 'ecole' }),
  E('gr_chagrin', 'Amour', [14, 17], 'Ton crush sort avec quelqu’un d’autre. Tu l’apprends par une story.', [
    c('Écouter des chansons tristes pendant une semaine', { bonheur: -5, art: 2 }, 'Tu connais toutes les paroles. Ça passe, un peu.'),
    c('Te jeter dans le sport', { forme: 3, bonheur: -1 }, 'Tu cours tous les soirs. Le cœur va mieux, les jambes beaucoup moins.'),
    c('En parler à tes amis', { bonheur: 2, charisme: 1 }, 'Ils te disent que tu mérites mieux. Ils ont raison, même si tu ne les crois pas.'),
  ], { an: 2014 }),
  E('gr_premier_amour', 'Amour', [15, 17], '{nomFil}, du lycée. Vous passez vos journées ensemble, vos nuits au téléphone. Tout le reste paraît flou.', [
    c('Vivre l’histoire à fond', { bonheur: 9, art: 1, seme: ['gr_amour_b', 12, 20] }, 'Un été entier. Puis la vie vous sépare, comme souvent à cet âge.'),
    c('Rester sur la réserve', { bonheur: 3, intel: 1, seme: ['gr_amour_b', 12, 20] }, 'Tu as eu peur d’avoir mal. Vous restez une question sans réponse.'),
  ], { inconnu: 1 }),
  E('gr_blocus', 'Lycée', [15, 17], 'Blocus du lycée. Des poubelles devant la grille, des banderoles, une assemblée générale sur le parvis.', [
    c('Prendre la parole', { charisme: 4, reputation: 2, comp: { eloquence: 10 } }, 'Ta voix porte. On t’applaudit. Tu viens de découvrir quelque chose sur toi.'),
    c('En profiter pour dormir', { bonheur: 3 }, 'La révolution attendra ton réveil.'),
    c('Aller en cours quand même', { intel: 2, reputation: -1 }, 'Vous êtes trois en cours de physique. Le prof fait le meilleur cours de l’année.'),
  ]),
  E('gr_climat', 'Société', [14, 17], 'Une marche pour le climat passe devant le lycée. Une partie de la classe sort la rejoindre.', [
    c('Les rejoindre avec une pancarte', { karma: 3, charisme: 2, art: 1 }, 'Ta pancarte fait rire. Elle passe à la télévision régionale, trois secondes.'),
    c('Rester en cours', { intel: 1 }, 'Tu les regardes par la fenêtre. Tu y penses tout l’après-midi.'),
  ], { an: 2018 }),
  E('gr_tatouage', 'Famille', [15, 17], 'Tu veux un tatouage. Tes parents disent non. C’est illégal avant 18 ans sans leur accord, de toute façon.', [
    c('Dessiner le motif et attendre tes 18 ans', { art: 3, intel: 1 }, 'Le dessin change dix fois. Tant mieux.'),
    c('Un faux au feutre pour les faire paniquer', { bonheur: 5, rel: { lien: 'parents', d: -1 } }, 'Ta mère manque de s’évanouir. Puis vous riez. Un peu.'),
  ], { si: (s) => parents(s).length > 0 }),
  E('gr_coming_out', 'Amitié', [14, 17], '{pnj} te demande de marcher un peu, loin des autres. {Pil} te dit qu’{pil} aime les garçons et les filles, et que tu es la première personne à le savoir.', [
    c('Lui dire que ça ne change rien', { karma: 5, p: 12 }, '{Pil} pleure, de soulagement. Vous rentrez en parlant de tout autre chose.'),
    c('Poser plein de questions maladroites', { p: 3, intel: 1 }, 'Tu as dit des bêtises, mais avec le cœur. {Pil} rit et te répond.'),
  ], { qui: ami }),
  E('gr_parent_hopital', 'Famille', [12, 17], '{Plien} est hospitalisé{pe} pour quelques jours. La maison est silencieuse. Tu dois te débrouiller.', [
    c('Faire tourner la maison', { karma: 4, intel: 2, comp: { manuel: 5 } }, 'Courses, repas, devoirs du petit frère. {Pil} rentre et trouve tout propre. Tu as grandi.'),
    c('Aller {ple} voir tous les jours', { p: 8, bonheur: -2 }, 'Tu lui racontes le lycée. {Pil} dit que c’est le meilleur des médicaments.'),
    c('Faire comme si de rien n’était', { bonheur: -3 }, 'Tu n’en parles à personne. Ça pèse plus lourd que tu ne le crois.'),
  ], { qui: parents }),
  E('gr_fuite_sujet', 'Lycée', [16, 17], 'Veille d’épreuve : un sujet « fuité » tourne sur les réseaux. Tout le monde l’a.', [
    c('L’ignorer et réviser normalement', { intel: 2, karma: 2 }, 'C’était un faux. La moitié du lycée a révisé le mauvais chapitre.'),
    c('Tout miser dessus', { bonheur: -5, intel: -1 }, 'Le vrai sujet n’a rien à voir. Tu improvises pendant quatre heures.'),
  ], { an: 2011 }),
  E('gr_soiree_police', 'Police', [15, 17], 'La soirée chez un copain dégénère : la musique trop forte, les voisins, et une voiture de police dans la rue.', [
    c('Aider à calmer tout le monde', { karma: 3, charisme: 2 }, 'Tu baisses la musique et tu parles aux policiers poliment. Simple avertissement.'),
    c('Partir en courant par le jardin', { forme: 1, crime: 1, bonheur: 2 }, 'Tu passes par-dessus une haie. Tu rentres couvert{e} de feuilles.'),
    c('Rester et assumer avec les autres', { reputation: 1, rel: { lien: 'parents', d: -3 } }, 'Les parents sont appelés. Tous. Le groupe de discussion des parents explose.'),
  ]),
  E('gr_groupe_musique', 'Musique', [14, 17], 'Avec trois copains, vous montez un groupe. Il vous manque un nom, un local et un batteur.', [
    c('Répéter dans le garage', { art: 4, bonheur: 5, charisme: 1 }, 'Les voisins se plaignent. Vous jouez à la fête de la musique. Douze spectateurs. Un triomphe.'),
    c('Passer trois mois à trouver un nom', { art: 1, bonheur: 3 }, 'Le nom est parfait. Le groupe se sépare avant le premier morceau.'),
  ]),
  E('gr_ami_deal', 'Rue', [14, 17], '{pnj} a de l’argent depuis quelque temps. Beaucoup. Tu comprends vite d’où il vient.', [
    c('Lui dire que tu t’inquiètes', { karma: 4, p: 3 }, '{Pil} te dit de ne pas t’en mêler. Mais {pil} t’a écouté{e}. Ça compte.'),
    c('Prendre tes distances', { bonheur: -2, p: -5 }, 'Vous vous croisez dans les couloirs. Plus comme avant.'),
    c('Accepter qu’{pil} te paie tout', { money: 40, crime: 1, karma: -3 }, 'Un kebab, des baskets. Tu ne poses pas de questions.'),
  ], { qui: ami }),
  E('gr_voyage_potes', 'Voyage', [16, 17], 'Premières vacances sans les parents : une semaine dans un camping avec trois amis.', [
    c('Tout organiser toi-même', { intel: 2, bonheur: 6, comp: { leadership: 8 } }, 'La tente est montée à l’envers, mais vous êtes là. Le meilleur été de ta vie.'),
    c('Supplier tes parents de dire oui', { bonheur: 4, rel: { lien: 'parents', d: -1 } }, 'Ils disent oui, avec une liste de règles de deux pages. Ils appellent tous les soirs.'),
  ], { si: (s) => s.money >= 0 }),
  E('gr_avenir_dispute', 'Orientation', [15, 17], 'Tes parents ont déjà choisi ton avenir. Ce n’est pas celui que tu veux.', [
    c('Leur présenter ton projet sérieusement', { charisme: 3, intel: 2, rel: { lien: 'parents', d: 2 } }, 'Un dossier, des chiffres, des métiers. Ils sont surpris. Ils réfléchissent.'),
    c('Claquer la porte', { bonheur: -3, rel: { lien: 'parents', d: -5 } }, 'Trois jours sans se parler. Rien n’est réglé.'),
    c('Faire ce qu’ils veulent', { bonheur: -4, karma: 1 }, 'La paix à la maison. Une petite voix te dit que ce n’est pas la bonne route.'),
  ], { si: (s) => parents(s).length > 0 }),
  E('gr_benevole', 'Société', [14, 17], 'Le lycée cherche des bénévoles pour la collecte de la banque alimentaire, samedi.', [
    c('T’inscrire', { karma: 6, charisme: 1, bonheur: 3 }, 'Une dame âgée te donne un paquet de pâtes et te dit merci comme si c’était toi qui l’aidais.'),
    c('Convaincre toute ta classe de venir', { karma: 5, comp: { leadership: 10 }, reputation: 1 }, 'Vingt-deux élèves. Le record du lycée. Le proviseur te serre la main.'),
    c('Avoir mieux à faire', {}, 'Ton samedi passe vite. Tu ne t’en souviendras pas.'),
  ]),
  E('gr_journal_intime', 'Adolescence', [13, 16], 'Ton journal intime n’est plus là où tu l’avais caché. Quelqu’un l’a lu.', [
    c('Accuser ton frère ou ta sœur', { bonheur: -3, rel: { lien: 'fratrie', d: -5 } }, 'C’était bien lui. Ou elle. La guerre est déclarée.'),
    c('Changer de cachette et de code', { intel: 2 }, 'Tu écris désormais dans une langue inventée. Même toi, tu as du mal à te relire.'),
    c('Arrêter d’écrire', { art: -1, bonheur: -2 }, 'Tu le regretteras. Ces pages auraient été un trésor.'),
  ]),

  // ---------- Récits qui reviennent à l'âge adulte ----------
  suite('gr_harcele_b', 'Souvenir', '{nomFil} te retrouve sur les réseaux. « Tu ne t’en souviens sûrement pas, mais à l’école, tu es la seule personne qui m’a parlé cette année-là. »', [
    c('Lui proposer un café', { bonheur: 8, karma: 3, addRel: { lien: 'ami', rel: 75 } }, 'Vous parlez trois heures. {Pil} est devenu{pe} quelqu’un de solide. Un peu grâce à toi.'),
    c('Répondre un message chaleureux', { bonheur: 5, karma: 2 }, 'Tu relis ce message plusieurs fois. On fait parfois du bien sans le savoir.'),
  ]),
  suite('gr_harcele_c', 'Souvenir', 'Un reportage à la télévision sur le harcèlement scolaire. Au milieu, un visage que tu reconnais : {nomFil}, de ta cour d’école. {Pil} raconte ces années-là.', [
    c('Lui écrire pour t’excuser', { karma: 6, bonheur: 2 }, '« Tu étais un enfant. Merci de me l’écrire. » Ça ne répare pas tout. Ça répare un peu.'),
    c('Changer de chaîne', { karma: -2, bonheur: -3 }, 'Tu changes de chaîne. Pas de pensée.'),
  ]),
  suite('gr_capsule_b', 'Souvenir', 'Vingt ans ont passé. Tu retrouves la moitié de la carte au fond d’un carton. Le parc est toujours là.', [
    c('Creuser au pied de l’arbre', { bonheur: 10, art: 1 }, 'La boîte est rouillée. La lettre dit ce que tu voulais devenir. Tu restes longtemps assis{|e} dans l’herbe.'),
    c('Appeler ton ami d’enfance pour y aller ensemble', { bonheur: 9, charisme: 2, addRel: { lien: 'ami', rel: 70 } }, 'Vous creusez à deux, en riant comme à dix ans. La bille est toujours là.'),
  ]),
  suite('gr_prof_b', 'Souvenir', 'Dans une librairie, quelqu’un aux cheveux blancs feuillette un roman. {nomFil}, qui t’enseignait le français au collège. {Pil} te reconnaît tout de suite.', [
    c('Lui dire ce que ce compliment a changé', { bonheur: 9, karma: 3 }, '{Pil} a les larmes aux yeux. « On ne sait jamais, avec les élèves. Merci de me le dire. »'),
    c('Lui offrir le livre', { bonheur: 6, money: -20 }, '{Pil} te le dédicace, pour rire. « À mon meilleur élève. »'),
  ]),
  suite('gr_prof_c', 'Souvenir', 'En rangeant des papiers, tu retrouves une vieille rédaction de collège. En marge, à l’encre rouge : « Tu écris vraiment bien. Continue. »', [
    c('Te remettre à écrire', { art: 4, bonheur: 5 }, 'Un soir, puis tous les soirs. Il n’est jamais trop tard.'),
    c('La ranger avec un sourire', { bonheur: 3 }, 'Quelqu’un y avait cru. Ça suffit pour aujourd’hui.'),
  ]),
  suite('gr_amour_b', 'Souvenir', 'Dans un train, en face de toi : {nomFil}. Ton premier amour du lycée. Douze ans de plus, le même rire.', [
    c('Passer tout le trajet à parler', { bonheur: 9, charisme: 1 }, 'Vous rattrapez les années. À l’arrivée, vous échangez vos numéros. Pour de bon, cette fois.'),
    c('Faire semblant de ne pas l’avoir vu{pe}', { bonheur: -2 }, 'Tu regardes le paysage pendant deux heures. Tu te demandes ce que ça aurait donné.'),
  ]),
];
