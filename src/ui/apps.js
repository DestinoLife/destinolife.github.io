// v0.15 « Digital Life » : applications du téléphone. Elles lisent l'état et réutilisent les actions
// existantes (move, buy, credit, buyasset, apply, act, livret…) : aucune règle n'est réécrite ici.
import { feminin } from '../data/metiers.js';
import { icon } from './icons.js';
import { euros } from '../engine/rng.js';
import { ASSETS } from '../engine/economy.js';
import { housingOptions, inPrison } from '../engine/flow.js';
import { symptoms, ADDICTIONS } from '../engine/life2.js';
import { CAREERS, canApply } from '../data/careers.js';
import { HOUSING } from '../data/housing.js';
import { rencontresDispo } from '../engine/digital.js';
import { banqueHTML } from './bank.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const row = (titre, sous, droite = '', off = false) => `<div class="ph-row static ${off ? 'off' : ''}"><span class="grow"><b>${titre}</b><small>${sous}</small></span>${droite}</div>`;
const btn = (a, v, t, off = false, x = '') => `<button class="btn sm ${off ? 'off' : ''}" data-a="${a}" data-v="${v}"${x ? ` data-x="${x}"` : ''} ${off ? 'disabled' : ''}>${t}</button>`;

export const APPS_V15 = [
  ['banque', 'Banque', 'euro', '#4c96a6', 18],
  ['immo', 'Immo', 'home', '#e0a03c', 18],
  ['emploi', 'Emploi', 'briefcase', '#4f7f95', 14],
  ['rencontres', 'Rencontres', 'heart', '#c8452a', 18],
  ['mail', 'Mail', 'mail', '#7fb8c4', 0],
  ['sante', 'Santé', 'cross', '#d8503a', 0],
];

// ---------- Banque : le compte de l'app d'origine + épargne, crédits, assurances ----------
export function banqueAppHTML(S) {
  return `<div class="ph-pad">${banqueHTML(S) || '<p class="ph-empty">Compte bancaire à 18 ans. Pour l’instant, ton argent de poche suffit.</p>'}</div>`;
}

// ---------- Immo : logement (louer, acheter, à crédit) et investissement locatif ----------
export function immoHTML(S) {
  if (S.age < 18) return '<div class="ph-pad"><p class="ph-empty">Les annonces immobilières, ce sera à 18 ans.</p></div>';
  const creditOk = new Set(housingOptions(S, true).filter((h) => h.ok && h.achat).map((h) => h.id));
  const actuel = S.chezParents ? 'Chez tes parents' : `${HOUSING[S.logement]?.nom || '—'}${S.proprio ? ' · propriétaire' : ' · locataire'}`;
  const logements = housingOptions(S).filter((h) => h.id !== 'pays' || h.ok).map((h) => row(
    esc(h.nom),
    h.ok ? [h.loyer ? `Loyer ${euros(h.loyer)}/an` : h.achat ? '' : 'Gratuit', h.achat ? `Prix ${euros(h.achat)}` : ''].filter(Boolean).join(' · ') : esc(h.why),
    h.ok ? `<span class="ph-btns">${h.loyer || !h.achat ? btn('move', h.id, h.loyer ? 'Louer' : 'S’installer') : ''}${h.achat ? btn('buy', h.id, 'Acheter', S.money < h.achat) : ''}${h.achat && creditOk.has(h.id) ? btn('credit', `logement:${h.id}`, 'Crédit') : ''}</span>` : '',
    !h.ok,
  )).join('');
  const invest = Object.entries(ASSETS).filter(([, a]) => a.loc).map(([id, a]) => row(
    esc(a.nom), `Loyer ${euros(a.loc)}/an · tendance ${a.tend >= 0 ? '▲' : '▼'}`,
    `<span class="ph-btns">${btn('buyasset', id, euros(a.prix), S.money < a.prix)}${btn('credit', `bien:${id}`, 'Crédit')}</span>`,
  )).join('');
  const possedes = S.biens.filter((b) => ASSETS[b.id]?.loc);
  return `<div class="ph-pad"><div class="ph-card"><small>Ton logement</small><b style="font-size:20px">${esc(actuel)}</b></div>
    <p class="ph-sec">Logements</p><div class="ph-list">${logements}</div>
    <p class="ph-sec">Investir dans la pierre</p><div class="ph-list">${invest}</div>
    ${possedes.length ? `<p class="ph-sec">Tes biens locatifs</p><div class="ph-list">${possedes.map((b) => row(esc(ASSETS[b.id].nom), b.loc?.locataire ? `Loué · ${b.loc.impayes ? 'impayés en cours' : 'loyers à jour'}` : 'Vacant')).join('')}</div>` : ''}</div>`;
}

