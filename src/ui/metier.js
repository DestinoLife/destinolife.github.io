// « Ton métier » : échelons, renom, but d'une vie et gestes propres à la carrière. Lit l'état, n'écrit rien.
import { CAREERS } from '../data/careers.js';
import { METIERS, PALIERS, palier, roleNom } from '../data/metiers.js';
import { ACTIVITIES } from '../data/activities.js';
import { titreMetier, primeRenom } from '../engine/core.js';
import { renom } from '../engine/metiers.js';
import { POSTES, GARDES, equipier } from '../engine/police.js';
import { dossier, equipe } from '../engine/enquete.js';
import { CARACTERES, conditionsGrade, conditionsSpecialite } from '../engine/hierarchie.js';
import { SPECIALITES } from '../data/specialites.js';
import { equipeService, journalService } from '../engine/service.js';
import { esc } from './html.js';

// Police : l'affaire en cours (notes de terrain), le bilan des enquêtes et la confiance du chef
function policeHTML(S) {
  const k = S.carriere, d = dossier(S), e = k.enq, chef = equipier(S, 'chefbrigade');
  let h = '';
  if (d) h += `<p class="mt-but"><span>Affaire en cours · ${esc(d.A.type)}</span>${esc(d.A.titre)}${d.a.vus.map((v) => `<small class="mt-note">${esc(equipe(S, d.V.dit[v]))}</small>`).join('')}</p>`;
  if (e) {
    const n = (x, a, b) => `${x} ${x > 1 ? b : a}`;
    h += `<p class="mt-but"><span>Tes enquêtes</span>${[n(e.resolue, 'résolue', 'résolues'), e.classee && n(e.classee, 'classée', 'classées'), e.libre && n(e.libre, 'suspect relâché', 'suspects relâchés'), e.erreur + e.nullite && n(e.erreur + e.nullite, 'erreur', 'erreurs')].filter(Boolean).join(' · ')}</p>`;
  }
  if (chef) {
    const c = chef.conf ?? 50, T = CARACTERES[chef.trait];
    h += `<p class="mt-but"><span>Ton chef de brigade</span>${esc(chef.prenom)}${T ? `, ${esc(chef.genre === 'f' ? T.fem : T.nom)}` : ''} : ${c >= 70 ? 'te fait pleinement confiance' : c >= 50 ? 'te fait confiance' : c >= 35 ? 'attend de voir' : 'ne te fait plus confiance'}</p>`;
  }
  // Conditions visibles (§ 20.6) : rien n'est automatique, mais tout est explicite
  const liste = (cs) => cs.map((x) => `<small class="mt-note ${x.ok ? 'ok' : ''}">${x.ok ? '✓' : '·'} ${esc(x.t)}${x.besoin != null && !x.ok ? ` (${x.val}/${x.besoin})` : ''}</small>`).join('');
  // L'équipe et sa mémoire (§ 20.8)
  const eqp = equipeService(S).filter((r) => r.role && r.role !== 'chefbrigade');
  if (eqp.length) h += `<p class="mt-but"><span>Ton équipe</span>${eqp.map((r) => `<small class="mt-note ${r.rel >= 70 ? 'ok' : ''}">${esc(r.prenom)}, ${esc((roleNom(r) || '').replace(/^./, (c) => c.toLowerCase()))}${r.proche ? (r.genre === 'f' ? ' · amie proche' : ' · ami proche') : ''}${r.blesse ? ' · en arrêt' : ''}${r.rel < 30 ? ' · en froid' : ''}</small>`).join('')}</p>`;
  const jr = journalService(S);
  if (jr.length) h += `<p class="mt-but"><span>La vie du service</span>${jr.slice().reverse().map((x) => `<small class="mt-note">${esc(x.t)}</small>`).join('')}</p>`;
  if (k.spe) h += `<p class="mt-but"><span>Spécialité</span>${esc(SPECIALITES[k.spe].nom)}</p>`;
  const g = conditionsGrade(S);
  if (g) h += `<p class="mt-but"><span>Grade suivant, proposé par ton chef à l’entretien</span>${esc(g.grade)}${liste(g.conds)}</p>`;
  if (!k.spe) h += `<p class="mt-but"><span>Spécialités</span>${Object.entries(SPECIALITES).map(([id, sp]) => `<small class="mt-note"><b>${esc(sp.nom)}</b></small>${liste(conditionsSpecialite(S, id))}`).join('')}</p>`;
  return h;
}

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
    ${k.poste ? policeHTML(S) : ''}
    <p class="mt-but"><span>Le but d’une vie</span>${esc(M.but)}</p>
    <div class="acts">${ACTIVITIES.filter((a) => a.metier === k.id).map((a) => actCard(a)).join('')}</div></section>`;
}
