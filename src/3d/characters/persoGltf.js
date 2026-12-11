// Personnage glTF : même interface que Perso (placer, orienter, vitesse, assis, regard, emotion, geste,
// parle, teteMonde, update, dispose), donc pnj.js, social.js et controle.js n'ont rien à changer.
// La pose vient de Corps.poser() (animations procédurales actuelles), transposée sur le squelette du
// modèle par la correspondance ; le visage passe par les morph targets.
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Corps, echelleAge, grisAge, OS } from '../perso.js';
import { PARENT_PROC, versGltfQ, versGltfV } from './correspondance.js';
import { Visage } from './visage.js';
import { TEINTES_MATERIAUX } from './conventions.js';
import { tenueDe, vieillesse } from './catalogue.js';
import { TeintesCouches } from './teintes.js';

// Matériaux reconnus par leur nom (conventions.js)
const TEINTES = TEINTES_MATERIAUX;
const teinteDe = (nom) => {
  const n = (nom || '').toLowerCase();
  return Object.keys(TEINTES).find((k) => TEINTES[k].some((a) => n.startsWith(a)));
};
const lin = (h) => Color3.FromHexString(h).toLinearSpace();
const BLANC = Color3.White();
// Nom d'un matériau sans le préfixe du personnage ou de l'accessoire
const nomMat = (mat) => { const n = mat?.name || ''; return n.slice(n.lastIndexOf('|') + 1).toLowerCase(); };
// Petits détails du visage : ni ombre portée, ni affichage au loin (V2.1.7)
const DETAIL = /^(yeux|eyes|poils|cils|sourcils|lashes|brows)/;
const SANS_OMBRE = /^(yeux|eyes|poils|cils|sourcils|lashes|brows|bouche|cheveux_(rase|poils|barbe))/;
const LOIN = 18; // m : au-delà, yeux, cils et sourcils ne font plus qu'un pixel et sont masqués

const NB = OS.length;
const _qp = new Quaternion(), _qi = new Quaternion(), _v = new Vector3(), _v2 = new Vector3();

