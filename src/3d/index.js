// Point d'entrée de Destino 3D (chargé à la demande). Monte le canevas, construit le quartier,
// fait tourner la boucle (qualité adaptative, pause quand l'onglet est caché) et se démonte proprement.
import './style-3d.css';
import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { Vector3, Matrix } from '@babylonjs/core/Maths/math.vector';
import { Color4 } from '@babylonjs/core/Maths/math.color';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { SceneInstrumentation } from '@babylonjs/core/Instrumentation/sceneInstrumentation';
import { creerTextures } from './textures.js';
import { creerMateriaux } from './materiaux.js';
import { creerAmbiance, MOMENTS, METEOS } from './ambiance.js';
import { creerMonde } from './monde.js';
import { creerMaison } from './maison.js';
import { creerFabrique } from './characters/fabrique.js';
import { creerNavigation } from './navigation.js';
import { creerNuages } from './nuages.js';
import { distribution, Cerveau } from './pnj.js';
import { creerCamera, creerControle } from './controle.js';
import { creerSocial } from './social.js';
import { creerHud } from './hud.js';
import { creerPanneaux } from './panneaux.js';
import { lireReglages, libelle } from './reglages.js';
import { modeDemande } from './characters/catalogue.js';

function qualite() {
  let forcee = null;
  try { forcee = new URLSearchParams(location.search).get('q3d') || localStorage.getItem('destino.q3d'); } catch { /* stockage indisponible */ }
  const mobile = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent);
  // Carte graphique intégrée ou logicielle : jamais « haut » d'office (mesuré : Intel intégré, 1080p, haut ≈ 36 i/s)
  let gpuModeste = false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    const carte = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl?.getParameter(gl.RENDERER) || '';
    gpuModeste = /Intel|UHD|Iris|Mali|Adreno|PowerVR|Apple GPU|Microsoft Basic|SwiftShader|llvmpipe|Radeon\(TM\) Graphics|Vega \d+ Graphics/i.test(carte);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch { /* pas de WebGL : la 3D échouera proprement plus loin */ }
  const niveau = ['haut', 'moyen', 'bas'].includes(forcee) ? forcee : mobile ? 'bas' : gpuModeste ? 'moyen' : (navigator.hardwareConcurrency || 4) >= 8 ? 'haut' : 'moyen';
  return {
    niveau,
    ombre: niveau === 'haut' ? 2048 : 1024,
    ssao: niveau === 'haut',
    dof: niveau === 'haut',
    msaa: niveau === 'haut' ? 4 : 1, // moyen : FXAA (le MSAA du post-traitement coûte cher sur carte intégrée)
    lumieres: niveau === 'haut' ? 3 : niveau === 'moyen' ? 2 : 1,
    relief: niveau !== 'bas',
    sonde: niveau === 'haut' ? 128 : 64,
    pluie: niveau === 'haut' ? 2600 : niveau === 'moyen' ? 1800 : 800,
    tex: niveau === 'bas' ? 256 : 512,
    pnj: niveau === 'bas' ? 7 : 10,
    dprMax: niveau === 'haut' ? 2 : niveau === 'moyen' ? 1.5 : 1.25,
  };
}

const frame = () => new Promise((r) => requestAnimationFrame(() => r()));

