// Déplacements et caméra : ZQSD/flèches (relatif à la caméra), clic ou toucher pour aller quelque part,
// joystick sur mobile, caméra orbitale qui suit en douceur, évite les murs et cadre les discussions.
import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera';
import { Vector3, Matrix } from '@babylonjs/core/Maths/math.vector';
import '@babylonjs/core/Culling/ray';
import { repousserDecor } from './collisions.js';
import { actionsDe } from './reglages.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function creerCamera(scene, canvas) {
  const cam = new ArcRotateCamera('cam', -Math.PI / 2 - 0.35, 1.18, 9, new Vector3(-6, 1.2, 4), scene);
  cam.lowerRadiusLimit = 2.4;
  cam.upperRadiusLimit = 15;
  cam.lowerBetaLimit = 0.4;
  cam.upperBetaLimit = 1.5;
  cam.panningSensibility = 0;
  cam.angularSensibilityX = 1500;
  cam.angularSensibilityY = 1500;
  cam.inertia = 0.86;
  cam.minZ = 0.1;
  cam.maxZ = 1200;
  cam.fov = 0.72;
  cam.inputs.removeByType('ArcRotateCameraKeyboardMoveInput');
  // Pas de zoom (retour des joueurs : le zoom faisait des cadrages bizarres) : molette retirée, pincement
  // neutralisé ; la distance de la caméra est entièrement pilotée par le jeu (controle.update)
  cam.inputs.removeByType('ArcRotateCameraMouseWheelInput');
  cam.pinchDeltaPercentage = 0;
  cam.pinchPrecision = 1e9;
  cam.attachControl(canvas, true);
  // Souris : le clic gauche sert à se déplacer, la caméra tourne au clic droit (ou molette enfoncée).
  // Écran tactile : un doigt fait toujours tourner la caméra. Choix fait à chaque appui, avant Babylon.
  const ptr = cam.inputs.attached.pointers;
  // Babylon 9 : table des commandes (par défaut clic gauche = rotation, clic droit = panoramique).
  // Ici tous les boutons font tourner ; le filtre ci-dessous écarte le clic gauche de la souris.
  const im = cam.movement?.input;
  if (im?.setInteraction) for (const button of [0, 1, 2]) im.setInteraction('pointer', { button }, 'rotate');
  if (ptr) {
    const choisir = (e) => { ptr.buttons = e.pointerType === 'mouse' ? [1, 2] : [0, 1, 2]; };
    canvas.parentElement?.addEventListener('pointerdown', choisir, true);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  return cam;
}

