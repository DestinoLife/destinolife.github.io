import { rand } from '../engine/hitman.js';
import { pick, chance, rnd } from '../engine/rng.js';
import { ORIGINES } from './identity.js';

export const SKINS = ['#f4d6c2', '#eabf9f', '#d9a782', '#c78e64', '#ab734a', '#8c5836', '#6c4228', '#4a2c1b'];
// Teintes de l'éditeur : les 8 de base (indices utilisés par les origines) et leurs intermédiaires
export const PEAUX = ['#fbe6d8', '#f4d6c2', '#efcbb0', '#eabf9f', '#e2b08c', '#d9a782', '#c78e64', '#b97f57', '#ab734a', '#9a6240', '#8c5836', '#6c4228', '#573422', '#4a2c1b', '#382016'];
export const HAIR_COLORS = [
  ['#0e0907', 'Noir'], ['#2b1b11', 'Brun'], ['#5b3a22', 'Châtain'], ['#8c5c33', 'Châtain clair'], ['#c49a62', 'Blond foncé'],
  ['#e3c88a', 'Blond'], ['#a8461f', 'Roux'], ['#b9b9c2', 'Gris'], ['#6d4bd1', 'Violet'], ['#d8467a', 'Rose'],
  ['#3d2317', 'Chocolat'], ['#7a3b22', 'Auburn'], ['#f1e2bd', 'Platine'], ['#8e1f2f', 'Bordeaux'], ['#1f4f8f', 'Bleu'], ['#2f7d6b', 'Vert'], ['#d9662b', 'Cuivre'],
];
// Couleurs que l'on peut avoir à la naissance ; les autres sont des teintures (dès 14 ans)
export const CHEVEUX_NATURELS = ['#0e0907', '#2b1b11', '#3d2317', '#5b3a22', '#8c5c33', '#c49a62', '#e3c88a', '#a8461f', '#7a3b22'];
export const EYES = [['#3b2414', 'Marron'], ['#6b4a22', 'Noisette'], ['#2f6b3f', 'Vert'], ['#2f5f9e', 'Bleu'], ['#5f6b75', 'Gris'], ['#140d09', 'Noir'], ['#a8742c', 'Ambre'], ['#6fa3c7', 'Bleu clair']];
// Coiffures : [id, nom, famille, âge minimum]
export const FAMILLES_COIFFURES = [['court', 'Courts'], ['boucle', 'Bouclés et afro'], ['milong', 'Mi-longs'], ['long', 'Longs'], ['attache', 'Attachés'], ['autre', 'Autres']];
export const HAIRSTYLES = [
  ['court', 'Court', 'court', 0], ['texture', 'Texturé', 'court', 0], ['fade', 'Dégradé', 'court', 4], ['raie', 'Raie sur le côté', 'court', 0], ['brosse', 'Brosse', 'court', 0],
  ['plaque', 'Plaqué arrière', 'court', 12], ['undercut', 'Undercut', 'court', 12], ['pointes', 'Pics', 'court', 8], ['crete', 'Crête', 'court', 12], ['rase', 'Rasé', 'court', 0],
  ['waves', 'Waves', 'boucle', 12], ['boucles', 'Bouclé', 'boucle', 0], ['bouclesl', 'Boucles longues', 'boucle', 3], ['miniafro', 'Mini afro', 'boucle', 0], ['afro', 'Afro', 'boucle', 2], ['hitop', 'Hi-top', 'boucle', 10],
  ['vanilles', 'Vanilles', 'boucle', 3], ['locks', 'Locks', 'boucle', 6], ['nattes', 'Nattes collées', 'boucle', 3], ['tresses', 'Longues tresses', 'boucle', 3],
  ['pixie', 'Pixie', 'milong', 3], ['rideau', 'Rideau', 'milong', 6], ['carre', 'Carré', 'milong', 2], ['frange', 'Carré à frange', 'milong', 2], ['milong', 'Mi-long', 'milong', 2], ['mulet', 'Mulet', 'milong', 8],
  ['long', 'Long ondulé', 'long', 2], ['lisse', 'Long lisse', 'long', 2], ['longfrange', 'Long à frange', 'long', 2], ['demiqueue', 'Demi-queue', 'long', 3],
  ['queue', 'Queue-de-cheval', 'attache', 2], ['queuebasse', 'Queue basse', 'attache', 3], ['chignon', 'Chignon', 'attache', 3], ['macarons', 'Deux macarons', 'attache', 2], ['natte', 'Tresse sur l’épaule', 'attache', 4], ['samourai', 'Chignon court', 'attache', 14],
  ['degarni', 'Dégarni', 'autre', 30], ['chauve', 'Chauve', 'autre', 18], ['foulard', 'Foulard', 'autre', 10],
];
export const BEARDS = [['none', 'Aucune'], ['trois', '3 jours'], ['courte', 'Courte'], ['barbe', 'Pleine'], ['longue', 'Longue'], ['moustache', 'Moustache'], ['guidon', 'Guidon'], ['bouc', 'Bouc'], ['anneau', 'Bouc complet'], ['collier', 'Collier']];
export const BUILDS = [['mince', 'Mince', 0.9], ['normal', 'Normal', 1], ['athletique', 'Athlétique', 1.06], ['costaud', 'Costaud', 1.14], ['rond', 'Rond', 1.2]];
export const STYLES = [['street', 'Street'], ['casual', 'Casual'], ['chic', 'Chic'], ['sport', 'Sport']];
// Traits du visage (2D)
export const VISAGES = [['ovale', 'Ovale'], ['rond', 'Rond'], ['carre', 'Carré'], ['coeur', 'Cœur'], ['long', 'Allongé']];
export const FORMES_YEUX = [['amande', 'Amande'], ['rond', 'Ronds'], ['etire', 'Étirés'], ['tombant', 'Tombants'], ['lourd', 'Paupière lourde']];
export const FORMES_NEZ = [['droit', 'Droit'], ['fin', 'Fin'], ['large', 'Large'], ['retrousse', 'Retroussé'], ['busque', 'Busqué']];
export const FORMES_BOUCHE = [['moyenne', 'Moyenne'], ['fine', 'Fine'], ['pulpeuse', 'Pulpeuse'], ['large', 'Large']];
export const SOURCILS = [['naturel', 'Naturels'], ['fin', 'Fins'], ['epais', 'Épais'], ['droit', 'Droits'], ['arque', 'Arqués']];
export const DETAILS_PEAU = [['rousseur', 'Taches de rousseur', 4], ['grain', 'Grain de beauté', 4], ['fossettes', 'Fossettes', 2], ['vitiligo', 'Vitiligo', 4], ['cicatrice_sourcil', 'Cicatrice au sourcil', 8], ['cicatrice_joue', 'Cicatrice à la joue', 12]];
export const MAQUILLAGES = [['aucun', 'Aucun'], ['naturel', 'Naturel'], ['liner', 'Eye-liner'], ['smoky', 'Smoky'], ['glam', 'Glamour']];
export const ROUGES = ['#b23a48', '#8e1f2f', '#c8543f', '#d9778a', '#7a3b46', '#e05a7a'];
// Accessoires : [id, nom, emplacement, âge minimum]. Un seul sur les yeux, la tête et le cou.
export const ACCS = [
  ['lunettes', 'Lunettes', 'yeux', 3], ['rondes', 'Lunettes rondes', 'yeux', 3], ['papillon', 'Papillon', 'yeux', 12], ['soleil', 'Lunettes de soleil', 'yeux', 3], ['aviateur', 'Aviateur', 'yeux', 14],
  ['casquette', 'Casquette', 'tete', 2], ['casquette_envers', 'Casquette à l’envers', 'tete', 6], ['bonnet', 'Bonnet', 'tete', 2], ['bob', 'Bob', 'tete', 2], ['chapeau', 'Chapeau', 'tete', 14], ['bandeau', 'Bandeau', 'tete', 4], ['casque', 'Casque audio', 'tete', 10],
  ['boucles', 'Clous d’oreilles', 'bijou', 6], ['creoles', 'Créoles', 'bijou', 12], ['chaine', 'Chaîne en or', 'bijou', 12], ['pendentif', 'Pendentif', 'bijou', 8], ['perles', 'Collier de perles', 'bijou', 16], ['montre', 'Montre', 'bijou', 8], ['bracelets', 'Bracelets', 'bijou', 6],
  ['echarpe', 'Écharpe', 'cou', 3],
  ['p_nez', 'Anneau au nez', 'piercing', 16], ['p_septum', 'Septum', 'piercing', 16], ['p_sourcil', 'Arcade', 'piercing', 16], ['p_levre', 'Lèvre', 'piercing', 16],
];
export const TATOUAGES = [['cou', 'Cou'], ['visage', 'Visage'], ['mains', 'Mains'], ['bras_g', 'Manche gauche'], ['bras_d', 'Manche droite'], ['avantbras', 'Avant-bras']];
// Vêtements : [id, nom, âge minimum]
export const HAUTS = [['tshirt', 'T-shirt', 0], ['manches', 'Manches longues', 0], ['debardeur', 'Débardeur', 4], ['polo', 'Polo', 3], ['chemise', 'Chemise', 3], ['pull', 'Pull', 0], ['colroule', 'Col roulé', 3], ['sweat', 'Sweat', 0], ['hoodie', 'Hoodie', 2], ['crop', 'Crop top', 16], ['raye', 'Marinière', 0], ['robe', 'Robe', 0], ['robelongue', 'Robe longue', 14]];
export const VESTES = [['aucune', 'Aucune', 0], ['bomber', 'Bomber', 4], ['cuir', 'Perfecto', 14], ['jean', 'Veste en jean', 3], ['blazer', 'Blazer', 12], ['manteau', 'Manteau', 3], ['doudoune', 'Doudoune', 2], ['surchemise', 'Surchemise', 8]];
export const BAS = [['jean', 'Jean', 0], ['slim', 'Slim', 10], ['large', 'Pantalon large', 8], ['chino', 'Chino', 3], ['costume', 'Pantalon de costume', 10], ['jogging', 'Jogging', 0], ['cargo', 'Cargo', 6], ['short', 'Short', 0], ['jupe', 'Jupe', 2], ['jupelongue', 'Jupe longue', 6]];
export const PIEDS = [['baskets', 'Baskets', 0], ['montantes', 'Montantes', 2], ['ville', 'Chaussures de ville', 10], ['bottines', 'Bottines', 6], ['talons', 'Talons', 16], ['claquettes', 'Claquettes', 4]];
export const COULEURS_TISSU = ['#f2ece0', '#d8cbb5', '#b98a5a', '#7a4e2d', '#b8503f', '#7a2436', '#d98a4a', '#e0b64c', '#7d8f5a', '#3c5a56', '#2f6b5b', '#7fa3bd', '#39496f', '#232a44', '#6d5a9c', '#c98aa0', '#8b8791', '#4a4750', '#1b1a20'];
export const AGES_LOOK = { barbe: 17, maquillage: 14, teinture: 14, tatouage: 18 };

