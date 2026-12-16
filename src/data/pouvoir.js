// Exercer le pouvoir : mairie, présidence, régime autoritaire. Règles dans src/engine/pouvoir.js.
// Montants : en millions d'euros pour une ville, en milliards pour un pays. Tous les pays rivaux sont fictifs.

// poids : part des recettes à taux normal. gene : impopularité quand le taux monte. chasse : effet sur l'attractivité.
export const TAXES = {
  ville: [
    { id: 'fonciere', nom: 'Taxe foncière', unite: '%', min: 0, max: 60, def: 35, poids: 0.5, gene: 1, chasse: 0.5, desc: 'Payée par les propriétaires. Elle s’applique aussi à ton logement.' },
    { id: 'entreprises', nom: 'Taxe sur les entreprises', unite: '%', min: 0, max: 40, def: 25, poids: 0.3, gene: 0.3, chasse: 1, desc: 'Basse, elle attire commerces et bureaux.' },
    { id: 'stationnement', nom: 'Stationnement', unite: '€/h', min: 0, max: 8, def: 2, poids: 0.2, gene: 0.8, chasse: 0.2, desc: 'Rapporte vite, énerve vite.' },
  ],
  pays: [
    { id: 'revenu', nom: 'Impôt sur le revenu', unite: '%', min: 0, max: 75, def: 45, poids: 0.34, gene: 1, chasse: 0.8, desc: 'Taux de la tranche la plus haute. Ton propre impôt suit ce taux.' },
    { id: 'tva', nom: 'TVA', unite: '%', min: 0, max: 30, def: 20, poids: 0.36, gene: 1.1, chasse: 0.3, desc: 'Payée par tout le monde, à chaque achat.' },
    { id: 'societes', nom: 'Impôt sur les sociétés', unite: '%', min: 0, max: 50, def: 25, poids: 0.2, gene: 0.2, chasse: 1.2, desc: 'À zéro, les sièges sociaux accourent.' },
    { id: 'fortune', nom: 'Impôt sur la fortune', unite: '%', min: 0, max: 5, def: 1.5, pas: 0.5, poids: 0.1, gene: -0.2, chasse: 0.7, desc: 'Populaire, mais les grandes fortunes déménagent.' },
  ],
};
export const BUDGETS = {
  ville: [
    { id: 'ecoles', nom: 'Écoles et crèches', poids: 0.28, pop: 1, eco: 0.2 },
    { id: 'proprete', nom: 'Propreté et voirie', poids: 0.24, pop: 0.8, attrait: 0.8 },
    { id: 'securite', nom: 'Police municipale', poids: 0.2, secu: 1.4, pop: 0.3 },
    { id: 'culture', nom: 'Culture et sport', poids: 0.14, pop: 0.6, attrait: 0.7 },
    { id: 'social', nom: 'Aide sociale', poids: 0.14, pop: 0.7, secu: 0.3 },
  ],
  pays: [
    { id: 'sante', nom: 'Hôpitaux', poids: 0.24, pop: 1.1 },
    { id: 'education', nom: 'Éducation', poids: 0.2, pop: 0.6, eco: 0.8 },
    { id: 'social', nom: 'Retraites et aides', poids: 0.26, pop: 1.2, eco: -0.2 },
    { id: 'securite', nom: 'Police et justice', poids: 0.1, secu: 1.5, pop: 0.2 },
    { id: 'armee', nom: 'Armée', poids: 0.1, armee: 1.6 },
    { id: 'infra', nom: 'Transports et énergie', poids: 0.1, eco: 0.8, attrait: 0.8 },
  ],
};

// Grands projets. gain : part de recettes en plus chaque année une fois livré. dubai : compte pour la « cité du futur ».
export const PROJETS = {
  ville: [
    { id: 'parc', nom: 'Grand parc public', cout: 18, ans: 1, pop: 7, attrait: 3, desc: 'Douze hectares d’arbres à la place d’un parking.' },
    { id: 'tramway', nom: 'Ligne de tramway', cout: 90, ans: 3, pop: 8, attrait: 8, eco: 5, gain: 0.02, desc: 'Trois ans de travaux, puis plus personne n’imagine la ville sans.' },
    { id: 'logements', nom: '800 logements abordables', cout: 60, ans: 2, pop: 9, secu: 3, desc: 'Pour que les jeunes puissent rester.' },
    { id: 'pepiniere', nom: 'Pépinière de start-up', cout: 25, ans: 1, eco: 7, attrait: 5, gain: 0.03, desc: 'Une ancienne usine, 60 jeunes entreprises.' },
    { id: 'cameras', nom: 'Centre de vidéosurveillance', cout: 14, ans: 1, secu: 10, pop: -2, desc: 'Moins de vols, plus de débats.' },
    { id: 'stade', nom: 'Nouveau stade', cout: 120, ans: 3, pop: 6, attrait: 9, gain: 0.03, desc: '35 000 places et des concerts l’été.' },
    { id: 'zone_franche', nom: 'Zone franche urbaine', cout: 20, ans: 1, eco: 8, attrait: 10, gain: 0.03, dubai: 1, desc: 'Zéro taxe locale pour les entreprises qui s’installent.' },
    { id: 'affaires', nom: 'Quartier d’affaires', cout: 110, ans: 3, eco: 10, attrait: 12, gain: 0.1, pop: -2, dubai: 1, apres: 'zone_franche', desc: 'Des tours de verre et 9 000 emplois.' },
    { id: 'front_eau', nom: 'Front de mer de luxe', cout: 95, ans: 2, attrait: 14, gain: 0.1, pop: -3, dubai: 1, apres: 'zone_franche', desc: 'Hôtels, marina, promenade. Les loyers s’envolent.' },
    { id: 'tour', nom: 'La tour la plus haute d’Europe', cout: 180, ans: 4, attrait: 20, gain: 0.16, dubai: 1, apres: 'affaires', desc: 'On la voit à quarante kilomètres. Elle porte ton nom.' },
  ],
  pays: [
    { id: 'hopitaux', nom: 'Plan grands hôpitaux', cout: 30, ans: 2, pop: 9, desc: 'Quarante hôpitaux rénovés.' },
    { id: 'nucleaire', nom: 'Centrales nouvelle génération', cout: 55, ans: 5, eco: 9, gain: 0.03, pop: -2, desc: 'L’électricité la moins chère du continent.' },
    { id: 'tgv', nom: 'Réseau à très grande vitesse', cout: 45, ans: 4, eco: 6, pop: 6, attrait: 5, gain: 0.01, desc: 'Plus aucune grande ville à plus de deux heures.' },
    { id: 'expo', nom: 'Exposition universelle', cout: 28, ans: 3, attrait: 12, pop: 5, eco: 3, desc: 'Le monde entier regarde pendant six mois.' },
    { id: 'zone_franche', nom: 'Zones franches sans impôt', cout: 12, ans: 1, eco: 7, attrait: 12, gain: 0.05, pop: -3, dubai: 1, desc: 'Zéro taxe, guichet unique, entreprise créée en une heure.' },
    { id: 'visas', nom: 'Visas dorés', cout: 4, ans: 1, attrait: 8, gain: 0.04, pop: -4, dubai: 1, desc: 'Un million investi, un passeport. Les fortunes arrivent.' },
    { id: 'hub', nom: 'Premier aéroport du monde', cout: 42, ans: 3, eco: 8, attrait: 13, gain: 0.08, dubai: 1, apres: 'zone_franche', desc: 'Six pistes. Tout le monde fait escale chez toi.' },
    { id: 'tours', nom: 'Forêt de gratte-ciel', cout: 50, ans: 3, eco: 6, attrait: 14, gain: 0.08, dubai: 1, apres: 'zone_franche', desc: 'Deux cents tours en plein désert de friches industrielles.' },
    { id: 'fonds', nom: 'Fonds souverain', cout: 70, ans: 2, eco: 6, attrait: 6, gain: 0.12, dubai: 1, apres: 'visas', desc: 'L’État investit partout et vit de ses rentes.' },
    { id: 'ile', nom: 'Archipel artificiel', cout: 85, ans: 4, attrait: 20, gain: 0.12, pop: 3, dubai: 1, apres: 'tours', desc: 'Des îles en forme de constellation, vendues sur plan en une nuit.' },
  ],
};

