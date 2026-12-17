// Interfaces V2 : téléphone, PC business, casino, voyages / cavale, biens, réseau.
import { icon } from './icons.js';
import { carteHTML, barre, arc, SEL } from './carte.js';
import { POS_DEAL, QUARTIERS, QUARTIERS_BIZ, clientsQuartier, monde, LONLAT, FOND_MONDE, france, FOND_FRANCE, VILLES_FR } from '../data/carte.js';
import { euros, ans } from '../engine/rng.js';
import { fmtHeure } from '../engine/time.js';
import { ASSETS, BUSINESS, ROLES, MISSIONS, destsFor, patrimoine, contactsOf, eco, ECO, bizValue, MODELES, bilanReseau, SALAIRES, blanchisseurs, offreBlanchiment, EMPLACEMENTS, capLieu, gainEmplacement, clanDe, puissance, coutImplant, coutForce, coutDefense, chanceForce, pressionClan } from '../engine/economy.js';
import { SECTEURS, PRIX } from '../engine/sectors.js';
import { lienNom } from '../engine/core.js';
import { relActions, impot, legalIncome } from '../engine/flow.js';
import { messagesHTML, instaHTML, actusHTML, blackjackHTML, destinLabel } from './overlays3.js';
import { ereDe, existe, anneeDe } from '../engine/epoque.js';
import { reseauDe, DEPUIS } from '../data/epoques.js';
import { APPS_V15, banqueAppHTML, immoHTML, emploiAppHTML, rencontresHTML, mailHTML, santeHTML } from './apps.js';

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pct = (v) => `${v >= 0 ? '+' : ''}${Math.round(v * 100)} %`;

// Petite courbe SVG pour les stats business.
export function spark(values, color = '#7cc7b4', w = 220, h = 54) {
  if (!values.length) return '';
  const min = Math.min(...values, 0), max = Math.max(...values, 1);
  const pts = values.map((v, i) => `${((i / Math.max(1, values.length - 1)) * w).toFixed(1)},${(h - ((v - min) / (max - min || 1)) * h).toFixed(1)}`).join(' ');
  const zero = h - ((0 - min) / (max - min || 1)) * h;
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none"><line x1="0" x2="${w}" y1="${zero}" y2="${zero}" stroke="rgba(255,255,255,.12)"/><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
}

