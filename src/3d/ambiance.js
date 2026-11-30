// Ambiance : soleil et ciel physiques pilotés par l'heure, météo douce, ombres, reflets, étalonnage cinéma.
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator';
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent';
import { SkyMaterial } from '@babylonjs/materials/sky/skyMaterial';
// Shaders du ciel importés tout de suite (le chargement paresseux échoue avec le pré-bundling de Vite)
import '@babylonjs/materials/sky/sky.vertex';
import '@babylonjs/materials/sky/sky.fragment';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import '@babylonjs/core/Meshes/thinInstanceMesh';
import { ReflectionProbe } from '@babylonjs/core/Probes/reflectionProbe';
import { RenderTargetTexture } from '@babylonjs/core/Materials/Textures/renderTargetTexture';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { ParticleSystem } from '@babylonjs/core/Particles/particleSystem';
import '@babylonjs/core/Particles/particleSystemComponent';
import { DefaultRenderingPipeline } from '@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/defaultRenderingPipeline';
import { SSAO2RenderingPipeline } from '@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/ssao2RenderingPipeline';
import '@babylonjs/core/Rendering/geometryBufferRendererSceneComponent';
import '@babylonjs/core/Rendering/prePassRendererSceneComponent';
import '@babylonjs/core/Rendering/depthRendererSceneComponent';
import { DepthOfFieldEffectBlurLevel } from '@babylonjs/core/PostProcesses/depthOfFieldEffect';
import { ImageProcessingConfiguration } from '@babylonjs/core/Materials/imageProcessingConfiguration';
import { ColorCurves } from '@babylonjs/core/Materials/colorCurves';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Scene } from '@babylonjs/core/scene';
import { lin } from './materiaux.js';

// Clés d'ambiance : heure → couleur et force du soleil, ciel ambiant, sol ambiant, brouillard, exposition, lampes (0..1)
const C = (h) => lin(h);
const CLES = [
  { h: 0, sol: C('#9fb0ff'), si: 0.6, ciel: C('#3d4c86'), terre: C('#1a1622'), ai: 0.85, brume: C('#1c2340'), expo: 1.4, lampes: 1, lune: 1 },
  { h: 5.2, sol: C('#a3a9e0'), si: 0.45, ciel: C('#4a4f80'), terre: C('#211b28'), ai: 0.8, brume: C('#2f3050'), expo: 1.35, lampes: 1, lune: 1 },
  { h: 6.4, sol: C('#ffb08a'), si: 0.9, ciel: C('#a99bc0'), terre: C('#3b2c2a'), ai: 0.6, brume: C('#e6b7a2'), expo: 1.1, lampes: 0.5, lune: 0 },
  { h: 8, sol: C('#ffe0bd'), si: 2.4, ciel: C('#b9cde6'), terre: C('#5b4a3a'), ai: 0.75, brume: C('#d9e1e6'), expo: 1, lampes: 0, lune: 0 },
  { h: 12.5, sol: C('#fff4e4'), si: 3.1, ciel: C('#bcd3ef'), terre: C('#5f5040'), ai: 0.8, brume: C('#d6e2ec'), expo: 0.95, lampes: 0, lune: 0 },
  { h: 16.5, sol: C('#ffdcae'), si: 3.0, ciel: C('#b4c6e4'), terre: C('#62503c'), ai: 0.62, brume: C('#e3dccf'), expo: 1, lampes: 0, lune: 0 },
  { h: 18.6, sol: C('#ffb067'), si: 3.4, ciel: C('#93a8d2'), terre: C('#5c4535'), ai: 0.5, brume: C('#efc9a6'), expo: 1.02, lampes: 0.35, lune: 0 },
  { h: 19.6, sol: C('#ff8752'), si: 2.0, ciel: C('#8a8cbc'), terre: C('#4a3030'), ai: 0.5, brume: C('#dba08a'), expo: 1.1, lampes: 0.85, lune: 0 },
  { h: 20.4, sol: C('#c77a8c'), si: 0.5, ciel: C('#5d6196'), terre: C('#2a2028'), ai: 0.75, brume: C('#6f6488'), expo: 1.28, lampes: 1, lune: 0 },
  { h: 21.4, sol: C('#9fb0ff'), si: 0.6, ciel: C('#3d4c86'), terre: C('#1a1622'), ai: 0.85, brume: C('#1c2340'), expo: 1.4, lampes: 1, lune: 1 },
];