// Décisions (3 par an, 1 par action). aut : pente autoritaire, de 0 à 100.
export const DECISIONS = {
  ville: [
    { id: 'marche', nom: 'Faire le marché du dimanche', desc: 'Serrer des mains, écouter les plaintes.', pop: [3, 7], r: 'Trois heures, deux cents poignées de main et un fromage offert.' },
    { id: 'police', nom: 'Patrouilles de nuit', desc: 'Sécurité en hausse.', secu: [6, 10], pop: [0, 3], cout: 4, r: 'Les rues sont plus calmes. Le syndicat, lui, réclame des primes.' },
    { id: 'salon', nom: 'Démarcher des entreprises', desc: 'Attractivité et emplois.', attrait: [3, 8], eco: [3, 6], cout: 3, r: 'Un groupe étranger signe pour 400 emplois.' },
    { id: 'festival', nom: 'Lancer un festival d’été', desc: 'La ville fait la une.', pop: [3, 7], attrait: [3, 6], cout: 6, r: 'Trente mille personnes sur les quais. Les commerçants t’embrassent.' },
    { id: 'referendum', nom: 'Référendum local', desc: 'Laisser les habitants trancher.', pop: [4, 8], r: 'Ils ont voté contre ton idée. Mais ils t’adorent de leur avoir demandé.' },
    { id: 'emprunt', nom: 'Emprunter', desc: 'De l’argent tout de suite, des intérêts ensuite.', tresor: 40, dette: 46, r: 'La banque signe. Les générations futures aussi, sans le savoir.' },
  ],
  pays: [
    { id: 'allocution', nom: 'Parler aux Français à 20 heures', desc: 'Popularité, selon ton charisme.', pop: [2, 8], r: 'Vingt-deux millions de téléspectateurs. Le ton était juste.' },
    { id: 'salaires', nom: 'Augmenter les bas salaires', desc: 'Populaire, coûteux pour les entreprises.', pop: [7, 12], eco: [-5, -2], cout: 8, r: 'Cent vingt euros de plus par mois pour trois millions de personnes.' },
    { id: 'retraites', nom: 'Réformer les retraites', desc: 'Les comptes respirent, la rue gronde.', pop: [-14, -8], eco: [4, 7], tresor: 18, r: 'Adopté. Deux mois de grèves, et des comptes enfin à l’équilibre.' },
    { id: 'tournee', nom: 'Tournée des investisseurs', desc: 'Attractivité en hausse.', attrait: [4, 9], eco: [1, 4], cout: 1, r: 'Cinq capitales en six jours. Onze milliards de promesses.' },
    { id: 'emprunt', nom: 'Emprunter sur les marchés', desc: '60 milliards, remboursés avec intérêts.', tresor: 60, dette: 64, r: 'Les marchés prêtent, avec un petit sourire.' },
    { id: 'recrutement', nom: 'Campagne de recrutement militaire', desc: 'Armée renforcée.', armee: [6, 11], cout: 5, r: 'Vingt mille engagés en trois mois.' },
    { id: 'medias', nom: 'Reprendre la main sur les médias', desc: 'Un fidèle à la tête de chaque chaîne.', aut: 14, pop: [-5, 1], soupcon: 0.2, r: 'Le journal de 20 heures te trouve soudain formidable.' },
    { id: 'urgence', nom: 'Prolonger l’état d’urgence', desc: 'Perquisitions et couvre-feu sans juge.', aut: 14, secu: [6, 10], pop: [-6, -1], min: 14, soupcon: 0.2, r: 'Provisoire, évidemment. Comme la dernière fois.' },
    { id: 'juges', nom: 'Remplacer les juges', desc: 'Une cour suprême à ta main.', aut: 16, pop: [-9, -4], min: 28, soupcon: 0.35, r: 'Neuf démissions en une matinée. Neuf amis nommés le soir.' },
    { id: 'police_pol', nom: 'Créer une police politique', desc: 'Les opposants se font discrets.', aut: 18, secu: [3, 6], pop: [-8, -3], min: 42, cout: 4, soupcon: 0.35, karma: -10, r: 'Elle n’existe pas officiellement. Tout le monde baisse la voix.' },
    { id: 'constitution', nom: 'Supprimer la limite des mandats', desc: 'Référendum. Ton pouvoir n’a plus de date de fin.', aut: 16, pop: [-8, 0], min: 55, soupcon: 0.4, une: 1, karma: -6, r: '99 % de oui. Certains bureaux ont compté plus de voix que d’habitants.' },
    { id: 'pleins_pouvoirs', nom: 'Prendre les pleins pouvoirs', desc: 'Dissoudre le Parlement. La République s’arrête ce soir.', min: 75, une: 1, suite: 'pouvoir_bascule', r: 'Tu signes le décret. Dehors, des blindés remontent l’avenue.' },
    { id: 'libertes', nom: 'Rendre des libertés', desc: 'Moins d’autorité, plus de confiance.', aut: -22, pop: [5, 10], min: 12, karma: 6, r: 'Les journaux titrent à nouveau ce qu’ils veulent. Même sur toi.' },
  ],
  regime: [
    { id: 'propagande', nom: 'Culte de la personnalité', desc: 'Ta statue sur chaque place.', pop: [4, 9], cout: 3, karma: -3, r: 'Vingt mètres de bronze. Les écoliers déposent des fleurs, sur ordre.' },
    { id: 'pain', nom: 'Subventionner le pain et l’essence', desc: 'Calmer la rue.', pop: [8, 13], cout: 10, r: 'Les files disparaissent. La colère aussi, pour l’instant.' },
    { id: 'purge', nom: 'Purger l’état-major', desc: 'Moins de risque de putsch, armée affaiblie.', loyaute: [14, 22], armee: [-9, -4], karma: -10, r: 'Quatre généraux « démissionnent » la même nuit.' },
    { id: 'primes', nom: 'Couvrir l’armée de primes', desc: 'Loyauté de l’armée en hausse.', loyaute: [9, 15], cout: 7, r: 'Villas, montres, médailles. Ils saluent plus bas.' },
    { id: 'arrestations', nom: 'Rafler l’opposition', desc: 'Le silence, par la peur.', secu: [6, 10], pop: [-9, -4], sanctions: 10, karma: -15, r: 'Trois cents arrestations avant l’aube. Les ambassades protestent.' },
    { id: 'recrutement', nom: 'Service militaire obligatoire', desc: 'Armée nettement renforcée.', armee: [10, 16], pop: [-6, -2], cout: 4, r: 'Tous les jeunes de 18 ans reçoivent la même lettre.' },
    { id: 'coffres', nom: 'Se servir dans les caisses', desc: '5 millions en liquide pour toi.', cout: 2, pop: [-5, -2], sanctions: 4, vol: 5000000, karma: -14, r: 'La ligne budgétaire s’appelle « frais de représentation ».' },
    { id: 'tournee', nom: 'Vendre le pays aux investisseurs', desc: 'Stabilité garantie, questions interdites.', attrait: [5, 10], eco: [2, 5], cout: 1, r: 'Ils adorent : un seul interlocuteur, toi.' },
    { id: 'ouverture', nom: 'Desserrer l’étau', desc: 'Moins de sanctions, plus de popularité, plus de risques.', pop: [6, 11], sanctions: -18, loyaute: [-9, -4], karma: 10, r: 'Deux cents prisonniers libérés. L’état-major fait la tête.' },
    { id: 'elections', nom: 'Rendre le pouvoir au peuple', desc: 'De vraies élections. Tu peux tout perdre.', suite: 'pouvoir_transition', r: 'Tu annonces des élections libres. Personne n’y croit, au début.' },
  ],
};

