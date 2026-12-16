// v0.17 « Lifestyle » : loisirs pratiqués dans la durée, permis et véhicules, aménagement du logement.
import { rnd, pick, clamp, euros } from './rng.js';
import { rand } from './hitman.js';
import { addLog, newPerson, tpl } from './core.js';
import { ASSETS } from '../data/world.js';
import { LOISIRS, NIVEAUX_LOISIR, MAX_LOISIRS, VEHICULES, PERMIS, CONFORT } from '../data/lifestyle.js';
import { DEPUIS } from '../data/epoques.js';
import { loisirALaMode } from './actu.js';

const annee = (s) => new Date(s.t).getUTCFullYear();
const enPrison = (s) => (s.justice?.prison || 0) > 0;

export function migrateLifestyle(s) {
  if (!s.loisirs) s.loisirs = { act: [], ans: {} };
  if (s.permis === undefined) s.permis = s.biens?.some((b) => VEHICULES[b.id]?.permis) ? true : s.age >= 25 && rand() < 0.75;
  if (!s.confort) s.confort = { niv: 0, lieu: null };
  return s;
}

// ---------- Loisirs ----------
export const loisirDispo = (s, id) => !!LOISIRS[id] && !(LOISIRS[id].depuis && annee(s) < LOISIRS[id].depuis) && !(DEPUIS.loisir?.[id] && annee(s) < DEPUIS.loisir[id]);
export const niveauLoisir = (s, id) => {
  const a = s.loisirs?.ans?.[id] || 0;
  let n = NIVEAUX_LOISIR[0][1];
  for (const [min, nom] of NIVEAUX_LOISIR) if (a >= min) n = nom;
  return n;
};
export const loisirDe = (s) => {
  const id = s.loisirs?.act?.[0];
  return id ? { id, ...LOISIRS[id] } : null;
};
export function toggleLoisir(s, id) {
  migrateLifestyle(s);
  if (!LOISIRS[id]) return { r: '', err: true };
  const L = s.loisirs;
  if (L.act.includes(id)) {
    L.act = L.act.filter((x) => x !== id);
    return { r: `Tu mets de côté : ${LOISIRS[id].nom.toLowerCase()}.` };
  }
  if (s.age < 6) return { r: 'Trop jeune pour un loisir régulier.', err: true };
  if (enPrison(s)) return { r: 'Impossible en détention.', err: true };
  if (!loisirDispo(s, id)) return { r: 'Ça n’existe pas encore à ton époque.', err: true };
  if (L.act.length >= MAX_LOISIRS) return { r: `${MAX_LOISIRS} loisirs à la fois, pas plus : le temps manque.`, err: true };
  L.act.push(id);
  return { r: `Nouveau loisir : ${LOISIRS[id].nom.toLowerCase()}.`, good: true };
}

// ---------- Permis et véhicules ----------
export const vehicules = (s) => (s.biens || []).filter((b) => VEHICULES[b.id]).map((b) => ({ ...b, ...VEHICULES[b.id], nom: ASSETS[b.id].nom }));
export const vehiculeCouts = (s) => vehicules(s).reduce((t, v) => t + v.cout, 0);
// Achat d'un véhicule : permis, âge et époque (appelé par buyAsset)
export function peutAcheterVehicule(s, id) {
  const v = VEHICULES[id];
  if (!v) return true;
  if (v.permis && !s.permis) return 'Il te faut le permis de conduire (onglet Biens).';
  if (v.age && s.age < v.age) return `À partir de ${v.age} ans.`;
  return true;
}
export function passerPermis(s) {
  migrateLifestyle(s);
  if (s.permis) return { r: 'Tu as déjà ton permis.', err: true };
  if (s.age < PERMIS.age) return { r: `Le permis se passe à partir de ${PERMIS.age} ans.`, err: true };
  if (enPrison(s)) return { r: 'Impossible en détention.', err: true };
  if (s.energie <= 0) return { r: 'Plus d’énergie cette année.', err: true };
  if (s.money < PERMIS.prix) return { r: `Il te faut ${euros(PERMIS.prix)} pour l’auto-école.`, err: true };
  s.energie--;
  s.money -= PERMIS.prix;
  const ok = rand() < clamp(0.55 + s.stats.intel / 400 + (s.comp?.mental || 0) / 3000, 0.3, 0.92);
  if (ok) {
    s.permis = true;
    s.stats.bonheur = clamp(s.stats.bonheur + 6);
    addLog(s, 'Permis de conduire obtenu !');
    return { r: tpl('Reçu{e} du premier coup ! Le permis est à toi.', s), good: true };
  }
  addLog(s, 'Recalé{e} au permis de conduire.');
  return { r: tpl('Recalé{e}. Il faudra repasser l’examen (et repayer).', s) };
}

