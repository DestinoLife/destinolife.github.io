// Sons du jeu, entièrement fabriqués par le navigateur (Web Audio) : aucun fichier, aucune licence.
// Rien ne joue avant le premier geste du joueur ; le choix « coupé » est retenu sur l'appareil.
const CLE = 'destino_son';
let ctx = null, sortie = null, lit = null, litCle = '', bruitBuf = null, minuteur = 0, musique = 0, lieu = { eau: 0, pluie: 0, ville: 0, nuit: 0, oiseaux: 0, foule: 0 };
let actif = (() => { try { return localStorage.getItem(CLE) !== 'non'; } catch { return true; } })();
export const sonActif = () => actif;

function ouvrir() {
  if (ctx || !actif) return ctx;
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return null;
  ctx = new A();
  sortie = ctx.createGain();
  sortie.gain.value = 0.5;
  const c = ctx.createDynamicsCompressor();
  sortie.connect(c).connect(ctx.destination);
  bruitBuf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = bruitBuf.getChannelData(0);
  let b = 0;
  for (let i = 0; i < d.length; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.4; }
  for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[d.length - 4000 + i] * (1 - k); } // raccord sans clic
  if (litCle) { const k = litCle; litCle = ''; ambiance(...k.split('|')); }
  return ctx;
}
function note(f, debut, duree, vol, type = 'sine', fin = f) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + debut;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (fin !== f) o.frequency.exponentialRampToValueAtTime(fin, t + duree);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g).connect(sortie);
  o.start(t);
  o.stop(t + duree + 0.05);
}
function souffle(debut, duree, vol, f, q = 0.8) {
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + debut;
  s.buffer = bruitBuf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  s.connect(b).connect(g).connect(sortie);
  s.start(t, Math.random() * 3); s.stop(t + duree + 0.05);
}
const EFFETS = {
  clic: () => { souffle(0, 0.035, 0.5, 2400, 1.4); note(210, 0, 0.05, 0.05, 'triangle'); },
  choix: () => { souffle(0, 0.05, 0.5, 1500, 1.2); note(330, 0.01, 0.16, 0.05, 'triangle'); },
  page: () => { souffle(0, 0.16, 0.42, 3200, 0.6); souffle(0.07, 0.14, 0.3, 2100, 0.6); },
  annee: () => { [392, 523.3, 659.3].forEach((f, i) => note(f, i * 0.1, 0.9 - i * 0.1, 0.07)); souffle(0, 0.3, 0.2, 1800, 0.5); },
  argent: () => { note(1318, 0, 0.16, 0.05, 'triangle'); note(1760, 0.07, 0.32, 0.05, 'triangle'); },
  bien: () => { note(523.3, 0, 0.22, 0.06, 'triangle'); note(784, 0.09, 0.4, 0.06, 'triangle'); },
  mal: () => { note(233, 0, 0.3, 0.08, 'triangle', 185); note(155.6, 0.12, 0.5, 0.07, 'triangle'); },
  telephone: () => { note(880, 0, 0.1, 0.045); note(1175, 0.11, 0.18, 0.045); },
  fin: () => { [261.6, 220, 174.6, 130.8].forEach((f, i) => note(f, i * 0.55, 2.6, 0.08)); },
  // Cinématiques (src/ui/cine.js) : calées sur les animations de style-cine.css
  // Porte plein écran (cine-porte.js) : bip à 6 h, trois coups de bélier, fracas, pas, gyrophare, clic-clic des menottes
  cine_porte: () => {
    note(1760, 0.75, 0.07, 0.04, 'square'); note(1760, 0.85, 0.07, 0.04, 'square');
    [1.15, 1.95, 2.55].forEach((d, i) => { note(72, d, 0.3, 0.2, 'sine', 42); souffle(d, 0.12, 0.7, 240, 0.9); souffle(d + 0.01, 0.08 + i * 0.04, 0.25 + i * 0.12, 1800, 1.4); });
    note(50, 3.1, 0.7, 0.24, 'sine', 30); souffle(3.1, 0.7, 1, 650, 0.4); souffle(3.12, 0.45, 0.5, 3400, 0.7);
    [3.25, 3.32, 3.41, 3.5, 3.62].forEach((d) => souffle(d, 0.05, 0.35, 2600 + Math.random() * 1600, 2));
    [3.95, 4.12, 4.27, 4.42, 4.58].forEach((d) => { note(95, d, 0.09, 0.08, 'sine', 70); souffle(d, 0.05, 0.25, 500, 1.2); });
    note(60, 4, 0.35, 0.18, 'sine', 40); souffle(4, 0.2, 0.5, 1200, 0.6);
    for (let i = 0; i < 3; i++) { note(880, 3.95 + i * 0.5, 0.25, 0.02, 'triangle', 700); note(700, 4.2 + i * 0.5, 0.25, 0.02, 'triangle', 880); }
    [5.8, 6.1].forEach((d) => { [0, 0.025, 0.05, 0.075].forEach((k) => souffle(d + k, 0.018, 0.5, 5200, 3)); note(3100, d + 0.09, 0.05, 0.05, 'triangle'); souffle(d + 0.09, 0.05, 0.6, 4200, 2.5); });
  },
  cine_tribunal: () => [0.57, 1.37].forEach((d) => { note(140, d, 0.28, 0.14, 'triangle', 90); souffle(d, 0.08, 0.6, 900, 1.6); }),
  cine_urne: () => { souffle(0.2, 0.25, 0.3, 3000, 0.7); souffle(0.85, 0.1, 0.4, 500, 1); [392, 493.9, 587.3, 784].forEach((f, i) => note(f, 1.1 + i * 0.13, 0.6, 0.05, 'triangle')); },
  cine_stade: () => { souffle(0.2, 2.4, 0.22, 900, 0.4); souffle(1.1, 1.4, 0.3, 1400, 0.5); [0.25, 0.5, 0.75, 1].forEach((d) => note(98, d, 0.18, 0.12, 'sine', 70)); },
  cine_sirene: () => { for (let i = 0; i < 4; i++) { note(960, i * 0.5, 0.25, 0.035, 'triangle', 760); note(760, i * 0.5 + 0.25, 0.25, 0.035, 'triangle', 960); } souffle(1.4, 0.45, 0.7, 3800, 0.6); note(80, 1.4, 0.4, 0.12, 'sine', 50); },
  cine_deuil: () => { souffle(0, 2.6, 0.12, 5200, 0.3); [196, 233.1, 293.7].forEach((f, i) => note(f, 0.3 + i * 0.25, 2.2, 0.045)); },
  cine_courrier: () => { souffle(0, 0.45, 0.35, 2600, 0.6); note(90, 1.05, 0.22, 0.16, 'sine', 60); souffle(1.05, 0.08, 0.6, 600, 1.2); },
  cine_naissance: () => { [0.35, 0.95].forEach((d) => note(1046.5, d, 0.12, 0.04)); [523.3, 659.3, 784, 1046.5].forEach((f, i) => note(f, 1.15 + i * 0.12, 1.4, 0.05)); },
  cine_mariage: () => { [784, 1046.5, 1318.5].forEach((f, i) => note(f, 0.85 + i * 0.07, 1.2, 0.045, 'triangle')); [392, 523.3, 659.3].forEach((f) => note(f, 1, 1.6, 0.035)); },
};
/** Joue un effet court (sans rien faire si le son est coupé ou si l'appareil ne sait pas). */
export function jouer(nom) {
  if (!actif || !EFFETS[nom] || document.hidden) return;
  try { if (ouvrir() && ctx.state === 'running') EFFETS[nom](); } catch { /* le jeu reste jouable sans son */ }
}