// ---------- Téléphone ----------
const APPS = [
  ['messages', 'Messages', 'mail', '#5fa873'],
  ['insta', 'Instapic', 'camera', '#a6403a'],
  ['contacts', 'Contacts', 'users', '#8e8e93'],
  ['actus', 'Actus', 'globe', '#b8752f'],
];
const APPS_FIN = [
  ['business', 'Business', 'briefcase', '#6d8f5a'],
  ['reseau', 'Réseau', 'users', '#7a3b30'],
  ['journal', 'Notes', 'book', '#8a7a5a'],
];
/** Ce qu'une app du téléphone contient en ce moment (une ligne), et si elle demande ton attention. */
function statutApp(S, k) {
  const en = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  const couple = S.relations.some((r) => r.vivant && ['conjoint', 'partenaire'].includes(r.lien));
  switch (k) {
    case 'messages': return S.phone.unread ? { txt: `${en(S.phone.unread, 'message')} à lire`, urgent: 1, badge: S.phone.unread } : { txt: 'Écris à tes proches, réponds aux demandes' };
    case 'insta': return { txt: 'Publie, suis des gens, deviens connu{|e}'.replace('{|e}', S.id.genre === 'f' ? 'e' : '') };
    case 'contacts': {
      const pro = S.relations.filter((r) => r.vivant && r.lien === 'contact').length;
      return { txt: pro ? `${en(pro, "contact")} pro · appelle, demande un service` : "Tes proches · appelle, demande un service" };
    }
    case 'actus': return S.actu?.une?.age === S.age ? { txt: `À la une : ${S.actu.une.items[0].txt}`, urgent: 1 } : { txt: 'L’économie, la présidence, ce qui est à la mode' };
    case 'banque': return S.sale > 0 ? { txt: `${euros(S.sale)} de liquide à blanchir`, urgent: 1 } : { txt: S.age < 18 ? `Argent de poche : ${euros(S.money)}` : `Compte : ${euros(S.money)} · épargne, crédits` };
    case 'immo': return { txt: S.age < 18 ? 'Louer ou acheter, plus tard' : 'Déménage, achète, investis dans la pierre' };
    case 'emploi': return !S.carriere && S.age >= 16 && !(S.justice?.prison > 0) ? { txt: 'Tu n’as pas de travail : vois les offres', urgent: 1 } : { txt: 'Offres d’emploi, change de voie' };
    case 'rencontres': return { txt: couple ? 'Tu es en couple' : 'Célibataire : trouve quelqu’un' };
    case 'mail': return { txt: 'Factures, courriers officiels' };
    case 'sante': return S.stats.sante < 40 ? { txt: `Santé ${S.stats.sante}/100 : consulte`, urgent: 1 } : { txt: 'Médecin, soins, bilan de santé' };
    case 'business': return { txt: `${en(S.business.length, 'entreprise')} · résultats de l’année` };
    case 'reseau': return S.reseau && S.reseau.chaleur >= 60 ? { txt: `Chaleur ${S.reseau.chaleur}/100 : la police approche`, urgent: 1 } : { txt: 'Ventes, équipe, chaleur et rivaux' };
    case 'journal': return { txt: 'Tout ce que tu as vécu' };
    default: return { txt: '' };
  }
}
export function phoneHTML(S, o) {
  const app = o.app && existe(S, 'app', o.app) ? o.app : 'home';
  const ere = ereDe(S);
  const bar = `<div class="ph-status"><b>${fmtHeure(S.t)}</b><span>${ere.id === 'fixe' ? ere.nom : `${icon('zap', 12)} ${reseauDe(anneeDe(S))} ▮▮▮ 87 %`}</span></div>`;
  let body = '';
  const back = (t, right = '') => `<div class="ph-head"><button data-a="phone" data-v="${o.conv || o.compose ? 'messages' : 'home'}">${icon('chevron', 16, 'flip')} Retour</button><b>${t}</b><span class="ph-right">${right}</span></div>`;
  if (!app || app === 'home') {
    // v1.9.2 : accueil en liste, chaque app dit ce qu'elle contient ; ce qui demande ton attention passe en haut
    const apps = [...APPS, ...APPS_V15.filter((x) => S.age >= x[4]), ...APPS_FIN]
      .filter(([k]) => (k !== 'reseau' || S.reseau) && (k !== 'business' || S.business.length) && existe(S, 'app', k) && (ere.id === 'smartphone' || ['messages', 'contacts', 'actus'].includes(k) || (ere.id === 'portable' && k === 'mail')))
      .map(([k, n0, i, c]) => ({ k, n: ere.noms[k] || n0, i, c, ...statutApp(S, k) }));
    const ligne = (a) => `<button class="ph-ligne ${a.urgent ? 'urgent' : ''}" data-a="phone" data-v="${a.k}"><span class="ph-ico" style="background:${a.c}">${icon(a.i, 20)}${a.badge ? `<em>${a.badge}</em>` : ''}</span><span class="grow"><b>${esc(a.n)}</b><small>${esc(a.txt)}</small></span>${icon('chevron', 14)}</button>`;
    const urg = apps.filter((a) => a.urgent), reste = apps.filter((a) => !a.urgent);
    body = `<div class="ph-home"><div class="ph-clock">${fmtHeure(S.t)}</div><div class="ph-ere">${ere.nom} · ${anneeDe(S)}</div>
      ${urg.length ? `<p class="ph-sec">À regarder</p><div class="ph-lignes">${urg.map(ligne).join('')}</div>` : '<p class="ph-calm">Rien d’urgent. Tes apps :</p>'}
      <div class="ph-lignes">${reste.map(ligne).join('')}</div></div>`;
  } else if (app === 'messages') {
    body = messagesHTML(S, o, back);
  } else if (app === 'insta') {
    body = instaHTML(S, o, back);
  } else if (app === 'actus') {
    body = actusHTML(S, back);
  } else if (app === 'contacts') {
    const people = S.relations.filter((r) => r.vivant && r.lien !== 'candidat');
    const pro = people.filter((r) => r.lien === 'contact');
    const perso = people.filter((r) => r.lien !== 'contact');
    const row = (r) => {
      const open = o.rel === r.id;
      const acts = open ? relActions(S, r) : [];
      return `<div><button class="ph-row" data-a="phonerel" data-v="${r.id}"><span class="ph-av">${esc(r.prenom[0])}</span><span class="grow"><b>${esc(r.prenom)} ${esc(r.nom)}</b><small>${r.lien === 'contact' ? `${ROLES[r.role]?.nom || 'Contact'} · tarif ${r.tarif < 0.9 ? 'avantageux' : r.tarif > 1.1 ? 'élevé' : 'normal'} (×${r.tarif})` : `${lienNom(r)} ${destinLabel(r)}`} · confiance ${Math.round(r.conf ?? 50)}</small></span></button>${open ? `<div class="rel-acts ph">${acts.map((a) => `<button class="btn sm ${a.ok ? '' : 'off'}" data-a="relact" data-v="${r.id}" data-x="${a.a}" ${a.ok ? '' : 'disabled'}>${a.t}</button>`).join('')}</div>` : ''}</div>`;
    };
    body = back('Contacts') + `<div class="ph-list"><p class="ph-sec">Pro</p>${pro.map(row).join('') || '<p class="ph-empty">Aucun contact pro. Va dans Crime : « Chercher un contact ».</p>'}<p class="ph-sec">Proches</p>${perso.map(row).join('')}</div>`;
  } else if (app === 'banque') {
    const p = patrimoine(S);
    body = back('Banque') + `<div class="ph-pad"><div class="ph-card"><small>${S.age < 18 ? 'Argent de poche' : 'Compte courant'}</small><b>${euros(S.money)}</b></div>
      <dl class="kv"><dt>Biens et entreprises</dt><dd>${euros(p)}</dd><dt>Patrimoine total</dt><dd>${euros(p + S.money + S.sale)}</dd><dt>Liquide à blanchir</dt><dd style="color:${S.sale > 0 ? 'var(--warn)' : 'inherit'}">${euros(S.sale)}</dd><dt>Casino (gagné / perdu)</dt><dd>${euros(S.casino.gagne)} / ${euros(S.casino.perdu)}</dd></dl>
      ${S.sale > 0 ? '<button class="btn sm primary" style="width:100%;margin:6px 0" data-a="tab" data-v="crime">Blanchir ton liquide (onglet Crime)</button>' : ''}<p class="ph-sec">Dernières opérations</p><div class="ph-ops">${S.log.filter((l) => /€/.test(l.txt)).slice(-8).reverse().map((l) => `<div><span>${esc(l.txt)}</span><small>${ans(l.age)}</small></div>`).join('')}</div></div>` + banqueAppHTML(S);
  } else if (app === 'immo') {
    body = back('Immo') + immoHTML(S);
  } else if (app === 'emploi') {
    body = back('Emploi') + emploiAppHTML(S);
  } else if (app === 'rencontres') {
    body = back('Rencontres') + rencontresHTML(S);
  } else if (app === 'mail') {
    body = back('Mail') + mailHTML(S);
  } else if (app === 'sante') {
    body = back('Santé') + santeHTML(S);
  } else if (app === 'business') {
    body = back('Business') + `<div class="ph-pad">${S.business.length ? S.business.map((b) => bizCard(b, true)).join('') : '<p class="ph-empty">Aucune entreprise. Ouvre ton premier business dans l’onglet Biens.</p>'}</div>`;
  } else if (app === 'reseau') {
    body = back('Réseau') + `<div class="ph-pad">${S.reseau ? reseauStats(S) : ''}</div>`;
  } else if (app === 'journal') {
    body = back('Notes') + `<div class="ph-pad journal">${S.log.slice(-40).reverse().map((l) => `<div><b>${ans(l.age)}</b><span>${esc(l.txt)}</span></div>`).join('')}</div>`;
  }
  return `<div class="phone-wrap" data-a="phoneclose"><div class="phone ph-era-${ere.id}" data-stop="1"><div class="ph-notch"></div>${bar}<div class="ph-screen">${body}</div><button class="ph-home-bar" data-a="phone" data-v="home" aria-label="Accueil"></button></div></div>`;
}

