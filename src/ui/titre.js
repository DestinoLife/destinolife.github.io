// Écran titre : les destins possibles défilent, un personnage à la fois, comme un écran de sélection.
import { icon, logoMark } from './icons.js';
import { esc } from './html.js';
import { avatarSVG, miniAvatarSVG } from '../render/avatar.js';
import { randomLook } from '../data/look.js';
import { ans, pick } from '../engine/rng.js';
import { VERSION } from '../data/changelog.js';
import { DESTINS as REVES } from '../data/destins.js';
import { defiCarteHTML } from './defi.js';

// tenue, âge, nom au masculin | féminin, couleur du fond, origines possibles
const DESTINS = [
  ['rap', 23, 'Rappeur|Rappeuse', '#a8371f', 'h'], ['medical', 34, 'Médecin|Médecin', '#17565c', 'f'], ['prison', 37, 'Détenu|Détenue', '#24292d', 'h'],
  ['foot', 22, 'Footballeur|Footballeuse', '#1f5a3c', 'f'], ['luxe', 46, 'Milliardaire|Milliardaire', '#7d5410', 'h'], ['enfant', 8, 'Encore enfant|Encore enfant', '#2a5f7d', 'f'],
  ['president', 54, 'Président|Présidente', '#1f3a5f', 'f'], ['sdf', 41, 'À la rue|À la rue', '#3b3a36', 'h'], ['police', 30, 'Dans la police|Dans la police', '#264b6b', 'f'],
  ['boxe', 27, 'Champion|Championne', '#8c2a22', 'h'], ['militaire', 31, 'Soldat|Soldate', '#46512c', 'f'], ['retraite', 78, 'Centenaire ?|Centenaire ?', '#6b4a2c', 'h'],
];
const ORIGINES = ['france', 'maghreb', 'afrique_ouest', 'afrique_centrale', 'asie', 'portugal', 'antilles', 'amerique_latine', 'europe_est', 'turquie'];
const TENUE = { enfant: 'casual', president: 'chic', retraite: 'casual' };
let liste = null; // gardée d'un affichage à l'autre : le menu ne change pas de visages sous les yeux du joueur

function destins(saved) {
  liste ||= DESTINS.map(([o, age, nom, fond, g0], i) => {
    const g = Math.random() < 0.7 ? g0 : g0 === 'h' ? 'f' : 'h';
    const look = randomLook(g, ORIGINES[(i * 3 + Math.floor(Math.random() * 10)) % 10]);
    return { look: { ...look, tenue: null, style: TENUE[o] || look.style }, genre: g, age, outfit: TENUE[o] || o, nom: nom.split('|')[g === 'f' ? 1 : 0], fond, cle: o };
  });
  return saved?.vivant ? [{ look: saved.look, genre: saved.id.genre, age: saved.age, outfit: saved.age < 3 ? 'bebe' : 'perso', nom: saved.id.prenom, fond: pick(['#17565c', '#a8371f', '#1f5a3c']) }, ...liste] : liste;
}

