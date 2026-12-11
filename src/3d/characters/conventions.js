// Conventions des modèles de personnages (V2.1) : noms d'os, de morph targets et de matériaux reconnus,
// et budgets. Données pures, sans import : partagées par le jeu (correspondance.js, visage.js,
// persoGltf.js) et par les outils (scripts/verifier-glb.mjs, tools/blender/*.py en miroir).

// Os procédural → noms acceptés dans le modèle (Mixamo, MPFB « game engine », Blender Rigify simplifié).
// Comparaison sans préfixe « xxx: », sans casse ni ponctuation.
const COTES = { D: ['Right', 'r', 'R'], G: ['Left', 'l', 'L'] };
export const ALIAS_OS = {
  bassin: ['Hips', 'pelvis', 'hips', 'root_hips'],
  ventre: ['Spine', 'spine_01', 'spine'],
  torse: ['Spine2', 'spine_03', 'chest', 'Spine1', 'spine_02'],
  cou: ['Neck', 'neck_01', 'neck'],
  tete: ['Head', 'head'],
};
for (const [c, [mix, ue, bl]] of Object.entries(COTES)) Object.assign(ALIAS_OS, {
  ['epaule' + c]: [mix + 'Arm', 'upperarm_' + ue, 'upper_arm.' + bl, 'upperarm.' + bl],
  ['coude' + c]: [mix + 'ForeArm', 'lowerarm_' + ue, 'forearm.' + bl, 'lowerarm.' + bl],
  ['main' + c]: [mix + 'Hand', 'hand_' + ue, 'hand.' + bl],
  ['hanche' + c]: [mix + 'UpLeg', 'thigh_' + ue, 'thigh.' + bl, 'upperleg.' + bl],
  ['genou' + c]: [mix + 'Leg', 'calf_' + ue, 'shin.' + bl, 'lowerleg.' + bl],
  ['pied' + c]: [mix + 'Foot', 'foot_' + ue, 'foot.' + bl],
});
export const normOs = (s) => s.replace(/^.*:/, '').toLowerCase().replace(/[^a-z0-9]/g, '');

// Os réalignés vers le bas au repos (pose T ou A du modèle → bras le long du corps, jambes droites).
// Valeur : os relié qui donne la direction (null : premier enfant de l'os dans le modèle).
export const ALIGNER = { epauleD: 'coudeD', coudeD: 'mainD', mainD: null, hancheD: 'genouD', genouD: 'piedD' };
for (const [k, v] of Object.entries({ ...ALIGNER })) ALIGNER[k.replace(/D$/, 'G')] = v && v.replace(/D$/, 'G');

// Canaux du visage → noms de morph targets acceptés (ARKit en priorité, puis noms français)
export const CANAUX_VISAGE = {
  sourire: ['mouthSmileLeft', 'mouthSmileRight', 'mouthSmile', 'sourire', 'smile'],
  moue: ['mouthFrownLeft', 'mouthFrownRight', 'mouthFrown', 'triste', 'frown'],
  bouche: ['jawOpen', 'mouthOpen', 'boucheOuverte'],
  clignG: ['eyeBlinkLeft', 'clignementG', 'blinkLeft'],
  clignD: ['eyeBlinkRight', 'clignementD', 'blinkRight'],
  sourcilsHaut: ['browInnerUp', 'browOuterUpLeft', 'browOuterUpRight', 'sourcilsLeves'],
  sourcilsBas: ['browDownLeft', 'browDownRight', 'sourcilsFronces'],
};
// Formes du visage (V2.1.5, look.forme de -1 à 1) : clés de forme du modèle, réglées une fois à la création
export const FORMES_VISAGE = { nez: ['formeNez'], machoire: ['formeMachoire'], levres: ['formeLevres'], joues: ['formeJoues'] };
// Vieillesse (V2.1.6) : le même corps à 78 ans, sur le corps, les vêtements, les yeux et les coiffures
export const VIEILLESSE = ['vieillesse', 'age', 'old'];
export const normMorph = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// Matériaux teintés selon le « look » du personnage, reconnus par le début de leur nom
export const TEINTES_MATERIAUX = {
  peau: ['peau', 'skin', 'body'],
  cheveux: ['cheveux', 'hair', 'sourcils', 'brows'],
  haut: ['haut', 'top'],
  chemise: ['chemise', 'shirt'],
  cravate: ['cravate', 'tie'],
  bas: ['bas', 'pants', 'bottom'],
  chaussures: ['chaussures', 'shoes'],
  foulard: ['foulard', 'scarf'],
};

// Budgets d'un personnage (docs/v2/PERFORMANCE_BUDGET.md)
export const BUDGET = { trianglesTotal: 40000, trianglesLod0: 20000, trianglesLod1: 7000, trianglesLod2: 2000, osMax: 120, materiauxMax: 6, poidsMaxKo: 3000 };
