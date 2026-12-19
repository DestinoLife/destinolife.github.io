// Cinématiques des grandes scènes : un temps d'arrêt de 2 à 3 secondes, dessiné en SVG, avant la décision.
// Purement visuel : lit l'état, n'écrit jamais dedans. Animations limitées à transform et opacity.
// Une scène reçoit une cinématique par son champ `cine`, sinon par son identifiant, sinon par son genre (catégorie, texte).

import { porteHTML, PORTE_DUREE, preparerAgents } from './cine-porte.js';

const CLE = 'destino.cine';
let actif = (() => { try { return localStorage.getItem(CLE) !== 'non'; } catch { return true; } })();
export const cineActive = () => actif;
export function couperCine() { if (actif) basculerCine(); }
export function basculerCine() {
  actif = !actif;
  try { localStorage.setItem(CLE, actif ? 'oui' : 'non'); } catch { /* navigation privée */ }
  return actif;
}

// ---------- Quelle cinématique pour quelle scène ----------
const PAR_ID = [
  [/^(interpellation|descente|descente_reseau|police_intervention|police_infiltration|perquisition)/, 'porte'],
  [/^(audience|proces|cine_proces|verdict|juge_enfants|extradition|comparution)/, 'tribunal'],
  [/^(municipales|presidentielle|elections_suivantes|pouvoir_reelection|pouvoir_bascule|legislatives)/, 'urne'],
  [/^(concert|tournee|match_decisif|finale_sport|combat_titre|coupe_du_monde|actu_jo|jubile_sport)/, 'stade'],
  [/^(accident_|braquage$|braquage_fuite|evasion_j2|guerre_agression|pouvoir_putsch|coup_etat|fusillade|reglement_compte)/, 'sirene'],
  [/^deuil/, 'deuil'],
  [/^(expulsion|oqtf|licenciement_eco|faillite_boite|saisie)/, 'courrier'],
];
// Le genre d'une scène qu'on ne connaît pas encore (nouvelle scène, scénario ajouté plus tard) : réservé aux grandes scènes
const PAR_GENRE = [
  [(c) => /police ! ouvrez|(5|6) h( \d\d)? du matin.*(porte|police|descente)|enfoncent? la porte/i.test(c.txt), 'porte'],
  [(c) => /tribunal|procès|audience/i.test(c.cat), 'tribunal'],
  [(c) => /élection|présidentielle|municipales|législatives|référendum/i.test(c.cat), 'urne'],
  [(c) => /^deuil|enterrement|obsèques/i.test(c.cat), 'deuil'],
  [(c) => /coupe du monde|finale|concert|combat/i.test(c.cat), 'stade'],
];

/** Nom de la cinématique d'une scène en cours, ou null. `ev` est la définition de l'événement. */
export function cineDe(c, ev) {
  if (!c || c.sms) return null; // un SMS reste un SMS
  if (ev?.cine !== undefined) return ev.cine || null;
  for (const [re, n] of PAR_ID) if (re.test(c.id)) return n;
  if (!c.major && !ev?.forced) return null;
  for (const [t, n] of PAR_GENRE) if (t(c)) return n;
  return null;
}

// ---------- Dessins (viewBox 0 0 360 220) ----------
const NUIT = '#101a1c', ENCRE = '#0a1113', CREME = '#f6ecda', VERM = '#c8452a', AMBRE = '#f0b649', TEAL = '#5fa39b', BOIS = '#6b4430', BOIS2 = '#523222';