// ---------- Entreprises ----------
export function bizCard(b, compact) {
  const B = BUSINESS[b.type];
  const hist = b.hist.map((h) => (B.startup ? h.users || 0 : h.benef));
  const stats = B.startup
    ? `<dl class="kv"><dt>Ta part</dt><dd>${Math.round(b.part ?? 100)} %${b.tour ? ` · ${b.tour} levée${b.tour > 1 ? 's' : ''}` : ''}</dd><dt>Croissance</dt><dd style="color:${(b.g || 0) >= 0.2 ? 'var(--good)' : (b.g || 0) < 0.05 ? 'var(--bad)' : 'inherit'}">${b.annees ? `${(b.g || 0) >= 0 ? '+' : ''}${Math.round((b.g || 0) * 100)} %/an` : '—'}</dd><dt>Utilisateurs</dt><dd>${(b.users || 0).toLocaleString('fr-FR')}</dd><dt>Revenu mensuel</dt><dd>${euros(b.mrr || 0)}</dd><dt>Dépenses mensuelles</dt><dd>${euros(b.burn || 0)}</dd><dt>Trésorerie</dt><dd style="color:${b.cash < 50000 ? 'var(--bad)' : 'inherit'}">${euros(b.cash || 0)}</dd><dt>Autonomie</dt><dd>${b.burn > b.mrr ? `${Math.max(0, Math.floor((b.cash || 0) / (b.burn - b.mrr)))} mois` : 'Rentable'}</dd><dt>Valorisation</dt><dd>${euros(b.valo)}</dd></dl>`
    : `<dl class="kv"><dt>Chiffre d’affaires</dt><dd>${euros(b.ca)}</dd><dt>Bénéfice annuel</dt><dd style="color:${b.benef >= 0 ? 'var(--good)' : 'var(--bad)'}">${euros(b.benef)}</dd><dt>Employés</dt><dd>${b.emp}</dd><dt>Réputation</dt><dd>${b.rep}/100</dd><dt>Valeur de revente</dt><dd>${euros(b.valo)}</dd>${b.pertes ? `<dt>Années de pertes</dt><dd style="color:var(--bad)">${b.pertes} · liquidation à 3</dd>` : ''}<dt>Assurance</dt><dd>${b.assure ? 'Oui' : 'Non'}</dd></dl>`;
  const S = SECTEURS[b.type];
  const chip = (x, t, on, titre) => `<button class="chip ${on ? 'on' : ''}" data-a="biz" data-v="${b.uid}" data-x="${x}"${titre ? ` title="${esc(titre)}"` : ''}>${t}</button>`;
  // v0.13 : indicateurs du secteur, compte de résultat détaillé et décisions propres au secteur
  const secteur = compact || !S || !b.sx ? '' : `<dl class="kv sx-kpis">${S.kpis(b).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    ${b.detail ? `<div class="lbl" style="margin:10px 0 4px">Compte de résultat de l’an dernier</div><dl class="kv pnl"><dt>Ventes</dt><dd>${(b.detail.ventes || 0).toLocaleString('fr-FR')} ${S.unite}${b.detail.extra ? ` · ${esc(b.detail.extra)}` : ''}</dd><dt>Chiffre d’affaires</dt><dd>${euros(b.ca)}</dd>${b.detail.lignes.map(([k, v]) => `<dt>${esc(k)}</dt><dd style="color:var(--bad)">−${euros(v)}</dd>`).join('')}<dt><b>Bénéfice</b></dt><dd style="color:${b.benef >= 0 ? 'var(--good)' : 'var(--bad)'}"><b>${euros(b.benef)}</b></dd></dl>` : '<p class="hint">Premier compte de résultat à la fin de l’année.</p>'}
    <div class="lbl" style="margin:10px 0 4px">Décisions</div>
    ${S.noPrix ? '' : `<div class="chips">${Object.entries(PRIX).map(([k, P]) => chip(`prix:${k}`, P.nom, (b.px || 1) === P.k)).join('')}</div>`}
    ${S.decisions(b).map((d) => d.choix ? `<div class="sx-row"><small>${d.nom}</small><div class="chips">${d.choix.map(([k, t]) => chip(`sx:${d.id}:${k}`, t, d.val === k)).join('')}</div></div>` : `<div class="chips">${chip(`sx:${d.id}`, `${d.nom}${d.cout ? ` (${euros(d.cout)})` : ''}`, false, d.off || d.aide)}</div>`).join('')}`;
  const modele = compact || !B.startup ? '' : `<div class="lbl" style="margin:10px 0 4px">Modèle de revenus</div><div class="chips">${Object.entries(MODELES).map(([k, M]) => chip(`modele:${k}`, M.nom, (b.modele || 'freemium') === k)).join('')}</div>`;
  const acts = compact ? '' : `<div class="chips">${[['investir', `Agrandir (${euros(Math.round(B.prix * 0.6 * b.niveau))})`], ['marketing', `Marketing (${euros(8000 * b.niveau)})`], ...(B.lav ? [['blanchir', 'Blanchir']] : []), ...(B.startup ? [['lever', 'Lever des fonds'], ['pc', 'Ouvrir le PC']] : []), ['vendre', `Vendre (~${euros(bizValue(b))})`]].map(([a, t]) => `<button class="chip" data-a="${a === 'pc' ? 'pc' : 'biz'}" data-v="${b.uid}" data-x="${a}">${t}</button>`).join('')}</div>`;
  return `<div class="biz"><div class="biz-h"><b>${esc(b.nom)}</b><small>${B.nom}${b.quartier && QUARTIERS[b.quartier] ? ` · ${QUARTIERS[b.quartier].nom}` : ''} · niv. ${b.niveau} · ${b.annees} an${b.annees > 1 ? 's' : ''}</small></div>${stats}${hist.length > 1 ? `<div class="lbl" style="margin:8px 0 4px">${B.startup ? 'Croissance des utilisateurs' : 'Bénéfice par année'}</div>${spark(hist, B.startup ? '#7cc7b4' : '#f0b649')}` : ''}${secteur}${modele}${acts}</div>`;
}

