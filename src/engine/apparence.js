// Changer d'apparence pendant la partie : coiffeur, boutique de vêtements, salon de tatouage et piercing.
// Le moteur ne fait confiance à rien : il recalcule le prix et refuse ce qui n'est pas de l'âge du personnage.
import {
  lookComplet, HAIRSTYLES, BEARDS, SOURCILS, MAQUILLAGES, ACCS, TATOUAGES, HAUTS, VESTES, BAS, PIEDS, STYLES, AGES_LOOK, estNaturelle,
} from '../data/look.js';
import { addLog } from './core.js';
import { clamp, euros } from './rng.js';

const PIERCING = 16;
export const LIEUX_LOOK = {
  coiffeur: { nom: 'Coiffeur', desc: 'Coupe, couleur, barbe et maquillage', age: 8, jeune: 'Tu es encore trop jeune : ce sont tes parents qui décident de ta coupe.' },
  boutique: { nom: 'Boutique', desc: 'Vêtements pièce par pièce et accessoires', age: 12, jeune: 'Avant 12 ans, ce sont tes parents qui achètent tes vêtements.' },
  tatoueur: { nom: 'Tatouage et piercing', desc: 'Piercings dès 16 ans, tatouages dès 18 ans', age: PIERCING, jeune: 'Interdit avant 16 ans pour un piercing, 18 ans pour un tatouage.' },
};
const PRIX = {
  coiffure: 30, teinture: 65, naturel: 45, foulard: 15, barbe: 15, sourcils: 12, maquillage: 25, rouge: 12,
  haut: 25, bas: 45, pieds: 80, veste: 90, hauts: { pull: 45, colroule: 40, sweat: 45, hoodie: 55, chemise: 40, robe: 60, robelongue: 85 }, vestes: { cuir: 190, blazer: 150, manteau: 180, doudoune: 160 }, ville: 120, bottines: 130,
  acc: { lunettes: 90, rondes: 90, papillon: 90, soleil: 60, aviateur: 120, casque: 130, chapeau: 45, chaine: 450, pendentif: 110, perles: 240, montre: 180, creoles: 45, boucles: 35 }, accBase: 25,
  piercing: 55, tatouages: { cou: 220, visage: 350, mains: 180, bras_g: 900, bras_d: 900, avantbras: 130 }, laser: 2,
};
const HEX = /^#[0-9a-f]{6}$/i;
const existe = (cat, id) => cat.some((x) => x[0] === id);
const nom = (cat, id) => cat.find((x) => x[0] === id)?.[1] || id;
const ageOk = (cat, id, i, age) => age >= (cat.find((x) => x[0] === id)?.[i] ?? 0);
const CATS = { haut: HAUTS, veste: VESTES, bas: BAS, pieds: PIEDS };
const prixPiece = (k, id) => (k === 'haut' ? PRIX.hauts[id] : k === 'veste' ? PRIX.vestes[id] : PRIX[id]) ?? PRIX[k];

export function accesLieu(s, lieu) {
  const L = Object.hasOwn(LIEUX_LOOK, lieu) ? LIEUX_LOOK[lieu] : null;
  if (!L) return 'Cette adresse n’existe pas.';
  if (!s.vivant) return 'Cette vie est terminée.';
  if (s.justice?.prison > 0) return 'Impossible en détention.';
  if (s.age < L.age) return L.jeune;
  return true;
}

