// V1.9 · Monde vivant : l'actualité qui continue après 2026. Tout est fictif (partis, candidats, scandales),
// au ton neutre ; avant 2026, seuls les vrais repères (HISTOIRE, epoques.js) parlent du monde.
// Chaque nouvelle a un effet de jeu (moteur : src/engine/actu.js).

// Partis fictifs. cap : ce que le pouvoir fait de l'économie (relance → croissance plus probable, rigueur → stabilité)
export const PARTIS = {
  union: { nom: 'Union populaire', cap: 'relance' },
  rassemblement: { nom: 'Rassemblement républicain', cap: 'rigueur' },
  renouveau: { nom: 'Renouveau', cap: 'centre' },
  ecolo: { nom: 'Écologistes unis', cap: 'relance' },
  nation: { nom: 'Mouvement pour la nation', cap: 'rigueur' },
};
export const CAPS = {
  relance: 'Le nouveau gouvernement promet de relancer l’économie : plus d’impôts pour les hauts revenus, plus d’aides pour les autres.',
  rigueur: 'Le nouveau gouvernement annonce un budget de rigueur : baisses d’impôts, aides sociales rabotées.',
  centre: 'Le nouveau gouvernement promet la stabilité : ni hausse d’impôts ni coupes dans les aides.',
};
// Ce que chaque cap change pour le joueur (moteur : politique() dans src/engine/actu.js, fiscalite et finances dans flow.js).
// bas / haut : multiplicateur de l'impôt sur le revenu (haut au-delà de 60 000 €/an) ; aide : €/an aux petits revenus ;
// enfant : écart du coût annuel d'un enfant (allocations familiales).
export const POLITIQUES = {
  relance: { bas: 1, haut: 1.12, societes: 1.12, fortune: 1.5, aide: 1800, enfant: -600, court: 'Hauts revenus et fortunes plus taxés, aides renforcées' },
  rigueur: { bas: 0.95, haut: 0.9, societes: 0.88, fortune: 0.5, aide: 0, enfant: 400, court: 'Impôts en baisse, aides et allocations rabotées' },
  centre: { bas: 1, haut: 1, societes: 1, fortune: 1, aide: 800, enfant: 0, court: 'Impôts stables, petites aides maintenues' },
};
export const CANDIDATS = {
  f: ['Hélène Marchal', 'Sonia Benali', 'Claire Dufresne', 'Nadia Ferrand', 'Agathe Morel', 'Leïla Garnier', 'Inès Royer'],
  h: ['Paul Mercier', 'Karim Delorme', 'Julien Fabre', 'Antoine Lacombe', 'Yanis Perrin', 'Marc Vidal', 'Thomas Ancel'],
};

// Grandes compétitions (tous les quatre ans). ferveur : ce que la victoire relance pendant deux ans.
export const COMPETITIONS = {
  mondial: { nom: 'la Coupe du monde de football', depart: 2030, victoire: 0.13, finale: 0.12, ferveur: 'foot' },
  jo: { nom: 'les Jeux olympiques', depart: 2028, victoire: 0.18, finale: 0.3, ferveur: 'sport' },
};

// Technologies, dans l'ordre où elles arrivent. menace : métiers fragilisés ; ouvre : métiers recherchés ;
// eco : coup de pouce à l'économie l'année où elle arrive.
export const TECHS = [
  { id: 'ia', txt: 'Les assistants d’intelligence artificielle font désormais une partie du travail de bureau.', menace: ['comptable', 'commercial'], ouvre: ['developpeur', 'consultant'], invest: 'les start-up de l’IA' },
  { id: 'livraison', txt: 'Drones et robots livreurs se généralisent dans les grandes villes.', menace: ['livreur'], ouvre: ['developpeur'], invest: 'la livraison automatisée' },
  { id: 'caisse', txt: 'Les magasins sans caisse se multiplient : on paie en sortant, sans passer devant personne.', menace: ['caissier'], ouvre: ['securite'], invest: 'le commerce automatisé' },
  { id: 'ra', txt: 'Les lunettes de réalité augmentée commencent à remplacer le smartphone.', menace: [], ouvre: ['influenceur', 'artiste', 'developpeur'], invest: 'la réalité augmentée' },
  { id: 'auto', txt: 'Les premières voitures sans chauffeur circulent en ville.', menace: ['livreur'], ouvre: ['developpeur'], invest: 'la voiture autonome' },
  { id: 'sante', txt: 'Le diagnostic médical par IA arrive dans les hôpitaux.', menace: [], ouvre: ['medecin', 'infirmier', 'aide_soignant'], invest: 'la santé numérique' },
  { id: 'robots', txt: 'Des robots domestiques entrent dans les foyers les plus aisés.', menace: ['plonge', 'chantier'], ouvre: ['developpeur'], invest: 'la robotique' },
  { id: 'fusion', txt: 'Une centrale à fusion produit son premier courant : l’énergie devient moins chère.', menace: [], ouvre: [], eco: 1, invest: 'l’énergie de fusion' },
  { id: 'implants', txt: 'Les premiers implants cérébraux grand public sont autorisés. Le débat fait rage.', menace: [], ouvre: ['medecin'], invest: 'les neurotechnologies' },
  { id: 'taxi', txt: 'Les taxis volants relient les centres-villes aux aéroports.', menace: [], ouvre: [], invest: 'les taxis volants' },
];

