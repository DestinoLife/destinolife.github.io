// Éditeur d'apparence : le même à la création du personnage et, en jeu, chez le coiffeur, à la boutique et au salon de tatouage.
// Chaque choix est montré par une vraie vignette du personnage, jamais par un simple mot.
import * as L from '../data/look.js';
import { avatarSVG, miniAvatarSVG, contoursBDActifs } from '../render/avatar.js';
import { LIEUX_LOOK, accesLieu, devisLook } from '../engine/apparence.js';
import { euros } from '../engine/rng.js';
import { icon } from './icons.js';

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const HEX = /^#[0-9a-f]{6}$/i;

export const RUBRIQUES = [['silhouette', 'Silhouette'], ['visage', 'Visage'], ['cheveux', 'Cheveux'], ['barbe', 'Barbe'], ['maquillage', 'Maquillage'], ['tenue', 'Vêtements'], ['accessoires', 'Accessoires'], ['tatouages', 'Tatouages']];
const DE_LIEU = { coiffeur: ['cheveux', 'barbe', 'maquillage'], boutique: ['tenue', 'accessoires'], tatoueur: ['tatouages'] };
export const rubriquesDe = (genre, lieu) => RUBRIQUES.filter(([k]) => (k !== 'barbe' || genre !== 'f') && (!lieu || DE_LIEU[lieu].includes(k)));
/** Rubriques où l'aperçu se rapproche du visage. */
export const GROS_PLAN = ['visage', 'cheveux', 'barbe', 'maquillage'];

export const PRESETS = [
  ['naturel', 'Naturel', 'Naturelle', (f) => ({ coiffure: f ? 'long' : 'court', style: 'casual', barbe: 'none', acc: [], maquillage: 'aucun' }), 0],
  ['sport', 'Sportif', 'Sportive', (f) => ({ coiffure: f ? 'queue' : 'fade', style: 'sport', barbe: 'none', acc: [], corpulence: 'athletique' }), 0],
  ['chic', 'Élégant', 'Élégante', (f) => ({ coiffure: f ? 'chignon' : 'raie', style: 'chic', barbe: f ? 'none' : 'trois', acc: f ? ['boucles'] : ['montre'], maquillage: f ? 'glam' : 'aucun' }), 0],
  ['street', 'Street', 'Street', (f) => ({ coiffure: f ? 'tresses' : 'fade', style: 'street', barbe: f ? 'none' : 'bouc', acc: [f ? 'creoles' : 'chaine'] }), 1],
  ['boheme', 'Bohème', 'Bohème', (f) => ({ coiffure: f ? 'bouclesl' : 'boucles', style: 'casual', barbe: f ? 'none' : 'barbe', acc: f ? ['pendentif'] : ['rondes'] }), 1],
];

// Un seul accessoire par emplacement : deux paires de lunettes ou deux chapeaux ne se portent pas
const groupe = (k) => (['chaine', 'pendentif', 'perles'].includes(k) ? 'collier' : ['boucles', 'creoles'].includes(k) ? 'oreilles' : ['p_nez', 'p_septum'].includes(k) ? 'nez' : ['yeux', 'tete', 'cou'].includes(L.ACCS.find((a) => a[0] === k)?.[2]) ? L.ACCS.find((a) => a[0] === k)[2] : k);
const bascule = (l, v) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);

/** Applique un réglage et renvoie une nouvelle apparence (l'ancienne n'est jamais modifiée). */
export function reglerLook(look, genre, k, v) {
  const l = L.lookComplet(look, genre);
  if (k === 'acc') return { ...l, acc: l.acc.includes(v) ? l.acc.filter((x) => x !== v) : [...l.acc.filter((x) => groupe(x) !== groupe(v)), v] };
  if (k === 'details' || k === 'tatouages') return { ...l, [k]: bascule(l[k], v) };
  if (k === 'style') { const [st, i] = v.split(':'); return { ...l, style: st, tenue: L.tenueStyle(st, genre, +i || 0) }; }
  if (k === 'preset') {
    const p = PRESETS.find((x) => x[0] === v), r = p[3](genre === 'f');
    return { ...l, ...r, tenue: L.tenueStyle(r.style, genre, p[4]) };
  }
  if (k.startsWith('tenue.')) return { ...l, tenue: { ...l.tenue, [k.slice(6)]: v } };
  return { ...l, [k]: v };
}