// ---------- Aménagement du logement ----------
const lieu = (s) => (s.chezParents ? 'parents' : s.logement);
export const confortNiv = (s) => (s.confort && s.confort.lieu === lieu(s) ? s.confort.niv : 0);
export function amenager(s) {
  migrateLifestyle(s);
  if (s.age < 18 || s.chezParents) return { r: 'Il faut ton propre logement pour l’aménager.', err: true };
  if (['rue', 'bidonville', 'foyer'].includes(s.logement)) return { r: 'Impossible d’aménager ici.', err: true };
  if (enPrison(s)) return { r: 'Impossible en détention.', err: true };
  const n = confortNiv(s);
  const next = CONFORT[n + 1];
  if (!next) return { r: 'Ton intérieur est déjà parfait.', err: true };
  if (s.money < next.prix) return { r: `Il te faut ${euros(next.prix)}.`, err: true };
  s.money -= next.prix;
  s.confort = { niv: n + 1, lieu: lieu(s) };
  s.stats.bonheur = clamp(s.stats.bonheur + 3);
  addLog(s, `Aménagement de ton logement : ${next.nom.toLowerCase()} (${euros(next.prix)}).`);
  return { r: `Ton intérieur est désormais « ${next.nom.split(' :')[0]} ».`, good: true };
}

// ---------- Tour annuel ----------
export function lifestyleTick(s) {
  migrateLifestyle(s);
  const st = s.stats;
  let evt = null;
  if (!enPrison(s)) {
    // Loisirs : plaisir, progression, rencontres ; le coût est payé chaque année
    for (const id of [...s.loisirs.act]) {
      const L = LOISIRS[id];
      if (!L) continue;
      if (s.money < L.cout && s.age >= 18) { s.loisirs.act = s.loisirs.act.filter((x) => x !== id); addLog(s, `Plus les moyens de continuer : ${L.nom.toLowerCase()}.`); continue; }
      if (s.age >= 18) s.money -= L.cout;
      s.loisirs.ans[id] = (s.loisirs.ans[id] || 0) + 1;
      const usure = s.loisirs.ans[id] > 12 ? 0.6 : 1;
      for (const [k, v] of Object.entries(L.fx)) st[k] = clamp(st[k] + Math.round(v * usure));
      const mode = loisirALaMode(s, id); // V1.9 : un loisir à la mode rend plus heureux et plus entouré
      if (mode) st.bonheur = clamp(st.bonheur + 2);
      if (L.xp && s.comp) for (const [k, v] of Object.entries(L.xp)) s.comp[k] = Math.min(1500, (s.comp[k] || 0) + Math.round(v * 0.5));
      if (L.social && rand() < L.social * (mode ? 0.55 : 0.35) && s.relations.filter((r) => r.vivant && r.lien === 'ami').length < 10) {
        const g = pick(['h', 'f']);
        const a = newPerson(s, 'ami', { genre: g, age: clamp(s.age + rnd(-6, 6), 8, 99), rel: rnd(55, 72) });
        s.relations.push(a);
        addLog(s, `Au club de ${L.nom.toLowerCase()}, tu sympathises avec ${a.prenom}.`);
      }
      if (L.sport && rand() < 0.03) { st.sante = clamp(st.sante - 6); addLog(s, `Petite blessure en pratiquant : ${L.nom.toLowerCase()}.`); }
      if (!evt && s.loisirs.ans[id] >= 5 && s.age - (s.loisirs.concours ?? -99) >= 6 && rand() < 0.08) { evt = 'loisir_concours'; s.loisirs.concours = s.age; }
    }
    // Véhicules : liberté et plaisir, mais pannes, radars et accidents
    const vs = vehicules(s);
    if (vs.length) {
      const best = vs.reduce((a, b) => (a.bonheur >= b.bonheur ? a : b));
      st.bonheur = clamp(st.bonheur + best.bonheur);
      if (best.prestige) st.charisme = clamp(st.charisme + best.prestige);
      const risque = vs.reduce((m, v) => Math.max(m, v.risque || 0), 0) * ((s.addic?.alcool || 0) >= 40 ? 3 : 1);
      if (!evt && rand() < risque) evt = 'accident_vehicule';
      else if (!evt && rand() < 0.07) evt = 'panne';
      else if (!evt && vs.some((v) => v.permis) && rand() < 0.06) evt = 'radar';
    }
    // Un intérieur soigné rend heureux
    const c = CONFORT[confortNiv(s)];
    if (c?.bonheur) st.bonheur = clamp(st.bonheur + Math.round(c.bonheur / 2));
  }
  if (evt) s.queue.push(evt);
}
