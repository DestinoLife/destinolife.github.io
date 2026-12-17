// Carte de la ville (v1.9.2) : un seul plan, partagé par les choix qui dépendent d'un endroit
// (points de deal, quartier d'une entreprise). Coordonnées dans un cadre 400 × 300.

// x, y : pointe de l'épingle ; le nom du quartier s'écrit juste dessous.
export const QUARTIERS = {
  tours: { nom: 'Tours nord', x: 92, y: 62 },
  cite: { nom: 'La cité', x: 54, y: 140 },
  campus: { nom: 'Campus', x: 80, y: 214 },
  centre: { nom: 'Centre-ville', x: 200, y: 138 },
  gare: { nom: 'Gare', x: 256, y: 90 },
  nuit: { nom: 'Vieux port', x: 300, y: 180 },
  commercial: { nom: 'Centre commercial', x: 196, y: 250 },
  zone: { nom: 'Zone industrielle', x: 340, y: 50 },
  residentiel: { nom: 'Les Coteaux', x: 346, y: 258 },
};

// Quartier de chaque emplacement de deal (EMPLACEMENTS de world.js)
const QDEAL = { zone: 'zone', cite: 'cite', parking: 'commercial', fac: 'campus', gare: 'gare', nuit: 'nuit', four: 'tours' };
export const POS_DEAL = Object.fromEntries(Object.entries(QDEAL).map(([id, q]) => [id, { q, x: QUARTIERS[q].x, y: QUARTIERS[q].y }]));

// Quartier d'une entreprise légale : clientèle et loyer (1 = moyenne). Certains métiers y gagnent plus (affinite).
export const QUARTIERS_BIZ = [
  { id: 'centre', clients: 1.35, loyer: 1.8, desc: 'Le plus de passage, le loyer le plus cher.', affinite: { vetements: 1.2, agence: 1.2, resto: 1.1 } },
  { id: 'commercial', clients: 1.25, loyer: 1.5, desc: 'Des familles le samedi, un bail commercial salé.', affinite: { vetements: 1.15, salle: 1.1 } },
  { id: 'gare', clients: 1.2, loyer: 1.3, desc: 'Des voyageurs pressés toute la journée.', affinite: { kebab: 1.25, hotel: 1.3 } },
  { id: 'nuit', clients: 1.1, loyer: 1.25, desc: 'Le quartier qui vit la nuit.', affinite: { boite: 1.2, club: 1.2, resto: 1.15, casino: 1.15 } },
  { id: 'campus', clients: 1.0, loyer: 0.9, desc: 'Des étudiants : beaucoup de monde, petit budget.', affinite: { kebab: 1.35, salle: 1.25 } },
  { id: 'residentiel', clients: 0.95, loyer: 0.95, desc: 'Une clientèle d’habitués, fidèle et calme.', affinite: { resto: 1.1 } },
  { id: 'cite', clients: 0.8, loyer: 0.55, desc: 'Presque pas de loyer, peu de pouvoir d’achat.', affinite: { kebab: 1.2, label: 1.3 } },
  { id: 'zone', clients: 0.65, loyer: 0.45, desc: 'Des hangars pas chers, loin de tout.', affinite: { garage: 1.6, label: 1.1 } },
];
export const quartierBiz = (id) => QUARTIERS_BIZ.find((q) => q.id === id) || null;
/** Multiplicateur de clientèle d'un quartier pour un type d'entreprise (1 sans quartier choisi). */
export const clientsQuartier = (type, id) => {
  const q = quartierBiz(id);
  return q ? q.clients * (q.affinite[type] || 1) : 1;
};
export const loyerQuartier = (id) => quartierBiz(id)?.loyer || 1;

