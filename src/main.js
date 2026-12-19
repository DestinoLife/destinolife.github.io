import { verifier, rand, protect, unprotect, begin, end, restore, takeViolation, setViolationHandler, setCommitHandler, rawOf } from './engine/hitman.js';
import './style.css';
import './style-v2.css';
import './style-v3.css';
import './style-v4.css';
import './style-titre.css';
import './style-cine.css';
import { cineDe, cineHTML, cineActive, couperCine, basculerCine, heureDe, dureeCine } from './ui/cine.js';
import { signalerHTML, envoyerSignalement } from './ui/signaler.js';
import { statsActives, basculerStats, noteAction, envoyerPartie, quitteOnglet } from './ui/stats.js';
import { SEL } from './ui/carte.js';
import { titreHTML, lancerDefile } from './ui/titre.js';
import { pouvoirHTML, carteGouverner } from './ui/pouvoir.js';
import { metierHTML } from './ui/metier.js';
import { finHTML, imageSouvenir } from './ui/fin.js';
import { reglerTaxe, reglerBudget, lancerProjet, decider, diplomatie, combattre } from './engine/pouvoir.js';
import { jouer, ambiance, reveilSon, basculerSon, sonActif } from './ui/son.js';
import { esc } from './ui/html.js';
import { icon, logo, logoMark } from './ui/icons.js';
import { sceneSVG, carSVG, DEDANS, PIEDS } from './render/scene.js';
import { avatarSVG, miniAvatarSVG, setContoursBD, contoursBDActifs, cadreVisage } from './render/avatar.js';
import { createLife, tpl, jobTitle, titreMetier, salary, career, partnerOf, lienNom, childrenOf, g, hitmanSanction } from './engine/core.js';
import { randomConfig, baseConfig, configDefi } from './engine/random.js';
import { euros, pick, ans } from './engine/rng.js';
import { fmtDate, fmtHeure, tod, saison } from './engine/time.js';
import {
  ageUp, choose, choicesView, continueResult, doActivity, applyJob, enroll, relActions, relAction, housingOptions, moveTo,
  continueAsChild, currentScene, outfitOf, busy, inPrison, canDo, yearlyCosts, yearlyIncome, presentNext, ACTIVITIES, CAREERS,
} from './engine/flow.js';
import { canApply, DIPLOME_NOM } from './data/careers.js';
import { impot, legalIncome, fiscalite, TRAIN, trainDeVie } from './engine/flow.js';
import { ROLES } from './data/world.js';
import { lieuEvenement, occasion } from './data/lieux.js';
import { EV } from './data/events.js';
import { HOUSING, SCENE_NOM, originScene } from './data/housing.js';
import { ORIGINES, VILLES, MILIEUX, TRAITS, TALENTS, STATUTS } from './data/identity.js';
import { save, load, clearSave, saveIssue, validerEtat } from './engine/save.js';
import { migrate, buyAsset, sellAsset, createBusiness, businessAction, networkAction, blanchirAvec, travel, flee, roulette, slots, moveCity, readAll, bestCar, patrimoine, ASSETS , bourseAction } from './engine/economy.js';
import { checkAchievements, achievementsSummary } from './engine/achievements.js';
import { conseilHTML } from './ui/conseil.js';
import { defiSecHTML, noterDefi } from './ui/defi.js';
import { defiDeLaSemaine, semaine } from './data/defis.js';
import { guideHTML, guideSteps, positionGuide, hasSeenGuide, markGuideDone, achievementsModalHTML } from './ui/guide.js';
import { phoneHTML, pcHTML, casinoHTML, travelHTML, biensHTML, crimeHubHTML } from './ui/overlays.js';
import { answer, writeTo, nextPlan, quand } from './engine/messages.js';
import { TAB_AGE, UNLOCKS, energieMax } from './data/unlocks.js';
import { instaComment } from './engine/life2.js';
import { VERSION, CHANGELOG } from './data/changelog.js';
import { nameFor } from './data/identity.js';
import { randomLook, baseLook, baseHair, formeDe, lookComplet, look3d, tenueStyle } from './data/look.js';
import { editeurHTML, reglerLook, rubriquesDe, GROS_PLAN, boutonBD, apparenceHTML, salonHTML, apercuSalon, piedSalon } from './ui/apparence.js';
import { accesLieu, changerLook } from './engine/apparence.js';
import { introHTML, healthHTML, footHTML, expatHTML, destinLabel } from './ui/overlays3.js';
import { migrate3, giveParentJobs, instaPost, sendMessage, bjStart, bjHit, bjStand, expatriate } from './engine/life2.js';
import { advanceTime } from './engine/flow.js';
import { SKINS as SK } from './data/look.js';
import { pnjDetailHTML, arbreHTML, ambitionsHTML, pistesHTML, bilanHTML, ligneProche } from './ui/family.js';
import { adopterAmbition, abandonnerAmbition } from './engine/goals.js';
import { banqueHTML, creditHTML } from './ui/bank.js';
import { emploiHTML, competencesHTML, filieresHTML, diplomesHTML } from './ui/skills.js';
import { entHTML } from './ui/fame.js';
import { engagerAgent, renvoyerAgent, repMilieu, PROFILS } from './engine/fame.js';
import { datingAction } from './engine/digital.js';
import { ANNEES_NAISSANCE } from './data/epoques.js';
import { toggleLoisir, passerPermis, amenager } from './engine/lifestyle.js';
import { loisirsHTML, vehiculesHTML, confortHTML } from './ui/lifestyle.js';
import { seFormer } from './engine/skills.js';
import { FILIERES } from './data/skills.js';
let filiereChoix = null; // choix d'interface (pas dans l'état de la partie)
import { souscrire, simuler } from './engine/credit.js';
import { livret, livretEnfant, basculerAssurance, rembourserAnticipe, travaux } from './engine/bank.js';
import { exporterSauvegarde, importerSauvegarde } from './engine/save.js';
import { DESTINS } from './data/destins.js';

const app = document.getElementById('app');
let S = null; // vie en cours
let screen = 'title';
let tab = null;
let openRel = null;
let C = null; // personnage en création
// Aperçu 3D de l'éditeur (V2.1.5), chargé à la demande : module, élément gardé d'un rendu à l'autre
let ap3d = null, ap3dEl = null, ap3dChargement = false;
let cTab = 'identite';
let OV = null; // fenêtre ouverte : téléphone, casino, voyage, PC…
let lastSheet = null, lastOvKey = '', lastModal = '';

// ---------- Cinématiques : un temps d'arrêt avant les grandes scènes (lecture seule de l'état) ----------
let cineVu = '', cineFile = [], cineMinuteur = 0, cineSuivi = null;
function lancerCine(nom, o = {}) {
  if (!cineActive()) return;
  cineFile.push([nom, o]);
  if (!document.querySelector('#cine .cine')) cineSuivante();
}
function cineSuivante() {
  const el = document.getElementById('cine'), n = cineFile.shift();
  if (!el || !n) return;
  el.innerHTML = cineHTML(n[0], n[1]);
  jouer('cine_' + n[0]);
  cineMinuteur = setTimeout(finCine, matchMedia('(prefers-reduced-motion: reduce)').matches ? 1400 : dureeCine(n[0]));
}
function finCine() {
  clearTimeout(cineMinuteur);
  const c = document.querySelector('#cine .cine');
  if (!c || c.classList.contains('sort')) return;
  c.classList.add('sort');
  setTimeout(() => { const el = document.getElementById('cine'); if (el) el.innerHTML = ''; cineSuivante(); }, 280);
}
function cineDuMoment() {
  const c = S.current, k = c ? `${c.id}|${S.t}` : '';
  if (k && k !== cineVu) {
    cineVu = k;
    const n = cineDe(c, EV[c.id]);
    if (n) lancerCine(n, { heure: heureDe(c.txt), peau: S.look?.peau, haut: S.id.genre === 'f' ? '#e6d5c0' : '#c9d3d6', bas: S.id.genre === 'f' ? '#6f7f74' : '#5b6b78' });
  }
  // Naissance et mariage n'ont pas de scène à eux : on les voit arriver dans l'état
  const enf = S.relations.filter((r) => r.lien === 'enfant'), marie = S.relations.some((r) => r.lien === 'conjoint' && r.vivant);
  if (cineSuivi?.k !== S.birthT || !S.vivant) cineSuivi = { k: S.birthT, enf: enf.length, marie };
  else {
    if (marie && !cineSuivi.marie) lancerCine('mariage');
    if (enf.length > cineSuivi.enf) lancerCine('naissance', { prenom: enf[enf.length - 1].prenom });
    cineSuivi.enf = enf.length; cineSuivi.marie = marie;
  }
}
const dev = import.meta.env.DEV && location.search.includes('dev');

// ---------- Monde (décor + perso) ----------
const VB = '0 0 1000 560';
// Taille d'un adulte dans le décor : une tête sous le haut des portes ; un peu plus près sur téléphone
const echelle = () => (innerWidth < innerHeight ? 0.8 : 0.72);
function worldHTML(sceneKey, env, av, uid = 'pl', fade = true) {
  return `<svg class="world" data-a="closeall" viewBox="${VB}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${SCENE_NOM[sceneKey] || 'Scène'}">
    <g id="bg" class="${fade ? 'fade-in' : ''}">${sceneSVG(sceneKey, env)}</g>
    </svg><div class="rainfx ${env.meteo === 'pluie' ? 'on' : ''}" id="rain"></div>
    <svg class="world fg" data-a="closeall" viewBox="${VB}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g id="props"></g>
    <g id="pl" transform="translate(500 ${PIEDS}) scale(${echelle()})">${av ? avatarSVG(av, uid) : ''}</g>
    </svg>`;
}
let lastBg = '', lastAv = '', lastProps = '';
const GUARD = { peau: SK[5], coiffure: 'rase', cheveuxC: '#0e0907', yeux: '#3b2414', barbe: 'trois', corpulence: 'costaud', style: 'chic', acc: ['lunettes'] };
// Place de ta voiture devant chaque lieu : x, y des roues, échelle
const PARKING = { rue: [850, 536, 1.25], cite: [850, 536, 1.25], appart: [850, 536, 1.25], maison: [812, 512, 1.15], villa: [866, 478, 1.05], bidonville: [830, 516, 1.15], ecole: [860, 530, 1.2], chantier: [850, 548, 1.2], stade: null };
function propsSVG(sc) {
  if (!S.vivant || inPrison(S)) return { key: 'none', svg: '' };
  let svg = '';
  const car = bestCar(S);
  const home = !S.voyage && !S.cavale;
  const pk = PARKING[sc], ech = echelle();
  if (car && home && pk) svg += carSVG(pk[0], pk[1], ASSETS[car.id].car.c, pk[2], ASSETS[car.id].car.type);
  if (S.securite && ['villa', 'maison', 'appart'].includes(sc) && home)
    (S.avec.length ? [140, 950] : [250, 690]).slice(0, Math.min(2, S.securite)).forEach((x, i) => (svg += `<g transform="translate(${x} ${PIEDS - 12}) scale(${(ech * 0.94).toFixed(3)})">${avatarSVG({ look: GUARD, genre: 'h', age: 35, outfit: 'garde' }, 'gd' + i)}</g>`));
  const pos = [[500 - 128 * ech, 0.98], [500 + 128 * ech, 0.98], [500 - 250 * ech, 0.95]];
  const avec = S.avec.length ? S.avec : S.age < 4 ? S.relations.filter((r) => r.vivant && (r.lien === 'mere' || r.lien === 'pere')).map((r) => r.id) : [];
  avec.map((id) => S.relations.find((r) => r.id === id && r.vivant)).filter((r) => r && r.look).slice(0, 3).forEach((r, i) => {
    svg += `<g transform="translate(${Math.round(pos[i][0])} ${PIEDS - 2 - i}) scale(${(ech * pos[i][1]).toFixed(3)})">${avatarSVG({ look: r.look, genre: r.genre, age: r.age, outfit: r.age < 3 ? 'bebe' : sc === 'plage' ? 'plage' : r.look.style || 'casual', moment: momentDe(sc, r.lien) }, 'av' + r.id)}</g>`;
  });
  return { key: `${sc}|${car?.id}|${S.securite}|${avec.join(',')}|${S.age}|${home}|${tod(S.t)}|${ech}|${S.meteo.temp}|${evVu()}`, svg };
}
/** Pendant un événement, on est là où il se passe ; sinon, au lieu du moment. */
const lieuVu = () => (S.vivant && lieuEvenement(S, EV[S.current?.id || S.result?.ev])) || currentScene(S);
const evVu = () => S.current?.id || S.result?.ev;
/** Météo, dedans ou dehors, occasion : ce que chacun porte à cet instant (le dessin seulement). */
const momentDe = (sc, proche) => {
  const o = occasion(evVu(), sc);
  return { temp: S.meteo.temp, dehors: !DEDANS.has(sc), occasion: o === 'mariage' && proche && !['partenaire', 'conjoint'].includes(proche) ? 'invite' : o };
};
const habille = (sc) => (['bebe', 'prison', 'sdf', 'plage'].includes(outfitOf(S, sc)) || !occasion(evVu(), sc) ? outfitOf(S, sc) : S.look.style || 'casual');
function updateWorld() {
  const sc = lieuVu();
  const env = { tod: tod(S.t), meteo: S.meteo.type };
  const mx = Math.max(...Object.values(S.addic || { a: 0 }));
  const etat = { cernes: S.stats.sante < 45 || S.stats.bonheur < 28 || mx > 45 ? 1 : 0, pale: S.stats.sante < 30 || mx > 65, blesse: S.blessure === S.age, muscle: S.stats.forme >= 70 && S.age >= 16, ventre: S.stats.forme < 25 && S.age >= 30, humeur: Math.max(-1, Math.min(1, Math.round((S.stats.bonheur - 45) / 10) / 4)) };
  const av = { look: S.look, genre: S.id.genre, age: S.age, outfit: habille(sc), etat, moment: momentDe(sc) };
  const bgKey = `${sc}|${env.tod}|${env.meteo}`;
  const avKey = JSON.stringify([av.look, av.genre, av.age, av.outfit, etat, av.moment]);
  const bg = document.getElementById('bg');
  if (!bg) return;
  ambiance(sc, env.tod, env.meteo);
  if (bgKey !== lastBg) {
    bg.classList.remove('fade-in');
    void bg.getBoundingClientRect();
    bg.innerHTML = sceneSVG(sc, env);
    bg.classList.add('fade-in');
    document.getElementById('rain').classList.toggle('on', env.meteo === 'pluie' && !DEDANS.has(sc));
    lastBg = bgKey;
  }
  const pr = propsSVG(sc);
  if (pr.key !== lastProps) {
    document.getElementById('props').innerHTML = pr.svg;
    lastProps = pr.key;
  }
  if (avKey !== lastAv) {
    document.getElementById('pl').innerHTML = avatarSVG(av, 'pl');
    lastAv = avKey;
  }
}

