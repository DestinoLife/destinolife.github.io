// « Ton métier » : échelons, renom, but d'une vie et gestes propres à la carrière. Lit l'état, n'écrit rien.
import { CAREERS } from '../data/careers.js';
import { METIERS, PALIERS, palier } from '../data/metiers.js';
import { ACTIVITIES } from '../data/activities.js';
import { titreMetier, primeRenom } from '../engine/core.js';
import { renom } from '../engine/metiers.js';
import { POSTES, GARDES } from '../engine/police.js';
import { esc } from './html.js';

export function metierHTML(S, actCard) {
  const k = S.carriere, M = k && METIERS[k.id];
  if (!M) return '';
  // École de police : un an de formation avant le premier poste
  if (k.ecole) return `<section class="sec mt"><h3>Ton métier</h3>
    <p class="mt-but"><span>École de police</span>Un an de formation : tir, procédure pénale, gestes d’intervention. Ton classement de sortie décidera de ton affectation.${k.garde ? ` Les enfants sont gardés par ${esc(GARDES[k.garde])}.` : ''}</p>
    <small>${esc(k.emp?.nom || 'École de police')} · élève payé${S.id.genre === 'f' ? 'e' : ''}, pas d’autre emploi possible cette année.</small></section>`;
  const n = renom(S), niveaux = CAREERS[k.id].niveaux, suite = PALIERS.find(([x]) => n < x), prime = Math.round((primeRenom(S) - 1) * 100);
  const marches = niveaux.map((_, i) => `<li class="${i < k.niveau ? 'fait' : i === k.niveau ? 'ici' : ''}"${i === k.niveau ? ' aria-current="step"' : ''}>${esc(titreMetier(k.id, i, S.id.genre))}</li>`).join('');
  return `<section class="sec mt"><h3>Ton métier</h3>
    <ol class="mt-marches" aria-label="Échelons">${marches}</ol>
    <div class="mt-renom"><div class="mt-tete"><b>${esc(palier(n))}</b><span>Renom ${n} / 100</span></div>
      <div class="mini-bar"><i style="width:${Math.max(2, n)}%"></i></div>
      <small>${suite ? `Prochain palier : ${esc(suite[1].toLowerCase())}, à ${suite[0]}.` : 'Tu es au sommet.'}${prime ? ` Ton nom te rapporte +${prime}\u00a0% de salaire.` : ''}</small></div>
    ${k.poste && POSTES[k.poste] ? `<p class="mt-but"><span>Affectation</span>${esc(k.emp?.nom || POSTES[k.poste].nom)}</p>` : ''}
    <p class="mt-but"><span>Le but d’une vie</span>${esc(M.but)}</p>
    <div class="acts">${ACTIVITIES.filter((a) => a.metier === k.id).map((a) => actCard(a)).join('')}</div></section>`;
}