// ---------- Vignettes ----------
const TETE = '-52 -71 104 114';
// Vignettes en images : des dizaines de SVG dans la page ralentiraient les téléphones ; une image se dessine hors du fil principal
// Une adresse fixe par vignette : le navigateur réutilise l'image déjà dessinée au lieu de tout redécoder à chaque clic
const URLS = new Map();
const image = (vb, svg) => {
  const src = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${svg}</svg>`;
  let u = URLS.get(src);
  if (u) return u;
  if (typeof URL.createObjectURL !== 'function' || typeof Blob !== 'function') return `data:image/svg+xml,${encodeURIComponent(src)}`;
  if (URLS.size > 1500) { for (const x of URLS.values()) URL.revokeObjectURL(x); URLS.clear(); }
  u = URL.createObjectURL(new Blob([src], { type: 'image/svg+xml' }));
  URLS.set(src, u);
  return u;
};
const vig = (k, v, nom, on, vb, svg, cls = '') => `<button class="vig ${cls} ${on ? 'on' : ''}" data-a="lk" data-k="${k}" data-v="${v}" aria-pressed="${!!on}"><img alt="" loading="lazy" decoding="async" src="${image(vb, svg)}"><span>${nom}</span></button>`;
const grille = (titre, html, cls = '') => (html ? `<div><span class="lbl">${titre}</span><div class="vigs ${cls}">${html}</div></div>` : '');
const rond = (k, c, on, t) => `<button class="sw ${on ? 'on' : ''}" style="background:${c}" data-a="lk" data-k="${k}" data-v="${c}" title="${t || ''}" aria-label="${t || c}" aria-pressed="${!!on}"></button>`;
// Pastilles + couleur libre
const couleurs = (titre, k, liste, val, libre = true) => {
  const l = liste.map((c) => (Array.isArray(c) ? c : [c]));
  const v = HEX.test(val || '') ? val : l[0][0], dans = l.some(([c]) => c === v);
  return `<div><span class="lbl">${titre}</span><div class="chips">${l.map(([c, t]) => rond(k, c, c === v, t)).join('')}${libre ? `<label class="sw libre ${dans ? '' : 'on'}" ${dans ? '' : `style="background:${v}"`} title="Couleur libre"><input type="color" data-lkc="${k}" value="${v}" aria-label="${titre} : couleur libre"></label>` : ''}</div></div>`;
};
const segments = (a, l, on) => `<div class="segs" role="tablist">${l.map(([k, t]) => `<button role="tab" aria-selected="${on === k}" class="${on === k ? 'on' : ''}" data-a="${a}" data-v="${k}">${t}</button>`).join('')}</div>`;

/** Formulaire d'une rubrique. o : { look, genre, age, rub, fam, piece, lieu } */
// Vignettes déjà dessinées : un clic ne redessine que celles qui changent (l'éditeur ramait)
const CACHE_VIG = new Map();
const memo = (cle, fn) => {
  let v = CACHE_VIG.get(cle);
  if (v === undefined) { v = fn(); if (CACHE_VIG.size > 1500) CACHE_VIG.clear(); CACHE_VIG.set(cle, v); }
  return v;
};
export function editeurHTML(o) {
  const { genre, lieu } = o, age = o.age ?? 24, f = genre === 'f', look = L.lookComplet(o.look, genre), t = look.tenue;
  const vAge = Math.max(age, lieu ? age : 24);
  const nu = { ...look, acc: look.acc.filter((k) => !['yeux', 'tete'].includes(L.ACCS.find((a) => a[0] === k)?.[2])) };
  const mini = (d, base = nu) => { const lk = { ...base, ...d }; return memo('m' + contoursBDActifs() + genre + vAge + JSON.stringify(lk), () => miniAvatarSVG({ look: lk, genre, age: vAge }, 'v')); };
  const pied = (d) => { const lk = { ...look, ...d }; return memo('p' + contoursBDActifs() + genre + vAge + JSON.stringify(lk), () => avatarSVG({ look: lk, genre, age: vAge, outfit: 'perso' }, 'v')); };
  const permis = (cat, i) => cat.filter((x) => vAge >= (x[i] ?? 0));
  const choix = (titre, k, cat, vb = TETE, cls = '') => grille(titre, cat.map(([v, n]) => vig(k, v, n, look[k] === v, vb, mini({ [k]: v }))).join(''), cls);
  const rubs = rubriquesDe(genre, lieu), rub = rubs.some(([k]) => k === o.rub) ? o.rub : rubs[0][0];
  let h = rubs.length > 1 ? segments('lksub', rubs, rub) : '';
  if (rub === 'silhouette') {
    h += `<div><span class="lbl">Pour démarrer</span><div class="chips">${PRESETS.map(([k, a, b]) => `<button class="chip" data-a="lk" data-k="preset" data-v="${k}">${f ? b : a}</button>`).join('')}<button class="chip" data-a="lookrand" title="Apparence au hasard, cohérente avec tes origines">${icon('dice', 14)} Au hasard</button></div></div>`
      + couleurs('Peau', 'peau', L.PEAUX, look.peau)
      + grille('Corpulence', L.BUILDS.map(([v, n]) => vig('corpulence', v, n, look.corpulence === v, '-70 -352 140 358', pied({ corpulence: v }), 'haute')).join(''))
      + curseurs(look, ['taille']);
  }
  if (rub === 'visage')
    h += choix('Forme du visage', 'visage', L.VISAGES) + choix('Yeux', 'oeil', L.FORMES_YEUX, '-31 -17 62 34', 'larges') + couleurs('Couleur des yeux', 'yeux', L.EYES, look.yeux)
      + choix('Sourcils', 'sourcils', L.SOURCILS, '-31 -22 62 34', 'larges') + choix('Nez', 'nezF', L.FORMES_NEZ, '-21 -10 42 36') + choix('Bouche', 'bouche', L.FORMES_BOUCHE, '-24 10 48 30', 'larges')
      + grille('Signes particuliers', L.DETAILS_PEAU.map(([v, n]) => vig('details', v, n, look.details.includes(v), '-36 -24 72 64', mini({ details: [v] }))).join('')) + curseurs(look, L.FORMES.map((x) => x[0]).filter((k) => k !== 'taille'));
  if (rub === 'cheveux') {
    const dispo = permis(L.HAIRSTYLES, 3).filter(([k]) => k === look.coiffure || k !== (f ? 'degarni' : 'foulard')), fams = L.FAMILLES_COIFFURES.filter(([k]) => dispo.some((x) => x[2] === k));
    const fam = fams.some(([k]) => k === o.fam) ? o.fam : L.HAIRSTYLES.find((x) => x[0] === look.coiffure)?.[2] || fams[0][0];
    h += `<div><span class="lbl">Coiffure</span>${segments('lkfam', fams, fam)}<div class="vigs">${dispo.filter((x) => x[2] === fam).map(([v, n]) => vig('coiffure', v, n, look.coiffure === v, TETE, mini({ coiffure: v }))).join('')}</div></div>`;
    h += look.coiffure === 'foulard' ? couleurs('Couleur du foulard', 'foulardC', L.FOULARDS, look.foulardC)
      : vAge < L.AGES_LOOK.teinture ? `<p class="hint">Les colorations sont proposées à partir de ${L.AGES_LOOK.teinture} ans.</p>` : couleurs('Couleur', 'cheveuxC', L.HAIR_COLORS, look.cheveuxC);
    if (lieu) h += choix('Sourcils', 'sourcils', L.SOURCILS, '-31 -22 62 34', 'larges');
  }
  if (rub === 'barbe') h += vAge < L.AGES_LOOK.barbe ? `<p class="hint">Ta barbe n’a pas encore poussé. Reviens à ${L.AGES_LOOK.barbe} ans.</p>` : choix('Barbe et moustache', 'barbe', L.BEARDS, '-40 -22 80 76') + (lieu ? '' : '<p class="hint">Elle apparaît à partir de 17 ans et grisonne avec toi.</p>');
  if (rub === 'maquillage') h += vAge < L.AGES_LOOK.maquillage ? `<p class="hint">Le maquillage est proposé à partir de ${L.AGES_LOOK.maquillage} ans.</p>` : choix('Maquillage', 'maquillage', L.MAQUILLAGES, '-38 -24 76 70') + (look.maquillage === 'aucun' ? '' : couleurs('Rouge à lèvres', 'rouge', L.ROUGES, look.rouge)) + (lieu ? '' : '<p class="hint">Jamais visible sur un enfant : il apparaît à partir de 14 ans.</p>');
  if (rub === 'tenue') {
    const cats = { haut: ['Hauts', L.HAUTS, '-56 -300 112 132'], veste: ['Vestes', L.VESTES, '-58 -300 116 136'], bas: ['Bas', L.BAS, '-64 -212 128 214'], pieds: ['Chaussures', L.PIEDS, '-42 -38 84 42'] };
    const segs = [['style', 'Tenues'], ...Object.entries(cats).map(([k, [n]]) => [k, n])], p = segs.some(([k]) => k === o.piece) ? o.piece : 'style';
    h += segments('lkpiece', segs, p);
    if (p === 'style') h += L.STYLES.map(([st, n]) => grille(n, [0, 1, 2].map((i) => { const tn = L.tenueStyle(st, genre, i); return vig('style', `${st}:${i}`, `${n} ${i + 1}`, Object.keys(tn).every((k) => tn[k] === t[k]), '-70 -352 140 358', pied({ tenue: tn }), 'haute'); }).join(''))).join('');
    else {
      const [n, cat, vb] = cats[p], sansBas = p === 'bas' && ['robe', 'robelongue'].includes(t.haut);
      h += sansBas ? '<p class="hint">Tu portes une robe. Choisis un autre haut pour changer de bas.</p>'
        : `<div><span class="lbl">${n}</span><div class="vigs ${p === 'pieds' ? 'larges' : ''}">${permis(cat, 2).map(([v, nm]) => vig('tenue.' + p, v, nm, t[p] === v, vb, pied({ tenue: { ...t, ...(p === 'haut' ? { veste: 'aucune' } : {}), [p]: v }, acc: [] }), p === 'bas' ? 'haute' : '')).join('')}</div></div>${p === 'veste' && t.veste === 'aucune' ? '' : couleurs('Couleur', `tenue.${p}C`, L.COULEURS_TISSU, t[p + 'C'])}`;
    }
    if (!lieu) h += '<p class="hint">C’est ta tenue de tous les jours. Certains métiers imposent leur uniforme.</p>';
  }
  if (rub === 'accessoires') {
    const VB = { montre: '-74 -204 60 62', bracelets: '14 -204 60 62' };
    for (const [g, n] of [['yeux', 'Lunettes'], ['tete', 'Tête'], ['bijou', 'Bijoux et montres'], ['cou', 'Cou'], ...(lieu ? [] : [['piercing', 'Piercings']])])
      h += grille(n, permis(L.ACCS, 3).filter((x) => x[2] === g).map(([v, nm]) => vig('acc', v, nm, look.acc.includes(v), VB[v] || TETE, VB[v] ? pied({ acc: [v], tenue: { ...t, haut: 'tshirt', veste: 'aucune' } }) : mini({ acc: [v] }))).join(''));
    if (!lieu) h += `<p class="hint">Les piercings n’apparaissent qu’à partir de 16 ans.</p>`;
  }
  if (rub === 'tatouages') {
    const VB = { cou: '-34 -2 68 56', visage: '-38 -24 76 70', mains: '-72 -186 56 46' };
    if (lieu) h += grille('Piercings', permis(L.ACCS, 3).filter((x) => x[2] === 'piercing').map(([v, n]) => vig('acc', v, n, look.acc.includes(v), '-38 -24 76 70', mini({ acc: [v] }))).join(''));
    h += vAge < L.AGES_LOOK.tatouage ? `<p class="hint">Les tatouages sont interdits avant ${L.AGES_LOOK.tatouage} ans.</p>`
      : grille('Tatouages', L.TATOUAGES.map(([v, n]) => vig('tatouages', v, n, look.tatouages.includes(v), VB[v] || (v === 'bras_d' ? '0 -290 84 124' : '-84 -290 84 124'), ['cou', 'visage'].includes(v) ? mini({ tatouages: [v] }) : pied({ tatouages: [v], acc: [], tenue: { ...t, haut: 'debardeur', veste: 'aucune' } }))).join(''))
        + `<p class="hint">${lieu ? 'Effacer un tatouage au laser coûte deux fois son prix.' : 'Jamais visibles avant 18 ans. Les manches longues les cachent.'}</p>`;
  }
  return h;
}
const curseurs = (look, ks) => { const fo = L.formeDe(look); return `<div><span class="lbl">${ks.length > 1 ? 'Réglages fins' : 'Taille'}</span><div class="formes">${L.FORMES.filter(([k]) => ks.includes(k)).map(([k, n]) => `<label class="forme"><span>${n}</span><input type="range" min="-1" max="1" step="0.1" value="${fo[k]}" data-forme="${k}" aria-label="${n}"></label>`).join('')}</div></div>`; };

export const boutonBD = () => `<button class="chip bd ${contoursBDActifs() ? 'on' : ''}" data-a="bd" aria-pressed="${contoursBDActifs()}" title="Affiche ou enlève le trait d’encre autour des personnages">Contours BD</button>`;

// ---------- En jeu ----------
const DESSIN = { coiffeur: 'sparkle', boutique: 'bag', tatoueur: 'edit' };
/** Bloc « Ton apparence » de l'onglet Activités. */
export function apparenceHTML(S) {
  return `<div class="sec"><h3>Ton apparence</h3><div class="lieux">${Object.entries(LIEUX_LOOK).map(([k, l]) => { const ok = accesLieu(S, k); return `<button class="lieu ${ok === true ? '' : 'off'}" data-a="look" data-v="${k}"><b>${l.nom}</b><small>${ok === true ? l.desc : ok}</small></button>`; }).join('')}</div><div class="chips">${boutonBD()}</div></div>`;
}
const cadre = (rub) => (GROS_PLAN.includes(rub) ? '-62 -372 124 124' : '-110 -362 220 372');
export function salonHTML(S, OV) {
  const l = LIEUX_LOOK[OV.lieu], rubs = rubriquesDe(S.id.genre, OV.lieu), rub = rubs.some(([k]) => k === OV.rub) ? OV.rub : rubs[0][0];
  return `<div class="ach-wrap" data-a="overlay" role="dialog" aria-modal="true" aria-label="${l.nom}">
    <div class="ach-card glass salon" data-stop="1">
      <div class="sheet-h"><div><h2>${l.nom}</h2><div class="sub">${esc(l.desc)} · tu as ${euros(Math.max(0, S.money))}</div></div><button class="close" data-a="overlay" aria-label="Fermer">${icon('x', 18)}</button></div>
      <div class="salon-b"><div class="salon-ap" id="salon-ap">${apercuSalon(S, OV, rub)}</div><div class="form" id="salon-form">${editeurHTML({ look: OV.look, genre: S.id.genre, age: S.age, rub, fam: OV.fam, piece: OV.piece, lieu: OV.lieu })}</div></div>
      <div class="salon-pied" id="salon-pied">${piedSalon(S, OV)}</div>
    </div></div>`;
}
export function apercuSalon(S, OV, rub) {
  const h = GROS_PLAN.includes(rub);
  return h ? `<svg viewBox="-56 -62 112 112" aria-hidden="true">${miniAvatarSVG({ look: OV.look, genre: S.id.genre, age: S.age }, 'sal')}</svg>` : `<svg viewBox="${cadre(rub)}" aria-hidden="true">${avatarSVG({ look: OV.look, genre: S.id.genre, age: S.age, outfit: 'perso' }, 'sal')}</svg>`;
}
export function piedSalon(S, OV) {
  const d = devisLook(S, OV.lieu, OV.look), trop = d.total > S.money;
  const txt = d.err ? esc(d.err) : d.lignes.length ? d.lignes.map((x) => `${esc(x.txt)}${x.prix ? ` <em>${euros(x.prix)}</em>` : ''}`).join(' · ') : 'Choisis ce que tu veux changer.';
  return `<p>${txt}</p><button class="btn" data-a="lkreset" ${d.lignes.length || d.err ? '' : 'disabled'}>Annuler</button><button class="btn primary" data-a="lookpay" ${!d.lignes.length || d.err || trop ? 'disabled' : ''}>${trop ? `Il te manque ${euros(d.total - S.money)}` : d.total ? `Payer ${euros(d.total)}` : 'Valider'}</button>`;
}
