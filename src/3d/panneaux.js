// Panneaux du quartier 3D (V2.0) : pause, commandes (touches reconfigurables), réglages (caméra,
// accessibilité, qualité) et carte du quartier (clic = y aller). Un seul panneau ouvert à la fois ;
// Échap ferme le panneau ouvert. Le monde continue de vivre derrière (pas d'arrêt de la simulation).
import { ACTIONS, DEFAUTS, lireReglages, ecrireReglages, libelle, profilEffectif, detecterClavier } from './reglages.js';
import { BORNES } from './navigation.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function creerPanneaux(racine, { tactile, dev, controle, monde, col, persos, joueur, maison, onQuitter, onTelephone, telDispo, appliquer }) {
  let R = lireReglages(), detecte = null, ouvert = null, ecoute = null;
  detecterClavier().then((p) => { detecte = p; if (ouvert === 'commandes') rendre(); appliquer(R, profil()); });
  const profil = () => profilEffectif(R, detecte);
  racine.insertAdjacentHTML('beforeend', '<div class="q-voile" hidden></div><section class="q-panneau" role="dialog" aria-modal="true" hidden></section>');
  const voile = racine.querySelector('.q-voile'), pan = racine.querySelector('.q-panneau');

  const titre = (t, retour) => `<header class="q-p-tete">${retour ? '<button class="q-p-retour" data-p="pause" aria-label="Retour">←</button>' : ''}<h2>${t}</h2><button class="q-p-x" data-p="fermer" aria-label="Fermer">×</button></header>`;
  const ligne = (lib, ctrl) => `<label class="q-p-ligne"><span>${lib}</span>${ctrl}</label>`;
  const choix = (nom, val, opts) => `<select data-r="${nom}">${opts.map(([v, t]) => `<option value="${v}" ${String(val) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select>`;

  const VUES = {
    pause: () => `${titre('Pause')}
      <div class="q-p-menu">
        <button data-p="fermer" class="q-p-gros">Reprendre</button>
        <button data-p="carte">Carte du quartier</button>
        ${telDispo() ? '<button data-p="telephone">Téléphone</button>' : ''}
        ${tactile ? '' : '<button data-p="commandes">Commandes</button>'}
        <button data-p="reglages">Réglages</button>
        <button data-p="quitter" class="q-p-sortie">Revenir à Destino</button>
      </div>`,
    commandes: () => `${titre('Commandes', true)}
      ${ligne('Clavier', choix('profil', R.profil, [['auto', `Automatique${detecte ? ` (${detecte.toUpperCase()})` : ''}`], ['azerty', 'AZERTY'], ['qwerty', 'QWERTY']]))}
      <p class="q-p-note">Clique sur une touche pour la changer, puis appuie sur la nouvelle touche. Souris : clic au sol pour y aller, clic droit maintenu pour tourner la caméra, molette pour zoomer.</p>
      <ul class="q-p-touches">${ACTIONS.map((a) => `<li><span>${a.nom}</span><button data-t="${a.id}" class="${ecoute === a.id ? 'q-ecoute' : ''}">${ecoute === a.id ? 'Appuie sur une touche…' : R.touches[a.id].map((t) => `<kbd>${esc(libelle(t, profil()))}</kbd>`).join(' ')}</button></li>`).join('')}</ul>
      <button data-p="defaut-touches" class="q-p-lien">Touches par défaut</button>`,
    reglages: () => `${titre('Réglages', true)}
      ${ligne('Sensibilité de la caméra', `<input type="range" min="0.4" max="2.2" step="0.1" value="${R.sensibilite}" data-r="sensibilite">`)}
      ${ligne('Inverser la caméra verticalement', `<input type="checkbox" data-r="inverserY" ${R.inverserY ? 'checked' : ''}>`)}
      ${ligne('Réduire les mouvements', `<input type="checkbox" data-r="calme" ${R.calme ? 'checked' : ''}>`)}
      ${ligne('Taille du texte', choix('texte', R.texte, [[1, 'Normale'], [1.15, 'Grande'], [1.3, 'Très grande']]))}
      ${ligne('Qualité graphique', choix('qualite', R.qualite, [['auto', 'Automatique'], ['bas', 'Économe'], ['moyen', 'Équilibrée'], ['haut', 'Élevée']]))}
      ${ligne('Personnages', choix('personnages', R.personnages, [['modeles', 'Détaillés'], ['simples', 'Simples (plus léger)']]))}
      <p class="q-p-note">La qualité graphique et les personnages s’appliquent à la prochaine ouverture du quartier. Ces réglages restent sur cet appareil.</p>
      <button data-p="defaut-reglages" class="q-p-lien">Réglages par défaut</button>`,
    carte: () => `${titre('Le quartier', true)}<div class="q-p-carte"><svg viewBox="${BORNES.x0} ${BORNES.z0} ${BORNES.x1 - BORNES.x0} ${BORNES.z1 - BORNES.z0}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Carte du quartier ; clique pour y aller">${fond}<g class="q-p-gens"></g></svg></div><p class="q-p-note">${tactile ? 'Touche' : 'Clique'} un endroit de la carte pour y aller.</p>`,
  };

  // Fond de carte dessiné une fois : sols, bâtiments, obstacles. L'axe z du monde est retourné pour que le
  // nord de la carte corresponde à la rue vue depuis la maison.
  const fond = [
    `<rect x="${BORNES.x0}" y="${BORNES.z0}" width="${BORNES.x1 - BORNES.x0}" height="${BORNES.z1 - BORNES.z0}" fill="#b9cf9f"/>`,
    `<rect x="${BORNES.x0}" y="-2.6" width="${BORNES.x1 - BORNES.x0}" height="8.6" fill="#8d8177"/>`,
    ...monde.batiments.map((b) => `<rect x="${b.x0}" y="${b.z0}" width="${b.x1 - b.x0}" height="${b.z1 - b.z0}" rx="0.6" fill="${b.joueur ? '#e07a4f' : '#d9b48f'}" stroke="#7d5a40" stroke-width="0.15"/>`),
    ...col.cercles.filter((c) => c.r > 0.6).map((c) => `<circle cx="${c.x}" cy="${c.z}" r="${c.r}" fill="${c.r > 2 ? '#9fc4d8' : '#6f9a62'}"/>`),
  ].join('');

  function rendre() {
    pan.innerHTML = VUES[ouvert]();
    pan.dataset.vue = ouvert;
    if (ouvert === 'carte') majCarte();
  }
  function ouvrir(nom) {
    ouvert = nom; ecoute = null;
    voile.hidden = false; pan.hidden = false;
    rendre();
    requestAnimationFrame(() => { voile.classList.add('q-on'); pan.classList.add('q-on'); pan.querySelector('button, select, input')?.focus({ preventScroll: true }); });
  }
  function fermer() {
    if (!ouvert) return;
    ouvert = null; ecoute = null;
    voile.classList.remove('q-on'); pan.classList.remove('q-on');
    setTimeout(() => { if (!ouvert) { voile.hidden = true; pan.hidden = true; } }, 260);
  }
  const enregistrer = () => { ecrireReglages(R); appliquer(R, profil()); };

  // Carte : personnes et joueur, mises à jour pendant que la carte est ouverte
  function majCarte() {
    const g = pan.querySelector('.q-p-gens');
    if (!g) return;
    const point = (x, z, coul, r, nom) => `<circle cx="${x.toFixed(2)}" cy="${z.toFixed(2)}" r="${r}" fill="${coul}" stroke="#fff" stroke-width="0.25">${nom ? `<title>${esc(nom)}</title>` : ''}</circle>`;
    const y = joueur.yaw, jx = joueur.pos.x, jz = joueur.pos.z;
    g.innerHTML = persos.map((p) => point(p.c.pos.x, p.c.pos.z, p.def.rid ? '#8b5cf6' : '#5f6b7a', 0.55, `${p.def.prenom} · ${p.def.lien || ''}`)).join('')
      + `<path d="M${(jx + Math.sin(y) * 1.4).toFixed(2)} ${(jz + Math.cos(y) * 1.4).toFixed(2)} L${(jx + Math.sin(y + 2.5) * 0.9).toFixed(2)} ${(jz + Math.cos(y + 2.5) * 0.9).toFixed(2)} L${(jx + Math.sin(y - 2.5) * 0.9).toFixed(2)} ${(jz + Math.cos(y - 2.5) * 0.9).toFixed(2)} Z" fill="#ec4899" stroke="#fff" stroke-width="0.3"/>`;
  }

  pan.addEventListener('click', (e) => {
    const b = e.target.closest('[data-p], [data-t]');
    if (b?.dataset.t) { ecoute = b.dataset.t; rendre(); return; }
    const p = b?.dataset.p;
    if (p === 'fermer') fermer();
    else if (p === 'quitter') { fermer(); onQuitter(); }
    else if (p === 'telephone') { fermer(); onTelephone(); }
    else if (p === 'defaut-touches') { R.touches = DEFAUTS().touches; enregistrer(); rendre(); }
    else if (p === 'defaut-reglages') { const d = DEFAUTS(); R = { ...d, touches: R.touches, profil: R.profil }; enregistrer(); rendre(); }
    else if (p && VUES[p]) ouvrir(p);
    else if (ouvert === 'carte' && e.target.closest('svg')) {
      const svg = pan.querySelector('svg'), pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      const m = pt.matrixTransform(svg.getScreenCTM().inverse());
      fermer();
      controle.aller(m.x, m.y);
    }
  });
  pan.addEventListener('change', (e) => {
    const k = e.target.dataset.r;
    if (!k) return;
    R[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' || k === 'texte' ? +e.target.value : e.target.value;
    enregistrer();
    if (k === 'profil') rendre();
  });
  voile.addEventListener('click', fermer);

  // Saisie d'une nouvelle touche (capturée avant le contrôle du joueur)
  const surTouche = (e) => {
    if (!ecoute || e.type !== 'keydown') return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.code !== 'Escape') R.touches[ecoute] = [e.code];
    ecoute = null;
    enregistrer();
    rendre();
  };
  window.addEventListener('keydown', surTouche, true);

  let tCarte = 0;
  appliquer(R, profil());
  return {
    get ouvert() { return ouvert; },
    get reglages() { return R; },
    get ecoute() { return !!ecoute; },
    ouvrir, fermer, profil,
    basculer(nom) { if (ouvert === nom) fermer(); else ouvrir(nom); },
    update(dt) { if (ouvert === 'carte' && (tCarte += dt) > 0.25) { tCarte = 0; majCarte(); } },
    dispose() { window.removeEventListener('keydown', surTouche, true); },
  };
}