// Forme du visage et du corps (V2.1.5) : curseurs de l'éditeur, de -1 à 1 (0 = moyenne). En 3D, des clés de
// forme du modèle (formeNez…) et l'échelle (taille) ; en 2D, le dessin du visage les suit aussi.
export const FORMES = [['taille', 'Taille'], ['nez', 'Nez'], ['machoire', 'Mâchoire'], ['levres', 'Lèvres'], ['joues', 'Joues'], ['yeux', 'Yeux'], ['ecart', 'Écart des yeux']];
export const formeNeutre = () => ({ taille: 0, nez: 0, machoire: 0, levres: 0, joues: 0, yeux: 0, ecart: 0 });
const borne = (x) => Math.round(Math.max(-1, Math.min(1, x)) * 10) / 10 || 0; // sans « -0 »
// Aléatoire cohérent : centré sur la moyenne, les extrêmes restent rares
export const randomForme = () => Object.fromEntries(FORMES.map(([k]) => [k, borne((rand() + rand() - 1) * 0.9)]));
export const formeDe = (look) => ({ ...formeNeutre(), ...(look?.forme || {}) });
export const FOULARDS = ['#4b3a78', '#1f2a44', '#7a2f45', '#2f5a4f', '#c9b9a6'];

// Tenues : type de haut, couleurs, bas. Choisies selon le style, le métier ou la situation.
// Ces champs servent à la 3D ; PIECES décrit les mêmes tenues pour le dessin 2D.
export const OUTFITS = {
  street: { type: 'hoodie', top: '#43434f', bas: 'jogging', basC: '#272a36', shoes: '#f2f2f5', accent: '#ff4f7b' },
  casual: { type: 'tshirt', top: '#3e6fc4', bas: 'jean', basC: '#34497d', shoes: '#ececf2' },
  chic: { type: 'blazer', top: '#283049', shirt: '#f3f3f7', tie: '#8e1d3a', bas: 'costume', basC: '#1f2538', shoes: '#16161a' },
  sport: { type: 'tshirt', top: '#e8e8ee', bas: 'jogging', basC: '#1f2230', shoes: '#ff4f7b', accent: '#1f2230' },
  luxe: { type: 'blazer', top: '#ece5d8', shirt: '#151515', tie: null, bas: 'costume', basC: '#ece5d8', shoes: '#7a4e25', gold: true },
  rap: { type: 'hoodie', top: '#141419', bas: 'jogging', basC: '#121216', shoes: '#f4f4f4', accent: '#ffd36e', chain: true },
  police: { type: 'uniforme', top: '#1d2947', shirt: '#9fb8d8', tie: '#111827', bas: 'costume', basC: '#18213b', shoes: '#0d0d10', cap: '#1d2947' },
  militaire: { type: 'uniforme', top: '#56603f', shirt: '#56603f', tie: null, bas: 'costume', basC: '#4a5236', shoes: '#2a2418', beret: '#2c6b3f' },
  prison: { type: 'tshirt', top: '#ef7a2f', bas: 'jogging', basC: '#e06d24', shoes: '#d8d8d8' },
  ouvrier: { type: 'gilet', top: '#5b6b7a', vest: '#ffd21f', bas: 'jean', basC: '#465679', shoes: '#6b4a2a' },
  medical: { type: 'blouse', top: '#f3f6fb', bas: 'costume', basC: '#7fb3c6', shoes: '#f3f3f3' },
  sdf: { type: 'manteau', top: '#5f4b3d', bas: 'jean', basC: '#45454d', shoes: '#3a3028' },
  foot: { type: 'jersey', top: '#d7263d', num: '10', numC: '#ffffff', bas: 'short', basC: '#ffffff', shoes: '#1d1d1d' },
  basket: { type: 'tank', top: '#1f4fd1', num: '23', numC: '#ffffff', bas: 'short', basC: '#1f4fd1', shoes: '#f2f2f2' },
  boxe: { type: 'tank', top: '#b3132f', bas: 'short', basC: '#b3132f', shoes: '#111111' },
  plage: { type: 'tshirt', top: '#ff9f5a', bas: 'short', basC: '#2a7fd0', shoes: '#f2f2f2' },
  garde: { type: 'blazer', top: '#111216', shirt: '#f2f2f2', tie: '#111216', bas: 'costume', basC: '#111216', shoes: '#0a0a0a' },
  bebe: { type: 'tshirt', top: '#8fc7ff', bas: 'jean', basC: '#6d87c9', shoes: '#ffffff' },
};
export const PIECES = {
  luxe: { haut: 'chemise', hautC: '#1b1a20', veste: 'blazer', vesteC: '#e6dccb', bas: 'costume', basC: '#e6dccb', pieds: 'ville', piedsC: '#7a4e2d', or: true },
  rap: { haut: 'hoodie', hautC: '#1b1a20', veste: 'doudoune', vesteC: '#2f2b38', bas: 'jogging', basC: '#1f1d25', pieds: 'baskets', piedsC: '#f2ece0', chaine: true },
  police: { haut: 'chemise', hautC: '#9fb8d8', veste: 'uniforme', vesteC: '#1d2947', bas: 'costume', basC: '#18213b', pieds: 'bottines', piedsC: '#15151a', cravate: '#111827', tete: 'police' },
  militaire: { haut: 'tshirt', hautC: '#4a5236', veste: 'treillis', vesteC: '#5f6a45', bas: 'cargo', basC: '#56603f', pieds: 'bottines', piedsC: '#2a2418', tete: 'beret' },
  prison: { haut: 'sweat', hautC: '#d9702f', veste: 'aucune', bas: 'jogging', basC: '#cc6528', pieds: 'claquettes', piedsC: '#e6e0d6', matricule: true },
  ouvrier: { haut: 'manches', hautC: '#4d5d70', veste: 'gilethv', vesteC: '#f0b429', bas: 'cargo', basC: '#465063', pieds: 'bottines', piedsC: '#7a5230', tete: 'chantier' },
  medical: { haut: 'tunique', hautC: '#6fa3b5', veste: 'blouse', vesteC: '#f5f3ee', bas: 'chino', basC: '#6fa3b5', pieds: 'baskets', piedsC: '#f2ece0', stetho: true },
  sdf: { haut: 'pull', hautC: '#6b5f52', veste: 'manteau', vesteC: '#54463b', bas: 'jean', basC: '#4a4a52', pieds: 'bottines', piedsC: '#3a3028', tete: 'bonnet', use: true },
  foot: { haut: 'maillot', hautC: '#c22a3a', num: '10', veste: 'aucune', bas: 'short', basC: '#f2ece0', pieds: 'baskets', piedsC: '#1d1d1d', chaussettes: '#c22a3a' },
  basket: { haut: 'debardeur', hautC: '#2450b8', num: '23', veste: 'aucune', bas: 'short', basC: '#2450b8', pieds: 'montantes', piedsC: '#f2ece0' },
  boxe: { haut: 'debardeur', hautC: '#9c2335', veste: 'aucune', bas: 'short', basC: '#9c2335', pieds: 'montantes', piedsC: '#1b1a20' },
  plage: { haut: 'hawai', hautC: '#e07a4f', veste: 'aucune', bas: 'short', basC: '#2f7fa8', pieds: 'claquettes', piedsC: '#d8cbb5' },
  garde: { haut: 'chemise', hautC: '#f2ece0', veste: 'blazer', vesteC: '#17171c', bas: 'costume', basC: '#17171c', pieds: 'ville', piedsC: '#0d0d10', cravate: '#17171c', oreillette: true },
  bebe: { haut: 'tshirt', hautC: '#e0a53f', veste: 'aucune', bas: 'jogging', basC: '#9fb7c9', pieds: 'baskets', piedsC: '#f2ece0' },
};