export function titreHTML({ saved, ach, son, metier }) {
  const vif = saved && saved.vivant, D = destins(saved);
  const lien = (a, i, t, x = '', nom = t) => `<button class="t-outil" data-a="${a}" aria-label="${nom}${x ? ` (${x})` : ''}">${icon(i, 18)}<span>${t}</span>${x ? `<em>${x}</em>` : ''}</button>`;
  return `<main class="title" id="titre">
    <div class="t-fonds" aria-hidden="true"><i></i><i></i></div>
    <div class="t-piste" aria-hidden="true">${D.map((d, i) => `<button tabindex="-1" class="t-perso" data-i="${i}" data-nom="${esc(d.nom)}" data-fond="${d.fond}" data-cle="${d.cle || ''}" data-g="${d.genre}"><svg viewBox="-110 -372 220 384">${avatarSVG(d, 'td' + i)}</svg></button>`).join('')}</div>
    <header class="t-haut"><h1 class="t-nom">${logoMark(38)}<span>Destino</span></h1>
      <nav class="t-outils" aria-label="Autres options">${lien('ach', 'trophy', 'Succès', `${ach.count}/${ach.total}`)}${lien('quartier3d', 'pin', 'Quartier 3D', '', 'Visiter le quartier en 3D')}${lien('changelog', 'sparkle', 'Nouveautés', VERSION)}${lien('son', son ? 'son' : 'muet', son ? 'Son activé' : 'Son coupé')}
        <details class="t-plus"><summary class="t-outil" aria-label="Sauvegarde">${icon('save', 18)}<span>Sauvegarde</span></summary><div>${saved ? '<button data-a="export">Exporter ma partie</button>' : ''}<button data-a="import">Importer une partie</button><button data-a="bug">Signaler un bug</button></div></details></nav></header>
    <section class="t-texte">
      <p class="t-amorce">${vif ? 'Ta vie, ou une autre' : 'Et si tu devenais'}</p>
      <p class="t-mot" aria-live="off"><span></span><span></span></p>
      <p class="t-reve" aria-live="off"><span></span><span></span></p>
      ${vif ? `<button class="t-go" data-a="continue" aria-label="Continuer la vie de ${esc(saved.id.prenom)}"><svg viewBox="-56 -62 112 112" aria-hidden="true">${miniAvatarSVG({ look: saved.look, genre: saved.id.genre, age: saved.age }, 'tsv')}</svg><span><b>Continuer</b><small>${esc(saved.id.prenom)}, ${saved.age ? ans(saved.age) : 'bébé'}${metier ? ` · ${esc(metier)}` : ''} · ${esc(saved.id.ville)}</small></span></button>` : '<button class="t-go" data-a="new"><span><b>Commencer une vie</b></span></button>'}
      <div class="t-choix"><button class="t-destin" data-a="destin" hidden>Vivre ce destin ${icon('chevron', 16)}</button>${vif ? '<button data-a="new">Nouvelle vie</button>' : ''}<button data-a="random">${icon('dice', 18)} Vie au hasard</button></div>
      ${defiCarteHTML(Date.now())}
      <p class="t-18"><b>18+</b> Violence, drogue, crime</p>
    </section><div id="overlay"></div></main>`;
}

/** Fait défiler les personnages ; s'arrête tout seul quand l'écran titre disparaît. */
export function lancerDefile() {
  const R = document.getElementById('titre');
  if (!R) return;
  const P = [...R.querySelectorAll('.t-perso')], F = R.querySelectorAll('.t-fonds i'), M = R.querySelectorAll('.t-mot span'), V = R.querySelectorAll('.t-reve span'), B = R.querySelector('.t-destin'), nb = P.length;
  let cur = -1, face = 0, tic = 0;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const aller = (i) => {
    cur = (i + nb) % nb;
    P.forEach((e, k) => { let d = k - cur; if (d > nb / 2) d -= nb; if (d < -nb / 2) d += nb; e.dataset.d = Math.max(-3, Math.min(3, d)); });
    const d = P[cur].dataset;
    face = 1 - face;
    F[face].style.backgroundColor = d.fond;
    M[face].textContent = d.nom;
    M[face].style.setProperty('--n', Math.max(7, d.nom.length));
    // V1.5 : le rêve, la pression et le vrai chemin dans le jeu ; « Vivre ce destin » quand il se prépare
    const r = REVES[d.cle];
    V[face].innerHTML = r ? `<b>${esc(r.reve)}</b> ${esc(r.pression)}<small>${esc(r.chemin)}</small>` : '';
    B.hidden = !r?.cfg;
    B.dataset.v = d.cle;
    B.dataset.g = P[cur].dataset.g || '';
    [F, M, V].forEach((L) => { L[face].className = 'on'; L[1 - face].className = 'off'; });
  };
  const relance = () => { clearInterval(tic); if (!calme) tic = setInterval(() => { if (!R.isConnected) return clearInterval(tic); if (!document.hidden && !R.querySelector('#overlay').firstChild) aller(cur + 1); }, 3000); };
  aller(0);
  requestAnimationFrame(() => R.classList.add('pret'));
  relance();
  P.forEach((e) => e.addEventListener('click', () => { aller(+e.dataset.i + (+e.dataset.i === cur ? 1 : 0)); relance(); }));
  let x0 = null;
  R.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  R.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - (x0 ?? 0); if (x0 != null && Math.abs(dx) > 45) { aller(cur + (dx < 0 ? 1 : -1)); relance(); } x0 = null; }, { passive: true });
}
