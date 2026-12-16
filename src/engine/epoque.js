// v0.16 « Historical Life » : l'année en cours vient de l'horloge de la partie (s.t), donc les anciennes
// sauvegardes restent cohérentes sans migration. Ce module dit ce qui existe à une date donnée.
import { addLog } from './core.js';
import { DEPUIS, ERES, HISTOIRE, ANNEE_ACTUELLE } from '../data/epoques.js';

export const anneeDe = (s) => new Date(s.t).getUTCFullYear();
export const anneeNaissance = (s) => (s.birthT != null ? new Date(s.birthT).getUTCFullYear() : anneeDe(s) - s.age);

// Un métier, une activité, une application ou un événement existe-t-il déjà ?
export function existe(s, type, id) {
  const d = DEPUIS[type]?.[id];
  return !d || anneeDe(s) >= d;
}
export const depuis = (type, id) => DEPUIS[type]?.[id] || null;

export const ereDe = (s) => {
  const a = anneeDe(s);
  return ERES.find((e) => a <= e.jusqua) || ERES[ERES.length - 1];
};

// Chaque anniversaire : les repères historiques de l'année écoulée, et leur effet sur l'économie
export function histoireTick(s) {
  const a = anneeDe(s);
  if (a > ANNEE_ACTUELLE + 1) return;
  s.histo ??= { vu: a - 1 };
  for (const [an, txt, phase] of HISTOIRE) {
    if (an <= s.histo.vu || an > a) continue;
    if (s.age >= 6) addLog(s, `📰 ${an} · ${txt}`);
    if (phase && s.eco) { s.eco.phase = phase; s.eco.ans = 0; s.eco.duree = 2; }
  }
  s.histo.vu = a;
}