// Tenues de départ par style : plusieurs par genre, pour que les gens ne s'habillent pas tous pareil
const T = (haut, hautC, veste, vesteC, bas, basC, pieds, piedsC) => ({ haut, hautC, veste, vesteC, bas, basC, pieds, piedsC });
const TENUES = {
  casual: {
    h: [T('manches', '#3c5a56', 'aucune', '#39496f', 'jean', '#39496f', 'baskets', '#f2ece0'), T('tshirt', '#f2ece0', 'surchemise', '#7d8f5a', 'chino', '#b98a5a', 'baskets', '#f2ece0'), T('tshirt', '#b8503f', 'jean', '#4f6a8f', 'jean', '#232a44', 'montantes', '#f2ece0'), T('polo', '#7fa3bd', 'aucune', '#39496f', 'chino', '#d8cbb5', 'baskets', '#f2ece0'), T('pull', '#b98a5a', 'aucune', '#39496f', 'jean', '#232a44', 'bottines', '#7a4e2d')],
    f: [T('manches', '#b8503f', 'aucune', '#39496f', 'slim', '#39496f', 'baskets', '#f2ece0'), T('tshirt', '#f2ece0', 'jean', '#7fa3bd', 'jupe', '#7a2436', 'montantes', '#f2ece0'), T('robe', '#3c5a56', 'aucune', '#39496f', 'jean', '#39496f', 'bottines', '#7a4e2d'), T('raye', '#f2ece0', 'aucune', '#39496f', 'large', '#39496f', 'baskets', '#f2ece0'), T('colroule', '#d98a4a', 'aucune', '#39496f', 'slim', '#1b1a20', 'bottines', '#7a4e2d')],
  },
  street: {
    h: [T('hoodie', '#4a4750', 'aucune', '#1b1a20', 'jogging', '#232a44', 'baskets', '#f2ece0'), T('tshirt', '#1b1a20', 'bomber', '#7d8f5a', 'cargo', '#4a4750', 'montantes', '#f2ece0'), T('sweat', '#7a2436', 'aucune', '#1b1a20', 'large', '#232a44', 'baskets', '#f2ece0')],
    f: [T('crop', '#1b1a20', 'bomber', '#6d5a9c', 'cargo', '#7d8f5a', 'baskets', '#f2ece0'), T('hoodie', '#c98aa0', 'aucune', '#1b1a20', 'jogging', '#4a4750', 'montantes', '#f2ece0'), T('tshirt', '#f2ece0', 'cuir', '#1b1a20', 'large', '#232a44', 'montantes', '#1b1a20')],
  },
  chic: {
    h: [T('chemise', '#f2ece0', 'blazer', '#232a44', 'costume', '#232a44', 'ville', '#7a4e2d'), T('colroule', '#1b1a20', 'blazer', '#7a4e2d', 'costume', '#4a4750', 'ville', '#1b1a20'), T('chemise', '#7fa3bd', 'manteau', '#b98a5a', 'chino', '#232a44', 'bottines', '#7a4e2d')],
    f: [T('chemise', '#f2ece0', 'blazer', '#7a2436', 'costume', '#1b1a20', 'talons', '#1b1a20'), T('robe', '#7a2436', 'aucune', '#232a44', 'jean', '#232a44', 'talons', '#1b1a20'), T('colroule', '#f2ece0', 'manteau', '#b98a5a', 'jupelongue', '#4a4750', 'bottines', '#7a4e2d')],
  },
  sport: {
    h: [T('tshirt', '#2f6b5b', 'aucune', '#232a44', 'jogging', '#232a44', 'baskets', '#e0b64c'), T('debardeur', '#f2ece0', 'aucune', '#232a44', 'short', '#232a44', 'baskets', '#b8503f'), T('sweat', '#8b8791', 'aucune', '#232a44', 'jogging', '#4a4750', 'baskets', '#f2ece0')],
    f: [T('debardeur', '#6d5a9c', 'aucune', '#232a44', 'slim', '#1b1a20', 'baskets', '#f2ece0'), T('tshirt', '#d98a4a', 'aucune', '#232a44', 'short', '#232a44', 'baskets', '#f2ece0'), T('sweat', '#c98aa0', 'aucune', '#232a44', 'jogging', '#8b8791', 'baskets', '#f2ece0')],
  },
};
// Tirage stable : la même apparence donne toujours le même résultat (aucun hasard, rien à enregistrer)
const graine = (txt) => {
  let h = 2166136261;
  for (let i = 0; i < txt.length; i++) h = Math.imul(h ^ txt.charCodeAt(i), 16777619);
  return h >>> 0;
};
const dans = (cat, v) => cat.some((x) => x[0] === v);
export const tenueStyle = (style, genre, n = 0) => {
  const l = (TENUES[style] || TENUES.casual)[genre === 'f' ? 'f' : 'h'];
  return { ...l[n % l.length] };
};
/** Apparence complète : les anciennes sauvegardes n'ont que la peau, les cheveux et le style ; le reste en est déduit, toujours pareil. */
export function lookComplet(look, genre) {
  const l = look || {};
  const g = graine([l.peau, l.yeux, l.cheveuxC, l.corpulence, genre, ...Object.values(l.forme || {}).slice(0, 5)].join('|'));
  const d = (cat, v, k) => (dans(cat, v) ? v : cat[Math.floor(g / k) % cat.length][0]);
  return {
    ...l,
    visage: d(VISAGES, l.visage, 1), oeil: d(FORMES_YEUX, l.oeil, 7), nezF: d(FORMES_NEZ, l.nezF, 41), bouche: d(FORMES_BOUCHE, l.bouche, 211), sourcils: d(SOURCILS, l.sourcils, 1009),
    details: Array.isArray(l.details) ? l.details : [], maquillage: dans(MAQUILLAGES, l.maquillage) ? l.maquillage : 'aucun', rouge: l.rouge || ROUGES[0],
    tatouages: Array.isArray(l.tatouages) ? l.tatouages : [], acc: Array.isArray(l.acc) ? l.acc : [],
    tenue: { ...tenueStyle(l.style, genre, Math.floor(g / 5003)), ...(l.tenue || {}) },
    forme: formeDe(l),
  };
}
const ageMin = (cat, id, i) => cat.find((x) => x[0] === id)?.[i] ?? 0;
// Ce qu'un enfant porte à la place d'une pièce d'adulte
const ENFANT = { crop: 'tshirt', robelongue: 'robe', debardeur: 'tshirt', chemise: 'polo', polo: 'tshirt', colroule: 'pull', hoodie: 'sweat', cuir: 'bomber', blazer: 'jean', surchemise: 'jean', bomber: 'doudoune', talons: 'ville', ville: 'montantes', bottines: 'montantes', slim: 'jean', large: 'jean', costume: 'chino', chino: 'jean', cargo: 'jean', jupelongue: 'jupe' };
const piece = (cat, id, age) => {
  let v = dans(cat, id) ? id : cat[0][0];
  for (let i = 0; i < 4 && age < ageMin(cat, v, 2); i++) v = dans(cat, ENFANT[v]) ? ENFANT[v] : cat[0][0];
  return v;
};
// ---------- La tenue du moment : météo et occasion (dessin seulement, la garde-robe ne change pas) ----------
const OCCASIONS = {
  mariage: { h: T('chemise', '#f7f2e8', 'blazer', '#1f2a3a', 'costume', '#1f2a3a', 'ville', '#2a1a12'), f: T('robelongue', '#f6f0e4', 'aucune', '#f6f0e4', 'jupelongue', '#f6f0e4', 'talons', '#e9e0cf') },
  invite: { h: T('chemise', '#f2ece0', 'blazer', '#3c5a56', 'costume', '#3c5a56', 'ville', '#7a4e2d'), f: T('robe', '#2f6b5b', 'aucune', '#2f6b5b', 'jean', '#232a44', 'talons', '#1b1a20') },
  deuil: { h: T('chemise', '#d8d4cc', 'manteau', '#1b1a20', 'costume', '#1b1a20', 'ville', '#0d0d10'), f: T('robe', '#1b1a20', 'manteau', '#232026', 'jean', '#1b1a20', 'ville', '#0d0d10') },
  nuit: { h: T('tshirt', '#c9d3d6', 'aucune', '#4a4750', 'jogging', '#5b6b78', 'claquettes', '#d8cbb5'), f: T('tshirt', '#e6d5c0', 'aucune', '#4a4750', 'jogging', '#6f7f74', 'claquettes', '#d8cbb5') },
};
const CHAUDS = ['manteau', 'doudoune'], LEGERES = ['aucune', 'jean', 'surchemise', 'blazer', 'bomber', 'cuir'], COURTS = ['tshirt', 'debardeur', 'crop', 'polo'], LONGS = ['manches', 'pull', 'colroule', 'sweat', 'hoodie', 'raye'];
/** c : { temp, dehors, occasion }. Renvoie { tenue, acc } adaptés ; sans contexte, rien ne change. */
export function tenueDuMoment(look, genre, age, c) {
  const G = genre === 'f' ? 'f' : 'h';
  let t = { ...look.tenue }, acc = look.acc;
  if (!c) return { tenue: t, acc };
  if (c.occasion === 'sport') t = tenueStyle('sport', G, age % 3);
  else if (OCCASIONS[c.occasion]) t = { ...OCCASIONS[c.occasion][G] };
  const formel = ['mariage', 'invite', 'deuil'].includes(c.occasion);
  if (formel) acc = acc.filter((k) => !['casquette', 'casquette_envers', 'bonnet', 'bob', 'bandeau', 'casque'].includes(k));
  if (c.occasion === 'nuit') acc = acc.filter((k) => ['lunettes', 'rondes'].includes(k) || k.startsWith('p_'));
  if (!formel && c.occasion !== 'nuit' && c.occasion !== 'sport') {
    if (!c.dehors) { if (CHAUDS.includes(t.veste)) t.veste = 'aucune'; }
    else if (c.temp >= 24) {
      if (t.veste !== 'aucune') t.veste = 'aucune';
      if (LONGS.includes(t.haut)) t.haut = 'tshirt';
      if (t.pieds === 'bottines') t.pieds = 'baskets';
      if (c.temp >= 29 && age < 60 && ['jean', 'jogging', 'cargo', 'large'].includes(t.bas)) t.bas = 'short';
      acc = acc.filter((k) => k !== 'echarpe' && k !== 'bonnet');
    } else if (c.temp <= 9) {
      if (LEGERES.includes(t.veste)) {
        if (t.veste === 'aucune' || t.vesteC === t.hautC) t.vesteC = ['#3a4350', '#4b4038', '#3c4a44'][t.hautC ? t.hautC.charCodeAt(2) % 3 : 0];
        t.veste = age < 14 || ['jogging', 'cargo'].includes(t.bas) ? 'doudoune' : 'manteau';
      }
      if (COURTS.includes(t.haut)) t.haut = 'pull';
      if (['short', 'jupe'].includes(t.bas) && t.haut !== 'robe') { t.bas = 'jean'; t.basC = '#39496f'; }
      if (['claquettes', 'talons'].includes(t.pieds)) t.pieds = 'bottines';
      if (c.temp <= 4 && !acc.includes('echarpe')) acc = [...acc, 'echarpe'];
    } else if (c.temp <= 15) {
      if (t.veste === 'aucune' && COURTS.includes(t.haut)) t.haut = 'manches';
      if (t.bas === 'short') { t.bas = 'jean'; t.basC = '#39496f'; }
      if (t.pieds === 'claquettes') t.pieds = 'baskets';
    }
  }
  return { tenue: { ...t, haut: piece(HAUTS, t.haut, age), veste: piece(VESTES, t.veste, age), bas: piece(BAS, t.bas, age), pieds: piece(PIEDS, t.pieds, age) }, acc };
}
export const estNaturelle = (c) => CHEVEUX_NATURELS.includes(c);
const peauFoncee = (l) => parseInt((l.peau || '#eabf9f').slice(1, 3), 16) < 165;
const couleurNaturelle = (l) => (estNaturelle(l.cheveuxC) ? l.cheveuxC : peauFoncee(l) ? '#0e0907' : '#5b3a22');
/** Ce qui se voit à cet âge : ni barbe, ni tatouage, ni piercing, ni maquillage, ni teinture avant l'heure. */
export function lookAge(look, genre, age) {
  const l = lookComplet(look, genre);
  let coiffure = l.coiffure || baseHair(genre);
  if (age < ageMin(HAIRSTYLES, coiffure, 3)) {
    if (genre === 'f' && !['chauve', 'degarni', 'waves', 'crete', 'undercut'].includes(coiffure)) coiffure = age < 2 ? 'court' : 'milong';
    else coiffure = ['chauve', 'waves', 'hitop'].includes(coiffure) ? 'rase' : 'court';
  }
  return {
    ...l, coiffure,
    cheveuxC: age < AGES_LOOK.teinture ? couleurNaturelle(l) : l.cheveuxC,
    barbe: genre === 'f' || age < AGES_LOOK.barbe ? 'none' : l.barbe || 'none',
    maquillage: age < AGES_LOOK.maquillage ? 'aucun' : l.maquillage,
    tatouages: age < AGES_LOOK.tatouage ? [] : l.tatouages,
    details: l.details.filter((k) => age >= ageMin(DETAILS_PEAU, k, 2)),
    acc: l.acc.filter((k) => dans(ACCS, k) && age >= ageMin(ACCS, k, 3)),
    tenue: { ...l.tenue, haut: piece(HAUTS, l.tenue.haut, age), veste: piece(VESTES, l.tenue.veste, age), bas: piece(BAS, l.tenue.bas, age), pieds: piece(PIEDS, l.tenue.pieds, age) },
  };
}
// Coiffures et barbes 2D → modèle 3D le plus proche
const COIF_3D = { texture: 'court', raie: 'court', brosse: 'court', plaque: 'court', pointes: 'court', undercut: 'fade', crete: 'fade', waves: 'rase', bouclesl: 'boucles', miniafro: 'boucles', hitop: 'afro', vanilles: 'boucles', locks: 'tresses', nattes: 'tresses', pixie: 'court', rideau: 'court', carre: 'long', frange: 'long', milong: 'long', mulet: 'court', lisse: 'long', longfrange: 'long', demiqueue: 'long', queuebasse: 'queue', macarons: 'chignon', natte: 'queue', samourai: 'chignon', degarni: 'rase' };
const BARBE_3D = { courte: 'trois', longue: 'barbe', guidon: 'moustache', anneau: 'bouc', collier: 'trois' };
export const look3d = (look) => (look ? { ...look, coiffure: COIF_3D[look.coiffure] || look.coiffure, barbe: BARBE_3D[look.barbe] || look.barbe } : look);