export const MOMENTS = [
  { id: 'matin', nom: 'Matin', h: 8.6 },
  { id: 'midi', nom: 'Après-midi', h: 15 },
  { id: 'golden', nom: 'Golden hour', h: 18.75 },
  { id: 'soir', nom: 'Crépuscule', h: 20.05 },
  { id: 'nuit', nom: 'Nuit', h: 22.5 },
];
export const METEOS = [
  { id: 'clair', nom: 'Ciel clair' },
  { id: 'nuageux', nom: 'Voilé' },
  { id: 'pluie', nom: 'Pluie douce' },
];

const tmpC = new Color3();
function lerpC(a, b, t, out) {
  out.r = a.r + (b.r - a.r) * t; out.g = a.g + (b.g - a.g) * t; out.b = a.b + (b.b - a.b) * t;
  return out;
}

export function creerAmbiance(scene, camera, q) {
  const A = { heure: 18.6, vitesse: 0.5, meteo: 'clair', pluie: 0, nuages: 0, lampes: 0, nuit: 0, dialogue: false };

  // Soleil (devient la lune la nuit) et lumière d'ambiance
  const soleil = new DirectionalLight('soleil', new Vector3(-0.5, -0.6, 0.6), scene);
  soleil.autoUpdateExtends = false;
  soleil.autoCalcShadowZBounds = false;
  soleil.orthoLeft = -24; soleil.orthoRight = 24; soleil.orthoTop = 24; soleil.orthoBottom = -24;
  soleil.shadowMinZ = 1; soleil.shadowMaxZ = 140;
  const ciel = new HemisphericLight('ciel', new Vector3(0.1, 1, -0.2), scene);
  ciel.specular = new Color3(0, 0, 0);

  const ombres = new ShadowGenerator(q.ombre, soleil);
  ombres.usePercentageCloserFiltering = true;
  ombres.filteringQuality = q.niveau === 'haut' ? ShadowGenerator.QUALITY_HIGH : q.niveau === 'moyen' ? ShadowGenerator.QUALITY_MEDIUM : ShadowGenerator.QUALITY_LOW;
  ombres.bias = 0.0006;
  ombres.normalBias = 0.025;
  ombres.darkness = 0.12;
  ombres.transparencyShadow = false;

  // Ciel physique (diffusion de Rayleigh et de Mie)
  const ciMat = new SkyMaterial('cielMat', scene);
  ciMat.backFaceCulling = false;
  ciMat.useSunPosition = true;
  ciMat.luminance = 1;
  ciMat.turbidity = 6;
  ciMat.rayleigh = 1.6;
  ciMat.mieCoefficient = 0.006;
  ciMat.mieDirectionalG = 0.86;
  ciMat.disableDepthWrite = true;
  const voute = MeshBuilder.CreateBox('voute', { size: 900 }, scene);
  voute.material = ciMat;
  voute.infiniteDistance = true;
  voute.applyFog = false;
  voute.isPickable = false;

  // Étoiles : un seul maillage instancié, visible la nuit
  const etoiles = MeshBuilder.CreateSphere('etoiles', { diameter: 1.4, segments: 2 }, scene);
  etoiles.material = scene.getMaterialByName('etoile');
  etoiles.applyFog = false;
  etoiles.infiniteDistance = true;
  etoiles.isPickable = false;
  {
    const n = 420, buf = new Float32Array(n * 16);
    for (let i = 0; i < n; i++) {
      const th = Math.random() * Math.PI * 2, el = Math.asin(0.15 + Math.random() * 0.85);
      const R = 380, s = 0.5 + Math.random() * 1.4;
      const x = Math.cos(th) * Math.cos(el) * R, y = Math.sin(el) * R, z = Math.sin(th) * Math.cos(el) * R;
      buf.set([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, x, y, z, 1], i * 16);
    }
    etoiles.thinInstanceSetBuffer('matrix', buf, 16, true);
  }

  // Reflets : sonde du ciel (vitres, eau, sol mouillé), rafraîchie quand l'heure change
  const sonde = new ReflectionProbe('sonde', q.sonde, scene, true, true);
  sonde.renderList.push(voute);
  sonde.refreshRate = RenderTargetTexture.REFRESHRATE_RENDER_ONCE;
  sonde.position = new Vector3(0, 2, 0);
  scene.environmentTexture = sonde.cubeTexture;
  let sondeH = -99;

  // Brouillard atmosphérique (perspective aérienne)
  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.011;
  scene.fogColor = new Color3(0.9, 0.75, 0.6);

  // Pluie douce : traînées étirées qui suivent la caméra
  const goutte = new DynamicTexture('goutte', { width: 8, height: 64 }, scene, false);
  {
    const g = goutte.getContext();
    const grd = g.createLinearGradient(0, 0, 0, 64);
    grd.addColorStop(0, 'rgba(255,255,255,0)');
    grd.addColorStop(1, 'rgba(255,255,255,0.9)');
    g.fillStyle = grd;
    g.fillRect(3, 0, 2, 64);
    goutte.hasAlpha = true;
    goutte.update();
  }
  const pluie = new ParticleSystem('pluie', q.pluie, scene);
  pluie.particleTexture = goutte;
  pluie.emitter = new Vector3(0, 14, 0);
  pluie.minEmitBox = new Vector3(-16, 0, -16);
  pluie.maxEmitBox = new Vector3(16, 2, 16);
  pluie.direction1 = new Vector3(-0.6, -14, 0.3);
  pluie.direction2 = new Vector3(-0.4, -16, 0.5);
  pluie.minLifeTime = 0.9; pluie.maxLifeTime = 1.1;
  pluie.minSize = 0.05; pluie.maxSize = 0.07;
  pluie.minScaleY = 4; pluie.maxScaleY = 6;
  pluie.billboardMode = ParticleSystem.BILLBOARDMODE_STRETCHED;
  pluie.color1 = new Color4(0.85, 0.9, 1, 0.45);
  pluie.color2 = new Color4(0.8, 0.86, 0.95, 0.3);
  pluie.colorDead = new Color4(0.8, 0.86, 0.95, 0);
  pluie.emitRate = 0;
  pluie.blendMode = ParticleSystem.BLENDMODE_STANDARD;
  pluie.start();

  // Post-traitement : ACES, bloom léger, étalonnage (ombres froides, lumières dorées), vignette, grain
  let ssao = null;
  if (q.ssao && SSAO2RenderingPipeline.IsSupported) {
    ssao = new SSAO2RenderingPipeline('ssao', scene, { ssaoRatio: 0.5, blurRatio: 0.5 }, [camera], false);
    ssao.radius = 1.1;
    ssao.totalStrength = 1.05;
    ssao.base = 0.12;
    ssao.samples = 16;
    ssao.maxZ = 70;
    ssao.minZAspect = 0.5;
    ssao.expensiveBlur = true;
  }
  const pp = new DefaultRenderingPipeline('pp', true, scene, [camera]);
  pp.samples = q.msaa;
  pp.fxaaEnabled = q.msaa < 2;
  pp.bloomEnabled = true;
  pp.bloomThreshold = 0.78;
  pp.bloomWeight = 0.32;
  pp.bloomKernel = q.niveau === 'bas' ? 32 : 64;
  pp.bloomScale = 0.5;
  pp.imageProcessingEnabled = true;
  const ip = pp.imageProcessing;
  ip.toneMappingEnabled = true;
  ip.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
  ip.exposure = 1.05;
  ip.contrast = 1.12;
  ip.vignetteEnabled = true;
  ip.vignetteWeight = 1.4;
  ip.vignetteStretch = 0.2;
  ip.vignetteColor = new Color4(0.16, 0.07, 0.04, 0);
  ip.vignetteCameraFov = 0.55;
  ip.colorCurvesEnabled = true;
  const cc = new ColorCurves();
  cc.globalSaturation = 8;
  cc.highlightsHue = 38; cc.highlightsDensity = 26; cc.highlightsSaturation = 18;
  cc.shadowsHue = 220; cc.shadowsDensity = 22; cc.shadowsSaturation = 18;
  cc.midtonesHue = 28; cc.midtonesDensity = 6;
  ip.colorCurves = cc;
  pp.grainEnabled = q.niveau !== 'bas';
  pp.grain.intensity = 5;
  pp.grain.animated = true;
  pp.sharpenEnabled = q.niveau === 'haut';
  pp.sharpen.edgeAmount = 0.18;
  pp.depthOfFieldBlurLevel = DepthOfFieldEffectBlurLevel.Low;
  pp.depthOfFieldEnabled = false;

  const lampesMat = ['ampoule', 'abatjour'].map((n) => scene.getMaterialByName(n));
  const vitres = ['verre', 'verreVoisin'].map((n) => scene.getMaterialByName(n));
  const lumieres = []; // lumières intérieures et cheminée : { l, base, feu }

  const sunDir = new Vector3(), centre = new Vector3();
  const etat = { sol: new Color3(), ciel: new Color3(), terre: new Color3(), brume: new Color3() };

  function cle(h) {
    let a = CLES[CLES.length - 1], b = CLES[0];
    for (let i = 0; i < CLES.length - 1; i++) if (h >= CLES[i].h && h < CLES[i + 1].h) { a = CLES[i]; b = CLES[i + 1]; break; }
    const span = (b.h - a.h + 24) % 24 || 24;
    const t = ((h - a.h + 24) % 24) / span;
    const s = t * t * (3 - 2 * t);
    lerpC(a.sol, b.sol, s, etat.sol);
    lerpC(a.ciel, b.ciel, s, etat.ciel);
    lerpC(a.terre, b.terre, s, etat.terre);
    lerpC(a.brume, b.brume, s, etat.brume);
    etat.si = a.si + (b.si - a.si) * s;
    etat.ai = a.ai + (b.ai - a.ai) * s;
    etat.expo = a.expo + (b.expo - a.expo) * s;
    etat.lampes = a.lampes + (b.lampes - a.lampes) * s;
    etat.lune = a.lune + (b.lune - a.lune) * s;
    return etat;
  }

  function appliquer(dt, cible) {
    const h = A.heure;
    // Course du soleil : lever 6 h 30, coucher 20 h, au sud (côté parc) pour éclairer les façades
    const th = ((h - 6.3) / 14.2) * Math.PI;
    const el = Math.sin(th);
    sunDir.set(Math.cos(th) * 0.9, el * 0.95, -0.55).normalize();
    ciMat.sunPosition.copyFrom(sunDir).scaleInPlace(100);
    const E = cle(h);

    // Météo : transitions douces
    const cibleNuages = A.meteo === 'clair' ? 0 : A.meteo === 'nuageux' ? 0.7 : 1;
    const ciblePluie = A.meteo === 'pluie' ? 1 : 0;
    const k = 1 - Math.exp(-dt * 0.8);
    A.nuages += (cibleNuages - A.nuages) * k;
    A.pluie += (ciblePluie - A.pluie) * k;
    const N = A.nuages;

    // Lumière directionnelle : soleil le jour, lune la nuit (lumière froide venant d'en haut)
    if (el > -0.02) soleil.direction.copyFrom(sunDir).scaleInPlace(-1);
    else soleil.direction.set(0.35, -0.85, 0.4);
    soleil.direction.normalize();
    soleil.diffuse.copyFrom(E.sol);
    soleil.specular.copyFrom(E.sol);
    soleil.intensity = E.si * (1 - N * 0.62) * (el > -0.02 ? Math.min(1, (el + 0.02) * 8) : E.lune * 0.85);
    ombres.darkness = 0.12 + N * 0.45;

    ciel.diffuse.copyFrom(E.ciel);
    ciel.groundColor.copyFrom(E.terre);
    ciel.intensity = E.ai * (1 + N * 0.25);

    ciMat.turbidity = 6 + N * 14;
    ciMat.rayleigh = 1.6 - N * 0.9;
    ciMat.luminance = 1 - N * 0.35;
    ciMat.mieCoefficient = 0.006 + N * 0.01;
    const nuit = Math.max(0, Math.min(1, E.lune));
    A.nuit = nuit;
    etoiles.material.emissiveIntensity = nuit * (1 - N) * 1.6;
    etoiles.setEnabled(nuit > 0.02 && N < 0.9);

    scene.fogColor.copyFrom(lerpC(E.brume, tmpC.set(0.55, 0.58, 0.62), N * 0.6, tmpC));
    scene.fogDensity = 0.0042 + N * 0.006 + A.pluie * 0.005;
    ip.exposure = E.expo * (1 + N * 0.08);

    // Lampes, vitres et foyers
    A.lampes = Math.min(1, E.lampes + N * 0.25);
    for (const m of lampesMat) m.emissiveIntensity = 0.15 + A.lampes * 2.6;
    for (const m of vitres) m.emissiveIntensity = A.lampes * (m.name === 'verre' ? 0.55 : 0.7);
    if (scene.__halo) scene.__halo.alpha = A.lampes * 0.5;
    for (const L of lumieres) {
      const f = L.feu ? 0.85 + Math.sin(performance.now() * 0.011) * 0.08 + Math.sin(performance.now() * 0.027) * 0.07 : 1;
      L.l.intensity = L.base * (L.jour + (1 - L.jour) * A.lampes) * f;
    }

    // Sol mouillé : plus sombre et plus brillant (reflets du ciel)
    for (const w of scene.__mouillables || []) {
      w.m.roughness = w.r * (1 - A.pluie * 0.6);
      w.m.albedoColor.copyFrom(w.c).scaleInPlace(1 - A.pluie * 0.25);
    }
    pluie.emitRate = A.pluie * q.pluie * 1.1;
    pluie.emitter.set(cible.x, cible.y + 12, cible.z);

    // Ombres cadrées autour du joueur (nettes de près)
    centre.copyFrom(cible);
    soleil.position.copyFrom(soleil.direction).scaleInPlace(-70).addInPlace(centre);

    // Sonde du ciel : on la rafraîchit quand le ciel a vraiment changé
    if (Math.abs(h - sondeH) > 0.12 || Math.abs(N - (A._nSonde || 0)) > 0.05) {
      sondeH = h;
      A._nSonde = N;
      sonde.cubeTexture.resetRefreshCounter();
    }
  }

  return {
    A, soleil, ciel, ombres, pp, ssao, voute, lumieres,
    ajouterLumiere(l, base, o = {}) { lumieres.push({ l, base, jour: o.jour ?? 0.25, feu: !!o.feu }); },
    update(dt, cible) {
      if (!A.pause) A.heure = (A.heure + (dt * A.vitesse) / 60) % 24;
      appliquer(dt, cible);
    },
    // Profondeur de champ cinéma pendant une discussion (niveau haut seulement)
    focus(dist) {
      if (!q.dof) return;
      if (dist == null) { pp.depthOfFieldEnabled = false; return; }
      pp.depthOfFieldEnabled = true;
      pp.depthOfField.focalLength = 60;
      pp.depthOfField.fStop = 2.2;
      pp.depthOfField.focusDistance = dist * 1000;
    },
  };
}