// Tendances du moment (trois à cinq ans). loisir : plus plaisant et plus sociable ; biz : entreprises qui en profitent.
export const TENDANCES = [
  { id: 'rando', txt: 'Le pays se met à la randonnée : les sentiers débordent le week-end.', loisir: 'rando', biz: [] },
  { id: 'cuisine', txt: 'Les émissions de cuisine font un carton : les restaurants sont pleins.', loisir: 'cuisine', biz: ['resto'] },
  { id: 'friperie', txt: 'La seconde main et la mode rétro sont partout.', loisir: null, biz: ['vetements'] },
  { id: 'fitness', txt: 'Le culte du corps : les salles de sport n’ont jamais eu autant d’abonnés.', loisir: 'course', biz: ['salle'] },
  { id: 'jeux', txt: 'Les jeux vidéo deviennent le premier loisir des Français.', loisir: 'jeux', biz: [], depuis: 2000 },
  { id: 'echecs', txt: 'Une série à succès relance la folie des échecs.', loisir: 'echecs', biz: [], depuis: 1970 },
  { id: 'nuit', txt: 'Les soirées reviennent à la mode : les boîtes de nuit refusent du monde.', loisir: 'danse', biz: ['boite'] },
  { id: 'street', txt: 'La street-food envahit les villes.', loisir: null, biz: ['kebab', 'resto'] },
  { id: 'musique', txt: 'Tout le monde veut monter son groupe : les ventes d’instruments explosent.', loisir: 'musique', biz: ['label'] },
  { id: 'potager', txt: 'Les potagers en ville et le fait-maison sont à la mode.', loisir: 'jardinage', biz: [] },
  { id: 'photo', txt: 'La photo argentique fait un retour inattendu.', loisir: 'photo', biz: [], depuis: 2010 },
  { id: 'benevolat', txt: 'L’engagement associatif bat des records chez les jeunes.', loisir: 'benevolat', biz: [] },
];

// Scandales publics fictifs. milieu : carrières concernées.
export const SCANDALES = [
  { txt: 'Un ministre est mis en examen pour corruption. Le gouvernement vacille.', milieu: ['politique'] },
  { txt: 'Un député est pris la main dans le sac : emplois fictifs pour toute sa famille.', milieu: ['politique'] },
  { txt: 'Un club de première division au cœur d’une affaire de matchs arrangés.', milieu: ['foot', 'entraineur'] },
  { txt: 'Dopage : un champion olympique déchu de ses médailles.', milieu: ['boxe', 'basket', 'foot'] },
  { txt: 'Un rappeur star accusé d’avoir acheté ses écoutes.', milieu: ['rappeur', 'producteur'] },
  { txt: 'Une vedette de cinéma visée par plusieurs plaintes : le milieu s’interroge.', milieu: ['acteur', 'realisateur'] },
  { txt: 'Un géant de la distribution épinglé pour fraude fiscale massive.', milieu: ['entrepreneur', 'investisseur', 'comptable'] },
  { txt: 'Des influenceurs condamnés pour publicités mensongères.', milieu: ['influenceur'] },
  { txt: 'Une grande banque condamnée pour blanchiment.', milieu: ['investisseur', 'consultant'] },
];
