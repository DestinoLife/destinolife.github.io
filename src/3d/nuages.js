// Nuages moelleux (bible artistique : « nuages moelleux, lumière toujours chaude ») : grands plans tournés
// vers le quartier, texture douce générée par le code, un seul appel de dessin (instances). Teinte selon
// l'heure : blancs le jour, pêche à la golden hour, rose et lavande au crépuscule, gris-bleu discrets la nuit,
// plus denses et gris quand le temps se couvre.
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Matrix, Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Constants } from '@babylonjs/core/Engines/constants';

function texture(scene, taille) {
  const t = new DynamicTexture('nuage', { width: taille, height: taille / 2 }, scene, true);
  const g = t.getContext();
  g.clearRect(0, 0, taille, taille / 2);
  let graine = 7;
  const r = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
  // Bourrelets ronds qui se chevauchent, plus denses en bas (base plate des cumulus)
  for (let i = 0; i < 26; i++) {
    const x = taille * (0.18 + r() * 0.64), y = taille / 2 * (0.42 + r() * 0.3), rr = taille * (0.07 + r() * 0.1);
    const d = g.createRadialGradient(x, y - rr * 0.2, rr * 0.1, x, y, rr);
    const bas = y / (taille / 2); // 0 en haut, 1 en bas de la texture
    const ton = Math.round(255 - bas * 60), tonB = Math.round(255 - bas * 50); // dessous rosé, pas bleuté
    d.addColorStop(0, 'rgba(255,255,255,1)');
    d.addColorStop(0.6, `rgba(${ton},${ton - 14},${tonB},0.95)`);
    d.addColorStop(1, `rgba(${ton},${ton - 14},${tonB},0)`);
    g.fillStyle = d;
    g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill();
  }
  t.update(true);
  t.hasAlpha = true;
  return t;
}

const C = (h) => Color3.FromHexString(h);
// Teintes par heure : [heure, couleur éclairée, opacité]
const TEINTES = [[0, C('#3f4770'), 0.4], [5.5, C('#6a6690'), 0.5], [6.6, C('#ffe1d2'), 0.9], [9, C('#ffffff'), 0.92], [16, C('#fffaf2'), 0.92],
  [18.4, C('#fff0de'), 0.95], [19.6, C('#ffc6b2'), 0.92], [20.4, C('#e2b8d6'), 0.8], [21.4, C('#3f4770'), 0.4], [24, C('#3f4770'), 0.4]];

export function creerNuages(scene, q) {
  const n = q.niveau === 'bas' ? 10 : 18;
  const mat = new StandardMaterial('nuages', scene);
  const tex = texture(scene, q.niveau === 'bas' ? 256 : 512);
  mat.diffuseTexture = tex;
  mat.opacityTexture = tex;
  mat.disableLighting = true;
  mat.emissiveColor = new Color3(1, 1, 1);
  mat.backFaceCulling = false;
  mat.fogEnabled = false;
  mat.disableDepthWrite = true;
  mat.alphaMode = Constants.ALPHA_COMBINE;
  const plan = MeshBuilder.CreatePlane('nuages', { width: 2, height: 1 }, scene);
  plan.material = mat;
  plan.isPickable = false;
  plan.applyFog = false;
  plan.alphaIndex = 1; // dessinés juste après le ciel
  plan.renderingGroupId = 0;
  // Couronne de nuages autour du quartier, tournés vers le centre
  const buf = new Float32Array(n * 16), m = new Matrix(), qt = new Quaternion();
  let graine = 3;
  const r = () => ((graine = (graine * 48271) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) {
    // Bas sur l'horizon (5 à 11°) : la caméra de suivi ne regarde jamais beaucoup plus haut
    const a = (i / n) * Math.PI * 2 + r() * 0.3, d = 210 + r() * 70, h = 24 + r() * 22, l = 30 + r() * 26;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    Quaternion.FromEulerAnglesToRef(0, Math.atan2(-x, -z), 0, qt);
    Matrix.ComposeToRef(new Vector3(l, l * (0.45 + r() * 0.2), 1), qt, new Vector3(x, h, z), m);
    m.copyToArray(buf, i * 16);
  }
  plan.thinInstanceSetBuffer('matrix', buf, 16, true);
  plan.alwaysSelectAsActiveMesh = true;

  const c = new Color3(), gris = C('#9aa0ad');
  return {
    // A : état de l'ambiance (heure, nuages, pluie)
    update(A, dt) {
      const hh = A.heure;
      let k = 0;
      while (k < TEINTES.length - 2 && TEINTES[k + 1][0] <= hh) k++;
      const [h0, c0, o0] = TEINTES[k], [h1, c1, o1] = TEINTES[k + 1];
      const u = Math.min(1, Math.max(0, (hh - h0) / (h1 - h0 || 1)));
      Color3.LerpToRef(c0, c1, u, c);
      const couvert = Math.min(1, A.nuages + A.pluie * 0.5);
      Color3.LerpToRef(c, gris, couvert * 0.6 * (1 - A.nuit * 0.7), c);
      mat.emissiveColor.copyFrom(c).scaleInPlace(1.25); // l'ACES assombrit : on relève
      mat.alpha = Math.min(1, (o0 + (o1 - o0) * u) * (1 + couvert * 0.3));
      plan.rotation.y += dt * 0.0015; // dérive très lente
    },
    dispose() { plan.dispose(); mat.dispose(); tex.dispose(); },
  };
}