/** Compare l'apparence actuelle et celle demandée, dans la limite de ce que vend ce lieu : { look, lignes, total, err } */
export function devisLook(s, lieu, voulu) {
  const av = lookComplet(s.look, s.id.genre), ap = lookComplet(s.look, s.id.genre), lignes = [], age = s.age, v = voulu || {};
  const ligne = (txt, prix) => lignes.push({ txt, prix });
  const non = (err) => ({ err, look: s.look, lignes: [], total: 0 });
  if (lieu === 'coiffeur') {
    if (v.coiffure !== av.coiffure && v.coiffure) {
      if (!existe(HAIRSTYLES, v.coiffure) || !ageOk(HAIRSTYLES, v.coiffure, 3, age)) return non('Cette coiffure n’est pas pour ton âge.');
      ap.coiffure = v.coiffure;
      ligne(nom(HAIRSTYLES, v.coiffure), v.coiffure === 'foulard' ? PRIX.foulard : PRIX.coiffure);
    }
    if (v.cheveuxC !== av.cheveuxC && v.cheveuxC) {
      if (!HEX.test(v.cheveuxC)) return non('Couleur inconnue.');
      if (age < AGES_LOOK.teinture) return non(`Pas de teinture avant ${AGES_LOOK.teinture} ans.`);
      ap.cheveuxC = v.cheveuxC;
      ligne('Couleur', estNaturelle(v.cheveuxC) ? PRIX.naturel : PRIX.teinture);
    }
    if (v.foulardC !== s.look.foulardC && HEX.test(v.foulardC || '') && (v.coiffure || av.coiffure) === 'foulard') {
      ap.foulardC = v.foulardC;
      if (ap.coiffure === av.coiffure) ligne('Nouveau foulard', PRIX.foulard);
    }
    if (v.barbe !== (av.barbe || 'none') && v.barbe) {
      if (s.id.genre === 'f' || age < AGES_LOOK.barbe || !existe(BEARDS, v.barbe)) return non('Pas de barbe à cet âge.');
      ap.barbe = v.barbe;
      ligne(v.barbe === 'none' ? 'Rasage' : `Barbe : ${nom(BEARDS, v.barbe).toLowerCase()}`, PRIX.barbe);
    }
    if (v.sourcils !== av.sourcils && existe(SOURCILS, v.sourcils)) { ap.sourcils = v.sourcils; ligne('Sourcils', PRIX.sourcils); }
    if (v.maquillage !== av.maquillage && existe(MAQUILLAGES, v.maquillage)) {
      if (age < AGES_LOOK.maquillage) return non(`Pas de maquillage avant ${AGES_LOOK.maquillage} ans.`);
      ap.maquillage = v.maquillage;
      ligne(v.maquillage === 'aucun' ? 'Sans maquillage' : `Maquillage ${nom(MAQUILLAGES, v.maquillage).toLowerCase()}`, v.maquillage === 'aucun' ? 0 : PRIX.maquillage);
    }
    if (v.rouge !== av.rouge && HEX.test(v.rouge || '') && age >= AGES_LOOK.maquillage) { ap.rouge = v.rouge; ligne('Rouge à lèvres', PRIX.rouge); }
  }
  if (lieu === 'boutique') {
    const t = { ...av.tenue }, vt = v.tenue || {};
    let achat = false;
    for (const k of Object.keys(CATS)) {
      const id = vt[k] ?? t[k], c = vt[k + 'C'] ?? t[k + 'C'];
      if (id === t[k] && (c === t[k + 'C'] || (k === 'veste' && id === 'aucune'))) continue;
      if (!existe(CATS[k], id) || !HEX.test(c || '')) return non('Article inconnu.');
      if (id !== t[k] && !ageOk(CATS[k], id, 2, age)) return non('Cet article n’existe pas à ta taille.');
      t[k] = id;
      t[k + 'C'] = c;
      achat = true;
      if (id !== 'aucune') ligne(nom(CATS[k], id), prixPiece(k, id));
    }
    if (achat) ap.tenue = t;
    if (existe(STYLES, v.style) && achat) ap.style = v.style;
    const bijou = (k) => ACCS.find((x) => x[0] === k)?.[2] !== 'piercing';
    const avant = av.acc.filter(bijou), apres = [...new Set(Array.isArray(v.acc) ? v.acc : av.acc)].filter(bijou);
    for (const k of apres) if (!avant.includes(k)) {
      if (!existe(ACCS, k) || !ageOk(ACCS, k, 3, age)) return non('Cet accessoire n’est pas pour ton âge.');
      ligne(nom(ACCS, k), PRIX.acc[k] ?? PRIX.accBase);
    }
    if (apres.length !== avant.length || apres.some((k) => !avant.includes(k))) {
      ap.acc = [...apres, ...av.acc.filter((k) => !bijou(k))];
      avant.filter((k) => !apres.includes(k)).forEach((k) => ligne(`Ranger : ${nom(ACCS, k).toLowerCase()}`, 0));
    }
  }
  if (lieu === 'tatoueur') {
    const p = (k) => ACCS.find((x) => x[0] === k)?.[2] === 'piercing';
    const avant = av.acc.filter(p), apres = [...new Set(Array.isArray(v.acc) ? v.acc : av.acc)].filter(p);
    for (const k of apres) if (!avant.includes(k)) {
      if (age < PIERCING) return non(`Pas de piercing avant ${PIERCING} ans.`);
      ligne(`Piercing : ${nom(ACCS, k).toLowerCase()}`, PRIX.piercing);
    }
    avant.filter((k) => !apres.includes(k)).forEach((k) => ligne(`Retirer : ${nom(ACCS, k).toLowerCase()}`, 0));
    if (apres.length !== avant.length || apres.some((k) => !avant.includes(k))) ap.acc = [...av.acc.filter((k) => !p(k)), ...apres];
    const tAv = av.tatouages, tAp = [...new Set(Array.isArray(v.tatouages) ? v.tatouages : tAv)];
    const neufs = tAp.filter((k) => !tAv.includes(k)), effaces = tAv.filter((k) => !tAp.includes(k));
    if (neufs.length || effaces.length) {
      if (age < AGES_LOOK.tatouage) return non(`Pas de tatouage avant ${AGES_LOOK.tatouage} ans.`);
      if (neufs.some((k) => !existe(TATOUAGES, k))) return non('Motif inconnu.');
      neufs.forEach((k) => ligne(`Tatouage : ${nom(TATOUAGES, k).toLowerCase()}`, PRIX.tatouages[k]));
      effaces.forEach((k) => ligne(`Laser : ${nom(TATOUAGES, k).toLowerCase()}`, PRIX.tatouages[k] * PRIX.laser));
      ap.tatouages = tAp;
    }
  }
  return { look: ap, lignes, total: lignes.reduce((t, l) => t + l.prix, 0) };
}

export function changerLook(s, lieu, voulu) {
  const ok = accesLieu(s, lieu);
  if (ok !== true) return { r: ok, err: true };
  const d = devisLook(s, lieu, voulu);
  if (d.err) return { r: d.err, err: true };
  if (!d.lignes.length) return { r: 'Tu n’as rien changé.', err: true };
  if (s.money < d.total) return { r: `Il te faut ${euros(d.total)}.`, err: true };
  if (d.total) s.money -= d.total;
  s.look = d.look;
  // Le plaisir du changement ne compte qu'une fois par an : pas de bonheur à volonté
  if (d.total && s.lookAn !== s.age) {
    s.lookAn = s.age;
    s.stats.bonheur = clamp(s.stats.bonheur + 2);
  }
  addLog(s, `${{ coiffeur: 'Passage chez le coiffeur', boutique: 'Nouvelle tenue', tatoueur: 'Passage au salon de tatouage' }[lieu]} : ${d.lignes.map((l) => l.txt.toLowerCase()).join(', ')}${d.total ? ` (${euros(d.total)})` : ''}.`);
  return { r: d.total ? `C’est fait, pour ${euros(d.total)}.` : 'C’est fait.', good: true };
}