// ---------- Emploi : poste actuel, offres, raccourci vers les compétences ----------
export function emploiAppHTML(S) {
  if (inPrison(S)) return '<div class="ph-pad"><p class="ph-empty">Pas de recherche d’emploi en détention.</p></div>';
  const k = S.carriere;
  const actuel = k ? `<div class="ph-card"><small>${esc(CAREERS[k.id].nom)}</small><b style="font-size:20px">${esc(CAREERS[k.id].niveaux[k.niveau][0])}</b><span>${k.emp ? esc(k.emp.nom) + ' · ' : ''}${k.annees} an${k.annees > 1 ? 's' : ''} d’ancienneté</span></div>` : '<div class="ph-card"><small>Situation</small><b style="font-size:20px">Sans emploi</b></div>';
  if (S.age < 16) return `<div class="ph-pad">${actuel}<p class="ph-empty">Les offres d’emploi s’ouvrent à 16 ans.</p></div>`;
  const offres = Object.entries(CAREERS).filter(([, x]) => x.apply !== false).map(([id, x]) => {
    const ok = canApply(S, id);
    return { id, x, ok };
  }).sort((a, b) => (a.ok === true ? 0 : 1) - (b.ok === true ? 0 : 1));
  const html = offres.map(({ id, x, ok }) => row(esc(S.id.genre === 'f' ? feminin(x.niveaux[0][0]) : x.niveaux[0][0]), ok === true ? `${euros(x.niveaux[0][1])} / mois · ${esc(x.nom)}` : esc(ok), ok === true ? btn('apply', id, 'Postuler') : '', ok !== true)).join('');
  const n = offres.filter((o) => o.ok === true).length;
  // Artiste, sportif, élu, patron ou milieu : pas de « petites annonces » en vrac, on change de voie en connaissance de cause
  const voie = k && !['classique', 'police', 'militaire'].includes(CAREERS[k.id].cat);
  if (voie) return `<div class="ph-pad">${actuel}<p class="ph-hint" style="margin-top:0">Ta carrière continue sans passer par les offres d’emploi. Postuler ailleurs y mettrait fin.</p><details class="ph-voie"><summary class="ph-sec">Changer de voie · ${n} offre${n > 1 ? 's' : ''}</summary><div class="ph-list">${html}</div></details></div>`;
  return `<div class="ph-pad">${actuel}<p class="ph-sec">${n} offre${n > 1 ? 's' : ''} pour ton profil</p><div class="ph-list">${html}</div>
    <p class="ph-hint">Compétences, formations et études : onglet Carrière.</p></div>`;
}

