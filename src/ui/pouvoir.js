// Panneau de pouvoir : mairie, présidence ou régime. Lit l'état ; les actions passent par handle().
import { icon } from './icons.js';
import { esc } from './html.js';
import { ans } from '../engine/rng.js';
import { RIVAUX, STRATEGIES } from '../data/pouvoir.js';
import { comptes, taxesDe, budgetsDe, projetsDe, decisionsDe, projetOk, decisionOk, argentPublic, rival, forceDe, chanceVote, DIPLO, palierDe } from '../engine/pouvoir.js';

const TITRE = { ville: (p) => `Mairie de ${p.nom}`, pays: () => 'Présidence de la République', regime: (p) => `Palais de ${p.nom}` };
const jauge = (nom, v, c) => `<div class="gv-j"><span>${nom}</span><b>${Math.round(v)}</b><div class="mini-bar"><i style="width:${Math.max(2, v)}%;background:${c || (v > 60 ? 'var(--good)' : v > 33 ? 'var(--warn)' : 'var(--bad)')}"></i></div></div>`;
const nb = (n) => String(n).replace('.', ',');
const points = (p) => `<span class="gv-dec" aria-label="${p.dec} décisions restantes">${[0, 1, 2].map((i) => `<i class="${i < p.dec ? 'on' : ''}"></i>`).join('')}<small>${p.dec ? `${p.dec} décision${p.dec > 1 ? 's' : ''} cette année` : 'Plus de décision cette année'}</small></span>`;

/** Carte d'entrée dans l'onglet Carrière. */
export function carteGouverner(S) {
  const p = S.pouvoir;
  if (!p) return '';
  return `<button class="gv-carte" data-a="gv" data-v="bilan">${icon('flag', 22)}<span><b>Gouverner</b><small>${esc(TITRE[p.type](p))} · popularité ${Math.round(p.pop)} % · ${p.guerre ? `en guerre contre ${esc(rival(p.guerre.id).court)}` : points2(p)}</small></span>${icon('chevron', 18)}</button>`;
}
const points2 = (p) => (p.dec ? `${p.dec} décision${p.dec > 1 ? 's' : ''} à prendre` : 'année bouclée');

function lignesComptes(p) {
  const c = comptes(p), l = (n, v, s = 1) => (Math.round(v) ? `<dt>${n}</dt><dd class="${s < 0 ? 'moins' : ''}">${s < 0 ? '−' : '+'}${argentPublic(p, Math.abs(v))}</dd>` : '');
  return `<dl class="kv gv-comptes">${l('Impôts', c.impots)}${l('Investisseurs étrangers', c.investisseurs)}${l('Rentes des grands projets', c.rentes)}${l('Services publics', c.services, -1)}${l('Intérêts de la dette', c.interets, -1)}${l('Effort de guerre', c.guerre, -1)}<dt><b>Solde prévu</b></dt><dd class="${c.solde < 0 ? 'moins' : 'plus'}"><b>${c.solde < 0 ? '' : '+'}${argentPublic(p, c.solde)}</b></dd></dl>`;
}
function bilan(S, p) {
  const cinq = p.projets.filter((x) => x.reste > 0);
  return `<div class="gv-grille">${jauge('Popularité', p.pop)}${jauge('Économie', p.eco)}${jauge('Sécurité', p.secu)}${jauge('Attractivité', p.attrait)}${p.type === 'ville' ? '' : jauge('Armée', p.armee)}${p.type === 'regime' ? jauge('Loyauté de l’armée', p.loyaute) : ''}${p.type !== 'ville' && p.aut > 0 ? jauge('Autorité', p.aut, '#b4502f') : ''}${p.sanctions > 0 ? jauge('Sanctions', p.sanctions, '#f2604f') : ''}</div>
    <div class="gv-deux"><section><h4>Les comptes</h4>${lignesComptes(p)}</section>
    <section><h4>Situation</h4><dl class="kv">${palierDe(p) ? `<dt>Régime</dt><dd title="${esc(palierDe(p).txt)}">${palierDe(p).nom}</dd>` : ''}<dt>Trésor</dt><dd>${argentPublic(p, p.tresor)}</dd><dt>Dette</dt><dd>${argentPublic(p, p.dette)}</dd>${p.type === 'regime' ? `<dt>Au pouvoir depuis</dt><dd>${ans(p.ans)}</dd>` : `<dt>Prochaine élection</dt><dd>${p.mandat > 0 ? `dans ${ans(p.mandat)}` : 'cette année'}</dd>`}${p.conquetes.length ? `<dt>Conquêtes</dt><dd>${p.conquetes.map((i) => rival(i).court).join(', ')}</dd>` : ''}</dl>
    ${cinq.length ? `<h4>Chantiers</h4>${cinq.map((x) => { const d = projetsDe(p).find((y) => y.id === x.id); return `<div class="gv-ch"><span>${d.nom}</span><small>${ans(x.reste)}</small><div class="mini-bar"><i style="width:${Math.max(6, (1 - x.reste / d.ans) * 100)}%"></i></div></div>`; }).join('')}` : ''}</section></div>
    ${p.hist.length ? `<h4>Chronique</h4><ul class="gv-hist">${p.hist.slice(-6).reverse().map((h) => `<li><b>${ans(h.age)}</b> ${esc(h.txt)}</li>`).join('')}</ul>` : ''}`;
}
function curseur(p, o, type) {
  const v = p[type][o.id], t = type === 'taxes';
  return `<label class="gv-cur"><span><b>${o.nom}</b><output>${t ? `${nb(v)} ${o.unite}` : `${v} / 10`}</output></span>${o.desc ? `<small>${o.desc}</small>` : ''}<input type="range" data-gv="${type}" data-id="${o.id}" data-u="${t ? o.unite : '/ 10'}" min="${t ? o.min : 0}" max="${t ? o.max : 10}" step="${o.pas || 1}" value="${v}" aria-label="${o.nom}"></label>`;
}
const argentOnglet = (S, p) => `<div class="gv-deux"><section><h4>Impôts</h4>${taxesDe(p).map((t) => curseur(p, t, 'taxes')).join('')}${taxesDe(p).every((t) => p.taxes[t.id] === 0) ? '<p class="gv-note">Zéro impôt. Les fortunes du monde entier regardent ton numéro de téléphone. À toi de trouver d’autres recettes.</p>' : ''}</section>
  <section><h4>Dépenses</h4>${budgetsDe(p).map((b) => curseur(p, b, 'budgets')).join('')}</section></div><h4>Ce que ça donne par an</h4>${lignesComptes(p)}`;
