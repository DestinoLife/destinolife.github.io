import { OUTFITS } from '../../data/look.js';

// Catalogue des personnages modélisés (glTF), activés pour les joueurs depuis la V2.1.7 (corps MPFB optimisés).
// Le réglage « Personnages : simples » ou l'adresse ?perso3d=off gardent les personnages procéduraux. Chaque
// entrée doit être inscrite au registre des assets (docs/v2/ASSET_REGISTRY.md) avec sa licence.
//
// Forme d'une entrée : { url, genres: ['f'|'h'], ages: [min, max] }
//   url   : chemin relatif à public/ (ex. '3d/personnages/adulte_f.glb') ; {genre} est remplacé par f ou h,
//           {tenue} par la coupe 3D de sa tenue (coupe3d)
//   genres, ages : à qui ce corps convient
//   coupes : coupes modélisées pour ce corps (toutes par défaut) ; les autres prennent la plus proche
//   coiffures, coiffureRepli : coiffures modélisées ; une coiffure absente prend coiffureRepli (bébés : duvet)
// Une entrée peut aussi être une liste d'entrées (une par classe d'âge, V2.1.6) : la première qui convient gagne.
const COIFFURES = ['court', 'fade', 'boucles', 'afro', 'long', 'queue', 'tresses', 'chignon', 'rase', 'foulard'];

// Modèles de test, choisis par l'adresse : ?perso3d=mannequin (chaîne complète), ?perso3d=echec (repli),
// ?perso3d=mpfb (corps MPFB, les mêmes que pour les joueurs)
export const TESTS = {
  mannequin: { url: '3d/test/mannequin.glb', genres: ['f', 'h'], ages: [16, 120] },
  echec: { url: '3d/test/introuvable.glb', genres: ['f', 'h'], ages: [16, 120] },
  // Corps de base MPFB (tools/blender/creer_base_mpfb.py, tools/blender/variantes.sh), un par classe d'âge
  // (V2.1.6) : chaque classe a son squelette, donc ses propres coiffures
  mpfb: [
    { classe: 'bebe', url: '3d/personnages/bebe_{genre}.glb', genres: ['f', 'h'], ages: [0, 2],
      coiffure: '3d/personnages/coiffures/bebe_{genre}_{coiffure}.glb', coiffures: ['rase'], coiffureRepli: 'rase' },
    { classe: 'enfant', url: '3d/personnages/enfant_{genre}_{tenue}.glb', genres: ['f', 'h'], ages: [3, 10], coupes: ['tshirt', 'short', 'manches'],
      coiffure: '3d/personnages/coiffures/enfant_{genre}_{coiffure}.glb', coiffures: COIFFURES },
    { classe: 'ado', url: '3d/personnages/ado_{genre}_{tenue}.glb', genres: ['f', 'h'], ages: [11, 15], coupes: ['tshirt', 'short', 'manches'],
      coiffure: '3d/personnages/coiffures/ado_{genre}_{coiffure}.glb', coiffures: COIFFURES },
    {
      classe: 'adulte',
      // Une coupe par silhouette de vêtement (V2.1.4), couleurs de la tenue appliquées par le jeu ; le corps
      // vieillit par la clé de forme « vieillesse » (V2.1.6)
      url: '3d/personnages/adulte_{genre}_{tenue}.glb', genres: ['f', 'h'], ages: [16, 130],
      // Coiffures à part (V2.1.3), rattachées au squelette du corps : une par coiffure du jeu (HAIRSTYLES)
      coiffure: '3d/personnages/coiffures/{genre}_{coiffure}.glb', coiffures: COIFFURES,
      // Barbes (BEARDS), personnages masculins
      barbe: '3d/personnages/barbes/{genre}_{barbe}.glb',
      barbes: ['trois', 'barbe', 'moustache', 'bouc'],
    },
  ],
};

export const MODELES = TESTS.mpfb;

// Coupe la plus proche quand un corps n'a pas toutes les coupes (enfants, ados)
const COUPE_REPLI = { chemise: 'manches', veste: 'manches', costume: 'manches', salopette: 'tshirt' };
export const coupePour = (m, coupe) => (!m.coupes || m.coupes.includes(coupe) ? coupe : COUPE_REPLI[coupe] || m.coupes[0]);

// Vieillesse (V2.1.6) : influence de la clé « vieillesse » (0 avant 50 ans, pleine vers 84 ans)
export function vieillesse(age) {
  const t = Math.max(0, Math.min(1, ((age ?? 30) - 50) / 34));
  return t * t * (3 - 2 * t);
}

// Tenue du personnage : celle de son métier ou de la scène (def.outfit), sinon son style, puis les couleurs
// propres au passant (def.tenue)
export const tenueDe = (def) => ({ ...(OUTFITS[def.outfit] || OUTFITS[def.look?.style] || OUTFITS.casual), ...(def.tenue || {}) });

// Coupe 3D d'une tenue (OUTFITS) : la silhouette de vêtement la plus proche parmi celles modélisées
// (tools/blender/variantes.sh) ; les couleurs (haut, bas, chemise, cravate, chaussures) viennent de la tenue
export const COUPES = ['tshirt', 'short', 'manches', 'chemise', 'veste', 'costume', 'salopette'];
export function coupe3d(O) {
  switch (O.type) {
    case 'hoodie': return 'manches';
    case 'blazer': return 'costume';
    case 'uniforme': return 'chemise';
    case 'gilet': return 'salopette';
    case 'blouse': case 'manteau': return 'veste';
    default: return O.bas === 'short' ? 'short' : 'tshirt';
  }
}

// Accessoires du personnage pour ce modèle (chemins relatifs à public/) : coiffure selon look.coiffure
// (« chauve » : aucune), barbe selon look.barbe
export function accessoiresPour(m, def) {
  const res = [], barbe = def.look?.barbe;
  let coif = def.look?.coiffure;
  if (m?.coiffureRepli && coif && coif !== 'chauve' && !m.coiffures.includes(coif)) coif = m.coiffureRepli;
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
  if (TESTS[mode]) return [TESTS[mode]].flat().find(convient) || null;
  return MODELES.find(convient) || null;
}
