// V1.7 · Ce que les gens disent de toi : fréquence des profils d'image sur des vies au hasard.
// node scripts/audit-image.mjs [vies = 300]
import { createLife } from '../src/engine/core.js';
import { randomConfig } from '../src/engine/random.js';
import { ageUp, choose, choicesView, continueResult, busy, migrate, migrate3 } from '../src/engine/flow.js';
import { pick } from '../src/engine/rng.js';

const N = Number(process.argv[2]) || 300;
const vus = {}, a40 = {}, changements = [];
for (let i = 0; i < N; i++) {
  const s = createLife(randomConfig(), {}); migrate(s); migrate3(s);
  const vu = new Set(); let nb = 0, avant = null;
  while (s.vivant && s.age < 75) {
    ageUp(s);
    for (let g = 0; busy(s) && g < 60; g++) {
      if (s.current) { const ch = choicesView(s).filter((c) => c.ok); if (!ch.length) { s.current = null; break; } choose(s, pick(ch).i); }
      else if (s.result) continueResult(s); else break;
    }
    const p = s.rep?.profil || null;
    if (p !== avant && p) { vu.add(p); nb++; }
    avant = p;
    if (s.age === 40) a40[p || 'aucun'] = (a40[p || 'aucun'] || 0) + 1;
  }
  for (const p of vu) vus[p] = (vus[p] || 0) + 1;
  changements.push(nb);
}
const pc = (n) => `${Math.round((n / N) * 100)} %`;
console.log('Profil vu au moins une fois dans la vie :');
for (const [p, n] of Object.entries(vus).sort((a, b) => b[1] - a[1])) console.log(`  ${p.padEnd(22)} ${pc(n)}`);
console.log('Profil à 40 ans :');
for (const [p, n] of Object.entries(a40).sort((a, b) => b[1] - a[1])) console.log(`  ${p.padEnd(22)} ${pc(n)}`);
console.log(`Changements de profil par vie : moyenne ${(changements.reduce((a, b) => a + b, 0) / N).toFixed(1)}, max ${Math.max(...changements)}`);
