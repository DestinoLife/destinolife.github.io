// Audit v0.14 : 200 carrières d'artistes et de sportifs jouées au hasard.
// Vérifie que les événements de réputation se déclenchent, que les textes sont remplis, et mesure les revenus.
const { createLife, setCareer } = await import('../src/engine/core.js');
const { randomConfig } = await import('../src/engine/random.js');
const flow = await import('../src/engine/flow.js');
const eco = await import('../src/engine/economy.js');
const life2 = await import('../src/engine/life2.js');
const fame = await import('../src/engine/fame.js');
const { validerEtat } = await import('../src/engine/save.js');

const METIERS = ['foot', 'basket', 'boxe', 'rappeur', 'acteur', 'artiste', 'influenceur'];
const vus = {}, troncs = [], reconv = {};
let warns = 0, agents = 0, trophees = 0, sponsors = 0;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
for (let n = 0; n < 200; n++) {
  const metier = METIERS[n % METIERS.length];
  const s = life2.migrate3(eco.migrate(createLife(randomConfig(), { age: 19 })));
  s.queue = [];
  s.current = null;
  setCareer(s, metier);
  if (Math.random() < 0.5) fame.engagerAgent(s, 'debutant');
  for (let y = 0; y < 40 && s.vivant; y++) {
    // Un joueur actif : sorties de sons, vidéos, entraînement
    for (const a of ['son', 'video', 'sport', 'muscu']) if (!s.current && !s.result) try { flow.doActivity(s, a); } catch { /* activité indisponible */ }
    for (let g = 0; g < 6 && (s.current || s.result); g++) { if (s.current) flow.choose(s, flow.choicesView(s).filter((c) => c.ok)[0].i); else flow.continueResult(s); }
    flow.ageUp(s);
    for (let g = 0; g < 12 && (s.current || s.result); g++) {
      if (s.current) {
        vus[s.current.id] = (vus[s.current.id] || 0) + 1;
        if (/\{\w+\}|\{€\w+\}/.test(s.current.txt)) { warns++; troncs.push(s.current.id + ' : ' + s.current.txt); }
        const ch = flow.choicesView(s).filter((c) => c.ok);
        flow.choose(s, pick(ch).i);
      } else if (s.result) {
        if (/\{\w+\}|\{€\w+\}/.test(s.result.txt)) { warns++; troncs.push('résultat : ' + s.result.txt); }
        flow.continueResult(s);
      }
    }
    const pb = validerEtat(s);
    if (pb) { warns++; troncs.push(`${metier} : état invalide (${pb})`); break; }
    if (s.ent?.agent) agents++;
  }
  trophees += s.ent?.palmares.length || 0;
  sponsors += s.ent?.sponsors.length || 0;
  if (s.carriere && !METIERS.includes(s.carriere.id)) reconv[s.carriere.id] = (reconv[s.carriere.id] || 0) + 1;
}
const v14 = ['offre_contrat', 'fin_contrat', 'offre_rivale', 'sponsor_offre', 'scandale', 'finale_sport', 'ceremonie', 'reconversion', 'fin_carriere_sport'];
console.log('Événements v0.14 :', v14.map((id) => `${id} ${vus[id] || 0}`).join(' · '));
console.log(`Trophées : ${trophees} · sponsors actifs en fin de vie : ${sponsors} · années avec agent : ${agents}`);
console.log('Reconversions en fin de vie :', JSON.stringify(reconv));
console.log(`Avertissements : ${warns}`);
for (const t of [...new Set(troncs)].slice(0, 8)) console.log('  ⚠ ' + t);
