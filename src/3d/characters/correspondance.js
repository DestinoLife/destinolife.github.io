// Correspondance entre le squelette procédural de Destino (src/3d/perso.js) et le squelette d'un modèle
// glTF (noms Mixamo, MPFB « game engine » ou Blender Rigify simplifié). Analyse la pose de repos du modèle
// une fois par fichier, puis transpose à chaque image la pose procédurale sur ses os.
//
// Repères : la pose procédurale est exprimée dans l'espace Babylon du personnage (face vers +Z, droite
// vers +X, os au repos sans rotation). Le chargeur glTF place le modèle sous un nœud « __root__ » qui
// retourne l'axe X (main droite / main gauche) : une rotation (x, y, z, w) de l'espace Babylon devient
// (x, -y, -z, w) dans l'espace glTF, et un vecteur (x, y, z) devient (-x, y, z).
import { Matrix, Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector';
import { OS, I } from '../perso.js';
import { ALIAS_OS, ALIGNER, normOs } from './conventions.js';

export const OS_REQUIS = Object.keys(ALIAS_OS);
const ALIAS = ALIAS_OS, norm = normOs;
const BAS = new Vector3(0, -1, 0); // direction procédurale des os réalignés, identique dans les deux espaces

export const versGltfQ = (q, out) => out.set(q.x, -q.y, -q.z, q.w);
export const versGltfV = (v, out) => out.set(-v.x, v.y, v.z);

function locale(n) {
  const q = n.rotationQuaternion || (n.rotation ? Quaternion.FromEulerAngles(n.rotation.x, n.rotation.y, n.rotation.z) : Quaternion.Identity());
  return Matrix.Compose(n.scaling || Vector3.One(), q, n.position || Vector3.Zero());
}

// Analyse d'un AssetContainer glTF : renvoie le gabarit, ou lève une erreur si le squelette ne convient pas
export function analyser(container) {
  const racine = container.rootNodes.find((n) => n.name === '__root__') || container.rootNodes[0];
  if (!racine) throw new Error('modèle vide');
  const noeuds = racine.getDescendants(false).filter((n) => !n.getTotalVertices); // os et nœuds, pas les maillages
  const parNorm = new Map();
  for (const n of noeuds) if (!parNorm.has(norm(n.name))) parNorm.set(norm(n.name), n);
  const lien = {};
  const manque = [];
  for (const os of OS_REQUIS) {
    const n = ALIAS[os].map((a) => parNorm.get(norm(a))).find(Boolean);
    if (n) lien[os] = n; else manque.push(os);
  }
  if (manque.length) throw new Error('os introuvables : ' + manque.join(', '));

  // Chaîne utile : les os reliés et tous leurs ancêtres jusqu'à __root__ (exclu), du haut vers le bas
  const garde = new Set();
  for (const n of Object.values(lien)) for (let p = n; p && p !== racine; p = p.parent) garde.add(p);
  const prof = (n) => { let d = 0; for (let p = n; p && p !== racine; p = p.parent) d++; return d; };
  const ordre = [...garde].sort((a, b) => prof(a) - prof(b));
  const idx = new Map(ordre.map((n, i) => [n, i]));
  const procDe = new Map(Object.entries(lien).map(([os, n]) => [n, os]));

  // Pose de repos dans l'espace glTF (sous __root__)
  const W = new Map();
  for (const n of ordre) W.set(n, n.parent && n.parent !== racine ? locale(n).multiply(W.get(n.parent)) : locale(n));
  const rot = (m) => { const q = new Quaternion(); m.decompose(undefined, q); return q; };
  const pos = (m) => m.getTranslation();

  const entrees = ordre.map((n) => {
    const os = procDe.get(n);
    const Rw = rot(W.get(n));
    let RwC = Rw;
    if (os && os in ALIGNER) {
      // Direction de l'os dans le modèle : vers l'os relié suivant, sinon vers son premier enfant
      const suite = ALIGNER[os] ? lien[ALIGNER[os]] : n.getChildren((c) => !c.getTotalVertices, true)[0];
      if (suite) {
        const Ws = suite.parent === n ? locale(suite).multiply(W.get(n)) : W.get(suite) || locale(suite).multiply(W.get(n));
        const d = pos(Ws).subtract(pos(W.get(n)));
        if (d.lengthSquared() > 1e-10) {
          const A = new Quaternion();
          Quaternion.FromUnitVectorsToRef(d.normalize(), BAS, A);
          RwC = A.multiply(Rw);
        }
      }
    }
    const L = locale(n);
    return {
      nom: n.name, parent: n.parent && idx.has(n.parent) ? idx.get(n.parent) : -1,
      proc: os ? I[os] : -1, restLocal: rot(L), restPos: pos(L), Rw, RwC,
      // Pour le bassin : passage d'un décalage glTF au repère local de son parent
      invParent: os === 'bassin' && n.parent && n.parent !== racine ? Matrix.Invert(W.get(n.parent)) : null,
    };
  });
  const hauteur = (os) => pos(W.get(lien[os])).y;
  const hanches = hauteur('bassin');
  if (!(hanches > 0)) throw new Error('bassin sous le sol : modèle mal orienté ?');
  const sNorm = 0.95 / hanches; // ramène le modèle à la taille du personnage procédural adulte
  return {
    entrees,
    sNorm,
    yeux: hauteur('tete') * sNorm + 0.115,
    bassin: entrees.findIndex((e) => e.proc === I.bassin),
  };
}

// Parent procédural de chaque os (index dans OS)
export const PARENT_PROC = OS.map(([, p]) => (p ? I[p] : -1));
