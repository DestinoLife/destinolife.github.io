// Données « open world business » : biens, entreprises, contacts, destinations, réseau.

// ---------- Biens (la valeur évolue chaque année : tendance + volatilité) ----------
export const ASSETS = {
  citadine: { cat: 'Voiture', nom: 'Citadine d’occasion', prix: 6500, tend: -0.12, vol: 0.03, car: { c: '#c9ccd6', type: 'citadine' } },
  compacte: { cat: 'Voiture', nom: 'Compacte sportive', prix: 34000, tend: -0.1, vol: 0.04, car: { c: '#1f4fd1', type: 'compacte' } },
  suv: { cat: 'Voiture', nom: 'SUV allemand noir', prix: 72000, tend: -0.09, vol: 0.04, car: { c: '#15171d', type: 'suv' } },
  sportive: { cat: 'Voiture', nom: 'Sportive italienne', prix: 260000, tend: -0.02, vol: 0.08, car: { c: '#d7263d', type: 'sport' } },
  collection: { cat: 'Voiture', nom: 'Voiture de collection 1967', prix: 185000, tend: 0.06, vol: 0.1, car: { c: '#e8d9a8', type: 'collection' } },
  electrique: { cat: 'Voiture', nom: 'Voiture électrique', prix: 38000, tend: -0.11, vol: 0.04, car: { c: '#e8eef2', type: 'citadine' } },
  velo: { cat: 'Deux-roues', nom: 'Vélo de ville', prix: 700, tend: -0.15, vol: 0.02 },
  scooter: { cat: 'Deux-roues', nom: 'Scooter 50 cm³', prix: 2400, tend: -0.14, vol: 0.03 },
  moto: { cat: 'Deux-roues', nom: 'Moto roadster', prix: 9500, tend: -0.1, vol: 0.04 },
  chaine: { cat: 'Bijou', nom: 'Chaîne en or massif', prix: 4500, tend: 0.04, vol: 0.05 },
  montre: { cat: 'Bijou', nom: 'Montre suisse de luxe', prix: 48000, tend: 0.05, vol: 0.07 },
  collier: { cat: 'Bijou', nom: 'Collier de diamants', prix: 130000, tend: 0.03, vol: 0.08 },
  graff: { cat: 'Art', nom: 'Toile d’un street-artiste', prix: 9000, tend: 0.07, vol: 0.35 },
  sculpture: { cat: 'Art', nom: 'Sculpture contemporaine', prix: 90000, tend: 0.05, vol: 0.2 },
  tableau: { cat: 'Art', nom: 'Tableau de maître', prix: 650000, tend: 0.05, vol: 0.12 },
  nft: { cat: 'Art', nom: 'Œuvre numérique (NFT)', prix: 20000, tend: -0.06, vol: 0.6 },
  // v0.11 : immobilier locatif (loc = loyer annuel au prix d'achat, indexé ensuite sur la valeur du bien)
  studio: { cat: 'Immobilier', nom: 'Studio à louer', court: 'studio', prix: 98000, tend: 0.02, vol: 0.03, loc: 6600 },
  t2: { cat: 'Immobilier', nom: 'Appartement T2 à louer', court: 'T2', prix: 175000, tend: 0.02, vol: 0.03, loc: 10200 },
  t3: { cat: 'Immobilier', nom: 'Appartement familial T3', court: 'T3', prix: 265000, tend: 0.02, vol: 0.03, loc: 14400 },
  immeuble: { cat: 'Immobilier', nom: 'Petit immeuble de rapport', court: 'immeuble', prix: 1250000, tend: 0.02, vol: 0.04, loc: 78000 },
};

