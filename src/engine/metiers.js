// Vie de métier : renom par carrière (s.renoms), gestes propres au métier, événements et consécration.
import { chance, clamp, pick, rnd } from './rng.js';
import { addLog, career, registerFx } from './core.js';
import { METIERS } from '../data/metiers.js';
import { EVENTS_METIER } from '../data/metiers-evenements.js';

const CRIME = (s) => career(s)?.cat === 'crime';
export const renom = (s) => (s.carriere ? Math.round(s.renoms?.[s.carriere.id] || 0) : 0);

/** Plafond de renom : on ne devient pas une légende en restant tout en bas de l'échelle. */
export const plafondRenom = (s) => { const max = career(s).niveaux.length - 1; return Math.min(100, Math.round(55 + (45 * s.carriere.niveau) / Math.max(1, max - 1))); };

export function gagnerRenom(s, v) {
  if (!s.carriere || !METIERS[s.carriere.id]) return;
  s.renoms ??= {};
  const n = s.renoms[s.carriere.id] || 0;
  // Plus le nom est grand, plus chaque pas coûte ; le plafond ne fait jamais perdre ce qui est acquis
  s.renoms[s.carriere.id] = clamp(v > 0 ? Math.max(n, Math.min(plafondRenom(s), n + v * (1 - n / 125))) : n + v);
}

/** Chance de réussir un geste : base, compétence utile, renom déjà acquis, performance. */
export const chanceGeste = (s, g) => Math.min(0.95, Math.max(0.1, g.p + ((s.stats[g.stat] || 0) - 50) / 200 + renom(s) / 500 + ((s.carriere?.perf ?? 50) - 50) / 500));

export function faireGeste(s, g) {
  s.annee.metier ??= {};
  s.annee.metier[g.id] = 1;
  const bon = chance(chanceGeste(s, g));
  gagnerRenom(s, bon ? rnd(3, 6) : -rnd(0, 3));
  if (bon && career(s).cat === 'artiste') s.annee.scene = 1; // une année active : le public n'oublie pas
  const fx = { ...(bon ? g.ok : g.ko) };
  if (bon) fx.perf = (fx.perf || 0) + 4;
  return { fx, r: bon ? g.r : g.rko, good: bon };
}

/** Chaque année dans le métier : l'ancienneté construit le nom, le métier apporte ses propres histoires. */
export function metierTick(s) {
  const k = s.carriere;
  if (!k || !METIERS[k.id] || s.justice.prison > 0) return;
  gagnerRenom(s, clamp((k.perf - 50) / 20, -1.5, 1.5) + Math.min(0.8, k.niveau * 0.2));
  const legende = CRIME(s) ? 'mt_legende_rue' : 'mt_legende';
  if (renom(s) >= 99 && !(s.mem?.legendes || []).includes(k.id)) {
    ((s.mem ??= {}).legendes ??= []).push(k.id);
    s.queue.push(legende);
  } else if (chance(0.28)) {
    const L = EVENTS_METIER.filter((e) => !e.forced && e.cond(s) && (!e.once || !s.seen[e.id]) && s.age - (s.lastSeen[e.id] ?? -99) >= 15);
    if (L.length) s.queue.push(pick(L).id);
  }
}

registerFx('renom', (s, v) => gagnerRenom(s, v));
registerFx('legende', (s) => addLog(s, `Consécration : « ${METIERS[s.carriere?.id]?.but || 'une vie de travail'} ».`));