export function pcHTML(S, uid) {
  const b = S.business.find((x) => x.uid === uid);
  if (!b) return '';
  const users = b.hist.map((h) => h.users || 0);
  const ca = b.hist.map((h) => h.ca);
  return `<div class="pc-wrap" data-a="pcclose"><div class="pc" data-stop="1"><div class="pc-top"><span class="pc-dots"><i></i><i></i><i></i></span><b>${esc(b.nom)} · Dashboard</b><button class="close" data-a="pcclose" aria-label="Fermer">${icon('x', 16)}</button></div>
    <div class="pc-body"><div class="kpis">${[['Utilisateurs', (b.users || 0).toLocaleString('fr-FR')], ['Revenu mensuel', euros(b.mrr || 0)], ['Dépenses mensuelles', euros(b.burn || 0)], ['Trésorerie', euros(b.cash || 0)], ['Valorisation', euros(b.valo)], ['Employés', b.emp]].map(([k, v]) => `<div class="kpi"><small>${k}</small><b>${v}</b></div>`).join('')}</div>
    <div class="pc-charts"><div><div class="lbl">Utilisateurs</div>${spark(users, '#7cc7b4', 400, 120)}</div><div><div class="lbl">Chiffre d’affaires annuel</div>${spark(ca, '#5fa39b', 400, 120)}</div></div>
    <div class="chips">${[['investir', 'Recruter des devs'], ['marketing', 'Campagne d’acquisition'], ['lever', 'Lever des fonds'], ['vendre', 'Revendre la boîte']].map(([a, t]) => `<button class="btn sm" data-a="biz" data-v="${b.uid}" data-x="${a}">${t}</button>`).join('')}</div></div></div></div>`;
}

// ---------- Casino ----------
export function casinoHTML(S, o) {
  const game = o.game || 'roulette';
  const bets = [100, 1000, 10000, 100000].filter((b) => b <= S.money);
  const res = o.res;
  let show = '';
  if (game === 'roulette') {
    const n = res?.n;
    show = `<div class="wheel ${res ? 'spin' : ''}" style="--end:${res ? 720 + n * 9.7 : 0}deg"><div class="wheel-in">${res ? `<b class="${res.color}">${n}</b>` : '<b>?</b>'}</div></div>
      <div class="chips">${['rouge', 'noir', 'pair', 'impair'].map((c) => `<button class="chip ${o.pick === c ? 'on' : ''}" data-a="cpick" data-v="${c}">${c[0].toUpperCase() + c.slice(1)} ×2</button>`).join('')}<button class="chip ${/^\d+$/.test(o.pick || '') ? 'on' : ''}" data-a="cpick" data-v="${o.num ?? 17}">N° ${o.num ?? 17} ×36</button></div>`;
  } else if (game === 'blackjack') {
    show = blackjackHTML(S, o);
  } else {
    const reels = res?.reels || ['7', '★', '♦'];
    show = `<div class="reels ${res ? 'roll' : ''}">${reels.map((r) => `<div class="reel"><b>${r}</b></div>`).join('')}</div><p class="hint">3 identiques ×10 · trois 7 ×50 · BAR ×20 · paire ×1,5</p>`;
  }
  return `<div class="casino glass"><div class="sheet-h"><div><h2>Casino</h2><div class="sub">Solde : ${euros(S.money)}</div></div><button class="close" data-a="overlay" aria-label="Quitter">${icon('x', 18)}</button></div>
    <div class="sheet-b"><div class="tabs mini">${[['roulette', 'Roulette'], ['blackjack', 'Blackjack'], ['slots', 'Machine à sous']].map(([k, t]) => `<button class="${game === k ? 'on' : ''}" data-a="cgame" data-v="${k}">${t}</button>`).join('')}</div>
    ${show}
    ${res && game !== 'blackjack' ? `<div class="note ${res.win ? '' : 'warn'}" style="text-align:center;font-size:15px">${res.win ? `Gagné : +${euros(res.delta)}` : `Perdu : ${euros(res.delta)}`}</div>` : ''}
    <div><span class="lbl">Mise</span><div class="chips">${bets.map((b) => `<button class="chip ${o.bet === b ? 'on' : ''}" data-a="cbet" data-v="${b}">${euros(b)}</button>`).join('')}${S.money > 0 ? `<button class="chip ${o.bet === 'moitie' ? 'on' : ''}" data-a="cbet" data-v="moitie">50 %</button><button class="chip ${o.bet === 'tapis' ? 'on' : ''}" data-a="cbet" data-v="tapis">Tapis</button>` : ''}</div></div>
    ${game === 'blackjack' && o.bj && !o.bj.done ? '' : `<button class="btn primary" style="width:100%" data-a="${game === 'blackjack' ? 'bjdeal' : 'cplay'}">${game === 'roulette' ? 'Lancer la bille' : game === 'blackjack' ? 'Distribuer' : 'Tirer le levier'}</button>`}
    <p class="hint">Le jeu peut ruiner une vie. Plus de 200 000 € de pertes peut déclencher une addiction.</p></div></div>`;
}