// ---------- Entreprises ----------
// base : chiffre d'affaires annuel de départ, marge : part qui reste en bénéfice, lav : blanchiment max par an.
export const BUSINESS = {
  resto: { nom: 'Restaurant', prix: 90000, base: 210000, mb: 0.45, fixe: 70000, marge: 0.12, lav: 70000, emp: 6, scene: 'appart', desc: 'Idéal pour blanchir' },
  vetements: { nom: 'Magasin de vêtements', prix: 70000, base: 170000, mb: 0.5, fixe: 60000, marge: 0.16, lav: 50000, emp: 4, scene: 'appart', desc: 'Ta propre marque streetwear' },
  garage: { nom: 'Garage automobile', prix: 60000, base: 150000, mb: 0.5, fixe: 53000, marge: 0.15, lav: 60000, emp: 4, scene: 'chantier', desc: 'Revente de voitures, pièces' },
  salle: { nom: 'Salle de sport', prix: 120000, base: 190000, mb: 0.6, fixe: 84000, marge: 0.2, lav: 40000, emp: 5, scene: 'stade', desc: 'Abonnements récurrents' },
  kebab: { nom: 'Snack / kebab', prix: 35000, base: 110000, mb: 0.5, fixe: 41000, marge: 0.14, lav: 45000, emp: 3, scene: 'rue', desc: 'Cash, beaucoup de cash' },
  label: { nom: 'Label de musique', prix: 150000, base: 140000, mb: 0.62, fixe: 62000, marge: 0.25, lav: 30000, emp: 5, scene: 'studio', desc: 'Signe des artistes', cond: (s) => s.carriere?.id === 'rappeur' || s.stats.notoriete >= 50 || 'Il faut être connu dans la musique.' },
  // v0.13 : nouveaux secteurs, chacun avec son propre modèle (src/engine/sectors.js)
  hotel: { nom: 'Hôtel', prix: 450000, base: 0, mb: 0, fixe: 190000, marge: 0.1, lav: 80000, emp: 12, scene: 'villa', desc: 'Chambres, occupation, avis' },
  agence: { nom: 'Agence immobilière', prix: 80000, base: 0, mb: 0, fixe: 70000, marge: 0.15, lav: 40000, emp: 3, scene: 'bureau', desc: 'Mandats, commissions, négociateurs' },
  boite: { nom: 'Boîte de nuit', prix: 250000, base: 0, mb: 0, fixe: 230000, marge: 0.1, lav: 120000, emp: 10, scene: 'casino', desc: 'Programmation, DJ, sécurité' },
  casino: { nom: 'Casino', prix: 3000000, base: 0, mb: 0, fixe: 0, marge: 0.08, lav: 250000, emp: 70, scene: 'casino', desc: 'Machines, tables, gros joueurs', cond: (s) => (s.justice.casier.length ? 'L’autorité des jeux refuse toute licence avec un casier judiciaire.' : s.age < 25 ? 'Il faut avoir 25 ans pour diriger un casino.' : true) },
  club: { nom: 'Club sportif', prix: 400000, base: 0, mb: 0, fixe: 40000, marge: 0.05, lav: 60000, emp: 25, scene: 'stade', desc: 'Effectif, divisions, sponsors' },
  startup: { nom: 'Start-up tech', prix: 30000, base: 0, marge: 0, lav: 25000, emp: 3, scene: 'bureau', desc: 'Utilisateurs, levées de fonds, licorne ?', startup: true },
};

// ---------- Contacts (relations « pro ») ----------
export const ROLES = {
  fournisseur: { nom: 'Fournisseur', desc: 'Approvisionne ton réseau', crime: true },
  receleur: { nom: 'Receleur', desc: 'Rachète ce que tu voles' },
  ferrailleur: { nom: 'Ferrailleur', desc: 'Revend les voitures en pièces' },
  avocat: { nom: 'Avocat pénaliste', desc: 'Te défend au tribunal' },
  faussaire: { nom: 'Faussaire', desc: 'Faux papiers, faux passeports', crime: true },
  garde: { nom: 'Garde du corps', desc: 'Ta sécurité personnelle' },
  producteur: { nom: 'Producteur', desc: 'Beats, clips, plans médias' },
  banquier: { nom: 'Banquier offshore', desc: 'Blanchiment à grande échelle', crime: true },
  blanchisseur: { nom: 'Blanchisseur', desc: 'Fait passer ton liquide dans ses commerces', crime: true },
};

// ---------- Destinations (voyages et cavale) ----------
// secu : risque d'extradition par an en cavale (bas = sûr). scene : décor affiché.
export const DESTS = [
  { id: 'pays', ville: null, scene: 'pays', prix: 700, secu: 0.12, vibe: 'Famille, soleil, souvenirs' },
  { id: 'barcelone', ville: 'Barcelone', pays: 'Espagne', scene: 'appart', prix: 600, secu: 0.55, vibe: 'Tapas, plage, fête' },
  { id: 'marrakech', ville: 'Marrakech', pays: 'Maroc', scene: 'pays', prix: 900, secu: 0.15, vibe: 'Riads, souks, piscine' },
  { id: 'mykonos', ville: 'Mykonos', pays: 'Grèce', scene: 'plage', prix: 3200, secu: 0.45, vibe: 'Beach clubs, yachts' },
  { id: 'dubai', ville: 'Dubaï', pays: 'Émirats', scene: 'villa', prix: 4800, secu: 0.05, vibe: 'Luxe, tours, pas d’extradition facile' },
  { id: 'bali', ville: 'Bali', pays: 'Indonésie', scene: 'plage', prix: 2800, secu: 0.14, vibe: 'Surf, temples, villas' },
  { id: 'phuket', ville: 'Phuket', pays: 'Thaïlande', scene: 'plage', prix: 2300, secu: 0.18, vibe: 'Îles, fêtes, vie pas chère' },
  { id: 'rio', ville: 'Rio de Janeiro', pays: 'Brésil', scene: 'plage', prix: 2600, secu: 0.12, vibe: 'Copacabana, favelas, samba' },
  { id: 'newyork', ville: 'New York', pays: 'États-Unis', scene: 'appart', prix: 3600, secu: 0.4, vibe: 'Times Square, rooftops' },
  { id: 'tokyo', ville: 'Tokyo', pays: 'Japon', scene: 'appart', prix: 4200, secu: 0.35, vibe: 'Néons, ramen, mangas' },
  { id: 'bruxelles', ville: 'Bruxelles', pays: 'Belgique', scene: 'appart', prix: 250, secu: 0.65, vibe: 'Tout près, trop près' },
];

