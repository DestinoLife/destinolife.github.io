// Statistiques anonymes : un résumé de chaque partie part dans une table Supabase où le jeu peut seulement écrire.
// Rien qui identifie le joueur : ni prénom ni nom du personnage, ni identifiant d'appareil ; chaque partie reçoit
// un numéro tiré au hasard, gardé sur l'appareil le temps de cette vie. Le joueur peut couper l'envoi (onglet Vie).
// Ce module ne touche jamais à l'état du jeu : il le lit seulement.
const URL_PARTIES = 'https://hsqlotdbzgopgtnaygni.supabase.co/rest/v1/parties';
const CLE = 'sb_publishable_PQepCXZfHgS70HykiooqhA_mCiuG283';
const CLE_REGLAGE = 'destino.stats', CLE_PARTIE = 'destino.partie';
const PAUSE_TOUS = 5; // un point d'étape au plus tous les 5 ans de jeu quand le joueur quitte l'onglet
const INACTIF = 3 * 60e3; // au-delà de 3 minutes sans clic, le temps ne compte plus comme du jeu

const lit = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const ecrit = (k, v) => { try { localStorage.setItem(k, v); } catch { /* stockage indisponible */ } };

// Activé par défaut, sauf si le joueur l'a coupé ou si son navigateur demande à ne pas être suivi
export const statsActives = () => { const r = lit(CLE_REGLAGE); return r ? r === '1' : navigator.doNotTrack !== '1'; };
export function basculerStats() { ecrit(CLE_REGLAGE, statsActives() ? '0' : '1'); return statsActives(); }
// Seul le vrai site envoie (pas le serveur de développement ni les captures), sauf demande explicite pour tester
const envoiPossible = () => statsActives() && (location.hostname === 'destinolife.github.io' || lit('destino.stats.dev') === '1');

// Suivi local de la partie en cours (jamais dans la sauvegarde) : numéro, temps de jeu, onglets ouverts, activités faites
let P = null, dernier = 0;
const cle = (S) => `${S.gen}|${S.birthT}|${S.id.prenom}|${S.id.nom}`;
const numero = () => (crypto.randomUUID?.() || Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 10)).join('')).replace(/-/g, '').slice(0, 32);
function partie(S) {
  const k = cle(S);
  if (P?.cle === k) return P;
  try { P = JSON.parse(lit(CLE_PARTIE)); } catch { P = null; }
  if (P?.cle !== k) P = { cle: k, id: numero(), ms: 0, fin: false, ageEnvoi: -99, onglets: {}, acts: {} };
  return P;
}
const garde = () => P && ecrit(CLE_PARTIE, JSON.stringify(P));

// À chaque action du joueur : le temps passé depuis la précédente compte, s'il est resté actif
export function noteAction(S, a, v) {
  if (!S || !statsActives()) return;
  const p = partie(S), t = Date.now();
  if (dernier && t - dernier < INACTIF) p.ms += t - dernier;
  dernier = t;
  const n = (o, x) => { if (typeof x === 'string' && x.length <= 40 && (x in o || Object.keys(o).length < 120)) o[x] = (o[x] || 0) + 1; };
  if (a === 'tab' && v) n(p.onglets, v);
  else if (a === 'act' && v) n(p.acts, v);
}

function resume(S, x) {
  const st = S.stats || {}, cr = Object.entries(S.cpt || {}).filter(([k]) => k.startsWith('cr_')).reduce((n, [, v]) => n + v, 0);
  return {
    genre: S.id.genre, origine: S.id.origine, statut: S.id.statut, milieu: S.milieu, ville: S.id.ville, talent: S.talent, traits: S.traits,
    reve: S.reve || null, defi: S.defi?.id || null, defiFini: S.defi?.fin || null,
    diplome: S.etudes?.niveau || null, niveau: S.carriere?.niveau ?? null, metiers: Object.keys(S.renoms || {}),
    logement: S.logement, prison: S.justice?.prison || 0, condamnations: S.justice?.casier?.length || 0, crimes: cr,
    stats: { bonheur: st.bonheur, sante: st.sante, intel: st.intel, charisme: st.charisme, karma: st.karma, notoriete: st.notoriete, crime: st.crime },
    image: S.rep?.profil || null, pouvoir: S.pouvoir?.type || null, enfants: x.enfants || 0,
    biens: S.biens?.length || 0, entreprises: S.business?.length || 0, followers: S.insta?.followers || 0,
    addictions: Object.keys(S.addic || {}).filter((k) => S.addic[k] > 0), ambitions: (S.amb?.fini || []).map((a) => a.id).slice(0, 20),
    scenes: Object.keys(S.seen || {}).length, onglets: P.onglets, activites: P.acts,
  };
}

// type : 'fin' (mort, une seule fois par partie) ou 'pause' (le joueur quitte l'onglet, au plus tous les 5 ans de jeu)
export function envoyerPartie(S, type, x = {}) {
  if (!S || !envoiPossible()) return;
  const p = partie(S);
  if (type === 'fin' ? p.fin : S.age < p.ageEnvoi + PAUSE_TOUS) return;
  if (type === 'fin') p.fin = true;
  p.ageEnvoi = S.age;
  garde();
  const corps = {
    partie: p.id, type, version: String(x.version || '').slice(0, 20), appareil: x.mobile ? 'mobile' : 'pc',
    age: Math.max(0, Math.min(130, S.age | 0)), gen: Math.max(1, Math.min(50, S.gen | 0)),
    annee: new Date(S.t).getFullYear() || null, cause: S.mort?.cause ? String(S.mort.cause).slice(0, 120) : null,
    metier: S.carriere?.id ? String(S.carriere.id).slice(0, 40) : null,
    argent: Math.round(Math.max(-1e12, Math.min(1e12, x.argent ?? S.money ?? 0))), duree_min: Math.min(100000, Math.round(p.ms / 60e3)),
    detail: resume(S, x),
  };
  // keepalive : l'envoi part même si l'onglet se ferme juste après
  fetch(URL_PARTIES, {
    method: 'POST', keepalive: true,
    headers: { apikey: CLE, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(corps),
  }).catch(() => { /* hors ligne : tant pis, ce n'est qu'une statistique */ });
}

// Le joueur quitte l'onglet : on garde le temps de jeu, et on envoie un point d'étape si la vie a avancé
export function quitteOnglet(S, x) {
  if (!S || !statsActives()) return;
  partie(S);
  garde();
  if (S.vivant) envoyerPartie(S, 'pause', x);
}
