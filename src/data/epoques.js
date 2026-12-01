// v0.16 « Historical Life » : naître entre 1950 et aujourd'hui. Ce qui existe selon l'année,
// le téléphone de chaque époque et quelques grands repères historiques.
// Les montants restent en euros d'aujourd'hui (pas d'inflation ni de francs) pour garder l'équilibrage.

export const ANNEE_ACTUELLE = 2026;
export const ANNEES_NAISSANCE = [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2026];

// Première année où un élément existe (ce qui n'est pas listé existe depuis toujours)
export const DEPUIS = {
  metier: { influenceur: 2008, rappeur: 1984, artiste: 1980, developpeur: 1968 },
  activite: { video: 2006, son: 1984 },
  bien: { electrique: 2011, collection: 1992, scooter: 1960 },
  loisir: { jeux: 1980 },
  app: { insta: 2010, banque: 2009, immo: 2008, emploi: 2005, rencontres: 2012, mail: 1998, sante: 2014 },
  ev: {
    club_sport: 1998, soiree_ado: 2012, crypto: 2013, startup: 1996, escroc_offre: 2000, buzz: 2006, placement: 2014,
    sdf_musique: 2008, paris_sportifs: 2010, symptome: 2000, municipales: 2008, biz_bad_buzz: 2008, faux_projet_crypto: 2016,
  },
};

// Le téléphone selon l'époque
export const ERES = [
  { id: 'fixe', jusqua: 1994, nom: 'Téléphone et courrier', reseau: '', noms: { messages: 'Appels et lettres', contacts: 'Répertoire', actus: 'Journal' } },
  { id: 'portable', jusqua: 2006, nom: 'Téléphone portable', reseau: 'GSM', noms: { messages: 'SMS', contacts: 'Répertoire', actus: 'Infos' } },
  { id: 'smartphone', jusqua: 9999, nom: 'Smartphone', reseau: null, noms: {} },
];
export const reseauDe = (annee) => (annee < 2008 ? 'GSM' : annee < 2013 ? '3G' : annee < 2021 ? '4G' : '5G');

// Repères historiques (faits largement connus, ton neutre). Certains infléchissent l'économie.
export const HISTOIRE = [
  [1958, 'La Ve République est proclamée.'],
  [1962, 'Fin de la guerre d’Algérie.'],
  [1968, 'Mai 68 : grèves et manifestations dans toute la France.'],
  [1969, 'Un homme marche sur la Lune pour la première fois.'],
  [1973, 'Premier choc pétrolier : les prix de l’essence s’envolent.', 'recession'],
  [1979, 'Second choc pétrolier.', 'recession'],
  [1981, 'Mise en service du TGV. La peine de mort est abolie en France.'],
  [1989, 'Chute du mur de Berlin.'],
  [1994, 'Ouverture du tunnel sous la Manche.'],
  [1998, 'La France est championne du monde de football.', 'croissance'],
  [2000, 'Passage à l’an 2000 : la bulle internet est à son sommet.', 'boom'],
  [2002, 'L’euro remplace le franc dans les porte-monnaie.'],
  [2007, 'Les premiers smartphones tactiles arrivent.'],
  [2008, 'Crise financière mondiale : les marchés s’effondrent.', 'krach'],
  [2018, 'La France est de nouveau championne du monde de football.'],
  [2020, 'Pandémie mondiale : la France est confinée.', 'recession'],
  [2024, 'Paris accueille les Jeux olympiques.'],
];
