// Catalogue des personnages modélisés (glTF). Vide tant que la V2.1.1 n'a pas livré de corps : tout le
// monde reste procédural et aucun fichier n'est téléchargé. Chaque entrée doit être inscrite au registre
// des assets (docs/v2/ASSET_REGISTRY.md) avec sa licence.
//
// Forme d'une entrée : { url, genres: ['f'|'h'], ages: [min, max] }
//   url   : chemin relatif à public/ (ex. '3d/personnages/adulte_f.glb') ; {genre} est remplacé par f ou h,
//           {style} par le style vestimentaire du personnage (casual, chic, sport, street ; casual par défaut)
//   genres, ages : à qui ce corps convient (les enfants gardent le corps procédural jusqu'à la V2.1.6)
export const MODELES = [];

// Modèles de test, choisis par l'adresse : ?perso3d=mannequin (chaîne complète), ?perso3d=echec (repli),
// ?perso3d=mpfb (corps MPFB en cours de validation)
export const TESTS = {
  mannequin: { url: '3d/test/mannequin.glb', genres: ['f', 'h'], ages: [16, 120] },
  echec: { url: '3d/test/introuvable.glb', genres: ['f', 'h'], ages: [16, 120] },
  // Corps de base MPFB (tools/blender/creer_base_mpfb.py), avant validation artistique
  mpfb: {
    url: '3d/personnages/adulte_{genre}_{style}.glb', genres: ['f', 'h'], ages: [16, 120],
    // Coiffures à part (V2.1.3), rattachées au squelette du corps : une par coiffure du jeu (HAIRSTYLES)
    coiffure: '3d/personnages/coiffures/{genre}_{coiffure}.glb',
    coiffures: ['court', 'fade', 'boucles', 'afro', 'long', 'queue', 'tresses', 'chignon', 'rase', 'foulard'],
    // Barbes (BEARDS), personnages masculins
    barbe: '3d/personnages/barbes/{genre}_{barbe}.glb',
    barbes: ['trois', 'barbe', 'moustache', 'bouc'],
  },
};

// Accessoires du personnage pour ce modèle (chemins relatifs à public/) : coiffure selon look.coiffure
// (« chauve » : aucune), barbe selon look.barbe
export function accessoiresPour(m, def) {
  const res = [], coif = def.look?.coiffure, barbe = def.look?.barbe;
  const remplir = (u) => u.replace('{genre}', def.genre).replace('{coiffure}', coif).replace('{barbe}', barbe);
  if (m?.coiffure && m.coiffures.includes(coif) && (coif !== 'foulard' || def.genre === 'f')) res.push(remplir(m.coiffure));
  if (m?.barbe && def.genre === 'h' && m.barbes.includes(barbe)) res.push(remplir(m.barbe));
  return res;
}

// Mode demandé par l'adresse : 'off' force le procédural, un nom de TESTS force ce modèle
export function modeDemande() {
  try { return new URLSearchParams(location.search).get('perso3d'); } catch { return null; }
}

export function modelePour(def, mode = modeDemande()) {
  if (mode === 'off') return null;
  const age = def.age ?? 30;
  const convient = (m) => m.genres.includes(def.genre) && age >= m.ages[0] && age <= m.ages[1];
  if (TESTS[mode]) return convient(TESTS[mode]) ? TESTS[mode] : null;
  return MODELES.find(convient) || null;
}