// Base neutre : on part de zéro, seul le genre change la coiffure de départ
export const baseHair = (genre) => (genre === 'f' ? 'long' : 'court');
export function baseLook(genre) {
  return {
    peau: SKINS[2], coiffure: baseHair(genre), cheveuxC: '#2b1b11', foulardC: FOULARDS[0], yeux: '#3b2414', barbe: 'none', corpulence: 'normal', style: 'casual', acc: [], forme: formeNeutre(),
    visage: 'ovale', oeil: 'amande', nezF: 'droit', bouche: 'moyenne', sourcils: 'naturel', details: [], maquillage: 'aucun', rouge: ROUGES[0], tatouages: [], tenue: tenueStyle('casual', genre),
  };
}

const FEMALE_HAIR = ['long', 'lisse', 'longfrange', 'carre', 'frange', 'milong', 'queue', 'queuebasse', 'chignon', 'natte', 'demiqueue', 'bouclesl', 'boucles', 'pixie', 'foulard'];
const MALE_HAIR = ['court', 'texture', 'fade', 'raie', 'brosse', 'undercut', 'boucles', 'rase', 'rideau', 'court', 'texture', 'fade', 'plaque'];
const AFRO_HAIR = { f: ['afro', 'miniafro', 'tresses', 'nattes', 'vanilles', 'bouclesl', 'locks', 'chignon', 'lisse'], h: ['fade', 'waves', 'miniafro', 'locks', 'nattes', 'vanilles', 'hitop', 'rase', 'fade'] };

