// V1.5 · Pistes discrètes : au plus deux choses que le joueur peut faire maintenant et n'a jamais essayées.
// Pour les systèmes qui ne passent pas par un événement (entreprise, bourse, réseaux, rencontres).
// Sans DOM ; l'affichage (onglet Vie) ne fait que lire. `s.mem.essaye` est écrit par les actions elles-mêmes.
import { BUSINESS } from '../data/world.js';
import { TAB_AGE } from '../data/unlocks.js';
import { existe } from './epoque.js';
import { rencontresDispo } from './digital.js';
import { euros } from './rng.js';

const MISE_MIN = Math.min(...Object.values(BUSINESS).map((b) => b.prix));

/** À appeler par une action réussie : le système ne sera plus proposé. */
export const essaye = (s, k) => (((s.mem ||= {}).essaye ||= {})[k] = 1);

const PISTES = [
  { k: 'biz', tab: 'biens', si: (s) => s.age >= 18 && !s.business.length && s.money >= MISE_MIN,
    txt: (s) => `Avec ${euros(s.money)} de côté, tu pourrais ouvrir ta propre affaire : un commerce, un restaurant, une start-up…` },
  { k: 'bourse', tab: 'biens', si: (s) => s.age >= 18 && !(s.bourse > 0) && s.money >= 5000,
    txt: () => 'Ton argent dort sur ton compte. En bourse, il peut grandir… ou fondre.' },
  { k: 'insta', tab: 'phone', si: (s) => !!s.insta && !s.insta.posts?.length && s.age <= 45 && existe(s, 'app', 'insta'),
    txt: () => 'Personne ne te suit encore sur Instapic. Un premier post ?' },
  { k: 'appli', tab: 'phone', si: (s) => rencontresDispo(s) && s.age <= 60 && existe(s, 'app', 'rencontres'),
    txt: () => 'Célibataire ? Les applis de rencontre sont dans ton téléphone.' },
];
const ONGLET = { biens: 'Biens', phone: 'Téléphone' };

/** Pistes ouvertes et jamais essayées, au plus n. */
export function pistes(s, n = 2) {
  if (s.justice.prison > 0) return [];
  return PISTES.filter((p) => !s.mem?.essaye?.[p.k] && s.age >= TAB_AGE[p.tab] && p.si(s))
    .slice(0, n)
    .map((p) => ({ k: p.k, tab: p.tab, onglet: ONGLET[p.tab], txt: p.txt(s) }));
}