// ---------- Rencontres : profils de l'année ----------
export function rencontresHTML(S) {
  if (!rencontresDispo(S)) {
    const p = S.relations.find((r) => r.vivant && (r.lien === 'partenaire' || r.lien === 'conjoint'));
    return `<div class="ph-pad"><p class="ph-empty">${p ? `Tu es en couple avec ${esc(p.prenom)}. L’application est en pause.` : 'Application réservée aux célibataires majeurs.'}</p></div>`;
  }
  const profils = S.dating?.profils || [];
  if (!profils.length) return '<div class="ph-pad"><p class="ph-empty">Plus de profils pour cette année. Reviens l’an prochain.</p></div>';
  return `<div class="ph-pad">${profils.map((p) => `<div class="ph-date">
      <div class="ph-date-h"><span class="ph-av lg">${esc(p.prenom[0])}</span><div class="grow"><b>${esc(p.prenom)}, ${p.age} ans</b><small>à ${p.app.dist} km${p.app.match ? ' · <span style="color:#c8452a">Match ♥</span>' : ''}</small></div></div>
      <p>« ${esc(p.app.bio.replace('{e}', p.genre === 'f' ? 'e' : ''))} »</p>
      <div class="ph-tags">${p.app.interets.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
      <div class="ph-btns">${p.app.match ? `${btn('dating', p.id, 'Proposer un rendez-vous · 60 €', false, 'rdv')}` : `${btn('dating', p.id, 'Passer', false, 'passer')}${btn('dating', p.id, '♥ J’aime', false, 'like')}`}</div>
    </div>`).join('')}<p class="ph-hint">Un rendez-vous coûte 1 énergie. Apparence et charisme comptent.</p></div>`;
}

// ---------- Mail : le courrier officiel de ta vie, tiré du journal ----------
const EXPEDITEURS = [
  [/impôt|fiscal|fisc|redressement/i, 'Finances publiques', '#4f7f95'],
  [/prêt|crédit|livret|découvert|agios|banque|fiché|surendett|assurance/i, 'Ta banque', '#4c96a6'],
  [/contrat signé|agent|sponsor|partenariat|transfert/i, 'Ton agent', '#e0a03c'],
  [/diplôme|bac\b|inscri|brevet|licence|master|BTS/i, 'Scolarité', '#5fa873'],
  [/embauch|promotion|rétrograd|nouveau départ|licenci|tu quittes ton poste|stage/i, 'Ressources humaines', '#7fb8c4'],
  [/tribunal|condamn|casier|amende|garde à vue|prison|juge|police/i, 'Justice', '#ff453a'],
  [/loyer|locataire|déménag|propriétaire|logement/i, 'Agence immobilière', '#e0a03c'],
  [/héritage|succession|testament|lègue/i, 'Office notarial', '#8a6a4a'],
  [/mariage|naissance|naît|décès|meurt|est mort/i, 'État civil', '#8e8e93'],
];
export function mailHTML(S) {
  const mails = [];
  for (let i = S.log.length - 1; i >= 0 && mails.length < 30; i--) {
    const l = S.log[i];
    if (/ambition|C’est décidé/i.test(l.txt)) continue;
    const e = EXPEDITEURS.find(([re]) => re.test(l.txt));
    if (e) mails.push({ de: e[1], c: e[2], txt: l.txt, age: l.age });
  }
  if (!mails.length) return '<div class="ph-pad"><p class="ph-empty">Boîte de réception vide.</p></div>';
  return `<div class="ph-list">${mails.map((m) => `<div class="ph-row static mail"><span class="ph-av" style="background:${m.c}">${esc(m.de[0])}</span><span class="grow"><b>${esc(m.de)}</b><small>${esc(m.txt)}</small></span><small class="ph-age">${m.age} ans</small></div>`).join('')}</div>`;
}

// ---------- Santé : bilan et rendez-vous (activités existantes) ----------
export function santeHTML(S) {
  const st = S.stats;
  const sy = symptoms(S);
  const add = Object.entries(S.addic || {}).filter(([, v]) => v >= 20);
  const jauge = (t, v, c) => `<div class="bar-s"><div class="t">${t}<span>${Math.round(v)}</span></div><div class="tr"><i style="width:${Math.max(2, v)}%;background:${c}"></i></div></div>`;
  const rdv = [
    ['medecin', 'Consulter un médecin', 'Bilan, traitement des symptômes', S.age >= 0],
    ['sport', 'Séance de sport', 'Forme et santé', S.age >= 12],
    ['cure', 'Cure de désintoxication', 'Pour te libérer d’une addiction', add.length > 0],
  ].filter(([, , , ok]) => ok);
  return `<div class="ph-pad"><div class="bars">${jauge('Santé', st.sante, '#d8503a')}${jauge('Forme', st.forme, '#5fa873')}${jauge('Bonheur', st.bonheur, '#ffd60a')}</div>
    <p class="ph-sec">Symptômes</p>${sy.length ? `<div class="ph-list">${sy.map((t) => row(esc(t), /stade/.test(t) ? 'Sous traitement' : 'À surveiller')).join('')}</div>` : '<p class="ph-calm">Rien à signaler.</p>'}
    ${add.length ? `<p class="ph-sec">Dépendances</p><div class="bars">${add.map(([k, v]) => jauge(ADDICTIONS[k]?.nom || k, v, '#e0a03c')).join('')}</div>` : ''}
    <p class="ph-sec">Prendre soin de toi</p><div class="ph-list">${rdv.map(([id, t, d]) => row(t, d, btn('act', id, 'Y aller'))).join('')}</div></div>`;
}
