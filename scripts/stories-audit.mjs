// Audit v0.17 : 300 vies complètes. Les récits plantés ressurgissent-ils ? Les textes sont-ils remplis ?
// Loisirs, permis et aménagement sont utilisés au hasard.
const { createLife } = await import('../src/engine/core.js');
const { randomConfig } = await import('../src/engine/random.js');
const flow = await import('../src/engine/flow.js');
const eco = await import('../src/engine/economy.js');
const life2 = await import('../src/engine/life2.js');
const ls = await import('../src/engine/lifestyle.js');
const { LOISIRS } = await import('../src/data/lifestyle.js');
const { validerEtat } = await import('../src/engine/save.js');

const RECITS = { projet_ami: ['projet_ami_bilan', 'ami_a_reussi'], recit_premier_amour: ['retrouvailles'], recit_harcelement: ['dette_honneur', 'remords', 'passe_ressurgit'], betise_jeunesse: ['passe_judiciaire'], coup_de_main: ['gratitude'], recit_prof: ['hommage_prof'] };
const AUTRES = ['panne', 'accident_vehicule', 'radar', 'loisir_concours'];
const vus = {};
let warns = 0, permis = 0, loisirsAns = 0, amis = 0, couples = 0;
const troncs = [];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
for (let n = 0; n < 300; n++) {
  const s = life2.migrate3(eco.migrate(createLife(randomConfig(), { age: 0 })));
  s.queue = [];
  for (let y = 0; y < 95 && s.vivant; y++) {
    if (Math.random() < 0.3) ls.toggleLoisir(s, pick(Object.keys(LOISIRS)));
    if (!s.permis && s.age >= 17 && Math.random() < 0.3) ls.passerPermis(s);
    if (s.age >= 20 && Math.random() < 0.1) ls.amenager(s);
    if (s.permis && s.age >= 18 && Math.random() < 0.05) eco.buyAsset(s, pick(['citadine', 'velo', 'scooter', 'electrique', 'moto']));
    flow.ageUp(s);
    loisirsAns += s.loisirs.act.length;
    for (let g = 0; g < 14 && (s.current || s.result); g++) {
      if (s.current) {
        vus[s.current.id] = (vus[s.current.id] || 0) + 1;
        if (/\{\w+\}|\{€\w+\}/.test(s.current.txt)) { warns++; troncs.push(s.current.id + ' : ' + s.current.txt); }
        for (const c of flow.choicesView(s)) if (/\{\w+\}/.test(c.t)) { warns++; troncs.push(s.current.id + ' (choix) : ' + c.t); }
        flow.choose(s, pick(flow.choicesView(s).filter((c) => c.ok)).i);
      } else {
        if (/\{\w+\}|\{€\w+\}/.test(s.result.txt)) { warns++; troncs.push('résultat : ' + s.result.txt); }
        flow.continueResult(s);
      }
    }
    const pb = validerEtat(s);
    if (pb) { warns++; troncs.push(`état invalide (${pb}) à ${s.age} ans`); break; }
  }
  if (s.permis) permis++;
  amis += s.log.filter((l) => /Au club de/.test(l.txt)).length;
  couples += s.log.filter((l) => /premier amour|Vous voilà ensemble/.test(l.txt)).length;
}
for (const [graine, suites] of Object.entries(RECITS)) console.log(`${graine} ${vus[graine] || 0} → ${suites.map((x) => `${x} ${vus[x] || 0}`).join(' · ')}`);
console.log('Vie quotidienne :', AUTRES.map((x) => `${x} ${vus[x] || 0}`).join(' · '));
console.log(`Permis en fin de vie : ${permis}/300 · années-loisirs : ${loisirsAns} · amitiés nées d’un loisir : ${amis}`);
console.log(`Avertissements : ${warns}`);
for (const t of [...new Set(troncs)].slice(0, 8)) console.log('  ⚠ ' + t);