const DESSINS = {
  porte: (o) => `
    <rect width="360" height="220" fill="#121e21"/><rect y="196" width="360" height="24" fill="#0c1416"/>
    <rect x="262" y="52" width="52" height="24" rx="4" fill="${ENCRE}"/><text x="288" y="69" text-anchor="middle" class="c-heure" fill="${VERM}">${o.horloge || '06:02'}</text>
    <rect x="126" y="32" width="108" height="166" fill="${ENCRE}"/>
    <g class="c-lumiere">
      <rect x="130" y="36" width="100" height="160" fill="${CREME}"/>
      <path class="c-faisceau" d="M168 110 L-40 40 L-40 220 Z" fill="${CREME}" opacity=".16"/>
      <path class="c-faisceau c-f2" d="M196 108 L400 30 L400 210 Z" fill="${CREME}" opacity=".14"/>
      <path d="M146 196 C146 150 152 130 166 125 C157 119 157 100 169 97 C182 98 183 117 174 124 C188 129 192 152 192 196 Z" fill="#1b2a2e"/>
      <path d="M178 196 C178 152 186 134 199 129 C191 123 191 106 202 103 C214 104 215 122 207 128 C220 134 224 154 224 196 Z" fill="#22343a"/>
      <rect x="160" y="96" width="18" height="5" rx="2" fill="#1b2a2e"/><rect x="193" y="102" width="18" height="5" rx="2" fill="#22343a"/>
    </g>
    <g class="c-secousse"><g class="c-battant">
      <rect x="130" y="36" width="100" height="160" fill="${BOIS}"/>
      <rect x="142" y="48" width="76" height="58" rx="3" fill="none" stroke="${BOIS2}" stroke-width="3"/>
      <rect x="142" y="118" width="76" height="66" rx="3" fill="none" stroke="${BOIS2}" stroke-width="3"/>
      <rect x="210" y="112" width="10" height="5" rx="2.5" fill="${AMBRE}"/>
      <rect x="176" y="62" width="8" height="8" rx="4" fill="${ENCRE}"/>
    </g></g>
    <rect class="c-fente" x="132" y="194" width="96" height="3" fill="${AMBRE}"/>
    <g class="c-pas"><rect x="150" y="194" width="14" height="3" fill="${ENCRE}"/><rect x="172" y="194" width="14" height="3" fill="${ENCRE}"/></g>
    <rect x="122" y="28" width="116" height="7" fill="#0d1618"/><rect x="122" y="28" width="7" height="170" fill="#0d1618"/><rect x="231" y="28" width="7" height="170" fill="#0d1618"/>`,

  tribunal: () => `
    <rect width="360" height="220" fill="#241811"/>
    ${[20, 70, 120, 170, 220, 270, 320].map((x) => `<rect x="${x}" y="0" width="22" height="150" fill="#2c1e16"/>`).join('')}
    <path d="M180 22 V70 M150 34 H210 M150 34 L138 60 H162 Z M210 34 L198 60 H222 Z" stroke="#3a281d" stroke-width="3" fill="#3a281d"/>
    <rect y="146" width="360" height="74" fill="#3a2318"/><rect y="146" width="360" height="6" fill="${BOIS}"/>
    <rect x="168" y="134" width="74" height="13" rx="3" fill="${BOIS2}"/><rect x="174" y="130" width="62" height="6" rx="3" fill="${BOIS}"/>
    <ellipse class="c-onde" cx="205" cy="131" rx="46" ry="9" fill="none" stroke="${CREME}" stroke-width="2"/>
    <ellipse class="c-onde c-o2" cx="205" cy="131" rx="46" ry="9" fill="none" stroke="${CREME}" stroke-width="2"/>
    <g class="c-maillet">
      <rect x="226" y="98" width="96" height="7" rx="3.5" fill="${BOIS2}"/>
      <rect x="182" y="86" width="48" height="30" rx="6" fill="${BOIS}"/>
      <rect x="190" y="86" width="4" height="30" fill="${AMBRE}"/><rect x="218" y="86" width="4" height="30" fill="${AMBRE}"/>
    </g>`,

  urne: () => `
    <rect width="360" height="220" fill="#142326"/><rect y="176" width="360" height="44" fill="#0f1b1d"/>
    <rect x="62" y="172" width="136" height="8" rx="2" fill="${BOIS2}"/>
    <rect x="80" y="92" width="100" height="82" rx="3" fill="${CREME}" opacity=".07"/>
    <g fill="#e9dcc2" opacity=".55"><rect x="92" y="152" width="26" height="17" rx="2" transform="rotate(-8 105 160)"/><rect x="116" y="155" width="26" height="17" rx="2" transform="rotate(6 129 163)"/><rect x="140" y="150" width="26" height="17" rx="2" transform="rotate(-3 153 158)"/><rect x="104" y="140" width="26" height="17" rx="2" transform="rotate(12 117 148)"/></g>
    <rect x="80" y="92" width="100" height="82" rx="3" fill="none" stroke="${CREME}" stroke-opacity=".55" stroke-width="2.5"/>
    <rect x="74" y="84" width="112" height="10" rx="2" fill="${BOIS}"/><rect x="114" y="87" width="32" height="4" rx="2" fill="${ENCRE}"/>
    <g class="c-enveloppe"><rect x="116" y="18" width="28" height="19" rx="2" fill="#efe2c6"/><path d="M116 19 L130 30 L144 19" fill="none" stroke="#c9b99a" stroke-width="1.5"/></g>
    <g class="c-ecran">
      <rect x="222" y="40" width="112" height="96" rx="6" fill="${ENCRE}"/>
      <text x="278" y="60" text-anchor="middle" class="c-heure" fill="${CREME}">20:00</text>
      <rect x="240" y="122" width="76" height="2" fill="${CREME}" opacity=".3"/>
      <rect class="c-barre" x="246" y="76" width="26" height="46" fill="${VERM}"/>
      <rect class="c-barre c-b2" x="284" y="84" width="26" height="38" fill="${TEAL}"/>
    </g>`,

  stade: () => `
    <rect width="360" height="220" fill="#0c1618"/>
    <g class="c-cones">${[40, 130, 230, 320].map((x, i) => `<path class="c-cone c-c${i}" d="M${x - 6} 34 L${x - 70} 220 H${x + 70} L${x + 6} 34 Z" fill="${CREME}" opacity=".13"/>`).join('')}</g>
    ${[40, 130, 230, 320].map((x, i) => `<rect x="${x - 2}" y="34" width="4" height="120" fill="#1d2d31"/><rect class="c-projo c-c${i}" x="${x - 12}" y="26" width="24" height="10" rx="2" fill="${CREME}"/>`).join('')}
    <path d="M0 150 Q180 118 360 150 V220 H0 Z" fill="#17272b"/>
    <path d="M0 196 Q180 176 360 196 V220 H0 Z" fill="#2c5a45"/>
    <g class="c-foule"><path d="M0 170 ${Array.from({ length: 30 }, (_, i) => `q6 -${10 + (i % 3) * 3} 12 0`).join(' ')} V200 H0 Z" fill="${ENCRE}"/></g>
    <g class="c-foule c-f2"><path d="M-6 182 ${Array.from({ length: 31 }, (_, i) => `q6 -${9 + ((i + 1) % 3) * 3} 12 0`).join(' ')} V205 H-6 Z" fill="#071012"/></g>
    <g class="c-confettis">${Array.from({ length: 16 }, (_, i) => `<rect class="c-conf c-k${i % 4}" x="${12 + i * 22}" y="-12" width="6" height="10" rx="1.5" fill="${[VERM, AMBRE, TEAL, CREME][i % 4]}"/>`).join('')}</g>`,

  sirene: () => `
    <rect width="360" height="220" fill="#0b1416"/>
    <path d="M0 120 V60 H40 V40 H90 V80 H120 V30 H170 V90 H200 V50 H250 V70 H290 V36 H330 V80 H360 V120 Z" fill="#0f1c1f"/>
    ${[[52, 52], [66, 52], [134, 44], [150, 62], [214, 64], [302, 50], [316, 66]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="10" fill="${AMBRE}" opacity=".55"/>`).join('')}
    <rect y="120" width="360" height="100" fill="#0d1719"/><rect y="168" width="360" height="4" fill="#1c2b2e"/>
    <path d="M206 170 C206 150 222 142 244 142 H300 C318 142 330 152 334 170 Z" fill="#162427"/><rect x="250" y="134" width="40" height="8" rx="3" fill="#1c2b2e"/>
    <rect class="c-gyro c-rouge" x="252" y="132" width="17" height="6" rx="2" fill="${VERM}"/><rect class="c-gyro c-bleu" x="271" y="132" width="17" height="6" rx="2" fill="#3f78a8"/>
    <rect class="c-lavis c-rouge" width="360" height="220" fill="${VERM}"/><rect class="c-lavis c-bleu" width="360" height="220" fill="#3f78a8"/>
    <g class="c-fissure"><path d="M180 110 L120 60 M180 110 L246 48 M180 110 L300 130 M180 110 L210 196 M180 110 L84 156 M180 110 L150 10 M140 77 L128 98 M222 70 L244 84 M238 120 L250 140 M120 140 L104 128" stroke="${CREME}" stroke-width="2" fill="none" opacity=".85"/></g>
    <rect class="c-flash" width="360" height="220" fill="${CREME}"/>`,

  deuil: () => `
    <rect width="360" height="220" fill="#121a1c"/>
    <rect x="114" y="22" width="132" height="128" fill="#1d2e32"/>
    <clipPath id="c-vitre"><rect x="114" y="22" width="132" height="128"/></clipPath>
    <g clip-path="url(#c-vitre)"><g class="c-pluie" fill="${CREME}" opacity=".22">${Array.from({ length: 18 }, (_, i) => `<rect x="${120 + (i * 37) % 124}" y="${(i * 53) % 120 - 20}" width="1.4" height="14"/>`).join('')}</g></g>
    <rect x="114" y="22" width="132" height="128" fill="none" stroke="#0b1213" stroke-width="7"/><rect x="177" y="22" width="6" height="128" fill="#0b1213"/><rect x="114" y="83" width="132" height="6" fill="#0b1213"/>
    <rect y="160" width="360" height="60" fill="#0d1416"/><rect y="160" width="360" height="4" fill="#2a1d16"/>
    <ellipse class="c-halo" cx="232" cy="128" rx="54" ry="40" fill="${AMBRE}" opacity=".1"/>
    <rect x="224" y="132" width="16" height="30" rx="3" fill="#e9dcc2"/><rect x="231" y="126" width="2" height="7" fill="${ENCRE}"/>
    <path class="c-flamme" d="M232 104 C238 112 240 118 232 126 C224 118 226 112 232 104 Z" fill="${AMBRE}"/>
    <rect x="132" y="128" width="34" height="34" rx="2" fill="#2a1d16"/><rect x="137" y="133" width="24" height="24" fill="#3a4d50"/>`,

  courrier: () => `
    <rect width="360" height="220" fill="#16201f"/><rect y="70" width="360" height="150" fill="#3a2a20"/>
    ${[100, 150, 200].map((y) => `<rect y="${y}" width="360" height="2" fill="#33241c"/>`).join('')}
    <g class="c-lettre">
      <rect x="96" y="66" width="168" height="104" rx="4" fill="#efe2c6"/>
      <path d="M96 70 L180 124 L264 70" fill="none" stroke="#cdbd9e" stroke-width="2"/>
      <rect x="120" y="134" width="70" height="5" rx="2" fill="#bfae8e"/><rect x="120" y="145" width="96" height="5" rx="2" fill="#bfae8e"/><rect x="120" y="156" width="52" height="5" rx="2" fill="#bfae8e"/>
      <rect x="226" y="80" width="26" height="30" rx="2" fill="${TEAL}"/>
    </g>
    <g class="c-tampon"><g transform="rotate(-12 180 104)"><rect x="84" y="86" width="192" height="36" rx="4" fill="none" stroke="${VERM}" stroke-width="4"/><text x="180" y="111" text-anchor="middle" class="c-tampon-t" fill="${VERM}">RECOMMANDÉ</text></g></g>`,

  naissance: () => `
    <rect width="360" height="220" fill="#13201f"/><rect y="176" width="360" height="44" fill="#0e1817"/>
    <rect x="28" y="34" width="140" height="84" rx="8" fill="${ENCRE}"/>
    <path d="M38 80 H78 L86 60 L95 102 L102 70 L108 80 H158" fill="none" stroke="${TEAL}" stroke-width="3" stroke-linejoin="round"/>
    <rect class="c-cache" x="34" y="40" width="130" height="72" fill="${ENCRE}"/>
    <rect x="94" y="118" width="8" height="58" fill="#1d2d2c"/>
    <ellipse class="c-halo" cx="252" cy="130" rx="76" ry="56" fill="${AMBRE}" opacity=".12"/>
    <g class="c-bebe">
      <path d="M200 150 C196 122 214 102 244 100 C276 100 300 116 302 138 C304 160 286 172 254 172 C224 172 203 166 200 150 Z" fill="#efe2c6"/>
      <path d="M214 156 C236 144 262 140 292 148" fill="none" stroke="#d8c8a8" stroke-width="2.5"/>
      <path d="M226 118 C226 104 238 96 252 96 C268 96 278 106 277 120 C276 134 266 142 252 142 C238 142 226 133 226 118 Z" fill="#e8b48f"/>
      <path d="M240 118 q4 3 8 0 M258 118 q4 3 8 0" stroke="#5a3a2a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M224 112 C226 94 242 86 256 86 C272 86 282 96 280 110 C270 102 240 100 224 112 Z" fill="${VERM}"/>
    </g>`,

  mariage: () => `
    <rect width="360" height="220" fill="#1b1714"/>
    <path d="M90 220 V96 C90 40 270 40 270 96 V220" fill="none" stroke="#2c2520" stroke-width="16"/>
    ${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8); return `<rect x="${180 - Math.cos(a) * 90 - 5}" y="${96 - Math.sin(a) * 56 - 5}" width="10" height="10" rx="5" fill="${[VERM, CREME, AMBRE][i % 3]}" opacity=".8"/>`; }).join('')}
    <g class="c-anneau c-a1"><ellipse cx="166" cy="128" rx="30" ry="30" fill="none" stroke="${AMBRE}" stroke-width="7"/></g>
    <g class="c-anneau c-a2"><ellipse cx="196" cy="128" rx="30" ry="30" fill="none" stroke="#e8c87a" stroke-width="7"/></g>
    <g class="c-petales">${Array.from({ length: 14 }, (_, i) => `<rect class="c-pet c-p${i % 7}" x="177" y="124" width="7" height="5" rx="2.5" fill="${[CREME, VERM, AMBRE][i % 3]}" style="--dx:${Math.round(Math.cos(i * 0.45) * 150)}px;--dy:${Math.round(Math.sin(i * 0.9) * 90 - 40)}px"/>`).join('')}</g>`,
};

const LEGENDES = {
  porte: (o) => [`Police · ${o.horloge || '06:00'}`, 'Les mains derrière le dos.'],
  tribunal: () => ['Palais de justice', 'Levez-vous.'],
  urne: () => ['Soir d’élection', '20 h 00'],
  stade: () => ['Ce soir', 'Tout se joue maintenant.'],
  sirene: () => ['Sirènes', 'Tout bascule.'],
  deuil: () => ['Un deuil', 'Le silence.'],
  courrier: () => ['Lettre recommandée', 'Avec accusé de réception.'],
  naissance: (o) => ['Maternité', o.prenom ? `Bienvenue, ${o.prenom}.` : 'Un premier cri.'],
  mariage: () => ['Le grand jour', 'Oui.'],
};

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Heure lue dans le texte de la scène (« 6 h du matin », « 5 h 50 ») pour la légende. */
export const heureDe = (txt) => (String(txt || '').match(/\b([0-9]{1,2}) h( [0-9]{2})?\b/) || [])[0] || '';

export function cineHTML(nom, o = {}) {
  const m = String(o.heure || '').match(/([0-9]{1,2}) h(?: ([0-9]{2}))?/);
  if (m) o = { ...o, horloge: `${m[1].padStart(2, '0')}:${m[2] || '00'}` };
  if (m) { const t = (+m[1] * 60 + +(m[2] || 0) + 1439) % 1440; o.avant = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; }
  const [sur, titre] = LEGENDES[nom](o);
  // Grande scène plein écran, en plusieurs plans
  if (nom === 'porte') return `<div class="cine plein c-porte" role="img" aria-label="${esc(sur)} : ${esc(titre)}">
    <div class="cine-plan" aria-hidden="true">${porteHTML(o)}
      <div class="c-cri"><b>Police&#8239;!</b><span>Personne ne bouge&#8239;!</span></div>
      <div class="cine-cap"><small>${esc(sur)}</small><b>${esc(titre)}</b></div></div>
    <div class="cine-bande haut"></div><div class="cine-bande bas"></div>
    <div class="cine-pied"><span>Touche pour passer</span><button class="cine-off" data-cine="off">Ne plus montrer les cinématiques</button></div>
  </div>`;
  return `<div class="cine c-${nom}" role="img" aria-label="${esc(sur)} : ${esc(titre)}">
    <div class="cine-bande haut"></div><div class="cine-bande bas"></div>
    <div class="cine-plan"><svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DESSINS[nom](o)}</svg>
      <div class="cine-cap"><small>${esc(sur)}</small><b>${esc(titre)}</b></div></div>
    <div class="cine-pied"><span>Touche pour passer</span><button class="cine-off" data-cine="off">Ne plus montrer les cinématiques</button></div>
  </div>`;
}

export const DUREE = 2600;
// Les dessins lourds de la descente de police sont préparés au calme, une seule fois
if (actif) preparerAgents();
export const dureeCine = (nom) => (nom === 'porte' ? PORTE_DUREE : DUREE);
export const CINES = Object.keys(DESSINS);