function accAleatoires(genre) {
  const f = genre === 'f', r = [];
  if (chance(0.2)) r.push(pick(['lunettes', 'rondes', f ? 'papillon' : 'lunettes']));
  if (chance(0.08)) r.push(pick(['casquette', 'bonnet', 'bob']));
  if (chance(f ? 0.5 : 0.08)) r.push(f ? pick(['boucles', 'creoles']) : 'boucles');
  if (chance(0.15)) r.push(f ? 'pendentif' : 'chaine');
  if (chance(0.25)) r.push('montre');
  if (chance(0.05)) r.push(pick(['p_nez', 'p_sourcil', 'p_septum']));
  return r;
}

export function randomLook(genre, origine) {
  const o = ORIGINES[origine] || ORIGINES.france;
  const peau = SKINS[pick(o.peaux)];
  const dark = SKINS.indexOf(peau) >= 4;
  const crepu = SKINS.indexOf(peau) >= 5;
  const f = genre === 'f';
  let coiffure = pick(crepu ? AFRO_HAIR[f ? 'f' : 'h'] : f ? FEMALE_HAIR : MALE_HAIR);
  if (coiffure === 'foulard' && !['maghreb', 'afrique_ouest', 'turquie'].includes(origine)) coiffure = 'long';
  const natural = dark ? ['#0e0907', '#2b1b11'] : ['#0e0907', '#2b1b11', '#5b3a22', '#8c5c33', '#c49a62', '#e3c88a', '#a8461f'];
  const style = pick(STYLES)[0];
  return {
    peau,
    coiffure,
    cheveuxC: chance(0.06) ? pick(['#6d4bd1', '#d8467a', '#1f4f8f', '#8e1f2f', '#f1e2bd']) : pick(natural),
    foulardC: pick(FOULARDS),
    yeux: pick(dark ? ['#3b2414', '#140d09', '#6b4a22'] : EYES.map((e) => e[0])),
    barbe: f ? 'none' : pick(['none', 'none', 'trois', 'trois', 'courte', 'barbe', 'moustache', 'bouc', 'anneau']),
    corpulence: pick(['mince', 'normal', 'normal', 'athletique', 'costaud', 'rond']),
    style,
    acc: accAleatoires(genre),
    forme: randomForme(),
    visage: pick(VISAGES)[0], oeil: pick(['amande', 'amande', 'rond', 'tombant', 'lourd', ...(origine === 'asie' ? ['etire', 'etire', 'etire', 'etire', 'etire'] : [])]),
    nezF: pick(FORMES_NEZ)[0], bouche: crepu ? pick(['pulpeuse', 'pulpeuse', 'moyenne', 'large']) : pick(FORMES_BOUCHE)[0], sourcils: pick(SOURCILS)[0],
    details: DETAILS_PEAU.filter(([k]) => chance(k.startsWith('cicatrice') || k === 'vitiligo' || (k === 'rousseur' && crepu) ? 0.02 : 0.1)).map((x) => x[0]),
    maquillage: f ? pick(['aucun', 'naturel', 'naturel', 'liner', 'glam']) : 'aucun', rouge: pick(ROUGES),
    tatouages: chance(0.14) ? TATOUAGES.filter(([k]) => chance(k === 'visage' ? 0.04 : 0.35)).map((x) => x[0]) : [],
    tenue: tenueStyle(style, genre, rnd(0, 20)),
  };
}

