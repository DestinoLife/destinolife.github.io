// Corruption et intégrité dans la police, étape 4 du plan police (docs/ROADMAP_REJOUABILITE_ET_DESTINS.md § 20.7).
// Une faute laisse des traces ; les traces font naître un soupçon ; l'inspection (IGPN) enquête ; la décision dépend
// des preuves et de ce que le policier a reconnu. Une accusation n'est pas une culpabilité : un innocent est blanchi,
// un coupable sans preuves suffisantes peut être « classé au bénéfice du doute », et il le sait.
// Rien ici n'explique comment corrompre ou dissimuler : seulement des choix, et ce qu'ils coûtent.
// Scènes : src/data/scenarios/integrite.js (int_*).
import { addLog, apply, registerFx, salary } from './core.js';
import { souvenir } from './npc.js';
import { chance, clamp, pick, rnd } from './rng.js';
import { enService, equipier } from './police.js';

const I0 = () => ({ fautes: [], traces: 0, signal: 0, silence: [], vus: [], tenu: null, igpn: null, sanction: null, repare: 0 });
/** L'état d'intégrité du policier (créé à la demande, jamais affiché tel quel). */
export const integ = (s) => (s.carriere ? (s.carriere.integ ??= I0()) : I0());
const collegues = (s) => s.relations.filter((r) => r.vivant && r.lien === 'collegue' && r.de === 'police');
const proche = (s) => s.relations.find((r) => r.vivant && ['fratrie', 'ami', 'neveu'].includes(r.lien) && r.age >= 16);

// Ce qu'on te reproche, tel que l'inspection l'écrit
export const MOTIFS = {
  rapport: 'un compte rendu mensonger', proche: 'une procédure qui a disparu', info: 'des fuites sur une enquête',
  chiffres: 'des plaintes requalifiées', scelles: 'des scellés qui ont fondu', enveloppe: 'des enveloppes en liquide',
  chantage: 'des informations transmises à un tiers', bavure: 'des violences couvertes', denonciation: 'une lettre anonyme',
};

// Les tentations (§ 20.7) : une par an au plus, chacune une seule fois, sauf l'enveloppe qui revient
export const TENTATIONS = [
  { id: 'int_rapport', si: (s) => !!equipier(s, 'binome') },
  { id: 'int_proche', si: (s) => !!proche(s), prep: (s) => { integ(s).proche = proche(s).id; } },
  { id: 'int_info', si: (s) => (s.carriere.enq?.faites?.length || 0) > 0 },
  { id: 'int_chiffres', si: (s) => equipier(s, 'chefbrigade')?.trait === 'carriere' },
  { id: 'int_scelles', si: (s) => s.carriere.annees >= 3 },
];

/** Ouvre une enquête interne : un soupçon, rien de plus pour l'instant. */
function ouvrir(s, motif) {
  const I = integ(s);
  I.igpn = { an: s.age, motif, faux: !I.fautes.length };
  s.queue.push('int_igpn_soupcon');
}

export function integriteTick(s) {
  const k = s.carriere;
  if (!enService(s) || s.justice.prison > 0 || !k.poste || k.annees < 1) return;
  const I = integ(s);
  // Une procédure en cours : la décision tombe l'année suivante
  if (I.igpn) { if (s.age > I.igpn.an && !I.igpn.fin) s.queue.push('int_igpn_decision'); return; }
  // Après une sanction ou des aveux, le temps de se reconstruire
  if (I.sanction && !I.repare && s.age > I.sanction.an) { I.repare = 1; s.queue.push('int_reparer'); return; }
  // Les traces finissent par se voir
  if (I.traces > 0 && chance(Math.min(0.6, I.traces / 140))) return ouvrir(s, I.fautes.at(-1)?.id || 'denonciation');
  // Un rival qui te déteste peut te dénoncer à tort
  const rv = equipier(s, 'rival');
  if (rv && rv.rel < 25 && chance(0.07)) return ouvrir(s, 'denonciation');
  if (I.lanceur && !I.lanceurVu && s.age > I.lanceur) { I.lanceurVu = 1; s.queue.push('int_lanceur'); return; }
  if (I.tenu && chance(0.5)) { s.queue.push('int_chantage'); return; }
  if (I.enveloppe && chance(0.5)) { s.queue.push('int_enveloppe'); return; }
  if (I.silence.length && chance(0.4)) { s.queue.push('int_remords'); return; }
  // L'intégrité se remarque aussi
  if (I.signal >= 2 && !I.fautes.length && !I.vus.includes('int_reconnu')) { I.vus.push('int_reconnu'); s.queue.push('int_reconnu'); return; }
  if (!chance(0.3)) return;
  const t = TENTATIONS.filter((x) => !I.vus.includes(x.id) && x.si(s));
  if (!t.length) return;
  const x = pick(t);
  I.vus.push(x.id);
  x.prep?.(s);
  s.queue.push(x.id);
}