// Pays rivaux, tous inventés
export const RIVAUX = [
  { id: 'selm', nom: 'l’archipel de Selm', court: 'Selm', force: 22, butin: 0.05, atout: 'Banques et ports', desc: 'Petites îles, gros coffres-forts.' },
  { id: 'sahrane', nom: 'le Sahrane', court: 'Sahrane', force: 34, butin: 0.11, atout: 'Pétrole', desc: 'Un désert posé sur un océan de pétrole.' },
  { id: 'zarkovie', nom: 'la Zarkovie', court: 'Zarkovie', force: 42, butin: 0.07, atout: 'Gaz et blé', desc: 'Des généraux nerveux et des hivers longs.' },
  { id: 'valmorie', nom: 'la Valmorie', court: 'Valmorie', force: 55, butin: 0.09, atout: 'Industrie', desc: 'Voisine riche, fière, bien armée.' },
  { id: 'kordavie', nom: 'la Kordavie', court: 'Kordavie', force: 66, butin: 0.1, atout: 'Métaux rares', desc: 'Montagnes imprenables, mines précieuses.' },
  { id: 'tarsk', nom: 'l’empire de Tarsk', court: 'Tarsk', force: 88, butin: 0.2, atout: 'Arme nucléaire', desc: 'Personne n’a gagné contre Tarsk. Personne.' },
];
export const STRATEGIES = [
  { id: 'offensive', nom: 'Grande offensive', desc: 'Gros gain ou grosses pertes.', av: [4, 22], risque: 0.36, recul: [8, 18], moral: [-9, -3], cout: 9 },
  { id: 'defense', nom: 'Tenir les lignes', desc: 'Peu de pertes, l’armée souffle.', av: [-3, 5], risque: 0, recul: [0, 0], moral: [3, 8], cout: 3 },
  { id: 'frappes', nom: 'Frappes aériennes', desc: 'Avance régulière, civils touchés.', av: [4, 13], risque: 0.14, recul: [2, 7], moral: [-3, 1], cout: 12, karma: -6, sanctions: 6 },
  { id: 'blocus', nom: 'Blocus et sabotage', desc: 'Lent mais sûr.', av: [2, 9], risque: 0.05, recul: [1, 4], moral: [-2, 2], cout: 5, sanctions: 2 },
  { id: 'negocier', nom: 'Proposer la paix', desc: 'Réussit mieux quand tu domines.', paix: 1, cout: 0 },
];

// ---------- Événements ----------
const V = (s) => s.pouvoir?.type === 'ville', N = (s) => s.pouvoir?.type === 'pays', R = (s) => s.pouvoir?.type === 'regime', E = (s) => N(s) || R(s);
const ouvert = (s) => s.pouvoir && !s.pouvoir.guerre;
const G = (o) => ({ gouv: o });
// V1.8 : quitter le palais n'est pas la fin : la vie d'après revient un ou deux ans plus tard (scenarios/carrieres.js)
const APRES = { id: 'apres_palais', min: 1, max: 2 };
const voix = (bonus = 0) => (s) => 0.5 + (s.pouvoir.pop - 47) / 55 + s.stats.charisme / 900 + bonus + (s.pouvoir.aut || 0) / 500 + ((s.rep?.public ?? 50) - 50) / 250; // V1.7 : ton image publique pèse dans l'urne

