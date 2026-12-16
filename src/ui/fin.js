// Écran de fin : le souvenir d'une vie. Portraits aux grands âges, moments forts, chiffres, et une image à garder.
import { icon, logoMark } from './icons.js';
import { esc } from './html.js';
import { avatarSVG } from '../render/avatar.js';
import { ans, euros } from '../engine/rng.js';
import { CAREERS } from '../data/careers.js';
import { METIERS, feminin } from '../data/metiers.js';

// Ce qui mérite d'être retenu dans le journal (le reste est le quotidien)
const FORTS = /^(Naissance de |Mariage avec |Diplôme obtenu|Nouveau départ|Promotion|Condamné|Ambition accomplie|Consécration|Évadé|Tu obtiens la nationalité|Élu|Décès de )/;
const FONDS = { crime: '#24292d', artiste: '#a8371f', sport: '#1f5a3c', politique: '#1f3a5f', business: '#7d5410', militaire: '#46512c', police: '#264b6b', classique: '#17565c' };

const dernierTitre = (S) => [...S.log].reverse().find((l) => /^(Promotion|Nouveau départ) : /.test(l.txt))?.txt.replace(/^[^:]+: /, '').replace(/ chez .*$|\.$/g, '');

/** Le mot qui résume la vie : sa légende de métier, sinon le plus haut titre atteint. */
function titreVie(S) {
  const leg = S.mem?.legendes?.at(-1);
  if (leg && METIERS[leg]) return { mot: METIERS[leg].but, cat: CAREERS[leg]?.cat };
  if (S.flags.perpetuite) return { mot: S.id.genre === 'f' ? 'Détenue à vie' : 'Détenu à vie', cat: 'crime' };
  const k = S.carriere, top = k && CAREERS[k.id];
  if (top) return { mot: S.id.genre === 'f' ? feminin(top.niveaux[k.niveau][0]) : top.niveaux[k.niveau][0], cat: top.cat };
  const t = dernierTitre(S);
  if (t) return { mot: t, cat: 'classique' };
  return { mot: S.mort.age >= 80 ? 'Une longue vie' : 'Une vie à soi', cat: '' };
}

// V1.9 · Album par chapitres : chaque chapitre ramasse ses lignes du journal (au plus cinq : les deux premières, les trois dernières)
const CHAPITRES = [
  ['amour', 'Amours et famille', /^(Mariage avec |Naissance de |Séparation avec )/],
  ['reussite', 'Réussites', /^(Diplôme obtenu|Promotion|Consécration|Ambition accomplie|Nouveau départ|Tu obtiens la nationalité|Élu|Contrat signé|Nouveau record)/],
  ['epreuve', 'Épreuves', /^(Condamné|Évadé|Ton poste est supprimé|Saisie des)|(fait faillite|est en liquidation)/],
  ['argent', 'Argent et entreprises', /^(Ouverture : |Héritage reçu|Ton pari sur|Tu revends)|(fait faillite|est en liquidation|te laisse .* en héritage)/],
  ['scandale', 'Scandales', /^(Scandale|Les journalistes fouillent)/],
];
const garder = (L) => (L.length > 5 ? [...L.slice(0, 2), ...L.slice(-3)] : L);
/** Les chapitres non vides de la vie, avec le pouvoir (mandats, guerres) et le monde vécu. */
function chapitres(S) {
  const age = S.mort?.age ?? S.age;
  const out = CHAPITRES.map(([id, nom, re]) => [id, nom, garder(S.log.filter((l) => re.test(l.txt) && !/^Décès de /.test(l.txt)).map((l) => ({ a: l.age, t: l.txt })))]);
  const pouvoir = [...(S.mem?.mandats || []).map((m) => ({ a: null, t: `${m.type === 'ville' ? `Maire de ${m.nom}` : m.type === 'pays' ? 'À la tête du pays' : `Au pouvoir à ${m.nom}`} pendant ${ans(m.ans)}.` })), ...(S.mem?.guerres || []).map((g) => ({ a: g.age, t: `Guerre contre ${g.pays} : ${g.fin}.` }))];
  out.push(['pouvoir', 'Pouvoir', garder(pouvoir)]);
  // Le monde de ta vie : victoires, technologies, grands repères, vécus après six ans
  const monde = (S.actu?.marquants || []).filter((n) => n.age >= 6 && n.age <= age).map((n) => ({ a: n.age, t: n.txt }));
  out.push(['monde', 'Le monde de ta vie', garder(monde)]);
  return out.filter(([, , L]) => L.length);
}
const listeHTML = (L, vide) => L.map((x) => `<li>${x.a != null ? `<b>${ans(x.a)}</b>` : '<b>·</b>'}<span>${esc(x.t)}</span></li>`).join('') || `<li><b>·</b><span>${vide}</span></li>`;

