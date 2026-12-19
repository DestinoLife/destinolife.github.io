// Sauvegarde locale (localStorage), signée par Hitman. Une base de données pourra remplacer ce module plus tard.
import { AFFAIRES } from '../data/affaires.js';
import { SPECIALITES } from '../data/specialites.js';
import { pouvoirValide } from './pouvoir.js';
import { defiValide } from './defis.js';
import { sign, stringify, parse, comptaOk } from './hitman.js';
import { ASSETS, BUSINESS } from '../data/world.js';
import { CAREERS, DIPLOMES } from '../data/careers.js';
import { AMBITIONS } from '../data/ambitions.js';
import { DESTINS } from '../data/destins.js';
import { SKILLS, FILIERES } from '../data/skills.js';
import { AGENTS } from '../data/fame.js';
import { PROFILS } from './fame.js';
import { LOISIRS, CONFORT } from '../data/lifestyle.js';

const KEY = 'destino.save.v1';
const MARK = 'destino.hm'; // présent dès qu'une sauvegarde signée a été écrite sur ce navigateur
const DEAD = 'destino.dead';
const JOURNAUX = 'destino.hm2'; // vies qui ont un journal financier : le supprimer d'une sauvegarde = fraude // empreintes des vies terminées : on ne ressuscite pas en recollant une vieille sauvegarde
const lifeKey = (s) => `${s.birthT}|${s.gen}|${s.id?.prenom}|${s.id?.nom}`;
const listOf = (k) => { try { const d = parse(localStorage.getItem(k) || '[]'); return Array.isArray(d) ? d : []; } catch { return []; } };
const deadList = () => { try { const d = parse(localStorage.getItem(DEAD) || '[]'); return Array.isArray(d) ? d : []; } catch { return []; } };

let issue = null;
/** Raison d'une fraude constatée au dernier chargement (sauvegarde retouchée ou restaurée), sinon null. */
export const saveIssue = () => issue;

export function save(s, json0) {
  try {
    if (!s.vivant) {
      const d = deadList();
      if (!d.includes(lifeKey(s))) localStorage.setItem(DEAD, stringify([...d, lifeKey(s)].slice(-200)));
    } else if (deadList().includes(lifeKey(s))) return; // onglet périmé : cette vie est déjà terminée ailleurs
    const json = json0 || stringify(s);
    // La signature est écrite dans la même entrée (atomique, même avec plusieurs onglets)
    localStorage.setItem(KEY, json.slice(0, -1) + ',"_h":' + stringify(sign(json)) + '}');
    localStorage.setItem(MARK, '1');
    if (s.compta && !listOf(JOURNAUX).includes(lifeKey(s))) localStorage.setItem(JOURNAUX, stringify([...listOf(JOURNAUX), lifeKey(s)].slice(-200)));
  } catch (e) {
    console.warn('Sauvegarde impossible', e);
  }
}

const shapeOk = (s) => s && typeof s === 'object' && s.v === 1 && s.id && typeof s.id === 'object' && s.stats && typeof s.stats === 'object' &&
  Array.isArray(s.relations) && s.justice && typeof s.justice === 'object' && Array.isArray(s.justice.casier) && Array.isArray(s.queue);

export function load() {
  issue = null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = parse(raw);
    if (!shapeOk(s)) return null;
    const h = s._h;
    delete s._h;
    if (h !== undefined) {
      if (h !== sign(stringify(s))) issue = 'Sauvegarde modifiée à la main';
    } else if (localStorage.getItem(MARK)) issue = 'Signature de la sauvegarde supprimée';
    if (!issue && s.vivant && deadList().includes(lifeKey(s))) issue = 'Restauration d’une vie déjà terminée';
    if (!issue && !s.compta && listOf(JOURNAUX).includes(lifeKey(s))) issue = 'Journal financier supprimé';
    if (!issue && !comptaOk(s)) issue = 'Journal financier falsifié (solde réel ≠ solde attendu)';
    return s;
  } catch {
    return null;
  }
}

export const clearSave = () => localStorage.removeItem(KEY);

