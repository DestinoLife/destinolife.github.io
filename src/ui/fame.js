// v0.14 : carte « Contrat et entourage » des artistes et sportifs (contrat, agent, sponsors, palmarès).
import { euros } from '../engine/rng.js';
import { CAREERS } from '../data/careers.js';
import { AGENTS, EMPLOYEURS_ENT } from '../data/fame.js';
import { estEnt, agentsDispo, repMilieu } from '../engine/fame.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function entHTML(S) {
  if (!estEnt(S) || !S.ent) return '';
  const k = S.carriere, c = S.ent.contrat, ag = S.ent.agent ? AGENTS[S.ent.agent.tier] : null;
  const E = EMPLOYEURS_ENT[k.id];
  const grille = CAREERS[k.id].niveaux[k.niveau][1];
  const rows = c
    ? [[E.nom, esc(c.nom)], ['Contrat', `${c.reste} an${c.reste > 1 ? 's' : ''} restant${c.reste > 1 ? 's' : ''}`], ['Rémunération', `${euros(grille * c.mult)} / mois avant commission`]]
    : [['Contrat', 'Aucun · cachets irréguliers']];
  if (ag) rows.push(['Agent', `${esc(S.ent.agent.nom)} · ${ag.nom.toLowerCase()} · ${Math.round(ag.commission * 100)} %`]);
  rows.push(['Réputation dans le milieu', `${repMilieu(S)} / 100`]);
  const agents = ag
    ? `<button class="btn sm" data-a="agentoff">Se séparer de ${esc(S.ent.agent.nom)}</button>`
    : `<div class="list">${agentsDispo(S).map((a) => `<div class="li"><div class="grow"><b>${a.nom}</b><small>${Math.round(a.commission * 100)} % de commission · prochains contrats +${Math.round(a.bonus * 100)} % · plus d’offres${a.ok ? '' : ` · ${esc(a.raison)}`}</small></div><button class="btn sm ${a.ok ? '' : 'off'}" data-a="agent" data-v="${a.tier}" ${a.ok ? '' : 'disabled'}>Engager</button></div>`).join('')}</div>`;
  const sp = S.ent.sponsors.length ? `<div class="list">${S.ent.sponsors.map((x) => `<div class="li"><div class="grow"><b>${esc(x.marque)}</b><small>${euros(x.montant)} par an · ${x.reste} an${x.reste > 1 ? 's' : ''} restant${x.reste > 1 ? 's' : ''}</small></div></div>`).join('')}</div>` : '<div class="note">Aucun sponsor. Les marques viennent quand ta notoriété et ton image sont bonnes.</div>';
  const pal = S.ent.palmares.length ? `<div class="list">${S.ent.palmares.slice(-8).reverse().map((t) => `<div class="li"><div class="grow"><b>🏆 ${esc(t.titre)}</b><small>${t.age} ans</small></div></div>`).join('')}</div>` : '<div class="note">Pas encore de trophée. Les bonnes saisons et les finales en rapportent.</div>';
  return `<div class="sec"><h3>Contrat et entourage</h3><dl class="kv">${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>
    <div class="sec"><h3>${ag ? 'Ton agent' : 'Engager un agent'}</h3>${agents}</div>
    <div class="sec"><h3>Sponsors</h3>${sp}</div>
    <div class="sec"><h3>Palmarès${S.ent.palmares.length ? ` (${S.ent.palmares.length})` : ''}</h3>${pal}</div>`;
}