/** Les moments forts, du plus ancien au plus récent ; un mandat ou une guerre compte aussi. */
function moments(S) {
  // Une condamnation s'écrit parfois deux fois la même année : on n'en garde qu'une
  const L = S.log.filter((l, i, T) => FORTS.test(l.txt) && !/^Décès de /.test(l.txt) && !(l.txt.startsWith('Condamné') && T.slice(0, i).some((x) => x.age === l.age && x.txt.startsWith('Condamné')))).map((l) => ({ a: l.age, t: l.txt }));
  for (const m of S.mem?.mandats || []) L.push({ a: null, t: `${m.type === 'ville' ? `Maire de ${m.nom}` : m.type === 'pays' ? 'À la tête du pays' : `Au pouvoir à ${m.nom}`} pendant ${ans(m.ans)}${m.conquetes ? `, ${m.conquetes} conquête${m.conquetes > 1 ? 's' : ''}` : ''}.` });
  for (const g of S.mem?.guerres || []) L.push({ a: g.age, t: `Guerre contre ${g.pays} : ${g.fin}.` });
  L.sort((x, y) => (x.a ?? 999) - (y.a ?? 999));
  // On garde les tout premiers et les plus récents : une vie se raconte par ses deux bouts
  return L.length > 7 ? [...L.slice(0, 3), ...L.slice(-4)] : L;
}

/** Album : portraits pris pendant la vie ; une ancienne sauvegarde n'en a pas, on les recompose. */
function album(S) {
  const age = S.mort.age, final = { a: age, o: S.age < 3 ? 'bebe' : S.look.style || 'casual', look: S.look };
  const P = (S.mem?.photos || []).filter((p) => p.a < age);
  const L = P.length ? P : [6, 25, 50].filter((a) => a < age - 4).map((a) => ({ a, o: S.look.style || 'casual', look: S.look }));
  // Quatre portraits au plus, répartis sur toute la vie (l'enfance comprise)
  const pris = L.length <= 4 ? L : [0, 1, 2, 3].map((i) => L[Math.round((i * (L.length - 1)) / 3)]);
  return [...pris, final];
}

const portrait = (S, p, i, u) => `<figure class="fin-p" style="--i:${i}"><svg viewBox="-110 -372 220 384" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${avatarSVG({ look: p.look, genre: S.id.genre, age: p.a, outfit: p.o }, `${u}${i}`)}</svg><figcaption>${ans(p.a)}</figcaption></figure>`;

export function finHTML(S, { kids, bilan, patrimoine, metier }) {
  const m = S.mort, nait = new Date(S.birthT).getUTCFullYear(), meurt = new Date(m.t).getUTCFullYear();
  const { mot, cat } = titreVie(S), fond = FONDS[cat] || '#6b4a2c', A = album(S), M = moments(S);
  const chiffres = [['Âge', ans(m.age)], ['Patrimoine', euros(patrimoine)], ['Enfants', kids.total], ['Casier', S.justice.casier.length ? `${S.justice.casier.length} mention${S.justice.casier.length > 1 ? 's' : ''}` : 'Vierge'], ['Dernier métier', metier || dernierTitre(S) || '—'], ['Génération', S.gen]];
  return `<div class="fin" style="--fond:${fond}" role="dialog" aria-label="Fin de la vie de ${esc(S.id.prenom)}">
    <header class="fin-haut">${logoMark(30, 'fl')}<span>Destino</span></header>
    <section class="fin-recit">
      <p class="fin-amorce">${esc(S.id.prenom)} ${esc(S.id.nom)} · ${nait}–${meurt}</p>
      <h1 class="fin-mot" style="--n:${Math.max(8, mot.length)}">${esc(mot)}</h1>
      <p class="fin-cause">${esc(m.cause)}</p>
      <div class="fin-album">${A.map((p, i) => portrait(S, p, i, 'fa')).join('')}</div>
    </section>
    <aside class="fin-cote">
      <h2>Les grands moments</h2>
      <div class="fin-chap">${[['essentiel', 'L’essentiel', M], ...chapitres(S).slice(0, 6)].map(([id, nom], i) => `<input type="radio" name="fin-ch" id="fc${i}"${i ? '' : ' checked'}><label for="fc${i}">${nom}</label>`).join('')}
        ${[['essentiel', 'L’essentiel', M], ...chapitres(S).slice(0, 6)].map(([, , L], i) => `<ol class="fin-moments" id="fl${i}">${listeHTML(L, 'Une vie discrète, loin des grands titres.')}</ol>`).join('')}</div>
      <dl class="fin-chiffres">${chiffres.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${bilan}
      <div class="fin-actions">${kids.vivants.map((k) => `<button class="fin-go" data-a="heir" data-v="${k.id}">${icon('play', 16)} Continuer avec ${esc(k.prenom)} <small>${ans(k.age)}</small></button>`).join('')}
        <button class="fin-go ${kids.vivants.length ? 'deux' : ''}" data-a="new">${icon('user', 16)} Nouvelle vie</button>
        <div class="fin-ligne"><button data-a="random">${icon('dice', 16)} Vie au hasard</button><button data-a="souvenir">${icon('save', 16)} Garder ce souvenir</button></div>
        <button class="ver" data-a="bug">Signaler un bug</button></div>
    </aside></div>`;
}

