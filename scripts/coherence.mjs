// Audit de cohérence (CI) : des vies simulées, chaque scène réellement jouée confrontée à la situation du moment.
// Signale une scène de bureau pour un artiste, « chez toi » à la rue ou en cavale, une scène hors cellule en prison…
// Usage : node scripts/coherence.mjs [nombre de vies]   (échec si un cas non accepté apparaît)
let gen = Math.random;
const m32 = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
Math.random = () => gen();
const { createLife, tpl } = await import('../src/engine/core.js');
const { randomConfig } = await import('../src/engine/random.js');
const { ageUp, choose, choicesView, continueResult, busy, migrate, migrate3, doActivity, canDo, EN_CELLULE } = await import('../src/engine/flow.js');
const { ACTIVITIES } = await import('../src/data/activities.js');
const { EV } = await import('../src/data/events.js');
const { CAREERS } = await import('../src/data/careers.js');
const { pick } = await import('../src/engine/rng.js');
const N = +process.argv[2] || 150;
const vu = new Map();
const R = {
  boulot: /\b(ton chef|ta cheffe|ton patron|ta patronne|ton boss|tes collègues|un collègue|une collègue|open space|réunion|entretien annuel|ta boîte|ton manager|heures sup)/i,
  chezsoi: /\b(ton appart|ta maison|chez toi|ton voisin|ta voisine|tes voisins|ton salon|ta cuisine|ton loyer|ton propriétaire|ton immeuble)/i,
  dehors: /\b(en voiture|ta voiture|au bar|en boîte|à la plage|au resto|au restaurant|au cinéma|salle de sport|cimetière|enterrement)/i,
};
const sit = (s) => {
  const L = [];
  if (s.justice.prison > 0) L.push('prison');
  if (s.cavale || s.flags.cavale) L.push('cavale');
  if (s.logement === 'rue' && !s.chezParents) L.push('rue');
  if (s.age < 12) L.push('enfant');
  const c = s.carriere && CAREERS[s.carriere.id];
  if (!c && s.age >= 18 && s.age < 62 && !s.etudes?.cursus) L.push('sans_emploi');
  if (c && c.cat !== 'classique' && c.cat !== 'police' && c.cat !== 'militaire') L.push('non_salarie:' + c.cat);
  if (!c && s.age >= 62) L.push('retraite');
  return L;
};
const txt = (s, x) => { try { return tpl(String(typeof x === 'function' ? x(s) : x || ''), s); } catch { return ''; } };
for (let g = 1; g <= N; g++) {
  gen = m32(g * 31 + 7);
  const s = createLife(randomConfig(), {}); migrate(s); migrate3(s);
  const jouer = () => {
    for (let k = 0; busy(s) && k < 80; k++) {
      if (s.current) {
        const id = s.current.id ?? s.current, e = EV[id];
        if (e) {
          const S = sit(s), t = txt(s, e.txt);
          const flags = [];
          if (S.includes('prison') && e.where !== 'prison' && e.where !== 'any' && !e.chain && !EN_CELLULE.has(id)) flags.push('prison-hors-cellule');
          if (S.includes('prison') && R.dehors.test(t)) flags.push('prison-dehors');
          if ((S.includes('cavale') || S.includes('rue')) && R.chezsoi.test(t)) flags.push(S.includes('cavale') ? 'cavale-chezsoi' : 'rue-chezsoi');
          if (S.some((x) => /sans_emploi|non_salarie|retraite|enfant|prison|cavale/.test(x)) && R.boulot.test(t)) flags.push('boulot:' + S.join('+'));
          for (const f of flags) { const k2 = `${id} | ${f}`; if (!vu.has(k2)) vu.set(k2, `${t.slice(0, 100)} (${e.forced ? 'forcée' : e.chain ? 'suite' : 'tirée'}, ${s.age} ans)`); }
        }
        const ch = choicesView(s).filter((x) => x.ok); if (!ch.length) { s.current = null; break; } choose(s, pick(ch).i);
      } else if (s.result) continueResult(s); else break;
    }
  };
  jouer();
  while (s.vivant && s.age < 95) {
    if (s.age >= 8 && !busy(s)) for (let k = 0; k < 3; k++) { const ok = ACTIVITIES.filter((a) => ['act', 'pro', 'crime', 'prison'].includes(a.tab) && canDo(s, a) === true && !(a.cost > s.money)); if (!ok.length) break; doActivity(s, pick(ok).id); jouer(); }
    ageUp(s); jouer();
  }
}
// Cas vérifiés à la main et acceptés (le mot-clé est trompeur ou la scène est juste)
const ACCEPTES = [
  /^maire_velo \| boulot/, // « réunion publique » d'un maire : c'est son métier
  /^mt_reseau_taupe \| boulot/, // « réunion » du réseau
  /^mil_mod_heures_sup \| boulot/, // les heures sup sont celles du parent
  /^faillite_boite \| boulot:non_salarie:business/, // la boîte du patron
  /^img_scandale_patron \| boulot:non_salarie:business/, // une ancienne salariée de ton entreprise
  /^juge_enfants \| boulot/, // « réunion » éducative
  /^proces \| boulot/, // procès d'un artiste : texte neutre
  /^deuil_prison \| prison-dehors/, // « l'enterrement a lieu sans toi » : voulu
  /^ami_flic_previent \| cavale-chezsoi/, // texte propre à la cavale : on perquisitionne chez toi
];
const reste = [...vu].filter(([k]) => !ACCEPTES.some((re) => re.test(k))).sort();
for (const [k, v] of reste) console.log(k, '→', v);
console.log(`Cohérence : ${N} vies, ${vu.size} cas relevés, ${reste.length} à corriger.`);
if (reste.length) process.exitCode = 1;
