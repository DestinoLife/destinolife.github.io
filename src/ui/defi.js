// Défi de la semaine : carte de l'écran titre, suivi dans l'onglet Vie, résultat en fin de vie.
// Les résultats restent sur l'appareil (localStorage), jamais envoyés nulle part.
import { icon } from './icons.js';
import { esc } from './html.js';
import { ans } from '../engine/rng.js';
import { DEFI, defiDeLaSemaine, semaine, joursRestants } from '../data/defis.js';
import { etatDefi } from '../engine/defis.js';

const CLE = 'destino-defis';
export const lireDefis = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } };

/** Retient le résultat d'une vie (le meilleur de la semaine) ; renvoie true si c'est nouveau pour cette vie. */
export function noterDefi(S) {
  const fin = etatDefi(S);
  if (!fin) return false;
  const R = lireDefis(), k = String(S.defi.sem), vie = S.birthT, avant = R[k];
  if (avant?.vies?.includes(vie)) return false;
  const mieux = !avant || (fin === 'ok' && (avant.fin !== 'ok' || S.defi.age < avant.age));
  R[k] = { ...(mieux ? { id: S.defi.id, fin, age: S.defi.age ?? S.age } : avant), essais: (avant?.essais || 0) + 1, vies: [...(avant?.vies || []), vie].slice(-20) };
  try { localStorage.setItem(CLE, JSON.stringify(R)); } catch { /* stockage plein ou interdit : tant pis */ }
  return true;
}

const statut = (r) => (!r ? '' : r.fin === 'ok' ? `Réussi à ${ans(r.age)}` : `${r.essais} essai${r.essais > 1 ? 's' : ''}, pas encore réussi`);

export function defiCarteHTML(t) {
  const d = defiDeLaSemaine(t), j = joursRestants(t), r = lireDefis()[semaine(t)];
  return `<button class="t-defi ${r?.fin === 'ok' ? 'ok' : ''}" data-a="defi" aria-label="Défi de la semaine : ${esc(d.titre)}. ${esc(d.txt)}">
    <small>${icon('flag', 14)} Défi de la semaine · encore ${j} jour${j > 1 ? 's' : ''}</small>
    <b>${esc(d.titre)}</b><span>${esc(d.txt)}</span>${r ? `<em>${statut(r)}</em>` : ''}</button>`;
}

/** Section de l'onglet Vie : l'objectif, où tu en es, l'âge limite. */
export function defiSecHTML(S) {
  const D = S.defi && DEFI[S.defi.id];
  if (!D) return '';
  const fin = etatDefi(S);
  const ou = fin === 'ok' ? `Réussi à ${ans(S.defi.age)}. Bravo.` : fin === 'rate' ? 'Raté pour cette fois. Retente-le depuis l’écran titre.' : [D.prog?.(S), `Il te reste ${ans(Math.max(0, D.limite - S.age))}.`].filter(Boolean).join(' · ');
  return `<div class="sec defi-sec ${fin || ''}"><h3>${icon('flag', 15)} Défi de la semaine</h3><b>${esc(D.titre)}</b><p>${esc(D.txt)}</p><small>${esc(ou)}</small></div>`;
}

/** Ligne de l'écran de fin et phrase à partager. */
export function defiFin(S) {
  const D = S.defi && DEFI[S.defi.id], fin = etatDefi(S);
  if (!D || !fin) return null;
  return { ok: fin === 'ok', titre: D.titre, txt: fin === 'ok' ? `Défi de la semaine réussi à ${ans(S.defi.age)} : ${D.titre}.` : `Défi de la semaine raté : ${D.titre}.` };
}