/** Image à garder ou partager (1080 × 1350), dessinée sans aucun service extérieur. */
export async function imageSouvenir(S, { metier }) {
  const m = S.mort, { mot, cat } = titreVie(S), fond = FONDS[cat] || '#6b4a2c', A = album(S), M = moments(S).slice(-4);
  const n = A.length, w = Math.min(250, 960 / n);
  const persos = A.map((p, i) => `<g transform="translate(${60 + w * (i + 0.5)} 1010) scale(${(Math.min(1.25, w / 150) * (0.72 + (0.28 * (i + 1)) / n)).toFixed(3)})">${avatarSVG({ look: p.look, genre: S.id.genre, age: p.a, outfit: p.o }, `img${i}`)}</g><text x="${60 + w * (i + 0.5)}" y="1056" text-anchor="middle" font-size="26" fill="#fff6e8" opacity=".8">${ans(p.a)}</text>`).join('');
  const t = (x) => esc(x).slice(0, 90);
  const taille = Math.min(118, Math.round(1900 / Math.max(8, mot.length)));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350" font-family="Archivo, 'Arial Narrow', Arial, sans-serif"><rect width="1080" height="1350" fill="${fond}"/><rect y="1010" width="1080" height="340" fill="#080e10" opacity=".34"/>
    <text x="60" y="100" font-size="34" font-weight="800" fill="#fff6e8">Destino</text>
    <text x="60" y="200" font-size="34" fill="#fff6e8" opacity=".85">${t(`${S.id.prenom} ${S.id.nom} · ${new Date(S.birthT).getUTCFullYear()}–${new Date(m.t).getUTCFullYear()}`)}</text>
    <text x="56" y="${200 + taille}" font-size="${taille}" font-weight="900" letter-spacing="-3" fill="#fff6e8">${t(mot)}</text>
    <text x="60" y="${260 + taille}" font-size="30" fill="#fff6e8" opacity=".75">${t(m.cause)}</text>${persos}
    ${M.map((x, i) => `<text x="60" y="${1120 + i * 48}" font-size="28" fill="#fff6e8"><tspan font-weight="800">${x.a != null ? ans(x.a) : '·'}</tspan>  ${t(x.t)}</text>`).join('')}
    <text x="1020" y="1310" text-anchor="end" font-size="24" fill="#fff6e8" opacity=".6">${t(metier || '')} · destinolife.github.io</text></svg>`;
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await img.decode();
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1350;
  c.getContext('2d').drawImage(img, 0, 0);
  URL.revokeObjectURL(img.src);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
  const nom = `destino-${S.id.prenom.toLowerCase()}.png`.replace(/[^a-z0-9.-]/g, '');
  const fichier = new File([blob], nom, { type: 'image/png' });
  // Téléphone : feuille de partage (galerie, messagerie) ; ordinateur : simple téléchargement
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [fichier] })) return navigator.share({ files: [fichier], title: `La vie de ${S.id.prenom}` }).catch(() => {});
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: nom });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
