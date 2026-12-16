// v0.14 Réputation & Entertainment : agents, employeurs (fictifs), compétitions, sponsors, reconversions.
// Noms d'organisations inventés : aucune marque, aucun club ni festival réel.

// Agents et managers : commission prélevée sur le contrat, mais de meilleurs contrats, plus d'offres
export const AGENTS = {
  debutant: { nom: 'Agent débutant', commission: 0.08, bonus: 0.12, offres: 0.06, min: { niveau: 0, rep: 0 } },
  reconnu: { nom: 'Agent reconnu', commission: 0.12, bonus: 0.26, offres: 0.14, min: { niveau: 1, rep: 45 } },
  star: { nom: 'Super-agent', commission: 0.17, bonus: 0.45, offres: 0.24, min: { niveau: 2, rep: 65 } },
};
export const NOMS_AGENTS = ['Karim Benali', 'Sophie Marchetti', 'Antoine Leclerc', 'Nadia Ferhat', 'Julien Morel', 'Inès Garnier', 'Malik Diallo', 'Claire Vasseur'];

// Qui signe le contrat, selon le métier et le niveau (du plus modeste au plus prestigieux)
export const EMPLOYEURS_ENT = {
  rappeur: { type: 'label', nom: 'Label', liste: [['Studio de quartier'], ['Label indépendant Nuit Blanche'], ['Label Onde Rouge'], ['Major Sonora Music'], ['Major Sonora Music']] },
  acteur: { type: 'studio', nom: 'Production', liste: [['Casting Express'], ['Productions du Canal'], ['Films de la Lanterne'], ['Studio Horizon Pictures']] },
  artiste: { type: 'galerie', nom: 'Galerie', liste: [['Collectif du Mur'], ['Galerie Rive Gauche'], ['Galerie Atelier 9'], ['Fondation Lumen']] },
  influenceur: { type: 'plateforme', nom: 'Agence', liste: [['Réseau Petits Créateurs'], ['Agence Viral'], ['Agence Prisme'], ['Studio Hype Media']] },
  foot: { type: 'club', nom: 'Club', liste: [['Centre de formation de l’US Mirande'], ['FC Valcourt (Ligue 2)'], ['Olympique Riviera (Ligue 1)'], ['Real Atlántida'], ['Real Atlántida']] },
  basket: { type: 'club', nom: 'Club', liste: [['Espoirs de Saint-Aubin'], ['Élan Montclar'], ['Panathinos Basket'], ['Bay City Comets']] },
  boxe: { type: 'promoteur', nom: 'Promoteur', liste: [['Boxing Club du quartier'], ['Promotion Cardinale'], ['Promotion Cardinale'], ['Grande Ligue Promotion'], ['Grande Ligue Promotion']] },
};

// Saison ou année d'activité : objectifs, trophées (le dernier est le plus prestigieux), primes
export const COMPETITIONS = {
  foot: { saison: 'la saison', trophees: ['Coupe régionale', 'Championnat de Ligue 2', 'Championnat de Ligue 1', 'Coupe d’Europe des clubs'], prime: 0.12 },
  basket: { saison: 'la saison', trophees: ['Coupe de France espoirs', 'Championnat de Pro B', 'Championnat de Betclic Élite', 'Coupe d’Europe de basket'], prime: 0.12 },
  boxe: { saison: 'l’année', trophees: ['Tournoi régional', 'Ceinture nationale', 'Ceinture européenne', 'Ceinture mondiale'], prime: 0.2 },
  rappeur: { saison: 'l’année', trophees: ['Révélation des scènes locales', 'Top 50 des albums', 'Trophée de l’album de l’année', 'Trophée d’honneur de la musique'], prime: 0.1 },
  acteur: { saison: 'l’année', trophees: ['Prix du court métrage', 'Prix du public', 'Trophée du meilleur rôle', 'Palme de la Croisette'], prime: 0.1 },
  artiste: { saison: 'l’année', trophees: ['Festival des murs', 'Prix de la jeune création', 'Biennale urbaine', 'Rétrospective internationale'], prime: 0.1 },
  influenceur: { saison: 'l’année', trophees: ['Créateur montant', 'Créateur de l’année', 'Prix des créateurs', 'Créateur de la décennie'], prime: 0.08 },
};

