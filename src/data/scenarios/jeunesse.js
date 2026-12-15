// De la maternelle aux premiers pas dans la vie adulte.
import { E, c, x, S, annee, parent, fratrie, eleve, etudiant, ami, salarie, loge, st } from './outils.js';

const chezSoi = (s) => s.chezParents;
const jeuneFratrie = (s) => s.relations.filter((r) => r.vivant && r.lien === 'fratrie' && Math.abs(r.age - s.age) <= 7);

export const JEUNESSE = [
  // ---------- Enfance ----------
  E('enf_monstre', 'Enfance', [3, 7], 'Il y a un monstre sous ton lit. Tu l’as entendu éternuer.', [
    c('Lui donner un mouchoir', { karma: 3, bonheur: 5, charisme: 1 }, 'Depuis, il ne fait plus peur. Il est juste enrhumé.'),
    c('Courir dans le lit des parents', { bonheur: 3, rel: { lien: 'parents', d: 3 } }, 'À trois, plus ton pied dans la figure de quelqu’un. Nuit parfaite.'),
    c('Regarder sous le lit', { bonheur: 4, intel: 2 }, 'C’était le chat du voisin. Comment est-il entré ?'),
  ], { rue: 1 }),
  E('enf_ciseaux', 'Enfance', [3, 7], 'Des ciseaux. Un miroir. Tes cheveux. Personne à l’horizon.', [
    c('Couper la frange', { bonheur: 6, apparence: -4, art: 2 }, 'Elle fait un centimètre. D’un seul côté. La photo de classe est demain.'),
    c('Couper celle de ta poupée d’abord', { intel: 2, bonheur: 2 }, 'Le résultat te fait réfléchir.'),
    c('Reposer les ciseaux', { karma: 1 }, 'Sagesse précoce. Personne ne le saura jamais.'),
  ]),
  E('enf_gateau', 'Enfance', [3, 8], 'Le gâteau d’anniversaire de demain est dans le frigo. Il te regarde.', [
    c('Goûter avec un doigt', { bonheur: 5 }, 'Puis deux. Puis il y a un trou en forme de main.'),
    c('Réveiller un complice', { bonheur: 6, rel: { lien: 'fratrie', d: 7 } }, 'Vous accusez le chien. Vous n’avez pas de chien.'),
    c('Résister', { karma: 3 }, 'On te félicite. Il te regarde encore.'),
  ]),
  E('enf_dent', 'Enfance', [5, 8], 'Ta dent est tombée. Dans la cour. Dans les graviers. Toute la classe cherche.', [
    c('Écrire une lettre d’excuses à la petite souris', { bonheur: 6, art: 1 }, 'Réponse au matin, en tout petit : « Pas grave. Voici 2 €. »'),
    c('Donner un gravier blanc', { bonheur: 5, crime: 1 }, 'La souris n’a rien vu. Ta première arnaque.'),
  ]),
  E('enf_mort_papi', 'Famille', [5, 12], 'Ton grand-père est « parti ». On ne te dit pas où. Les adultes se taisent quand tu entres.', [
    c('Demander s’il est mort', { intel: 2, bonheur: -3, rel: { lien: 'parents', d: 7 } }, 'Ta mère s’assoit par terre avec toi. Enfin quelqu’un qui parle.'),
    c('Préparer son sac pour qu’il revienne', { bonheur: -5, rel: { lien: 'parents', d: 5 } }, 'Ton père trouve le sac. Pyjama, lunettes, un bonbon. Il pleure pour la première fois devant toi.'),
  ]),
  E('enf_chef_cabane', 'Enfance', [6, 11], 'Votre cabane dans les bois a été attaquée par la bande de la rue d’à côté. Ils ont pris le drapeau.', [
    x('Contre-attaque au coucher du soleil', S('forme', 0.4), [{ bonheur: 8, reputation: 4 }, 'Drapeau repris. On en parlera pendant des générations. Jusqu’à lundi.'], [{ bonheur: 4, sante: -2 }, 'Embuscade. Des orties. Beaucoup d’orties.']),
    c('Négocier une alliance', { charisme: 5, karma: 3 }, 'Une seule cabane, immense. Deux drapeaux.'),
    c('Faire un drapeau encore plus beau', { art: 5, bonheur: 4 }, 'Ils viennent demander qui l’a dessiné.'),
  ]),
  E('enf_spectacle', 'École', [4, 10], 'Spectacle de l’école. Tu joues l’arbre. Tu as une réplique : « Crac. »', [
    c('La dire avec toute ton âme', { charisme: 4, art: 3, bonheur: 7 }, 'Silence. Puis un tonnerre d’applaudissements. Ton grand-oncle se lève.'),
    x('Improviser', 0.5, [{ charisme: 6, bonheur: 8 }, 'L’arbre devient le personnage principal. Le loup est vexé.'], [{ bonheur: -4 }, '« Crac… euh… boum ? » La maîtresse souffle le texte très fort.']),
    c('Pleurer', { bonheur: -3, rel: { lien: 'parents', d: 3 } }, 'Un arbre qui pleure. La critique est partagée.'),
  ]),
  E('enf_nouveau', 'École', [6, 13], 'Un nouveau arrive en classe. Il ne parle pas un mot de français et serre son cartable très fort.', [
    c('Lui montrer la cour en mimant tout', { karma: 7, bonheur: 5, addRel: { lien: 'ami', genre: 'h', rel: 78 } }, 'Son premier mot en français, c’est ton prénom.'),
    c('Lui apprendre des gros mots', { bonheur: 6, karma: -2, reputation: 3 }, 'Il les dit très poliment à la directrice.'),
    c('L’ignorer comme les autres', { karma: -3 }, 'Il mange seul jusqu’aux vacances.'),
  ]),
  E('enf_papa_chomage_cantine', 'École', [6, 12], 'À la cantine, la dame te dit tout bas que « ce n’est pas payé ce mois-ci ». Tout le monde a entendu.', [
    c('Dire que tu n’as pas faim', { bonheur: -8 }, 'La dame de service t’apporte une assiette quand même, l’air de rien.'),
    c('En parler à la maison', { rel: { lien: 'parents', d: 4 }, bonheur: -3 }, 'Ta mère ne dit rien. Le lendemain, c’est réglé. Elle n’a plus sa bague.'),
    c('Partager le plateau d’un copain', { bonheur: 3, rel: { lien: 'ami', d: 10 } }, 'La moitié d’un steak haché, et un ami pour la vie.'),
  ], { si: (s) => ['precaire', 'modeste'].includes(s.milieu) && eleve(s) }),
  E('enf_mensonge_vacances', 'École', [7, 12], 'Rentrée. Tout le monde raconte ses vacances. Toi, tu es resté{e} dans ta chambre.', [
    c('Inventer un safari', { charisme: 4, art: 2 }, 'Tu as caressé un lion. Trois personnes veulent les photos.'),
    c('Raconter ton été tel quel', { karma: 3, bonheur: 2 }, '« Moi aussi », dit une petite voix au fond.'),
    c('Aller aux toilettes', { bonheur: -4 }, 'Tu y lis toutes les inscriptions. Deux fois.'),
  ], { si: (s) => eleve(s) && ['precaire', 'modeste', 'moyenne'].includes(s.milieu) }),
  E('enf_piano', 'Musique', [6, 13], 'Chez une vieille voisine, un piano désaccordé. Tu poses un doigt. Puis deux. Elle s’arrête de tricoter.', [
    c('Revenir tous les mercredis', { art: 9, bonheur: 6 }, 'Elle ne te fait pas payer. Elle te fait recommencer.'),
    c('Jouer très fort et très mal', { bonheur: 6, art: 2 }, 'Elle rit si fort qu’elle perd ses mailles.'),
  ]),
  E('enf_chien_mechant', 'Enfance', [5, 12], 'Le grand chien noir du coin de la rue est détaché. Il avance vers toi.', [
    c('Ne pas bouger', { intel: 2, bonheur: 3 }, 'Il te renifle, te lèche la main et te raccompagne chaque soir depuis.'),
    x('Courir', S('forme', 0.3), [{ forme: 3 }, 'Nouveau record de la rue. Il voulait juste jouer.'], [{ sante: -6, bonheur: -4 }, 'Quatre points de suture et une belle cicatrice à raconter.']),
  ]),
  E('enf_secret_parent', 'Famille', [7, 14], 'Derrière la porte, tu entends ta mère dire au téléphone : « Non, les enfants ne savent pas. »', [
    c('Entrer et demander quoi', { rel: { lien: 'mere', d: 6 }, bonheur: -3 }, 'Elle est malade. Pas gravement. Mais elle avait peur de te le dire.'),
    c('Mener l’enquête', { intel: 4 }, 'Indices : un numéro, une date, un catalogue. C’était un chiot. Tu fais semblant d’être surpris{e}.'),
    c('Garder ça pour toi', { bonheur: -7 }, 'Trois semaines de mal de ventre. Pour un déménagement de bureau.'),
  ], { si: (s) => chezSoi(s) && s.relations.some((r) => r.vivant && r.lien === 'mere') }),
  E('enf_fratrie_alliance', 'Famille', [5, 14], '{pnj} a cassé le vase de la grand-mère et te supplie du regard.', [
    c('T’accuser à sa place', { karma: 4, p: 22, bonheur: -2 }, 'Privé{e} de dessert. Son dessert apparaît sous ton oreiller.'),
    c('Recoller le vase ensemble', { p: 12, art: 2 }, 'Il tient. Ne mettez surtout pas d’eau dedans.'),
    c('Tout raconter', { p: -14, karma: 1 }, 'La vengeance viendra. Elle sera froide. Dans tes chaussettes.'),
  ], { qui: jeuneFratrie }),
  // ---------- Collège, lycée ----------
  E('ado_boutons', 'Collège', [12, 16], 'Photo de classe ce matin. Un bouton est arrivé cette nuit. Il a sa propre ombre.', [
    c('L’assumer et le baptiser', { charisme: 5, bonheur: 5 }, '« Je vous présente Gérard. » La classe entière rit avec toi.'),
    c('Le percer', { apparence: -3 }, 'Erreur historique.'),
    c('Tousser très fort à la maison', { bonheur: 1 }, 'Tu es « absent{e} » sur la photo. Un bouton aussi.'),
  ], { si: eleve }),
  E('ado_exclusion_groupe', 'Collège', [11, 16], 'Ils ont créé un nouveau groupe. Tu le sais parce que l’ancien ne sonne plus.', [
    c('En parler à une seule personne de confiance', { bonheur: 4, rel: { lien: 'ami', d: 10 } }, '« Moi j’y suis et c’est nul. Viens, on en fait un à deux. »'),
    c('Leur demander pourquoi', { charisme: 3, bonheur: -2 }, 'Personne ne sait répondre. On te rajoute, un peu gêné.'),
    c('Passer tes récrés au club d’échecs', { intel: 6, bonheur: 3, addRel: { lien: 'ami', rel: 65 } }, 'Les gens y sont bizarres. Comme toi. Enfin.'),
  ], { si: eleve, an: 2012 }),
  E('ado_prof_remplacant', 'École', [12, 17], 'Le remplaçant de maths a 23 ans et les mains qui tremblent. La classe a senti le sang.', [
    c('Mener la révolte', { reputation: 7, karma: -6 }, 'Avions en papier, alarmes, animaux. Il ne revient pas le lundi.'),
    c('Lever la main et poser une vraie question', { karma: 6, intel: 4 }, 'Il s’accroche à ta question comme à une bouée. Le cours devient bon.'),
    c('Dormir', { sante: 1 }, 'Au réveil, il pleure. Tu ne sais pas pourquoi.'),
  ], { si: eleve }),
  E('ado_corps', 'Lycée', [13, 18], 'Tu sautes des repas depuis des semaines. Personne n’a remarqué. Enfin si : l’infirmière te regarde.', [
    c('Lui parler', { sante: 8, bonheur: 8 }, 'Elle ne te gronde pas. Elle t’ouvre une porte, puis une autre. Ça prend du temps.'),
    c('Dire que tout va bien', { sante: -9, bonheur: -6 }, 'Elle ne te croit pas. Elle laisse son numéro dans ta trousse. Tu l’appelles en mars.'),
    c('En parler à {ami}', { sante: 4, bonheur: 5, rel: { lien: 'ami', d: 12 } }, '« On mange ensemble tous les midis. C’est non négociable. »'),
  ], { si: eleve, w: 0.6 }),
  E('ado_prise_parole', 'Lycée', [14, 18], 'Concours d’éloquence du lycée. Ton nom est sur la liste. Tu n’as rien signé. {ami} regarde ailleurs en sifflant.', [
    x('Y aller', S('charisme', 0.3), [{ charisme: 9, bonheur: 10, comp: { eloquence: 45 } }, 'Trois minutes. La salle debout. Tu ne savais pas que tu savais faire ça.'], [{ charisme: 4, bonheur: -3, comp: { eloquence: 25 } }, 'Trou noir à la première phrase. Tu finis quand même. C’est ça qu’on retient.']),
    c('Rayer ton nom', { bonheur: -2 }, 'Tu y penses le soir du concours. Et encore après.'),
    c('Inscrire {ami} en représailles', { bonheur: 6, rel: { lien: 'ami', d: 4 } }, 'Deuxième prix. C’est insupportable.'),
  ], { si: eleve }),
  E('ado_premier_concert', 'Musique', [13, 18], 'Premier vrai concert. La salle est noire, la basse te traverse. Et tes parents ont dit minuit.', [
    c('Rester au rappel', { bonheur: 11, rel: { lien: 'parents', d: -5 } }, '00 h 47. Punition d’un mois. Aucun regret, jamais.'),
    c('Rentrer à l’heure', { bonheur: 5, rel: { lien: 'parents', d: 6 } }, 'Tu entends ta chanson préférée commencer depuis le trottoir.'),
    x('Essayer d’aller en coulisses', S('charisme', 0.15), [{ bonheur: 14, notoriete: 1 }, 'Le batteur te signe le bras. Tu ne te laves plus pendant neuf jours.'], [{ bonheur: 3 }, 'Le vigile a entendu toutes les histoires. La tienne est dans la moyenne.']),
  ]),
  E('ado_tournage_rumeur', 'Lycée', [13, 18], 'Une rumeur court au lycée. Elle est fausse, elle est méchante, et elle parle de toi.', [
    c('L’exagérer jusqu’à l’absurde', { charisme: 6, bonheur: 4, reputation: 4 }, '« Oui, et j’ai aussi vendu un lama au proviseur. » La rumeur meurt de rire.'),
    c('Trouver qui l’a lancée', { reputation: 3, bonheur: -2 }, 'C’était quelqu’un que tu aimais bien. C’est ça, le pire.'),
    c('Attendre que ça passe', { bonheur: -6 }, 'Trois semaines. Puis une autre rumeur, sur quelqu’un d’autre.'),
  ], { si: eleve }),
  E('ado_babysitting', 'Argent', [14, 18], 'Baby-sitting. Trois enfants, deux hamsters, un parent qui « rentre vers 23 heures ». Il est 2 h 10.', [
    c('Attendre en regardant un film d’horreur', { money: 70, bonheur: 2 }, 'Très mauvais choix de film. La porte grince exactement au bon moment.'),
    c('Faire un château avec tous les coussins', { money: 55, bonheur: 7 }, 'Les parents te retrouvent endormi{e} dans la tour nord. Ils te redemandent chaque semaine.'),
    c('Réclamer les heures supplémentaires', { money: 95, charisme: 3, comp: { negociation: 15 } }, 'Ils paient. Avec un certain respect.'),
  ]),
  E('ado_voyage_scolaire', 'Voyage', [13, 17], 'Voyage scolaire à Rome. Chambre 214, 1 heure du matin. Quelqu’un a un plan : le toit.', [
    x('Monter', 0.7, [{ bonheur: 12, rel: { lien: 'ami', d: 9 } }, 'Toute la ville allumée. Personne ne parle. Personne n’oubliera.'], [{ bonheur: 4, reputation: 4 }, 'La prof d’histoire y était déjà. Avec un thermos. « Asseyez-vous. »']),
    c('Dormir', { sante: 1, bonheur: -2 }, 'Ils en reparlent au petit-déjeuner. Puis pendant vingt ans.'),
  ], { si: eleve }),
  E('ado_delegue', 'École', [11, 17], 'Élection des délégués. Ton adversaire promet des frites tous les jours.', [
    x('Faire campagne sur un vrai sujet', S('charisme', 0.3), [{ charisme: 5, karma: 4, comp: { leadership: 25 } }, 'Élu{e}. Les toilettes ont enfin du savon. C’est une révolution.'], [{ charisme: 2, bonheur: -2 }, 'Battu{e} par les frites. Il n’y aura jamais de frites.']),
    c('Promettre des frites ET du ketchup', { reputation: 4, karma: -2 }, 'Victoire écrasante. Première leçon de politique.'),
  ], { si: eleve }),
  E('ado_parent_alcool', 'Famille', [10, 17], 'Encore une bouteille derrière la machine à laver. {Plien} dit que c’est « pour la cuisine ».', [
    c('Lui dire que tu as peur', { p: 10, bonheur: -3, karma: 3 }, '{Pil} pleure. Pas tout de suite, mais un jour, {pil} appelle un médecin. À cause de cette phrase.'),
    c('Appeler une ligne d’écoute pour les jeunes', { bonheur: 7, karma: 1 }, 'Une voix te dit ce que personne ne t’avait dit : « Ce n’est pas ta faute. »'),
    c('Vider la bouteille dans l’évier', { p: -5, bonheur: -5 }, 'Le lendemain, il y en a une autre.'),
  ], { qui: parent(0), si: chezSoi, w: 0.6 }),
  E('ado_orientation_reve', 'Orientation', [14, 17], 'La conseillère regarde tes notes puis ton rêve, écrit en majuscules. « Il faudrait peut-être un plan plus réaliste. »', [
    c('Encadrer la phrase au-dessus de ton bureau', { bonheur: 4, intel: 6, comp: { mental: 30 } }, 'Elle te sert de carburant pendant dix ans.'),
    c('Choisir le plan réaliste', { bonheur: -5, intel: 2 }, 'Il est très bien, ce plan. Tout le monde le dit.'),
    c('Lui demander quel était le sien', { charisme: 4, karma: 2 }, 'Elle rougit. « Pilote. » Vous refaites le dossier ensemble.'),
  ], { si: eleve }),
  // ---------- 18-29 ans ----------
  E('jeu_frigo_vide', 'Vie', [18, 27], 'Chambre de 9 m². Un oignon, un fond de moutarde, trois jours avant la bourse.', [
    c('L’épicerie solidaire du campus', { bonheur: 4, sante: 3, karma: 1 }, 'La moitié de ton amphi fait la queue. Vous cuisinez ensemble le jeudi, maintenant.'),
    c('Appeler tes parents', { money: 80, rel: { lien: 'parents', d: 2 }, bonheur: -1 }, '« Pourquoi tu ne l’as pas dit plus tôt ? » Un colis arrive. Il pèse onze kilos.', { si: (s) => parent(0)(s).length > 0 }),
    c('Soupe à l’oignon. Sans beaucoup d’oignon', { sante: -4, bonheur: -3 }, 'Tu dors pour ne pas avoir faim.'),
  ], { si: (s) => etudiant(s) && s.money < 3000 }),
  E('jeu_imposteur', 'École', [18, 26], 'Premier jour à la fac. Tout le monde a l’air de connaître les livres, les codes, les cafés. Toi, tu es le premier de ta famille à entrer ici.', [
    c('Poser toutes les questions que les autres n’osent pas', { intel: 6, charisme: 3 }, 'À la pause, douze personnes te remercient en chuchotant.'),
    c('Te taire et observer', { intel: 3, bonheur: -4 }, 'En décembre, tu comprends que tout le monde faisait semblant.'),
    c('Appeler chez toi', { bonheur: 5, rel: { lien: 'parents', d: 9 } }, 'Ta mère demande à voir le plafond de l’amphi. Elle le trouve très beau.'),
  ], { si: (s) => etudiant(s) && ['precaire', 'modeste'].includes(s.milieu) }),
  E('jeu_stage_cafe', 'Travail', [18, 27], 'Troisième mois de stage non prolongé, « pour l’instant ». Tu connais par cœur le café de chacun.', [
    x('Présenter ton idée en pleine réunion', S('charisme', 0.25), [{ bonheur: 10, charisme: 4, comp: { persuasion: 30 } }, 'Blanc. Puis : « Qui est-ce ? » On te paie enfin pour réfléchir.'], [{ bonheur: -4, comp: { persuasion: 15 } }, '« Très intéressant. Et les cafés ? »']),
    c('Monter un groupe de stagiaires', { karma: 5, reputation: 4, comp: { leadership: 25 } }, 'Grève du café. Le directeur découvre la machine. Et vos contrats.'),
    c('Tenir jusqu’au bout', { bonheur: -4, comp: { mental: 20 } }, 'Ligne sur le CV : « Gestion de flux complexes à haute température. »'),
  ], { si: (s) => etudiant(s) || (!s.carriere && s.age >= 18) }),
  E('jeu_premier_salaire', 'Argent', [18, 28], 'Premier vrai salaire. Tu regardes le chiffre sur ton compte toutes les dix minutes.', [
    c('Inviter tes parents au restaurant', { money: -95, bonheur: 9, rel: { lien: 'parents', d: 14 } }, 'Ton père garde l’addition. Elle est encore dans son portefeuille.'),
    c('Tout claquer en un week-end', { money: -600, bonheur: 8 }, 'Le 4 du mois, tu manges des biscottes. Mais avec des chaussures magnifiques.'),
    c('Mettre un tiers de côté', { money: 200, comp: { compta: 15, invest: 15 } }, 'Ton toi de 40 ans te serre la main.'),
  ], { si: (s) => salarie(s) && (s.carriere.annees ?? 0) <= 2 }),
  E('jeu_retour_quartier', 'Vie', [20, 32], 'Tu reviens dans ton quartier d’enfance. Un petit te demande : « T’es qui, toi ? »', [
    c('Lui montrer la marque de ton vélo dans le mur', { bonheur: 7, karma: 2 }, 'Il te montre la sienne. Juste en dessous.'),
    c('« Moi ? Une légende »', { bonheur: 5, reputation: 2 }, 'Il vérifie auprès de l’épicier. L’épicier confirme, en rigolant.'),
    c('Passer ton chemin', { bonheur: -3 }, 'Le banc a été repeint.'),
  ]),
  E('jeu_festival', 'Fête', [18, 32], 'Festival, troisième jour. Tu as perdu tes amis, une chaussure et la notion du temps. {ami}, par terre, ne répond plus.', [
    c('Appeler les secouristes', { karma: 9, rel: { lien: 'ami', d: 15 } }, 'Déshydratation et mauvais mélange. Une heure de plus et c’était grave.'),
    c('Lui donner de l’eau et attendre', { karma: 2, bonheur: -4 }, 'Ça finit par passer. Vous n’en menez pas large, sous la tente.'),
    c('Penser que ça va passer', { karma: -8, bonheur: -9, rel: { lien: 'ami', d: -15 } }, 'Ce sont des inconnus qui ont appelé. {ami} s’en sort. Et s’en souvient.'),
  ], { an: 1975 }),
  E('jeu_annee_etranger', 'Voyage', [19, 25], 'Une année d’études à l’étranger s’offre à toi. Départ dans trois semaines. Tu ne parles pas la langue.', [
    c('Partir', { money: -1500, bonheur: 13, intel: 7, charisme: 5 }, 'Tu reviens avec un accent, une recette et deux amis qui traverseraient l’Europe pour toi.'),
    c('Laisser ta place', { bonheur: -5 }, 'Les photos de celle qui est partie sont superbes.'),
  ], { si: etudiant, an: 1987 }),
  E('jeu_soiree_sam', 'Route', [18, 32], 'Fin de soirée. {ami} cherche ses clés de voiture, les trouve, les fait tomber, les retrouve.', [
    c('Prendre les clés', { karma: 8, rel: { lien: 'ami', d: 5 } }, '{ami} t’insulte, puis dort sur ton tapis, puis te remercie en pleurant dans son café.'),
    c('Appeler un taxi', { money: -35, karma: 7 }, 'Le chauffeur raconte sa vie. {ami} raconte la sienne. En même temps.'),
    x('Monter quand même', 0.75, [{ karma: -5, bonheur: -3 }, 'Vous arrivez. Personne ne sait comment. Tu ne le feras plus.'], [{ sante: -24, bonheur: -14, karma: -5 }, 'Un platane. Vous êtes vivants. La voiture fait un mètre vingt.']),
  ]),
  E('jeu_service_civique', 'Vie', [18, 25], 'Huit mois de service civique dans une maison de retraite. Ta mission officielle : « créer du lien ».', [
    c('Monter un tournoi de jeux vidéo', { karma: 7, bonheur: 10, money: 1200 }, 'Huguette, 92 ans, est imbattable à la course de karts. Et très mauvaise gagnante.'),
    c('Enregistrer leurs histoires', { karma: 8, art: 5, bonheur: 7, money: 1200 }, 'Quarante heures de voix. La radio locale en diffuse une chaque dimanche.'),
    c('Refuser, c’est mal payé', { bonheur: -1 }, 'Huguette attend toujours un adversaire.'),
  ], { si: (s) => !s.carriere, an: 2010 }),
  E('jeu_crush_enfance', 'Amitié', [18, 30], 'Ton crush d’enfance te drague. Ou alors pas du tout. Tu relis le message pour la trentième fois : « Bonne nuit :) »', [
    c('Demander franchement', { charisme: 4, bonheur: 5 }, '« Ah. Euh. Je croyais que c’était évident. Depuis deux ans. »'),
    c('Faire analyser le message par tout le monde', { bonheur: 4 }, 'Verdict : sept voix pour, quatre contre, une abstention à cause du smiley.'),
    c('Répondre « Bonne nuit. »', { bonheur: -3 }, 'Avec un point. Tu as mis un point.'),
  ], { an: 2000 }),
  E('jeu_parent_ami', 'Famille', [18, 30], 'Pour la première fois, {plien} te demande conseil. À toi. Sur un vrai problème d’adulte.', [
    c('Écouter vraiment', { p: 15, karma: 3, bonheur: 5 }, 'En raccrochant, tu te rends compte que quelque chose vient de changer de sens.'),
    c('Donner ton avis sans filtre', { p: 6, charisme: 2 }, '« Tu es dur{e}. Mais tu as raison. C’est agaçant. »'),
    c('« C’est pas à moi de gérer ça »', { p: -8 }, '« Non. Tu as raison. Excuse-moi. »'),
  ], { qui: parent(0) }),
  E('jeu_rater_avion', 'Voyage', [18, 40], 'Porte fermée. Ton avion recule sous tes yeux. À côté de toi, quelqu’un d’autre le regarde partir aussi.', [
    c('« On fait quoi, du coup ? »', { bonheur: 10, addRel: { lien: 'ami', rel: 72 } }, 'Nuit blanche dans l’aéroport, cartes, sandwichs, confidences. Vous ratez presque le suivant.'),
    c('Acheter un autre billet', { money: -320, bonheur: -2 }, 'Place du milieu. Entre deux champions de lutte.'),
    c('Rentrer chez toi', { bonheur: 1 }, 'Des vacances dans ton propre appartement, sans le dire à personne. Excellent.'),
  ]),
  E('jeu_don_gametes', 'Santé', [20, 36], 'Une affiche dans la salle d’attente : des couples attendent un don pour avoir un enfant. Tu y penses en rentrant.', [
    c('Faire la démarche', { karma: 11, bonheur: 5, sante: -1 }, 'Quelque part, un jour, quelqu’un aura peut-être ton rire.'),
    c('Te renseigner et renoncer', { karma: 1, intel: 1 }, 'Ce n’est pas pour toi. Au moins, tu sais pourquoi.'),
  ], { an: 1995, w: 0.6 }),
];
