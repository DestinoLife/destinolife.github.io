// Défi de la semaine : suivi dans la vie (vérifié à chaque anniversaire). La vie garde { id, sem, fin, age }.
import { DEFI } from '../data/defis.js';
import { addLog } from './core.js';
import { ans } from './rng.js';

export function defiTick(s) {
  const d = s.defi, D = d && DEFI[d.id];
  if (!D || d.fin) return;
  const finir = (fin, txt) => { d.fin = fin; d.age = s.age; addLog(s, txt); };
  if (D.perdu?.(s)) return finir('rate', `Défi de la semaine perdu : « ${D.titre} ».`);
  if (D.ok(s)) return finir('ok', `Défi de la semaine réussi à ${ans(s.age)} : « ${D.titre} » !`);
  if (s.age >= D.limite) finir('rate', `Défi de la semaine raté : « ${D.titre} », le temps est écoulé.`);
}

/** Où en est le défi : 'ok', 'rate' (une vie finie avant l'objectif compte comme ratée) ou null (en cours). */
export const etatDefi = (s) => (!s.defi || !DEFI[s.defi.id] ? null : s.defi.fin || (s.vivant ? null : 'rate'));

export const defiValide = (d) => d == null || (typeof d === 'object' && Object.hasOwn(DEFI, d.id) && Number.isInteger(d.sem) && [undefined, null, 'ok', 'rate'].includes(d.fin));