export class PersoGltf extends Corps {
  constructor(scene, modele, def, ombres, accessoires = []) {
    const g = modele.gabarit;
    // Taille (look.forme.taille, V2.1.5) : ±4,5 % ; corpulence : carrure (largeur et profondeur)
    const forme = def.look?.forme || {};
    // Vieillesse (V2.1.6) : traits et silhouette qui s'affaissent, léger tassement (jusqu'à −3 %)
    const vieux = vieillesse(def.age);
    const ech = echelleAge(def.age, def.genre) * (1 + 0.045 * Math.max(-1, Math.min(1, +forme.taille || 0))) * (1 - 0.03 * vieux);
    super(def, { ech, kh: 1.07, age: def.age ?? 30 });
    this.gabarit = g;
    this.source = 'gltf';
    this.url = modele.url;
    this.root = new TransformNode('pg_' + def.id, scene);
    this.root.scaling.setAll(ech * g.sNorm);
    const carrure = { mince: 0.94, costaud: 1.08 }[def.look?.corpulence] || 1;
    this.root.scaling.x *= carrure;
    this.root.scaling.z *= carrure;

    const prefixe = def.id + '|';
    const inst = modele.container.instantiateModelsToScene((n) => prefixe + n, true, { doNotInstantiate: true });
    this.inst = inst;
    for (const ag of inst.animationGroups) ag.stop();
    const racine = inst.rootNodes[0];
    racine.parent = this.root;
    const parNom = new Map();
    for (const n of racine.getDescendants(false)) parNom.set(n.name.slice(prefixe.length), n);
    this.noeuds = g.entrees.map((e) => {
      const n = parNom.get(e.nom);
      if (!n) throw new Error('os perdu à la copie : ' + e.nom);
      n.rotationQuaternion ||= Quaternion.Identity();
      return n;
    });

    this.meshes = racine.getChildMeshes(false);
    this.accessoires = accessoires.map((a, i) => this.attacher(a, def.id + '|a' + i + '|', prefixe)).filter(Boolean);
    const look = def.look || {};
    const O = tenueDe(def);
    const gris = grisAge(def.age);
    const chev = Color3.Lerp(Color3.FromHexString(look.cheveuxC || '#2b1b11'), Color3.FromHexString('#cfcfd4'), gris).toLinearSpace();
    const COUL = { peau: lin(look.peau || '#d9a782'), cheveux: chev, haut: lin(O.top || '#c0603f'), bas: lin(O.basC || '#34497d'), chaussures: lin(O.shoes || '#eeeeee'), foulard: lin(look.foulardC || '#4b3a78'),
      // couches intérieures (V2.1.4) : chemise sous la veste, cravate (couleur de la chemise s'il n'y en a pas)
      chemise: lin(O.shirt || O.accent || '#ece8e0'), cravate: lin(O.tie || O.shirt || '#ece8e0') };
    const vus = new Set();
    for (const m of this.meshes) {
      m.isPickable = false;
      m.receiveShadows = true;
      const mats = m.material?.subMaterials || [m.material];
      if (ombres && !mats.every((x) => SANS_OMBRE.test(nomMat(x)))) ombres.addShadowCaster(m, false);
      for (const mat of mats) {
        if (!mat || vus.has(mat)) continue;
        vus.add(mat);
        const nom = nomMat(mat);
        // Transparence : mèches, sourcils et cils découpés (alpha test, sans tri coûteux) ; le reste opaque
        // (l'export depuis MPFB marque à tort les vêtements comme transparents)
        if ('transparencyMode' in mat) {
          const meches = /^(cheveux|hair|sourcils|brows|cils|lashes|poils)/.test(nom);
          // Cheveux ras et barbe de 3 jours : voile fondu (les points de la texture deviennent une ombre de
          // poils à distance, au lieu de scintiller en alpha test)
          const voile = /^cheveux_(rase|poils)/.test(nom);
          mat.transparencyMode = voile ? 2 : meches ? 1 : 0; // 2 = ALPHABLEND, 1 = ALPHATEST, 0 = OPAQUE
          if (voile) { mat.useAlphaFromAlbedoTexture = true; mat.alpha = 1; }
          else if (meches) { mat.alphaCutOff = 0.4; mat.useAlphaFromAlbedoTexture = true; mat.backFaceCulling = false; }
          else mat.alpha = 1;
          // Vernis gardé seulement sur les yeux (cornée brillante, reflets) : ailleurs il fait « plastique »
          if (mat.clearCoat) mat.clearCoat.isEnabled = /^(yeux|eyes)/.test(nom);
        }
        // Lisibilité des visages (bible : jamais un visage illisible, même à la nuit ou sur peau foncée) :
        // très léger éclairage propre de la peau, yeux brillants pour le reflet
        if (/^(yeux|eyes)/.test(nom) && 'roughness' in mat) { mat.roughness = 0.05; mat.metallic = 0; }
        // Modèle optimisé (V2.1.7) : « corps~peau~bouche~haut… », une teinte par couche dans le shader
        if (nom.includes('~')) {
          if ('albedoColor' in mat) { mat.albedoColor = BLANC; mat.emissiveColor = Color3.Black(); }
          const pl = new TeintesCouches(mat);
          nom.split('~').slice(1).forEach((k, i) => pl.regler(i, COUL[teinteDe(k)] || BLANC, k === 'peau' ? 0.1 : 0));
          continue;
        }
        const teinte = teinteDe(nom);
        if (teinte === 'peau' && 'emissiveColor' in mat) mat.emissiveColor = COUL.peau.scale(0.1);
        const c = COUL[teinte];
        if (!c) continue;
        if ('albedoColor' in mat) mat.albedoColor = c;
        else if ('baseColor' in mat) mat.baseColor = c;
        else if ('diffuseColor' in mat) mat.diffuseColor = c;
      }
    }
    this.details = this.meshes.filter((m) => DETAIL.test(nomMat(m.material)));
    this.detailsVus = true;
    this.visage = new Visage(this.meshes);
    this.visage.formes(forme);
    this.visage.vieillir(vieux);
    this.vieux = vieux;

    // Tampons réutilisés à chaque image
    this.G = Array.from({ length: NB }, () => new Quaternion());
    this.Wg = g.entrees.map(() => new Quaternion());
  }