// ---------- Planisphère (voyages, cavale) ----------
// Masque des terres en points : une ligne par 6° de latitude (78° N → 54° S), colonnes de 7,5° de longitude (−180° → 172,5°).
const TERRES = [
  [[17, 21]], [[4, 10], [12, 15], [16, 21], [32, 44]], [[1, 13], [16, 20], [26, 47]], [[2, 15], [17, 19], [25, 47]],
  [[6, 16], [23, 23], [24, 44]], [[7, 16], [24, 40], [41, 42]], [[8, 15], [23, 38], [40, 41]], [[8, 14], [22, 25], [27, 40], [42, 42]],
  [[9, 13], [23, 40]], [[10, 12], [22, 35], [36, 39]], [[11, 13], [22, 31], [34, 35], [37, 39]], [[13, 14], [22, 30], [34, 34], [37, 38]],
  [[15, 17], [23, 29], [37, 38], [40, 40]], [[14, 18], [25, 29], [36, 40], [42, 43]], [[14, 19], [26, 29], [38, 40], [42, 44]],
  [[15, 19], [26, 29], [31, 31]], [[15, 18], [26, 29], [30, 30], [41, 44]], [[16, 18], [26, 28], [39, 45]], [[16, 17], [26, 28], [39, 45]],
  [[16, 17], [42, 44], [46, 47]], [[16, 16], [43, 43], [46, 46]], [[16, 16]], [[16, 17]],
];
/** Projection du planisphère (viewBox 400 × 214). */
export const monde = (lon, lat) => ({ x: Math.round(4 + ((lon + 180) / 7.5) * 8.25), y: Math.round(4 + ((78 - lat) / 6) * 9) });
export const FOND_MONDE = (() => {
  let h = '<rect width="400" height="214" fill="#15252a"/>';
  TERRES.forEach((plages, i) => {
    for (const [a, b] of plages) for (let c = a; c <= b; c++) h += `<rect x="${(1 + c * 8.25).toFixed(1)}" y="${1 + i * 9}" width="6" height="6" rx="3" fill="#2c4547"/>`;
  });
  return h;
})();
// Lieux des destinations (DESTS) et des pays d'origine (« Retour au pays »)
export const LONLAT = {
  barcelone: [2.2, 41.4], marrakech: [-8, 31.6], mykonos: [25.3, 37.4], dubai: [55.3, 25.2], bali: [115.2, -8.4], phuket: [98.4, 7.9],
  rio: [-43.2, -22.9], newyork: [-74, 40.7], tokyo: [139.7, 35.7], bruxelles: [8.5, 53.5], paris: [2.3, 48.9],
  Algérie: [3, 36.7], Maroc: [-7, 33.6], Tunisie: [10.2, 36.8], Sénégal: [-17.4, 14.7], Mali: [-8, 12.6], 'Côte d’Ivoire': [-4, 5.3], Guinée: [-13.7, 9.6],
  Cameroun: [11.5, 3.9], Congo: [15.3, -4.3], 'RD Congo': [21, -4.4], Gabon: [9.4, 0.4], Guadeloupe: [-61.5, 16.2], Martinique: [-61, 14.6],
  Portugal: [-9.1, 38.7], Turquie: [29, 41], Vietnam: [105.8, 21], Chine: [116.4, 39.9], Cambodge: [104.9, 11.6], Roumanie: [26.1, 44.4],
  Pologne: [21, 52.2], Ukraine: [30.5, 50.4], Colombie: [-74.1, 4.7], Brésil: [-47.9, -15.8], Pérou: [-77, -12],
};

// ---------- Carte de France (déménagement) ----------
/** Projection de la France (viewBox 300 × 320). */
export const france = (lon, lat) => ({ x: Math.round(24 + (lon + 5) * 18.6), y: Math.round(36 + (51.4 - lat) * 27) });
const CONTOUR = [[-1.8, 43.4], [-1.2, 46.2], [-2.2, 47.1], [-4.7, 48.1], [-4.6, 48.6], [-1.6, 48.7], [-1.3, 49.6], [0.1, 49.5], [1.6, 50.9], [2.5, 51.1], [4.2, 50], [5.9, 49.5], [8.2, 49], [7.6, 47.6], [6.1, 46.2], [7, 45.9], [6.6, 45.1], [7.5, 43.8], [6, 43.1], [4.6, 43.4], [3.1, 43.1], [3.1, 42.4], [-0.3, 42.8]];
const CORSE = [[9.4, 43], [9.6, 42.2], [9.2, 41.4], [8.6, 41.9], [8.7, 42.6]];
const trace = (pts) => pts.map(([lo, la], i) => { const p = france(lo, la); return `${i ? 'L' : 'M'}${p.x} ${p.y}`; }).join(' ') + 'Z';
export const FOND_FRANCE = `<rect width="300" height="320" fill="#15252a"/><path d="${trace(CONTOUR)}" fill="#22383c" stroke="#3d5a58" stroke-width="2" stroke-linejoin="round"/><path d="${trace(CORSE)}" fill="#22383c" stroke="#3d5a58" stroke-width="2" stroke-linejoin="round"/>`;
export const VILLES_FR = {
  Paris: { ll: [2.35, 48.85], desc: 'La capitale : tout est plus grand, plus cher, plus rapide.' },
  Marseille: { ll: [5.37, 43.3], desc: 'Le port, la mer, les quartiers nord et un accent qui ne pardonne pas.' },
  Lyon: { ll: [4.83, 45.76], desc: 'Bouchons, quais du Rhône et bonne vie bourgeoise.' },
  Lille: { ll: [3.06, 50.63], desc: 'Le Nord chaleureux, la braderie et la Belgique à côté.' },
  Toulouse: { ll: [1.44, 43.6], etiq: 'g', desc: 'La ville rose : étudiants, aéronautique et rugby.' },
  Nice: { ll: [7.26, 43.7], desc: 'Promenade des Anglais, soleil toute l’année et loyers salés.' },
  Bordeaux: { ll: [-0.58, 44.84], desc: 'Pierre blonde, vin et océan à une heure.' },
  Nantes: { ll: [-1.55, 47.22], desc: 'Verte, créative, tranquille. La Loire jusqu’à la mer.' },
  Strasbourg: { ll: [7.75, 48.58], desc: 'Capitale européenne, marché de Noël et colombages.' },
  Montpellier: { ll: [3.88, 43.61], etiq: 'bg', desc: 'Jeune, ensoleillée, la mer au bout du tram.' },
};
