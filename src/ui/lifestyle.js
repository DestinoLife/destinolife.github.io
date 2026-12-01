// v0.17 : loisirs (onglet Activités), véhicules, permis et aménagement (onglet Biens).
import { euros } from '../engine/rng.js';
import { LOISIRS, MAX_LOISIRS, PERMIS, CONFORT } from '../data/lifestyle.js';
import { loisirDispo, niveauLoisir, vehicules, confortNiv } from '../engine/lifestyle.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function loisirsHTML(S) {
  if (S.age < 6 || !S.loisirs) return '';
  const act = S.loisirs.act;
  const actifs = act.map((id) => `<div class="li"><div class="grow"><b>${LOISIRS[id].nom}</b><small>${niveauLoisir(S, id)} · ${S.loisirs.ans[id] || 0} an${(S.loisirs.ans[id] || 0) > 1 ? 's' : ''} de pratique${S.age >= 18 && LOISIRS[id].cout ? ` · ${euros(LOISIRS[id].cout)}/an` : ''}</small></div><button class="btn sm" data-a="loisir" data-v="${id}">Arrêter</button></div>`).join('');
  const dispo = Object.entries(LOISIRS).filter(([id]) => !act.includes(id) && loisirDispo(S, id));
  const chips = act.length < MAX_LOISIRS ? `<div class="chips">${dispo.map(([id, L]) => `<button class="chip" data-a="loisir" data-v="${id}" title="${esc(L.desc)}">${L.nom}</button>`).join('')}</div>` : '';
  return `<div class="sec"><h3>Loisirs</h3>${actifs ? `<div class="list">${actifs}</div>` : '<div class="note">Un loisir pratiqué chaque année rend heureux, fait progresser et fait rencontrer du monde.</div>'}${chips ? `<div class="sub-h">${act.length ? 'Ajouter un loisir' : `Choisir jusqu’à ${MAX_LOISIRS} loisirs`}</div>${chips}` : ''}</div>`;
}

export function vehiculesHTML(S) {
  if (S.age < 14) return '';
  const vs = vehicules(S);
  const permis = S.permis ? '<span style="color:var(--good)">Permis B obtenu</span>' : S.age >= PERMIS.age ? `<button class="btn sm" data-a="permis">Passer le permis · ${euros(PERMIS.prix)} et 1 énergie</button>` : `Permis possible à ${PERMIS.age} ans`;
  const liste = vs.length ? `<div class="list">${vs.map((v) => `<div class="li"><div class="grow"><b>${esc(v.nom)}</b><small>Assurance, carburant et entretien : ${euros(v.cout)}/an</small></div></div>`).join('')}</div>` : '<div class="note">Aucun véhicule. Vélos, deux-roues et voitures s’achètent dans la boutique de biens.</div>';
  return `<div class="sec"><h3>Véhicules</h3><dl class="kv"><dt>Permis de conduire</dt><dd>${permis}</dd></dl>${liste}</div>`;
}

export function confortHTML(S) {
  if (S.age < 18 || S.chezParents || ['rue', 'bidonville', 'foyer'].includes(S.logement)) return '';
  const n = confortNiv(S), next = CONFORT[n + 1];
  return `<dl class="kv" style="margin-top:8px"><dt>Intérieur</dt><dd>${CONFORT[n].nom}</dd></dl>${next ? `<button class="btn sm" data-a="amenager" style="margin-top:6px">Aménager : ${next.nom.split(' :')[0]} · ${euros(next.prix)}</button>` : ''}`;
}