  // Accessoire (coiffure, barbe) exporté avec le même squelette que le corps : ses maillages sont rattachés au
  // squelette du personnage (mêmes os, même ordre), puis la copie de squelette de l'accessoire est jetée.
  attacher(acc, pa, pb) {
    const inst = acc.container.instantiateModelsToScene((n) => pa + n, true, { doNotInstantiate: true });
    const jeter = () => {
      for (const n of inst.rootNodes) n.dispose(false, true);
      for (const s of inst.skeletons) s.dispose();
      for (const a of inst.animationGroups) a.dispose();
    };
    const sq = this.inst.skeletons[0], sa = inst.skeletons[0];
    const ref = this.meshes.find((m) => m.skeleton === sq);
    const noms = (s, p) => s.bones.map((b) => (b.name.startsWith(p) ? b.name.slice(p.length) : b.name)).join();
    if (!sq || !sa || !ref || noms(sa, pa) !== noms(sq, pb)) {
      console.warn('Accessoire 3D ignoré (squelette différent) :', acc.url);
      jeter();
      return null;
    }
    const pris = inst.rootNodes[0].getChildMeshes(false).filter((m) => m.getTotalVertices() > 0);
    for (const m of pris) {
      if (m.skeleton) m.skeleton = sq;
      m.parent = ref.parent;
      m.position.copyFrom(ref.position);
      if (ref.rotationQuaternion) m.rotationQuaternion = ref.rotationQuaternion.clone();
      else m.rotation.copyFrom(ref.rotation);
      m.scaling.copyFrom(ref.scaling);
      this.meshes.push(m);
    }
    jeter();
    return pris;
  }

  hauteurYeux() { return this.root.position.y + (this.gabarit.yeux - this.assis * 0.46) * this.B.ech; }

  update(dt, t) {
    this.poser(dt, t);
    const E = this.E, P = this.P, G = this.G, g = this.gabarit;
    // Rotations cumulées du squelette procédural (espace Babylon du personnage)
    G[0].set(0, 0, 0, 1);
    for (let i = 1; i < NB; i++) {
      const j = i * 3;
      Quaternion.FromEulerAnglesToRef(E[j], E[j + 1], E[j + 2], _qi);
      G[PARENT_PROC[i]].multiplyToRef(_qi, G[i]);
    }
    // Transposition sur les os du modèle, du haut vers le bas de la hiérarchie
    const ents = g.entrees, W = this.Wg;
    for (let k = 0; k < ents.length; k++) {
      const e = ents[k], n = this.noeuds[k];
      const parentW = e.parent >= 0 ? W[e.parent] : null;
      if (e.proc < 0) {
        if (parentW) parentW.multiplyToRef(e.restLocal, W[k]); else W[k].copyFrom(e.restLocal);
        continue;
      }
      versGltfQ(G[e.proc], _qp).multiplyToRef(e.RwC, W[k]);
      if (parentW) { Quaternion.InverseToRef(parentW, _qi); _qi.multiplyToRef(W[k], n.rotationQuaternion); }
      else n.rotationQuaternion.copyFrom(W[k]);
    }
    // Bassin : balancement de la marche et position assise
    const b = ents[g.bassin], nb = this.noeuds[g.bassin], j = OS.findIndex(([nom]) => nom === 'bassin') * 3;
    versGltfV(_v2.set(P[j], P[j + 1], P[j + 2]), _v).scaleInPlace(1 / g.sNorm);
    if (b.invParent) Vector3.TransformNormalToRef(_v, b.invParent, _v);
    nb.position.copyFrom(b.restPos).addInPlace(_v);
    this.visage.appliquer(this.emoW, this._cl > 0, dt);
    // Niveau de détail : yeux, cils et sourcils masqués au loin (avec une marge pour ne pas clignoter à la limite)
    const cam = this.root.getScene().activeCamera;
    if (cam && this.details.length) {
      const lim = this.detailsVus ? LOIN + 1 : LOIN;
      const vus = Vector3.DistanceSquared(cam.globalPosition, this.root.position) < lim * lim;
      if (vus !== this.detailsVus) { this.detailsVus = vus; for (const m of this.details) m.setEnabled(vus); }
    }
  }

  dispose() {
    for (const n of this.inst.rootNodes) n.dispose(false, true);
    for (const s of this.inst.skeletons) s.dispose();
    for (const a of this.inst.animationGroups) a.dispose();
    this.root.dispose();
  }
}
