// V1.5 · Les vies se ressemblent-elles d'une époque à l'autre ? Joueur passif, de 16 à 35 ans, par année de naissance.
// node scripts/audit-epoques.mjs [vies par décennie = 80]
// « propres à l'époque » : événements vus dans ≥ 15 % des vies de cette décennie et dans moins de 3 % des vies nées en 1960.
import { createLife } from '../src/engine/core.js';
import { randomConfig } from '../src/engine/random.js';
import { ageUp, choose, choicesView, continueResult, busy, migrate, migrate3 } from '../src/engine/flow.js';
import { pick } from '../src/engine/rng.js';

const N = Number(process.argv[2]) || 80, DECENNIES = [1960, 1980, 2000, 2010];
const res = {};
for (const annee of DECENNIES) {
  const pres = {}; let total = 0, vides = 0;
  for (let i = 0; i < N; i++) {
    const s = createLife({ ...randomConfig(), annee }, {}); migrate(s); migrate3(s);
    const vu = new Set();
    while (s.vivant && s.age < 35) {
      const neufs = vu.size;
      ageUp(s);
      for (let g = 0; busy(s) && g < 60; g++) {
        if (s.current) {
          if (s.age >= 16) vu.add(s.current.id);
          const ch = choicesView(s).filter((c) => c.ok);
          if (!ch.length) { s.current = null; break; }
          choose(s, pick(ch).i);
        } else if (s.result) continueResult(s); else break;
      }
      if (s.age >= 16 && vu.size === neufs) vides++;
    }
    total += vu.size;
    for (const id of vu) pres[id] = (pres[id] || 0) + 1;
  }
  res[annee] = { pres, moy: total / N, vides: vides / N };
}
const base = res[1960].pres;
for (const annee of DECENNIES) {
  const { pres, moy, vides } = res[annee];
  const propres = Object.entries(pres).filter(([id, n]) => n / N >= 0.15 && (base[id] || 0) / N < 0.03).map(([id]) => id);
  console.log(`${annee} : ${moy.toFixed(0)} événements différents de 16 à 35 ans · ${vides.toFixed(1)} années sans rien de neuf · ${propres.length} propres à l'époque${annee > 1960 ? ' : ' + propres.slice(0, 14).join(', ') : ''}`);
}