const miniAv = (look, genre, id, age = 30) =>
  look ? `<svg viewBox="-56 -62 112 112" width="38" height="38">${miniAvatarSVG({ look, genre, age }, 'm' + id)}</svg>` : '';

// ---------- « À la une » (v1.9.2) : les nouvelles de l'année et ce qu'elles changent pour toi ----------
const LIENS_UNE = { biens: 'Voir mes biens', pro: 'Voir ma carrière', act: 'Voir les activités' };
let uneMinuteur = 0, uneEnAttente = null;
function uneSiLibre() {
  if (!uneEnAttente || !S?.vivant || S.current || S.result || S.queue?.length || OV) return;
  const u = uneEnAttente;
  uneEnAttente = null;
  setTimeout(() => montrerUne(u), 350);
}
function montrerUne(u) {
  const box = document.getElementById('une');
  if (!box || !u?.items?.length) return;
  clearTimeout(uneMinuteur);
  const [tete, ...autres] = u.items;
  const lien = u.items.find((n) => n.pour && n.lien)?.lien;
  const pour = (n) => (n.pour ? `<p class="une-pour"><b>Pour toi</b>${fr(n.pour)}</p>` : '');
  box.innerHTML = `<article class="une-carte" role="status" aria-live="polite">
    <header><span class="une-titre">Le Destino</span><span class="une-date">${u.an} · À la une</span><button class="une-x" data-a="une" aria-label="Fermer">${icon('x', 16)}</button></header>
    <h3>${esc(tete.txt)}</h3>${pour(tete)}
    ${autres.map((n) => `<div class="une-autre"><p>${esc(n.txt)}</p>${pour(n)}</div>`).join('')}
    <footer><button class="btn sm" data-a="phone" data-v="actus">Lire les Actus</button>${lien && LIENS_UNE[lien] ? `<button class="btn sm primary" data-a="tab" data-v="${lien}">${LIENS_UNE[lien]}</button>` : ''}</footer></article>`;
  box.classList.add('on');
  uneMinuteur = setTimeout(cacherUne, 12000);
}
function cacherUne() {
  clearTimeout(uneMinuteur);
  document.getElementById('une')?.classList.remove('on');
}

// ---------- Utilitaires UI ----------
function toast(txt, kind = '') {
  if (!txt) return;
  // L'écran titre n'a pas de zone de messages : on en crée une flottante (sinon l'erreur passait inaperçue)
  let box = document.getElementById('toasts') || document.getElementById('toasts-flottants');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toasts-flottants';
    box.className = 'toasts';
    box.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:60;';
    document.body.appendChild(box);
  }
  jouer(kind.includes('err') ? 'mal' : /[+] ?[\d\s]+ ?€/.test(txt) ? 'argent' : kind.includes('good') || kind === 'ach' ? 'bien' : '');
  const el = document.createElement('div');
  el.className = `toast glass ${kind}`;
  el.textContent = txt;
  box.appendChild(el);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => el.remove(), 3300);
}
const bar = (label, v, color) => `<div class="bar-s"><div class="t">${label}<span>${Math.round(v)}</span></div><div class="tr"><i style="width:${Math.max(2, v)}%;background:${color}"></i></div></div>`;
const gF = (s, h, f) => (s.id.genre === 'f' ? f : h);

// ---------- Écran titre ----------
// Lien « Signaler un bug » pré-rempli avec l'état de la partie (aucune donnée perso).
const REPO = 'https://github.com/DestinoLife/destinolife.github.io';
function rapportBug(scene = false) {
  const lines = [`Version : ${VERSION}`, `Écran : ${innerWidth}×${innerHeight} · ${navigator.userAgent.match(/(Firefox|Edg|OPR|Chrome|Safari)\/[\d.]+/)?.[0] || 'navigateur inconnu'}${/Mobi/.test(navigator.userAgent) ? ' · mobile' : ''}`];
  if (derniereErreur) lines.push(`Dernière erreur : ${derniereErreur}`);
  if (S && screen === 'game') {
    lines.push(`Perso : ${ans(S.age)} · ${S.id.genre === 'f' ? 'femme' : 'homme'} · ${S.id.origine} · ${S.id.ville} · génération ${S.gen}`,
      `Situation : ${jobTitle(S) || 'sans métier'} · ${euros(S.money)} · logement ${S.logement}${S.chezParents ? ' (chez les parents)' : ''}${inPrison(S) ? ` · prison ${S.justice.prison} an(s)` : ''}${S.vivant ? '' : ` · mort (${S.mort?.cause})`}`,
      `Événement en cours : ${S.current?.id || (S.result ? 'résultat affiché' : 'aucun')} · file : ${(S.queue || []).join(', ') || 'vide'} · agenda : ${(S.plans || []).map((p) => p.id).join(', ') || 'vide'}`,
      `Onglet : ${tab || 'aucun'} · panneau : ${OV ? OV.t + (OV.app ? '/' + OV.app : '') : 'aucun'}`,
      `Situation fine : ${[S.cavale ? 'en fuite à l’étranger' : '', S.flags?.cavale ? 'recherché·e (cavale)' : '', S.voyage ? 'en voyage' : '', S.chezParents ? 'chez les parents' : '', S.carriere?.voie === 'freelance' ? 'à son compte' : '', S.justice?.recherche ? `recherche ${S.justice.recherche}/5` : ''].filter(Boolean).join(' · ') || 'rien de particulier'}`,
      'Derniers événements du journal :', ...S.log.slice(-6).map((l) => `  [${ans(l.age)}] ${l.txt}`));
  }
  const sc = scene && S && (S.current ? { id: S.current.id, txt: S.current.txt } : S.result ? { id: S.result.ev, txt: S.result.txt } : null);
  return { sc, lines, mobile: /Mobi/.test(navigator.userAgent) || !!matchMedia?.('(pointer: coarse)').matches };
}
function bugURL(scene = false) {
  const { sc, lines, mobile } = rapportBug(scene);
  if (sc) lines.unshift(`Scène signalée : ${sc.id}`, `Texte : ${sc.txt}`, '');
  const q = new URLSearchParams({ template: 'bug.yml', title: sc ? `[Scène] ${sc.id} : ` : '[Bug] ', infos: lines.join('\n').slice(0, 1800), appareil: mobile ? 'Téléphone' : 'Ordinateur' });
  return `${REPO}/issues/new?${q}`;
}
// Fenêtre « Signaler » : envoi direct sans compte (Supabase), GitHub en lien de secours
function ouvrirSignalement(scene = false) {
  const { sc, lines, mobile } = rapportBug(scene);
  const box = document.createElement('div');
  box.className = 'changelog-wrap sig-wrap';
  box.innerHTML = signalerHTML({ scene: !!sc, texte: sc?.txt, github: bugURL(scene) });
  const fermer = () => box.remove();
  box.addEventListener('click', (e) => {
    if (e.target === box || e.target.closest('[data-sig="fermer"]')) return fermer();
    const b = e.target.closest('[data-sig="envoyer"]');
    if (!b || b.disabled) return;
    b.disabled = true;
    b.textContent = 'Envoi…';
    envoyerSignalement({ scene: sc?.id || 'general', texte: sc?.txt, situation: lines.join('\n'), message: box.querySelector('#sig-msg').value.trim(), version: VERSION, appareil: mobile ? 'mobile' : 'pc' })
      .then(() => { fermer(); toast('Merci ! Ton signalement est envoyé.', 'good'); })
      .catch(() => { b.disabled = false; b.textContent = 'Réessayer'; box.querySelector('.sig-err').hidden = false; });
  });
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } });
  document.body.appendChild(box);
  box.querySelector('#sig-msg').focus({ preventScroll: true });
}

function renderTitle() {
  const saved = load();
  const ach = achievementsSummary();
  app.innerHTML = titreHTML({ saved, ach, son: sonActif(), metier: saved?.vivant ? jobTitle(saved) : '' });
  lancerDefile();
  ambiance('appart', 'soir', 'soleil');
  if (OV?.t === 'ach') document.getElementById('overlay').innerHTML = achievementsModalHTML(ach);
}

