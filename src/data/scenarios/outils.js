// Outillage des scénarios « Vraies vies » : écriture courte, mêmes règles que les autres événements.
// E(id, catégorie, [âge min, âge max], texte, choix, options)
//   options : si(s) condition · qui(s) liste de proches possibles (l'un d'eux devient {pnj}) · an / finAn années d'existence
//             w poids · multi peut revenir · rue possible à la rue · inconnu crée {nomFil}
// c(libellé, effets, résultat, options)            choix simple
// x(libellé, chance, [effets, résultat], [effets, résultat], options)   choix risqué (cout : payé d'avance)
// Dans les effets : p = affection du proche {pnj} ; seme = ['suite', min, max] plante un récit qui revient plus tard (voir suite).
// Un choix qui coûte de l'argent affiche son prix et se grise si le joueur ne peut pas payer.
import { pick, euros } from '../../engine/rng.js';
import { CAREERS } from '../careers.js';
import { CARRIERES_RECONVERSION } from '../fame.js';
import { exposerFil, filDe } from '../../engine/stories.js';
import { lienNomBas } from '../../engine/npc.js';

// ---------- Conditions ----------
const vivants = (s, ...liens) => s.relations.filter((r) => r.vivant && liens.includes(r.lien));
export const annee = (s) => new Date(s.t).getUTCFullYear();
export const st = (s, k) => s.stats[k];
export const conj = (s) => vivants(s, 'partenaire', 'conjoint');
export const marie = (s) => vivants(s, 'conjoint');
export const seul = (s) => !conj(s).length;
export const veuf = (s) => seul(s) && s.relations.some((r) => !r.vivant && r.veuvage);
export const enf = (a, b) => (s) => vivants(s, 'enfant').filter((r) => r.age >= a && r.age <= b);
export const petit = (a, b) => (s) => vivants(s, 'petitenfant').filter((r) => r.age >= a && r.age <= b);
export const parent = (a = 0, b = 130) => (s) => vivants(s, 'mere', 'pere').filter((r) => r.age >= a && r.age <= b);
export const fratrie = (s) => vivants(s, 'fratrie').filter((r) => r.age >= 18);
export const ami = (s) => vivants(s, 'ami').filter((r) => Math.abs(r.age - s.age) <= 15);
export const ex = (s) => vivants(s, 'ex');
export const job = (...ids) => (s) => ids.includes(s.carriere?.id) && !s.carriere.ecole; // à l'école de police, pas encore en service
export const catJob = (s) => (s.carriere ? CAREERS[s.carriere.id].cat : null);
export const salarie = (s) => ['classique', 'police', 'militaire'].includes(catJob(s)) && s.carriere.voie !== 'freelance' && !s.carriere.ecole;
// Vraie entreprise (fête de fin d'année, entretien annuel, produit falsifié) : ni police, ni armée, ni métiers de reconversion
export const entreprise = (s) => salarie(s) && catJob(s) === 'classique' && !CARRIERES_RECONVERSION[s.carriere.id];
export const bureau = (s) => ['commercial', 'comptable', 'developpeur', 'directeur_artistique', 'avocat'].includes(s.carriere?.id);
export const sansJob = (s) => !s.carriere && !s.pension && !s.etudes.cursus;
export const retraite = (s) => s.age >= 60 && !s.carriere;
export const loge = (s) => !s.chezParents && !['rue', 'bidonville', 'foyer', 'pays'].includes(s.logement);
export const immeuble = (s) => loge(s) && ['hlm', 'studio', 'appart', 'colocation', 'loft'].includes(s.logement);
export const jardin = (s) => loge(s) && ['maison', 'villa'].includes(s.logement);
export const proprio = (s) => loge(s) && s.proprio;
export const locataire = (s) => loge(s) && !s.proprio;
export const eleve = (s) => ['ecole', 'lycee'].includes(s.etudes.cursus);
export const etudiant = (s) => !!s.etudes.cursus && !eleve(s);
export const voiture = (s) => (s.biens || []).some((b) => ['citadine', 'compacte', 'suv', 'electrique', 'sport', 'collection'].includes(b.id));
// Chance de réussite : base + statistique / 200
export const S = (k, base = 0.3) => (s) => base + s.stats[k] / 200;