// Cheveux crépus ou bouclés : l'enfant garde la texture de ses parents
function coiffureEnfant(a, b, genre) {
  const n = [a, b].filter((x) => SKINS.indexOf(x.peau) >= 5 || parseInt((x.peau || '#eabf9f').slice(1, 3), 16) < 150).length;
  if (n === 2 || (n === 1 && chance(0.4))) return genre === 'f' ? pick(['nattes', 'miniafro', 'vanilles', 'tresses']) : pick(['fade', 'miniafro', 'rase', 'nattes']);
  return genre === 'f' ? pick(['long', 'queue', 'boucles', 'lisse', 'natte', 'carre', 'milong']) : pick(['court', 'texture', 'raie', 'boucles', 'brosse']);
}

// Mélange l'apparence de deux parents pour un enfant.
export function childLook(a, b, genre) {
  const mix = (x, y) => {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const [r1, g1, b1] = p(x);
    const [r2, g2, b2] = p(y);
    const k = rand() * 0.6 + 0.2;
    return '#' + [r1 + (r2 - r1) * k, g1 + (g2 - g1) * k, b1 + (b2 - b1) * k].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  };
  const src = b || a;
  const herite = (k, cat) => pick([a, src])[k] || pick(cat)[0];
  return {
    ...randomLook(genre, 'france'),
    peau: mix(a.peau, src.peau),
    cheveuxC: couleurNaturelle(chance(0.5) ? a : src), // une teinture ne s'hérite pas
    yeux: chance(0.5) ? a.yeux : src.yeux,
    coiffure: coiffureEnfant(a, src, genre),
    visage: herite('visage', VISAGES), oeil: herite('oeil', FORMES_YEUX), nezF: herite('nezF', FORMES_NEZ), bouche: herite('bouche', FORMES_BOUCHE),
    // traits du visage hérités : moyenne des parents, avec un peu de hasard
    forme: Object.fromEntries(FORMES.map(([k]) => [k, borne((formeDe(a)[k] + formeDe(src)[k]) / 2 + (rand() - 0.5) * 0.6)])),
  };
}