// ---------- Voyages / cavale ----------
export function travelHTML(S, mode) {
  const cav = mode === 'cavale';
  const faux = contactsOf(S, 'faussaire').length > 0;
  const depart = monde(...LONLAT.paris);
  const items = destsFor(S).map((d) => {
    const prix = cav ? d.prix * 4 + 5000 : d.prix;
    const safe = Math.round((1 - d.secu) * 100);
    const ton = cav ? (safe > 80 ? 'calme' : safe > 55 ? 'tendu' : 'chaud') : prix < 1000 ? 'calme' : prix < 3000 ? 'tendu' : 'chaud';
    return { ...monde(...(LONLAT[d.id] || LONLAT[d.pays] || [10, 35])), id: d.id, nom: d.ville, d, prix, safe, ton, taille: cav ? safe / 100 : Math.min(1, prix / 4800), pulse: cav && safe >= 90, sous: `${d.pays} · ${cav ? `${safe} % à l’abri` : d.vibe} · ${euros(prix)}` };
  });
  const fiche = (i) => {
    const ok = S.money >= i.prix;
    return `<h4>${esc(i.nom)}</h4><p>${esc(i.d.pays)} · ${esc(i.d.vibe)}</p>${cav ? barre('Sécurité', i.safe, i.ton) : barre('Budget', (i.prix / 4800) * 100, i.ton)}
      <button class="btn primary ${ok ? '' : 'off'}" data-a="${cav ? 'flee' : 'travel'}" data-v="${i.id}" ${ok ? '' : 'disabled'}>${cav ? 'Fuir' : 'Partir'} à ${esc(i.nom)} · ${euros(i.prix)}</button>${ok ? '' : `<p style="margin:6px 0 0">Il te manque ${euros(i.prix - S.money)}.</p>`}`;
  };
  const leg = cav ? '<span class="leg"><span><i style="background:var(--good)"></i>à l’abri</span><span><i style="background:var(--warn)"></i>risqué</span><span><i style="background:#c8452a"></i>extradition</span></span>' : '<span class="leg"><span><i style="background:var(--good)"></i>petit budget</span><span><i style="background:var(--warn)"></i>moyen</span><span><i style="background:#c8452a"></i>luxe</span></span>';
  return `<div class="travel glass"><div class="sheet-h"><div><h2>${cav ? 'Fuir à l’étranger' : 'Voyager'}</h2><div class="sub">${cav ? (faux ? 'Ton faussaire te prépare un passeport.' : 'Sans faussaire, 25 % de risque d’être arrêté à l’aéroport.') : `Solde : ${euros(S.money)}`}</div></div><button class="close" data-a="overlay" aria-label="Fermer">${icon('x', 18)}</button></div>
    <div class="sheet-b">${carteHTML({ ctx: cav ? 'cavale' : 'voyage', titre: cav ? 'Où disparaître ?' : 'Départ de Paris', items, fiche, legende: leg, fond: FOND_MONDE, vb: [400, 214], echelle: 0.75, trace: (i) => arc(depart, i) })}</div></div>`;
}

// ---------- Onglet Biens ----------
const ECO_TXT = {
  boom: 'Tout monte : ventes, valorisations, bourse. Attention, les booms finissent souvent en krach.',
  croissance: 'Bonne période pour développer ton business et lever des fonds.',
  stable: 'Rien de particulier. Les bons gestionnaires font la différence.',
  recession: 'Les clients dépensent moins, les investisseurs ferment le robinet. Prudence.',
  krach: 'Les marchés s’effondrent. Les prix sont bas… pour ceux qui ont du cash.',
};
function ecoBlock(S) {
  const ph = S.eco?.phase || 'stable';
  const E = ECO[ph];
  const col = { boom: 'var(--good)', croissance: 'var(--good)', stable: 'var(--muted)', recession: 'var(--warn)', krach: 'var(--bad)' }[ph];
  const b = S.bourse || 0;
  const amounts = [1000, 10000, 100000].filter((m) => m <= S.money);
  return `<div class="sec"><h3>Économie et bourse</h3>
    <div class="note"><b style="color:${col}">${E.nom}</b> · ${ECO_TXT[ph]}</div>
    <div class="li"><div class="grow"><b>Compte-titres</b><small>${b ? `${euros(b)} placés${S.bourseRend != null ? ` · l’an dernier ${S.bourseRend >= 0 ? '+' : ''}${S.bourseRend} %` : ''}` : 'Rien de placé. En moyenne ça rapporte, mais un krach peut te coûter 30 % en une année.'}</small></div>${b ? '<button class="btn sm" data-a="bourse" data-v="retirer">Tout retirer</button>' : ''}</div>
    ${amounts.length ? `<div class="chips">${amounts.map((m) => `<button class="chip" data-a="bourse" data-v="placer" data-x="${m}">Placer ${euros(m)}</button>`).join('')}</div>` : ''}</div>`;
}
export function biensHTML(S, housingBlock) {
  if (S.age < 18) return `<div class="note">Tu es mineur : pas de compte en banque, seulement ${euros(S.money)} d’argent de poche. Les achats et les business, ce sera à 18 ans.</div>${housingBlock}`;
  const p = patrimoine(S);
  const own = S.biens.map((b) => {
    const a = ASSETS[b.id];
    const d = (b.valeur - b.achat) / b.achat;
    return `<div class="li"><div class="grow"><b>${a.nom}</b><small>${a.cat} · acheté ${euros(b.achat)} · <span style="color:${d >= 0 ? 'var(--good)' : 'var(--bad)'}">${pct(d)}</span></small></div><b>${euros(b.valeur)}</b><button class="btn sm" data-a="sell" data-v="${b.uid}">Vendre</button></div>`;
  }).join('');
  const shop = Object.entries(ASSETS).filter(([id]) => !DEPUIS.bien?.[id] || anneeDe(S) >= DEPUIS.bien[id]).map(([id, a]) => { const cred = a.car || a.loc; return `<div class="li ${S.money >= a.prix || cred ? '' : 'off'}"><div class="grow"><b>${a.nom}</b><small>${a.cat} · tendance ${a.tend >= 0 ? '▲' : '▼'} ${pct(a.tend)}/an${a.loc ? ` · loyer ${euros(a.loc)}/an` : ''}${a.vol > 0.2 ? ' · très volatil' : ''}</small></div><button class="btn sm ${S.money >= a.prix ? '' : 'off'}" data-a="buyasset" data-v="${id}">${euros(a.prix)}</button>${cred ? `<button class="btn sm" data-a="credit" data-v="bien:${id}">À crédit</button>` : ''}</div>`; }).join('');
  const biz = S.business.map((b) => bizCard(b)).join('');
  const open = Object.entries(BUSINESS).map(([id, B]) => `<div class="li"><div class="grow"><b>${B.nom}</b><small>${B.desc}${B.lav ? ` · blanchit ${euros(B.lav)}/an` : ''}</small></div><button class="btn sm ${S.money >= B.prix ? '' : 'off'}" data-a="carte" data-v="biztype:${id}">Choisir le quartier · ${euros(B.prix)}</button><button class="btn sm" data-a="credit" data-v="biz:${id}">À crédit</button></div>`).join('');
  return `<div class="ph-card wide"><small>Patrimoine total</small><b>${euros(p + S.money + S.sale)}</b><span>Compte ${euros(S.money)} · biens et business ${euros(p)}${S.sale ? ` · liquide à blanchir ${euros(S.sale)}` : ''}</span></div>
    ${ecoBlock(S)}
    <div class="sec"><h3>Mes biens</h3><div class="list">${own || '<div class="note">Aucun bien pour l’instant.</div>'}</div></div>
    <div class="sec"><h3>Mes entreprises</h3>${biz || '<div class="note">Aucune entreprise. Un restaurant ou un snack permet aussi de blanchir l’argent sale.</div>'}</div>
    <div class="sec"><h3>Ouvrir un business</h3>${quartierBizHTML(S)}<div class="list">${open}</div></div>
    <div class="sec"><h3>Acheter (voitures, immobilier locatif, bijoux, art)</h3><div class="list">${shop}</div></div>
    <div class="sec"><h3>Sécurité</h3><div class="li"><div class="grow"><b>Gardes du corps : ${S.securite}</b><small>42 000 € par an et par garde · protège des menaces et cambriolages</small></div><button class="btn sm" data-a="guard" data-v="1">Engager</button>${S.securite ? '<button class="btn sm" data-a="guard" data-v="-1">Renvoyer</button>' : ''}</div></div>
    <div class="sec"><h3>Changer de ville</h3><p class="hint" style="margin-bottom:8px">Nouveau départ, nouvelles rencontres. 3 000 € de déménagement.</p>${villesHTML(S)}</div>
    ${housingBlock}`;
}