function showChangelog() {
  const box = document.createElement('div');
  box.className = 'changelog-wrap';
  box.innerHTML = `<div class="changelog glass"><div class="sheet-h"><div><h2>Notes de mise à jour</h2><div class="sub">Version actuelle : ${VERSION}</div></div><button class="close" aria-label="Fermer">${icon('x', 18)}</button></div>
    <div class="sheet-b">${CHANGELOG.map((c) => `<div class="sec"><h3>${c.v} · ${c.titre}</h3><ul>${c.items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</div></div>`;
  box.addEventListener('click', (e) => (e.target === box || e.target.closest('.close')) && box.remove());
  document.body.appendChild(box);
}

// ---------- Réglage « Contours BD » (mémorisé sur l'appareil, hors sauvegarde) ----------
try { setContoursBD(localStorage.getItem('destino.bd') !== '0'); } catch { /* stockage indisponible */ }
function basculerBD() {
  setContoursBD(!contoursBDActifs());
  try { localStorage.setItem('destino.bd', contoursBDActifs() ? '1' : '0'); } catch { /* stockage indisponible */ }
  lastAv = lastProps = '';
  return screen === 'creator' ? refreshCreator() : updateGame();
}

// ---------- Créateur ----------
// Onglets de l'éditeur d'apparence et âge de l'aperçu (rien de tout cela ne part dans la partie)
let ed = { rub: 'silhouette', fam: null, piece: 'style', age: 24 };
const AGES_APERCU = [1, 7, 14, 24, 50, 78];
const avCreateur = () => ({ look: C.look, genre: C.genre, age: ed.age, outfit: ed.age < 3 ? 'bebe' : 'perso' });
// La caméra avance : décor et personnage grossissent ensemble, il garde sa taille d'humain dans la rue
function cadrerCreateur() {
  const pl = app.querySelector('.creator #pl');
  if (!pl || C.step) return;
  const gros = cTab === 'apparence' && GROS_PLAN.includes(ed.rub), c = cadreVisage(avCreateur());
  // Partie du décor réellement visible (il est rogné par le haut quand la fenêtre est large et basse)
  const { clientWidth: w, clientHeight: h } = pl.ownerSVGElement, vu = h / Math.max(w / 1000, h / 560) || 560;
  // Pieds toujours au sol (y = PIEDS) : seule l'échelle s'adapte, pour garder la tête dans le cadre
  const k = gros ? Math.min(1.75, vu / 190) / c.k : Math.min(1.08, (vu - 66) / (70 * c.k - c.y)), y = gros ? Math.round(560 - vu * 0.46 - c.y * k) : PIEDS, q = k / 0.72;
  pl.style.transform = `translate(500px, ${y}px) scale(${k.toFixed(3)})`;
  app.querySelector('.creator #bg').style.transform = `translate(500px, ${y}px) scale(${q.toFixed(3)}) translate(-500px, ${-PIEDS}px)`;
}
const creatorScene = () => (C.statut !== 'ne_france' ? originScene(C.origine) : HOUSING[MILIEUX[C.milieu].logement].scene);
function renderGenrePick() {
  const card = (g, t) => `<button class="gpick" data-a="cgenre" data-v="${g}"><svg viewBox="-85 -356 170 372" aria-hidden="true">${avatarSVG({ look: baseLook(g), genre: g, age: 24, outfit: 'casual' }, 'gp' + g)}</svg><b>${t}</b></button>`;
  app.innerHTML = `<div class="creator">
    <div class="preview">${worldHTML(HOUSING[MILIEUX.moyenne.logement].scene, { tod: 'soir', meteo: 'soleil' }, null, 'cr', false)}<div class="logo-wrap">${logo(34)}</div></div>
    <div class="panel"><div class="form gstep"><h2>Qui veux-tu incarner ?</h2><p class="hint">Tu pars d’une base neutre, puis tu choisis qui tu es : identité, caractère, naissance, et enfin ton look.</p>
      <div class="gpicks">${card('h', 'Homme')}${card('f', 'Femme')}</div></div>
      <div class="panel-foot"><button class="btn" data-a="back">Retour</button><button class="btn" data-a="reroll" title="Tout aléatoire">${icon('dice', 18)} Aléatoire</button></div>
    </div></div>`;
}
function renderCreator() {
  if (C.step) return renderGenrePick();
  const sc = creatorScene();
  const av = avCreateur();
  app.innerHTML = `<div class="creator">
    <div class="preview avec-ages${ap3dEl ? ' en3d' : ''}" data-sc="${sc}">${worldHTML(sc, { tod: 'soir', meteo: 'soleil' }, av, 'cr', false)}<div class="logo-wrap">${logo(34)}</div>
      <button class="btn ap3d-btn ${ap3dEl ? 'on' : ''}" data-a="ap3d" aria-pressed="${!!ap3dEl}">${ap3dEl ? 'Vue 2D' : 'Aperçu 3D'}</button>
      <div class="ages" role="group" aria-label="Voir le personnage à un autre âge">${AGES_APERCU.map((a) => `<button class="${a === ed.age ? 'on' : ''}" data-a="edage" data-v="${a}" aria-pressed="${a === ed.age}">${a} an${a > 1 ? 's' : ''}</button>`).join('')}</div></div>
    <div class="panel">
      <div class="tabs">${ONGLETS_CREA.map(([k, t]) => `<button class="${cTab === k ? 'on' : ''}" data-a="ctab" data-v="${k}">${t}</button>`).join('')}</div>
      <div class="form">${creatorForm()}${suivantCrea()}</div>
      <div class="panel-foot"><button class="btn" data-a="back">Retour</button><button class="btn" data-a="reroll" title="Tout aléatoire">${icon('dice', 18)}</button><button class="btn primary" data-a="start">Commencer ma vie ${icon('chevron', 16)}</button></div>
    </div><div class="toasts" id="toasts"></div></div>`;
  if (ap3dEl) app.querySelector('.preview').appendChild(ap3dEl);
  cadrerCreateur();
}
// V1.5 : on se présente d'abord (qui, quel caractère, quand et où), le look vient en dernier
const ONGLETS_CREA = [['identite', 'Identité'], ['perso', 'Personnalité'], ['naissance', 'Naissance'], ['apparence', 'Apparence']];
const suivantCrea = () => {
  const i = ONGLETS_CREA.findIndex(([k]) => k === cTab), n = ONGLETS_CREA[i + 1];
  return n ? `<button class="btn suivant-crea" data-a="ctab" data-v="${n[0]}">Suivant : ${n[1]} ${icon('chevron', 16)}</button>` : '';
};
// Un mot sur l'époque choisie : ce qui attend le joueur selon sa décennie de naissance
const EPOQUE_CREA = {
  1950: 'Enfance d’après-guerre, usines qui embauchent, télévision naissante. Pas d’ordinateur avant tes 30 ans.',
  1960: 'Mai 68 dans l’enfance, plein emploi, premiers supermarchés. Le minitel arrive à tes 20 ans.',
  1970: 'Chocs pétroliers, radios libres, premiers ordinateurs. Le rap français naît à tes 15 ans.',
  1980: 'Walkman, Club Dorothée, chute du mur. Internet et le portable arrivent à tes 20 ans.',
  1990: 'Coupe du monde 98, premiers téléphones portables, internet à la maison. Les réseaux sociaux à tes 20 ans.',
  2000: 'Smartphone au collège, réseaux sociaux, YouTube. Influenceur devient un métier.',
  2010: 'Tablettes dès l’enfance, confinement en primaire, TikTok. Un monde déjà connecté.',
  2026: 'Aujourd’hui : tout existe déjà. À toi de voir ce que tu en fais.',
};
const chip = (k, v, label, on, off) => `<button class="chip ${on ? 'on' : ''} ${off ? 'off' : ''}" data-a="cset" data-k="${k}" data-v="${esc(v)}" ${off ? 'disabled' : ''}>${label}</button>`;
function creatorForm() {
  const f = C.genre === 'f';
  if (cTab === 'identite')
    return `<div class="row2"><div class="field"><label>Prénom</label><input data-k="prenom" value="${esc(C.prenom)}" maxlength="20"></div><div class="field"><label>Nom</label><input data-k="nom" value="${esc(C.nom)}" maxlength="24"></div></div>
    <div><span class="lbl">Genre</span><div class="chips">${chip('genre', 'h', 'Homme', !f)}${chip('genre', 'f', 'Femme', f)}</div></div>
    <div><span class="lbl">Attirance</span><div class="chips">${chip('attirance', 'h', 'Hommes', C.attirance === 'h')}${chip('attirance', 'f', 'Femmes', C.attirance === 'f')}${chip('attirance', 'hf', 'Les deux', C.attirance === 'hf')}</div></div>
    <p class="hint">Ensuite : ton caractère, puis où et quand tu nais. Ton look vient en dernier.</p>`;
  if (cTab === 'naissance') {
    const o = ORIGINES[C.origine];
    const fr = C.origine === 'france' || o.francais;
    const an = Number(C.annee || 2026);
    return `<div><span class="lbl">Année de naissance</span><div class="chips">${ANNEES_NAISSANCE.map((a) => chip('annee', a, a === 2026 ? 'Aujourd’hui' : String(a), an === a)).join('')}</div><p class="hint">${EPOQUE_CREA[an] || ''}</p></div>
    <div class="field"><label>Ville</label><select data-k="ville">${VILLES.map((v) => `<option ${v === C.ville ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    <div><span class="lbl">Milieu social</span><div class="chips">${Object.entries(MILIEUX).map(([k, m]) => chip('milieu', k, m.nom, C.milieu === k)).join('')}</div><p class="hint">Détermine ton logement de départ, l’argent de poche et l’héritage.</p></div>
    <div><span class="lbl">Origine</span><div class="chips">${Object.entries(ORIGINES).map(([k, x]) => chip('origine', k, x.nom, C.origine === k)).join('')}</div></div>
    ${o.pays.length > 1 ? `<div><span class="lbl">Pays d’origine</span><div class="chips">${o.pays.map((p) => chip('pays', p, p, C.pays === p)).join('')}</div></div>` : ''}
    <div><span class="lbl">Statut à la naissance</span><div class="chips">${chip('statut', 'ne_france', gF({ id: { genre: C.genre } }, 'Né en France', 'Née en France'), C.statut === 'ne_france')}${chip('statut', 'titre', 'Arrivée enfant (titre de séjour)', C.statut === 'titre', fr)}${chip('statut', 'sans_papiers', 'Arrivée sans papiers', C.statut === 'sans_papiers', fr)}</div>
    <p class="hint">${C.statut === 'ne_france' ? 'Tu as la nationalité française dès la naissance.' : C.statut === 'titre' ? 'Tu nais au pays et ta famille s’installe en France pendant ton enfance, avec des papiers.' : 'Tu nais au pays et tu arrives en France sans papiers : pas de travail déclaré, peur des contrôles, régularisation possible.'}</p></div>`;
  }
  if (cTab === 'apparence') return editeurHTML({ look: C.look, genre: C.genre, rub: ed.rub, fam: ed.fam, piece: ed.piece }) + `<div><span class="lbl">Style du dessin</span><div class="chips">${boutonBD()}</div></div>`;
  return `<div><span class="lbl">Traits de caractère (2 max)</span><div class="chips">${Object.entries(TRAITS).map(([k, t]) => chip('trait', k, f ? t.f : t.nom, C.traits.includes(k))).join('')}</div>
    <p class="hint">${C.traits.map((k) => `${f ? TRAITS[k].f : TRAITS[k].nom} : ${TRAITS[k].desc.toLowerCase()}`).join(' · ') || 'Choisis jusqu’à deux traits.'}</p></div>
    <div><span class="lbl">Talent caché</span><div class="chips">${Object.entries(TALENTS).map(([k, t]) => chip('talent', k, t, C.talent === k)).join('')}</div>
    <p class="hint">Ton talent débloque des événements : centre de formation, freestyle filmé, casting, galerie…</p></div>`;
}
function creatorSet(k, v) {
  if (k === 'trait') {
    C.traits = C.traits.includes(v) ? C.traits.filter((x) => x !== v) : [...C.traits, v].slice(-2);
  } else C[k] = v;
  if (k === 'genre') {
    C.prenom = nameFor(C.origine, v);
    C.look = { ...C.look, coiffure: baseHair(v), barbe: 'none', maquillage: 'aucun', tenue: tenueStyle(C.look.style, v), acc: C.look.acc.filter((a) => v === 'f' || !['boucles', 'creoles', 'perles'].includes(a)) };
    if (!rubriquesDe(v).some(([x]) => x === ed.rub)) ed.rub = 'silhouette';
    C.attirance = v === 'f' ? 'h' : 'f';
  }
  if (k === 'origine') {
    C.pays = ORIGINES[v].pays[0];
    if (v === 'france' || ORIGINES[v].francais) C.statut = 'ne_france';
  }
  refreshCreator();
}
function refreshCreator() {
  const form = app.querySelector('.form');
  if (!form) return renderCreator();
  const top = form.scrollTop, segs = [...form.querySelectorAll('.segs')].map((x) => x.scrollLeft);
  const pv = app.querySelector('.preview');
  const sc = creatorScene();
  if (pv.dataset.sc !== sc) { pv.querySelector('#bg').innerHTML = sceneSVG(sc, { tod: 'soir', meteo: 'soleil' }); pv.dataset.sc = sc; }
  pv.querySelector('#pl').innerHTML = avatarSVG(avCreateur(), 'cr');
  pv.querySelectorAll('.ages button').forEach((b) => { const on = +b.dataset.v === ed.age; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  cadrerCreateur();
  apercuMaj();
  form.innerHTML = creatorForm() + suivantCrea();
  form.scrollTop = top;
  form.querySelectorAll('.segs').forEach((x, i) => (x.scrollLeft = segs[i] || 0));
}

// Un réglage d'apparence : à la création, il s'applique ; chez un commerçant, il reste un brouillon jusqu'au paiement
function reglerApparence(k, v, leger) {
  if (screen === 'creator') {
    C.look = reglerLook(C.look, C.genre, k, v);
    const pl = app.querySelector('.creator #pl');
    if (pl) pl.innerHTML = avatarSVG(avCreateur(), 'cr');
    if (!leger) differer(() => screen === 'creator' && refreshCreator());
    return;
  }
  if (OV?.t !== 'look') return;
  OV.look = reglerLook(OV.look, S.id.genre, k, v);
  majSalon(true);
  if (!leger) differer(() => OV?.t === 'look' && majSalon());
}
// Le personnage change tout de suite ; les vignettes suivent une fois l'écran à jour
let minuteurVig = 0;
function differer(fn) {
  clearTimeout(minuteurVig);
  minuteurVig = setTimeout(fn, 60);
}
function majSalon(leger) {
  const form = document.getElementById('salon-form');
  if (!form) return updateGame();
  const rubs = rubriquesDe(S.id.genre, OV.lieu), rub = rubs.some(([x]) => x === OV.rub) ? OV.rub : rubs[0][0];
  document.getElementById('salon-ap').innerHTML = apercuSalon(S, OV, rub);
  document.getElementById('salon-pied').innerHTML = piedSalon(S, OV);
  if (leger) return;
  const top = form.scrollTop, segs = [...form.querySelectorAll('.segs')].map((x) => x.scrollLeft);
  form.innerHTML = editeurHTML({ look: OV.look, genre: S.id.genre, age: S.age, rub, fam: OV.fam, piece: OV.piece, lieu: OV.lieu });
  form.scrollTop = top;
  form.querySelectorAll('.segs').forEach((x, i) => (x.scrollLeft = segs[i] || 0));
}

// Aperçu 3D : ouvert à la demande, suit chaque réglage, fermé en quittant l'éditeur
async function basculerApercu() {
  if (ap3dChargement) return;
  if (ap3dEl) return fermerApercu(true);
  ap3dEl = document.createElement('div');
  ap3dEl.className = 'ap3d';
  ap3dEl.innerHTML = `<div class="ap3d-msg">Chargement de l’aperçu 3D…</div><div class="ap3d-cadres"><button class="chip on" data-a="ap3dcadre" data-v="pied">En pied</button><button class="chip" data-a="ap3dcadre" data-v="visage">Visage</button></div>`;
  ap3dChargement = true;
  refreshPreviewBtn();
  try {
    const m = await import('./3d/apercu.js');
    if (!ap3dEl) return;
    ap3d = await m.creerApercu(ap3dEl, { base: import.meta.env.BASE_URL });
    await ap3d.maj(apercuDef());
    ap3dEl?.querySelector('.ap3d-msg')?.remove();
  } catch (e) {
    console.warn('Aperçu 3D indisponible :', e);
    fermerApercu(true);
    toast('Aperçu 3D indisponible sur cet appareil : l’éditeur 2D reste disponible.', 'err');
  } finally {
    ap3dChargement = false;
  }
}
const apercuDef = () => ({ genre: C.genre, age: 24, look: look3d(JSON.parse(JSON.stringify(C.look))) });
function apercuMaj() {
  if (ap3d && C?.look) ap3d.maj(apercuDef()).catch((e) => console.warn('Aperçu 3D :', e));
}
function fermerApercu(rafraichir) {
  ap3d?.dispose();
  ap3d = null;
  ap3dEl?.remove();
  ap3dEl = null;
  if (rafraichir && screen === 'creator') refreshPreviewBtn();
}
function refreshPreviewBtn() {
  const pv = app.querySelector('.creator .preview');
  if (!pv) return;
  pv.classList.toggle('en3d', !!ap3dEl);
  if (ap3dEl && ap3dEl.parentNode !== pv) pv.appendChild(ap3dEl);
  const b = pv.querySelector('.ap3d-btn');
  if (b) { b.textContent = ap3dEl ? 'Vue 2D' : 'Aperçu 3D'; b.classList.toggle('on', !!ap3dEl); b.setAttribute('aria-pressed', String(!!ap3dEl)); }
}

// ---------- Jeu ----------
function renderGameShell() {
  claimTab();
  app.innerHTML = `<div class="game">
    <div class="stage">${worldHTML('rue', { tod: 'jour', meteo: 'soleil' }, null)}
      <div class="hud-tl glass" id="hudtl"></div><div class="hud-tr" id="hudtr"></div>
      <div id="sheet"></div><div id="modal"></div><div id="overlay"></div><div class="toasts" id="toasts"></div><div id="une"></div><div id="conseil"></div><div id="cine"></div><div class="pnotifs" id="notifs"></div><div id="death"></div>
    </div>
    <nav class="bar">${logo(30)}<div class="dock" id="dock"></div></nav></div>${dev ? '<div id="fps"></div>' : ''}`;
  lastBg = lastAv = '';
  cineFile = []; clearTimeout(cineMinuteur);
  document.getElementById('cine').addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target.closest('[data-cine="off"]')) { couperCine(); cineFile = []; toast('Cinématiques coupées. Tu peux les remettre dans l’onglet Vie.'); }
    finCine();
  });
  seenMsgs = -1;
  updateGame();
}

// Notification façon iPhone en bas à droite quand un message arrive (clic = ouvre la conversation)
// Pendant un choix (événement ouvert), les messages reçus s'affichent sur la carte du choix au lieu de flotter par-dessus.
let seenMsgs = -1, lastThread = '', held = [];
function notifyNew() {
  const msgs = S.phone.msgs;
  if (seenMsgs < 0 || seenMsgs > msgs.length) seenMsgs = msgs.length;
  const evFrom = S.current?.sms;
  const fresh = msgs.slice(seenMsgs).filter((m) => !m.mine && m.from !== evFrom && !(OV?.t === 'phone' && OV.conv === m.from));
  seenMsgs = msgs.length;
  const box = document.getElementById('notifs');
  if (!box) return;
  const modalOpen = !!(S.current || S.result);
  // Pas de téléphone en détention : rien ne s'affiche, pas même un message arrivé juste avant l'incarcération
  if (inPrison(S) && !S.flags.tel_prison) { held = []; box.innerHTML = ''; return; }
  if (modalOpen) { held.push(...fresh); box.innerHTML = ''; return; }
  held = [];
  if (!fresh.length) return;
  fresh.slice(-2).forEach((m) => {
    const el = document.createElement('button');
    el.className = 'pnotif glass';
    el.dataset.a = 'notif';
    el.dataset.v = m.from;
    el.innerHTML = `<span class="pnotif-app">${icon('phone', 13)} Messages<small>maintenant</small></span><span class="pnotif-b"><span class="ph-av sm">${esc(m.from[0])}</span><span><b>${esc(m.from)}</b><span>${esc(m.txt)}</span>${m.ch && !m.answered ? '<em>Attend ta réponse</em>' : ''}</span></span>`;
    box.prepend(el);
    setTimeout(() => el.classList.add('out'), 6000);
    setTimeout(() => el.remove(), 6400);
  });
  while (box.children.length > 2) box.lastChild.remove();
}

function updateGame() {
  if (!S) return;
  begin('render');
  // L'affichage lit l'état des milliers de fois : il lit l'objet brut (sans passer par les contrôles du coffre-fort).
  // Ses rares écritures (drapeaux d'affichage) restent couvertes par les contrôles de fin d'action.
  const P = S;
  S = rawOf(P);
  try {
    updateGame0();
    uneSiLibre();
    // Défi de la semaine : le résultat est retenu sur l'appareil, une seule fois par vie
    if (S.defi && noterDefi(S)) toast(S.defi.fin === 'ok' ? 'Défi de la semaine réussi !' : 'Défi de la semaine raté. Retente-le depuis l’écran titre.', S.defi.fin === 'ok' ? 'good' : '');
  } finally {
    if (S === rawOf(P)) S = P;
    const r = end();
    if (r) queueMicrotask(() => hitmanGuard(r));
  }
}
function updateGame0() {
  if (!S) return;
  updateWorld();
  const sc = lieuVu();
  const m = S.meteo;
  const wIcon = m.type === 'pluie' ? 'rain' : m.type === 'nuages' ? 'cloud' : tod(S.t) === 'nuit' ? 'moon' : 'sun';
  const wTxt = { soleil: tod(S.t) === 'nuit' ? 'Ciel dégagé' : 'Ensoleillé', nuages: 'Nuageux', pluie: 'Pluie' }[m.type];
  const ville = (S.lieu === 'pays' && S.id.statut !== 'au_pays' ? S.id.pays : null) || S.voyage?.ville || S.cavale?.ville || S.id.ville;
  const where = S.cavale && !S.lieu ? 'Planque' : S.voyage && !S.lieu && sc === currentScene(S) ? 'En voyage' : SCENE_NOM[sc] || sc;
  document.getElementById('hudtl').innerHTML = `<div class="hud-place">${icon('pin', 15)} ${esc(ville)} · ${where}${S.cavale ? ' · <span style="color:var(--bad)">en cavale</span>' : ''}</div>
    <div class="hud-time"><span class="h">${fmtHeure(S.t)}</span><span class="hud-meteo">${icon(wIcon, 17)} ${m.temp} °C · ${wTxt}</span></div>
    <div class="hud-date">${fmtDate(S.t)} · ${saison(S.t)}</div>`;
  const job = inPrison(S) && S.flags.perpetuite ? `Détenu${S.id.genre === 'f' ? 'e' : ''} · perpétuité` : inPrison(S) ? `Détenu${S.id.genre === 'f' ? 'e' : ''} · ${S.justice.prison} an${S.justice.prison > 1 ? 's' : ''} restant${S.justice.prison > 1 ? 's' : ''}` : jobTitle(S) || (S.age < 3 ? 'Bébé' : S.age < 6 ? 'Maternelle' : S.etudes.cursus ? (S.etudes.cursus === 'ecole' ? (S.age < 11 ? 'Élève en primaire' : 'Élève au collège') : S.etudes.cursus === 'lycee' ? 'Lycéen' + (S.id.genre === 'f' ? 'ne' : '') : S.etudes.cursus === 'cap' ? 'En lycée pro' : gF(S, 'Étudiant', 'Étudiante')) : S.age < 16 ? 'Enfant' : 'Sans emploi');
  const stars = S.justice.recherche ? `<span class="pill glass" title="Niveau de recherche"><span class="stars">${[1, 2, 3, 4, 5].map((i) => icon('star', 13, i <= S.justice.recherche ? 'on' : '')).join('')}</span></span>` : '';
  document.getElementById('hudtr').innerHTML = `<div class="id-card glass"><b>${esc(S.id.prenom)} ${esc(S.id.nom)}</b><span>${S.age} an${S.age > 1 ? 's' : ''} · ${esc(job)}</span></div>
    <div class="pills">${stars}<span class="pill glass ${S.money < 0 ? 'neg' : 'money'}" title="${S.age < 18 ? 'Argent de poche' : 'Compte en banque'}">${icon('euro', 15)} ${S.age < 18 ? 'Poche · ' : ''}${euros(S.money)}</span>${S.sale > 0 ? `<button class="pill glass liquide" data-a="tab" data-v="crime" title="Argent sale en liquide, hors de ton compte : blanchis-le pour l’avoir sur ton compte">${icon('cash', 15)} ${euros(S.sale)} liquide</button>` : ''}<button class="pill glass q3d-btn" data-a="quartier3d" title="Explorer ton quartier en 3D">${icon('pin', 15)} 3D</button><button class="pill glass" data-a="son" aria-pressed="${sonActif()}" title="${sonActif() ? 'Couper le son' : 'Remettre le son'}">${icon(sonActif() ? 'son' : 'muet', 16)}</button>${energieMax(S.age) ? `<span class="pill glass" title="Énergie : ${S.energie} action${S.energie > 1 ? 's' : ''} restante${S.energie > 1 ? 's' : ''} cette année"><span class="energy">${Array.from({ length: Math.max(energieMax(S.age), S.energie) }, (_, i) => `<i class="${i < S.energie ? 'on' : ''}"></i>`).join('')}</span></span>` : ''}</div>`;
  const tabs = [['vie', 'Vie', 'user'], ['act', 'Activités', 'zap'], ['pro', S.age < 16 ? 'École' : 'Carrière', 'briefcase'], ['crime', 'Crime', 'mask'], ['rel', 'Relations', 'heart'], ['biens', 'Biens', 'home']].filter(([k]) => S.age >= TAB_AGE[k] || inPrison(S));
  if (S.age < 11 && tabs.some(([k]) => k === 'crime')) tabs.splice(tabs.findIndex(([k]) => k === 'crime'), 1); // pas d'onglet Crime avant 11 ans
  if (tab && !tabs.some(([k]) => k === tab)) tab = null;
  const nouv = (k) => (S.newTabs?.[k] ? '<i class="new-dot"></i>' : '');
  const blocked = busy(S) || !S.vivant;
  const cons = document.getElementById('conseil');
  if (cons) cons.innerHTML = !S.tipsOff && !S.current && !S.result && !OV && !tab && !S.queue?.length ? conseilHTML(S) : '';
  document.getElementById('dock').innerHTML = tabs.map(([k, t, i]) => `<button class="tab ${tab === k ? 'on' : ''} ${k === 'crime' ? 'crime' : ''}" data-a="tab" data-v="${k}" aria-label="${t}">${icon(i, 22)}${t}${nouv(k)}</button>`).join('') +
    (S.age >= TAB_AGE.phone ? `<button class="tab phone-tab ${OV?.t === 'phone' ? 'on' : ''}" data-a="phone" data-v="home" aria-label="Téléphone">${icon('phone', 22)}Téléphone${S.phone.unread && !(inPrison(S) && !S.flags.tel_prison) ? `<em>${S.phone.unread}</em>` : nouv('phone')}</button>` : '') +
    (nextPlan(S) ? `<button class="age-btn plan ${blocked ? 'off' : ''}" data-a="age" aria-label="Avancer jusqu’au prochain rendez-vous" title="${esc(S.plans.map((p) => `${quand(S, p.at)} : ${p.label}`).join(' · '))}">${icon('forward', 20)}<span>Avancer<small>${esc(quand(S, nextPlan(S).at))} · ${esc(nextPlan(S).label)}</small></span></button>` : `<button class="age-btn ${blocked ? 'off' : ''}" data-a="age" aria-label="Avancer d’un an">${icon('forward', 20)}<span>Vieillir<small>+1 an · ${S.age} → ${S.age + 1}</small></span></button>`);
  const keep = (sel) => document.querySelector(sel)?.scrollTop || 0;
  const sbTop = keep('#sheet .sheet-b'), phTop = keep('.ph-screen'), ovTop = keep('#overlay .sheet-b');
  const sameSheet = lastSheet === tab, sameOv = lastOvKey === (OV ? `${OV.t}|${OV.app}|${OV.conv}|${OV.itab}` : '');
  document.getElementById('sheet').innerHTML = tab ? `<div class="sheet glass ${sameSheet ? 'still' : ''}">${sheetHTML()}</div>` : '';
  notifyNew();
  document.getElementById('modal').innerHTML = modalHTML();
  cineDuMoment();
  const md = document.querySelector('#modal .modal');
  if (md && held.length) md.insertAdjacentHTML('afterbegin', `<div class="m-notifs"><small>${icon('phone', 13)} ${held.length > 1 ? `${held.length} nouveaux messages` : 'Nouveau message'} · à lire dans le téléphone</small>${held.slice(-2).map((m) => `<div class="m-notif"><span class="ph-av sm">${esc(m.from[0])}</span><span><b>${esc(m.from)}</b> · ${esc(m.txt)}${m.ch && !m.answered ? ' <em>Attend ta réponse</em>' : ''}</span></div>`).join('')}</div>`);
  document.getElementById('death').innerHTML = !S.vivant && !busy(S) ? deathHTML() : '';
  if (!S.vivant && !busy(S)) envoyerPartie(S, 'fin', infosStats());
  document.getElementById('overlay').innerHTML = overlayHTML();
  if (sameOv) document.querySelectorAll('#overlay .phone, #overlay .casino, #overlay .travel, #overlay .pc').forEach((e) => e.classList.add('still'));
  const put = (sel, v) => { const e = document.querySelector(sel); if (e) e.scrollTop = v; };
  if (sameSheet) put('#sheet .sheet-b', sbTop);
  if (sameOv) { put('.ph-screen', phTop); put('#overlay .sheet-b', ovTop); }
  // Conversation : on arrive directement sur le dernier message (et on y reste quand un nouveau arrive)
  const thread = OV?.t === 'phone' && OV.conv ? `${OV.conv}|${S.phone.msgs.length}|${OV.compose ? 1 : 0}` : '';
  if (thread && thread !== lastThread) { const sc = document.querySelector('.ph-screen'); if (sc) sc.scrollTop = sc.scrollHeight; }
  lastThread = thread;
  const mk = S.current ? S.current.id : S.result ? 'r' : '';
  if (mk && mk === lastModal) document.querySelector('#modal .modal')?.classList.add('still');
  lastSheet = tab; lastOvKey = OV ? `${OV.t}|${OV.app}|${OV.conv}|${OV.itab}` : ''; lastModal = mk;
  // Panneau de pouvoir sur mobile : l'onglet actif reste visible dans la bande d'onglets
  if (OV?.t === 'gv') document.querySelector('.gv-on .on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (OV?.t === 'guide') requestAnimationFrame(() => OV?.t === 'guide' && positionGuide(S, OV.step || 0));
  const unlocked = checkAchievements(S);
  unlocked.forEach((a) => toast(`🏆 Succès débloqué : ${a.nom} (+${a.pts} pts)`, 'ach'));
  // Ambitions accomplies depuis le dernier affichage (même vie uniquement)
  const ka = `${S.birthT}|${S.gen}`, nf = S.amb?.fini?.length || 0;
  if (ambVues.k === ka && nf > ambVues.n) S.amb.fini.slice(ambVues.n).forEach((x) => toast(`✨ Ambition accomplie : ${x.nom}`, 'good'));
  ambVues = { k: ka, n: nf };
}
let ambVues = { k: '', n: 0 };

// Journal financier tenu par Hitman : chaque mouvement d'argent est rattaché à l'action qui l'a causé
const JOURNAL_NOM = {
  age: 'Année écoulée (revenus, dépenses, impôts)', act: 'Activité', cplay: 'Casino', bjdeal: 'Blackjack', bjhit: 'Blackjack', bjstand: 'Blackjack',
  former: 'Formation continue', csigne: 'Achat à crédit', livret: 'Livret d’épargne', livretk: 'Livret d’un enfant', anticipe: 'Remboursement anticipé', travaux: 'Travaux locatifs', assur: 'Assurance',
  buyasset: 'Achat d’un bien', sellasset: 'Vente d’un bien', sell: 'Vente', buy: 'Achat du logement', openbiz: 'Création d’entreprise', biz: 'Entreprise',
  bourse: 'Bourse', relact: 'Proche', rel3d: 'Proche', agent: 'Agent', agentoff: 'Agent', dating: 'Rencontres', loisir: 'Loisirs', permis: 'Permis', amenager: 'Logement', choose: 'Événement', choice: 'Événement', move: 'Logement', city: 'Déménagement', travel: 'Voyage', flee: 'Cavale',
  net: 'Réseau', apply: 'Candidature', enroll: 'Études', sendmsg: 'Message', answer: 'Message', hitman: 'Saisie par Hitman', heir: 'Héritage',
  cont: 'Suite d’un événement', write: 'Message', post: 'Réseaux sociaux', comment: 'Réseaux sociaux', expat: 'Expatriation', guard: 'Garde du corps', train: 'Train de vie',
};
function journalHTML() {
  const j = (S.compta?.j || []).slice(-12).reverse();
  if (!j.length) return '';
  const ligne = (e) => `<dt>${ans(e.age)} · ${JOURNAL_NOM[e.a] || 'Action'}</dt><dd style="color:var(--${e.m >= 0 ? 'good' : 'bad'})">${e.m >= 0 ? '+' : ''}${euros(e.m)}${e.b ? ` <small>(bourse ${e.b > 0 ? '+' : ''}${euros(e.b)})</small>` : ''}</dd>`;
  return `<div class="sec"><h3>Journal financier</h3><dl class="kv">${j.map(ligne).join('')}</dl><p class="hint">Chaque mouvement d’argent est justifié par l’action qui l’a causé. Une somme sans justification déclenche Hitman.</p></div>`;
}
function hitmanHTML() {
  return `<div class="hitman-wrap"><div class="hitman">
    <svg class="hm-scope" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="44"/><circle cx="60" cy="60" r="6"/><path d="M60 4v34M60 82v34M4 60h34M82 60h34"/></svg>
    <div class="hm-k">HITMAN</div><h2>Hitman t’a détecté.</h2>
    <p class="hm-raison">Anomalie : <b>${esc(OV.raison)}</b></p>
    <p>Tricher a un prix. Tous tes avoirs sont saisis et tu es condamné${S.id.genre === 'f' ? 'e' : ''} à la <b>réclusion criminelle à perpétuité</b>. Aucune évasion, aucun aménagement de peine.</p>
    <button class="btn primary" data-a="hitmanok">Aller en cellule</button></div></div>`;
}
function overlayHTML() {
  if (OV?.t === 'ach') return achievementsModalHTML(achievementsSummary());
  if (!OV || !S) return '';
  if (OV.t === 'hitman') return hitmanHTML();
  if (OV.t === 'intro') return introHTML(S);
  if (OV.t === 'guide') return guideHTML(S, OV.step || 0);
  if (OV.t === 'tips')
    return `<div class="intro"><div class="tips-card glass"><h2>Comment jouer</h2><ol>
      <li><b>Vieillir</b> fait passer une année. Les grandes décisions, elles, se jouent sur quelques jours.</li>
      <li>Tu as des <b>énergies</b> chaque année (1 petit, jusqu’à 4 adulte) pour les activités, le travail ou les coups. Le menu s’enrichit en grandissant : école, téléphone, crime, biens…</li>
      <li>Le menu du bas gère ta vie : Activités, Carrière, Crime, Relations, Biens.</li>
      <li>Le <b>téléphone</b> sert à parler aux gens : réponds aux messages, sinon tes proches s’éloignent.</li>
    </ol><button class="btn primary" data-a="tipsgo">C’est parti</button></div></div>`;
  if (OV.t === 'phone') return phoneHTML(S, OV);
  if (OV.t === 'casino') return casinoHTML(S, OV);
  if (OV.t === 'voyage' || OV.t === 'cavale') return travelHTML(S, OV.t);
  if (OV.t === 'pc') return pcHTML(S, OV.uid);
  if (OV.t === 'arbre') return arbreHTML(S, miniAv);
  if (OV.t === 'credit') return creditHTML(S, OV);
  if (OV.t === 'gv') return pouvoirHTML(S, OV);
  if (OV.t === 'look') return salonHTML(S, OV);
  return '';
}

// Espaces insécables : « », ? et ! ne passent jamais seuls à la ligne
const fr = (t) => esc(t).replace(/« /g, '«\u00a0').replace(/ (?=[»?!:;€])/g, '\u00a0');
const SIGNALER = `<button class="m-signal" data-a="bug" data-v="scene" title="Cette scène ne colle pas à ta situation ? Signale-la." aria-label="Signaler cette scène">${icon('alert', 13)}</button>`;
function modalHTML() {
  if (S.current) {
    const c = S.current;
    const tag = c.major ? `<span class="ev-tag major"><span class="dot"></span>Décision majeure · ${c.major === 1 ? 'se joue dans la journée' : `se joue sur ${c.major} jours`}</span>` : `<span class="ev-tag"><span class="dot"></span>${esc(c.cat)}</span>`;
    if (c.sms) return `<div class="modal glass" role="dialog" aria-live="polite"><div class="notif"><span class="notif-app">${icon('mail', 14)}</span><div class="grow"><div class="notif-h"><b>${esc(c.sms)}</b><small>maintenant</small></div><p>${fr(c.txt)}</p></div></div><span class="ev-tag"><span class="dot"></span>${esc(c.cat)} · que réponds-tu ?</span>
      <div class="choices">${choicesView(S).map((x) => `<button class="choice ${x.ok ? '' : 'off'}" data-a="choose" data-v="${x.i}" ${x.ok ? '' : 'disabled'}><span>${fr(x.t)}</span>${x.h ? `<small>${esc(x.h)}</small>` : ''}</button>`).join('')}</div></div>`;
    return `<div class="modal glass" role="dialog" aria-live="polite">${SIGNALER}${c.major ? `<span class="ev-tag" style="margin-right:10px">${esc(c.cat)}</span>` : ''}${tag}<p class="ev-txt">${fr(c.txt)}</p>
      <div class="choices">${choicesView(S).map((x) => `<button class="choice ${x.ok ? '' : 'off'}" data-a="choose" data-v="${x.i}" ${x.ok ? '' : 'disabled'}><span>${fr(x.t)}</span>${x.h ? `<small>${esc(x.h)}</small>` : ''}</button>`).join('')}</div></div>`;
  }
  if (S.result) return `<div class="modal glass">${SIGNALER}<span class="ev-tag"><span class="dot"></span>${esc(S.result.cat)}</span><p class="result">${fr(S.result.txt)}</p><button class="btn primary" style="width:100%" data-a="cont">Continuer</button></div>`;
  return '';
}

// Ce que les statistiques anonymes ne peuvent pas calculer seules (version, appareil, patrimoine, enfants)
const infosStats = () => ({ version: VERSION, mobile: /Mobi/.test(navigator.userAgent) || !!matchMedia?.('(pointer: coarse)').matches, argent: S.money + patrimoine(S), enfants: childrenOf(S).length });
function deathHTML() {
  const kids = childrenOf(S);
  return finHTML(S, { kids: { total: kids.length, vivants: kids.filter((c) => c.vivant) }, bilan: `<div class="fin-bilan"><dl>${bilanHTML(S)}</dl></div>`, patrimoine: S.money + patrimoine(S), metier: jobTitle(S) });
}

// ---------- Onglets ----------
const TIPS = {
  vie: 'Ta fiche : santé, addictions, justice et journal. Surveille les symptômes : un médecin peut te sauver.',
  act: 'Chaque activité coûte 1 énergie (plus tu grandis, plus tu en as) et fait avancer le temps. Sans sport, ta santé baisse chaque année.',
  pro: 'Postule, étudie ou lance-toi (sport, musique, politique). Ta performance fait monter ta carrière.',
  crime: 'Tout l’illégal se gère ici. Ça rapporte gros, mais chaque coup fait monter ton niveau de recherche.',
  rel: 'Affection et confiance comptent. Tes amis d’enfance deviendront des contacts utiles.',
  biens: 'Achète, investis, ouvre des business, blanchis ton argent sale. Les impôts tombent chaque année.',
};
function sheetHTML() {
  const head = (t, sub) => `<div class="sheet-h"><div><h2>${t}</h2>${sub ? `<div class="sub">${sub}</div>` : ''}</div><button class="close" data-a="tab" data-v="${tab}" aria-label="Fermer">${icon('x', 18)}</button></div>${TIPS[tab] && !S.tipsOff ? `<div class="tip">${icon('sparkle', 14)}<span>${TIPS[tab]}</span><button data-a="tipsoff" aria-label="Masquer les astuces">${icon('x', 12)}</button></div>` : ''}`;
  const st = S.stats;
  if (tab === 'vie') {
    const o = ORIGINES[S.id.origine];
    return head(`${esc(S.id.prenom)} ${esc(S.id.nom)}`, `${ans(S.age)} · Génération ${S.gen}`) + `<div class="sheet-b">
      ${defiSecHTML(S)}
      <button class="bug-row" data-a="bug">${icon('alert', 15)}<span><b>Un bug, un truc bizarre ?</b><small>Signale-le en 1 clic, sans compte : les infos de ta partie sont jointes automatiquement.</small></span>${icon('chevron', 14)}</button>
      <button class="bug-row" data-a="cine-bascule">${icon('play', 15)}<span><b>Cinématiques des grandes scènes : ${cineActive() ? 'activées' : 'coupées'}</b><small>${cineActive() ? 'Un court temps d’arrêt avant une descente de police, un verdict, une élection…' : 'Touche pour les remettre.'}</small></span>${icon('chevron', 14)}</button>
      <button class="bug-row" data-a="stats-bascule">${icon('sparkle', 15)}<span><b>Statistiques anonymes : ${statsActives() ? 'activées' : 'coupées'}</b><small>${statsActives() ? 'Un résumé de ta partie (âge, métier, fin…) nous aide à améliorer le jeu. Rien qui t’identifie. Touche pour couper.' : 'Aucun résumé de partie n’est envoyé. Touche pour les réactiver.'}</small></span>${icon('chevron', 14)}</button>
      <div class="sec"><h3>État</h3><div class="bars">${bar('Bonheur', st.bonheur, '#f0b649')}${bar('Santé', st.sante, '#6fbf8a')}${bar('Intelligence', st.intel, '#7fb8c4')}${bar('Apparence', st.apparence, '#7fb8c4')}</div></div>
      <div class="sec"><h3>Compétences</h3><div class="bars">${bar('Forme physique', st.forme, '#7cc7b4')}${bar('Talent artistique', st.art, '#e58f4a')}${bar('Charisme', st.charisme, '#e58f6f')}${bar('Savoir-faire criminel', st.crime, '#f2604f')}</div></div>
      <div class="sec"><h3>Réputation</h3>${S.rep?.profil && PROFILS[S.rep.profil] ? `<p class="profil-image"><b>${tpl(PROFILS[S.rep.profil][0], S)}</b> · ${PROFILS[S.rep.profil][1]}</p>` : ''}<div class="bars">${bar('Image publique', S.rep?.public ?? 50, '#7fb8c4')}${S.carriere ? bar(`Réputation · ${CAREERS[S.carriere.id].nom}`, repMilieu(S), '#6fbf8a') : ''}${bar('Réputation de rue', st.reputation, '#e58f6f')}${bar('Karma', st.karma, '#5fa39b')}${bar('Notoriété', st.notoriete, '#f0b649')}</div></div>
      ${ambitionsHTML(S)}${pistesHTML(S)}
      ${healthHTML(S)}
      <div class="sec"><h3>Justice</h3><dl class="kv"><dt>Niveau de recherche</dt><dd>${S.justice.recherche}/5${S.justice.motif && S.justice.recherche ? ` · ${esc(S.justice.motif)}` : ''}</dd>${(S.justice.dossiers || []).length ? `<dt>Enquêtes en cours</dt><dd>${S.justice.dossiers.map((d) => `${esc(d.m)} (${d.pr >= 60 ? 'dossier lourd' : d.pr >= 30 ? 'des indices' : 'soupçons'})`).join(', ')}</dd>` : ''}${(S.justice.mineur || []).length ? `<dt>Juge des enfants</dt><dd>${S.justice.mineur.slice(-3).map((m) => `${esc(m.mesure)} à ${m.age} ans`).join(', ')}</dd>` : ''}<dt>Casier judiciaire</dt><dd>${S.justice.casier.length ? '' : 'Vierge'}</dd></dl>
        ${S.justice.casier.length ? `<div class="list" style="margin-top:8px">${S.justice.casier.slice(-6).reverse().map((c) => `<div class="li"><div class="grow"><b>${esc(c.motif)}</b><small>${ans(c.age)} · ${esc(c.peine)}</small></div></div>`).join('')}</div>` : ''}</div>
      <div class="sec"><h3>Identité</h3><dl class="kv"><dt>Origine</dt><dd>${o.nom}${S.id.origine !== 'france' ? ` (${esc(S.id.pays)})` : ''}</dd><dt>Statut</dt><dd>${STATUTS[S.id.statut][S.id.genre === 'f' ? 1 : 0]}</dd><dt>Milieu d’origine</dt><dd>${MILIEUX[S.milieu].nom}</dd><dt>Diplôme</dt><dd>${DIPLOME_NOM[S.etudes.niveau]}</dd><dt>Logement</dt><dd>${S.chezParents ? 'Chez tes parents' : HOUSING[S.logement]?.nom || '—'}</dd><dt>Traits</dt><dd>${S.traits.map((t) => (S.id.genre === 'f' ? TRAITS[t].f : TRAITS[t].nom)).join(', ')}</dd><dt>Talent</dt><dd>${TALENTS[S.talent]}</dd></dl></div>
      <div class="sec"><h3>Journal</h3><div class="journal">${S.log.slice(-60).reverse().map((l) => `<div><b>${ans(l.age)}</b><span>${esc(l.txt)}</span></div>`).join('')}</div></div>
      <div class="vie-foot"><button class="btn sm" data-a="ach">${icon('trophy', 16)} Succès (${achievementsSummary().count}/${achievementsSummary().total})</button><button class="btn sm" data-a="guideopen">${icon('sparkle', 16)} Revoir le guide</button><button class="btn sm" data-a="export">${icon('file', 16)} Exporter ma sauvegarde</button><button class="btn sm" data-a="quit">${icon('save', 16)} Sauvegarder et quitter</button></div></div>`;
  }
  if (tab === 'act' || tab === 'crime') {
    const list = ACTIVITIES.filter((a) => (inPrison(S) ? a.tab === 'prison' : a.tab === tab));
    const warn = tab === 'crime' && !inPrison(S) ? `<div class="note warn">Chaque délit peut augmenter ton niveau de recherche. Plus il est haut, plus la police risque de frapper à ta porte.</div>` : '';
    return head(inPrison(S) ? 'Vie en détention' : tab === 'act' ? 'Activités' : 'Crime', `Énergie : ${S.energie}/${energieMax(S.age)} · chaque action fait avancer le temps`) + `<div class="sheet-b">${tab === 'crime' && !inPrison(S) ? crimeHubHTML(S) : ''}${warn}${tab === 'crime' && !inPrison(S) && S.justice.recherche ? `<div class="note warn">Recherché${S.id.genre === 'f' ? 'e' : ''} : ${S.justice.recherche}/5 · ${esc(S.justice.motif || '')}</div>` : ''}${actsBlock(list)}${tab === 'act' && !inPrison(S) ? loisirsHTML(S) + apparenceHTML(S) : ''}</div>`;
  }
  if (tab === 'pro') return head('Carrière et études', DIPLOME_NOM[S.etudes.niveau]) + `<div class="sheet-b">${footHTML(S)}${proHTML()}</div>`;
  if (tab === 'rel') return head('Relations', partnerOf(S) ? `En couple avec ${esc(partnerOf(S).prenom)}` : 'Célibataire') + `<div class="sheet-b">${relHTML()}</div>`;
  if (tab === 'biens') {
    const inc = yearlyIncome(S), dep = yearlyCosts(S);
    const creditOk = new Set(housingOptions(S, true).filter((h) => h.ok && h.achat).map((h) => h.id));
    const fz = fiscalite(S);
    const train = S.age >= 18 && !inPrison(S) ? trainDeVie(S, inc - dep - fz.total) : 0;
    const taux = inc + fz.fortuneNette > 0 && fz.total ? Math.round((fz.total / Math.max(1, legalIncome(S))) * 100) : 0;
    const REG = { normal: '', optimise: 'Optimisation fiscale légale : −20 % environ', offshore: 'Montage offshore : tu paies peu… tant que le fisc ne regarde pas', exil: 'Exil fiscal : presque plus d’impôts en France' };
    const housing = `<div class="sec"><h3>Budget annuel estimé</h3><dl class="kv"><dt>Revenus</dt><dd style="color:var(--good)">${euros(inc)}</dd><dt>Dépenses (logement, vie, enfants)</dt><dd style="color:var(--bad)">${euros(dep)}</dd><dt>Impôts et cotisations</dt><dd style="color:var(--bad)">${euros(fz.total)}</dd><dt>Train de vie (${TRAIN[S.trainDeVie || 'normal'].nom.toLowerCase()})</dt><dd style="color:var(--bad)">${euros(train)}</dd><dt>Bilan</dt><dd>${euros(inc - dep - fz.total - train)}</dd></dl>${S.age >= 18 ? `<div class="chips">${Object.entries(TRAIN).map(([k, t]) => `<button class="chip ${(S.trainDeVie || 'normal') === k ? 'on' : ''}" data-a="train" data-v="${k}" title="${esc(t.desc)}">${t.nom}</button>`).join('')}</div><p class="hint">Une partie de ce qu’il te reste file en sorties, cadeaux et imprévus, et un gros compte coûte cher à entretenir. ${esc(TRAIN[S.trainDeVie || 'normal'].desc)}</p>` : ''}</div>
      <div class="sec"><h3>Tes impôts</h3>${S.age < 18 ? '<div class="note">Pas d’impôts avant 18 ans.</div>' : `<dl class="kv"><dt>Impôt sur le revenu · ${String(fz.parts).replace('.', ',')} part${fz.parts > 1 ? 's' : ''}</dt><dd>${euros(fz.revenu)}</dd>${fz.societes ? `<dt>Impôt sur les sociétés</dt><dd>${euros(fz.societes)}</dd>` : ''}${fz.social ? `<dt>Cotisations sociales (indépendant)</dt><dd>${euros(fz.social)}</dd>` : ''}${fz.fonciere ? `<dt>Taxe foncière</dt><dd>${euros(fz.fonciere)}</dd>` : ''}${fz.fortune ? `<dt>Impôt sur la fortune · ${euros(fz.fortuneNette)} de patrimoine</dt><dd>${euros(fz.fortune)}</dd>` : ''}<dt><b>Total</b>${taux ? ` · ${taux} % de tes revenus légaux` : ''}</dt><dd><b>${euros(fz.total)}</b></dd></dl>${REG[fz.regime] ? `<div class="note warn">${REG[fz.regime]}</div>` : ''}<p class="hint">Se marier et avoir des enfants donne des parts en plus. Au-delà de 1,3 M€ de patrimoine, l’impôt sur la fortune s’applique. L’argent sale n’est pas déclaré… mais un train de vie trop élevé attire le fisc.</p>`}</div>
      <div class="sec"><h3>Logement actuel</h3><div class="note">${S.chezParents ? 'Tu vis chez tes parents (gratuit).' : `${HOUSING[S.logement]?.nom}${S.proprio ? ' · propriétaire' : ''}`}</div>${confortHTML(S)}</div>${vehiculesHTML(S)}
      <div class="sec" id="sec-demenager"><h3>Déménager</h3><div class="list">${housingOptions(S).map((h) => `<div class="li ${h.ok ? '' : 'off'}"><div class="grow"><b>${h.nom}</b><small>${h.ok ? [h.loyer ? `Loyer ${euros(h.loyer)}/an` : h.achat ? '' : 'Gratuit', h.achat ? `Achat ${euros(h.achat)}` : ''].filter(Boolean).join(' · ') : esc(h.why)}</small></div>
        ${h.ok && (h.loyer || !h.achat) ? `<button class="btn sm" data-a="move" data-v="${h.id}">${h.loyer ? 'Louer' : 'Y aller'}</button>` : ''}${h.ok && h.achat ? `<button class="btn sm ${S.money >= h.achat ? '' : 'off'}" data-a="buy" data-v="${h.id}">Acheter</button>` : ''}${h.achat && creditOk.has(h.id) ? `<button class="btn sm" data-a="credit" data-v="logement:${h.id}">À crédit</button>` : ''}</div>`).join('')}</div></div>`;
    return head('Biens et argent', `${S.age < 18 ? 'Argent de poche' : 'Compte'} : ${euros(S.money)}`) + `<div class="sheet-b">${banqueHTML(S)}${biensHTML(S, housing)}${journalHTML()}${expatHTML(S)}</div>`;
  }
  return '';
}

// Actions qui viennent de se débloquer (ex. « Tourner un clip » en devenant rappeur) : en haut, jusqu'au premier essai
function actsBlock(list) {
  // Ce qui n'est pas de ton âge n'apparaît pas : un enfant ne voit pas le réseau du quartier, un adulte ne voit plus « Jouer dehors »
  list = list.filter((a) => !a.age || (S.age >= a.age[0] - 1 && S.age <= a.age[1]));
  // Enfant ou ado : les activités propres à son âge passent en premier
  if (S.age < 18) list = [...list].sort((a, b) => (b.age?.[1] <= 17) - (a.age?.[1] <= 17));
  const dispo = list.filter((a) => canDo(S, a) === true);
  S.knownActs ||= {};
  S.wasLocked ||= {};
  // « Nouveau » seulement si on l'a déjà vue verrouillée avant (ex. le clip avant d'être rappeur)
  const nouv = dispo.filter((a) => S.wasLocked[a.id] && !S.knownActs[a.id] && !['demission', 'bosser'].includes(a.id));
  list.forEach((a) => { if (canDo(S, a) !== true) S.wasLocked[a.id] = 1; });
  const reste = list.filter((a) => !nouv.includes(a));
  return (nouv.length ? `<div class="debloque"><div class="lbl">${icon('sparkle', 13)} Débloqué</div><div class="acts">${nouv.map((a) => actCard(a, true)).join('')}</div></div>` : '') + `<div class="acts">${reste.map((a) => actCard(a)).join('')}</div>`;
}
function actCard(a, neuf) {
  const ok = canDo(S, a);
  const cost = typeof a.cost === 'function' ? a.cost(S) : a.cost || 0;
  const risk = a.risk ? Math.round(Math.min(0.95, a.risk(S)) * 100) : null;
  const meta = [cost ? euros(cost) : 'Gratuit', a.days && a.days[1] > 0 ? `${a.days[0]}–${a.days[1]} j` : 'Immédiat', a.free ? 'sans énergie' : ''].filter(Boolean).join(' · ');
  return `<button class="act ${a.tab === 'crime' ? 'crime' : ''} ${ok === true ? '' : 'off'} ${neuf ? 'neuf' : ''}" data-a="act" data-v="${a.id}" title="${ok === true ? '' : esc(ok)}">
    <span class="n">${icon(a.icon, 17)}${esc(a.nom)}${neuf ? '<em class="new-tag">Nouveau</em>' : ''}</span><span class="d">${ok === true ? esc(a.desc) : esc(ok)}</span>
    <span class="m">${meta}${risk != null && ok === true ? ` · <span class="risk" style="color:${risk > 65 ? 'var(--good)' : risk > 45 ? 'var(--warn)' : 'var(--bad)'}">${risk}% de réussite</span>` : ''}</span></button>`;
}

function proHTML() {
  let h = '';
  const c = career(S);
  if (S.carriere) {
    const k = S.carriere;
    h += `<div class="job-card"><span class="lbl" style="margin:0">${esc(c.nom)}</span><b>${esc(jobTitle(S))}</b><dl class="kv">${c.cat === 'crime' ? `<dt>Gains</dt><dd>Variables · argent sale</dd>` : `<dt>Salaire</dt><dd>${euros(salary(S))} / mois</dd>`}<dt>Ancienneté</dt><dd>${k.annees} an${k.annees > 1 ? 's' : ''}</dd><dt>Échelon</dt><dd>${k.niveau + 1} / ${c.niveaux.length}</dd></dl>${emploiHTML(S)}${c.fame ? bar('Notoriété', S.stats.notoriete, '#f0b649') : bar('Performance', k.perf, '#7fb8c4')}</div>`;
    h += carteGouverner(S);
    h += metierHTML(S, actCard);
    h += entHTML(S);
  } else h += `<div class="note">${inPrison(S) ? 'Tu es en prison.' : S.age < 16 ? 'Trop jeune pour travailler. Concentre-toi sur l’école.' : 'Tu n’as pas de travail pour le moment.'}</div>`;
  const pro = ACTIVITIES.filter((a) => a.tab === 'pro');
  h += `<div class="sec"><h3>Actions</h3>${actsBlock(pro)}</div>`;
  const e = S.etudes;
  const NOMS = { ecole: 'École obligatoire', lycee: 'Lycée général', cap: 'CAP', fac: 'Licence', bts: 'BTS', master: 'Master', medecine: 'Médecine', droit: 'Droit', daeu: 'DAEU' };
  h += competencesHTML(S);
  h += `<div class="sec"><h3>Études</h3>${e.cursus ? `<div class="note">En cours : ${NOMS[e.cursus]}${['fac', 'bts', 'master'].includes(e.cursus) && FILIERES[e.filiere] ? ` en ${FILIERES[e.filiere].nom.toLowerCase()}` : ''}${e.reste ? ` · encore ${e.reste} an${e.reste > 1 ? 's' : ''}` : ''}${e.stage ? ` · stage fait chez ${esc(e.stage.nom)}` : ''}</div>` : ''}${diplomesHTML(S)}`;
  if (!e.cursus && S.age >= 16 && !inPrison(S)) {
    const opts = [['fac', 'Licence (3 ans)', 'bac'], ['bts', 'BTS (2 ans)', 'bac'], ['droit', 'Droit (5 ans)', 'bac'], ['medecine', 'Médecine (9 ans)', 'bac'], ['master', 'Master (2 ans)', 'licence'], ['cap', 'CAP (2 ans)', 'aucun'], ['daeu', 'DAEU, équivalent bac (1 an)', 'aucun']];
    const rank = ['aucun', 'brevet', 'cap', 'bac', 'bts', 'licence', 'master', 'doctorat'];
    const dispo = opts.filter(([k, , need]) => rank.indexOf(S.etudes.niveau) >= rank.indexOf(need) && !(k === 'daeu' && rank.indexOf(S.etudes.niveau) >= 3));
    if (dispo.some(([k]) => ['fac', 'bts', 'master'].includes(k))) h += filieresHTML(filiereChoix);
    h += `<div class="sub-h">S’inscrire</div><div class="chips">${dispo.map(([k, t]) => `<button class="chip" data-a="enroll" data-v="${k}">${t}</button>`).join('')}</div>`;
  }
  h += `</div>`;
  if (S.age >= 16 && !inPrison(S)) {
    const jobs = Object.entries(CAREERS).filter(([, x]) => x.apply !== false);
    h += `<div class="sec"><h3>Offres d’emploi</h3><div class="list">${jobs.map(([id, x]) => {
      const ok = canApply(S, id);
      return `<div class="li ${ok === true ? '' : 'off'}"><div class="grow"><b>${titreMetier(id, 0, S.id.genre)}</b><small>${ok === true ? `${euros(x.niveaux[0][1])} / mois · ${x.nom}` : esc(ok)}</small></div>${ok === true ? `<button class="btn sm" data-a="apply" data-v="${id}">Postuler</button>` : ''}</div>`;
    }).join('')}</div></div>`;
  }
  return h;
}

function relHTML() {
  const order = ['conjoint', 'partenaire', 'enfant', 'petitenfant', 'mere', 'pere', 'fratrie', 'ami', 'ex', 'collegue', 'excollegue'];
  const ELARGIE = ['grandparent', 'oncle', 'cousin', 'neveu'];
  const rels = [...S.relations].filter((r) => r.lien !== 'candidat' && r.lien !== 'contact' && !ELARGIE.includes(r.lien)).sort((a, b) => order.indexOf(a.lien) - order.indexOf(b.lien) || b.vivant - a.vivant);
  const dating = ACTIVITIES.find((a) => a.id === 'dating');
  let h = `<div class="rel-top">${canDo(S, dating) === true ? `<button class="btn sm" data-a="act" data-v="dating">${icon('heart', 16)} Faire des rencontres</button>` : ''}<button class="btn sm" data-a="arbre">${icon('users', 16)} Arbre familial</button></div>`;
  const carte = (r) => {
    const open = openRel === r.id;
    const acts = open ? relActions(S, r) : [];
    return `<div><div class="li ${r.vivant ? '' : 'dead'}" data-a="openrel" data-v="${r.id}" style="cursor:pointer"><div class="av">${miniAv(r.look, r.genre, r.id, r.age)}</div><div class="grow"><b>${esc(r.prenom)} ${esc(r.nom)}</b><small>${lienNom(r)} · ${r.vivant ? `${ans(r.age)}` : 'Décédé' + (r.genre === 'f' ? 'e' : '')}${r.destin ? ` · ${esc(destinLabel(r))}` : ''}${ligneProche(r)}</small>${r.vivant ? `<div class="duo"><span>Affection</span><div class="mini-bar"><i style="width:${r.rel}%;background:${r.rel > 60 ? 'var(--good)' : r.rel > 30 ? 'var(--warn)' : 'var(--bad)'}"></i></div><span>Confiance</span><div class="mini-bar"><i style="width:${r.conf ?? 50}%;background:#7fb8c4"></i></div></div>` : ''}</div>${icon('chevron', 16)}</div>
      ${open ? pnjDetailHTML(S, r) : ''}${open && acts.length ? `<div class="rel-acts">${acts.map((a) => `<button class="btn sm ${a.ok ? '' : 'off'}" data-a="relact" data-v="${r.id}" data-x="${a.a}" ${a.ok ? '' : 'disabled'}>${a.t}</button>`).join('')}</div>` : ''}</div>`;
  };
  h += `<div class="list">${rels.map(carte).join('') || '<div class="note">Personne pour l’instant.</div>'}</div>`;
  const elargie = S.relations.filter((r) => ELARGIE.includes(r.lien) && r.vivant).sort((a, b) => ELARGIE.indexOf(a.lien) - ELARGIE.indexOf(b.lien) || b.age - a.age);
  if (elargie.length) h += `<div class="sec"><h3>Famille élargie (${elargie.length})</h3><div class="list">${elargie.map(carte).join('')}</div></div>`;
  const pros = S.relations.filter((r) => r.lien === 'contact' && r.vivant);
  h += `<div class="sec"><h3>Contacts pro (${pros.length})</h3><div class="list">${pros.map((r) => `<div><div class="li" data-a="openrel" data-v="${r.id}" style="cursor:pointer"><div class="av">${miniAv(r.look, r.genre, r.id, r.age)}</div><div class="grow"><b>${esc(r.prenom)} ${esc(r.nom)}</b><small>${ROLES[r.role].nom} · tarif ×${r.tarif} · ${ROLES[r.role].desc}</small></div>${icon('chevron', 16)}</div>${openRel === r.id ? `<div class="rel-acts">${relActions(S, r).map((a) => `<button class="btn sm ${a.ok ? '' : 'off'}" data-a="relact" data-v="${r.id}" data-x="${a.a}" ${a.ok ? '' : 'disabled'}>${a.t}</button>`).join('')}</div>` : ''}</div>`).join('') || '<div class="note">Aucun contact pro. Onglet Crime : « Chercher un contact ».</div>'}</div></div>`;
  return h;
}

// ---------- Actions ----------
function startLife(cfg) {
  fermerApercu();
  const s = migrate3(migrate(createLife(cfg)));
  giveParentJobs(s);
  S = protect(s);
  OV = { t: 'intro' };
  tab = null;
  screen = 'game';
  renderGameShell();
  toast(`Bienvenue au monde, ${cfg.prenom}.`, 'good');
}

// ---------- Hitman ----------
function hitman(raison) {
  restore(); // retour au dernier état valide : la triche est annulée
  takeViolation();
  begin('hitman');
  try {
    hitmanSanction(S, raison);
  } finally {
    end();
    takeViolation();
  }
  OV = { t: 'hitman', raison };
  tab = null;
  screen = 'game';
  renderGameShell();
}
function hitmanGuard(pre) {
  if (screen !== 'game' || !S) return false;
  const r = pre || takeViolation() || verifier(S);
  if (!r) return false;
  hitman(r);
  return true;
}
setInterval(() => !document.hidden && hitmanGuard(), 1500);
setViolationHandler(() => hitmanGuard());
setCommitHandler((s, json) => save(s, json)); // sauvegarde uniquement après validation par Hitman

// Une seule partie ouverte à la fois : l'onglet le plus ancien rend la main (sinon l'un écrase l'autre)
const TAB_ID = rand().toString(36).slice(2);
const chan = typeof BroadcastChannel === 'function' ? new BroadcastChannel('destino') : null;
const claimTab = () => chan?.postMessage({ t: 'play', id: TAB_ID });
chan?.addEventListener('message', (e) => {
  if (e.data?.t !== 'play' || e.data.id === TAB_ID || screen !== 'game') return;
  S = null;
  OV = null;
  unprotect();
  screen = 'title';
  renderTitle();
  document.querySelector('.tagline')?.insertAdjacentHTML('afterend', '<p class="hint tab-lost">Ta partie a été reprise dans un autre onglet.</p>');
});

// Quartier 3D : chargé à la demande (Babylon.js n'alourdit pas le jeu 2D). La 3D lit l'état et agit
// uniquement par handle(), donc sous le contrôle du coffre comme un clic.
let q3d = null;
async function ouvrir3D() {
  if (q3d) return;
  q3d = { chargement: true };
  document.body.classList.add('q3d-ouvert');
  try {
    const m = await import('./3d/index.js');
    q3d = await m.ouvrirQuartier({
      etat: () => (S && screen === 'game' && S.vivant ? S : null),
      actionsRel: (rid) => {
        const r = S?.relations.find((x) => x.id === rid);
        return r && screen === 'game' && !busy(S) ? relActions(S, r) : [];
      },
      agir: (a, v, x) => handle(a, String(v), { dataset: { x } }),
      occupe: () => !!(S && screen === 'game' && busy(S)),
      // Téléphone de Destino par-dessus le quartier (touche P) : même téléphone, mêmes actions contrôlées
      telDispo: () => !!(S && screen === 'game' && S.vivant && S.age >= TAB_AGE.phone),
      telephone: () => handle('phone', 'home'),
      telOuvert: () => OV?.t === 'phone',
      fermerTelephone: () => { if (OV?.t === 'phone') { OV = null; updateGame(); } },
      fermer: () => {
        q3d = null;
        document.body.classList.remove('q3d-ouvert');
        if (S && screen === 'game') updateGame();
      },
      dev,
    });
  } catch (e) {
    console.error(e);
    q3d = null;
    document.body.classList.remove('q3d-ouvert');
    toast('La 3D n’a pas pu se charger.', 'err');
  }
}

let derniereErreur = '';
window.addEventListener('error', (e) => { derniereErreur = String(e.message || e.error || '').slice(0, 200); });
window.addEventListener('unhandledrejection', (e) => { derniereErreur = String(e.reason?.message || e.reason || '').slice(0, 200); });

const PROTO = new Set(Object.getOwnPropertyNames(Object.prototype));
function handle(a, v, el) {
  if ([a, v, el?.dataset?.x, el?.dataset?.k].some((x) => typeof x === 'string' && PROTO.has(x))) return;
  if (hitmanGuard()) return;
  const enJeu = !!S && screen === 'game';
  if (enJeu) { begin(a); noteAction(S, a, v); }
  try {
    return handle0(a, v, el);
  } catch (e) {
    // Une erreur imprévue ne doit jamais bloquer la partie : on la signale et on continue
    console.error(e);
    derniereErreur = `${a} : ${e?.message || e}`;
    toast('Un souci est survenu sur cette action. Ta partie continue normalement.', 'err');
    return null;
  } finally {
    // Contrôles après l'action : solde attendu, légitimité, journal financier
    if (enJeu) {
      const r = end();
      if (r) hitmanGuard(r);
    }
  }
}

function handle0(a, v, el) {
  if (S && busy(S) && ['act', 'apply', 'enroll', 'move', 'buy', 'relact', 'rel3d', 'agent', 'agentoff', 'dating', 'loisir', 'permis', 'amenager', 'travel', 'flee', 'buyasset', 'openbiz', 'biz', 'net', 'city', 'cplay', 'look', 'lookpay', 'gv', 'gvtaxe', 'gvbudget', 'gvproj', 'gvdec', 'gvdip', 'gvfront'].includes(a)) return toast('Réponds d’abord à l’événement en cours.', 'err');
  switch (a) {
    case 'new':
      C = { step: 'genre' };
      cTab = 'identite';
      screen = 'creator';
      return renderCreator();
    case 'cgenre':
      C = baseConfig(v);
      ed = { rub: 'silhouette', fam: null, piece: 'style', age: 24 };
      cTab = 'identite';
      screen = 'creator';
      return renderCreator();
    case 'destin': {
      // V1.5 : « Vivre ce destin » ouvre la création réglée pour ce rêve (tout reste modifiable)
      const d = DESTINS[v];
      if (!d?.cfg) return;
      // Un destin sans talent particulier (médecin, police, président…) part avec « Aucun » : pas de talent à choisir pour commencer
      C = { ...baseConfig(el.dataset.g === 'f' ? 'f' : 'h'), talent: 'aucun', ...d.cfg, reve: v };
      ed = { rub: 'silhouette', fam: null, piece: 'style', age: 24 };
      cTab = 'identite';
      screen = 'creator';
      renderCreator();
      return toast(`${d.reve.replace('…', '')} : tes réglages de départ vont dans ce sens, tout reste modifiable.`);
    }
    case 'random':
      return startLife(randomConfig());
    case 'defi': {
      const t = Date.now(), d = defiDeLaSemaine(t);
      startLife(configDefi(d, semaine(t)));
      return toast(`Défi : ${d.txt}`, 'good');
    }
    case 'continue': {
      const ls = load();
      if (!ls) return renderTitle();
      S = protect(migrate3(migrate(ls)));
      screen = 'game';
      tab = null;
      const inval = validerEtat(S);
      const fraude = saveIssue() || verifier(S) || (inval && `Sauvegarde invalide (${inval})`);
      if (fraude) return hitman(fraude);
      return renderGameShell();
    }
    case 'back':
      fermerApercu();
      screen = 'title';
      return renderTitle();
    case 'ctab':
      cTab = v;
      return renderCreator();
    case 'cset':
      return creatorSet(el.dataset.k, v);
    case 'reroll':
      C = randomConfig();
      renderCreator();
      return apercuMaj();
    case 'lk':
      // Choix affiché aussitôt (les cases à cocher multiples attendent le rafraîchissement)
      if (!['acc', 'details', 'tatouages', 'preset'].includes(el.dataset.k)) el.parentNode.querySelectorAll('.on').forEach((b) => b.classList.remove('on'));
      if (el.dataset.k !== 'preset') el.classList.toggle('on', !['acc', 'details', 'tatouages'].includes(el.dataset.k) || !el.classList.contains('on'));
      return reglerApparence(el.dataset.k, v);
    case 'lksub':
    case 'lkfam':
    case 'lkpiece': {
      const e = screen === 'creator' ? ed : OV;
      if (!e) return;
      e[{ lksub: 'rub', lkfam: 'fam', lkpiece: 'piece' }[a]] = v;
      if (a === 'lksub') { e.fam = null; e.piece = 'style'; }
      if (screen === 'creator') refreshCreator();
      else majSalon();
      const f = document.querySelector('.creator .form, #salon-form');
      if (a === 'lksub' && f) f.scrollTop = 0;
      // On centre l'onglet choisi dans sa barre, sans faire défiler le reste de la page
      f?.querySelectorAll('.segs .on').forEach((b) => (b.parentNode.scrollLeft += b.getBoundingClientRect().left - b.parentNode.getBoundingClientRect().left - (b.parentNode.clientWidth - b.offsetWidth) / 2));
      return;
    }
    case 'edage':
      ed.age = AGES_APERCU.includes(+v) ? +v : 24;
      return refreshCreator();
    case 'bd':
      return basculerBD();
    case 'look': {
      const ok = accesLieu(S, v);
      if (ok !== true) return toast(ok, 'err');
      OV = { t: 'look', lieu: v, look: JSON.parse(JSON.stringify(lookComplet(rawOf(S).look, S.id.genre))), rub: null, fam: null, piece: 'style' };
      return updateGame();
    }
    case 'lkreset':
      if (OV?.t !== 'look') return;
      OV.look = JSON.parse(JSON.stringify(lookComplet(rawOf(S).look, S.id.genre)));
      return majSalon();
    case 'lookpay': {
      if (OV?.t !== 'look') return;
      const r = changerLook(S, OV.lieu, OV.look);
      toast(r.r, r.err ? 'err' : 'good');
      if (!r.err) OV = null;
      return updateGame();
    }
    case 'lookrand':
      C.look = randomLook(C.genre, C.origine);
      return refreshCreator();
    case 'ap3d':
      return basculerApercu();
    case 'ap3dcadre':
      ap3d?.cadrer(v);
      ap3dEl?.querySelectorAll('[data-a="ap3dcadre"]').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
      return;
    case 'start':
      if (!C.prenom.trim() || !C.nom.trim()) {
        cTab = 'identite';
        renderCreator();
        return toast('Donne un prénom et un nom à ton personnage.', 'err');
      }
      if (!C.talent) {
        cTab = 'perso';
        renderCreator();
        return toast('Choisis ton talent caché.', 'err');
      }
      return startLife({ ...C, prenom: C.prenom.trim().slice(0, 20), nom: C.nom.trim().slice(0, 24) });
    case 'closeall':
      if (OV?.t === 'intro' || OV?.t === 'tips' || OV?.t === 'guide' || OV?.t === 'hitman') return;
      if (!tab && !OV) return;
      tab = null;
      OV = null;
      return updateGame();
    case 'hitmanok':
      OV = null;
      return updateGame();
    case 'tipsoff':
      S.tipsOff = true;
      return updateGame();
    case 'train':
      if (!Object.hasOwn(TRAIN, v)) return;
      S.trainDeVie = v;
      toast(`Train de vie : ${TRAIN[v].nom}. ${TRAIN[v].desc}`, 'good');
      return updateGame();
    case 'bourse': {
      const r = bourseAction(S, v, el.dataset.x);
      toast(r.r, r.err ? 'err' : 'good');
      return updateGame();
    }
    case 'closeov':
      OV = null;
      return updateGame();
    case 'gv':
      if (!S.pouvoir) return;
      OV = { t: 'gv', v };
      return updateGame();
    case 'gvtaxe':
    case 'gvbudget':
      (a === 'gvtaxe' ? reglerTaxe : reglerBudget)(S, v, Number(el.value));
      return updateGame();
    case 'gvproj':
    case 'gvdec':
    case 'gvdip':
    case 'gvfront': {
      if (!S.pouvoir) return;
      const r = a === 'gvproj' ? lancerProjet(S, v) : a === 'gvdec' ? decider(S, v) : a === 'gvdip' ? diplomatie(S, el.dataset.x, v) : combattre(S, v);
      if (r.r) toast(tpl(r.r, S), r.err ? 'err' : r.good ? 'good' : '');
      if (a === 'gvdip' && S.pouvoir.guerre) OV = { t: 'gv', v: 'monde' };
      if (S.queue.length) OV = null; // un événement majeur prend toute la place
      presentNext(S);
      return updateGame();
    }
    case 'son': {
      const on = basculerSon();
      if (on) jouer('bien');
      if (screen !== 'title') return updateGame();
      el.innerHTML = `${icon(on ? 'son' : 'muet', 18)}<span>${on ? 'Son activé' : 'Son coupé'}</span>`;
      return;
    }
    case 'souvenir':
      el.disabled = true;
      return void imageSouvenir(S, { metier: jobTitle(S) }).then((r) => r === 'copie' ? toast('Image enregistrée, et le texte à partager est copié.', 'good') : r === 'image' && toast('Image enregistrée.', 'good')).catch(() => toast('Impossible de créer l’image sur cet appareil.', 'err')).finally(() => { el.disabled = false; });
    case 'changelog':
      return showChangelog();
    case 'bug':
      return ouvrirSignalement(v === 'scene');
    case 'stats-bascule':
      toast(basculerStats() ? 'Statistiques anonymes activées. Merci !' : 'Statistiques anonymes coupées.');
      return updateGame();
    case 'cine-bascule':
      toast(basculerCine() ? 'Cinématiques activées.' : 'Cinématiques coupées.');
      return updateGame();
    case 'answer': {
      const r = answer(S, Number(v), Number(el.dataset.x));
      if (r?.plan) toast(r.r, 'good');
      return updateGame();
    }
    case 'write': {
      const rel = S.relations.find((x) => x.vivant && x.prenom === OV.conv);
      if (!rel) return;
      const r = writeTo(S, rel, v);
      if (r.err) toast(r.r, 'err');
      if (r.plan) toast(`Prévu avec ${rel.prenom}. Appuie sur « Avancer » pour y aller.`, 'good');
      return updateGame();
    }
    case 'comment': {
      const r = instaComment(S, v, el.dataset.x);
      if (r.r) toast(r.r, r.err ? 'err' : 'good');
      return updateGame();
    }
    case 'tipsgo':
      OV = null;
      return updateGame();
    case 'une':
      return cacherUne();
    case 'carte': {
      // Choix d'un lieu sur une carte : état d'interface seulement
      const [c, id] = String(v).split(':');
      SEL[c] = id;
      return updateGame();
    }
    case 'tab':
      if (S.newTabs) delete S.newTabs[v];
      if (OV && OV.t !== 'intro') OV = null;
      tab = tab === v ? null : v;
      openRel = null;
      updateGame();
      // Un raccourci (conseil du moment) peut viser une section précise de l'onglet
      if (tab && el.dataset.x) requestAnimationFrame(() => document.getElementById(`sec-${el.dataset.x}`)?.scrollIntoView({ block: 'start' }));
      return;
    case 'age': {
      if (busy(S) || !S.vivant) return;
      const rep = ageUp(S);
      if (rep) UNLOCKS.filter((u) => u.age === S.age).forEach((u) => { if (u.key) (S.newTabs ||= {})[u.key] = 1; toast(`Nouveau · ${u.txt}`, 'good'); });
      if (rep) document.querySelector('.toast.annee')?.remove(); // avancer vite n'empile pas les années
      // La une attend que les scènes de l'année soient réglées (jamais par-dessus une scène)
      if (rep) { cacherUne(); uneEnAttente = S.actu?.une?.age === S.age ? S.actu.une : null; }
      if (rep) toast(`${ans(S.age)}${rep.revenus || rep.depenses ? ` · ${euros(rep.revenus - rep.depenses)} sur l’année` : ''}${rep.impots ? ` · dont ${euros(rep.impots)} d’impôts` : ''}`, rep.revenus - rep.depenses >= 0 ? 'good annee' : 'err annee');
      return updateGame();
    }
    case 'choose':
      choose(S, Number(v));
      return updateGame();
    case 'cont':
      continueResult(S);
      return updateGame();
    case 'act': {
      const A = ACTIVITIES.find((x) => x.id === v);
      (S.knownActs ||= {})[v] = 1;
      if (A?.ui === 'voyage' || A?.ui === 'cavale') {
        const ok = canDo(S, A);
        if (ok !== true) return toast(ok, 'err');
        OV = { t: A.ui };
        tab = null;
        return updateGame();
      }
      const r = doActivity(S, v);
      if (A?.ui === 'casino' && !r.err) {
        OV = { t: 'casino', game: 'roulette', bet: 100, pick: 'rouge' };
        tab = null;
      }
      toast(r.r, r.err ? 'err' : r.good ? 'good' : '');
      return updateGame();
    }
    case 'apply': {
      const r = applyJob(S, v);
      toast(r.r, r.err ? 'err' : 'good');
      return updateGame();
    }
    case 'filiere':
      filiereChoix = filiereChoix === v ? null : v;
      return updateGame();
    case 'former': {
      const r = seFormer(S, v);
      toast(r.r, r.err ? 'err' : 'good');
      return updateGame();
    }
    case 'enroll': {
      const r = enroll(S, v, filiereChoix);
      toast(r.r, r.err ? 'err' : 'good');
      return updateGame();
    }
    case 'move':
    case 'buy': {
      const r = moveTo(S, v, a === 'buy');
      toast(r.r, r.err ? 'err' : 'good');
      return updateGame();
    }
    case 'credit':
      OV = { t: 'credit', cible: v, apport: null, duree: null };
      return updateGame();
    case 'capport':
    case 'cduree':
      if (OV?.t === 'credit') OV[a === 'capport' ? 'apport' : 'duree'] = Number(v);
      return updateGame();
    case 'csigne': {
      if (OV?.t !== 'credit') return;
      const sim = simuler(S, OV.cible, OV.apport, OV.duree);
      const r = sim ? souscrire(S, OV.cible, sim.o.apport, sim.o.duree) : { r: '', err: true };
      if (r.r) toast(tpl(r.r, S), r.err ? 'err' : 'good');
      if (!r.err) OV = null;
      presentNext(S);
      return updateGame();
    }
    case 'livret':
    case 'livretk':
    case 'assur':
    case 'anticipe':
    case 'travaux': {
      let r;
      if (a === 'livret') r = livret(S, v === 'max' ? Math.max(0, S.money) : v === '-max' ? -(S.banque?.epargne || 0) : Number(v));
      if (a === 'livretk') r = livretEnfant(S, Number(v), 500);
      if (a === 'assur') r = basculerAssurance(S, v);
      if (a === 'anticipe') r = rembourserAnticipe(S, Number(v));
      if (a === 'travaux') r = travaux(S, Number(v));
      if (r?.r) toast(r.r, r.err ? 'err' : 'good');
      return updateGame();
    }
    case 'export': {
      const txt = exporterSauvegarde();
      if (!txt) return toast('Aucune sauvegarde à exporter.', 'err');
      const url = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
      const lien = Object.assign(document.createElement('a'), { href: url, download: `destino-${(S?.id.prenom || 'sauvegarde').normalize('NFD').replace(/[^\w-]/g, '')}-${S ? S.age + 'ans' : ''}.json` });
      lien.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      return toast('Sauvegarde exportée : garde ce fichier pour reprendre ta vie sur un autre appareil.', 'good');
    }
    case 'import': {
      if (S && !confirm('Importer une sauvegarde remplacera la partie enregistrée sur cet appareil. Continuer ?')) return;
      const inp = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' });
      inp.onchange = async () => {
        const f = inp.files?.[0];
        if (!f || f.size > 5e6) return toast('Fichier invalide.', 'err');
        const err = importerSauvegarde(await f.text());
        if (err) return toast(`Import refusé : ${err}.`, 'err');
        toast('Sauvegarde importée. Tu peux continuer ta vie.', 'good');
        renderTitle();
      };
      inp.click();
      return;
    }
    case 'arbre':
      tab = null;
      OV = { t: 'arbre' };
      return updateGame();
    case 'ambpick':
    case 'ambdrop': {
      const r = a === 'ambpick' ? adopterAmbition(S, v) : abandonnerAmbition(S, v);
      if (r.r) toast(r.r, r.err ? 'err' : r.good ? 'good' : undefined);
      return updateGame();
    }
    case 'openrel':
      openRel = openRel === Number(v) ? null : Number(v);
      return updateGame();
    case 'loisir':
    case 'permis':
    case 'amenager': {
      const r = a === 'loisir' ? toggleLoisir(S, v) : a === 'permis' ? passerPermis(S) : amenager(S);
      toast(r.r, r.err ? 'err' : r.good ? 'good' : undefined);
      return updateGame();
    }
    case 'dating': {
      const r = datingAction(S, Number(v), el.dataset.x);
      toast(r.r, r.err ? 'err' : r.good ? 'good' : undefined);
      return updateGame();
    }
    case 'agent':
    case 'agentoff': {
      const r = a === 'agent' ? engagerAgent(S, v) : renvoyerAgent(S);
      toast(r.r, r.err ? 'err' : r.good ? 'good' : undefined);
      return updateGame();
    }
    case 'quartier3d':
      ouvrir3D();
      return;
    case 'rel3d':
      // Discussion dans le quartier 3D : même action et mêmes contrôles qu'en 2D, le texte revient à la 3D
      return relAction(S, Number(v), el.dataset.x);
    case 'relact': {
      const r = relAction(S, Number(v), el.dataset.x);
      toast(r.r);
      return updateGame();
    }
    case 'heir': {
      const ns = continueAsChild(S, Number(v));
      if (ns) {
        migrate3(migrate(ns));
        S = protect(ns);
        tab = null;
        renderGameShell();
        toast(`Tu continues avec ${S.id.prenom}.`, 'good');
      }
      return;
    }
    case 'phone':
      if (OV?.t === 'phone' && el?.closest('.dock')) { OV = null; return updateGame(); }
      if (S.newTabs) delete S.newTabs.phone;
      if (inPrison(S) && !S.flags.tel_prison) return toast('Pas de téléphone en détention. Il faut en acheter un au marché noir.', 'err');
      if (!S.vivant) return;
      tab = null;
      OV = { t: 'phone', app: v, itab: OV?.itab };
      if (v === 'messages') OV.conv = null;
      return updateGame();
    case 'notif':
      el.remove();
      if (!S.vivant) return;
      tab = null;
      OV = { t: 'phone', app: 'messages', conv: v, itab: OV?.itab };
      readAll(S, v);
      return updateGame();
    case 'compose':
      OV.compose = true;
      return updateGame();
    case 'sendmsg':
      sendMessage(S, OV.conv, v);
      return updateGame();
    case 'itab':
      OV.itab = v;
      return updateGame();
    case 'post': {
      const r = instaPost(S, v);
      toast(r.r, r.err ? 'err' : 'good');
      return updateGame();
    }
    case 'introgo':
      OV = hasSeenGuide() ? null : { t: 'guide', step: 0 };
      return updateGame();
    case 'guidenext': {
      const next = Number(v);
      if (next >= guideSteps(S).length) {
        markGuideDone();
        OV = null;
      } else OV = { t: 'guide', step: next };
      return updateGame();
    }
    case 'guideskip':
      markGuideDone();
      OV = null;
      return updateGame();
    case 'guideopen':
      tab = null;
      OV = { t: 'guide', step: 0 };
      return updateGame();
    case 'ach':
      tab = null;
      OV = { t: 'ach' };
      return screen === 'title' ? renderTitle() : updateGame();
    case 'expat': {
      const r = expatriate(S, v);
      toast(r.r, r.err ? 'err' : 'good');
      presentNext(S);
      return updateGame();
    }
    case 'bjdeal': {
      const bet = OV.bet === 'tapis' ? S.money : OV.bet === 'moitie' ? Math.floor(S.money / 2) : Number(OV.bet || 0);
      const st = bjStart(S, bet);
      if (st.err) return toast(st.r, 'err');
      OV.bj = st;
      if (st.done) presentNext(S);
      return updateGame();
    }
    case 'bjhit':
      if (!OV?.bj || OV.bj.done) return;
      OV.bj = bjHit(S, OV.bj);
      if (OV.bj.done) presentNext(S);
      return updateGame();
    case 'bjstand':
      if (!OV?.bj || OV.bj.done) return;
      OV.bj = bjStand(S, OV.bj);
      presentNext(S);
      return updateGame();
    case 'phoneconv':
      OV.compose = false;
      OV.conv = v;
      readAll(S, v);
      return updateGame();
    case 'phonerel':
      OV.rel = OV.rel === Number(v) ? null : Number(v);
      return updateGame();
    case 'phoneclose':
    case 'pcclose':
    case 'overlay':
      OV = null;
      return screen === 'title' ? renderTitle() : updateGame();
    case 'cgame':
      OV.game = v;
      OV.res = null;
      return updateGame();
    case 'cpick':
      OV.pick = v;
      if (/^\d+$/.test(v)) OV.num = Number(v);
      return updateGame();
    case 'cbet':
      OV.bet = /^\d+$/.test(v) ? Number(v) : v;
      return updateGame();
    case 'cplay': {
      const bet = OV.bet === 'tapis' ? S.money : OV.bet === 'moitie' ? Math.floor(S.money / 2) : Number(OV.bet || 0);
      const res = OV.game === 'slots' ? slots(S, bet) : roulette(S, bet, OV.pick || 'rouge');
      if (res.err) return toast(res.r, 'err');
      OV.res = res;
      presentNext(S);
      return updateGame();
    }
    case 'travel':
    case 'flee': {
      const r = a === 'travel' ? travel(S, v) : flee(S, v);
      if (!r.err) {
        OV = null;
        if (r.days) advanceTime(S, r.days, [11, 19]);
        presentNext(S);
      }
      toast(r.r, r.err ? 'err' : 'good');
      return updateGame();
    }
    case 'buyasset':
    case 'sell':
    case 'openbiz':
    case 'biz':
    case 'guard':
    case 'city':
    case 'lav':
    case 'net': {
      let r;
      if (a === 'buyasset') r = buyAsset(S, v);
      if (a === 'sell') r = sellAsset(S, Number(v));
      if (a === 'openbiz') r = createBusiness(S, v, undefined, el.dataset.x);
      if (a === 'openbiz' && !r.err) SEL.biztype = '';
      if (a === 'biz') r = businessAction(S, Number(v), el.dataset.x);
      if (a === 'city') r = moveCity(S, v);
      if (a === 'net') r = networkAction(S, v, el.dataset.x);
      if (a === 'lav') r = blanchirAvec(S, Number(v));
      if (a === 'guard') {
        const d = Number(v);
        if (S.age < 18) r = { r: 'Il faut être majeur.', err: true };
        else if (d > 0 && S.money < 42000) r = { r: 'Il te faut 42 000 € pour la première année.', err: true };
        else if (d > 0 && S.securite >= 4) r = { r: 'Quatre gardes, c’est le maximum.', err: true };
        else {
          if (d > 0) S.money -= 42000;
          S.securite = Math.max(0, S.securite + d);
          r = { r: d > 0 ? 'Un garde du corps rejoint ton équipe.' : 'Tu renvoies un garde.', good: true };
        }
      }
      if (r?.r) toast(tpl(r.r, S), r.err ? 'err' : 'good');
      presentNext(S);
      return updateGame();
    }
    case 'pc':
      OV = { t: 'pc', uid: Number(v) };
      return updateGame();
    case 'quit':
      save(S);
      screen = 'title';
      return renderTitle();
  }
}

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  if (el.closest('#une')) cacherUne();
  const stop = e.target.closest('[data-stop]');
  if (stop && el.contains(stop)) return;
  // Le téléphone ne se ferme que si on clique franchement à côté (pas dans ses coins arrondis ou juste sous lui)
  if (el.dataset.a === 'phoneclose') {
    const r = el.querySelector('.phone')?.getBoundingClientRect(), m = 40;
    if (r && e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m) return;
  }
  reveilSon();
  if (el.dataset.a !== 'son') jouer({ choose: 'choix', cont: 'page', tab: 'page', age: 'annee', phone: 'telephone' }[el.dataset.a] || 'clic');
  handle(el.dataset.a, el.dataset.v, el);
});
app.addEventListener('input', (e) => {
  if (e.target.dataset.gv) { // le chiffre suit le doigt, le réglage est validé au relâchement
    const o = e.target.parentElement.querySelector('output');
    o.textContent = `${e.target.value.replace('.', ',')} ${e.target.dataset.u}`;
    return;
  }
  if (screen === 'creator' && e.target.dataset.forme) {
    // curseurs du visage : réglés en direct dans l'aperçu 3D, sans reconstruire le formulaire (2D et 3D)
    C.look.forme = { ...formeDe(C.look), [e.target.dataset.forme]: Math.max(-1, Math.min(1, +e.target.value || 0)) };
    const pl = app.querySelector('.creator #pl');
    if (pl) pl.innerHTML = avatarSVG(avCreateur(), 'cr');
    return ap3d?.formes(C.look.forme);
  }
  if (e.target.dataset.lkc) return reglerApparence(e.target.dataset.lkc, e.target.value, true);
  if (screen === 'creator' && e.target.dataset.k && e.target.tagName === 'INPUT') C[e.target.dataset.k] = e.target.value;
});
app.addEventListener('change', (e) => {
  if (e.target.dataset.gv) return handle(e.target.dataset.gv === 'taxes' ? 'gvtaxe' : 'gvbudget', e.target.dataset.id, e.target);
  if (e.target.dataset.lkc) return screen === 'creator' ? refreshCreator() : majSalon();
  if (screen === 'creator' && e.target.dataset.forme) return apercuMaj(); // taille : personnage reconstruit
  if (screen === 'creator' && e.target.tagName === 'SELECT') creatorSet(e.target.dataset.k, e.target.value);
});
window.addEventListener('resize', () => screen === 'creator' && cadrerCreateur(), { passive: true });
document.addEventListener('keydown', (e) => {
  if (document.querySelector('.sig-wrap')) return; // la fenêtre de signalement garde le clavier
  if (q3d) return; // la 3D gère son clavier
  if (document.querySelector('#cine .cine') && ['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); return finCine(); }
  if (e.key === 'Escape' && OV?.t === 'ach') {
    OV = null;
    return screen === 'title' ? renderTitle() : updateGame();
  }
  if (screen !== 'game' || !S) return;
  if (e.key === 'Escape' && OV) {
    if (OV.t === 'intro') return;
    if (OV.t === 'guide') markGuideDone();
    OV = null;
    return updateGame();
  }
  if (e.key === 'Escape' && tab) {
    tab = null;
    updateGame();
  }
  if (e.key === ' ' && !e.repeat && e.target === document.body && !busy(S) && !OV) {
    e.preventDefault();
    handle('age');
  }
});
window.addEventListener('resize', () => {
  if (OV?.t === 'guide' && S) positionGuide(S, OV.step || 0);
});
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

// Compteur de FPS en mode développement (?dev)
if (dev) {
  let f = 0, t0 = performance.now();
  const loop = (n) => {
    f++;
    if (n - t0 >= 1000) {
      const el = document.getElementById('fps');
      if (el) el.textContent = `${f} FPS`;
      f = 0;
      t0 = n;
    }
    if (!document.hidden) requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => !document.hidden && requestAnimationFrame(loop));
}

if (dev) window.destino = { get S() { return S; }, refresh: () => updateGame() };
document.addEventListener('visibilitychange', () => {
  document.body.classList.toggle('paused', document.hidden);
  if (document.hidden && S && screen === 'game') quitteOnglet(S, infosStats());
});
renderTitle();
export { tpl, g, presentNext };