export const MARQUES = ['Avelo Sport', 'Nordline', 'Maison Calisto', 'Pulse Energy', 'Verdana Cosmétiques', 'Kairo Montres', 'Bliss Café', 'Atlas Mobile'];

// Reconversion : vers quel métier, à quel niveau, avec quel message
export const RECONVERSIONS = {
  foot: [['entraineur', 0, 'Tu passes tes diplômes d’entraîneur.'], ['consultant', 1, 'Une chaîne sportive te recrute comme consultant{|e}.'], ['investisseur', 0, 'Tu places ta fortune dans de jeunes entreprises.']],
  basket: [['entraineur', 0, 'Tu deviens entraîneur{|e} adjoint{|e}.'], ['consultant', 1, 'Tu commentes les matchs à la radio.'], ['investisseur', 0, 'Tu places ta fortune dans de jeunes entreprises.']],
  boxe: [['entraineur', 0, 'Tu ouvres ton coin dans une salle et tu formes des jeunes.'], ['consultant', 0, 'Tu deviens consultant{|e} pour les soirées de boxe.'], ['investisseur', 0, 'Tu places ta fortune dans de jeunes entreprises.']],
  rappeur: [['producteur', 0, 'Tu passes derrière les machines : tu produis pour les autres.'], ['consultant', 0, 'On te propose une émission musicale.']],
  acteur: [['realisateur', 0, 'Tu réalises ton premier court métrage.'], ['consultant', 0, 'Tu présentes une émission de cinéma.']],
  artiste: [['directeur_artistique', 0, 'Une agence de design te recrute comme directeur{|trice} artistique.']],
  influenceur: [['directeur_artistique', 0, 'Tu mets ton sens de l’image au service des marques.'], ['consultant', 0, 'Une chaîne te confie une chronique.']],
};

// Métiers de reconversion (non accessibles par l'offre d'emploi classique)
export const CARRIERES_RECONVERSION = {
  entraineur: { nom: 'Entraînement', cat: 'classique', apply: false, scene: 'stade', outfit: 'sport', promo: 0.14, stat: 'charisme',
    niveaux: [['Entraîneur adjoint', 2600], ['Entraîneur principal', 6800], ['Entraîneur d’un grand club', 22000], ['Sélectionneur national', 38000]] },
  consultant: { nom: 'Médias', cat: 'classique', apply: false, scene: 'studio', outfit: 'chic', promo: 0.12, stat: 'charisme',
    niveaux: [['Chroniqueur', 2400], ['Consultant télé', 6500], ['Présentateur vedette', 18000]] },
  producteur: { nom: 'Production musicale', cat: 'classique', apply: false, scene: 'studio', outfit: 'rap', promo: 0.13, stat: 'art',
    niveaux: [['Beatmaker', 1600], ['Producteur', 5200], ['Producteur à succès', 16000], ['Patron de label', 42000]] },
  realisateur: { nom: 'Réalisation', cat: 'classique', apply: false, scene: 'studio', outfit: 'chic', promo: 0.11, stat: 'art',
    niveaux: [['Réalisateur de courts métrages', 1800], ['Réalisateur de séries', 6200], ['Réalisateur de longs métrages', 19000], ['Cinéaste reconnu', 48000]] },
  investisseur: { nom: 'Investissement', cat: 'classique', apply: false, scene: 'bureau', outfit: 'chic', promo: 0.1, stat: 'intel',
    niveaux: [['Business angel', 3200], ['Investisseur', 9000], ['Associé d’un fonds', 24000], ['Fondateur d’un fonds', 60000]] },
  directeur_artistique: { nom: 'Direction artistique', cat: 'classique', apply: false, scene: 'bureau', outfit: 'chic', promo: 0.13, stat: 'art',
    niveaux: [['Graphiste', 2300], ['Directeur artistique', 5000], ['Directeur de la création', 11000]] },
};
export const XP_RECONVERSION = {
  entraineur: { pedagogie: 45, leadership: 40, mental: 20 }, consultant: { eloquence: 55, persuasion: 25 },
  producteur: { production: 60, ecriture: 20, negociation: 20 }, realisateur: { interpretation: 30, leadership: 40, ecriture: 30 },
  directeur_artistique: { marketing: 45, management: 25 }, investisseur: { invest: 50, negociation: 30, risque: 20 },
};

export const LIBELLES_REP = {
  public: 'Image publique',
  milieu: 'Réputation dans ton milieu',
  rue: 'Réputation de rue',
};
