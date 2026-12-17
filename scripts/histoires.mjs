// Marketing : cherche les vies les plus « racontables » parmi des vies simulées (vraies règles du jeu, choix au hasard).
// Chaque vie a une graine : on peut la rejouer à l'identique (captures, vidéos). Sortie : marketing/histoires.md
// node scripts/histoires.mjs [vies = 400] [--graine=N : rejoue une seule vie et affiche son journal]
let gen = Math.random;
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
Math.random = () => gen(); // avant d'importer le moteur : hitman garde cette fonction comme source d'aléatoire

const { createLife } = await import('../src/engine/core.js');
const { randomConfig } = await import('../src/engine/random.js');
const { ageUp, choose, choicesView, continueResult, busy, migrate, migrate3, doActivity, canDo } = await import('../src/engine/flow.js');
const { ACTIVITIES } = await import('../src/data/activities.js');
const { pick } = await import('../src/engine/rng.js');
const { anneeDe } = await import('../src/engine/epoque.js');
const { CAREERS } = await import('../src/data/careers.js');
const { writeFileSync } = await import('node:fs');

/** Joue une vie entière depuis une graine. arret(s) : rend la main plus tôt (captures). */
export function jouerVie(graine, arret = null) {
  gen = mulberry32(graine);
  const s = createLife(randomConfig(), {}); migrate(s); migrate3(s);
  const suivi = [], journal = [], vus = new WeakSet();
  // Le jeu ne garde que les 500 dernières lignes du journal : on note tout au fil de la vie
  const noter = () => { for (const l of s.log) if (!vus.has(l)) { vus.add(l); journal.push({ age: l.age, txt: l.txt }); } };
  const jouer = () => {
    for (let g = 0; busy(s) && g < 60; g++) {
      if (s.current) {
        if (arret && arret(s)) return true;
        const ch = choicesView(s).filter((x) => x.ok);
        if (!ch.length) { s.current = null; break; }
        choose(s, pick(ch).i);
      } else if (s.result) continueResult(s); else break;
    }
    return false;
  };
  while (s.vivant && s.age < 95) {
    if (s.age >= 8 && !busy(s)) for (let k = 0; k < 3; k++) {
      const ok = ACTIVITIES.filter((a) => ['act', 'pro'].includes(a.tab) && canDo(s, a) === true && !(a.cost > s.money));
      if (!ok.length) break;
      const a = pick(ok);
      if (doActivity(s, a.id).err) continue;
      if (jouer()) return { s, suivi, journal };
    }
    noter();
    ageUp(s);
    suivi.push({ age: s.age, an: anneeDe(s), argent: s.money, pouvoir: s.pouvoir?.type || null, prison: s.justice?.prison > 0, metier: s.carriere ? CAREERS[s.carriere.id]?.nom : null });
    if (jouer()) return { s, suivi, journal };
    noter();
  }
  noter();
  return { s, suivi, journal };
}

const FORT = /^(Naissance de |Mariage avec |Diplôme obtenu|Promotion|Condamné|Ambition accomplie|Consécration|Évadé|Élu|Décès à|Tu deviens|Champion|Médaille|Faillite|Licencié|Divorce|🏆)/;
const BRUIT = /^(📰|Pour toi :|Le président|La présidente|Bilan :|Saison :)/;
const e = (s, m, f) => (s.id.genre === 'f' ? f : m);

function analyser(graine) {
  const { s, suivi, journal: tout } = jouerVie(graine);
  const max = Math.max(...suivi.map((x) => x.argent), 0);
  const fin = suivi.at(-1)?.argent ?? 0;
  const ageMax = (k) => suivi.find((x) => x.pouvoir === k)?.age;
  const prison = suivi.filter((x) => x.prison).length;
  const journal = tout.filter((l) => !BRUIT.test(l.txt) && (FORT.test(l.txt) || /président|braquage|cavale|millionnaire|Ballon d’or|champion du monde|Médaille d’or/i.test(l.txt)));
  const sortie = suivi.findIndex((x, i) => i > 0 && suivi[i - 1].prison && !x.prison);
  const apres = sortie >= 0 ? Math.max(...suivi.slice(sortie).map((x) => x.argent)) : 0;
  const traits = [];
  let score = 0;
  const pres = ageMax('pays') ?? ageMax('regime');
  if (pres) { score += 6; traits.push(`${e(s, 'président', 'présidente')} à ${pres} ans`); }
  else if (ageMax('ville')) { score += 2; traits.push(`maire à ${ageMax('ville')} ans`); }
  if (prison) { score += 3 + Math.min(3, prison / 3); traits.push(`${prison} an${prison > 1 ? 's' : ''} de prison`); }
  if (apres >= 1e6) { score += 3; traits.push('de la prison à la fortune'); }
  if (max >= 1e6) { score += 3 + (max >= 1e7 ? 2 : 0); traits.push(`jusqu’à ${Math.round(max / 1e5) / 10} M€`); }
  if (['precaire', 'modeste'].includes(s.milieu) && max >= 1e6) { score += 4; traits.push(`${e(s, 'né', 'née')} dans une famille ${s.milieu === 'precaire' ? 'précaire' : 'modeste'}`); }
  if (max >= 1e6 && fin < 20000) { score += 4; traits.push('tout perdu à la fin'); }
  if (journal.some((l) => /champion du monde|Champion du monde|Championne du monde/.test(l.txt))) { score += 4; traits.push('champion du monde'); }
  if (s.mort && s.mort.age < 40) { score += 2; traits.push(`mort à ${s.mort.age} ans`); }
  return { graine, score, prenom: s.id.prenom, genre: s.id.genre, milieu: s.milieu, mort: s.mort, metiers: [...new Set(suivi.map((x) => x.metier).filter(Boolean))], traits, journal };
}

const arg = process.argv.find((a) => a.startsWith('--graine='));
if (arg) {
  const r = analyser(Number(arg.split('=')[1]));
  console.log(r.prenom, r.traits.join(' · '));
  for (const l of r.journal) console.log(`${l.age} ans · ${l.txt}`);
} else if (process.argv[1]?.endsWith('histoires.mjs')) {
  const N = Number(process.argv.find((a) => /^\d+$/.test(a))) || 400;
  const vies = [];
  for (let g = 1; g <= N; g++) vies.push(analyser(g));
  vies.sort((a, b) => b.score - a.score);
  const top = vies.slice(0, 25);
  const md = ['# Histoires vraies pour les vidéos', '', `Vies simulées avec les vraies règles du jeu (${N} vies, choix au hasard). Chaque vie se rejoue à l’identique : \`node scripts/histoires.mjs --graine=N\`.`, ''];
  for (const v of top) {
    md.push(`## Graine ${v.graine} · ${v.prenom} (${v.traits.join(' · ')})`, '', `Milieu : ${v.milieu}. Métiers : ${v.metiers.join(', ') || 'aucun'}. ${v.mort ? `Mort à ${v.mort.age} ans : ${v.mort.cause}.` : ''}`, '');
    for (const l of v.journal.slice(0, 14)) md.push(`- ${l.age} ans · ${l.txt}`);
    md.push('');
  }
  writeFileSync('marketing/histoires.md', md.join('\n'));
  console.log(top.slice(0, 12).map((v) => `${v.graine} ${v.score.toFixed(1)} ${v.prenom} : ${v.traits.join(' · ')}`).join('\n'));
}
