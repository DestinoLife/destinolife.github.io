// v0.15 « Digital Life » : application de rencontres (profils de l'année, like, rendez-vous).
// Les autres applications du téléphone (Banque, Immo, Emploi, Mail, Santé) ne font qu'afficher l'état
// et appeler les actions existantes : aucune règle n'est dupliquée.
import { rnd, pick, clamp } from './rng.js';
import { rand } from './hitman.js';
import { newPerson, apply, addLog } from './core.js';

const PROFILS_AN = 4;
const RDV_PRIX = 60;
export const INTERETS = ['Cuisine', 'Randonnée', 'Cinéma', 'Musique live', 'Voyages', 'Jeux vidéo', 'Lecture', 'Football', 'Danse', 'Photo', 'Yoga', 'Mode', 'Séries', 'Escalade'];
const BIOS = [
  'Toujours partant{e} pour un café en terrasse.', 'Je cherche quelqu’un avec qui rire de tout.', 'Mon chat a validé ma bio.',
  'Plutôt brunch que boîte de nuit.', 'Je cuisine mieux que je danse. Et je danse bien.', 'Ici pour du sérieux, mais avec humour.',
  'Je connais toutes les bonnes adresses du quartier.', 'Dis-moi ta série préférée, je te dirai qui tu es.',
];

const celibataire = (s) => !s.relations.some((r) => r.vivant && (r.lien === 'partenaire' || r.lien === 'conjoint'));
export const rencontresDispo = (s) => s.age >= 18 && celibataire(s) && !(s.justice?.prison > 0);

export function migrateDigital(s) {
  if (!s.dating) s.dating = { profils: [], an: -1 };
  return s;
}

function profil(s) {
  const genre = s.id.attirance === 'hf' ? pick(['h', 'f']) : s.id.attirance || (s.id.genre === 'f' ? 'h' : 'f');
  const p = newPerson(s, 'candidat', { genre, age: Math.max(18, s.age + rnd(-4, 5)), rel: rnd(55, 75) });
  const a = pick(INTERETS);
  let b = pick(INTERETS);
  while (b === a) b = pick(INTERETS);
  p.app = { bio: pick(BIOS), interets: [a, b], exigence: rnd(15, 70), match: null, dist: rnd(1, 12) };
  return p;
}

// Chaque année, de nouveaux profils (seulement si l'on est célibataire et majeur)
export function digitalTick(s) {
  migrateDigital(s);
  s.dating.profils = rencontresDispo(s) ? Array.from({ length: PROFILS_AN }, () => profil(s)) : [];
  s.dating.an = s.age;
}

export function datingAction(s, id, a) {
  migrateDigital(s);
  if (!rencontresDispo(s)) return { r: 'L’application est réservée aux célibataires majeurs.', err: true };
  (((s.mem ||= {}).essaye ||= {}).appli = 1); // V1.5 : pistes déjà essayées (decouverte.js)
  const d = s.dating;
  const p = d.profils.find((x) => x.id === id);
  if (!p) return { r: 'Ce profil n’est plus disponible.', err: true };
  const st = s.stats;
  if (a === 'passer') {
    d.profils = d.profils.filter((x) => x !== p);
    return { r: `Tu passes le profil de ${p.prenom}.` };
  }
  if (a === 'like') {
    if (p.app.match != null) return { r: 'Déjà fait.', err: true };
    const ch = clamp(0.22 + st.apparence / 260 + st.charisme / 320 - p.app.exigence / 280, 0.05, 0.9);
    p.app.match = rand() < ch;
    if (!p.app.match) {
      d.profils = d.profils.filter((x) => x !== p);
      return { r: `${p.prenom} n’a pas répondu.` };
    }
    st.bonheur = clamp(st.bonheur + 2);
    return { r: `C’est un match avec ${p.prenom} !`, good: true };
  }
  if (a === 'rdv') {
    if (!p.app.match) return { r: 'Il faut d’abord un match.', err: true };
    if (s.energie <= 0) return { r: 'Plus d’énergie cette année.', err: true };
    if (s.money < RDV_PRIX) return { r: `Un rendez-vous coûte environ ${RDV_PRIX} €.`, err: true };
    s.energie--;
    s.money -= RDV_PRIX;
    d.profils = d.profils.filter((x) => x !== p);
    const ok = rand() < clamp(0.35 + st.apparence / 320 + st.charisme / 260, 0.1, 0.92);
    if (!ok) {
      st.bonheur = clamp(st.bonheur - 3);
      addLog(s, `Rendez-vous sans étincelle avec ${p.prenom}.`);
      return { r: `Le courant ne passe pas vraiment avec ${p.prenom}. Pas grave.` };
    }
    delete p.app;
    s.tmp.candidat = p;
    apply(s, { couple: true, bonheur: 10 });
    d.profils = [];
    return { r: `Le rendez-vous avec ${p.prenom} se passe à merveille. Vous êtes ensemble.`, good: true };
  }
  return { r: '', err: true };
}
