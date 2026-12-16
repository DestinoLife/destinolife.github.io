// Événements propres à un métier : tirés par metierTick (src/engine/metiers.js), jamais par le hasard de l'année (w: 0).
import { METIERS } from './metiers.js';

const J = (...ids) => (s) => ids.includes(s.carriere?.id);
const SANTE = J('medecin', 'infirmier', 'aide_soignant'), BUREAU = J('commercial', 'comptable', 'developpeur', 'avocat'), SPORT = J('foot', 'basket', 'boxe'), SCENE = J('rappeur', 'acteur', 'artiste', 'influenceur');

// Crime et justice · étape 6 : une scène qui revient change de texte à chaque passage
const variante = (s, id, L) => L[((s.nbSeen?.[id] || 1) - 1) % L.length];
export const EVENTS_METIER = [
  { id: 'mt_livreur_colis', cond: J('livreur'), txt: 'Le colis fait du bruit. Un miaulement, très faible, sous le ruban adhésif.', ch: [
    { t: 'Ouvrir', fx: { karma: 6, bonheur: 5, perf: -4 }, r: 'Trois chatons. L’un dort maintenant dans ton sac de livraison.' },
    { t: 'Livrer et prévenir la police', fx: { karma: 3, renom: 4 }, r: 'Un élevage clandestin est démantelé. Tu es cité{e} dans le journal.' },
    { t: 'Livrer sans rien dire', fx: { karma: -6 }, r: 'Le client ouvre vite, sans te regarder.' }] },
  { id: 'mt_livreur_vieille', cond: J('livreur'), txt: 'Mme Ferrand commande une soupe chaque soir. Ce soir, elle n’ouvre pas.', ch: [
    { t: 'Appeler les pompiers', fx: { karma: 10, renom: 7 }, r: 'Tombée dans la salle de bains. Une heure de plus et c’était trop tard.' },
    { t: 'Laisser la soupe devant la porte', fx: { karma: -5, bonheur: -6 }, r: 'Le lendemain, la soupe est toujours là.' }] },
  { id: 'mt_cuisine_etoile', cond: J('plonge'), lieu: 'restaurant', txt: 'Un homme seul, table 7. Il note quelque chose à chaque plat. En cuisine, plus personne ne parle.', ch: [
    { t: 'Ne rien changer', out: [{ p: 0.55, fx: { renom: 12, perf: 8 }, r: 'Trois mois plus tard, la lettre arrive. Toute la cuisine crie.' }, { p: 1, fx: { perf: -3 }, r: 'C’était un comptable très méthodique.' }] },
    { t: 'Lui envoyer ton plat à toi', out: [{ p: 0.4, fx: { renom: 16, notoriete: 4 }, r: 'Il demande qui l’a fait. On te pousse en salle.' }, { p: 1, fx: { perf: -10 }, r: 'Il repousse l’assiette. Le silence, au passe, est terrible.' }] }] },
  { id: 'mt_cuisine_allergie', cond: J('plonge'), lieu: 'restaurant', txt: 'Une cliente gonfle à vue d’œil. Arachides. Quelqu’un a oublié de prévenir la salle, et c’est {ami}.', ch: [
    { t: 'Dire la vérité', fx: { karma: 6, rel: { lien: 'ami', d: -8 } }, r: 'La cliente s’en sort. {ami} t’en veut un mois, puis te remercie.' },
    { t: 'Prendre la faute', fx: { karma: 3, perf: -14, rel: { lien: 'ami', d: 14 } }, r: 'La cliente s’en sort. {ami} ne l’oubliera jamais.' },
    { t: 'Accuser le fournisseur', fx: { karma: -7 }, r: 'Ça marche. C’est presque le pire.' }] },
  { id: 'mt_btp_tresor', cond: J('chantier'), once: 1, txt: 'Le godet heurte un pot en terre. Des pièces d’or, une centaine, avec le profil d’un empereur.', ch: [
    { t: 'Appeler les archéologues', fx: { karma: 8, money: 4000, renom: 6 }, r: 'Chantier arrêté trois mois, ton nom au musée, et une prime de l’État.' },
    { t: 'En glisser dix dans ta poche', fx: { karma: -8, money: 9000 }, out: [{ p: 0.6, r: 'Vendues à un collectionneur qui ne pose pas de questions.' }, { p: 1, fx: { arrest: { motif: 'Vol de biens archéologiques', peine: [0, 2] } }, r: 'Le collectionneur était gendarme.' }] }] },
  { id: 'mt_btp_beton', cond: J('chantier'), txt: 'Le béton livré est mauvais. Le patron le sait. Au-dessus, il y aura une crèche.', ch: [
    { t: 'Tout refuser', fx: { karma: 12, perf: -8, renom: 8 }, r: 'Dispute devant tout le monde. La crèche tient debout aujourd’hui.' },
    { t: 'Alerter l’inspection anonymement', fx: { karma: 7 }, r: 'Contrôle surprise le jeudi. Personne ne saura.' },
    { t: 'Couler', fx: { karma: -16, bonheur: -8 }, r: 'Tu fais un détour pour ne plus passer devant.' }] },
  { id: 'mt_magasin_vol', cond: J('caissier', 'securite'), lieu: 'magasin', txt: 'Une femme glisse du lait en poudre sous son manteau. Elle t’a vu{e}. Elle tremble.', ch: [
    { t: 'Payer à sa place', c: (s) => s.money >= 22, fx: { money: -22, karma: 8 }, r: 'Elle revient six mois plus tard, rembourse, et te présente son fils.' },
    { t: 'Regarder ailleurs', fx: { karma: 3 }, r: 'Tu passes un très long moment à ranger les piles.' },
    { t: 'Appliquer la règle', fx: { karma: -6, perf: 6 }, r: 'La police vient. Le lait retourne en rayon.' }] },
  { id: 'mt_magasin_caisses', cond: J('caissier'), lieu: 'magasin', txt: 'Huit caisses automatiques arrivent. La direction cherche « des volontaires au départ ».', ch: [
    { t: 'Négocier pour toute l’équipe', out: [{ p: (s) => 0.3 + s.stats.charisme / 180, fx: { karma: 8, renom: 10 }, r: 'Zéro licenciement, des formations payées. On te soulève dans la réserve.' }, { p: 1, fx: { perf: -10 }, r: 'Quatre départs quand même. Tu tiens la porte à chacun.' }] },
    { t: 'Devenir responsable des machines', fx: { perf: 12, intel: 2 }, r: 'Elles tombent en panne tout le temps. On ne peut plus se passer de toi.' },
    { t: 'Prendre le chèque', fx: { job: null, money: 9000 }, r: 'Des années de « bonjour » dans une enveloppe.' }] },
  { id: 'mt_sante_nuit', cond: SANTE, major: 1, txt: 'Deux urgences arrivent ensemble : un motard de vingt ans et une dame de quatre-vingts. Un seul bloc libre.', ch: [
    { t: 'Le motard', fx: { renom: 5, bonheur: -4 }, out: [{ p: 0.7, r: 'Il remarchera. La dame a eu la chambre voisine, et la main de sa fille.' }, { p: 1, fx: { bonheur: -8 }, r: 'Vous les perdez tous les deux avant l’aube.' }] },
    { t: 'La dame, arrivée la première', fx: { renom: 4, karma: 2 }, r: 'Elle s’en sort. Le motard tient jusqu’à l’hôpital suivant.' },
    { t: 'Ouvrir une salle fermée et appeler tout le monde', out: [{ p: 0.5, fx: { renom: 14, karma: 8 }, r: 'Neuf collègues reviennent en pyjama. Les deux survivent.' }, { p: 1, fx: { perf: -8, bonheur: -5 }, r: 'La direction parlera de « prise de risque ».' }] }] },
  { id: 'mt_sante_erreur', cond: SANTE, txt: 'Tu viens de comprendre : tu as donné la mauvaise dose. Le patient va bien. Personne n’a rien vu.', ch: [
    { t: 'Le signaler tout de suite', fx: { karma: 10, perf: -4, renom: 5 }, r: 'L’étiquette est changée dans tout l’hôpital. Ça n’arrivera plus à personne.' },
    { t: 'Surveiller en silence', fx: { bonheur: -8, karma: -4 }, r: 'Tu passes la nuit à côté de son lit, sans dire pourquoi.' }] },
  { id: 'mt_bureau_logiciel', cond: (s) => BUREAU(s) && new Date(s.t).getUTCFullYear() >= 1990, txt: 'Un nouveau logiciel fait en une minute ce qui te prenait deux jours. Ton chef ne le sait pas encore.', ch: [
    { t: 'Le lui montrer', fx: { perf: 14, renom: 6 }, r: 'C’est toi qui formes les autres, maintenant.' },
    { t: 'Profiter du temps gagné', fx: { bonheur: 10, perf: -3 }, r: 'Meilleur trimestre de ta vie. Surtout l’après-midi.' },
    { t: 'Vendre la méthode aux concurrents', fx: { money: 12000, karma: -5 }, out: [{ p: 0.6, r: 'Virement reçu, conscience en sourdine.' }, { p: 1, fx: { job: null }, r: 'Le concurrent joue au golf avec ton patron.' }] }] },
  { id: 'mt_bureau_merite', cond: BUREAU, txt: 'En réunion, ton collègue présente ton travail. Mot pour mot. On l’applaudit.', ch: [
    { t: 'Poser une question que seul l’auteur saurait', out: [{ p: (s) => 0.4 + s.stats.intel / 200, fx: { renom: 10, perf: 8 }, r: 'Il bafouille. Tous les regards tournent lentement vers toi.' }, { p: 1, fx: { perf: -4 }, r: 'Il avait aussi appris l’annexe.' }] },
    { t: 'Lui parler après', fx: { karma: 4 }, r: 'Ses objectifs le terrorisaient. Il corrige le tir par écrit, à tout le monde.' },
    { t: 'Ne rien dire', fx: { bonheur: -8 }, r: 'Tu relis le compte rendu. Ton nom n’y est pas.' }] },
  { id: 'mt_prof_dessin', cond: J('professeur'), lieu: 'classe', txt: 'Dans la copie d’une élève, un dessin : une maison, une main énorme, un enfant sous la table.', ch: [
    { t: 'Faire un signalement', fx: { karma: 14, renom: 6 }, r: 'On la met à l’abri trois jours après. À Noël, elle t’envoie un dessin avec une fenêtre ouverte.' },
    { t: 'Lui parler doucement d’abord', fx: { karma: 7 }, r: 'Elle dit que tout va bien, trop vite. Tu signales le soir même.' },
    { t: 'Ne pas t’en mêler', fx: { karma: -14, bonheur: -8 }, r: 'Le dessin reste dans ton cartable. Tu n’arrives pas à le jeter.' }] },
  { id: 'mt_prof_retour', cond: (s) => J('professeur')(s) && s.carriere.annees >= 6, lieu: 'ecole', txt: 'Un homme en costume t’attend à la sortie. « Vous m’aviez dit que j’irais loin. Je voulais juste vous montrer. »', ch: [
    { t: 'L’inviter à parler à ta classe', fx: { karma: 6, bonheur: 14, renom: 8 }, r: 'Il raconte le fond de la classe. Le fond de la classe écoute.' },
    { t: 'Prendre un café', fx: { bonheur: 12 }, r: 'Il paie. « C’est enfin mon tour. »' }] },
  { id: 'mt_avocat_coupable', cond: J('avocat'), lieu: 'tribunal', txt: 'Ton client t’avoue tout, à voix basse. Il est coupable. Demain, tu plaides l’innocence.', ch: [
    { t: 'Plaider quand même', fx: { karma: -6, renom: 9 }, out: [{ p: 0.5, fx: { money: 14000 }, r: 'Acquitté. Il te fait un clin d’œil. Tu dors mal.' }, { p: 1, r: 'Condamné. Pour une fois, perdre te soulage.' }] },
    { t: 'Te retirer du dossier', fx: { karma: 8, perf: -6 }, r: 'Sans dire pourquoi. Les juges comprennent souvent.' },
    { t: 'Le convaincre d’avouer', out: [{ p: (s) => s.stats.charisme / 130, fx: { karma: 14, renom: 10 }, r: 'Il se lève et parle à la famille. Personne ne respire.' }, { p: 1, fx: { perf: -8 }, r: 'Il change d’avocat dans la nuit.' }] }] },
  { id: 'mt_police_rapport', cond: J('police'), txt: 'Ton coéquipier a frappé un homme menotté. Il te tend un rapport déjà rempli. « Tu signes ? »', ch: [
    { t: 'Refuser et témoigner', fx: { karma: 16, perf: -8, renom: 6 }, r: 'Le silence des vestiaires dure un an. L’homme, lui, t’a écrit.' },
    { t: 'Signer', fx: { karma: -14 }, out: [{ p: 0.6, r: 'Affaire classée. Il t’offre un verre. Tu ne le finis pas.' }, { p: 1, fx: { job: null }, r: 'Une caméra de bus avait tout filmé. Révoqué{e}.' }] }] },
  { id: 'mt_police_pont', cond: J('police'), lieu: 'rue', major: 1, txt: 'Un adolescent sur le rebord d’un pont. Les secours sont à vingt minutes. Toi, à trois mètres.', ch: [
    { t: 'Lui parler de toi', out: [{ p: (s) => 0.55 + s.stats.charisme / 260, fx: { karma: 15, bonheur: 8, renom: 12 }, r: 'Quarante minutes. Il attrape ta main. Vous pleurez tous les deux.' }, { p: 1, fx: { bonheur: -25 }, r: 'Tu reverras toujours la seconde d’avant.' }] },
    { t: 'L’attraper d’un coup', out: [{ p: (s) => 0.35 + s.stats.forme / 200, fx: { karma: 10, renom: 9 }, r: 'Tu tiens sa capuche, puis son bras, puis tout.' }, { p: 1, fx: { bonheur: -25, sante: -10 }, r: 'Trop loin d’une main.' }] }] },
  { id: 'mt_legion_ordre', cond: J('legion'), lieu: 'front', major: 1, txt: 'L’ordre est clair : avancer par le village. À la jumelle, tu vois du linge aux fenêtres.', ch: [
    { t: 'Désobéir et contourner', fx: { karma: 14, perf: -6 }, out: [{ p: 0.7, fx: { renom: 10 }, r: 'Deux heures de plus, zéro mort. Le colonel déchire ton rapport disciplinaire.' }, { p: 1, fx: { jobLvl: -1 }, r: 'Rétrogradé{e}. Le linge, lui, sèche toujours.' }] },
    { t: 'Obéir', fx: { karma: -14, perf: 8, bonheur: -12 }, r: 'Mission accomplie, dit la radio.' }] },
  { id: 'mt_patron_greve', cond: J('entrepreneur'), lieu: 'manif', txt: 'Toute ton équipe est dehors avec des pancartes. La plus belle dit : « On préférait le garage. »', ch: [
    { t: 'Sortir t’asseoir avec eux', fx: { karma: 6, renom: 8 }, r: 'Quatre heures sur le trottoir. Vous réécrivez tout sur un carton de pizza.' },
    { t: 'Céder sur les salaires', fx: { money: -8000, bonheur: 4 }, r: 'La semaine suivante, la production bat un record.' },
    { t: 'Attendre qu’ils rentrent', fx: { perf: -12, karma: -5 }, r: 'Ils rentrent. Les trois meilleurs, chez ton concurrent.' }] },
  { id: 'mt_patron_rachat', cond: (s) => J('entrepreneur')(s) && s.carriere.niveau >= 1, once: 1, txt: 'Un géant veut ton entreprise. Le chiffre est écrit sur une serviette. Il faut la retourner pour lire la fin.', ch: [
    { t: 'Vendre', fx: { money: 350000, job: null, bonheur: 5 }, r: 'Le lundi matin, tu te lèves pour aller nulle part.' },
    { t: 'Refuser', fx: { renom: 14, karma: 2 }, out: [{ p: 0.4, fx: { jobLvl: 1 }, r: 'Deux ans plus tard, c’est toi qui les rachètes.' }, { p: 1, fx: { perf: -12 }, r: 'Ils copient ton produit, en mieux, en six mois.' }] },
    { t: 'Vendre la moitié, garder les commandes', fx: { money: 120000, renom: 6 }, r: 'L’argent d’un géant, les clés dans ta poche.' }] },
  { id: 'mt_reseau_petit', cond: J('reseau'), lieu: 'cite', txt: (s) => variante(s, 'mt_reseau_petit', ['Le nouveau guetteur a douze ans. Il dit seize. Il a son cartable.', 'Un petit du bâtiment B veut « bosser ». Sa mère fait des ménages la nuit ; il dit qu’il veut l’aider.', 'Le petit que tu avais laissé faire revient avec un œil au beurre noir. Un plus jeune attend derrière lui.']), ch: [
    { t: 'Le ramener à l’école par l’oreille', fx: { karma: 12, reputation: -2 }, r: 'Il te déteste. À dix-huit ans, il t’enverra une photo de son bac.' },
    { t: 'Le laisser', fx: { karma: -14, perf: 5 }, r: 'Il apprend vite. Trop.' }] },
  { id: 'mt_reseau_taupe', cond: J('reseau'), lieu: 'cite', txt: (s) => variante(s, 'mt_reseau_taupe', ['Quelqu’un parle à la police. Tous les indices désignent {ami}.', 'Une descente a raté de justesse. Quelqu’un a encore parlé, et les regards se tournent vers {ami}.', 'Le téléphone de {ami} a sonné trois fois pendant la réunion. Numéro masqué. Dans le réseau, on chuchote.']), ch: [
    { t: 'L’aider à disparaître', fx: { karma: 8, recherche: 1 }, r: 'Un billet de train, une étreinte. Pas un mot de plus.' },
    { t: 'Vérifier encore', out: [{ p: 0.6, fx: { renom: 8 }, r: 'Fausse piste. Le bavard, c’était le comptable.' }, { p: 1, fx: { recherche: 2 }, r: 'C’était bien {ami}. Et ça lui a laissé le temps de finir.' }] },
    { t: 'Donner son nom aux autres', fx: { karma: -25, bonheur: -15, rel: { lien: 'ami', d: -60 } }, r: 'Tu ne poses aucune question. C’est ta réponse.' }] },
  { id: 'mt_escroc_mamie', cond: J('escroc'), txt: (s) => variante(s, 'mt_escroc_mamie', ['Au bout du fil, la victime te prend pour un membre de sa famille. Elle est si contente que tu appelles.', 'Un vieil homme te lit son numéro de carte, chiffre par chiffre, en s’excusant d’être si lent.', 'La victime d’hier rappelle. Elle veut juste savoir si « son petit-fils » est bien rentré.']), ch: [
    { t: 'Raccrocher doucement et tout arrêter', fx: { karma: 10, perf: -6 }, r: 'Le lendemain, tu rappelles. Juste pour parler.' },
    { t: 'Aller au bout', fx: { karma: -18, money: 6000, sale: 6000 }, r: (s) => (variante(s, 'mt_escroc_mamie', [0, 1, 0]) ? 'Il te remercie de ta patience.' : 'Elle te dit de bien te couvrir.') }] },
  { id: 'mt_scene_copie', cond: SCENE, txt: 'Une star mondiale sort une œuvre. C’est la tienne. Au millimètre près.', ch: [
    { t: 'L’attaquer en justice', c: (s) => s.money >= 5000, fx: { money: -5000 }, out: [{ p: 0.45, fx: { money: 90000, notoriete: 10, renom: 10 }, r: 'Accord à l’amiable, et ton nom au générique.' }, { p: 1, fx: { bonheur: -8 }, r: 'Quatre ans de procédure, onze avocats en face.' }] },
    { t: 'En rire en public', fx: { notoriete: 7, renom: 8 }, r: '« Merci d’avoir repris mon brouillon. » La phrase fait le tour du monde.' },
    { t: 'Proposer une collaboration', out: [{ p: (s) => s.stats.charisme / 200, fx: { notoriete: 14, renom: 14 }, r: 'Réponse à trois heures du matin : « Demain ? »' }, { p: 1, r: 'Message lu. Jamais de réponse.' }] }] },
  { id: 'mt_scene_fan', cond: (s) => SCENE(s) && s.stats.notoriete >= 25, txt: 'Une fan t’écrit chaque jour depuis deux ans. Aujourd’hui la lettre dit seulement : « Merci, au revoir. »', ch: [
    { t: 'La retrouver', fx: { karma: 14, bonheur: 4 }, r: 'Les secours arrivent à temps. Elle croit rêver en te voyant dans le couloir.' },
    { t: 'Transmettre à la police', fx: { karma: 8 }, r: 'Retrouvée saine et sauve. Elle écrit encore, des lettres moins tristes.' },
    { t: 'Ranger la lettre', fx: { bonheur: -12, karma: -5 }, r: 'Tu apprends la suite par les journaux.' }] },
  { id: 'mt_sport_dopage', cond: SPORT, txt: 'Le préparateur pose une petite fiole sur la table. « Tout le monde en prend. »', ch: [
    { t: 'La vider au lavabo', fx: { karma: 8, renom: 5 }, r: 'Deuxième, derrière un tricheur. Il sera déclassé l’an prochain.' },
    { t: 'La prendre', fx: { forme: 12, karma: -12, recrue: 'preparateur' }, out: [{ p: 0.6, fx: { perf: 14 }, r: 'La meilleure saison de ta vie. Elle ne t’appartient pas tout à fait.' }, { p: 1, fx: { job: null, notoriete: -15, bonheur: -15 }, next: 'dopage_aveu', r: 'Contrôle positif. Les sponsors partent avant midi.' }] },
    { t: 'Tout raconter à la presse', fx: { karma: 12, notoriete: 6, perf: -8 }, r: 'On parle de trahison, puis de courage. Dans cet ordre.' }] },
  { id: 'mt_sport_genou', cond: SPORT, txt: 'Le genou a craqué. Le médecin dit huit mois. Le club dit trois. La finale est dans deux.', ch: [
    { t: 'Écouter le médecin', fx: { bonheur: -5, sante: 6 }, r: 'Tu regardes la finale sur des béquilles. Tu joueras encore longtemps.' },
    { t: 'Jouer sous infiltration', fx: { sante: -18 }, out: [{ p: 0.4, fx: { renom: 18, notoriete: 10 }, r: 'Sur une jambe, tu fais la différence. Ça s’appelle une légende.' }, { p: 1, fx: { forme: -20 }, r: 'Ça lâche à la sixième minute.' }] }] },
  { id: 'mt_elu_rumeur', cond: (s) => J('politique')(s) && new Date(s.t).getUTCFullYear() >= 2019, txt: 'Une fausse vidéo de toi circule, très bien faite. Tu n’as jamais dit ça, et pourtant on t’y voit.', ch: [
    { t: 'En faire une encore plus absurde', fx: { notoriete: 6, gouv: { pop: 5 } }, r: 'Toi, à dos de dauphin, promettant le fromage gratuit. Tout le monde comprend.' },
    { t: 'Porter plainte', fx: { gouv: { pop: 1 } }, r: 'Retirée au bout de neuf jours. Deux millions de vues trop tard.' },
    { t: 'En lancer une contre ton rival', fx: { karma: -10 }, out: [{ p: 0.5, fx: { gouv: { pop: 6 } }, r: 'Il passe sa semaine à se justifier.' }, { p: 1, fx: { notoriete: -8, gouv: { pop: -12 } }, r: 'Un stagiaire de ton équipe avoue tout.' }] }] },
  // ----- Sommet d'un métier : renom à 100 -----
  { id: 'mt_legende', forced: 1, cat: 'Légende', major: 1, txt: (s) => `Grande salle, lumières basses. Sur l’écran, un titre : « ${METIERS[s.carriere?.id]?.but || 'Une vie de travail'} ». Dessous, ton nom.`, ch: [
    { t: 'Remercier ceux qui t’ont tout appris', fx: { karma: 10, bonheur: 18, notoriete: 6, legende: 1 }, r: 'Tu cites des prénoms. Au fond de la salle, quelqu’un se lève et applaudit tout seul, puis tout le monde.' },
    { t: 'Annoncer que tu vas transmettre', fx: { karma: 16, bonheur: 14, legende: 1 }, r: 'Une bourse porte ton nom. Chaque année, quelqu’un démarre grâce à toi.' },
    { t: 'Savourer', fx: { bonheur: 22, charisme: 4, legende: 1 }, r: 'Une nuit parfaite. Tu rentres à pied, le trophée dans un sac en plastique.' }] },
  { id: 'mt_legende_rue', forced: 1, cat: 'Légende', major: 1, txt: 'On raconte ton histoire dans les halls, avec des détails faux. Les petits jouent à être toi. Aucun ne joue la fin.', ch: [
    { t: 'Leur raconter la vraie version', fx: { karma: 18, bonheur: 6, reputation: -4, legende: 1 }, r: 'Les nuits sans dormir, les amis enterrés. Personne ne rit. Deux d’entre eux retournent en cours.' },
    { t: 'Laisser la légende grandir', fx: { reputation: 12, karma: -8, recherche: 1, legende: 1 }, r: 'La police aussi écoute les histoires.' },
    { t: 'Tout arrêter ce soir', fx: { karma: 14, bonheur: 10, legende: 1, job: null }, r: 'Tu jettes trois téléphones dans le fleuve. Le silence est immense.' }] },
];
for (const e of EVENTS_METIER) { e.cat ??= 'Carrière'; e.w = 0; }
