// Réglages du quartier 3D (V2.0) : touches configurables, profil de clavier, caméra, accessibilité, qualité.
// Préférences de confort propres à cet appareil : gardées dans le navigateur (localStorage), jamais dans la
// sauvegarde de la partie. Tout accès au stockage est protégé (navigation privée, stockage bloqué).
const CLE = 'destino.reglages3d';

// Actions et touches par défaut. Les déplacements utilisent la position physique des touches (code) :
// ZQSD en AZERTY et WASD en QWERTY sont les mêmes touches. Les raccourcis à lettre (carte, téléphone…)
// suivent la lettre imprimée (key), pour que M soit bien la touche M sur tous les claviers.
export const ACTIONS = [
  { id: 'avancer', nom: 'Avancer', defaut: ['KeyW', 'ArrowUp'] },
  { id: 'reculer', nom: 'Reculer', defaut: ['KeyS', 'ArrowDown'] },
  { id: 'gauche', nom: 'Aller à gauche', defaut: ['KeyA', 'ArrowLeft'] },
  { id: 'droite', nom: 'Aller à droite', defaut: ['KeyD', 'ArrowRight'] },
  { id: 'courir', nom: 'Courir (maintenir)', defaut: ['ShiftLeft', 'ShiftRight'] },
  { id: 'interagir', nom: 'Parler, interagir', defaut: ['KeyE'] },
  { id: 'tournerG', nom: 'Tourner la caméra à gauche', defaut: ['KeyQ'] },
  { id: 'tournerD', nom: 'Tourner la caméra à droite', defaut: ['KeyR'] },
  { id: 'recentrer', nom: 'Recentrer la caméra', defaut: ['key:f'] },
  { id: 'camera', nom: 'Changer de vue', defaut: ['key:c'] },
  { id: 'carte', nom: 'Carte du quartier', defaut: ['key:m'] },
  { id: 'telephone', nom: 'Téléphone', defaut: ['key:p'] },
  { id: 'suivant', nom: 'Personne suivante', defaut: ['Tab'] },
  { id: 'pause', nom: 'Pause, fermer', defaut: ['Escape'] },
];

const reduit = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
export const DEFAUTS = () => ({
  profil: 'auto', // auto, azerty, qwerty : seulement l'affichage des touches
  touches: Object.fromEntries(ACTIONS.map((a) => [a.id, [...a.defaut]])),
  sensibilite: 1, // rotation de la caméra à la souris et au doigt
  inverserY: false,
  calme: reduit(), // réduire les mouvements de caméra et les animations d'interface
  texte: 1, // taille du texte de l'interface 3D
  qualite: 'auto', // auto, bas, moyen, haut (appliquée à la prochaine ouverture)
  personnages: 'modeles', // modeles (glTF, V2.1.7) ou simples (procéduraux, plus légers) : à la prochaine ouverture
});

export function lireReglages() {
  const d = DEFAUTS();
  try {
    const s = JSON.parse(localStorage.getItem(CLE) || 'null');
    if (!s || typeof s !== 'object') return d;
    const r = { ...d, ...s, touches: { ...d.touches } };
    for (const a of ACTIONS) if (Array.isArray(s.touches?.[a.id]) && s.touches[a.id].length) r.touches[a.id] = s.touches[a.id].filter((t) => typeof t === 'string').slice(0, 3);
    r.sensibilite = Math.min(2.5, Math.max(0.3, +r.sensibilite || 1));
    r.texte = [1, 1.15, 1.3].includes(+r.texte) ? +r.texte : 1;
    if (!['auto', 'azerty', 'qwerty'].includes(r.profil)) r.profil = 'auto';
    if (!['auto', 'bas', 'moyen', 'haut'].includes(r.qualite)) r.qualite = 'auto';
    if (!['modeles', 'simples'].includes(r.personnages)) r.personnages = 'modeles';
    return r;
  } catch { return d; }
}

export function ecrireReglages(r) {
  try {
    localStorage.setItem(CLE, JSON.stringify(r));
    if (r.qualite === 'auto') localStorage.removeItem('destino.q3d'); else localStorage.setItem('destino.q3d', r.qualite);
  } catch { /* stockage indisponible : réglages valables pour cette session seulement */ }
}

// L'événement clavier correspond-il à une liaison ? (code physique, ou lettre imprimée « key:x »)
export const correspond = (liaison, e) => (liaison.startsWith('key:') ? (e.key || '').toLowerCase() === liaison.slice(4) : e.code === liaison);
export const actionsDe = (r, e) => ACTIONS.filter((a) => r.touches[a.id].some((t) => correspond(t, e))).map((a) => a.id);

// Libellé lisible d'une touche selon le clavier (carte du clavier du navigateur si disponible, sinon profil)
let carteClavier = null;
export async function detecterClavier() {
  try { carteClavier = await navigator.keyboard?.getLayoutMap?.(); } catch { carteClavier = null; }
  return carteClavier?.get?.('KeyW') === 'z' ? 'azerty' : carteClavier ? 'qwerty' : null;
}
const AZERTY = { KeyQ: 'A', KeyW: 'Z', KeyA: 'Q', KeyZ: 'W', KeyM: ',', Semicolon: 'M' };
const NOMS = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'Maj', ShiftRight: 'Maj droite', Escape: 'Échap', Tab: 'Tab', Space: 'Espace', Enter: 'Entrée' };
export function libelle(liaison, profil) {
  if (liaison.startsWith('key:')) return liaison.slice(4).toUpperCase();
  if (NOMS[liaison]) return NOMS[liaison];
  if (profil === 'azerty' && AZERTY[liaison]) return AZERTY[liaison];
  if (profil !== 'azerty' && profil !== 'qwerty' && carteClavier?.get?.(liaison)) return carteClavier.get(liaison).toUpperCase();
  return liaison.replace(/^Key|^Digit/, '');
}
export const profilEffectif = (r, detecte) => (r.profil === 'auto' ? detecte || 'qwerty' : r.profil);
