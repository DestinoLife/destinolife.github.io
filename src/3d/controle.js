// Déplacements et caméra : ZQSD/flèches (relatif à la caméra), clic ou toucher pour aller quelque part,
// joystick sur mobile, caméra orbitale qui suit en douceur, évite les murs et cadre les discussions.
import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera';
import { Vector3, Matrix } from '@babylonjs/core/Maths/math.vector';
import '@babylonjs/core/Culling/ray';
import { repousserDecor } from './collisions.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function creerCamera(scene, canvas) {
  const cam = new ArcRotateCamera('cam', -Math.PI / 2 - 0.35, 1.18, 9, new Vector3(-6, 1.2, 4), scene);
  cam.lowerRadiusLimit = 2.4;
  cam.upperRadiusLimit = 15;
  cam.lowerBetaLimit = 0.4;
  cam.upperBetaLimit = 1.5;
  cam.wheelDeltaPercentage = 0.012;
  cam.pinchDeltaPercentage = 0.004;
  cam.panningSensibility = 0;
  cam.angularSensibilityX = 1500;
  cam.angularSensibilityY = 1500;
  cam.inertia = 0.86;
  cam.minZ = 0.1;
  cam.maxZ = 1200;
  cam.fov = 0.72;
  cam.inputs.removeByType('ArcRotateCameraKeyboardMoveInput');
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

export function creerControle({ scene, canvas, cam, joueur, col, persos, monde, maison, hud, ecran }) {
  const touches = new Set();
  const vf = new Vector3(), vr = new Vector3(), tmp = new Vector3(), cibleCam = new Vector3();
  let destination = null, versPnj = null, dialogue = null;
  let rVoulu = cam.radius, rPose = cam.radius;
  const etat = { course: false, ouvrirPnj: null };

  const onKey = (e) => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const down = e.type === 'keydown';
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(e.code)) {
      if (down) touches.add(e.code);
      else touches.delete(e.code);
      if (down && !dialogue) { destination = null; versPnj = null; }
      e.preventDefault();
    }
    if (down && e.code === 'KeyE') etat.interagir = true;
    if (down && e.code === 'Escape') etat.echap = true;
  };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  const onBlur = () => touches.clear();
  window.addEventListener('blur', onBlur);

  // Clic court = aller à cet endroit (ou vers la personne cliquée)
  let down = null;
  const pd = (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const pu = (e) => {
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
    if (best) { versPnj = best; destination = null; return; }
    const ray = scene.createPickingRay(x, y, Matrix.Identity(), cam);
    if (ray.direction.y < -0.01) {
      const t = -ray.origin.y / ray.direction.y;
      destination = { x: ray.origin.x + ray.direction.x * t, z: ray.origin.z + ray.direction.z * t };
      versPnj = null;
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
      touches.clear();
      if (p) cam.detachControl();
      else { cam.attachControl(canvas, true); rVoulu = clamp(rVoulu, 4, 12); }
    },
    rapprocher(p, d) { rapproche = { p, d }; },
    allerVers(p) { versPnj = p; },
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
        if (touches.has('KeyW') || touches.has('ArrowUp')) iz += 1;
        if (touches.has('KeyS') || touches.has('ArrowDown')) iz -= 1;
        if (touches.has('KeyD') || touches.has('ArrowRight')) ix += 1;
        if (touches.has('KeyA') || touches.has('ArrowLeft')) ix -= 1;
        const joy = hud.joy;
        if (joy.actif) { ix += joy.x; iz += joy.y; }
        const n = Math.hypot(ix, iz);
        etat.course = touches.has('ShiftLeft') || touches.has('ShiftRight') || (joy.actif && Math.hypot(joy.x, joy.y) > 0.92);
        if (n > 0.05) {
          const k = Math.min(1, n);
          mx = (vf.x * iz + vr.x * ix) / n * k;
          mz = (vf.z * iz + vr.z * ix) / n * k;
          vit = etat.course ? 3.6 : 1.65;
        } else if (versPnj || destination) {
          const c = versPnj ? versPnj.c.pos : destination;
          const dx = c.x - J.pos.x, dz = c.z - J.pos.z, l = Math.hypot(dx, dz);
          const stop = versPnj ? 1.35 : 0.2;
          if (l > stop) { mx = dx / l; mz = dz / l; vit = l > 6 ? 3.0 : 1.65; }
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
      cam.fov += (0.72 - cam.fov) * Math.min(1, dt * 3);
      const dedans = maison.etat.dedans;
      cibleCam.set(J.pos.x, 1.15 + dedans * 0.1, J.pos.z);
      const k = Math.min(1, dt * 7);
      cam.target.x += (cibleCam.x - cam.target.x) * k;
      cam.target.y += (cibleCam.y - cam.target.y) * k;
      cam.target.z += (cibleCam.z - cam.target.z) * k;
      cam.upperBetaLimit = 1.5 - dedans * 0.42;
      if (cam.beta > cam.upperBetaLimit) cam.beta += (cam.upperBetaLimit - cam.beta) * k;
      // Zoom voulu par le joueur, raccourci si un mur s'interpose
      if (Math.abs(cam.radius - rPose) > 0.001) rVoulu = cam.radius;
      const maxR = dedans > 0.5 ? Math.min(rVoulu, 7.5) : rVoulu;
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