/** Ce que l'inspection peut établir, de 0 à 100. */
export function preuves(s) {
  const I = integ(s), p = I.igpn || {};
  if (p.aveu) return 100;
  return clamp(I.traces + (p.coop ? 8 : 0) - (p.avocat ? 15 : 0) + (I.temoin ? 25 : 0));
}
/** La décision, calculée sur les faits : blanchi, doute, blame, suspension, revocation, poursuites. */
export function decision(s) {
  const I = integ(s), p = I.igpn;
  if (!I.fautes.length) return 'blanchi';
  const pr = preuves(s), g = I.fautes.reduce((a, f) => a + f.g, 0);
  if (pr < 35) return 'doute';
  let n = g >= 5 ? 3 : g >= 3 ? 2 : 1;
  if (p.aveu) n -= 1;
  if (pr < 60) n = Math.min(n, 1);
  if (n >= 3 && pr >= 75 && !p.aveu && I.fautes.some((f) => f.argent)) return 'poursuites';
  return ['blame', 'blame', 'suspension', 'revocation'][n];
}

// Une faute : jamais visible tout de suite, mais elle reste
registerFx('faute', (s, [id, g, argent]) => {
  const I = integ(s);
  I.fautes.push({ id, g, an: s.age, ...(argent ? { argent: 1 } : {}) });
  I.traces = clamp(I.traces + g * 12 + rnd(0, 8));
});
// Quelqu'un sait, et s'en servira
registerFx('tenu', (s, v) => { integ(s).tenu = v || null; });
registerFx('enveloppe', (s, v) => { integ(s).enveloppe = v ? 1 : 0; });
registerFx('silence', (s, id) => { const I = integ(s); if (!I.silence.includes(id)) I.silence.push(id); });
registerFx('lanceur', (s) => { integ(s).lanceur = s.age; });

// Signaler une faute : ce que ça coûte dépend de qui t'entoure
registerFx('signale', (s, qui) => {
  const I = integ(s), c = equipier(s, 'chefbrigade');
  I.signal += 1;
  // Une approche venue de l'extérieur : signalée, elle ne coûte rien au service
  if (qui === 'dehors') { if (c) { c.conf = clamp((c.conf ?? 50) + 4); souvenir(s, c, 'Tu as signalé qu’on essayait de t’acheter.', 2); } return; }
  I.silence = I.silence.filter((x) => x !== qui);
  collegues(s).forEach((r) => { if (r.role !== 'chefbrigade') r.rel = clamp(r.rel - (r.role === qui ? 25 : 6)); });
  const vise = equipier(s, qui);
  if (vise) souvenir(s, vise, 'Tu l’as signalé{e} à l’inspection.', -4);
  if (c) {
    const d = { exigeant: 8, protecteur: -4, carriere: -8 }[c.trait] ?? 0;
    c.conf = clamp((c.conf ?? 50) + d);
    souvenir(s, c, d > 0 ? 'Tu as eu le courage de signaler une faute.' : 'Tu as fait des vagues au service.', d > 0 ? 2 : -1);
  }
});

