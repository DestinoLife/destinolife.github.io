// v0.17 « Living Stories » : une décision plante une graine qui ressurgit des années plus tard.
// Les graines sont des fils narratifs bornés (s.fils) ; à l'échéance, l'événement de suite est mis en file
// et ses variables de texte sont exposées au moment de l'affichage (s.filActif).
import { rnd, clamp } from './rng.js';
import { rand } from './hitman.js';
import { registerFx, newPerson, apply } from './core.js';

const MAX_FILS = 12;

export function migrateStories(s) {
  if (!s.fils) s.fils = [];
  if (s.filActif === undefined) s.filActif = null;
  return s;
}

// Planter une graine : { id de l'événement de suite, délai min-max en années, données du récit }
export function planter(s, id, min, max, data = {}) {
  migrateStories(s);
  if (s.fils.some((f) => f.id === id) || s.fils.length >= MAX_FILS) return;
  s.fils.push({ id, depuis: s.age, min, max: Math.max(min, max), data });
}

// Chaque année : au plus une suite, de plus en plus probable jusqu'à l'échéance maximale
export function storiesTick(s) {
  migrateStories(s);
  if (!s.vivant || s.justice.prison > 0) return;
  // Suite écartée à l'affichage (prison, emploi perdu…) : le récit retente sa chance, puis s'éteint, sans bloquer les autres
  if (s.filActif && !s.queue.includes(s.filActif.id)) {
    const f = s.filActif;
    s.filActif = null;
    if (s.age - f.depuis <= f.max + 5) s.fils.push(f);
  }
  if (s.filActif) return;
  for (const f of s.fils) {
    const ecart = s.age - f.depuis;
    if (ecart < f.min) continue;
    const p = ecart >= f.max ? 1 : (ecart - f.min + 1) / (f.max - f.min + 2);
    if (rand() < p) {
      s.fils = s.fils.filter((x) => x !== f);
      s.filActif = f;
      s.queue.push(f.id);
      return;
    }
  }
}

// Au moment d'afficher la suite : prénoms et accords du personnage du récit
export function exposerFil(s) {
  const d = s.filActif?.data || {};
  for (const [k, v] of Object.entries(d)) if (typeof v === 'string' || typeof v === 'number') s.tmp[k] = v;
  const f = d.g === 'f';
  s.tmp.pil = f ? 'elle' : 'il';
  s.tmp.Pil = f ? 'Elle' : 'Il';
  s.tmp.pe = f ? 'e' : '';
  s.tmp.plui = f ? 'elle' : 'lui';
  s.tmp.ans = s.filActif ? s.age - s.filActif.depuis : 0;
}
export const filDe = (s, id) => s.filActif?.id === id;

registerFx('graine', (s, v) => planter(s, v.id, v.min, v.max, v.data || {}));
registerFx('finFil', (s) => { s.filActif = null; });
// Retrouvailles : la personne du récit devient partenaire (même mécanique que les rencontres)
registerFx('coupleFil', (s) => {
  const d = s.filActif?.data;
  if (!d?.nomFil) return;
  const p = newPerson(s, 'candidat', { genre: d.g, age: clamp(s.age + rnd(-2, 2), 18, 99), prenom: d.nomFil, rel: 80 });
  s.tmp.candidat = p;
  apply(s, { couple: true });
});
// Un ami retrouvé grâce au récit
registerFx('amiFil', (s) => {
  const d = s.filActif?.data;
  if (!d?.nomFil || s.relations.filter((r) => r.vivant && r.lien === 'ami').length >= 10) return;
  s.relations.push(newPerson(s, 'ami', { genre: d.g, age: clamp(s.age + rnd(-2, 2), 10, 99), prenom: d.nomFil, rel: rnd(65, 80) }));
});