// ---------- Réseau ----------
const jauge = (nom, v, c) => `<div class="bar-s"><div class="t">${nom}<span>${v}</span></div><div class="tr"><i style="width:${v}%;background:${c}"></i></div></div>`;
export function reseauStats(S) {
  const n = S.reseau;
  const b = bilanReseau(S);
  const f = b.fournisseur;
  const d = n.dernier;
  const cap = b.lieux.reduce((t, e) => t + capLieu(e), 0);
  return `<div class="job-card"><span class="lbl" style="margin:0">Ton réseau</span><dl class="kv"><dt>Guetteurs / vendeurs</dt><dd>${n.guetteurs} / ${n.vendeurs} (tes points en font vivre ${cap})</dd><dt>Gros bras · force</dt><dd>${n.bras || 0} · ${puissance(S)}</dd><dt>Fournisseur</dt><dd>${f ? `${esc(f.prenom)} (qualité ×${f.qualite}, tarif ×${f.tarif})` : '<span style="color:var(--bad)">Aucun</span>'}</dd><dt>Dernière année</dt><dd>${n.hist.length ? euros(n.hist.at(-1).net) : '—'}${d ? `<small style="display:block;opacity:.7">ventes ${euros(d.vente)} · fournisseur −${euros(d.achat)} · salaires −${euros(d.salaires)}</small>` : ''}</dd><dt>Prévu l’an prochain</dt><dd style="color:${b.net >= 0 ? 'var(--good)' : 'var(--bad)'}">${euros(b.net)} en liquide</dd></dl>
    ${!f ? '<p class="hint">Sans fournisseur, tes vendeurs n’ont presque rien à vendre : trouve-en un ci-dessous.</p>' : ''}${b.inutiles > 0 ? `<p class="hint">${b.inutiles} vendeur${b.inutiles > 1 ? 's' : ''} sans place : ouvre un nouveau point ou réduis l’équipe.</p>` : ''}${b.sansGuetteur > 0 ? `<p class="hint">${b.sansGuetteur} vendeur${b.sansGuetteur > 1 ? 's' : ''} sans guetteur : il en faut un pour deux vendeurs, sinon ils vendent 40 % de moins. Les guetteurs en plus freinent aussi la police.</p>` : ''}
    ${jauge(`Chaleur (police) · ${b.chaleur > 0 ? `+${b.chaleur}` : b.chaleur} par an`, n.chaleur, n.chaleur > 60 ? 'var(--bad)' : 'var(--warn)')}${jauge(`Pression des clans · ${b.tension > 0 ? `+${b.tension}` : b.tension} par an`, n.tension ?? 20, (n.tension ?? 20) > 60 ? 'var(--bad)' : 'var(--warn)')}${n.hist.length > 1 ? spark(n.hist.map((h) => h.net), '#ee6c4d') : ''}</div>`;
}
// Quartier d'une nouvelle entreprise (v1.9.2) : même carte que le territoire, autres règles
function quartierBizHTML(S) {
  const type = SEL.biztype;
  const B = type && Object.hasOwn(BUSINESS, type) ? BUSINESS[type] : null;
  if (!B) return '';
  const items = QUARTIERS_BIZ.map((q) => {
    const c = clientsQuartier(type, q.id);
    return { ...QUARTIERS[q.id], id: q.id, nom: QUARTIERS[q.id].nom, q, c, taille: Math.min(1, (c - 0.5) / 1.1), ton: q.loyer >= 1.4 ? 'chaud' : q.loyer >= 0.9 ? 'tendu' : 'calme', pulse: (q.affinite[type] || 1) >= 1.25, sous: `Clientèle ×${c.toFixed(2).replace('.', ',')} · loyer ×${String(q.loyer).replace('.', ',')}` };
  });
  const fiche = (i) => {
    const aff = i.q.affinite[type];
    return `<h4>${esc(i.nom)}</h4><p>${esc(i.q.desc)}${aff ? ` <b style="color:var(--good)">Idéal pour ce métier : +${Math.round((aff - 1) * 100)} % de clients.</b>` : ''}</p>${barre('Clientèle', (i.c / 1.7) * 100, 'neutre')}${barre('Loyer', (i.q.loyer / 1.8) * 100, i.ton)}
      <button class="btn primary ${S.money >= B.prix ? '' : 'off'}" data-a="openbiz" data-v="${type}" data-x="${i.id}">Ouvrir ${esc(B.nom.toLowerCase())} ici · ${euros(B.prix)}</button><button class="btn" style="margin-top:6px" data-a="carte" data-v="biztype:">Annuler</button>`;
  };
  const leg = '<span class="leg"><span><i style="background:var(--good)"></i>loyer bas</span><span><i style="background:var(--warn)"></i>moyen</span><span><i style="background:#c8452a"></i>cher</span></span>';
  return carteHTML({ ctx: 'bizq', titre: `Où ouvrir : ${B.nom.toLowerCase()} ?`, items, fiche, legende: leg });
}
// Déménagement (v1.9.2) : carte de France
function villesHTML(S) {
  const ici = france(...(VILLES_FR[S.id.ville]?.ll || VILLES_FR.Paris.ll));
  const items = Object.entries(VILLES_FR).map(([nom, v]) => ({ ...france(...v.ll), id: nom, nom, v, etiq: v.etiq, mien: nom === S.id.ville, tag: 'Tu vis ici', ton: 'neutre', taille: 0.45, sous: v.desc }));
  const fiche = (i) => `<h4>${esc(i.nom)}</h4><p>${esc(i.v.desc)}</p>${i.mien ? '<p style="margin:0">C’est ta ville.</p>' : `<button class="btn primary ${S.money >= 3000 ? '' : 'off'}" data-a="city" data-v="${esc(i.nom)}">Déménager à ${esc(i.nom)} · 3 000 €</button>`}`;
  return carteHTML({ ctx: 'ville', titre: 'Où refaire ta vie ?', items, fiche, fond: FOND_FRANCE, vb: [300, 320], etiquettes: true, trace: (i) => (i.mien ? '' : arc(ici, i)) });
}
const tonClan = (f) => (f >= 75 ? 'chaud' : f >= 50 ? 'tendu' : 'calme');
// Territoire (v1.9.2) : chaque point appartient à un clan ; on le prend et on le garde par l'influence
function pointsHTML(S) {
  const n = S.reseau;
  const b = bilanReseau(S);
  const a = new Set(b.lieux.map((e) => e.id));
  const P = puissance(S);
  const items = EMPLACEMENTS.map((e) => {
    const mien = a.has(e.id), inf = n.infl?.[e.id] || 0, clan = clanDe(e);
    return { ...POS_DEAL[e.id], id: e.id, nom: e.nom, e, clan, inf, mien, taille: e.attr / 100, ton: tonClan(clan.force), pulse: mien ? inf < 62 : inf >= 20, sous: mien ? `À toi · influence ${inf} %${inf < 62 ? ' · menacé' : ''}` : `${clan.nom} · ton influence ${inf} %` };
  });
  const fiche = (i) => {
    const e = i.e, perte = pressionClan(S, e);
    const tete = `<h4>${esc(e.nom)}</h4><p>${esc(e.desc)}</p>${barre('Ton influence', i.inf, i.inf >= 62 ? 'calme' : i.inf >= 50 || i.inf >= 30 ? 'tendu' : 'chaud')}${barre(i.mien ? 'Clan qui le veut' : 'Tenu par', i.clan.force, tonClan(i.clan.force))}${barre('Attractivité', e.attr, 'neutre')}`;
    const kv = `<div class="kv2"><span><b>${esc(i.clan.nom)}</b> · force ${i.clan.force} contre ta force ${P}</span><span>Au complet : <b>≈ ${euros(gainEmplacement(S, e))}/an</b></span>${i.mien ? `<span>Le clan te grignote <b>${perte > 0 ? `≈ ${perte} %/an` : 'rien'}</b></span>` : ''}</div>`;
    const btns = i.mien
      ? `<button class="btn primary" data-a="net" data-v="defendre" data-x="${e.id}">Défendre · ${euros(coutDefense(e))} · 1 énergie</button><button class="btn" style="margin-top:6px" data-a="net" data-v="quitter" data-x="${e.id}">Abandonner ce point</button>`
      : `<button class="btn primary" data-a="net" data-v="force" data-x="${e.id}">Coup de force · ${euros(coutForce(e))} · ${Math.round(chanceForce(S, e) * 100)} %</button><button class="btn" style="margin-top:6px" data-a="net" data-v="implanter" data-x="${e.id}">S’implanter en douce · ${euros(coutImplant(e))}</button>`;
    return tete + kv + btns;
  };
  const leg = '<span class="leg"><span><i style="background:var(--good)"></i>clan faible</span><span><i style="background:var(--warn)"></i>solide</span><span><i style="background:#c8452a"></i>redoutable</span></span>';
  return `<div class="lbl" style="margin-top:14px">Guerre de territoire</div><p class="hint" style="margin-top:0">Chaque point appartient à un clan. Passe les 50 % d’influence pour le prendre, garde-les pour le tenir : les clans grignotent tes points chaque année, surtout les plus convoités. Les gros bras font ta force.</p>${carteHTML({ ctx: 'deal', titre: 'Les clans de la ville', items, fiche, legende: leg })}`;
}
// Blanchir son liquide : ses entreprises, ses contacts, ses proches (v1.9.2)
function blanchimentHTML(S) {
  if (S.sale <= 0 || S.age < 18) return '';
  const biz = (S.business || []).filter((b) => BUSINESS[b.type].lav).map((b) => {
    const reste = Math.max(0, BUSINESS[b.type].lav * b.niveau - b.lave);
    return `<div class="li"><div class="grow"><b>${esc(b.nom)}</b><small>Ton entreprise · sans commission · reste ${euros(reste)} cette année</small></div><button class="btn sm ${reste ? '' : 'off'}" data-a="biz" data-v="${b.uid}" data-x="blanchir" ${reste ? '' : 'disabled'}>Blanchir</button></div>`;
  });
  const gens = blanchisseurs(S).map((r) => {
    const o = offreBlanchiment(S, r);
    const qui = o.type === 'proche' ? `${lienNom(r)} · peut refuser` : ROLES[r.role].nom;
    const ok = o.reste > 0 && !o.refus;
    return `<div class="li"><div class="grow"><b>${esc(r.prenom)} ${esc(r.nom)}</b><small>${qui} · commission ${Math.round(o.com * 100)} % · ${o.refus ? 'a refusé cette année' : `reste ${euros(o.reste)}`}</small></div><button class="btn sm ${ok ? '' : 'off'}" data-a="lav" data-v="${r.id}" ${ok ? '' : 'disabled'}>${o.type === 'proche' ? 'Demander' : 'Confier'}</button></div>`;
  });
  return `<div class="sec"><h3>Blanchir ton liquide</h3><p class="hint" style="margin-top:0">${euros(S.sale)} en liquide, hors de ton compte. Blanchi, il arrive sur ton compte et sert à acheter un logement, une voiture ou une entreprise. En cas d’arrestation, tout le liquide est saisi.</p>
    <div class="list">${[...biz, ...gens].join('') || '<div class="note">Personne pour l’instant. Ouvre un restaurant, un garage ou une boutique (onglet Biens), trouve un blanchisseur, ou demande à un proche qui a un métier et qui t’apprécie (relation 60 et plus).</div>'}</div>
    <div class="chips" style="margin-top:10px"><button class="chip" data-a="net" data-v="chercher" data-x="blanchisseur">Trouver un blanchisseur (1 énergie)</button>${S.stats.crime >= 50 || S.stats.reputation >= 50 ? '<button class="chip" data-a="net" data-v="chercher" data-x="banquier">Trouver un banquier offshore (1 énergie)</button>' : ''}</div></div>`;
}
export function crimeHubHTML(S) {
  const c = S.carriere && ['reseau', 'escroc'].includes(S.carriere.id) ? S.carriere : null;
  const rang = S.reseau ? 'Patron de ton réseau' : c ? (S.carriere.id === 'reseau' ? ['Guetteur', 'Charbonneur', 'Gérant de point', 'Semi-grossiste', 'Baron'] : ['Arnaqueur', 'Escroc', 'Fraudeur'])[c.niveau] : 'Indépendant';
  const next = c && !S.reseau && c.niveau < 2 ? `Réputation ${30 + c.niveau * 15} pour monter en grade (tu as ${S.stats.reputation}).` : '';
  return `<div class="hub"><div class="hub-h"><div><span class="lbl" style="margin:0">Mon business illégal</span><b>${rang}</b></div><span class="hub-sale" title="Argent sale en liquide, hors de ton compte">${icon('cash', 15)} ${euros(S.sale)} en liquide</span></div>
    <div class="hub-grid"><div><small>Recherché</small><b>${S.justice.recherche}/5</b></div><div><small>Réputation de rue</small><b>${S.stats.reputation}</b></div><div><small>Savoir-faire</small><b>${S.stats.crime}</b></div></div>
    ${next ? `<p class="hint">${next}</p>` : ''}</div>${reseauHTML(S)}${blanchimentHTML(S)}`;
}