// Aller soi-même tout dire à l'inspection, avant qu'on vienne te chercher
registerFx('seDenoncer', (s) => { const I = integ(s); if (I.igpn) return; ouvrir(s, I.fautes.at(-1)?.id || 'enveloppe'); I.igpn.aveu = 1; I.tenu = null; I.enveloppe = 0; });
// Le maître chanteur exécute sa menace : l'inspection reçoit la photo
registerFx('denonce', (s) => { const I = integ(s); if (I.igpn) return; I.traces = clamp(I.traces + 20); I.temoin = 1; I.tenu = null; ouvrir(s, 'chantage'); });

// La procédure : ce que tu dis à l'inspection
registerFx('igpn', (s, v) => {
  const I = integ(s), p = I.igpn;
  if (!p) return;
  if (v === 'aveu') { p.aveu = 1; I.tenu = null; I.enveloppe = 0; }
  if (v === 'coop') p.coop = 1;
  if (v === 'nie') p.nie = 1;
  if (v === 'avocat') { p.avocat = 1; s.money -= 1500; }
});

// La décision : appliquée quel que soit le choix de réaction ; un recours peut l'adoucir
registerFx('igpnFin', (s, v) => {
  const I = integ(s), p = I.igpn, c = equipier(s, 'chefbrigade');
  if (!p || p.fin) return;
  let d = decision(s);
  if (v === 'recours') {
    s.money -= 2000;
    if (!p.aveu && ['suspension', 'revocation'].includes(d) && preuves(s) < 75 && chance(0.35)) d = d === 'revocation' ? 'suspension' : 'blame';
  }
  p.fin = d;
  s.tmp = { ...(s.tmp || {}), igpn: d }; // pour le récit, même après une révocation
  const conf = { blanchi: 6, doute: -4, blame: -10, suspension: -25 }[d];
  if (c && conf != null) c.conf = clamp((c.conf ?? 50) + conf);
  if (d === 'blanchi') { addLog(s, 'L’inspection classe l’enquête : rien ne tient. Ton dossier reste blanc.'); }
  if (d === 'doute') addLog(s, 'Enquête interne classée, faute de preuves suffisantes. Toi, tu sais.');
  if (d === 'blame') addLog(s, 'Blâme inscrit à ton dossier. Pas de grade avant trois ans.');
  if (d === 'suspension') { s.money -= salary(s) * 6; addLog(s, 'Six mois de suspension sans salaire. Puis le retour, sous les regards.'); }
  if (d === 'revocation' || d === 'poursuites') {
    addLog(s, d === 'poursuites' ? 'Révocation, et le parquet est saisi.' : 'Révocation. Tu rends ta carte et ton arme.');
    apply(s, { job: null });
    if (d === 'poursuites') apply(s, { arrest: { motif: 'Corruption passive', peine: [1, 4] } });
    return;
  }
  if (['blame', 'suspension'].includes(d) || p.aveu) I.sanction = { type: d, an: s.age };
  // Ce qui est jugé est soldé ; ce qui ne l'est pas continue de peser
  if (d !== 'doute') { I.fautes = []; I.traces = 0; } else I.traces = Math.round(I.traces / 2);
  I.temoin = 0;
  I.dernier = { d, an: s.age, motif: p.motif };
  I.igpn = null;
});

// Se reconstruire après une sanction ou des aveux
registerFx('reparer', (s, v) => {
  const c = equipier(s, 'chefbrigade');
  if (c && v !== 'partir') c.conf = clamp((c.conf ?? 50) + 6);
});

/** Pour « Ton métier » et la hiérarchie : une procédure ou une sanction récente bloque le grade. */
export function dossierIntegre(s) {
  const I = s.carriere?.integ;
  if (!I) return { ok: true };
  if (I.igpn) return { ok: false, t: 'Une enquête interne est en cours' };
  if (I.sanction && s.age - I.sanction.an < 3) return { ok: false, t: `Sanction (${I.sanction.type === 'blame' ? 'blâme' : I.sanction.type}) depuis moins de trois ans` };
  return { ok: true };
}
