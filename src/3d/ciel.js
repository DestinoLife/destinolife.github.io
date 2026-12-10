// Ciel stylisé (V2.0, bible artistique) : dégradé horizon → milieu → zénith réglé pour chaque heure, halo et
// disque du soleil. Remplace le ciel physique, trop sombre quand le soleil est bas (bleu nuit à la golden
// hour, presque noir au crépuscule). Matin pastel, golden hour dorée, crépuscule violet et rosé, nuit bleue
// lisible ; voilé et gris quand le temps se couvre.
import { ShaderMaterial } from '@babylonjs/core/Materials/shaderMaterial';
import { Effect } from '@babylonjs/core/Materials/effect';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';

Effect.ShadersStore.cielDestinoVertexShader = `precision highp float;
attribute vec3 position;
uniform mat4 worldViewProjection;
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = worldViewProjection * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;
Effect.ShadersStore.cielDestinoFragmentShader = `precision highp float;
varying vec3 vDir;
uniform vec3 zenith, milieu, horizon, sol, soleilDir, soleilCoul;
uniform float halo, disque;
void main() {
  vec3 d = normalize(vDir);
  float e = d.y;
  vec3 c = e > 0.0
    ? mix(mix(horizon, milieu, smoothstep(0.0, 0.22, e)), zenith, smoothstep(0.15, 0.85, e))
    : mix(horizon, sol, smoothstep(0.0, 0.25, -e));
  float s = max(dot(d, soleilDir), 0.0);
  c += soleilCoul * (pow(s, 5.0) * 0.45 * halo + pow(s, 900.0) * 2.5 * disque);
  gl_FragColor = vec4(c, 1.0);
}`;

const C = (h) => Color3.FromHexString(h).toLinearSpace();
// [heure, zénith, milieu, horizon]
const CLES = [
  [0, '#141a38', '#232a52', '#3b3a66'],
  [5.2, '#262a55', '#4d4775', '#b98394'],
  [6.4, '#6f7fb8', '#c7a6c2', '#ffc4a3'],
  [8, '#7fb0e2', '#b8d3ee', '#f8e6d4'],
  [12.5, '#5f9ddd', '#a9cdef', '#e6f0f6'],
  [16.5, '#6b9fd8', '#b9d2ea', '#f6e3c9'],
  [18.6, '#5f84c4', '#d9a98c', '#ffc785'],
  [19.6, '#55599a', '#c38aa0', '#ff9c74'],
  [20.4, '#2f3170', '#8a6aa6', '#ee9a9c'],
  [21.4, '#141a38', '#232a52', '#3b3a66'],
  [24, '#141a38', '#232a52', '#3b3a66'],
].map(([h, z, m, o]) => [h, C(z), C(m), C(o)]);

export function creerCiel(scene) {
  const mat = new ShaderMaterial('cielDestino', scene, 'cielDestino', {
    attributes: ['position'],
    uniforms: ['worldViewProjection', 'zenith', 'milieu', 'horizon', 'sol', 'soleilDir', 'soleilCoul', 'halo', 'disque'],
  });
  mat.backFaceCulling = false;
  mat.disableDepthWrite = true;
  const z = new Color3(), m = new Color3(), o = new Color3(), sol = new Color3(), gris = C('#a7adb8'), grisNuit = C('#2a2e3e');
  const coul = new Color3(), dir = new Vector3();
  return {
    mat,
    // h : heure ; couvert : 0 à 1 (nuages, pluie) ; nuit : 0 à 1 ; sunDir : direction du soleil ; sunCoul : sa couleur
    update(h, couvert, nuit, sunDir, sunCoul) {
      let k = 0;
      while (k < CLES.length - 2 && CLES[k + 1][0] <= h) k++;
      const a = CLES[k], b = CLES[k + 1], u = Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0] || 1)));
      Color3.LerpToRef(a[1], b[1], u, z); Color3.LerpToRef(a[2], b[2], u, m); Color3.LerpToRef(a[3], b[3], u, o);
      // Temps couvert : le ciel se voile de gris (plus sombre la nuit)
      const g = nuit > 0.5 ? grisNuit : gris, kc = couvert * 0.75;
      Color3.LerpToRef(z, g, kc, z); Color3.LerpToRef(m, g, kc, m); Color3.LerpToRef(o, g, kc * 0.8, o);
      Color3.LerpToRef(o, C('#6b5a4c'), 0.55, sol);
      dir.copyFrom(sunDir).normalize();
      coul.copyFrom(sunCoul).scaleInPlace(Math.max(0, 1 - couvert) * (1 - nuit));
      mat.setColor3('zenith', z); mat.setColor3('milieu', m); mat.setColor3('horizon', o); mat.setColor3('sol', sol);
      mat.setVector3('soleilDir', dir); mat.setColor3('soleilCoul', coul);
      mat.setFloat('halo', 1); mat.setFloat('disque', sunDir.y > -0.02 ? 1 : 0);
    },
  };
}