function projets(S, p) {
  const eff = (d) => [['pop', 'popularité'], ['eco', 'économie'], ['attrait', 'attractivité'], ['secu', 'sécurité']].filter(([k]) => d[k]).map(([k, n]) => `${n} ${d[k] > 0 ? '+' : '−'}${Math.abs(d[k])}`).concat(d.gain ? [`rente +${Math.round(d.gain * 100)} %`] : []).join(' · ');
  const carte = (d) => {
    const x = p.projets.find((y) => y.id === d.id), ok = projetOk(p, d);
    return `<div class="gv-proj ${x ? (x.reste > 0 ? 'encours' : 'fini') : ok === true ? '' : 'non'}"><b>${d.nom}</b><p>${d.desc}</p><small>${eff(d)}</small>${x ? `<em>${x.reste > 0 ? `Livraison dans ${ans(x.reste)}` : 'Livré'}</em>` : `<button class="btn sm ${ok === true ? 'primary' : 'off'}" data-a="gvproj" data-v="${d.id}" ${ok === true ? '' : 'disabled'}>${ok === true ? `Lancer · ${argentPublic(p, d.cout)}` : `${argentPublic(p, d.cout)} · ${ok}`}</button>`}</div>`;
  };
  const L = projetsDe(p);
  return `<h4>La cité du futur</h4><p class="gv-note">Enchaîne ces projets et fais grimper l’attractivité : des rentes remplacent les impôts.</p><div class="gv-projs">${L.filter((d) => d.dubai).map(carte).join('')}</div><h4>Pour les habitants</h4><div class="gv-projs">${L.filter((d) => !d.dubai).map(carte).join('')}</div>`;
}
function decisions(S, p) {
  const L = decisionsDe(p), carte = (d) => {
    const ok = decisionOk(p, d);
    return `<button class="act ${ok === true ? '' : 'off'}" data-a="gvdec" data-v="${d.id}" ${ok === true ? '' : 'disabled'}><span class="n">${d.nom}</span><span class="d">${d.desc}</span><span class="m">${ok === true ? (d.cout ? argentPublic(p, d.cout) : d.tresor ? `+${argentPublic(p, d.tresor)}` : 'Sans frais') : ok}</span></button>`;
  };
  const dur = p.type === 'pays' ? L.filter((d) => d.min || d.aut > 0) : [];
  return `<div class="acts">${L.filter((d) => !dur.includes(d)).map(carte).join('')}</div>${dur.length ? `<h4>Pente autoritaire</h4><div class="gv-aut"><div class="mini-bar"><i style="width:${p.aut}%;background:#b4502f"></i></div><span>${Math.round(p.aut)} / 100 · ${palierDe(p)?.nom || ''}</span></div><p class="gv-note">${palierDe(p)?.txt || ''} À 75, tu peux prendre les pleins pouvoirs. Chaque pas peut aussi mettre le pays dans la rue.</p><div class="acts">${dur.map(carte).join('')}</div>` : ''}`;
}
function monde(S, p) {
  const g = p.guerre;
  if (g) {
    const r = rival(g.id);
    return `<div class="gv-guerre"><h4>Guerre contre ${r.nom}</h4><div class="gv-front" role="img" aria-label="Front : ${Math.round(g.front)} sur 100"><i style="transform:scaleX(${g.front / 100})"></i><b style="left:${Math.min(96, Math.max(4, g.front))}%"></b></div><div class="gv-camps"><span>Ta capitale</span><span>${r.court}</span></div>
      <div class="gv-grille">${jauge('Moral des troupes', g.moral)}${jauge('Ton armée', p.armee)}${jauge('Armée ennemie', forceDe(p, r), '#f2604f')}</div><p class="gv-note">${g.ans ? `${ans(g.ans)} de guerre · ` : ''}${g.pertes.toLocaleString('fr-FR')} soldats perdus · trésor ${argentPublic(p, p.tresor)}</p>
      <div class="acts">${STRATEGIES.map((x) => { const ok = p.dec > 0 && p.tresor >= x.cout; return `<button class="act ${ok ? '' : 'off'}" data-a="gvfront" data-v="${x.id}" ${ok ? '' : 'disabled'}><span class="n">${x.nom}</span><span class="d">${x.desc}</span><span class="m">${x.cout ? argentPublic(p, x.cout) : 'Sans frais'}</span></button>`; }).join('')}</div></div>`;
  }
  return `<div class="gv-pays">${RIVAUX.filter((r) => r.court !== p.nom).map((r) => {
    const pris = p.conquetes.includes(r.id), rel = p.rel[r.id], f = forceDe(p, r);
    return `<div class="gv-p"><div><b>${r.court}</b><small>${r.desc} ${r.atout}.</small></div>${pris ? '<em>Annexé</em>' : `<div class="gv-grille">${jauge('Relations', rel)}${jauge('Armée', f, '#f2604f')}</div><div class="rel-acts">${DIPLO.map((d) => { const non = p.dec <= 0 || (d.id === 'commerce' && (rel < 55 || p.accords?.includes(r.id))); return `<button class="btn sm ${d.id === 'guerre' ? 'danger' : ''} ${non ? 'off' : ''}" data-a="gvdip" data-v="${r.id}" data-x="${d.id}" title="${d.desc}" ${non ? 'disabled' : ''}>${d.nom}${d.id === 'guerre' && p.type === 'pays' ? ` (vote : ${Math.round(chanceVote(p, r.id) * 100)} %)` : ''}</button>`; }).join('')}</div>`}</div>`;
  }).join('')}</div>`;
}
const ONGLETS = [['bilan', 'Bilan'], ['argent', 'Impôts et budget'], ['projets', 'Projets'], ['decisions', 'Décisions'], ['monde', 'Monde']];
export function pouvoirHTML(S, o) {
  const p = S.pouvoir;
  if (!p) return '';
  const L = ONGLETS.filter(([k]) => k !== 'monde' || p.type !== 'ville'), v = L.some(([k]) => k === o.v) ? o.v : 'bilan';
  const corps = { bilan, argent: argentOnglet, projets, decisions, monde }[v](S, p);
  return `<div class="gv-wrap" data-a="closeov"><section class="gv" data-stop role="dialog" aria-label="${esc(TITRE[p.type](p))}"><header><div><h2>${esc(TITRE[p.type](p))}</h2>${points(p)}</div><button class="close" data-a="closeov" aria-label="Fermer">${icon('x', 18)}</button></header>
    <nav class="gv-on">${L.map(([k, n]) => `<button class="${k === v ? 'on' : ''}" data-a="gv" data-v="${k}">${k === 'monde' && p.guerre ? 'Guerre' : n}</button>`).join('')}</nav><div class="gv-corps">${corps}</div></section></div>`;
}
