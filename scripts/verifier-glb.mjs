// Vérifie qu'un modèle de personnage .glb respecte les conventions de Destino avant de l'ajouter au
// catalogue (src/3d/characters/catalogue.js) : squelette reconnu, taille et orientation, expressions,
// matériaux, budgets. Sans Blender ni navigateur.
//   node scripts/verifier-glb.mjs public/3d/personnages/adulte_f.glb [autre.glb…]
// Code de sortie 1 si une erreur bloquante est trouvée (les avertissements ne bloquent pas).
import { readFileSync, statSync } from 'node:fs';
import { ALIAS_OS, normOs, CANAUX_VISAGE, normMorph, TEINTES_MATERIAUX, BUDGET } from '../src/3d/characters/conventions.js';

function lireGlb(chemin) {
  const b = readFileSync(chemin);
  if (b.readUInt32LE(0) !== 0x46546c67) throw new Error('ce n’est pas un fichier .glb');
  if (b.readUInt32LE(4) !== 2) throw new Error('glTF ' + b.readUInt32LE(4) + ' : seul glTF 2.0 est pris en charge');
  const lj = b.readUInt32LE(12);
  return JSON.parse(b.subarray(20, 20 + lj).toString('utf8'));
}

// Petites opérations de matrices (colonne par colonne, comme glTF)
const mul = (a, b) => { const r = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) r[c * 4 + l] += a[k * 4 + l] * b[c * 4 + k]; return r; };
function locale(n) {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [sx, sy, sz] = n.scale || [1, 1, 1], [tx, ty, tz] = n.translation || [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    tx, ty, tz, 1,
  ];
}

