// Aperçu 3D de l'éditeur de personnage (V2.1.5), chargé à la demande. Le personnage modélisé (glTF) est
// posé sur le décor 2D de l'éditeur (canevas transparent), en lumière de studio chaude : il tourne au glisser,
// se cadre en pied ou sur le visage, et suit en direct chaque réglage. Rien n'est écrit dans l'état du jeu :
// l'éditeur garde la main sur le « look », l'aperçu ne fait que l'afficher.
import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { ImageProcessingConfiguration } from '@babylonjs/core/Materials/imageProcessingConfiguration';
import { creerFabrique } from './characters/fabrique.js';
import { modeDemande, TESTS } from './characters/catalogue.js';

// Cadrages : cible (hauteur) et distance ; le visage suit la hauteur des yeux du personnage
const CADRES = { pied: { y: 0.92, r: 3.3 }, visage: { y: null, r: 1.05 } };

export async function creerApercu(conteneur, { base = '/' } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'ap3d-canvas';
  canvas.setAttribute('aria-label', 'Aperçu 3D du personnage : glisser pour le faire tourner');
  conteneur.appendChild(canvas);

  const engine = new Engine(canvas, true, { alpha: true, premultipliedAlpha: false, antialias: true, stencil: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }, false);
  engine.setHardwareScalingLevel(1 / Math.min(window.devicePixelRatio || 1, 1.5));
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0, 0, 0, 0);
  scene.skipPointerMovePicking = true;
  scene.ambientColor.set(0, 0, 0);
  const ip = scene.imageProcessingConfiguration;
  ip.toneMappingEnabled = true;
  ip.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
  ip.exposure = 1.15;

  // Studio chaud (bible : lumière dorée, jamais froide) : ciel doux, lumière principale de trois quarts, contre-jour
  const ciel = new HemisphericLight('ap_ciel', new Vector3(0.2, 1, 0.3), scene);
  ciel.diffuse = new Color3(1, 0.93, 0.85);
  ciel.groundColor = new Color3(0.42, 0.3, 0.24);
  ciel.specular = new Color3(0, 0, 0);
  ciel.intensity = 0.95;
  const cle = new DirectionalLight('ap_cle', new Vector3(-0.45, -0.55, -0.7), scene);
  cle.diffuse = new Color3(1, 0.9, 0.78);
  cle.intensity = 2.1;
  const contre = new DirectionalLight('ap_contre', new Vector3(0.5, -0.35, 0.8), scene);
  contre.diffuse = new Color3(1, 0.78, 0.6);
  contre.intensity = 1.5;

  // Ombre de contact : disque à dégradé radial sous les pieds
  const tex = new DynamicTexture('ap_ombre', 128, scene, false);
  const c2 = tex.getContext();
  const g = c2.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(40,22,12,0.55)');
  g.addColorStop(1, 'rgba(40,22,12,0)');
  c2.fillStyle = g;
  c2.fillRect(0, 0, 128, 128);
  tex.hasAlpha = true;
  tex.update();
  const sol = MeshBuilder.CreateGround('ap_sol', { width: 1.3, height: 1.3 }, scene);
  const ms = new StandardMaterial('ap_sol', scene);
  ms.diffuseTexture = tex;
  ms.useAlphaFromDiffuseTexture = true;
  ms.disableLighting = true;
  ms.emissiveColor = new Color3(1, 1, 1);
  sol.material = ms;
  sol.position.y = 0.003;
  sol.isPickable = false;

  const cam = new ArcRotateCamera('ap_cam', Math.PI / 2, 1.42, CADRES.pied.r, new Vector3(0, CADRES.pied.y, 0), scene);
  cam.minZ = 0.05;
  cam.fov = 0.7;

  // Personnage : le modèle de l'adresse (?perso3d=…) s'il existe, sinon le corps MPFB ; jamais de repli procédural
  // ici (l'aperçu se ferme plutôt et l'éditeur 2D reste)
  const demande = modeDemande();
  const mode = TESTS[demande] ? demande : 'mpfb';
  const fab = creerFabrique(scene, { base, mode });
  let perso = null, cadre = 'pied', yaw = 0, jeton = 0, derniere = '';
  const cible = new Vector3(0, CADRES.pied.y, 0);
  let rayon = CADRES.pied.r;

  async function construire(def) {
    const j = ++jeton;
    const p = await fab.creer(null, { ...def, id: 'apercu' + j }, null, { repli: false });
    if (j !== jeton || disposed) { p?.dispose(); return; } // un réglage plus récent est arrivé entre-temps
    if (!p) throw new Error('modèle 3D indisponible');
    p.placer(0, 0, yaw);
    p.emotion?.('joie');
    perso?.dispose();
    perso = p;
  }

  // Rotation au glisser (souris et doigt) ; le défilement de la page n'est pas capturé hors du canevas
  let glisse = null;
  canvas.addEventListener('pointerdown', (e) => { glisse = { x: e.clientX, yaw }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!glisse) return;
    yaw = glisse.yaw + (e.clientX - glisse.x) * 0.012;
    if (perso) { perso.yaw = perso.yawCible = yaw; }
  });
  const lacher = () => { glisse = null; };
  canvas.addEventListener('pointerup', lacher);
  canvas.addEventListener('pointercancel', lacher);

  // Boucle : seulement quand l'aperçu est visible (onglet affiché, canevas à l'écran)
  let visible = true, disposed = false, t = 0;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; basculer(); });
  io.observe(canvas);
  const onVis = () => basculer();
  document.addEventListener('visibilitychange', onVis);
  const resize = () => engine.resize();
  const ro = new ResizeObserver(resize);
  ro.observe(conteneur);
  function boucle() {
    const dt = Math.min(engine.getDeltaTime() / 1000, 0.05);
    t += dt;
    if (perso) {
      perso.update(dt, t);
      const C = CADRES[cadre];
      const y = C.y ?? perso.hauteurYeux() - 0.07;
      const k = Math.min(1, dt * 6);
      cible.y += (y - cible.y) * k;
      rayon += (C.r - rayon) * k;
      cam.target.copyFrom(cible);
      cam.radius = rayon;
      cam.beta += ((cadre === 'visage' ? 1.5 : 1.42) - cam.beta) * k;
    }
    scene.render();
  }
  let tourne = false;
  function basculer() {
    const doit = visible && !disposed && document.visibilityState === 'visible';
    if (doit && !tourne) engine.runRenderLoop(boucle);
    else if (!doit && tourne) engine.stopRenderLoop(boucle);
    tourne = doit;
  }

  if (import.meta.env.DEV) window.__apercu = { scene, cam, get perso() { return perso; } }; // inspection (dev)
  return {
    // def : { genre, age, look, outfit } ; reconstruit le personnage seulement si quelque chose a changé
    async maj(def) {
      const cle = JSON.stringify(def);
      if (cle === derniere) return;
      derniere = cle;
      await construire(def);
      basculer();
    },
    // Curseurs du visage pendant le glisser : clés de forme réglées directement, sans reconstruire
    formes(forme) { perso?.visage?.formes(forme); },
    cadrer(c) { if (CADRES[c]) cadre = c; },
    get cadre() { return cadre; },
    get pret() { return !!perso; },
    dispose() {
      disposed = true;
      jeton++;
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      engine.stopRenderLoop();
      perso?.dispose();
      fab.dispose();
      scene.dispose();
      engine.dispose();
      canvas.remove();
    },
  };
}
