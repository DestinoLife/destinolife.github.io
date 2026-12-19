// Descente de police à l'aube, plein écran, en quatre plans (7,6 s, passable d'une touche) :
// 1. le radio-réveil passe à 06:00, premier coup ; 2. la porte encaisse le bélier puis vole en éclats ;
// 3. les policiers entrent, lampes et gyrophares ; 4. gros plan : les menottes se referment sur tes poignets.
// viewBox 1600 × 900 en « slice » : tout ce qui compte tient dans la colonne centrale (x 600 à 1000), visible sur téléphone.
// Chaque pièce qui bouge est un calque HTML à part (un <svg> par calque), animé en transform/opacity par la carte graphique :
// Chrome redessinerait sinon tout le grand dessin à chaque image (mesuré : 53 images/s et des à-coups de 300 ms).
// Purement visuel (style-cine.css, section « Porte plein écran »).
import { avatarSVG } from '../render/avatar.js';

const ENCRE = '#0a1113', CREME = '#f6ecda', VERM = '#c8452a', BLEU = '#3f78a8', AMBRE = '#f0b649', BOIS = '#6b4430', BOIS2 = '#4e2f20', BOIS3 = '#86573c';
const TRAIT = '#231F20', ACIER = '#c9ced4', ACIER2 = '#7d868d', ACIER3 = '#eef1f3';

// Trois agents dessinés avec le vrai moteur de personnages (tenue de police du jeu)
const AGENTS = [
  { look: { peau: '#c58c62', coiffure: 'rase', cheveuxC: '#160d08', yeux: '#3b2414', barbe: 'trois', corpulence: 'costaud', style: 'chic', acc: [] }, genre: 'h', age: 38 },
  { look: { peau: '#eac0a0', coiffure: 'chignon', cheveuxC: '#5a3520', yeux: '#4f6d7a', barbe: 'none', corpulence: 'normal', style: 'chic', acc: [] }, genre: 'f', age: 31 },
  { look: { peau: '#8d5a3b', coiffure: 'court', cheveuxC: '#0e0907', yeux: '#2a1a10', barbe: 'none', corpulence: 'costaud', style: 'chic', acc: [] }, genre: 'h', age: 45 },
];
let agentsSVG = null; // dessinés une fois, puis réutilisés
const agents = () => (agentsSVG ||= AGENTS.map((a, i) => avatarSVG({ ...a, outfit: 'police' }, 'cpol' + i)));
const POS = [[560, 1.72, 0], [1040, 1.76, 2], [800, 1.95, 1]]; // l'agent du centre passe devant
const agentDessin = (x, k, i) => `<g transform="translate(${x} 860)"><g transform="scale(${k})">${agents()[i]}</g>
      <path d="M${i === 1 ? 30 : i ? -50 : 50} -300 L${i === 1 ? 260 : i ? -380 : 380} 120 L${i === 1 ? -180 : i ? -40 : 40} 120 Z" fill="${CREME}" opacity=".16"/></g>`;