export function verifier(chemin) {
  const g = lireGlb(chemin);
  const err = [], avert = [], info = [];
  const ko = statSync(chemin).size / 1024;
  info.push(`${ko.toFixed(0)} Ko`);
  if (ko > BUDGET.poidsMaxKo) avert.push(`fichier lourd (${ko.toFixed(0)} Ko > ${BUDGET.poidsMaxKo}) : compresser (meshopt, KTX2)`);

  // Hiérarchie et positions de repos
  const parent = [];
  (g.nodes || []).forEach((n, i) => (n.children || []).forEach((c) => { parent[c] = i; }));
  const mondeCache = [];
  const monde = (i) => mondeCache[i] || (mondeCache[i] = parent[i] === undefined ? locale(g.nodes[i]) : mul(monde(parent[i]), locale(g.nodes[i])));
  const pos = (i) => { const m = monde(i); return [m[12], m[13], m[14]]; };

  // Squelette
  if (!g.skins?.length) err.push('aucun squelette (skin) : le personnage ne peut pas être animé');
  const joints = [...new Set((g.skins || []).flatMap((s) => s.joints))];
  info.push(`${joints.length} os`);
  if (joints.length > BUDGET.osMax) avert.push(`${joints.length} os (> ${BUDGET.osMax})`);
  const parNom = new Map(joints.map((j) => [normOs(g.nodes[j].name || ''), j]));
  const lien = {};
  for (const [os, alias] of Object.entries(ALIAS_OS)) {
    const j = alias.map((a) => parNom.get(normOs(a))).find((x) => x !== undefined);
    if (j === undefined) err.push(`os « ${os} » introuvable (noms acceptés : ${alias.slice(0, 3).join(', ')}…)`);
    else lien[os] = j;
  }
  if (lien.bassin !== undefined && lien.tete !== undefined) {
    const hanches = pos(lien.bassin)[1], tete = pos(lien.tete)[1];
    info.push(`bassin à ${hanches.toFixed(2)} m, tête à ${tete.toFixed(2)} m`);
    if (!(hanches > 0)) err.push('bassin sous le sol : modèle couché ou retourné ? (Blender : Z vers le haut, export « +Y Up »)');
    else if (tete < hanches) err.push('tête sous le bassin : axes inversés à l’export');
    else if (tete / hanches < 1.4 || tete / hanches > 1.9) avert.push(`proportions inhabituelles (tête/bassin = ${(tete / hanches).toFixed(2)}, attendu 1,5 à 1,7)`);
    if (hanches < 0.6 || hanches > 1.3) avert.push(`taille inhabituelle (bassin à ${hanches.toFixed(2)} m) : vérifier l’échelle (1 unité = 1 m)`);
  }
  // Orientation : face vers +Z en glTF (−Y dans Blender). Le pied doit pointer vers l'avant.
  if (lien.piedG !== undefined) {
    const enfant = (g.nodes[lien.piedG].children || [])[0];
    if (enfant !== undefined) {
      const dz = pos(enfant)[2] - pos(lien.piedG)[2];
      if (dz < 0) err.push('le personnage regarde vers −Z : le tourner de 180° (face vers −Y dans Blender)');
    }
  }
  if (lien.epauleG !== undefined && lien.epauleD !== undefined && pos(lien.epauleG)[0] < pos(lien.epauleD)[0]) err.push('gauche et droite inversées (l’épaule gauche doit être du côté +X en glTF)');

  // Maillages : triangles hors LOD, morph targets, matériaux
  let tris = 0, corpsTris = 0;
  const fusion = (g.materials || []).some((x) => /^corps~/.test(x.name || ''));
  const lod = { 1: 0, 2: 0 };
  const cibles = new Set();
  for (const n of g.nodes || []) {
    if (n.mesh === undefined) continue;
    const m = g.meshes[n.mesh];
    let t = 0;
    for (const p of m.primitives) {
      const a = p.indices !== undefined ? g.accessors[p.indices] : g.accessors[p.attributes.POSITION];
      t += (p.mode ?? 4) === 4 ? a.count / 3 : 0;
    }
    const nl = /_LOD([12])$/i.exec(n.name || m.name || '');
    // V2.1.7 : « corps » optimisé = peau + vêtements fusionnés, comparé au budget du personnage complet
    if (nl) lod[nl[1]] += t; else { tris += t; if (/^corps/i.test(n.name || m.name || '') && !fusion) corpsTris += t; }
    for (const nom of m.extras?.targetNames || []) cibles.add(normMorph(nom));
  }
  info.push(`${tris} triangles (LOD0, dont corps ${corpsTris})` + (lod[1] ? `, ${lod[1]} (LOD1)` : '') + (lod[2] ? `, ${lod[2]} (LOD2)` : ''));
  if (corpsTris > BUDGET.trianglesLod0) err.push(`corps : ${corpsTris} triangles (budget ${BUDGET.trianglesLod0})`);
  if (tris > BUDGET.trianglesTotal) err.push(`personnage complet : ${tris} triangles au LOD0 (budget ${BUDGET.trianglesTotal})`);
  if (lod[1] > BUDGET.trianglesLod1) avert.push(`${lod[1]} triangles au LOD1 (budget ${BUDGET.trianglesLod1})`);
  if (lod[2] > BUDGET.trianglesLod2) avert.push(`${lod[2]} triangles au LOD2 (budget ${BUDGET.trianglesLod2})`);
  // Pas de LOD de triangles : mesuré en V2.1.7, les personnages pèsent < 2 % des triangles de la scène ; le niveau de
  // détail masque au loin yeux, cils et sourcils (persoGltf.js)
  if (!lod[1] && !fusion) avert.push('pas de LOD1 (maillage nommé « …_LOD1 »)');
  const canaux = Object.entries(CANAUX_VISAGE).filter(([, noms]) => noms.some((n) => cibles.has(normMorph(n)))).map(([c]) => c);
  info.push(`expressions : ${canaux.length ? canaux.join(', ') : 'aucune'}`);
  const manquent = Object.keys(CANAUX_VISAGE).filter((c) => !canaux.includes(c));
  if (manquent.length) avert.push(`expressions absentes (${manquent.join(', ')}) : le visage restera figé pour celles-ci`);
  const mats = (g.materials || []).map((m) => m.name || '');
  info.push(`${mats.length} matériaux`);
  if (mats.length > BUDGET.materiauxMax) avert.push(`${mats.length} matériaux (> ${BUDGET.materiauxMax}) : chaque matériau coûte un appel de dessin par personnage`);
  // couches d'un matériau fusionné (« corps~peau~haut… », V2.1.7) comptées comme des matériaux
  const couches = mats.flatMap((m) => (m.includes('~') ? m.split('~').slice(1) : [m]));
  const teintes = Object.entries(TEINTES_MATERIAUX).filter(([, noms]) => couches.some((m) => noms.some((a) => m.toLowerCase().startsWith(a)))).map(([t]) => t);
  if (!teintes.includes('peau')) avert.push('aucun matériau « peau » : la couleur de peau du personnage ne sera pas appliquée');
  info.push(`teintes : ${teintes.join(', ') || 'aucune'}`);
  const ext = g.extensionsUsed || [];
  if (ext.includes('KHR_draco_mesh_compression')) avert.push('Draco : Babylon télécharge alors un décodeur ; préférer meshopt');
  if (g.animations?.length) avert.push(`${g.animations.length} animation(s) embarquée(s) : ignorées en V2.1 (animations procédurales)`);
  return { err, avert, info };
}

const fichiers = process.argv.slice(2);
if (!fichiers.length) { console.log('Usage : node scripts/verifier-glb.mjs modele.glb [autre.glb…]'); process.exit(0); }
let bloque = false;
for (const f of fichiers) {
  console.log(`\n${f}`);
  try {
    const { err, avert, info } = verifier(f);
    console.log('  ' + info.join(' · '));
    for (const e of err) console.log('  ✘ ' + e);
    for (const a of avert) console.log('  ⚠ ' + a);
    if (!err.length) console.log('  ✔ utilisable par le jeu');
    bloque ||= err.length > 0;
  } catch (e) {
    console.log('  ✘ ' + e.message);
    bloque = true;
  }
}
process.exitCode = bloque ? 1 : 0;