// ---------- Ambiance du lieu ----------
const DEDANS = /salon|chambre|bureau|studio|prison|casino|classe|tribunal|restaurant|boite|magasin|banque/;
const EAU = /plage|villa|antilles|turquie|ville_neuve/, VILLE = /^(rue|appart|cite|commissariat|hopital|gare|manif|chantier|mairie|fete|pays_portugal)$/, FOULE = /stade|manif|meeting|fete|restaurant|casino|boite/;
/** Change le fond sonore quand le décor, l'heure ou la météo changent. */
export function ambiance(scene, tod, meteo) {
  const cle = `${scene}|${tod}|${meteo}`;
  if (cle === litCle) return;
  litCle = cle;
  const dedans = DEDANS.test(scene), nuit = tod === 'nuit' || tod === 'soir';
  lieu = { eau: EAU.test(scene) ? 1 : 0, pluie: meteo === 'pluie' ? (dedans ? 0.35 : 1) : 0, ville: VILLE.test(scene) ? (nuit ? 0.55 : 1) : dedans ? 0.16 : 0.3, nuit: nuit && !dedans && !VILLE.test(scene) ? 1 : 0, oiseaux: !nuit && !dedans && meteo !== 'pluie' ? 1 : 0, foule: FOULE.test(scene) ? 1 : 0 };
  if (!ctx) return;
  const t = ctx.currentTime;
  if (lit) { const v = lit; v.g.gain.setTargetAtTime(0.0001, t, 0.5); setTimeout(() => v.src.forEach((s) => { try { s.stop(); } catch { /* déjà arrêté */ } }), 2500); }
  const g = ctx.createGain(), src = [];
  g.gain.setValueAtTime(0.0001, t);
  g.gain.setTargetAtTime(1, t + 0.1, 0.8);
  g.connect(sortie);
  const nappe = (type, f, vol, q = 0.5, lfo = 0) => {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), v = ctx.createGain();
    s.buffer = bruitBuf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; v.gain.value = vol;
    if (lfo) { const o = ctx.createOscillator(), k = ctx.createGain(); o.frequency.value = lfo; k.gain.value = vol * 0.7; o.connect(k).connect(v.gain); o.start(); src.push(o); }
    s.connect(b).connect(v).connect(g); s.start(0, Math.random() * 3); src.push(s);
  };
  if (lieu.ville) nappe('lowpass', 260, 0.2 * lieu.ville);
  if (lieu.eau) nappe('lowpass', 900, 0.2, 0.4, 0.11);
  if (lieu.pluie) { nappe('highpass', 1900, 1.5 * lieu.pluie); nappe('lowpass', 500, 0.1 * lieu.pluie); }
  if (lieu.foule) nappe('bandpass', 560, 0.5, 0.7, 0.23);
  lit = { g, src };
}
// Détails vivants (oiseau, grillon, passage) et quelques notes de piano très espacées
const GAMMES = { jour: [261.6, 293.7, 329.6, 392, 440, 523.3], nuit: [220, 261.6, 293.7, 329.6, 392, 440] };
function vie() {
  clearTimeout(minuteur);
  minuteur = setTimeout(vie, 2600 + Math.random() * 3800);
  if (!ctx || !actif || document.hidden || ctx.state !== 'running') return;
  if (lieu.oiseaux && Math.random() < 0.45) { const f = 2300 + Math.random() * 1300; for (let i = 0; i < 2 + Math.random() * 3; i++) note(f * (1 + (i % 2) * 0.12), i * 0.13, 0.09, 0.012, 'sine', f * 1.25); }
  if (lieu.nuit && Math.random() < 0.7) for (let i = 0; i < 7; i++) note(4300, i * 0.07, 0.035, 0.008, 'triangle');
  if (lieu.ville > 0.5 && Math.random() < 0.3) souffle(0, 2.2, 0.35, 320, 0.6);
  if (musique-- <= 0) {
    musique = 1 + Math.floor(Math.random() * 3);
    const G = lieu.nuit || lieu.ville === 0.55 ? GAMMES.nuit : GAMMES.jour, i = Math.floor(Math.random() * (G.length - 2));
    [[G[i] / 2, 0], [G[i], 0.04], [G[i + 2], 0.5 + Math.random() * 0.3], [G[(i + 4) % G.length], 1.2 + Math.random() * 0.5]].forEach(([f, d]) => { note(f, d, 3.4, 0.028); note(f * 2, d, 1.4, 0.006); });
  }
}
/** À appeler au premier geste : le navigateur n'autorise le son qu'à partir de là. */
export function reveilSon() {
  if (!actif) return;
  try { if (ouvrir() && ctx.state === 'suspended') ctx.resume(); if (!minuteur) vie(); } catch { /* sans son */ }
}
export function basculerSon() {
  actif = !actif;
  try { localStorage.setItem(CLE, actif ? 'oui' : 'non'); } catch { /* navigation privée */ }
  if (!actif) { clearTimeout(minuteur); minuteur = 0; ctx?.suspend(); } else reveilSon();
  return actif;
}
document.addEventListener('visibilitychange', () => { if (ctx && actif) document.hidden ? ctx.suspend() : ctx.resume(); });
