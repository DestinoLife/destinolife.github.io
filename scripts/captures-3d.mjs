// Captures standard et vérifications du quartier 3D, dans un vrai navigateur sans fenêtre (Edge ou Chrome
// déjà installé, piloté par playwright-core : aucun navigateur téléchargé).
//
//   npm run dev                                   (dans un autre terminal)
//   node scripts/captures-3d.mjs                  captures standard → docs/v2/captures/AAAA-MM-JJ/
//   node scripts/captures-3d.mjs --perso3d=mannequin --nom=mannequin
//   node scripts/captures-3d.mjs --verifier       tests : correspondance des os, repli, collisions, caméra
//
// Options : --url=http://localhost:5173/  --navigateur=msedge|chrome|<chemin>  --qualite=haut|moyen|bas
// Le rendu passe par SwiftShader (processeur) : les images sont fidèles, les images/s ne le sont pas.
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? (process.argv.includes(`--${k}`) ? true : d);
const URL0 = arg('url', 'http://localhost:5173/');
const NAV = arg('navigateur', 'msedge');
const QUALITE = arg('qualite', 'haut');
const PERSO = arg('perso3d', '');
const date = new Date().toISOString().slice(0, 10);
const SORTIE = `docs/v2/captures/${date}${arg('nom', '') ? '-' + arg('nom') : ''}`;

const lancement = { headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };
if (/[\\/]/.test(NAV)) lancement.executablePath = NAV; else lancement.channel = NAV;
const nav = await chromium.launch(lancement);