export function creerControle({ scene, canvas, cam, joueur, col, persos, monde, maison, hud, ecran, nav, reglages, dev }) {
  const actifs = new Set(); // actions maintenues (déplacements, course, rotation)
  let R = reglages;
  const vf = new Vector3(), vr = new Vector3(), tmp = new Vector3(), cibleCam = new Vector3();
  let destination = null, versPnj = null, dialogue = null;
  // Repère de marche figé au début d'un appui (sinon la caméra qui pivote ferait tourner le joueur en rond)
  const refF = new Vector3(), refR = new Vector3();
  let refCle = '', glisse = false;
  // Étapes du chemin vers la destination ou la personne visée (recalculé régulièrement pour une personne)
  let etapes = [], recalcul = 0;
  const tracer = (x, z) => { etapes = nav?.chemin(joueur.pos.x, joueur.pos.z, x, z) || [{ x, z }]; };
  let rVoulu = cam.radius, rPose = cam.radius;
  const etat = { course: false, ouvrirPnj: null };
  // Modes de caméra : suivi (orbitale derrière le joueur), isométrique (vue de haut, rotation par quarts de
  // tour), libre (développement : la caméra ne suit plus le joueur, les touches la déplacent)
  const MODES = dev ? ['suivi', 'iso', 'libre'] : ['suivi', 'iso'];
  let mode = 'suivi', alphaCible = null, recentrage = 0;
  const MAINTENUES = new Set(['avancer', 'reculer', 'gauche', 'droite', 'courir', 'tournerG', 'tournerD']);
  const UNIQUES = { interagir: 'interagir', pause: 'echap', recentrer: 'recentrer', camera: 'camera', carte: 'carte', telephone: 'telephone', suivant: 'suivant' };

  const onKey = (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const down = e.type === 'keydown';
    const acts = actionsDe(R, e);
    if (!acts.length) return;
    // Panneau ou téléphone ouvert : seule la touche Pause (Échap) passe, pour les refermer
    if (etat.bloque?.() && !(down && acts.includes('pause'))) { if (!down) for (const a of acts) actifs.delete(a); return; }
    for (const act of acts) {
      if (MAINTENUES.has(act)) {
        if (down) actifs.add(act); else actifs.delete(act);
        if (down && !dialogue && ['avancer', 'reculer', 'gauche', 'droite'].includes(act)) { destination = null; versPnj = null; }
        // Vue isométrique : quart de tour à chaque appui
        if (down && !e.repeat && mode === 'iso' && (act === 'tournerG' || act === 'tournerD')) alphaCible = (alphaCible ?? cam.alpha) + (act === 'tournerG' ? -1 : 1) * Math.PI / 2;
      } else if (down && !e.repeat && UNIQUES[act]) etat[UNIQUES[act]] = true;
    }
    e.preventDefault();
  };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  const onBlur = () => actifs.clear();
  window.addEventListener('blur', onBlur);

  // Clic court = aller à cet endroit (ou vers la personne cliquée)
  let down = null;
  const pd = (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; glisse = e.pointerType !== 'mouse' || e.button !== 0; };
  const pu = (e) => {
    glisse = false;
    if (!down || dialogue) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > 8 || performance.now() - down.t > 380) return;
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    // Personne cliquée ?
    let best = null, bd = 48;
    for (const p of persos) {
      const s = ecran(p.c.teteMonde(tmp).subtractInPlace(new Vector3(0, 0.6, 0)));
      if (!s) continue;
      const d = Math.hypot(s.x - x, s.y - y);
      if (d < bd) { bd = d; best = p; }
    }
    if (best) { versPnj = best; destination = null; recalcul = 0; return; }
    const ray = scene.createPickingRay(x, y, Matrix.Identity(), cam);
    if (ray.direction.y < -0.01) {
      const t = -ray.origin.y / ray.direction.y;
      destination = { x: ray.origin.x + ray.direction.x * t, z: ray.origin.z + ray.direction.z * t };
      versPnj = null;
      tracer(destination.x, destination.z);
      hud.marqueur(destination);
    }
  };
  canvas.addEventListener('pointerdown', pd);
  canvas.addEventListener('pointerup', pu);

  function resoudre(p, r) {
    repousserDecor(p, r, col);
    for (const o of persos) {
      if (o.cerveau.etat === 'suit') continue;
      const dx = p.x - o.c.pos.x, dz = p.z - o.c.pos.z, d = Math.hypot(dx, dz), m = 0.62;
      if (d < m && d > 1e-6) { p.x += (dx / d) * (m - d); p.z += (dz / d) * (m - d); }
    }
    p.x = clamp(p.x, -44, 44);
    p.z = clamp(p.z, -32.8, 23.5);
  }

  // La caméra ne traverse pas les bâtiments : on raccourcit le bras si un mur s'interpose
  function distanceLibre(cible, dir, max) {
    let libre = max;
    for (const b of monde.batiments) {
      if (b.joueur && maison.etat.dedans > 0.3) continue;
      for (let s = 0.6; s < libre; s += 0.25) {
        const x = cible.x + dir.x * s, y = cible.y + dir.y * s, z = cible.z + dir.z * s;
        if (y < b.H && x > b.x0 - 0.3 && x < b.x1 + 0.3 && z > b.z0 - 0.3 && z < b.z1 + 0.3) { libre = Math.max(cam.lowerRadiusLimit, s - 0.4); break; }
      }
    }
    return libre;
  }

  const posDlg = new Vector3(), cibleDlg = new Vector3();
  function cadrageDialogue(p, dt) {
    const a = joueur.pos, b = p.c.pos;
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
    const ux = dx / l, uz = dz / l;
    // Côté de l'épaule : celui où se trouve déjà la caméra (pas de saut)
    const cote = Math.sign((cam.position.x - a.x) * uz - (cam.position.z - a.z) * ux) || 1;
    posDlg.set(a.x - ux * 1.7 + uz * 1.15 * cote, joueur.hauteurYeux() + 0.1, a.z - uz * 1.7 - ux * 1.15 * cote);
    cibleDlg.set(a.x + dx * 0.9, p.c.hauteurYeux() - 0.28, a.z + dz * 0.9);
    const v = posDlg.subtract(cibleDlg);
    const rad = v.length();
    const k = Math.min(1, dt * 3.2);
    cam.target.x += (cibleDlg.x - cam.target.x) * k;
    cam.target.y += (cibleDlg.y - cam.target.y) * k;
    cam.target.z += (cibleDlg.z - cam.target.z) * k;
    cam.alpha += angle(Math.atan2(v.z, v.x) - cam.alpha) * k;
    cam.beta += (Math.acos(clamp(v.y / rad, -1, 1)) - cam.beta) * k;
    cam.radius += (rad - cam.radius) * k;
    const ratio = scene.getEngine().getAspectRatio(cam);
    cam.fov += ((ratio < 1 ? 0.95 : 0.5) - cam.fov) * k; // focale plus longue : plan rapproché, fond compressé (plus large en portrait)
    rPose = cam.radius;
    return Vector3.Distance(posDlg, p.c.pos) + 0.2;
  }

  let rapproche = null;
  return {
    etat,
    dialogue(p) {
      dialogue = p;
      destination = null;
      versPnj = null;
      actifs.clear();
      if (p) cam.detachControl();
      else { cam.attachControl(canvas, true); rVoulu = 9; }
    },
    rapprocher(p, d) { rapproche = { p, d }; },
    allerVers(p) { versPnj = p; recalcul = 0; },
    get mode() { return mode; },
    changerMode(m) {
      mode = m || MODES[(MODES.indexOf(mode) + 1) % MODES.length];
      cam.upperRadiusLimit = mode === 'iso' ? 26 : 15;
      if (mode === 'iso') { alphaCible = Math.round((cam.alpha - Math.PI / 4) / (Math.PI / 2)) * (Math.PI / 2) + Math.PI / 4; rVoulu = 17; }
      else if (mode === 'suivi') rVoulu = Math.min(rVoulu, 12);
      recentrage = 0.8;
      return mode;
    },
    // Caméra derrière le joueur (ou vue isométrique la plus proche), hauteur et distance par défaut
    recentrer() {
      const y = joueur.yaw;
      const derriere = Math.atan2(-Math.cos(y), -Math.sin(y));
      alphaCible = mode === 'iso' ? Math.round((derriere - Math.PI / 4) / (Math.PI / 2)) * (Math.PI / 2) + Math.PI / 4 : derriere;
      recentrage = 0.8;
      if (mode === 'libre') mode = 'suivi';
    },
    appliquerReglages(r) {
      R = r;
      const s = 1500 / r.sensibilite;
      cam.angularSensibilityX = s;
      cam.angularSensibilityY = r.inverserY ? -s : s;
      cam.inertia = r.calme ? 0.55 : 0.86;
    },
    // Aller à un point du quartier par un chemin calculé (clic au sol, carte)
    aller(x, z) { destination = { x, z }; versPnj = null; tracer(x, z); hud.marqueur(destination); },
    update(dt) {
      const J = joueur;
      let mx = 0, mz = 0, vit = 0;
      if (!dialogue) {
        // Direction caméra projetée au sol
        vf.copyFrom(cam.target).subtractInPlace(cam.position);
        vf.y = 0;
        vf.normalize();
        vr.set(vf.z, 0, -vf.x);
        let ix = 0, iz = 0;
        if (actifs.has('avancer')) iz += 1;
        if (actifs.has('reculer')) iz -= 1;
        if (actifs.has('droite')) ix += 1;
        if (actifs.has('gauche')) ix -= 1;
        const joy = hud.joy;
        if (joy.actif) { ix += joy.x; iz += joy.y; }
        let n;
        etat.course = actifs.has('courir') || (joy.actif && Math.hypot(joy.x, joy.y) > 0.92);
        // Caméra libre (développement) : les touches déplacent la caméra, pas le joueur
        if (mode === 'libre') {
          const v = (etat.course ? 12 : 5) * dt;
          cam.target.x += (vf.x * iz + vr.x * ix) * v; cam.target.z += (vf.z * iz + vr.z * ix) * v;
          ix = 0; iz = 0;
        }
        n = Math.hypot(ix, iz);
        // Joystick : direction arrondie au huitième de tour pour décider s'il faut reprendre le repère
        const cle = n > 0.05 ? `${Math.round(Math.atan2(ix, iz) / (Math.PI / 4))}` : '';
        if (cle && cle !== refCle) { refF.copyFrom(vf); refR.copyFrom(vr); }
        refCle = cle;
        if (n > 0.05) {
          vf.copyFrom(refF); vr.copyFrom(refR);
          const k = Math.min(1, n);
          mx = (vf.x * iz + vr.x * ix) / n * k;
          mz = (vf.z * iz + vr.z * ix) / n * k;
          vit = etat.course ? 3.6 : 1.65;
        } else if (versPnj || destination) {
          const c = versPnj ? versPnj.c.pos : destination;
          if (versPnj && (recalcul -= dt) <= 0) { tracer(c.x, c.z); recalcul = 0.6; }
          while (etapes.length > 1 && Math.hypot(etapes[0].x - J.pos.x, etapes[0].z - J.pos.z) < 0.3) etapes.shift();
          const e = etapes.length > 1 ? etapes[0] : c; // étape intermédiaire, puis la cible elle-même
          const dx = e.x - J.pos.x, dz = e.z - J.pos.z, le = Math.hypot(dx, dz) || 1;
          const l = Math.hypot(c.x - J.pos.x, c.z - J.pos.z);
          const stop = versPnj ? 1.35 : 0.2;
          if (l > stop) { mx = dx / le; mz = dz / le; vit = l > 6 ? 3.0 : 1.65; }
          else {
            if (versPnj) etat.ouvrirPnj = versPnj;
            destination = null;
            versPnj = null;
            hud.marqueur(null);
          }
        }
      } else if (rapproche) {
        // Pour le câlin, le joueur avance jusqu'à la bonne distance
        const c = rapproche.p.c.pos, dx = c.x - J.pos.x, dz = c.z - J.pos.z, l = Math.hypot(dx, dz);
        if (l > rapproche.d + 0.02) { mx = dx / l; mz = dz / l; vit = Math.min(1.2, (l - rapproche.d) / dt); } else rapproche = null;
      }
      if (vit > 0) {
        const ox = J.pos.x, oz = J.pos.z;
        tmp.set(J.pos.x + mx * vit * dt, 0, J.pos.z + mz * vit * dt);
        resoudre(tmp, 0.3);
        J.pos.x = tmp.x;
        J.pos.z = tmp.z;
        const reel = Math.hypot(J.pos.x - ox, J.pos.z - oz) / dt;
        if (!dialogue) J.orienter(Math.atan2(mx, mz));
        J.vitesse += (Math.min(vit, reel + 0.2) - J.vitesse) * Math.min(1, dt * 10);
        if (destination && reel < 0.15 && vit > 0) { destination = null; hud.marqueur(null); }
      } else J.vitesse += (0 - J.vitesse) * Math.min(1, dt * 10);

      // Caméra
      if (dialogue) {
        const d = cadrageDialogue(dialogue, dt);
        J.regard = dialogue.c.teteMonde(J._rg || (J._rg = new Vector3()));
        dialogue.c.regard = J.teteMonde(dialogue._rg || (dialogue._rg = new Vector3()));
        return d;
      }
      const iso = mode === 'iso';
      cam.fov += ((iso ? 0.5 : 0.72) - cam.fov) * Math.min(1, dt * 3);
      const rot = (actifs.has('tournerD') ? 1 : 0) - (actifs.has('tournerG') ? 1 : 0);
      if (rot && !iso) cam.alpha += rot * dt * 1.7;
      // Suivi : quand le joueur avance (clavier, joystick ou clic), la caméra revient doucement derrière lui,
      // sauf pendant que le joueur la fait tourner lui-même (clic droit, doigt)
      if (mode === 'suivi' && !glisse && !rot && alphaCible == null && J.vitesse > 0.4) {
        const derriere = Math.atan2(-Math.cos(J.yaw), -Math.sin(J.yaw));
        cam.alpha += angle(derriere - cam.alpha) * Math.min(1, dt * (R.calme ? 1.2 : 1.8) * Math.min(1, J.vitesse / 1.6));
      }
      if (alphaCible != null) {
        const d = angle(alphaCible - cam.alpha);
        cam.alpha += d * Math.min(1, dt * (R.calme ? 12 : 6));
        if (Math.abs(d) < 0.002) alphaCible = null;
      }
      if (recentrage > 0) {
        recentrage -= dt;
        const k = Math.min(1, dt * (R.calme ? 14 : 5));
        cam.beta += ((iso ? 0.86 : 1.18) - cam.beta) * k;
        rVoulu += ((iso ? 17 : 9) - rVoulu) * k;
      }
      if (iso) { cam.beta += (0.86 - cam.beta) * Math.min(1, dt * 4); }
      if (mode === 'libre') { cam.upperBetaLimit = 1.5; return null; }
      const dedans = maison.etat.dedans;
      cibleCam.set(J.pos.x, 1.15 + dedans * 0.1, J.pos.z);
      const k = Math.min(1, dt * 7);
      cam.target.x += (cibleCam.x - cam.target.x) * k;
      cam.target.y += (cibleCam.y - cam.target.y) * k;
      cam.target.z += (cibleCam.z - cam.target.z) * k;
      cam.upperBetaLimit = 1.5 - dedans * 0.42;
      if (cam.beta > cam.upperBetaLimit) cam.beta += (cam.upperBetaLimit - cam.beta) * k;
      // Zoom voulu par le joueur, raccourci si un mur s'interpose
      rVoulu = iso ? 17 : 9; // distance fixe (pas de zoom)
      const maxR = dedans > 0.5 ? Math.min(rVoulu, iso ? 14 : 7.5) : rVoulu;
      tmp.copyFrom(cam.position).subtractInPlace(cam.target).normalize();
      const libre = distanceLibre(cam.target, tmp, maxR);
      const r = cam.radius + (Math.min(maxR, libre) - cam.radius) * Math.min(1, dt * (libre < cam.radius ? 12 : 3));
      cam.radius = r;
      rPose = r;
      return null;
    },
    dispose() {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('pointerdown', pd);
      canvas.removeEventListener('pointerup', pu);
    },
  };
}