// ---------- Construction ----------
function effets(fx) {
  if (!fx || typeof fx === 'function') return fx || undefined;
  const { p, seme, ...o } = fx;
  if (p) o.pnj = { ...o.pnj, rel: p };
  if (!seme) return o;
  const [id, min, max] = seme;
  return (s) => ({ ...o, graine: { id, min, max, data: { nomFil: s.tmp.nomFil || s.tmp.pnj || '', g: s.tmp.g || 'h' } } });
}
function prix(ch, cout) {
  const si = ch.c;
  ch.c = (s) => s.money >= cout && (!si || si(s));
  ch.h = ch.h ? `${euros(cout)} · ${ch.h}` : euros(cout);
  return ch;
}
export function c(t, fx, r, { si, h } = {}) {
  const ch = { t, r };
  if (h) ch.h = h;
  if (si) ch.c = si;
  const f = effets(fx);
  if (f) ch.fx = f;
  return fx && fx.money < 0 ? prix(ch, -fx.money) : ch;
}
export function x(t, p, ok, ko, { si, h, cout } = {}) {
  const issue = ([fx, r], q) => { const f = effets(fx); return f ? { p: q, fx: f, r } : { p: q, r }; };
  const ch = { t, out: [issue(ok, p), issue(ko, 1)] };
  if (h) ch.h = h;
  if (si) ch.c = si;
  if (cout) { ch.fx = { money: -cout }; prix(ch, cout); }
  return ch;
}

const PF = ['Solène', 'Awa', 'Mathilde', 'Leïla', 'Noémie', 'Ines', 'Carole', 'Fanta', 'Justine', 'Rania'];
const PH = ['Bastien', 'Karim', 'Romain', 'Ibrahima', 'Olivier', 'Yanis', 'Cédric', 'Mehdi', 'Julien', 'Anh'];
function inconnu(s) {
  const g = pick(['h', 'f']);
  Object.assign(s.tmp, { nomFil: pick(g === 'f' ? PF : PH), g, pil: g === 'f' ? 'elle' : 'il', Pil: g === 'f' ? 'Elle' : 'Il', pe: g === 'f' ? 'e' : '', ple: g === 'f' ? 'la' : 'le', plui: g === 'f' ? 'elle' : 'lui' });
}
function cible(s, r) {
  if (!r) return;
  const f = r.genre === 'f', plien = lienNomBas(r);
  Object.assign(s.tmp, { pnjId: r.id, pnj: r.prenom, g: r.genre, plien, Plien: plien[0].toUpperCase() + plien.slice(1), pil: f ? 'elle' : 'il', Pil: f ? 'Elle' : 'Il', pe: f ? 'e' : '', ple: f ? 'la' : 'le', plui: f ? 'elle' : 'lui', page: r.age });
  s.avec = [r.id];
}

// Par défaut : en France, libre, sous un toit, une seule fois par vie
export function E(id, cat, age, txt, ch, o = {}) {
  const cond = (s) => {
    if (s.id.statut === 'au_pays' || s.cavale || s.flags.cavale || s.expat || s.voyage) return false;
    if (!o.rue && !s.chezParents && ['rue', 'bidonville'].includes(s.logement)) return false;
    const an = annee(s);
    if ((o.an && an < o.an) || (o.finAn && an > o.finAn)) return false;
    if (o.qui && !o.qui(s).length) return false;
    return !o.si || !!o.si(s);
  };
  const pre = o.qui || o.inconnu ? (s) => { if (o.inconnu) inconnu(s); if (o.qui) cible(s, pick(o.qui(s))); } : undefined;
  // V1.5 : une scène qui ne dépend que de l'âge (ni situation ni proche) pèse moitié moins : les vies se ressemblent moins.
  const w = o.w ?? (o.si || o.qui ? null : 0.5);
  return { id, cat, age, cond, txt, ch, ...(pre && { pre }), ...(o.multi ? {} : { once: 1 }), ...(w != null && { w }) };
}
// Suite d'un récit semé plus tôt : jamais tirée au hasard
export function suite(id, cat, txt, ch, si) {
  const clos = (fx) => (typeof fx === 'function' ? (s) => ({ ...fx(s), finFil: 1 }) : { ...fx, finFil: 1 });
  for (const k of ch) {
    if (k.out) k.out.forEach((z) => (z.fx = clos(z.fx)));
    else k.fx = clos(k.fx);
  }
  return { id, cat, w: 0, cond: (s) => filDe(s, id) && (!si || !!si(s)), pre: exposerFil, txt, ch };
}