async function ouvrir({ perso = PERSO, qualite = QUALITE, mobile = false } = {}) {
  const ctx = await nav.newContext(mobile
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
  const glb = [];
  page.on('request', (r) => { if (r.url().endsWith('.glb')) glb.push(r.url()); });
  await page.goto(`${URL0}?dev&q3d=${qualite}${perso ? '&perso3d=' + perso : ''}`);
  await page.getByRole('button', { name: /quartier en 3D/ }).click();
  await page.waitForFunction(() => window.destino3d && !document.querySelector('.q-chargement'), null, { timeout: 240000 });
  await page.evaluate(() => {
    window.destino3d.amb.A.pause = true;
    // Pertes du contexte WebGL (canevas noir) : comptées pour les signaler dans le rapport
    window.__pertesGl = 0;
    window.destino3d.scene.getEngine().getRenderingCanvas().addEventListener('webglcontextlost', () => { window.__pertesGl++; });
  });
  return { ctx, page, erreurs, glb };
}

const attendre = (page, ms) => page.waitForTimeout(ms);
// Appels de dessin lus dans le compteur du mode dev (mis à jour toutes les 1,2 s)
const appels = async (page) => { await attendre(page, 1500); return page.evaluate(() => +((document.querySelector('.q-dev')?.textContent.match(/(\d+) appels/) || [])[1] ?? NaN)); };
async function heure(page, h, meteo = 'clair') {
  await page.evaluate(([h, m]) => { const A = window.destino3d.amb.A; A.heure = h; A.meteo = m; }, [h, meteo]);
  await attendre(page, 2500); // transitions de lumière et de pluie
}
async function capture(page, nom) {
  mkdirSync(SORTIE, { recursive: true });
  await page.screenshot({ path: `${SORTIE}/${nom}.jpg`, type: 'jpeg', quality: 86 });
  const pertes = await page.evaluate(() => window.__pertesGl || 0);
  console.log(`  ${SORTIE}/${nom}.jpg${pertes ? `  ⚠ contexte WebGL perdu (${pertes})` : ''}`);
}

// ---------- Captures standard ----------
async function captures() {
  console.log(`Captures (${PERSO || 'personnages du catalogue'}, qualité ${QUALITE}) :`);
  const { ctx, page, erreurs } = await ouvrir();
  await heure(page, 18.75); await capture(page, 'rue-golden-hour');
  await heure(page, 8.6); await capture(page, 'rue-matin');
  await heure(page, 22.5); await capture(page, 'rue-nuit');
  await heure(page, 18.75);
  // Gros plan du visage : caméra face au joueur
  await page.evaluate(() => {
    const d = window.destino3d, j = d.joueur;
    d.cam.detachControl();
    d.cam.alpha = Math.atan2(Math.cos(j.yaw), Math.sin(j.yaw));
    d.cam.beta = 1.45;
    d.cam.radius = 2.4;
    j.emotion('joie');
  });
  await attendre(page, 2500); await capture(page, 'joueur-gros-plan');
  // Marche
  await page.evaluate(() => { const d = window.destino3d; d.cam.attachControl(d.scene.getEngine().getRenderingCanvas(), true); d.cam.beta = 1.18; d.cam.radius = 7; });
  await page.keyboard.down('KeyW'); await attendre(page, 1400); await capture(page, 'joueur-marche'); await page.keyboard.up('KeyW');
  // Discussion
  await page.evaluate(() => {
    // Un habitant debout dans un groupe, abordé par l'extérieur du groupe (côté dégagé), par le chemin normal
    const d = window.destino3d;
    const p = d.persos.find((x) => x.cerveau.etat === 'groupe') || d.persos[0];
    const m = p.cerveau.groupe?.membres || [p.cerveau];
    const cx = m.reduce((s, x) => s + x.c.pos.x, 0) / m.length, cz = m.reduce((s, x) => s + x.c.pos.z, 0) / m.length;
    let dx = p.c.pos.x - cx, dz = p.c.pos.z - cz, l = Math.hypot(dx, dz);
    if (l < 0.1) { dx = 0; dz = 1; l = 1; }
    d.joueur.placer(p.c.pos.x + (dx / l) * 2.4, p.c.pos.z + (dz / l) * 2.4, Math.atan2(-dx, -dz));
    d.controle.allerVers(p);
  });
  await page.waitForFunction(() => document.querySelector('.q-dlg')?.getAttribute('aria-hidden') === 'false', null, { timeout: 20000 }).catch(() => console.log('  (la discussion ne s’est pas ouverte)'));
  await attendre(page, 3500); await capture(page, 'discussion');
  await page.evaluate(() => window.destino3d.social.fermer());
  // Intérieur, le soir
  await page.evaluate(() => { const d = window.destino3d; d.joueur.placer(-6, 16.5, Math.PI); d.cam.alpha = -Math.PI / 2 - 0.3; d.cam.beta = 0.95; d.cam.radius = 6.5; });
  await attendre(page, 2500);
  await heure(page, 20.05); await attendre(page, 1500); await capture(page, 'interieur-soir');
  // Pluie en dernier : la transition météo est lente
  await page.evaluate(() => { const d = window.destino3d; d.joueur.placer(-6, 5.2, Math.PI); });
  await heure(page, 15, 'pluie'); await attendre(page, 4000); await capture(page, 'rue-pluie');
  console.log(`  Appels de dessin : ${await appels(page)}`);
  if (erreurs.length) console.log('  Erreurs dans la page :', erreurs.slice(0, 5));
  await ctx.close();
  const m = await ouvrir({ qualite: 'bas', mobile: true });
  await heure(m.page, 18.75); await capture(m.page, 'mobile');
  await m.ctx.close();
}

// ---------- Vérifications ----------
const resultats = [];
const verif = (nom, ok, detail = '') => { resultats.push({ nom, ok }); console.log(`${ok ? '✔' : '✘'} ${nom}${detail ? ' : ' + detail : ''}`); };

async function verifications() {
  // Qualité basse : rendu logiciel plus rapide ; les tests ne dépendent pas des effets visuels
  // 1. Sans modèle au catalogue : aucun fichier glTF téléchargé, tout le monde procédural
  {
    const { ctx, page, erreurs, glb } = await ouvrir({ perso: '', qualite: 'bas' });
    const b = await page.evaluate(() => ({ ...window.destino3d.fab.bilan, echecs: window.destino3d.fab.bilan.echecs.length }));
    verif('Catalogue vide : personnages procéduraux, aucun .glb téléchargé', b.gltf === 0 && glb.length === 0 && b.echecs === 0, `${b.procedural} procéduraux, ${glb.length} .glb`);
    verif('Catalogue vide : aucune erreur dans la page', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));
    console.log(`  (info) appels de dessin, personnages procéduraux : ${await appels(page)}`);
    await ctx.close();
  }
  // 2. Fichier introuvable : repli procédural, la 3D démarre quand même
  {
    const { ctx, page } = await ouvrir({ perso: 'echec', qualite: 'bas' });
    const b = await page.evaluate(() => ({ gltf: window.destino3d.fab.bilan.gltf, proc: window.destino3d.fab.bilan.procedural, echecs: window.destino3d.fab.bilan.echecs.map((e) => e.raison) }));
    verif('Modèle introuvable : repli procédural sans blocage', b.gltf === 0 && b.proc > 0 && b.echecs.length >= 1, b.echecs[0] || '');
    await ctx.close();
  }
  // 3. Mannequin : chargement, correspondance des os, expressions, collisions, caméra
  const { ctx, page, erreurs } = await ouvrir({ perso: 'mannequin', qualite: 'bas' });
  const b = await page.evaluate(() => ({ gltf: window.destino3d.fab.bilan.gltf, proc: window.destino3d.fab.bilan.procedural, echecs: window.destino3d.fab.bilan.echecs.map((e) => e.raison) }));
  verif('Mannequin glTF chargé pour les adultes', b.gltf > 0 && b.echecs.length === 0, `${b.gltf} glTF, ${b.proc} procéduraux ${b.echecs.join(' ')}`);
  console.log(`  (info) appels de dessin, mannequins glTF : ${await appels(page)}`);

  // Même pose sur un personnage procédural et sur le mannequin : les articulations doivent coïncider
  const ecarts = await page.evaluate(async () => {
    const { Perso } = await import('/src/3d/perso.js');
    const { Matrix, Vector3 } = await import('/node_modules/@babylonjs/core/Maths/math.vector.js');
    const d = window.destino3d, g = d.joueur.source === 'gltf' ? d.joueur : d.persos.find((p) => p.c.source === 'gltf')?.c;
    if (!g) return null;
    // Proportions du mannequin : homme de corpulence normale (les épaules féminines sont plus étroites)
    const def = { ...g.def, id: 'comparaison', genre: 'h', look: { ...(g.def.look || {}), corpulence: 'normal' } };
    const p = new Perso(d.scene, null, def, null);
    p.poser = () => {};
    const PAIRES = { bassin: 'Hips', ventre: 'Spine', torse: 'Spine2', cou: 'Neck', tete: 'Head' };
    for (const [c, n] of [['D', 'Right'], ['G', 'Left']]) Object.assign(PAIRES, { ['epaule' + c]: n + 'Arm', ['coude' + c]: n + 'ForeArm', ['main' + c]: n + 'Hand', ['hanche' + c]: n + 'UpLeg', ['genou' + c]: n + 'Leg', ['pied' + c]: n + 'Foot' });
    const noeud = (nom) => g.root.getDescendants(false).find((n) => n.name.endsWith(':' + nom));
    const scenarios = [
      ['repos', () => {}],
      ['marche', () => { g.vitesse = 1.65; }],
      ['course', () => { g.vitesse = 3.6; }],
      ['assis', () => { g.vitesse = 0; g.assisCible = 1; }],
      ['salut', () => { g.assisCible = 0; g.geste('salut', 3); }],
      ['câlin', () => { g.geste('calin', 3); }],
      ['téléphone', () => { g.geste('telephone', 3); }],
      ['regard', () => { g.regard = new Vector3(g.pos.x + 2, 1.2, g.pos.z + 1); }],
    ];
    const res = {};
    let t = 100;
    for (const [nom, prep] of scenarios) {
      prep();
      let pire = 0, os = '';
      for (let f = 0; f < 90; f++) {
        t += 1 / 60;
        g.update(1 / 60, t);
        p.E.set(g.E); p.P.set(g.P); p.Sc.fill(1);
        p.update(1 / 60, t);
        if (f % 10) continue;
        for (const n of [g.root, ...g.root.getDescendants(false)]) n.computeWorldMatrix(true);
        p.root.computeWorldMatrix(true); p.mesh.computeWorldMatrix(true); p.sk.computeAbsoluteMatrices(true);
        const invG = Matrix.Invert(g.root.getWorldMatrix()), invP = Matrix.Invert(p.root.getWorldMatrix());
        for (const [po, ng] of Object.entries(PAIRES)) {
          const bp = p.os.find((b) => b.name === po);
          const a = Vector3.TransformCoordinates(bp.getAbsolutePosition(p.mesh), invP);
          const bg = Vector3.TransformCoordinates(noeud(ng).getAbsolutePosition(), invG).scale(g.gabarit.sNorm);
          const e = Vector3.Distance(a, bg);
          if (e > pire) { pire = e; os = po; }
        }
      }
      res[nom] = { cm: +(pire * 100).toFixed(2), os };
    }
    g.regard = null;
    p.dispose();
    return res;
  });
  if (!ecarts) verif('Correspondance des os', false, 'aucun personnage glTF');
  else for (const [nom, e] of Object.entries(ecarts)) verif(`Correspondance des os (${nom})`, e.cm < 1.5, `écart max ${e.cm} cm (${e.os})`);
  await page.reload();
  await page.getByRole('button', { name: /quartier en 3D/ }).click();
  await page.waitForFunction(() => window.destino3d && !document.querySelector('.q-chargement'), null, { timeout: 240000 });

  // Expressions : les morph targets suivent les émotions et la parole (simulation pas à pas, 30 i/s)
  const morphs = await page.evaluate(() => {
    const d = window.destino3d, g = [d.joueur, ...d.persos.map((p) => p.c)].find((c) => c.source === 'gltf');
    let t = 500;
    const pas = (n) => { for (let i = 0; i < n; i++) { t += 1 / 30; g.update(1 / 30, t); } };
    const lire = () => Object.fromEntries(Object.entries(g.visage.canaux).map(([k, ts]) => [k, +ts[0].influence.toFixed(2)]));
    g.emotion('joie'); pas(45); const joie = lire();
    g.emotion('colere'); pas(45); const colere = lire();
    g.emotion('neutre'); g.parle = true;
    let ouvert = 0; for (let i = 0; i < 40; i++) { pas(1); ouvert = Math.max(ouvert, g.visage.canaux.bouche[0].influence); }
    g.parle = false;
    let ferme = 0; for (let i = 0; i < 600; i++) { pas(1); ferme = Math.max(ferme, g.visage.canaux.clignG?.[0].influence || 0); }
    return { joie, colere, ouvert: +ouvert.toFixed(2), cligne: +ferme.toFixed(2) };
  });
  verif('Expressions : sourire à la joie', morphs.joie.sourire > 0.6, JSON.stringify(morphs.joie));
  verif('Expressions : sourcils froncés à la colère', morphs.colere.sourcilsBas > 0.6 && morphs.colere.sourire < 0.1, JSON.stringify(morphs.colere));
  verif('Expressions : la bouche bouge pendant la parole', morphs.ouvert > 0.3, `ouverture max ${morphs.ouvert}`);
  verif('Expressions : les paupières clignent', morphs.cligne > 0.8, `fermeture max ${morphs.cligne}`);

  // Collisions des PNJ, simulées pas à pas (30 i/s) sans dépendre de la vitesse du rendu :
  // a) un passant doit traverser l'endroit où se tient le joueur ; b) deux passants se croisent sur le même trajet
  const coll = await page.evaluate(() => {
    const d = window.destino3d, N = d.persos[0].cerveau.m.nav;
    const marcheurs = d.persos.filter((p) => p.cerveau.etat !== 'dialogue');
    // Arête droite et longue du graphe de navigation
    let A = 0, B = 0, l = 0;
    for (let i = 0; i < N.length; i++) for (const j of N[i].v) { const dl = Math.hypot(N[i].x - N[j].x, N[i].z - N[j].z); if (dl > l && dl < 14) { l = dl; A = i; B = j; } }
    const a = N[A], b = N[B];
    let t = 900;
    const simuler = (s, suivre) => { for (let k = 0; k < s * 30; k++) { t += 1 / 30; for (const p of d.persos) p.cerveau.update(1 / 30, t, d.joueur); suivre(); } };
    // a) passant contre joueur immobile au milieu du trajet
    const p1 = marcheurs[0], p2 = marcheurs[1];
    for (const p of d.persos) if (p !== p1 && p !== p2) p.c.pos.set(80, 0, 80); // hors du chemin
    p2.c.pos.set(70, 0, 70);
    d.joueur.placer((a.x + b.x) / 2, (a.z + b.z) / 2, 0);
    p1.c.pos.set(a.x, 0, a.z); p1.cerveau.allerVers(b.x, b.z, () => {});
    let minJ = 9;
    simuler(Math.ceil(l / 0.9) + 8, () => { if (p1.cerveau.etat === 'marche') minJ = Math.min(minJ, Math.hypot(p1.c.pos.x - d.joueur.pos.x, p1.c.pos.z - d.joueur.pos.z)); });
    const arriveJ = Math.hypot(p1.c.pos.x - b.x, p1.c.pos.z - b.z) < 0.6;
    // b) deux passants face à face
    d.joueur.placer(60, 60, 0);
    p1.c.pos.set(a.x, 0, a.z); p1.cerveau.allerVers(b.x, b.z, () => {});
    p2.c.pos.set(b.x, 0, b.z); p2.cerveau.allerVers(a.x, a.z, () => {});
    let minP = 9;
    simuler(Math.ceil(l / 0.9) + 8, () => { if (p1.cerveau.etat === 'marche' && p2.cerveau.etat === 'marche') minP = Math.min(minP, Math.hypot(p1.c.pos.x - p2.c.pos.x, p1.c.pos.z - p2.c.pos.z)); });
    const arrives = Math.hypot(p1.c.pos.x - b.x, p1.c.pos.z - b.z) < 0.6 && Math.hypot(p2.c.pos.x - a.x, p2.c.pos.z - a.z) < 0.6;
    return { l: +l.toFixed(1), minJ: +minJ.toFixed(2), arriveJ, minP: +minP.toFixed(2), arrives };
  });
  verif('Collisions : un passant contourne le joueur', coll.minJ >= 0.55 && coll.arriveJ, `trajet ${coll.l} m, distance min ${coll.minJ} m, arrivé : ${coll.arriveJ}`);
  verif('Collisions : deux passants se croisent sans se traverser', coll.minP >= 0.5 && coll.arrives, `distance min ${coll.minP} m, arrivés : ${coll.arrives}`);

  // Caméra : le clic gauche glissé ne la fait pas tourner, le clic droit si
  const box = await page.locator('canvas').first().boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  const alpha = () => page.evaluate(() => window.destino3d.cam.alpha);
  const a0 = await alpha();
  await page.mouse.move(cx, cy); await page.mouse.down({ button: 'left' }); await page.mouse.move(cx + 220, cy, { steps: 12 }); await page.mouse.up({ button: 'left' });
  await attendre(page, 600);
  const a1 = await alpha();
  await page.mouse.move(cx, cy); await page.mouse.down({ button: 'right' }); await page.mouse.move(cx + 220, cy, { steps: 12 }); await page.mouse.up({ button: 'right' });
  await attendre(page, 600);
  const a2 = await alpha();
  verif('Caméra : le clic gauche glissé ne tourne pas', Math.abs(a1 - a0) < 0.02, `Δ ${(a1 - a0).toFixed(3)} rad`);
  verif('Caméra : le clic droit glissé tourne', Math.abs(a2 - a1) > 0.2, `Δ ${(a2 - a1).toFixed(3)} rad`);
  verif('Mannequin : aucune erreur dans la page', erreurs.length === 0, erreurs.slice(0, 2).join(' | '));
  await ctx.close();

  // Tactile : un doigt fait toujours tourner la caméra
  const m = await ouvrir({ qualite: 'bas', mobile: true, perso: '' });
  const t0 = await m.page.evaluate(() => window.destino3d.cam.alpha);
  const cdp = await m.ctx.newCDPSession(m.page);
  const toucher = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 420 }] });
  await toucher('touchStart', 120);
  for (let x = 130; x <= 300; x += 10) await toucher('touchMove', x);
  await toucher('touchEnd');
  await attendre(m.page, 600);
  const t1 = await m.page.evaluate(() => window.destino3d.cam.alpha);
  verif('Caméra tactile : un doigt glissé tourne', Math.abs(t1 - t0) > 0.2, `Δ ${(t1 - t0).toFixed(3)} rad`);
  await m.ctx.close();

  const ko = resultats.filter((r) => !r.ok);
  console.log(`\n${resultats.length - ko.length}/${resultats.length} vérifications réussies`);
  if (ko.length) process.exitCode = 1;
}

try {
  if (arg('verifier')) await verifications();
  else await captures();
} finally {
  await nav.close();
}
