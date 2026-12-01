// v0.17 « Living Stories & Lifestyle » : loisirs pratiqués dans la durée, véhicules et permis,
// aménagement du logement. Montants en euros d'aujourd'hui.

// Loisirs : coût annuel, effets, compétences (v0.12), époque d'apparition
export const LOISIRS = {
  musique: { nom: 'Musique', desc: 'Guitare, piano, chant', cout: 400, fx: { bonheur: 3, art: 2 }, xp: { interpretation: 25, ecriture: 10 } },
  lecture: { nom: 'Lecture', desc: 'Romans, essais, BD', cout: 150, fx: { bonheur: 2, intel: 2 }, xp: { ecriture: 15 } },
  course: { nom: 'Course à pied', desc: 'Footing, semi-marathon', cout: 200, fx: { forme: 3, sante: 2, bonheur: 1 }, xp: { endurance: 25 }, sport: 1 },
  foot: { nom: 'Foot entre amis', desc: 'Le dimanche, au city', cout: 250, fx: { forme: 2, bonheur: 3, charisme: 1 }, xp: { technique: 15, endurance: 10 }, sport: 1, social: 0.3 },
  cuisine: { nom: 'Cuisine', desc: 'Recettes, dîners entre amis', cout: 600, fx: { bonheur: 3, charisme: 1 }, xp: { manuel: 15 }, social: 0.15 },
  jardinage: { nom: 'Jardinage', desc: 'Potager, fleurs, plantes', cout: 300, fx: { bonheur: 3, sante: 1 }, xp: { manuel: 15 } },
  photo: { nom: 'Photographie', desc: 'Balades et portraits', cout: 700, fx: { bonheur: 2, art: 2 }, xp: { marketing: 10 } },
  danse: { nom: 'Danse', desc: 'Salsa, hip-hop, classique', cout: 500, fx: { forme: 2, apparence: 1, bonheur: 3 }, xp: { interpretation: 15 }, sport: 1, social: 0.3 },
  jeux: { nom: 'Jeux vidéo', desc: 'Solo ou en ligne', cout: 350, fx: { bonheur: 3 }, xp: { prog: 5 }, depuis: 1980 },
  echecs: { nom: 'Échecs', desc: 'Club, tournois', cout: 120, fx: { intel: 2, bonheur: 1 }, xp: { risque: 10 }, social: 0.2 },
  rando: { nom: 'Randonnée', desc: 'Montagne, sentiers côtiers', cout: 350, fx: { forme: 2, sante: 2, bonheur: 2 }, xp: { endurance: 15 }, sport: 1, social: 0.15 },
  benevolat: { nom: 'Bénévolat', desc: 'Association du quartier', cout: 0, fx: { bonheur: 2, karma: 3, charisme: 1 }, xp: { pedagogie: 10 }, social: 0.35 },
};
export const NIVEAUX_LOISIR = [[0, 'Débutant'], [2, 'Amateur'], [5, 'Confirmé'], [10, 'Passionné'], [18, 'Expert']];
export const MAX_LOISIRS = 2;

// Véhicules : coût annuel (assurance, carburant, entretien), permis nécessaire, effets
export const VEHICULES = {
  velo: { cout: 60, permis: false, age: 8, bonheur: 1 },
  scooter: { cout: 450, permis: false, age: 14, bonheur: 2, risque: 0.04 },
  moto: { cout: 1300, permis: true, bonheur: 3, risque: 0.05 },
  citadine: { cout: 1700, permis: true, bonheur: 2, risque: 0.02 },
  electrique: { cout: 800, permis: true, bonheur: 3, risque: 0.02 },
  compacte: { cout: 2600, permis: true, bonheur: 3, risque: 0.03 },
  suv: { cout: 4200, permis: true, bonheur: 3, prestige: 1, risque: 0.02 },
  sportive: { cout: 9000, permis: true, bonheur: 5, prestige: 3, risque: 0.04 },
  collection: { cout: 3500, permis: true, bonheur: 4, prestige: 2, risque: 0.02 },
};
export const PERMIS = { prix: 1600, age: 17 };

// Aménagement du logement : chaque niveau rend la maison plus agréable (remis à zéro en déménageant)
export const CONFORT = [
  { nom: 'Meublé au strict minimum', bonheur: 0 },
  { nom: 'Cosy : plantes, rideaux, lumière chaude', prix: 1500, bonheur: 2 },
  { nom: 'Soigné : beaux meubles, cuisine équipée', prix: 6000, bonheur: 4 },
  { nom: 'Design : tout a été pensé', prix: 18000, bonheur: 6 },
];