export const EVENTS_POUVOIR = [
  // ----- Échéances -----
  { id: 'pouvoir_reelection_ville', forced: 1, major: 30, cat: 'Élections municipales', lieu: 'meeting', txt: (s) => `Fin de mandat. ${s.id.ville} vote dimanche. Ta popularité : ${Math.round(s.pouvoir?.pop ?? 50)} %. Ton image publique : ${Math.round(s.rep?.public ?? 50)} sur 100.`, ch: [
    { t: 'Défendre ton bilan', out: [{ p: voix(), fx: { ...G({ mandat: 6, pop: 4 }), notoriete: 4, bonheur: 10 }, r: 'Réélu{e} ! Six ans de plus pour finir ce que tu as commencé.', days: 14 }, { p: 1, fx: { job: null, bonheur: -12 }, r: 'Battu{e}. Tu rends l’écharpe à ton adversaire, devant les caméras.', days: 14 }] },
    { t: 'Promettre de baisser les taxes', out: [{ p: voix(0.1), fx: { ...G({ mandat: 6, pop: 2, promesse: 1 }), bonheur: 8 }, r: 'Réélu{e}. Maintenant il va falloir les baisser.', days: 14 }, { p: 1, fx: { job: null, bonheur: -12 }, r: 'Personne n’y a cru. Battu{e}.', days: 14 }] },
    { t: 'Viser plus haut : l’Assemblée', fx: { notoriete: 4 }, out: [{ p: voix(0.02), fx: { jobLvl: 1, bonheur: 10 }, r: 'Élu{e} député{e} ! Tu quittes la mairie sous les applaudissements.', days: 21 }, { p: 1, fx: { job: null, bonheur: -10 }, r: 'Ni mairie ni siège. La politique est cruelle.', days: 21 }] },
    { t: 'Laisser la place', fx: { job: null, karma: 4 }, r: 'Tu pars sur tes deux pieds. On rebaptisera peut-être un gymnase.' },
  ] },
  { id: 'pouvoir_reelection_pays', forced: 1, major: 60, cat: 'Présidentielle', lieu: 'meeting', txt: (s) => `Cinq ans ont passé. Le pays vote à nouveau. Ta popularité : ${Math.round(s.pouvoir?.pop ?? 50)} %. Ton image publique : ${Math.round(s.rep?.public ?? 50)} sur 100.`, ch: [
    { t: 'Faire campagne sur ton bilan', c: (s) => (s.pouvoir?.mandats || 1) <= 2 || s.pouvoir?.faits?.includes('constitution'), out: [{ p: voix(-0.02), fx: { ...G({ mandat: 5, pop: 5 }), notoriete: 8, bonheur: 15 }, r: 'Réélu{e} ! La foule reprend ton nom jusqu’à minuit.', days: 60 }, { p: 1, fx: { job: null, bonheur: -15, graine: APRES }, r: 'Battu{e}. Passation de pouvoir dans la cour, sourire figé.', days: 60 }] },
    { t: 'Truquer le scrutin', h: 'Très risqué', c: (s) => (s.pouvoir?.aut || 0) >= 30, fx: { karma: -14 }, out: [{ p: (s) => 0.35 + s.pouvoir.aut / 140, fx: G({ mandat: 5, aut: 12, pop: -8 }), r: 'Élu{e} avec 87 %. Les observateurs étrangers n’ont rien pu observer.', days: 60 }, { p: 1, fx: { job: null, arrest: { motif: 'Fraude électorale et abus de pouvoir', peine: [3, 8] } }, r: 'Un préfet publie les vrais chiffres. Tu es arrêté{e} le soir même.', days: 30 }] },
    { t: 'Refuser de partir', h: 'Point de non-retour', c: (s) => (s.pouvoir?.aut || 0) >= 55, next: 'pouvoir_bascule', r: 'Tu annules l’élection « pour raisons de sécurité ».' },
    { t: 'Respecter la Constitution et partir', fx: { job: null, karma: 6, notoriete: 4, graine: APRES }, r: 'Tu quittes le palais à pied. Des gens pleurent. D’autres klaxonnent.' },
  ] },
  { id: 'pouvoir_bascule', forced: 1, major: 3, cat: 'Coup de force', lieu: 'palais', txt: 'Minuit. Le Parlement est encerclé. L’état-major attend un mot de toi au téléphone.', ch: [
    { t: 'Donner l’ordre', fx: { karma: -20 }, out: [{ p: (s) => 0.4 + (s.pouvoir.armee + s.pouvoir.aut) / 420 + (s.pouvoir.faits.includes('police_pol') ? 0.08 : 0), fx: { job: 'dictateur', notoriete: 20, lieu: 'palais', ...G({ sanctions: 30, pop: -10, loyaute: 62 }) }, r: 'À l’aube, la télévision passe de la musique militaire. Le pays t’appartient.', days: 3 }, { p: 0.75, fx: { job: null, arrest: { motif: 'Tentative de coup d’État', peine: [10, 20] } }, r: 'L’armée refuse de tirer. Ce sont tes gardes qui te passent les menottes.', days: 1 }, { p: 1, fx: { job: null, cavaleFin: true, recherche: 5, motif: 'Tentative de coup d’État', money: 400000 }, r: 'Des millions de gens dans la rue. Tu t’enfuis par les jardins avec une valise.', days: 1 }] },
    { t: 'Raccrocher', fx: { karma: 8, ...G({ aut: -30, pop: -4 }) }, r: 'Tu dis : « Rentrez à la caserne. » Personne ne saura jamais à quel point c’était près.' },
  ] },
  { id: 'pouvoir_transition', forced: 1, major: 30, cat: 'Élections libres', lieu: 'manif', txt: 'Le premier vrai vote depuis ta prise de pouvoir. Les files font le tour des écoles.', ch: [
    { t: 'Accepter le résultat, quel qu’il soit', fx: { karma: 25 }, out: [{ p: (s) => (s.pouvoir.pop - 35) / 60, fx: { job: 'politique', jobLvl: 5, bonheur: 20, ...G({ sanctions: -60, aut: -70 }) }, r: 'Incroyable : ils t’élisent. Pour de vrai, cette fois.', days: 30 }, { p: 0.6, fx: { job: null, notoriete: 6 }, r: 'Battu{e}. Tu rends les clés, et ton nom entre dans les livres d’histoire du bon côté.', days: 30 }, { p: 1, fx: { job: null, arrest: { motif: 'Crimes du régime', peine: [5, 15] } }, r: 'Battu{e}, puis jugé{e}. La foule attendait ce jour.', days: 30 }] },
    { t: 'Bourrer les urnes au dernier moment', fx: { karma: -12, ...G({ pop: -14, sanctions: 12 }) }, r: '98,3 %. Même toi, tu trouves ça un peu haut.' },
  ] },
  { id: 'pouvoir_destitution', forced: 1, major: 14, cat: 'Crise de régime', lieu: 'manif', txt: (s) => (R(s) ? 'La foule a franchi les grilles du palais. Les soldats hésitent.' : 'Ta popularité est au plus bas. Le Parlement vote ta destitution cet après-midi.'), ch: [
    { t: 'Démissionner à la télévision', c: N, fx: { job: null, karma: 5 }, r: 'Sept minutes de discours. Puis le silence, enfin.' },
    { t: 'Tout changer : taxes, ministres, méthode', c: N, out: [{ p: 0.5, fx: G({ pop: 18, tresor: -20 }), r: 'De justesse. Il te reste une dernière chance, et elle est petite.', days: 14 }, { p: 1, fx: { job: null, bonheur: -12 }, r: 'Trop tard. Destitué{e} à onze voix près.', days: 14 }] },
    { t: 'Faire tirer', c: R, fx: { karma: -30 }, out: [{ p: (s) => s.pouvoir.loyaute / 130, fx: G({ pop: -12, sanctions: 25, secu: 12 }), r: 'La place se vide. Le monde entier a vu les images.', days: 2 }, { p: 1, fx: { mort: 'Renversé{e} par la révolution' }, r: 'Les soldats retournent leurs armes.' }] },
    { t: 'Fuir par l’héliport', c: R, fx: { job: null, cavaleFin: true, recherche: 5, motif: 'Crimes du régime', money: 8000000 }, r: 'Le palais rapetisse sous toi. Tu es vivant{e}, riche, et recherché{e} partout.' },
    { t: 'Céder et négocier ton départ', c: R, fx: { job: null, karma: 12 }, out: [{ p: 0.6, r: 'Exil contre transition. Tu finiras tes jours dans un pays chaud.' }, { p: 1, fx: { arrest: { motif: 'Crimes du régime', peine: [6, 16] } }, r: 'L’accord ne tient pas une semaine.' }] },
  ] },
  { id: 'pouvoir_putsch', forced: 1, major: 2, cat: 'Putsch', lieu: 'palais', txt: 'Trois heures du matin. Des chars devant le palais, et ce ne sont pas les tiens. Le général Varga veut ta place.', ch: [
    { t: 'Appeler la garde fidèle', out: [{ p: (s) => 0.25 + s.pouvoir.loyaute / 140, fx: G({ loyaute: 20, armee: -8 }), r: 'Varga est arrêté à l’aube. L’armée défile le jour même, très droite.', days: 2 }, { p: 0.7, fx: { job: null, sante: -20, recherche: 4, motif: 'Crimes du régime' }, r: 'Tu t’échappes par les cuisines, blessé{e}.', days: 2 }, { p: 1, fx: { mort: 'Exécuté{e} lors d’un putsch' }, r: 'La garde fidèle avait été achetée.' }] },
    { t: 'Parler au peuple en direct', out: [{ p: (s) => s.pouvoir.pop / 100, fx: G({ pop: 10, loyaute: 10 }), r: 'Des milliers de gens se couchent devant les chars. Le putsch s’arrête là.', days: 2 }, { p: 1, fx: { job: null, arrest: { motif: 'Crimes du régime', peine: [8, 18] } }, r: 'Personne ne descend dans la rue. Personne.', days: 2 }] },
    { t: 'Acheter Varga (20 milliards)', c: (s) => s.pouvoir.tresor >= 20, fx: G({ tresor: -20, loyaute: 6 }), r: 'Il prend l’argent, un ministère et un palais. Tu dormiras moins bien.' },
  ] },
  { id: 'pouvoir_faillite', forced: 1, cat: 'Finances', lieu: (s) => (V(s) ? 'bureau_maire' : 'bureau_president'), txt: (s) => `Les caisses ${V(s) ? 'de la ville' : 'de l’État'} sont vides. Les salaires de fin de mois ne passeront pas.`, ch: [
    { t: 'Austérité : couper partout', fx: G({ coupe: 1, pop: -14, dette: -15 }), r: 'Guichets fermés, primes gelées. Les comptes respirent, pas les gens.' },
    { t: 'Taxer plus, tout de suite', fx: G({ hausse: 1, pop: -12 }), r: 'La feuille d’impôt arrive un vendredi. Le lundi, tu ne réponds plus au téléphone.' },
    { t: 'Emprunter encore', out: [{ p: (s) => 0.75 - s.pouvoir.dette / 900, fx: G({ tresor: 45, dette: 60 }), r: 'Accordé, au taux fort.' }, { p: 1, fx: G({ pop: -15, attrait: -12, tresor: 10 }), r: 'Refusé. Les créanciers envoient des auditeurs dans ton bureau.' }] },
  ] },
  { id: 'pouvoir_dubai', forced: 1, once: 1, cat: 'Cité du futur', lieu: 'ville_neuve', txt: (s) => `Ils ont tous parié contre toi. Et pourtant : ${V(s) ? s.id.ville : 'ta capitale'} est devenue l’endroit où le monde veut vivre. Les grues ne s’arrêtent plus.`, ch: [
    { t: 'Inaugurer en direct devant la planète', fx: { notoriete: 12, bonheur: 12, ...G({ attrait: 8, pop: 8 }) }, r: 'Feu d’artifice de onze minutes. Le lendemain, les hôtels sont complets pour deux ans.' },
    { t: 'Partager : un revenu pour chaque habitant', fx: { karma: 12, bonheur: 8, ...G({ pop: 20, tresor: -25 }) }, r: 'Chaque habitant touche sa part. On t’arrête dans la rue pour te remercier.' },
    { t: 'Te réserver le dernier étage', fx: { money: 3000000, karma: -10, ...G({ pop: -6 }) }, r: 'Vue sur tout ce que tu as construit. Et sur les journalistes, en bas.' },
  ] },

  // ----- Mairie -----
  { id: 'maire_inondation', cat: 'Mairie', cond: V, major: 5, lieu: 'rue', txt: 'La rivière est passée au-dessus des quais cette nuit. Le bas de la ville est sous un mètre d’eau.', ch: [
    { t: 'Dormir au gymnase avec les sinistrés', fx: { sante: -3, karma: 6, ...G({ pop: 11 }) }, r: 'Trois nuits sur un lit de camp. Personne n’a oublié.', days: 4 },
    { t: 'Débloquer 15 millions', c: (s) => s.pouvoir.tresor >= 15, fx: G({ tresor: -15, pop: 8 }), r: 'Les commerces rouvrent en un mois.', days: 4 },
    { t: 'Accuser le préfet', fx: G({ pop: -7 }), r: 'Il avait envoyé deux alertes. Les mails sortent dans la presse.' },
  ] },
  { id: 'maire_promoteur', cat: 'Mairie', cond: V, lieu: 'bureau_maire', txt: 'Un promoteur pose une enveloppe sur ton bureau. Il voudrait que le terrain du vieux stade devienne constructible.', ch: [
    { t: 'Prendre les 80 000 €', fx: { money: 80000, karma: -10, flag: 'maire_corrompu', ...G({ attrait: 3 }) }, out: [{ p: 0.7, r: 'Le permis passe en commission, entre deux dossiers.' }, { p: 1, fx: { arrest: { motif: 'Corruption', peine: [1, 5] } }, r: 'L’enveloppe était marquée. Le promoteur portait un micro.' }] },
    { t: 'Le mettre dehors', fx: { karma: 5, ...G({ pop: 2 }) }, r: 'Il sourit : « Votre successeur, peut-être. »' },
    { t: 'Accepter le projet, mais avec 40 % de logements sociaux', fx: G({ pop: 5, eco: 3 }), r: 'Il grimace, calcule, et signe.' },
  ] },
  { id: 'maire_cantine', cat: 'Mairie', cond: V, lieu: 'ecole', txt: 'Une école refuse l’entrée de la cantine à une petite fille : 180 € d’impayés. La vidéo tourne partout.', ch: [
    { t: 'Cantine gratuite pour tous', fx: { karma: 8, ...G({ pop: 9, tresor: -6 }) }, r: 'Adopté à l’unanimité. Même l’opposition n’ose pas lever la main contre.' },
    { t: 'Payer la dette toi-même', c: (s) => s.money >= 180, fx: { money: -180, karma: 4, ...G({ pop: 4 }) }, r: 'Tu ne voulais pas que ça se sache. Ça s’est su.' },
    { t: 'Rappeler le règlement', fx: G({ pop: -9 }), r: 'Juridiquement, tu as raison. C’est bien tout ce que tu as.' },
  ] },
  { id: 'maire_usine', cat: 'Mairie', cond: V, lieu: 'manif', txt: 'L’usine ferme. 412 emplois. Les ouvriers brûlent des palettes devant les grilles et te demandent de venir.', ch: [
    { t: 'Y aller et négocier un repreneur', out: [{ p: (s) => 0.3 + s.pouvoir.attrait / 160, fx: G({ pop: 12, eco: 5 }), r: 'Un repreneur signe pour 290 postes. On te porte presque en triomphe.', days: 10 }, { p: 1, fx: G({ pop: 3, eco: -5 }), r: 'Aucun repreneur. Mais tu étais là, tous les matins.', days: 10 }] },
    { t: 'Racheter le site (25 millions)', c: (s) => s.pouvoir.tresor >= 25, fx: G({ tresor: -25, pop: 8, eco: 4, attrait: 3 }), r: 'Les machines partent, des ateliers d’artisans arrivent.' },
    { t: 'Envoyer un communiqué', fx: G({ pop: -8, eco: -5 }), r: 'Ils l’ont agrafé sur une palette, puis ils ont brûlé la palette.' },
  ] },
  { id: 'maire_velo', cat: 'Mairie', cond: V, lieu: 'rue', txt: 'Piste cyclable contre places de parking, rue de la République. La réunion publique dure depuis quatre heures.', ch: [
    { t: 'Imposer la piste', fx: G({ pop: -3, attrait: 5 }), r: 'Insulté{e} un an. Imité{e} par toutes les villes voisines ensuite.' },
    { t: 'Garder les parkings', fx: G({ pop: 1, attrait: -3 }), r: 'Les commerçants applaudissent. Les parents d’élèves beaucoup moins.' },
    { t: 'Tester six mois puis faire voter', fx: G({ pop: 5 }), r: '58 % pour. Tu n’as même pas eu à élever la voix.' },
  ] },
  { id: 'maire_nuit', cat: 'Mairie', cond: V, lieu: 'cite', txt: 'Deux nuits de tensions dans un quartier après un contrôle de police. Des poubelles brûlent. On t’attend.', ch: [
    { t: 'Y aller à pied, sans caméras', out: [{ p: 0.65, fx: { karma: 5, ...G({ pop: 8, secu: 5 }) }, r: 'Une mère te sert un thé à deux heures du matin. Ça se calme.' }, { p: 1, fx: { sante: -8, ...G({ pop: 4 }) }, r: 'Une pierre t’ouvre l’arcade. Tu y retournes le lendemain.' }] },
    { t: 'Couvre-feu pour les mineurs', fx: G({ secu: 8, pop: -2 }), r: 'Le calme revient. Le fond du problème, lui, n’a pas bougé.' },
  ] },

  // ----- Présidence -----
  { id: 'pres_attentat', cat: 'Présidence', cond: N, major: 5, lieu: 'bureau_president', txt: 'Attentat dans une gare. La cellule de crise t’attend au sous-sol. Le pays attend ta voix.', ch: [
    { t: 'Aller sur place, puis parler', fx: { bonheur: -6, ...G({ pop: 12 }) }, r: 'Tu ne promets rien. Tu nommes les morts, un par un. Le pays se tient droit.', days: 3 },
    { t: 'Réclamer des lois d’exception', fx: G({ aut: 10, secu: 9, pop: 4 }), r: 'Votées en 48 heures. Elles resteront bien plus longtemps.', days: 3 },
    { t: 'Désigner un pays étranger', fx: G({ pop: 6, tension: 25 }), r: 'Sans preuve. Les ambassadeurs font leurs valises.', days: 3 },
  ] },
  { id: 'pres_canicule', cat: 'Présidence', cond: N, major: 7, lieu: 'hopital', txt: '44 degrés depuis neuf jours. Les hôpitaux débordent, les réacteurs ralentissent, les forêts brûlent.', ch: [
    { t: 'Mobiliser l’armée et ouvrir les lieux frais', fx: G({ pop: 9, tresor: -6 }), r: 'Des centaines de vies sauvées. On t’en parlera encore dans dix ans.', days: 7 },
    { t: 'Lancer un plan climat de dix ans', fx: { karma: 8, ...G({ pop: 4, tresor: -15, attrait: 4 }) }, r: 'Trop tard pour cet été. Pas pour les suivants.', days: 7 },
    { t: 'Rester en vacances', fx: G({ pop: -18 }), r: 'La photo du bateau fait toutes les unes.' },
  ] },
  { id: 'pres_milliardaires', cat: 'Présidence', cond: (s) => N(s) && s.pouvoir.taxes.fortune > 0, lieu: 'bureau_president', txt: 'Les dix plus grandes fortunes du pays t’envoient une lettre : moins d’impôts, ou elles partent.', ch: [
    { t: '« Bon voyage »', fx: G({ pop: 10, attrait: -8, tresor: -8 }), r: 'Trois partent vraiment. Les sept autres attendent la prochaine élection.' },
    { t: 'Supprimer l’impôt sur la fortune', fx: G({ zero: 'fortune', pop: -8, attrait: 10 }), r: 'Le champagne coule dans certains quartiers. Pas dans tous.' },
    { t: 'Leur proposer de financer un hôpital chacun', fx: { karma: 6 }, out: [{ p: (s) => s.stats.charisme / 130, fx: G({ pop: 9, tresor: 10 }), r: 'Neuf disent oui. Leur nom en grand sur la façade, ça aide.' }, { p: 1, fx: G({ pop: -2 }), r: 'Ils trouvent l’idée charmante et ne rappellent jamais.' }] },
  ] },
  { id: 'pres_micro', cat: 'Présidence', cond: N, lieu: 'meeting', txt: 'Le micro était resté ouvert. Tout le pays vient de t’entendre traiter un agriculteur d’« abruti ».', ch: [
    { t: 'Aller t’excuser dans sa ferme', fx: G({ pop: 6 }), r: 'Il te fait traire une vache à cinq heures du matin. L’image fait le tour du monde.', days: 2 },
    { t: 'Parler d’un montage', fx: G({ pop: -10 }), r: 'Les experts mettent onze minutes à te contredire.' },
    { t: 'Assumer', out: [{ p: 0.4, fx: G({ pop: 4 }), r: 'Étrangement, une partie du pays trouve ça rafraîchissant.' }, { p: 1, fx: G({ pop: -8 }), r: 'Deux mille tracteurs remontent vers la capitale.' }] },
  ] },
  { id: 'pres_petrole', cat: 'Présidence', cond: E, lieu: 'bureau_president', txt: 'Au large, on vient de trouver du gaz. Beaucoup de gaz. Sous la plus belle réserve marine du pays.', ch: [
    { t: 'Forer', fx: { karma: -6, ...G({ gain: 0.06, eco: 8, attrait: -5 }) }, r: 'Les caisses se remplissent. Les dauphins, eux, s’en vont.' },
    { t: 'Protéger la réserve pour toujours', fx: { karma: 10, ...G({ pop: 4, attrait: 5 }) }, r: 'Les photos de plongée font plus pour le tourisme que dix campagnes.' },
    { t: 'Forer et verser les gains aux citoyens', fx: G({ gain: 0.03, pop: 10, eco: 4 }), r: 'Chaque foyer reçoit un chèque en décembre. Il porte ta signature.' },
  ] },
  { id: 'pres_frere', cat: 'Présidence', cond: (s) => E(s) && s.relations.some((r) => r.vivant && ['fratrie', 'ami', 'enfant'].includes(r.lien)), lieu: 'bureau_president', pre: (s) => { const r = s.relations.filter((x) => x.vivant && ['fratrie', 'ami', 'enfant'].includes(x.lien))[0]; s.tmp.proche = r.prenom; }, txt: '{proche} voudrait un poste de conseiller. « Tu me dois bien ça. »', ch: [
    { t: 'Le lui donner', fx: { bonheur: 4, ...G({ pop: -6, aut: 3 }) }, r: 'Bureau avec vue. La presse compte déjà les nominations familiales.' },
    { t: 'Refuser', fx: { bonheur: -4, karma: 3 }, r: '« Tu as changé. » La porte claque.' },
    { t: 'Trouver un stage dans le privé', fx: G({ pop: -1 }), r: 'Un coup de fil, et personne n’est vraiment fier.' },
  ] },
  { id: 'pres_fuite', cat: 'Présidence', cond: E, lieu: 'bureau_president', txt: 'Des pirates ont copié tes messages privés. Ils demandent dix millions, ou tout sort demain.', ch: [
    { t: 'Tout publier toi-même', fx: { karma: 4, ...G({ pop: 5 }) }, r: 'Surtout des listes de courses et des photos de chat. Les gens te trouvent humain{|e}.' },
    { t: 'Payer sur les fonds secrets', fx: { karma: -6 }, out: [{ p: 0.5, r: 'Silence. Pour l’instant.' }, { p: 1, fx: G({ pop: -12 }), r: 'Ils prennent l’argent et publient quand même.' }] },
    { t: 'Envoyer les services', out: [{ p: 0.6, fx: G({ secu: 5, pop: 3 }), r: 'Interpellés dans un garage. L’un d’eux avait seize ans.' }, { p: 1, fx: G({ tension: 15, pop: -5 }), r: 'Mauvaise adresse, mauvais pays. Incident diplomatique.' }] },
  ] },
  { id: 'pres_migrants', cat: 'Présidence', cond: N, lieu: 'plage', txt: 'Un bateau, 240 personnes à bord, refusé par trois pays. Il dérive à vingt kilomètres de tes côtes.', ch: [
    { t: 'Ouvrir un port cette nuit', fx: { karma: 14, ...G({ pop: -4 }) }, r: 'Une petite fille descend avec son doudou trempé. Tu gardes la photo dans ton tiroir.' },
    { t: 'Envoyer des vivres et négocier un partage', fx: { karma: 4, ...G({ pop: 2 }) }, r: 'Cinq pays en prennent chacun une part. Quatre jours de trop.' },
    { t: 'Fermer tous les ports', fx: { karma: -14, ...G({ pop: 4, attrait: -4 }) }, r: 'Le bateau repart. Tu n’auras jamais de nouvelles.' },
  ] },
  { id: 'pres_championne', cat: 'Présidence', cond: E, lieu: 'stade', txt: 'Le pays est en finale. Quatre-vingt mille personnes au stade, et ta place est au premier rang.', ch: [
    { t: 'Venir avec le maillot', out: [{ p: 0.5, fx: { bonheur: 10, ...G({ pop: 12 }) }, r: 'Victoire ! Tu cries plus fort que tout le monde. Plus rien d’autre ne compte pendant un mois.' }, { p: 1, fx: G({ pop: 4 }), r: 'Défaite. Tu consoles le gardien sous la pluie.' }] },
    { t: 'Rester travailler', fx: G({ pop: -3, eco: 1 }), r: 'Le dossier des retraites n’a jamais fait vibrer personne.' },
  ] },

  // ----- Régime -----
  { id: 'reg_journaliste', cat: 'Régime', cond: R, lieu: 'bureau_president', txt: 'Une journaliste a photographié les prisons secrètes. Elle est dans l’antichambre, menottée.', ch: [
    { t: 'La libérer et fermer les prisons', fx: { karma: 18, ...G({ sanctions: -15, loyaute: -10, pop: 6 }) }, r: 'Elle publie quand même. Avec une ligne sur toi, presque juste.' },
    { t: 'La faire disparaître', fx: { karma: -25, ...G({ sanctions: 14 }) }, r: 'Son nom devient celui d’une place, dans onze pays.' },
    { t: 'L’expulser', fx: G({ sanctions: 5 }), r: 'Elle racontera tout depuis l’étranger.' },
  ] },
  { id: 'reg_sosie', cat: 'Régime', cond: R, once: 1, lieu: 'bureau_president', txt: 'Le chef de la sécurité te présente ton sosie. La ressemblance est gênante.', ch: [
    { t: 'L’envoyer aux cérémonies', fx: { bonheur: 5, ...G({ loyaute: 4 }) }, r: 'Il salue mieux que toi. Les gens le préfèrent, un peu.' },
    { t: 'Le renvoyer chez lui', fx: { karma: 2 }, r: 'Il soupire de soulagement. Il avait lu l’histoire des sosies.' },
  ] },
  { id: 'reg_heritier', cat: 'Régime', cond: (s) => R(s) && s.relations.some((r) => r.vivant && r.lien === 'enfant' && r.age >= 16), once: 1, lieu: 'bureau_president', pre: (s) => { s.tmp.enfant = s.relations.find((r) => r.vivant && r.lien === 'enfant' && r.age >= 16).prenom; }, txt: '{enfant} ne veut pas te succéder. Pire : {enfant} a signé une pétition pour des élections.', ch: [
    { t: 'L’écouter', fx: { karma: 10, bonheur: 4, ...G({ sanctions: -8, pop: 5 }) }, r: 'Une nuit entière à parler. Au matin, tu relis certains décrets autrement.' },
    { t: 'L’envoyer étudier à l’étranger', fx: { bonheur: -6 }, r: 'Un aller simple. Vous vous écrivez peu.' },
    { t: 'Lui ôter ton nom', fx: { karma: -12, bonheur: -12, rel: { lien: 'enfant', d: -40 } }, r: 'Le décret tient en trois lignes. Il te prive de la seule personne qui te parlait franchement.' },
  ] },
  { id: 'reg_famine', cat: 'Régime', cond: (s) => R(s) && s.pouvoir.sanctions >= 35, major: 10, lieu: 'bidonville', txt: 'Les sanctions ont vidé les magasins. Dans le sud, on mange une fois par jour.', ch: [
    { t: 'Ouvrir les réserves de l’armée', fx: { karma: 10, ...G({ pop: 12, loyaute: -8 }) }, r: 'Des camions militaires pleins de farine. Pour une fois, on les applaudit.', days: 10 },
    { t: 'Négocier la levée des sanctions', fx: G({ sanctions: -22, aut: -5, loyaute: -5 }), r: 'Contre des observateurs et des libérations. Le blé arrive par bateaux entiers.', days: 10 },
    { t: 'Interdire d’en parler', fx: { karma: -18, ...G({ pop: -14 }) }, r: 'Le mot « faim » disparaît des journaux. Pas des ventres.', days: 10 },
  ] },

  // ----- Guerre -----
  { id: 'guerre_agression', forced: 1, major: 3, cat: 'Guerre', lieu: 'front', txt: (s) => `4 h 12. Les blindés de ${s.tmp.ennemi || 'l’ennemi'} ont franchi la frontière. Trois villages sont déjà tombés.`, ch: [
    { t: 'Mobilisation générale', fx: G({ front: 6, moral: 10, armee: 6, pop: 12 }), r: 'Des files de volontaires devant les casernes. Le pays ne fait plus qu’un.' },
    { t: 'Appeler les alliés', out: [{ p: (s) => 0.65 - s.pouvoir.sanctions / 120, fx: G({ front: 16, moral: 6 }), r: 'Les premiers avions alliés arrivent avant la nuit.' }, { p: 1, fx: G({ moral: -8 }), r: '« Nous suivons la situation avec une vive préoccupation. » C’est tout.' }] },
    { t: 'Céder le territoire contre la paix', fx: { karma: 2, ...G({ paix: 'cede', pop: -25 }) }, r: 'Trois villages, puis le silence. Des anciens combattants te rendent leurs médailles.' },
  ] },
  { id: 'guerre_lettre', cat: 'Guerre', cond: (s) => !!s.pouvoir?.guerre, lieu: 'bureau_president', txt: 'Sur ton bureau, une lettre de mère, écrite au crayon. Son fils avait dix-neuf ans.', ch: [
    { t: 'Lui répondre à la main', fx: { karma: 6, bonheur: -5, ...G({ moral: 4, pop: 4 }) }, r: 'Tu recommences onze fois. Elle encadrera la douzième.' },
    { t: 'Aller au front', fx: { sante: -5, ...G({ moral: 14, pop: 7 }) }, r: 'Une nuit dans la boue, à partager du café froid. Les soldats s’en souviendront.', days: 2 },
    { t: 'La ranger avec les autres', fx: { karma: -5, ...G({ moral: -3 }) }, r: 'Le tiroir ferme mal.' },
  ] },
  { id: 'guerre_deserteurs', cat: 'Guerre', cond: (s) => !!s.pouvoir?.guerre && s.pouvoir.guerre.moral < 55, lieu: 'front', txt: 'Une compagnie entière a posé ses armes. Ils ne veulent plus se battre pour une colline.', ch: [
    { t: 'Les relever et les laisser dormir', fx: { karma: 6, ...G({ moral: 12, front: -4 }) }, r: 'Dix jours de repos. Huit sur dix remontent au front d’eux-mêmes.' },
    { t: 'Faire un exemple', fx: { karma: -20, ...G({ moral: -10, aut: 5 }) }, r: 'La peur tient les lignes. La haine aussi s’y installe.' },
    { t: 'Ouvrir des négociations secrètes', fx: G({ paixFacile: 1 }), r: 'Une rencontre dans une station-service, à la frontière. Ils sont aussi fatigués que vous.' },
  ] },
  { id: 'guerre_victoire', forced: 1, major: 10, cat: 'Victoire', lieu: 'front', txt: (s) => `La capitale ennemie est tombée. La guerre contre ${s.tmp.ennemi || 'l’ennemi'} est gagnée. Que fais-tu du pays vaincu ?`, ch: [
    { t: 'L’annexer', fx: { karma: -18, notoriete: 10, ...G({ paix: 'annexe', sanctions: 30, pop: 8 }) }, r: 'Les cartes sont réimprimées. Ses richesses sont à toi, et sa colère aussi.', days: 10 },
    { t: 'Installer un gouvernement ami', fx: { karma: -5, notoriete: 6, ...G({ paix: 'ami', sanctions: 8, pop: 8 }) }, r: 'Officiellement indépendant. Officieusement, ils appellent avant chaque décision.', days: 10 },
    { t: 'Signer une paix juste et reconstruire', fx: { karma: 18, notoriete: 8, ...G({ paix: 'juste', tresor: -15, pop: 10, attrait: 6 }) }, r: 'Tu plantes un arbre à la frontière avec leur nouvelle présidente. On parle de toi pour un prix.', days: 10 },
  ] },
  { id: 'guerre_defaite', forced: 1, major: 10, cat: 'Défaite', lieu: 'front', txt: 'Le front s’est effondré. Les premiers soldats ennemis entrent dans la capitale.', ch: [
    { t: 'Capituler pour sauver les civils', fx: { karma: 8, bonheur: -15, ...G({ paix: 'defaite', pop: -30, tresor: -40 }) }, r: 'Tu signes debout. La plume pèse une tonne.', days: 10 },
    { t: 'Fuir avec ce qui reste', fx: { job: null, cavaleFin: true, recherche: 5, motif: 'Abandon de poste et détournement', money: 3000000, karma: -15, ...G({ paix: 'defaite' }) }, r: 'Le dernier hélicoptère du toit. Tu ne regardes pas en bas.' },
    { t: 'Rester et te battre', fx: { karma: 5 }, out: [{ p: 0.3, fx: { notoriete: 15, ...G({ front: 28, moral: 25, pop: 20 }) }, r: 'Contre toute attente, la ville tient. Une chanson portera ton nom.', days: 6 }, { p: 1, fx: { mort: 'Tombé{e} en défendant la capitale' }, r: 'Tu es resté{e} jusqu’au bout.' }] },
  ] },
  { id: 'guerre_paix', forced: 1, cat: 'Paix', lieu: 'bureau_president', txt: 'Ils acceptent de signer. Après tout ça, une simple table, deux stylos et de l’eau tiède.', ch: [
    { t: 'Signer', fx: { karma: 8, bonheur: 6, ...G({ paix: 'traite', pop: 9 }) }, r: 'Les cloches sonnent dans tout le pays. Les trains ramènent les soldats.', days: 3 },
    { t: 'Déchirer le traité à la dernière minute', fx: { karma: -10, ...G({ sanctions: 8, moral: -8 }) }, r: 'La guerre continue. Tout le monde te regarde autrement.' },
  ] },
];