export async function ouvrirQuartier(pont) {
  const racine = document.createElement('div');
  racine.className = 'q3d';
  racine.innerHTML = '<canvas aria-label="Le quartier en 3D"></canvas>';
  document.body.appendChild(racine);
  const canvas = racine.querySelector('canvas');
  let fermer = () => {};
  const etatPartie = () => pont.etat?.() || null;

  let ctx = {};
  const hud = creerHud(racine, {
    onQuitter: () => fermer(),
    onPause: () => ctx.panneaux?.ouvrir('pause'),
    onMoment: () => {
      const A = ctx.amb.A;
      const i = MOMENTS.findIndex((m) => m.h > A.heure + 0.3);
      A.heure = MOMENTS[i < 0 ? 0 : i].h;
    },
    onMeteo: () => {
      const A = ctx.amb.A;
      A.meteo = METEOS[(METEOS.findIndex((m) => m.id === A.meteo) + 1) % METEOS.length].id;
    },
    onInvite: () => ctx.proche && ctx.social.ouvrir(ctx.proche),
    onChoix: (id) => ctx.social.choisir(id),
    onFermer: () => ctx.social.fermer(),
    onMarqueur: (p) => ctx.marqueur?.(p),
  });

  const q = qualite();
  try {
    hud.chargement(0.05, 'Démarrage du moteur…');
    await frame();
    const engine = new Engine(canvas, true, { stencil: true, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }, false);
    const dprBase = Math.min(window.devicePixelRatio || 1, q.dprMax);
    let echelle = 1 / dprBase;
    engine.setHardwareScalingLevel(echelle);
    const scene = new Scene(engine);
    scene.clearColor = new Color4(0.9, 0.75, 0.6, 1);
    scene.skipPointerMovePicking = true;
    scene.constantlyUpdateMeshUnderPointer = false;
    scene.ambientColor.set(0, 0, 0);

    hud.chargement(0.15, 'Textures du quartier…');
    await frame();
    const T = creerTextures(scene, q.tex);
    const M = creerMateriaux(scene, T, q);
    scene.__mouillables = M.mouillables;

    hud.chargement(0.3, 'Lumière de fin de journée…');
    await frame();
    const cam = creerCamera(scene, canvas);
    const amb = creerAmbiance(scene, cam, q);
    ctx.amb = amb;

    hud.chargement(0.45, 'La rue, le parc, les voisins…');
    await frame();
    const col = { boites: [], cercles: [] };
    const monde = creerMonde(scene, M, amb, q, col);
    hud.chargement(0.6, 'La maison…');
    await frame();
    const maison = creerMaison(scene, M, amb, q, col);
    const nav = creerNavigation(col);
    const nuages = creerNuages(scene, q);

    hud.chargement(0.72, 'Les habitants…');
    await frame();
    const S = etatPartie();
    const { joueur: jDef, pnjs: defs } = distribution(S, q.pnj);
    // Personnages : modèle glTF si le catalogue en propose un et qu'il se charge, sinon procédural. Réglage
    // « Personnages : simples » → tous procéduraux (l'adresse ?perso3d=… reste prioritaire pour les tests)
    const simples = lireReglages().personnages === 'simples' && !modeDemande();
    const fab = creerFabrique(scene, { base: import.meta.env.BASE_URL, mode: simples ? 'off' : undefined });
    const joueur = await fab.creer(M.perso, { ...jDef, id: 'joueur' }, amb.ombres);
    joueur.placer(-6, 5.2, Math.PI);
    hud.moi(jDef, S ? `${S.age} ans · ta vie` : 'Mode découverte');
    ctx = Object.assign(ctx, { hud, pont, joueur, joueurDef: jDef, amb, cerveaux: [], enDialogue: false, temps: 0 });
    const persos = [];
    for (const d of defs) {
      const c = await fab.creer(M.perso, d, amb.ombres);
      const p = { def: d, c };
      p.cerveau = new Cerveau(d, c, monde, ctx);
      ctx.cerveaux.push(p.cerveau);
      persos.push(p);
    }
    ctx.persos = persos;
    ctx.col = col;
    ctx.nav = nav;
    for (const p of persos) p.cerveau.installer();

    // Projection monde → écran (pixels CSS) pour les bulles et les clics
    const vp = { x: 0, y: 0 };
    const tmpP = new Vector3();
    const ecran = (v) => {
      const w = engine.getRenderWidth(), h = engine.getRenderHeight();
      Vector3.ProjectToRef(v, Matrix.IdentityReadOnly, scene.getTransformMatrix(), cam.viewport.toGlobal(w, h), tmpP);
      if (tmpP.z < 0 || tmpP.z > 1) return null;
      const k = canvas.clientWidth / w;
      vp.x = tmpP.x * k; vp.y = tmpP.y * k;
      return vp;
    };

    // Marqueur de destination au sol
    const marq = MeshBuilder.CreateTorus('marqueur', { diameter: 0.6, thickness: 0.05, tessellation: 32 }, scene);
    marq.material = M.ampoule;
    marq.isPickable = false;
    marq.setEnabled(false);
    ctx.marqueur = (p) => { marq.setEnabled(!!p); if (p) marq.position.set(p.x, 0.04, p.z); };

    const controle = creerControle({ scene, canvas, cam, joueur, col, persos, monde, maison, hud, ecran, nav, reglages: lireReglages(), dev: pont.dev });
    ctx.controle = controle;
    const social = creerSocial(ctx);
    ctx.social = social;

    // Panneaux (pause, commandes, réglages, carte) et téléphone de Destino par-dessus le quartier
    const tactile = matchMedia('(pointer: coarse)').matches;
    const telDispo = () => !!pont.telDispo?.();
    const telephone = () => { if (telDispo()) pont.telephone(); else hud.toast('Pas de téléphone pour le moment.'); };
    const panneaux = creerPanneaux(racine, {
      tactile, dev: pont.dev, controle, monde, col, persos, joueur, maison, telDispo,
      onQuitter: () => fermer(), onTelephone: telephone,
      appliquer: (r, profil) => {
        controle.appliquerReglages(r);
        racine.style.setProperty('--q-texte', r.texte);
        racine.classList.toggle('q-calme', r.calme);
        hud.aide(r.touches, (t) => libelle(t, profil));
      },
    });
    ctx.panneaux = panneaux;
    controle.etat.bloque = () => !!panneaux.ouvert || panneaux.ecoute || !!pont.telOuvert?.();
    const NOMS_VUES = { suivi: 'Vue de suivi', iso: 'Vue isométrique', libre: 'Caméra libre (développement)' };
    let selection = null; // personne choisie avec Tab

    hud.chargement(0.86, 'Préparation des shaders…');
    await frame();
    await scene.whenReadyAsync();
    hud.chargement(1, 'Bienvenue.');
    await frame();

    // Mesures (mode dev) : images par seconde et appels de dessin
    const instru = pont.dev ? new SceneInstrumentation(scene) : null;
    if (instru) instru.captureFrameTime = true;

    // Boucle
    let t = 0, mesure = 0, frames = 0, bons = 0;
    const tmpJ = new Vector3();
    const boucle = () => {
      // Changement de résolution appliqué avant le rendu : redimensionner le canevas l'efface, et le faire
      // après scene.render() affichait une image noire à chaque ajustement de la qualité adaptative.
      if (engine.getHardwareScalingLevel() !== echelle) engine.setHardwareScalingLevel(echelle);
      const dt = Math.min(0.05, engine.getDeltaTime() / 1000);
      t += dt;
      ctx.temps = t;
      const dCam = controle.update(dt);
      const E = controle.etat;
      if (E.echap) {
        E.echap = false;
        if (pont.telOuvert?.()) pont.fermerTelephone();
        else if (social.cible) social.fermer();
        else if (panneaux.ouvert) panneaux.fermer();
        else if (selection) selection = null;
        else panneaux.ouvrir('pause');
      }
      if (E.carte) { E.carte = false; if (!social.cible) panneaux.basculer('carte'); }
      if (E.telephone) { E.telephone = false; telephone(); }
      if (E.camera) { E.camera = false; hud.toast(NOMS_VUES[controle.changerMode()]); }
      if (E.recentrer) { E.recentrer = false; controle.recentrer(); }
      if (E.suivant) {
        // Tab : personne suivante, de la plus proche à la plus lointaine (dans un rayon de 18 m)
        E.suivant = false;
        const liste = persos.filter((p) => Math.hypot(p.c.pos.x - joueur.pos.x, p.c.pos.z - joueur.pos.z) < 18)
          .sort((a, b) => Math.hypot(a.c.pos.x - joueur.pos.x, a.c.pos.z - joueur.pos.z) - Math.hypot(b.c.pos.x - joueur.pos.x, b.c.pos.z - joueur.pos.z));
        selection = liste.length ? liste[(liste.indexOf(selection) + 1) % liste.length] : null;
        if (!selection) hud.toast('Personne autour de toi.');
      }
      panneaux.update(dt);
      if (controle.etat.ouvrirPnj) { social.ouvrir(controle.etat.ouvrirPnj); controle.etat.ouvrirPnj = null; }
      // Personne à proximité : invite « Parler à … »
      let proche = null, bd = 2.3;
      if (!social.cible) for (const p of persos) {
        const d = Math.hypot(p.c.pos.x - joueur.pos.x, p.c.pos.z - joueur.pos.z);
        if (d < bd) { bd = d; proche = p; }
      }
      ctx.proche = proche;
      if (social.cible) selection = null;
      hud.invite(selection && selection !== proche ? `Aller voir ${selection.def.prenom}` : proche ? `Parler à ${proche.def.prenom}` : null);
      hud.cible(selection?.c || null);
      if (E.interagir) {
        E.interagir = false;
        if (selection && selection !== proche) controle.allerVers(selection);
        else if (proche) social.ouvrir(proche);
        selection = null;
      }
      for (const p of persos) p.cerveau.update(dt, t, joueur);
      joueur.update(dt, t);
      for (const p of persos) p.c.update(dt, t);
      social.update(dt);
      maison.update(dt, joueur.pos, cam.position, t);
      amb.update(dt, tmpJ.set(joueur.pos.x, 0, joueur.pos.z));
      nuages.update(amb.A, dt);
      amb.focus(dCam);
      monde.lucioles.emitRate = amb.A.nuit > 0.3 && amb.A.pluie < 0.3 ? 14 : 0;
      monde.jet.emitRate = amb.A.pluie > 0.8 ? 120 : q.niveau === 'bas' ? 220 : 480;
      if (marq.isEnabled()) { marq.rotation.y += dt; marq.scaling.setAll(1 + Math.sin(t * 6) * 0.08); }
      const mom = MOMENTS.reduce((b, m) => (Math.abs(m.h - amb.A.heure) < Math.abs(b.h - amb.A.heure) ? m : b), MOMENTS[0]);
      hud.horloge(amb.A.heure, mom.nom, METEOS.find((m) => m.id === amb.A.meteo), amb.A.nuit);
      scene.render();
      hud.update(dt, ecran);

      // Qualité adaptative : objectif 60 i/s. On baisse la résolution sous 56 i/s, on la remonte quand on tient 60
      mesure += dt; frames++;
      if (mesure > 1.2) {
        const fps = frames / mesure;
        if (fps < 56 && echelle < 1 / 0.6) { echelle = Math.min(1 / 0.6, echelle * 1.12); bons = 0; }
        else if (fps > 59.3 && echelle > 1 / dprBase + 0.01) { if (++bons > 3) { echelle = Math.max(1 / dprBase, echelle / 1.06); bons = 0; } }
        if (instru) hud.dev(`${fps.toFixed(0)} i/s · ${instru.drawCallsCounter.current} appels · résolution ×${(1 / echelle).toFixed(2)} · ${q.niveau}${fab.bilan.gltf ? ` · ${fab.bilan.gltf} perso glTF` : ''}${fab.bilan.echecs.length ? ' · repli procédural' : ''}`);
        mesure = 0; frames = 0;
      }
    };
    engine.runRenderLoop(boucle);
    hud.pret();

    const onResize = () => engine.resize();
    const onVis = () => { if (document.hidden) engine.stopRenderLoop(); else engine.runRenderLoop(boucle); };
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    if (pont.dev) window.destino3d = { scene, engine, amb, joueur, persos, cam, fab, maison, social, controle, nav, panneaux, instru };

    fermer = () => {
      engine.stopRenderLoop();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      controle.dispose();
      panneaux.dispose();
      if (pont.telOuvert?.()) pont.fermerTelephone();
      fab.dispose();
      scene.dispose();
      engine.dispose();
      racine.remove();
      if (pont.dev) delete window.destino3d;
      pont.fermer?.();
    };
    return { fermer };
  } catch (e) {
    console.error(e);
    hud.erreur('La 3D n’a pas pu démarrer sur cet appareil.');
    fermer = () => { racine.remove(); pont.fermer?.(); };
    setTimeout(() => fermer(), 3500);
    return { fermer };
  }
}