export function reseauHTML(S) {
  if (!S.reseau) return '';
  const fours = contactsOf(S, 'fournisseur');
  return `<div class="sec"><h3>Gérer ton réseau</h3>${reseauStats(S)}${pointsHTML(S)}
    <div class="lbl" style="margin-top:12px">Choisir un fournisseur (dans tes contacts)</div><div class="list">${fours.map((c) => `<div class="li"><div class="grow"><b>${esc(c.prenom)} ${esc(c.nom)}</b><small>Qualité ×${c.qualite} (plus de ventes) · tarif ×${c.tarif} (prix d’achat) · fiabilité ${Math.round(c.fiab * 100)} %</small></div>${S.reseau.fournisseur === c.id ? '<small style="color:var(--good)">Actuel</small>' : `<button class="btn sm" data-a="net" data-v="fournisseur" data-x="${c.id}">Choisir</button>`}</div>`).join('') || '<div class="note">Aucun fournisseur dans tes contacts.</div>'}</div>
    <div class="chips" style="margin-top:10px"><button class="chip" data-a="net" data-v="chercher" data-x="fournisseur">Trouver un fournisseur (1 énergie)</button><button class="chip" data-a="net" data-v="vendeur">+ Vendeur (${euros(SALAIRES.vendeur)}/an)</button><button class="chip" data-a="net" data-v="guetteur">+ Guetteur (${euros(SALAIRES.guetteur)}/an)</button><button class="chip" data-a="net" data-v="bras">+ Gros bras (${euros(SALAIRES.bras)}/an)</button><button class="chip" data-a="net" data-v="virer">Réduire l’équipe</button>${S.reseau.bras ? '<button class="chip" data-a="net" data-v="virer_bras">− Gros bras</button>' : ''}<button class="chip" data-a="net" data-v="fermer">Fermer le réseau</button></div>
    <div class="lbl" style="margin-top:14px">Missions (1 énergie, payées en liquide d’abord)</div><div class="acts">${MISSIONS.map((m) => `<button class="act crime" data-a="net" data-v="${m.id}"><span class="n">${icon('users', 16)}${m.nom}</span><span class="d">${m.desc}</span><span class="m">${m.cout ? euros(m.cout) : 'Gratuit'} · ${Math.round(m.p * 100)} % de base</span></button>`).join('')}</div></div>`;
}