// Les trois agents sont des dessins lourds : on les transforme une fois en images, au calme (écran titre),
// pour que leur entrée ne fige pas l'écran (mesuré : jusqu'à 700 ms sans cela). Sans image prête, le SVG sert de repli.
const agentsImg = [];
export function preparerAgents() {
  if (agentsImg.length || typeof document === 'undefined') return;
  agentsImg.length = 3;
  const auCalme = window.requestIdleCallback || ((f) => setTimeout(f, 2500)); // Safari n'a pas requestIdleCallback
  auCalme(() => POS.forEach(([x, k, i]) => {
    const q = Math.min(2, Math.max(1, (screen.width * (devicePixelRatio || 1)) / 1600)), W = Math.round(1600 * q), H = Math.round(900 * q);
    const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(img, 0, 0, W, H); c.toBlob((b) => { if (!b) return; const u = URL.createObjectURL(b), im = new Image(); im.src = u; im.decode?.().catch(() => {}); agentsImg[i] = u; }); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="${W}" height="${H}">${agentDessin(x, k, i)}</svg>`);
  }), { timeout: 4000 });
}

// Un calque plein écran ; o = point d'ancrage (coordonnées du dessin) pour ses rotations et agrandissements
const calque = (cls, svg, o) => `<div class="cq ${cls}"${o ? ` style="--ox:${o[0] - 800};--oy:${o[1] - 450}"` : ''}><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${svg}</svg></div>`;
const plan = (n, contenu) => `<div class="p p${n}">${contenu}</div>`;

// Particules (débris, poussière, grains) : de petits éléments HTML déplacés par la carte graphique, plutôt que
// des formes dans un grand SVG qu'il faudrait redessiner à chaque image. Positions en unités du dessin, déplacements en vh.
function particules(liste) {
  let html = '', css = '';
  liste.forEach(([nom, x, y, w, h, fond, rond, depart, duree, courbe, dx, dy, rot, pic], i) => {
    const id = `${nom}${i}`;
    html += `<i class="pt" style="left:calc(50% + var(--k) * ${N(x - 800)});top:calc(50% + var(--k) * ${N(y - 450)});width:calc(var(--k) * ${N(w)});height:calc(var(--k) * ${N(h)});background:${fond};${rond ? 'border-radius:50%;' : 'border-radius:2px;'}animation:${id} ${duree}s ${N(depart * 100) / 100}s ${courbe} both"></i>`;
    css += `@keyframes ${id}{0%{opacity:0;transform:none}3%{opacity:${pic}}${nom === 'nu' ? '' : `75%{opacity:${pic}}`}100%{opacity:0;transform:translate(${N(dx / 9)}vh,${N(dy / 9)}vh) rotate(${N(rot)}deg)${nom === 'nu' ? ' scale(2.2)' : ''}}}`;
  });
  return { html: `<div class="cq">${html}</div>`, css };
}

// Petit hasard fixe (même dessin à chaque fois)
const r = (i, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const N = (v) => Math.round(v * 10) / 10;

function planReveil(o) {
  const avant = o.avant || '05:59', heure = o.horloge || '06:00';
  const grains1 = particules(Array.from({ length: 14 }, (_, i) => ['g', 560 + r(i) * 480, -20 - r(i, 2) * 60, 3 + r(i, 3) * 4, 3 + r(i, 3) * 4, '#d8d0c0', false, 1.15 + r(i, 5) * 0.4, 0.9, 'cubic-bezier(.5,0,1,.6)', 0, 560 + r(i, 4) * 300, 90, 0.55]));
  styles += grains1.css;
  return plan(1, calque('', `
    <rect width="1600" height="900" fill="#0b1517"/>
    <rect x="1120" y="120" width="300" height="380" fill="#182f38"/><rect x="1120" y="120" width="300" height="380" fill="none" stroke="#071012" stroke-width="22"/>
    <rect x="1262" y="120" width="16" height="380" fill="#071012"/><rect x="1120" y="300" width="300" height="14" fill="#071012"/>
    <path d="M1132 132 H1262 V300 H1132 Z" fill="#2a4a54" opacity=".35"/>
    <path d="M1120 500 L1420 500 L1560 900 L980 900 Z" fill="#182f38" opacity=".18"/>
    <path d="M120 640 Q140 560 260 556 H560 V900 H120 Z" fill="#14252a"/>
    <path d="M150 620 Q170 600 250 598 Q330 600 360 622 Q330 650 250 652 Q170 650 150 620 Z" fill="#20353b"/>
    <path d="M330 600 Q420 560 560 572 V900 H300 Z" fill="#1a2d33"/>
    <rect x="600" y="560" width="400" height="340" rx="10" fill="#2a1c14"/><rect x="600" y="560" width="400" height="22" rx="8" fill="#3a2719"/>
    <rect x="626" y="610" width="348" height="110" rx="8" fill="none" stroke="#1e140e" stroke-width="5"/><rect x="784" y="656" width="32" height="10" rx="5" fill="#57402c"/>
`) + calque('c-lueur', `<g class="c-gros1"><rect x="600" y="370" width="400" height="214" rx="60" fill="${VERM}" opacity=".09"/></g>`) + calque('c-reveil', `<g class="c-gros1">
      <rect x="630" y="394" width="340" height="170" rx="34" fill="${ENCRE}" stroke="#1d2b2e" stroke-width="6"/>
      <rect x="652" y="414" width="296" height="128" rx="18" fill="#140a08"/>
      <text class="c-chiffres c-avant" x="800" y="510" text-anchor="middle" fill="${VERM}">${avant}</text>
      <text class="c-chiffres c-apres" x="800" y="510" text-anchor="middle" fill="${VERM}">${heure}</text>
      <rect x="610" y="562" width="380" height="8" rx="4" fill="${VERM}" opacity=".18"/></g>`, [800, 523])
    + grains1.html);
}

function fissures(i, d) { return `<path class="c-fis c-fis${i}" d="${d}" fill="none" stroke="${ENCRE}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`; }

function planPorte() {
  const eclats = particules(Array.from({ length: 28 }, (_, i) => {
    const a = -2.6 + r(i) * 4.2, v = 260 + r(i, 2) * 620;
    return ['e', 930 + r(i, 3) * 40, 420 + r(i, 4) * 80, 10 + r(i, 5) * 34, 5 + r(i, 6) * 9, [BOIS, BOIS3, BOIS2, CREME][i % 4], false, 3.1, 0.8, 'cubic-bezier(.1,.65,.3,1)', Math.cos(a) * v, Math.sin(a) * v * 0.7 + 120, r(i, 7) * 900 - 450, 1];
  }));
  const nuages = particules(Array.from({ length: 16 }, (_, i) => { const rx = 50 + r(i, 3) * 90, ry = 36 + r(i, 4) * 50, cx = 660 + r(i) * 280, cy = 360 + r(i, 2) * 420;
    return ['nu', cx - rx, cy - ry, rx * 2, ry * 2, i % 3 ? '#b9b09c' : CREME, true, 3.12, 1.1, 'ease-out', (r(i, 5) - 0.5) * 1100, (r(i, 6) - 0.25) * 360, 0, 0.3]; }));
  const chute = particules(Array.from({ length: 16 }, (_, i) => ['c', 600 + r(i, 9) * 400, 96, 3 + r(i, 8) * 5, 3 + r(i, 8) * 5, '#d8d0c0', false, [1.95, 2.55, 3.1][i % 3] + r(i, 6) * 0.25, 0.9, 'cubic-bezier(.5,0,1,.6)', 0, 240 + r(i, 7) * 420, 90, 0.6]));
  styles += eclats.css + nuages.css + chute.css;
  const rayons = Array.from({ length: 10 }, (_, i) => { const a = -1.25 + i * 0.28; return `<path d="M800 440 L${N(800 + Math.cos(a) * 1300 - Math.sin(a) * 40)} ${N(440 + Math.sin(a) * 1300 + Math.cos(a) * 40)} L${N(800 + Math.cos(a) * 1300 + Math.sin(a) * 40)} ${N(440 + Math.sin(a) * 1300 - Math.cos(a) * 40)} Z" fill="${CREME}"/>`; }).join('');
  const silhouette = (x, k) => `<g transform="translate(${x} 772) scale(${k})" fill="#16252a">
      <path d="M-70 0 C-74 -110 -66 -176 -30 -196 L30 -196 C66 -176 74 -110 70 0 Z"/>
      <path d="M-34 -196 C-40 -250 -24 -282 0 -284 C24 -282 40 -250 34 -196 Z"/><path d="M-40 -232 H40 V-218 H-40 Z" fill="#0e1a1d"/>
      <rect x="-58" y="-190" width="116" height="176" rx="18" fill="#1f3136" stroke="#0e1a1d" stroke-width="6"/>
      <text x="0" y="-96" text-anchor="middle" class="c-bouclier" fill="${CREME}" opacity=".85">POLICE</text></g>`;
  return plan(2, calque('', `
    <rect width="1600" height="900" fill="#0e191b"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<rect x="${k * 200}" y="0" width="6" height="760" fill="#0b1416"/>`).join('')}
    <rect y="760" width="1600" height="140" fill="#0a1213"/><rect y="760" width="1600" height="6" fill="#16221f"/>
      <rect x="620" y="120" width="360" height="644" fill="${CREME}"/>
      <rect x="620" y="120" width="360" height="644" fill="${AMBRE}" opacity=".12"/>`)
    + calque('c-silh', `${silhouette(900, 1.2)}${silhouette(720, 1.32)}`, [810, 772])
    + calque('c-torche c-t1', `<path d="M770 430 L-200 160 L-200 860 Z" fill="${CREME}" opacity=".11"/>`, [770, 430])
    + calque('c-torche c-t2', `<path d="M860 440 L1800 180 L1800 860 Z" fill="${CREME}" opacity=".09"/>`, [860, 440])
    + calque('c-filet', `<rect x="626" y="762" width="348" height="6" fill="${CREME}"/>`)
    + calque('c-gond', `<rect x="616" y="130" width="5" height="630" fill="${CREME}"/>`)
    + calque('c-battant2', `
      <rect x="620" y="120" width="360" height="644" fill="${BOIS}"/>
      <rect x="620" y="120" width="12" height="644" fill="${BOIS2}"/><rect x="968" y="120" width="12" height="644" fill="${BOIS3}" opacity=".5"/>
      <rect x="664" y="168" width="272" height="230" rx="8" fill="none" stroke="${BOIS2}" stroke-width="10"/>
      <rect x="664" y="440" width="272" height="270" rx="8" fill="none" stroke="${BOIS2}" stroke-width="10"/>
      <rect x="672" y="176" width="256" height="8" rx="4" fill="${BOIS3}" opacity=".6"/><rect x="672" y="448" width="256" height="8" rx="4" fill="${BOIS3}" opacity=".6"/>
      <rect x="786" y="250" width="28" height="28" rx="14" fill="${ENCRE}"/><rect x="792" y="256" width="16" height="16" rx="8" fill="${AMBRE}" opacity=".4"/>
      <rect x="918" y="410" width="40" height="18" rx="9" fill="${AMBRE}"/><rect x="930" y="440" width="16" height="30" rx="5" fill="#3b2a1d"/>
      <path d="M880 330 h44 l8 6 l-8 6 h-44 Z" fill="${ACIER2}"/><path d="M932 336 q30 10 30 40" fill="none" stroke="${ACIER}" stroke-width="5" stroke-dasharray="6 5"/>
      ${fissures(1, 'M944 430 L892 402 L870 420 M944 430 L900 470 L868 474 M944 430 L926 380')}
      ${fissures(2, 'M892 402 L828 360 L790 372 M900 470 L842 520 L812 516 M926 380 L918 300 M842 520 L850 590')}
      ${fissures(3, 'M828 360 L740 330 L700 346 M842 520 L760 560 L710 620 M918 300 L880 210 M790 372 L760 420 L700 430 M850 590 L900 690')}`, [620, 442])
    + calque('', `<rect x="594" y="100" width="412" height="26" fill="#071012"/><rect x="594" y="100" width="26" height="666" fill="#071012"/><rect x="980" y="100" width="26" height="666" fill="#071012"/>`)
    + chute.html + eclats.html + calque('c-rayons', rayons, [800, 440]) + nuages.html
    + '<div class="cq c-blanc"></div>');
}

function planEntree() {
  return plan(3, calque('', `
    <rect width="1600" height="900" fill="#111d1f"/>
    <path d="M0 0 L560 170 V720 L0 900 Z" fill="#0d1719"/><path d="M1600 0 L1040 170 V720 L1600 900 Z" fill="#0d1719"/>
    <path d="M0 900 L560 720 H1040 L1600 900 Z" fill="#0a1213"/>
    <rect x="560" y="170" width="480" height="550" fill="#0c1517"/>
    <rect x="660" y="190" width="280" height="530" fill="${CREME}"/><rect x="660" y="190" width="280" height="530" fill="${AMBRE}" opacity=".14"/>
    <path d="M940 190 L1010 230 L1000 760 L940 720 Z" fill="${BOIS2}"/><path d="M948 260 L996 290 M944 520 L1000 560" stroke="${ENCRE}" stroke-width="5"/>
`) + '<div class="cq c-lavis2 c-rouge"></div><div class="cq c-lavis2 c-bleu"></div>'
    + calque('c-vitesse', `${Array.from({ length: 18 }, (_, i) => { const a = i * 0.349 + 0.1, R = 380 + r(i) * 160; return `<path d="M${N(800 + Math.cos(a) * R)} ${N(460 + Math.sin(a) * R)} L${N(800 + Math.cos(a) * (R + 520))} ${N(460 + Math.sin(a) * (R + 520))}" stroke="${CREME}" stroke-width="${N(3 + r(i, 2) * 5)}" stroke-linecap="round" opacity=".35"/>`; }).join('')}`, [800, 460])
    + POS.map(([x, k, i]) => (agentsImg[i]
      ? `<div class="cq c-rush c-r${i}" style="--ox:${x - 800};--oy:${860 - 450}"><img src="${agentsImg[i]}" alt="" decoding="sync"></div>`
      : calque(`c-rush c-r${i}`, agentDessin(x, k, i), [x, 860]))).join(''));
}

// Mélange de deux couleurs #rrggbb (k = part de b)
const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const hex6 = (v, d) => (/^#[0-9a-f]{6}$/i.test(v || '') ? v : d);

function planMenottes(o) {
  const peau = hex6(o.peau, '#d9a782'), haut = hex6(o.haut, '#c9d3d6'), bas = hex6(o.bas, '#5b6b78');
  const peauO = mix(peau, '#3a1a10', 0.28), peauL = mix(peau, '#ffffff', 0.18), hautO = mix(haut, '#0a1113', 0.22);
  // Avant-bras gauche (le droit est son miroir) : du bord vers le centre, poing fermé au bout
  const bras = (s) => `<g transform="translate(800 0) scale(${s} 1) translate(-800 0)">
      <path d="M200 470 C380 486 560 500 690 504 L690 616 C560 620 380 624 200 640 Z" fill="${peau}" stroke="${TRAIT}" stroke-width="4"/>
      <path d="M220 610 C400 600 560 598 686 600" fill="none" stroke="${peauO}" stroke-width="16" stroke-linecap="round" opacity=".55"/>
      <path d="M240 500 C400 508 540 514 660 516" fill="none" stroke="${peauL}" stroke-width="7" stroke-linecap="round" opacity=".6"/>
      <path d="M686 500 C730 486 772 490 786 512 C800 532 800 588 786 610 C770 632 726 636 690 620 Z" fill="${peau}" stroke="${TRAIT}" stroke-width="4"/>
      <path d="M770 512 C782 524 786 540 784 556 M774 560 C786 572 788 588 782 602" fill="none" stroke="${TRAIT}" stroke-width="2.6" opacity=".6"/>
      <path d="M700 616 C720 626 750 628 772 618" fill="none" stroke="${peauO}" stroke-width="8" stroke-linecap="round" opacity=".5"/>
      <path d="M40 430 C120 440 180 452 220 460 L230 650 C170 660 100 672 40 690 Z" fill="${haut}" stroke="${TRAIT}" stroke-width="4"/>
      <path d="M200 462 L206 652" stroke="${hautO}" stroke-width="10"/>
    </g>`;
  // Bracelet vu de face autour du poignet : la moitié basse est fixe, la mâchoire dentée (moitié haute) se rabat
  const bracelet = (x) => `<g transform="translate(${x} 560)">
      <path d="M-24 0 V44 C-24 66 24 66 24 44 V0 Z" fill="${ACIER}" stroke="${TRAIT}" stroke-width="5"/>
      <path d="M10 4 V44 C10 52 4 56 -4 56" fill="none" stroke="${ACIER3}" stroke-width="5" stroke-linecap="round" opacity=".85"/>
      <path d="M-16 6 V46" stroke="${ACIER2}" stroke-width="5" stroke-linecap="round"/></g>`;
  const machoire = (x, cl) => `<g transform="translate(${x} 560)"><g class="c-machoire ${cl}"><path d="M-24 0 V-44 C-24 -66 24 -66 24 -44 V0 Z" fill="${ACIER}" stroke="${TRAIT}" stroke-width="5"/>
        <path d="M-12 -8 h24 M-12 -22 h24 M-12 -36 h24" stroke="${ACIER2}" stroke-width="4" stroke-linecap="round"/>
        <path d="M10 -6 V-44 C10 -52 4 -56 -4 -56" fill="none" stroke="${ACIER3}" stroke-width="5" stroke-linecap="round" opacity=".85"/></g>
      <rect x="-30" y="-12" width="60" height="26" rx="7" fill="${ACIER2}" stroke="${TRAIT}" stroke-width="4"/><rect x="-6" y="-5" width="12" height="12" rx="3" fill="${ENCRE}"/>
    </g>`;
  const chaine = Array.from({ length: 5 }, (_, i) => { const x = 726 + i * 37, y = 566 + Math.sin((i / 4) * Math.PI) * 22; return `<ellipse cx="${N(x)}" cy="${N(y)}" rx="20" ry="11" fill="none" stroke="${TRAIT}" stroke-width="11" transform="rotate(${i % 2 ? 0 : 8} ${N(x)} ${N(y)})"/><ellipse cx="${N(x)}" cy="${N(y)}" rx="20" ry="11" fill="none" stroke="${ACIER}" stroke-width="5.5" transform="rotate(${i % 2 ? 0 : 8} ${N(x)} ${N(y)})"/>`; }).join('');
  return plan(4, '<div class="c-camera4">' + calque('', `<g class="c-z4">
    <rect x="-400" y="-200" width="2400" height="1300" fill="${haut}"/>
    <path d="M800 -20 V700" stroke="${hautO}" stroke-width="10"/>
    <path d="M520 0 C560 180 600 330 640 470 M1080 0 C1040 180 1000 330 960 470 M640 300 C700 340 900 340 960 300" fill="none" stroke="${hautO}" stroke-width="12" stroke-linecap="round" opacity=".7"/>
    <rect x="-400" y="700" width="2400" height="400" fill="${bas}"/><rect x="-400" y="700" width="2400" height="30" fill="${mix(bas, '#000000', 0.25)}"/>
    <path d="M760 736 C770 790 782 820 776 860 M840 736 C830 790 818 820 824 860" fill="none" stroke="${CREME}" stroke-width="6" stroke-linecap="round" opacity=".8"/>
    ${bras(1)}${bras(-1)}
    ${chaine}${bracelet(672)}${bracelet(928)}
    <g fill="#000" opacity=".35"><ellipse cx="200" cy="120" rx="520" ry="300"/><ellipse cx="1400" cy="120" rx="520" ry="300"/></g></g>`)
    + calque('', `<g class="c-z4">${machoire(672, 'c-m1')}${machoire(928, 'c-m2')}
      ${[[672, 'c-e1'], [928, 'c-e2']].map(([x, c]) => `<path class="c-etincelle ${c}" d="M${x} 466 L${x + 7} 493 L${x + 34} 500 L${x + 7} 507 L${x} 534 L${x - 7} 507 L${x - 34} 500 L${x - 7} 493 Z" fill="${ACIER3}"/>`).join('')}</g>`)
    + calque('c-gant', `<g class="c-z4">
      <path d="M736 -80 C744 150 752 330 760 430 L842 430 C850 330 858 150 866 -80 Z" fill="#1d2947" stroke="${TRAIT}" stroke-width="4"/>
      <path d="M752 330 C784 338 818 338 850 330" fill="none" stroke="#141c33" stroke-width="8"/>
      <path d="M752 420 C740 470 748 520 776 540 C796 552 820 552 836 540 C860 520 862 468 850 420 Z" fill="#14181b" stroke="${TRAIT}" stroke-width="4"/>
      ${[0, 1, 2, 3].map((k) => `<path d="M${764 + k * 22} 526 C${762 + k * 22} 556 ${768 + k * 22} 576 ${780 + k * 22} 578 C${792 + k * 22} 576 ${794 + k * 22} 556 ${788 + k * 22} 528" fill="#14181b" stroke="${TRAIT}" stroke-width="3.5"/>`).join('')}
      <path d="M766 470 C788 462 822 462 840 472" fill="none" stroke="#2a3136" stroke-width="5" stroke-linecap="round"/></g>`) + '</div>');
}

/** Les quatre plans, en calques HTML. o : { horloge, avant, peau, haut, bas } */
let styles = '';
export function porteHTML(o) {
  styles = '';
  const h = planReveil(o) + planPorte() + planEntree() + planMenottes(o);
  return `<style>${styles}</style>${h}`;
}
export const PORTE_DUREE = 7600;
