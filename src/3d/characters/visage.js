// Visage d'un personnage glTF : les émotions du moteur procédural (poids lissés sou, moue, sy, sr, o)
// et les clignements pilotent les morph targets du modèle. Noms ARKit en priorité (jawOpen,
// mouthSmileLeft…), noms français acceptés (sourire, triste, boucheOuverte…).
import { CANAUX_VISAGE as CANAUX, FORMES_VISAGE, VIEILLESSE, normMorph as norm } from './conventions.js';

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

export class Visage {
  constructor(meshes) {
    this.canaux = {};
    const index = {};
    for (const [canal, noms] of Object.entries(CANAUX)) for (const n of noms) index[norm(n)] = canal;
    for (const [k, noms] of Object.entries(FORMES_VISAGE)) for (const n of noms) index[norm(n)] = 'forme_' + k;
    for (const n of VIEILLESSE) index[norm(n)] = 'vieillesse';
    for (const m of meshes) {
      const mtm = m.morphTargetManager;
      if (!mtm) continue;
      for (let i = 0; i < mtm.numTargets; i++) {
        const t = mtm.getTarget(i), canal = index[norm(t.name || '')];
        if (canal) (this.canaux[canal] ||= []).push(t);
      }
    }
    this.actif = Object.keys(this.canaux).length > 0;
    this.cl = 0;
  }
  // Forme du visage (look.forme) : influences entre -1 et 1, fixes
  formes(f) {
    for (const k of Object.keys(FORMES_VISAGE)) {
      const ts = this.canaux['forme_' + k];
      if (ts) for (const t of ts) t.influence = Math.max(-1, Math.min(1, +f?.[k] || 0));
    }
  }
  // Vieillesse (0 à 1), fixe pour un âge donné
  vieillir(v) {
    for (const t of this.canaux.vieillesse || []) t.influence = clamp01(v);
  }
  regler(canal, v) {
    const ts = this.canaux[canal];
    if (ts) for (const t of ts) if (Math.abs(t.influence - v) > 0.004) t.influence = v;
  }
  // W : poids d'émotion de Corps (emoW) ; cligne : paupières fermées pendant ce clignement
  appliquer(W, cligne, dt) {
    if (!this.actif) return;
    this.cl += ((cligne ? 1 : 0) - this.cl) * Math.min(1, dt * 30);
    this.regler('sourire', clamp01(W.sou));
    this.regler('moue', clamp01(W.moue));
    this.regler('bouche', clamp01(W.o));
    this.regler('clignG', this.cl);
    this.regler('clignD', this.cl);
    this.regler('sourcilsHaut', clamp01(W.sy / 0.016 + Math.max(0, -W.sr) / 0.32 * 0.7));
    this.regler('sourcilsBas', clamp01(Math.max(0, W.sr) / 0.38 + Math.max(0, -W.sy) / 0.006 * 0.3));
  }
}