// ---------- Réseau (trafic géré comme un business) ----------
// Emplacements des points de deal (v1.9.2). attr : attractivité (clientèle, donc revenus) ; conv : convoitise
// des équipes rivales (tension, guerres) ; police : passages de police (chaleur par an) ; prise : coût pour s'installer.
// Un point fait vivre 2 vendeurs, plus un tous les 20 points d'attractivité.
// Clans rivaux (v1.9.2) : chacun tient un ou plusieurs emplacements. force = ce qu'il faut battre pour lui prendre un point.
export const CLANS = {
  ferrailleurs: { nom: 'Les Ferrailleurs', force: 30, desc: 'Une petite équipe de casseurs de voitures, plus bruyante que dangereuse.' },
  zola: { nom: 'Quartier Zola', force: 45, desc: 'Les grands frères du quartier. Ils connaissent chaque cage d’escalier.' },
  picasso: { nom: 'Équipe Picasso', force: 55, desc: 'Des jeunes affamés venus de la cité Picasso. Ils ne reculent pas.' },
  gare: { nom: 'La Bande de la Gare', force: 65, desc: 'Ils tiennent la gare depuis quinze ans et ont des amis partout.' },
  port: { nom: 'Les Gars du Port', force: 75, desc: 'Ils font entrer la marchandise par les quais. Armés, organisés.' },
  bmf: { nom: 'Clan BMF', force: 90, desc: 'Le clan le plus redouté de la ville. Personne ne leur prend rien sans le payer cher.' },
};
export const EMPLACEMENTS = [
  { id: 'zone', clan: 'ferrailleurs', nom: 'Zone industrielle', desc: 'Tranquille, mais les clients ne viennent pas jusque-là.', attr: 20, conv: 10, police: 4, prise: 8000 },
  { id: 'cite', clan: 'zola', nom: 'Hall de la cité', desc: 'Le classique : une clientèle fidèle, des voisins qui se taisent.', attr: 40, conv: 30, police: 8, prise: 15000 },
  { id: 'parking', clan: 'bmf', nom: 'Parking du centre commercial', desc: 'Du passage, des voitures qui s’arrêtent deux minutes.', attr: 50, conv: 40, police: 8, prise: 25000 },
  { id: 'fac', clan: 'picasso', nom: 'Abords du campus', desc: 'Des étudiants tous les soirs, des vigiles mal payés.', attr: 60, conv: 45, police: 7, prise: 35000 },
  { id: 'gare', clan: 'gare', nom: 'Quartier de la gare', desc: 'Énorme passage, mais les patrouilles tournent sans arrêt.', attr: 75, conv: 65, police: 14, prise: 60000 },
  { id: 'nuit', clan: 'port', nom: 'Rue des boîtes de nuit', desc: 'Les nuits rapportent une fortune. Les rivaux le savent.', attr: 90, conv: 80, police: 12, prise: 90000 },
  { id: 'four', clan: 'bmf', nom: 'Le « four » des tours nord', desc: 'Le point le plus rentable de la ville. Tout le monde le veut.', attr: 100, conv: 95, police: 16, prise: 150000 },
];

export const MISSIONS = [
  { id: 'dette', nom: 'Récupérer une dette', desc: 'Un client doit 8 000 €', cout: 0, p: 0.6 },
  { id: 'rival', nom: 'Intimider les rivaux', desc: 'Les clans grignotent moins vite tes points', cout: 5000, p: 0.45 },
  { id: 'flic', nom: 'Corrompre un policier', desc: 'Baisse la chaleur', cout: 20000, p: 0.55 },
  { id: 'go_fast', nom: 'Organiser un go-fast', desc: 'Gros stock depuis l’Espagne · prison si ça rate', cout: 30000, p: 0.5 },
];
