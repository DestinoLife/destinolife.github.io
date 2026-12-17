// v1.9.2 · Prise en main : un seul conseil à la fois, au-dessus de « Vieillir », qui mène au bon endroit.
// Lecture seule de l'état : aucune écriture ici.
import { icon } from './icons.js';

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Le conseil le plus utile en ce moment : { txt, btn, a, v } ou null. */
export function conseil(S) {
  if (!S?.vivant || S.age < 3) return null;
  const prison = S.justice?.prison > 0;
  if (S.phone?.unread && S.age >= 11) return { txt: `${S.phone.unread > 1 ? `${S.phone.unread} messages attendent` : 'Un message attend'} ta réponse.`, btn: 'Lire', a: 'phone', v: 'messages' };
  if (S.stats.sante < 35 && !prison) return { txt: `Ta santé est basse (${S.stats.sante}/100). Un médecin peut tout changer.`, btn: 'Ma santé', a: 'tab', v: 'vie' };
  if (S.age >= 18 && !S.carriere && !S.etudes?.cursus && !prison && S.age < 62) return { txt: 'Tu n’as ni travail ni études : sans revenu, ton compte va fondre.', btn: 'Trouver un travail', a: 'tab', v: 'pro' };
  if (S.sale > 0 && !prison) return { txt: 'Ton liquide ne sert à rien tant qu’il n’est pas blanchi.', btn: 'Blanchir', a: 'tab', v: 'crime' };
  if (S.age >= 18 && S.chezParents && S.money >= 8000 && !prison) return { txt: 'Tu as de quoi prendre ton propre logement.', btn: 'Voir les logements', a: 'tab', v: 'biens', x: 'demenager' };
  if (S.energie > 0) return { txt: `Il te reste ${S.energie} éclair${S.energie > 1 ? 's' : ''} cette année : sport, sorties, rencontres… avant de vieillir.`, btn: 'Activités', a: 'tab', v: 'act' };
  return { txt: 'Ton année est bien remplie. Passe à la suivante.', btn: null };
}

export function conseilHTML(S) {
  const c = conseil(S);
  if (!c) return '';
  return `<div class="conseil">${icon('sparkle', 16)}<span>${esc(c.txt)}</span>${c.btn ? `<button class="btn sm" data-a="${c.a}" data-v="${c.v}"${c.x ? ` data-x="${c.x}"` : ''}>${esc(c.btn)}</button>` : ''}<button class="conseil-x" data-a="tipsoff" aria-label="Masquer les conseils" title="Masquer les conseils">${icon('x', 14)}</button></div>`;
}
