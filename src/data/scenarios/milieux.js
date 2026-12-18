// V1.6 · Modes de vie : ce qui n'arrive qu'à certaines vies (milieu d'origine, ville, logement, fortune, origine).
// But : faire baisser le tronc commun (événements vus dans plus de la moitié des vies). Chaque scène ne concerne
// qu'une partie des joueurs et pèse plus lourd que les scènes universelles, qu'elle remplace dans l'année.
import { E, c, x, S, eleve, etudiant, loge } from './outils.js';

const mil = (...m) => (s) => m.includes(s.milieu) && s.chezParents;
const ville = (v) => (s) => s.id.ville === v;
const logt = (...l) => (s) => !s.chezParents && l.includes(s.logement);
const riche = (s) => s.money >= 500000;
const fauche = (s) => s.money < 300 && s.age >= 18;
const issu = (...o) => (s) => o.includes(s.id.origine);
const W = 1.2; // plus lourd qu'une scène universelle (0,5) : elle prend sa place

export const MILIEUX_VIE = [
  // ---------- Grandir précaire ----------
  E('mil_pre_compteur', 'Famille', [6, 16], 'Le soir, plus de lumière : le compteur a été coupé. Ta mère allume des bougies et dit que « c’est comme au camping ».', [
    c('Jouer le jeu du camping', { bonheur: 3, rel: { lien: 'parents', d: 8 } }, 'Vous racontez des histoires à la bougie. Tu t’en souviendras toute ta vie, en bien.'),
    c('Faire tes devoirs à la lampe de poche', { intel: 4, bonheur: -2 }, 'Ta prof ne saura jamais pourquoi ta copie sent la cire.'),
    c('Pleurer en silence', { bonheur: -6 }, 'Tu comprends ce soir-là que l’argent n’est pas un détail.'),
  ], { si: mil('precaire'), w: W }),
  E('mil_pre_resto_coeur', 'Famille', [8, 17], 'Samedi matin, ton père t’emmène faire la queue aux Restos du cœur. Un garçon de ta classe est trois places devant.', [
    c('Lui faire un signe', { karma: 4, rel: { lien: 'ami', d: 12 } }, 'Il sourit. Le lundi, vous êtes inséparables. Personne d’autre ne saura.'),
    c('Te cacher derrière ton père', { bonheur: -4 }, 'Vous faites semblant de ne pas vous voir. Pendant six ans.'),
    c('Aider les bénévoles à porter les cartons', { karma: 6, forme: 2 }, 'La responsable te dit de revenir. Tu reviens, même les années où vous n’en avez plus besoin.'),
  ], { si: mil('precaire'), w: W }),
  E('mil_pre_baskets', 'École', [11, 17], 'Tes baskets sont trouées. Au collège, quelqu’un l’a remarqué et en a fait une chanson.', [
    x('Voler une paire au centre commercial', 0.55, [{ apparence: 4, crime: 5, bonheur: 4 }, 'Neuves, blanches. Personne ne demande d’où elles viennent.'], [{ crime: 4, bonheur: -8, rel: { lien: 'parents', d: -10 } }, 'Le vigile t’attrape à la sortie. Ta mère vient te chercher, sans un mot dans la voiture.'], { h: 'Illégal' }),
    c('Les scotcher et assumer', { charisme: 4, bonheur: -2 }, 'Tu réponds à la chanson par une meilleure. La classe change de camp.'),
    c('Travailler au marché le dimanche', { money: 80, forme: 3, intel: -1 }, 'Trois dimanches à porter des cagettes. Les baskets, tu les as payées toi-même.'),
  ], { si: mil('precaire', 'modeste'), w: W }),

  // ---------- Grandir modeste ----------
  E('mil_mod_heures_sup', 'Famille', [7, 15], 'Ton père fait des heures sup tous les samedis. Il rate ton match de la saison, encore.', [
    c('Lui en vouloir', { bonheur: -4, rel: { lien: 'parents', d: -8 } }, 'Il ne dit rien. Le soir, tu l’entends soupirer dans la cuisine.'),
    c('Lui raconter le match en détail', { rel: { lien: 'parents', d: 10 }, charisme: 2 }, 'Il écoute comme si c’était la finale de la Coupe du monde.'),
  ], { si: mil('modeste'), w: W }),
  E('mil_mod_premier_bac', 'École', [16, 18], 'Personne dans ta famille n’a jamais eu le bac. Tes parents parlent déjà de « quand tu l’auras ».', [
    c('Travailler comme jamais', { intel: 7, bonheur: -3, sante: -2 }, 'Des nuits à réviser dans la cuisine. Ta mère te laisse du café sans rien dire.'),
    c('Leur dire que tu n’es pas sûr{e} d’y arriver', { rel: { lien: 'parents', d: 6 }, bonheur: 3 }, '« On s’en fiche, on est fiers de toi. » Le poids tombe d’un coup.'),
  ], { si: (s) => mil('modeste', 'precaire')(s) && eleve(s), w: W }),

  // ---------- Grandir dans la classe moyenne ----------
  E('mil_moy_credit', 'Famille', [9, 16], 'Tes parents ont acheté la maison. Depuis, chaque dîner finit sur le mot « crédit ».', [
    c('Proposer de garder ton argent de poche', { karma: 4, rel: { lien: 'parents', d: 8 } }, 'Ta mère rit, puis pleure un peu. Elle refuse, mais elle s’en souviendra.'),
    c('Monter dans ta chambre', { bonheur: -2 }, 'Tu mets ton casque. Le mot « crédit » passe quand même à travers.'),
  ], { si: mil('moyenne'), w: W }),
  E('mil_moy_camping', 'Vacances', [6, 15], 'Trois semaines de camping en Bretagne, comme chaque année. Il pleut depuis le premier jour.', [
    c('Te faire des amis au bloc sanitaire', { charisme: 4, bonheur: 5 }, 'Un groupe de cousins lyonnais t’adopte. Vous vous écrivez jusqu’au lycée.'),
    c('Bouder sous la tente', { bonheur: -3 }, 'Tu lis quatre livres. Tu ne l’avoueras jamais, mais c’était bien.', ),
  ], { si: mil('moyenne', 'modeste'), w: W }),

  // ---------- Grandir aisé ou riche ----------
  E('mil_ais_prof_prive', 'École', [11, 17], 'Tes parents t’ont trouvé un professeur particulier de maths. 60 € de l’heure, deux fois par semaine.', [
    c('Jouer le jeu', { intel: 7 }, 'Les équations deviennent faciles. Tu oublies vite qu’elles ne l’étaient pas pour tout le monde.'),
    c('Payer le prof pour qu’il fasse tes devoirs', { intel: -2, crime: 2, karma: -3 }, 'Il accepte. Tes notes grimpent, tes connaissances non.'),
    c('Demander à un copain de venir aussi', { karma: 5, rel: { lien: 'ami', d: 12 } }, 'Ton ami n’avait pas les moyens. Il a eu 16 au brevet. Il ne l’a jamais oublié.'),
  ], { si: mil('aisee', 'riche'), w: W }),
  E('mil_ais_ski', 'Vacances', [8, 17], 'Février, les sports d’hiver. À la rentrée, la moitié de la classe n’est partie nulle part.', [
    c('Raconter tes descentes', { charisme: 2, karma: -2 }, 'Tu vois des regards se détourner. Tu ne comprends pas tout de suite pourquoi.'),
    c('Ne rien dire', { karma: 2 }, '« T’as fait quoi ? — Rien de spécial. » C’était plus simple.'),
  ], { si: mil('aisee', 'riche'), w: W }),
  E('mil_riche_chauffeur', 'Famille', [8, 16], 'Le chauffeur de tes parents vient te chercher devant le collège. Une voiture noire, vitres teintées. Toute la cour regarde.', [
    c('Lui demander de se garer plus loin', { karma: 3, bonheur: 2 }, 'Deux rues plus loin. Il sourit dans le rétro : « Bonne idée. »'),
    c('Monter comme une star', { notoriete: 2, karma: -3, charisme: 2 }, 'On t’appelle « Monsieur le ministre » jusqu’en troisième.'),
    c('Rentrer à pied avec tes amis', { forme: 3, rel: { lien: 'ami', d: 8 } }, 'Le chauffeur suit au pas, à dix mètres. Ça devient votre blague.'),
  ], { si: mil('riche'), w: W }),
  E('mil_riche_parents_absents', 'Famille', [10, 17], 'Tes parents sont à Singapour pour trois semaines. La maison est immense, et il n’y a que la gouvernante.', [
    c('Organiser une fête', { charisme: 5, bonheur: 6, karma: -2 }, 'Cent vingt personnes, une piscine pleine de bouteilles. La gouvernante ne dira rien. Contre un sac.'),
    c('Passer du temps avec la gouvernante', { karma: 4, bonheur: 3 }, 'Elle t’apprend à cuisiner. Tu connais mieux sa famille que la tienne.'),
    c('Appeler tes parents', { bonheur: -4, rel: { lien: 'parents', d: 3 } }, 'Messagerie. Puis un virement de 500 € arrive, sans message.'),
  ], { si: mil('riche'), w: W }),

  // ---------- Villes ----------
  E('vil_marseille_om', 'Sport', [10, 70], 'Soir de Classique au Vélodrome. Toute la ville retient son souffle, même ceux qui n’aiment pas le foot.', [
    c('Aller au stade', { bonheur: 8, sante: -1 }, 'Tu chantes jusqu’à ne plus avoir de voix. Le lendemain, tu chuchotes au travail.'),
    c('Regarder sur une terrasse du Vieux-Port', { charisme: 3, bonheur: 4 }, 'Tu tombes dans les bras d’inconnus au but de la 89e.'),
  ], { si: ville('Marseille'), w: W }),
  E('vil_marseille_kalach', 'Quartier', [16, 60], 'Des rafales cette nuit dans ta cité. Au matin, la police a fermé le bâtiment d’à côté. Un jeune de dix-neuf ans.', [
    c('Aller à la marche blanche', { karma: 5, bonheur: -4 }, 'Sa mère te serre la main sans te connaître. Personne ne parle de déménager, tout le monde y pense.'),
    c('Rester chez toi, volets fermés', { bonheur: -6, sante: -2 }, 'Tu dors mal pendant un mois.'),
    c('Chercher un appartement ailleurs', { bonheur: 2, money: -400 }, 'Tu visites, tu calcules. Partir coûte cher, rester aussi.'),
  ], { si: (s) => ville('Marseille')(s) && !s.chezParents && s.logement === 'hlm', w: W }),
  E('vil_paris_metro', 'Transports', [16, 70], 'Ligne 13, 8 h 12. Tu es tellement serré{e} que tes pieds ne touchent plus le sol.', [
    c('Passer au vélo', { forme: 5, sante: 2 }, 'Quarante minutes de pédale, mais plus jamais d’aisselle d’inconnu sur la joue.'),
    c('Démarrer une conversation', { charisme: 4, bonheur: 3 }, 'Le wagon entier finit par rire. Un record, à Paris.'),
    c('Serrer les dents', { bonheur: -3 }, 'Tu arrives en retard, froissé{e}, épuisé{e}. Il est 9 h.'),
  ], { si: (s) => ville('Paris')(s) && s.age >= 16, w: W }),
  E('vil_paris_loyer', 'Logement', [19, 45], 'À Paris, on te propose un « studio » de 9 m² pour 890 €. La douche est dans la cuisine.', [
    c('Signer, c’est Paris', { money: -900, bonheur: -2, charisme: 2 }, 'Tu te laves en surveillant tes pâtes. On s’y fait, paraît-il.'),
    c('Partir en banlieue', { bonheur: 2 }, 'Trente-cinq minutes de RER de plus. Une vraie chambre, et une fenêtre.'),
    x('Signaler le propriétaire', 0.4, [{ money: 1200, karma: 4 }, 'Logement indigne : il est condamné à te rembourser.'], [{ bonheur: -3 }, 'Le dossier traîne deux ans. Le studio est reloué le lendemain.']),
  ], { si: (s) => ville('Paris')(s) && s.age >= 19 && s.age <= 45, w: W }),
  E('vil_lyon_lumieres', 'Ville', [6, 80], 'Fête des Lumières. Toute la ville est dehors, des lumignons sur chaque fenêtre.', [
    c('Te perdre dans la foule', { bonheur: 6, art: 2 }, 'La cathédrale change de couleur. Tu restes jusqu’à ce que tes pieds gèlent.'),
    c('Vendre du vin chaud', { money: 350, charisme: 2 }, 'Trois soirs, une marmite. Tu rentres avec les poches qui sentent la cannelle.'),
  ], { si: ville('Lyon'), w: W }),
  E('vil_lille_braderie', 'Ville', [8, 80], 'Braderie de Lille. Deux millions de personnes, des moules-frites, et un vendeur qui te jure que ce vase vaut une fortune.', [
    x('Acheter le vase 20 €', 0.2, [{ money: 3500, bonheur: 8 }, 'Un antiquaire te le reprend 3 500 €. Le vendeur ne le saura jamais.'], [{ money: -20 }, 'Il est fabriqué en 2019. Il est joli quand même.']),
    c('Tenir un stand avec tes vieilles affaires', { money: 180, charisme: 3 }, 'Tu vends tout, même un appareil à raclette cassé.'),
  ], { si: ville('Lille'), w: W }),
  E('vil_toulouse_rugby', 'Sport', [10, 75], 'Finale du Top 14 : Toulouse joue. Ton voisin a sorti une enceinte et un drapeau sur le balcon.', [
    c('Faire la fête dans la rue', { bonheur: 7, charisme: 2 }, 'Place du Capitole à 2 h du matin, à chanter avec des inconnus en rouge et noir.'),
    c('Te coucher tôt', { sante: 2, bonheur: -1 }, 'Tu n’as pas dormi : la ville a chanté jusqu’à l’aube.'),
  ], { si: ville('Toulouse'), w: W }),
  E('vil_nice_touristes', 'Ville', [16, 70], 'Juillet à Nice. Les loyers d’été triplent : ton propriétaire te propose de « libérer l’appart deux mois » pour le louer aux touristes.', [
    c('Refuser net', { karma: 3, bonheur: 2 }, 'C’est la loi, tu restes. Il te salue un peu moins.'),
    c('Accepter contre une ristourne', { money: 900, bonheur: -5 }, 'Deux mois sur le canapé d’un ami. Tu reviens : ils ont cassé la cafetière.'),
  ], { si: (s) => ville('Nice')(s) && !s.chezParents && !s.proprio && loge(s), w: W }),
  E('vil_bordeaux_vendanges', 'Travail', [16, 40], 'En septembre, un château du Médoc cherche des vendangeurs. Payé au SMIC, nourri, logé.', [
    c('Y aller', { money: 1200, forme: 5, sante: -2 }, 'Trois semaines courbé{e} dans les vignes. Tu ne regarderas plus jamais une bouteille pareil.'),
    c('Refuser', {}, 'Ton dos te remercie.'),
  ], { si: (s) => ville('Bordeaux')(s) && s.age >= 16, w: W }),
  E('vil_nantes_erdre', 'Ville', [16, 70], 'Un dimanche de mai, une amie te propose une balade en barque sur l’Erdre.', [
    c('Ramer', { forme: 3, bonheur: 5, rel: { lien: 'ami', d: 8 } }, 'Vous tournez en rond une heure. Le meilleur dimanche de l’année.'),
    c('Rester au bord avec un livre', { intel: 2, bonheur: 3 }, 'Tu les regardes tourner en rond. Tu ris tout seul{e}.'),
  ], { si: ville('Nantes'), w: W }),
  E('vil_strasbourg_marche', 'Ville', [16, 70], 'Marché de Noël de Strasbourg. Les cars de touristes bloquent ta rue depuis trois semaines.', [
    c('Y travailler comme {vendeur|vendeuse}', { money: 1400, charisme: 3, sante: -2 }, 'Des bredele et du vin chaud de 10 h à 21 h. Tu rêves de cannelle la nuit.'),
    c('Partir en Allemagne pour le week-end', { bonheur: 4, money: -150 }, 'Kehl, à dix minutes. Enfin du calme.'),
  ], { si: ville('Strasbourg'), w: W }),
  E('vil_montpellier_soleil', 'Ville', [18, 70], 'Montpellier, 41 °C en juin. Ton logement est une étuve, la clim de ton bureau tombe en panne.', [
    c('Aller dormir à la plage', { bonheur: 5, sante: 1 }, 'Palavas à minuit. Les moustiques gagnent, mais tu dors.'),
    c('Acheter un climatiseur mobile', { money: -450, sante: 3 }, 'Le bruit d’un avion au décollage, mais 24 °C.'),
  ], { si: (s) => ville('Montpellier')(s) && s.age >= 18, w: W }),

  // ---------- Logement adulte ----------
  E('log_hlm_gardien', 'Logement', [18, 75], 'Le gardien de ton immeuble part à la retraite après trente ans. L’immeuble entier se cotise.', [
    c('Organiser la fête dans le hall', { charisme: 4, karma: 4, money: -40 }, 'Des tables pliantes, des plats de six pays. Il pleure devant le gâteau.'),
    c('Donner 10 € et rentrer', { karma: 1 }, 'Tu entends la musique à travers le plafond toute la soirée.'),
  ], { si: logt('hlm'), w: W }),
  E('log_hlm_trafic', 'Quartier', [18, 70], 'Un point de deal s’est installé dans ton hall. Les guetteurs ont quinze ans. Ils te saluent poliment.', [
    c('Appeler la mairie et la police', { karma: 3, bonheur: -2 }, 'Une patrouille passe. Le point revient le lendemain, au même endroit.'),
    x('Leur louer ta cave', 0.6, [{ money: 3000, crime: 8, karma: -6 }, '300 € par mois. Tu ne descends plus jamais à la cave.'], [{ arrest: { motif: 'Complicité de trafic de stupéfiants', peine: [1, 2] } }, 'Perquisition à 6 h. La cave est à ton nom.'], { h: 'Illégal' }),
    c('Dire bonjour et passer', { bonheur: -3 }, 'Tu fais un détour par le parking quand ta famille vient te voir.'),
  ], { si: logt('hlm'), w: W }),
  E('log_rue_maraude', 'Rue', [18, 85], 'Il fait −4 °C. Une maraude s’arrête devant ton carton avec une soupe et un duvet.', [
    c('Accepter et leur parler', { sante: 4, bonheur: 4 }, 'Ils notent ton prénom. Ils reviennent le jeudi suivant, et celui d’après.'),
    c('Demander une place en foyer', { sante: 5, bonheur: -2 }, 'Un lit dans un dortoir. On te vole tes chaussures, mais tu as chaud.'),
    c('Refuser par fierté', { sante: -8 }, 'La nuit est la plus longue de ta vie.'),
  ], { si: logt('rue'), rue: 1, w: W }),
  E('log_rue_chien', 'Rue', [18, 85], 'Un chien errant s’est couché contre toi cette nuit. Il ne veut plus partir.', [
    c('Le garder', { bonheur: 8, karma: 3 }, 'Les foyers ne prennent pas les chiens. Tu restes dehors, mais plus jamais seul{e}.'),
    c('Le chasser', { bonheur: -4 }, 'Il revient trois soirs de suite. Puis plus.'),
  ], { si: logt('rue'), rue: 1, w: W }),
  E('log_villa_cambriolage', 'Logement', [25, 90], 'De retour de vacances : la porte-fenêtre est fracturée. Ils ont pris les bijoux, la montre, et l’ordinateur.', [
    c('Faire jouer l’assurance', { money: 2000, bonheur: -5 }, 'L’expert chipote sur tout. Tu obtiens la moitié.'),
    c('Installer une alarme et des caméras', { money: -3500, bonheur: 2 }, 'Tu reçois une alerte chaque fois qu’un chat passe dans le jardin.'),
  ], { si: logt('villa', 'maison'), w: W }),

  // ---------- Fortune ----------
  E('ric_banquier_prive', 'Argent', [25, 90], 'Ton banquier privé t’invite à déjeuner. Il propose un « montage » au Luxembourg pour « optimiser ».', [
    x('Accepter le montage', 0.6, [{ money: 60000, karma: -4 }, 'Ton impôt fond de moitié. Ton comptable ne te regarde plus dans les yeux.'], [{ money: -90000, reputation: -10 }, 'Contrôle fiscal. Redressement, pénalités, et un article dans la presse.'], { h: 'Fraude fiscale' }),
    c('Rester simple et payer', { karma: 4 }, 'Il paraît déçu. Tu dors très bien.'),
    c('Donner une part à une fondation', { money: -20000, karma: 8, reputation: 6 }, 'Ton nom sur une plaque, et un vrai sentiment d’utilité.'),
  ], { si: riche, w: W }),
  E('ric_faux_amis', 'Amitié', [25, 90], 'Depuis que tu as de l’argent, tu reçois trois fois plus d’invitations. Et deux fois plus de demandes de prêt.', [
    c('Faire le tri', { bonheur: 3, charisme: -2 }, 'Tu perds des « amis ». Tu gardes ceux qui t’appelaient avant.'),
    c('Payer pour tout le monde', { money: -15000, charisme: 4, bonheur: 2 }, 'Tu es le centre de chaque soirée. Tu ne sais plus qui t’aime vraiment.'),
  ], { si: riche, w: W }),
  E('ric_enfant_gate', 'Famille', [30, 80], 'Ton enfant de seize ans demande une voiture de sport « comme tout le monde au lycée ».', [
    c('Céder', { money: -45000, bonheur: 2 }, 'Il l’abîme en trois semaines. Il en demande une autre.'),
    c('L’envoyer travailler l’été', { karma: 4, bonheur: -2 }, 'Il te déteste en juin. Il te remercie à trente ans.'),
  ], { si: (s) => riche(s) && s.relations.some((r) => r.vivant && r.lien === 'enfant' && r.age >= 15 && r.age <= 18), w: W }),

  // ---------- Fauché ----------
  E('pau_fin_mois', 'Argent', [18, 70], 'Le 22 du mois, il te reste 14 € sur ton compte.', [
    c('Faire des pâtes jusqu’au 1er', { sante: -2, bonheur: -3 }, 'Pâtes beurre, pâtes ketchup, pâtes nature. Huit jours.'),
    c('Vendre des affaires en ligne', { money: 120, bonheur: -2 }, 'Ta console part pour 120 €. Le colis te serre le cœur.'),
    x('Faire un découvert', 0.5, [{ money: 200 }, 'La banque laisse passer. Pour cette fois.'], [{ money: -60, bonheur: -4 }, 'Rejet de prélèvement, frais : 60 €. Pour 14 € de découvert.']),
  ], { si: fauche, w: W, multi: 1 }),

  // ---------- Origines ----------
  E('ori_grand_mere_langue', 'Famille', [6, 16], 'Ta grand-mère ne parle presque pas français. Elle te raconte une histoire dans sa langue, et tu ne comprends pas tout.', [
    c('Lui demander de t’apprendre', { intel: 4, rel: { lien: 'parents', d: 6 } }, 'Un mot par jour. À la fin de l’été, tu ris à ses blagues.'),
    c('Faire semblant de comprendre', { bonheur: -1 }, 'Elle le sait. Elle continue quand même, juste pour la musique.'),
  ], { si: (s) => !issu('france')(s) && s.chezParents, w: W }),
  E('ori_vacances_pays', 'Vacances', [6, 17], 'Cet été, toute la famille part « au pays ». Là-bas, tu es « {le Français|la Française} ». Ici, on te demande d’où tu viens.', [
    c('Profiter de tes cousins', { bonheur: 7, charisme: 2 }, 'Un été entier dehors. Tu reviens avec cinquante cousins et une nouvelle langue.'),
    c('Te sentir étranger des deux côtés', { bonheur: -4, intel: 2 }, 'Tu écris tout dans un carnet. Plus tard, ça deviendra quelque chose.'),
  ], { si: (s) => !issu('france', 'europe_est')(s) && s.chezParents, w: W }),
  E('ori_controle_facies', 'Société', [16, 50], 'Troisième contrôle d’identité du mois. Toujours toi, jamais ton ami qui marche à côté.', [
    c('Garder ton calme', { bonheur: -4 }, 'Papiers, palpation, « bonne journée ». Tu rentres sans rien dire.'),
    c('Filmer et porter plainte', { karma: 3, reputation: 3, bonheur: -2 }, 'La plainte est classée. La vidéo, elle, fait 200 000 vues.'),
    x('Hausser le ton', 0.4, [{ charisme: 3 }, 'Le plus jeune agent baisse les yeux. Ils vous laissent partir.'], [{ arrest: { motif: 'Outrage à agent', peine: [0, 1] } }, 'Garde à vue pour outrage. Ta parole contre la leur.']),
  ], { si: (s) => issu('maghreb', 'afrique_ouest', 'afrique_centrale', 'antilles')(s) && s.age >= 16, w: W }),
  E('etu_job_nuit', 'Études', [18, 26], 'Pour payer tes études, tu travailles la nuit dans un hôtel. Tu révises entre deux clients.', [
    c('Tenir le rythme', { intel: 3, money: 700, sante: -5 }, 'Tu valides ton année. Tu ne te souviens pas de l’hiver.'),
    c('Demander une bourse', { money: 300, bonheur: 2 }, 'Six mois de dossiers. Elle arrive en mars.'),
  ], { si: (s) => etudiant(s) && ['precaire', 'modeste'].includes(s.milieu), w: W }),

  // ---------- Adulte : la ville, encore ----------
  E('vil_marseille_calanques', 'Ville', [18, 75], 'Un ami a un bateau. Direction les calanques, un mardi, parce que tu as « posé ton après-midi ».', [
    c('Plonger depuis les rochers', { bonheur: 7, forme: 3 }, 'L’eau est turquoise et glacée. Tu oublies ton téléphone jusqu’au soir.'),
    c('Rester au bureau', { perf: 3, bonheur: -3 }, 'La photo de groupe arrive à 15 h. Tout le monde est dans l’eau, sauf toi.'),
  ], { si: (s) => ville('Marseille')(s) && s.age >= 18, w: W }),
  E('vil_paris_terrasse', 'Ville', [20, 75], 'Une terrasse à Paris : le serveur t’annonce 9,50 € le demi, puis te tourne le dos.', [
    c('Payer en souriant', { money: -10, charisme: 2 }, 'Il revient, plus aimable. Il t’apporte même des olives.'),
    c('Partir boire au bord du canal', { bonheur: 4 }, 'Une canette, les pieds au-dessus de l’eau. Bien meilleur.'),
  ], { si: (s) => ville('Paris')(s) && s.age >= 20, w: W }),
  E('vil_lyon_bouchon', 'Ville', [20, 80], 'Un ami lyonnais t’emmène dans un vrai bouchon. Au menu : tablier de sapeur et cervelle de canut.', [
    c('Tout goûter', { bonheur: 5, sante: -2, rel: { lien: 'ami', d: 6 } }, 'Tu repars en roulant. Vous avez refait le monde jusqu’à minuit.'),
    c('Prendre une salade', { sante: 1, charisme: -2 }, 'Le patron te regarde comme si tu l’avais insulté.'),
  ], { si: (s) => ville('Lyon')(s) && s.age >= 20, w: W }),
  E('vil_lille_estaminet', 'Ville', [18, 80], 'Un soir de pluie à Lille, un estaminet, et un inconnu qui te paie une bière parce que « ici, on se parle ».', [
    c('Lui offrir la suivante', { charisme: 4, bonheur: 5 }, 'Vous refaites le monde jusqu’à la fermeture. Tu ne connais toujours pas son nom.'),
    c('Rentrer avant la pluie', { sante: 1 }, 'Il pleut quand même.'),
  ], { si: (s) => ville('Lille')(s) && s.age >= 18, w: W }),
  E('vil_toulouse_espace', 'Travail', [22, 60], 'Un sous-traitant de l’aéronautique recrute à Blagnac. Bon salaire, mais il faut un diplôme d’ingénieur… ou un bon culot.', [
    x('Postuler au culot', S('charisme', 0.15), [{ money: 4000, bonheur: 6 }, 'Ils te prennent à l’essai pour une mission. Tu touches un avion de près.'], [{ bonheur: -2 }, '« Vous n’avez pas le profil. » Tu as au moins vu le hall.']),
    c('Laisser tomber', {}, 'Les avions continuent de décoller au-dessus de ta tête.'),
  ], { si: (s) => ville('Toulouse')(s) && s.age >= 22, w: W }),
  E('vil_nice_promenade', 'Ville', [30, 90], 'Sur la promenade des Anglais, un retraité t’arrête pour te raconter Nice « d’avant ». Il a l’air très seul.', [
    c('L’écouter une heure', { karma: 5, bonheur: 3 }, 'Il te montre l’immeuble où il est né. Vous vous revoyez chaque dimanche.'),
    c('Prétexter un rendez-vous', {}, 'Tu repenses à lui en rentrant.'),
  ], { si: (s) => ville('Nice')(s) && s.age >= 30, w: W }),
  E('vil_bordeaux_quais', 'Ville', [18, 75], 'Les quais de Bordeaux un soir d’été : le miroir d’eau est plein d’enfants, et quelqu’un joue du saxophone.', [
    c('Retirer tes chaussures et y marcher', { bonheur: 6 }, 'Tu as l’air d’avoir neuf ans. Tu t’en fiches.'),
    c('Rentrer, tu travailles demain', { perf: 2 }, 'Le saxophone joue encore en bas de chez toi à minuit.'),
  ], { si: (s) => ville('Bordeaux')(s) && s.age >= 18, w: W }),
  E('vil_nantes_elephant', 'Ville', [6, 80], 'Le grand éléphant mécanique passe devant toi, aux Machines de l’île, et t’arrose au passage.', [
    c('Rire et le suivre', { bonheur: 6 }, 'Trempé{e}, heureux{|se}, tu le suis jusqu’au hangar.'),
    c('Râler', { bonheur: -1 }, 'Tout le monde autour de toi rit. Sauf toi.'),
  ], { si: ville('Nantes'), w: W }),
  E('vil_strasbourg_europe', 'Travail', [22, 60], 'Le Parlement européen cherche des interprètes et des assistants pour la session. Tu parles assez bien allemand ?', [
    x('Tenter ta chance', S('intel', 0.1), [{ money: 2500, intel: 4, reputation: 3 }, 'Une semaine au Parlement. Tu croises trois ministres dans l’ascenseur.'], [{ bonheur: -2 }, 'Le test d’allemand t’a humilié{e}.']),
    c('Ne pas t’y risquer', {}, 'Tu regardes passer les voitures officielles.'),
  ], { si: (s) => ville('Strasbourg')(s) && s.age >= 22, w: W }),
  E('vil_montpellier_etudiants', 'Ville', [20, 70], 'À Montpellier, ta rue est envahie de fêtes étudiantes chaque jeudi. Il est 3 h, ça hurle sous ta fenêtre.', [
    c('Descendre les rejoindre', { bonheur: 5, sante: -2 }, 'Tu as vingt ans de plus qu’eux. Personne ne le remarque.'),
    c('Appeler la police', { bonheur: 1, karma: -1 }, 'Ils partent. Ils reviennent jeudi prochain.'),
    c('Mettre des bouchons d’oreille', { sante: 1 }, 'Tu dors. Un peu.'),
  ], { si: (s) => ville('Montpellier')(s) && s.age >= 20 && !s.chezParents, w: W }),

  // ---------- Adulte : d'où tu viens ----------
  E('mil_transfuge', 'Famille', [25, 60], 'Repas de famille. Tu gagnes maintenant plus que tes parents réunis. Ton oncle te traite de « bourgeois{|e} ».', [
    c('En rire', { charisme: 3, rel: { lien: 'parents', d: 4 } }, 'Tu payes le dessert. Il en reprend deux fois.'),
    c('Te justifier', { bonheur: -4 }, 'Plus tu expliques, plus tu as l’air de t’excuser d’avoir réussi.'),
    c('Aider discrètement tes parents', { money: -5000, karma: 6, rel: { lien: 'parents', d: 12 } }, 'Le frigo est plein. Ta mère fait semblant de ne pas savoir d’où ça vient.'),
  ], { si: (s) => ['precaire', 'modeste'].includes(s.milieu) && !s.chezParents && s.money >= 60000, w: W }),
  E('mil_heritier', 'Famille', [22, 50], 'Ton père t’invite à déjeuner : il veut que tu reprennes « les affaires de la famille ». Tu as un autre projet.', [
    c('Dire oui', { money: 30000, bonheur: -6 }, 'Tu signes. Le bureau a vue sur la mer, et pas sur ta vie.'),
    c('Refuser et faire ta route', { bonheur: 6, rel: { lien: 'parents', d: -10 } }, 'Il ne te parle plus pendant six mois. Puis il vient voir ton travail, en cachette.'),
  ], { si: (s) => s.milieu === 'riche' && !s.chezParents, w: W }),
  E('mil_retour_quartier', 'Quartier', [28, 70], 'Tu repasses dans le quartier où tu as grandi. L’épicerie a fermé, le terrain de foot est toujours là.', [
    c('Faire un match avec les petits', { forme: 3, bonheur: 6, karma: 3 }, 'Un gamin te met un petit pont. Tu reconnais le geste : c’était le tien.'),
    c('Financer de nouveaux buts', { money: -3000, karma: 8, reputation: 4 }, 'Une plaque à ton nom. Les petits l’ont déjà taguée.'),
    c('Repartir vite', { bonheur: -2 }, 'Trop de souvenirs, d’un coup.'),
  ], { si: (s) => ['precaire', 'modeste'].includes(s.milieu) && !s.chezParents && s.logement !== 'hlm', w: W }),
  E('mil_moy_pavillon', 'Famille', [30, 60], 'Tes parents vendent la maison de ton enfance. Ils te demandent de vider ta chambre.', [
    c('Tout garder', { bonheur: 3 }, 'Douze cartons dans ta cave. Ton premier dessin, ton bulletin de CM2, un ticket de cinéma.'),
    c('Tout jeter', { bonheur: -3 }, 'Ça va plus vite que prévu. Trop vite.'),
  ], { si: (s) => ['moyenne', 'aisee'].includes(s.milieu) && !s.chezParents && s.relations.some((r) => r.vivant && ['mere', 'pere'].includes(r.lien)), w: W }),
  E('ori_mariage_pays', 'Famille', [22, 40], 'Ta famille te présente « quelqu’un de bien, du pays ». Tout le monde a déjà prévu la date.', [
    c('Accepter de le rencontrer', { rel: { lien: 'parents', d: 6 } }, 'Un café poli. Vous êtes d’accord sur une chose : vous ne vous plaisez pas.'),
    c('Refuser fermement', { bonheur: 3, rel: { lien: 'parents', d: -10 } }, 'Ta mère ne te parle plus pendant un mois. Ta sœur te remercie en secret.'),
  ], { si: (s) => issu('maghreb', 'afrique_ouest', 'afrique_centrale', 'turquie', 'asie')(s) && !s.chezParents && !s.relations.some((r) => r.vivant && ['partenaire', 'conjoint'].includes(r.lien)), w: W }),
  E('ori_mandat', 'Famille', [22, 70], 'Un cousin au pays a besoin d’argent pour une opération. Toute la famille compte sur toi, « toi qui as réussi en France ».', [
    c('Envoyer 1 500 €', { money: -1500, karma: 6, bonheur: 2 }, 'Il t’envoie une photo à la sortie de l’hôpital. Tu l’imprimes.'),
    c('Envoyer ce que tu peux', { money: -300, karma: 3 }, 'D’autres cousins complètent. Tu te sens à ta place, dans la chaîne.'),
    c('Dire que tu n’as rien', { karma: -3, bonheur: -3 }, 'Ce n’est pas tout à fait faux. Ça ne soulage personne.'),
  ], { si: (s) => !issu('france')(s) && !s.chezParents && s.money >= 1500, w: W }),
];