// v0.11 : export et import. Le fichier exporté est la sauvegarde signée telle quelle ; à l'import elle passe
// par les mêmes contrôles qu'au chargement (signature, vie terminée, journal financier). En cas d'échec,
// la partie précédente est remise en place.
export const exporterSauvegarde = () => localStorage.getItem(KEY);
export function importerSauvegarde(txt) {
  let d;
  try {
    d = parse(String(txt));
  } catch {
    return 'Fichier illisible.';
  }
  if (!d || typeof d !== 'object' || d._h === undefined) return 'Ce fichier n’est pas une sauvegarde Destino signée.';
  const avant = localStorage.getItem(KEY);
  localStorage.setItem(KEY, String(txt));
  const s = load();
  const why = !s ? 'Sauvegarde invalide.' : issue;
  if (why) {
    if (avant) localStorage.setItem(KEY, avant);
    else localStorage.removeItem(KEY);
    issue = null;
    return why;
  }
  if (avant) localStorage.setItem(KEY + '.bak', avant);
  return null;
}

// Validation stricte d'un état chargé (après migration) : types, bornes et identifiants connus.
// Marges volontaires : seules les valeurs impossibles en jeu sont refusées.
const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
export function validerEtat(s) {
  if (!num(s.money, -1e8, 1e9)) return 'argent';
  if (s.bourse != null && !num(s.bourse, 0, 1e9)) return 'bourse';
  if (s.sale != null && !num(s.sale, -1e8, 1e9)) return 'argent sale';
  if (!num(s.age, 0, 130)) return 'âge';
  if (s.energie != null && !num(s.energie, -1, 60)) return 'énergie';
  for (const k of Object.keys(s.stats)) if (!num(s.stats[k], -1, 101)) return `statistique ${k}`;
  if (!pouvoirValide(s.pouvoir)) return 'pouvoir';
  if (!defiValide(s.defi)) return 'défi';
  if (s.etudes?.niveau != null && !DIPLOMES.includes(s.etudes.niveau)) return 'diplôme';
  if (s.carriere && !own(CAREERS, s.carriere.id)) return 'métier';
  for (const b of s.biens || []) if (!b || !own(ASSETS, b.id) || !num(b.valeur, 0, 1e9)) return 'patrimoine';
  for (const b of s.business || []) if (!b || !own(BUSINESS, b.type) || (b.valo != null && !num(b.valo, -1e9, 1e9)) || (b.px != null && !num(b.px, 0.8, 1.25))) return 'entreprise';
  if (!num(s.justice.prison, 0, 1000)) return 'peine de prison';
  // Chantier Crime et justice : dossiers d'enquête et mesures de mineur bornés
  const dos = s.justice.dossiers;
  if (dos != null && (!Array.isArray(dos) || dos.length > 6 || dos.some((d) => !d || typeof d.m !== 'string' || d.m.length > 80 || !num(d.pr, 0, 100) || !Array.isArray(d.pe) || !num(d.pe[0], 0, 40) || !num(d.pe[1], 0, 40) || !num(d.a, 0, 130)))) return 'dossier d’enquête';
  const hj = s.justice.heritage; // héritage gelé par une enquête
  if (hj != null && (typeof hj !== 'object' || !num(hj.m, 0, 1e7) || typeof hj.motif !== 'string')) return 'héritage gelé';
  if (s.justice.cible != null && !num(s.justice.cible, 0, 1e9)) return 'cible';
  const kj = s.justice.coup; // braquage en préparation
  if (kj != null && (typeof kj !== 'object' || Object.values(kj).some((x) => !(typeof x === 'string' && x.length < 40) && !num(x, 0, 200000)))) return 'braquage';
  const pj = s.justice.pending; // audience en cours : avocat, score et questions bornés
  if (pj && (typeof pj.motif !== 'string' || !Array.isArray(pj.peine) || !num(pj.peine[0], 0, 40) || !num(pj.peine[1], 0, 40) || (pj.av != null && !['ami', 'tenor', 'office'].includes(pj.av)) || (pj.sc != null && !num(pj.sc, -6, 6)) || (pj.n != null && !num(pj.n, 0, 3)) || (pj.nq != null && !num(pj.nq, 2, 3)) || (pj.pr != null && !num(pj.pr, 0, 100)))) return 'procès';
  if (s.justice.mineur != null && (!Array.isArray(s.justice.mineur) || s.justice.mineur.length > 40)) return 'justice des mineurs';
  if (s.reve != null && !own(DESTINS, s.reve)) return 'rêve';
  // v0.10 : ambitions connues et en nombre limité, dettes des proches bornées
  if (s.amb && (!Array.isArray(s.amb.act) || s.amb.act.length > 3 || s.amb.act.some((a) => !own(AMBITIONS, a?.id)))) return 'ambition';
  for (const r of s.relations || []) if (r?.dette != null && !num(r.dette, 0, 1e7)) return 'dette d’un proche';
  for (const r of s.relations || []) if (r?.libere != null && !num(r.libere, 0, 160)) return 'peine d’un proche';
  // v0.12 : compétences connues et bornées, contrat de travail cohérent
  for (const [k, x] of Object.entries(s.comp || {})) if (!own(SKILLS, k) || !num(x, 0, 1500)) return 'compétence';
  for (const [k, x] of Object.entries(s.renoms || {})) if (!own(CAREERS, k) || !num(x, 0, 100)) return 'renom';
  if (s.mem?.photos != null && (!Array.isArray(s.mem.photos) || s.mem.photos.length > 8 || s.mem.photos.some((p) => !p || !num(p.a, 0, 130) || typeof p.o !== 'string'))) return 'album';
  if (s.carriere?.mult != null && !num(s.carriere.mult, 0.5, 1.8)) return 'salaire';
  // Police à accès progressif : école seulement pour la police, poste et garde connus
  if (s.carriere?.ecole != null && (![0, 1].includes(s.carriere.ecole) || (s.carriere.ecole && s.carriere.id !== 'police'))) return 'école';
  if (s.carriere?.poste != null && !['quartier', 'nuit', 'loin'].includes(s.carriere.poste)) return 'affectation';
  // Enquêtes : affaire connue, version 0 ou 1, démarches connues ; bilan en nombres
  const af = s.carriere?.affaire;
  if (af != null && (!own(AFFAIRES, af.id) || ![0, 1].includes(af.v) || !Array.isArray(af.vus) || af.vus.some((k) => !own(AFFAIRES[af.id].sources, k)) || !num(af.visites, 0, 4))) return 'affaire';
  if (s.carriere?.enq != null && (!Array.isArray(s.carriere.enq.faites) || s.carriere.enq.faites.some((id) => !own(AFFAIRES, id)) || ['resolue', 'libre', 'erreur', 'nullite', 'classee'].some((k) => !num(s.carriere.enq[k], 0, 99)))) return 'enquêtes';
  if (s.carriere?.echo != null && (!own(AFFAIRES, s.carriere.echo.id) || !['resolue', 'libre', 'erreur', 'nullite', 'classee'].includes(s.carriere.echo.res))) return 'enquête';
  // Hiérarchie : spécialité connue, formation 0/1, manquements bornés
  if (s.carriere?.spe != null && !own(SPECIALITES, s.carriere.spe)) return 'spécialité';
  if (s.carriere?.form != null && ![0, 1].includes(s.carriere.form)) return 'formation';
  if (s.carriere?.manq != null && !num(s.carriere.manq, 0, 30)) return 'manquements';
  // Intégrité : traces bornées, fautes en nombre raisonnable, procédure connue
  const sv = s.carriere?.svc;
  if (sv != null && (!Array.isArray(sv.vus) || sv.vus.length > 200 || !Array.isArray(sv.journal) || sv.journal.length > 6)) return 'service';
  const ig = s.carriere?.integ;
  if (ig != null && (!num(ig.traces, 0, 100) || !Array.isArray(ig.fautes) || ig.fautes.length > 40 || (ig.igpn && typeof ig.igpn.motif !== 'string'))) return 'intégrité';
  if (s.carriere?.garde != null && !['conjoint', 'grandsparents', 'nounou'].includes(s.carriere.garde)) return 'garde';
  // v0.14 : réputations bornées, contrat, agent et sponsors cohérents
  if (s.rep) {
    if (!num(s.rep.public, 0, 100)) return 'réputation';
    if (s.rep.profil != null && !own(PROFILS, s.rep.profil)) return 'réputation';
    for (const [k, x] of Object.entries(s.rep.milieux || {})) if (!own(CAREERS, k) || !num(x, 0, 100)) return 'réputation';
  }
  if (s.ent) {
    if (s.ent.agent && !own(AGENTS, s.ent.agent.tier)) return 'agent';
    if (s.ent.contrat && (!num(s.ent.contrat.mult, 0.6, 1.8) || !num(s.ent.contrat.reste, 0, 10))) return 'contrat';
    const sp = s.ent.sponsors || [];
    if (sp.length > 2 || sp.some((x) => !num(x.montant, 0, 2e6) || !num(x.reste, 0, 3))) return 'sponsor';
    if ((s.ent.palmares || []).length > 30) return 'palmarès';
    if (s.ent.offre && (!num(s.ent.offre.mult, 0.6, 1.8) || !num(s.ent.offre.annuel, 0, 3e7) || !num(s.ent.offre.saut, 0, 1))) return 'contrat';
    if (s.ent.spOffre && !num(s.ent.spOffre.somme, 0, 2e6)) return 'sponsor';
  }
  // v0.17 : loisirs, permis, aménagement et fils narratifs bornés
  if (s.loisirs) {
    if (!Array.isArray(s.loisirs.act) || s.loisirs.act.length > 2 || s.loisirs.act.some((x) => !own(LOISIRS, x))) return 'loisirs';
    for (const [k, x] of Object.entries(s.loisirs.ans || {})) if (!own(LOISIRS, k) || !num(x, 0, 120)) return 'loisirs';
  }
  if (s.permis != null && typeof s.permis !== 'boolean') return 'permis';
  if (s.confort && !num(s.confort.niv, 0, CONFORT.length - 1)) return 'logement';
  if (s.fils && (s.fils.length > 16 || s.fils.some((f) => typeof f?.id !== 'string' || !num(f.min, 0, 60) || !num(f.max, 0, 60)))) return 'récits';
  // v0.16 : repère historique cohérent
  if (s.histo && !num(s.histo.vu, 1900, 2300)) return 'époque';
  // V1.9 : fil d'actualité borné, paris sur une technologie plafonnés
  if (s.actu) {
    const A = s.actu;
    if (!num(A.vu, 1900, 2300) || !Array.isArray(A.news) || A.news.length > 40 || !Array.isArray(A.tech) || A.tech.length > 20) return 'actualité';
    if (A.marquants != null && (!Array.isArray(A.marquants) || A.marquants.length > 16)) return 'actualité';
    if (A.elus != null && (typeof A.elus !== 'object' || Array.isArray(A.elus) || Object.keys(A.elus).length > 20)) return 'actualité';
    if (!Array.isArray(A.paris) || A.paris.length > 12 || A.paris.some((x) => !num(x?.mise, 1, 60000) || !num(x.k, 0, 6) || !num(x.fin, 1900, 2300))) return 'actualité';
  }
  // v0.15 : profils de rencontre bornés
  if (s.dating) {
    const p = s.dating.profils || [];
    if (p.length > 6 || p.some((x) => !x?.app || !num(x.age, 18, 120) || !num(x.app.exigence, 0, 100) || ![null, true, false].includes(x.app.match))) return 'rencontres';
  }
  if (s.etudes?.filiere != null && !own(FILIERES, s.etudes.filiere)) return 'filière';
  // v0.11 : banque (épargne plafonnée, crédits bornés)
  const b = s.banque;
  if (b) {
    if (!num(b.epargne, 0, 1e7) || !num(b.fiche, 0, 10) || !Array.isArray(b.prets) || b.prets.length > 8) return 'banque';
    for (const p of b.prets) if (!p || !num(p.reste, 0, 1e10) || !num(p.annuite, 0, 1e9) || !num(p.taux, 0, 0.5) || !num(p.ans, 0, 60)) return 'crédit';
    for (const m of Object.values(b.enfants || {})) if (!num(m, 0, 1e6)) return 'livret enfant';
  }
  return null;
}
