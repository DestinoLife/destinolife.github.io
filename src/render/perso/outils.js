// Outils de dessin des personnages 2D : couleurs et formes organiques.
const HEX6 = /^#[0-9a-f]{6}$/i;
export const safeHex = (h, fb = '#888888') => {
  if (typeof h !== 'string') return fb;
  if (HEX6.test(h)) return h;
  if (/^#[0-9a-f]{3}$/i.test(h)) return '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
  return fb;
};
const rgb = (h) => {
  const s = safeHex(h);
  return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
};
const hex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const shade = (h, a) => hex(rgb(h).map((v) => (a < 0 ? v * (1 + a) : v + (255 - v) * a)));
export const mix = (a, b, k) => {
  const x = rgb(a), y = rgb(b);
  return hex(x.map((v, i) => v + (y[i] - v) * k));
};
export const luminosite = (h) => {
  const [r, g, b] = rgb(h);
  return (r * 0.3 + g * 0.59 + b * 0.11) / 255;
};
// Ombre de peau : plus chaude et plus saturée, jamais grise. Ombre de tissu : froide, vers le violet.
export const ombrePeau = (c, k) => mix(c, '#6e2622', k * 0.72);
export const ombreTissu = (c, k) => mix(c, '#160b28', k);
export const lumiere = (c, k) => mix(c, '#fff1dc', k);

export const n = (v) => Math.round(v * 10) / 10;
const borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** Interpolation par paliers : table [[x, y], …] triée. */
export const palier = (t, x) => {
  if (x <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return t[i - 1][1] + ((t[i][1] - t[i - 1][1]) * (x - t[i - 1][0])) / (t[i][0] - t[i - 1][0]);
  return t[t.length - 1][1];
};
export { borne };

/** Courbe lisse passant par tous les points (Catmull-Rom → Bézier). */
export function lisse(pts, ferme = true, debut = 'M') {
  const P = (i) => (ferme ? pts[(i + pts.length) % pts.length] : pts[Math.max(0, Math.min(pts.length - 1, i))]);
  let d = `${debut}${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 0; i < pts.length - (ferme ? 0 : 1); i++) {
    const [a, b, c, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return d + (ferme ? 'Z' : '');
}
export const trace = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
export const ligne = (d, stroke, w = 1.4, extra = '') => `<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;

/** Dégradé linéaire en coordonnées du dessin. arrets : [position, couleur, opacité]. */
export const degrade = (id, x1, y1, x2, y2, arrets) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}">${arrets.map(([p, c, o]) => `<stop offset="${p}" stop-color="${c}"${o === undefined ? '' : ` stop-opacity="${Math.round(o * 100) / 100}"`}/>`).join('')}</linearGradient>`;
/** Tache de lumière (ou d'ombre) douce, sans flou : dégradé radial sur une forme souple. */
export const halo = (id, x, y, rx, ry, c, op, rot = 0) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset=".55" stop-color="${c}" stop-opacity="${n(op * 4.5) / 10}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><path transform="translate(${n(x)} ${n(y)}) rotate(${rot})" d="M${-rx} 0C${-rx} ${n(-ry * 0.6)} ${n(-rx * 0.55)} ${-ry} 0 ${-ry}C${n(rx * 0.55)} ${-ry} ${rx} ${n(-ry * 0.6)} ${rx} 0C${rx} ${n(ry * 0.6)} ${n(rx * 0.55)} ${ry} 0 ${ry}C${n(-rx * 0.55)} ${ry} ${-rx} ${n(ry * 0.6)} ${-rx} 0Z" fill="url(#${id})"/>`;

/** Mèche effilée aux deux bouts. */
export const meche = (x0, y0, cx, cy, x1, y1, w, fill, op = 1) => {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, px = (-dy / l) * w, py = (dx / l) * w;
  return `<path d="M${n(x0)} ${n(y0)}Q${n(cx + px)} ${n(cy + py)} ${n(x1)} ${n(y1)}Q${n(cx - px)} ${n(cy - py)} ${n(x0)} ${n(y0)}Z" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
};
/** Points régulièrement espacés le long d'un tracé absolu (M, L, Q, C). Rend [x, y, dx, dy] (direction unitaire). */
export function parcours(d, pas) {
  const P = [];
  let x = 0, y = 0;
  for (const [, k, v] of d.matchAll(/([MLQC])([^MLQCZ]*)/g)) {
    const q = v.match(/-?\d*\.?\d+/g).map(Number);
    if (k === 'M') P.push([x, y] = q);
    else {
      const [cx1, cy1] = k === 'L' ? [x, y] : q, [cx2, cy2] = k === 'C' ? q.slice(2) : [cx1, cy1], [fx, fy] = q.slice(-2);
      for (let i = 1; i <= 24; i++) {
        const t = i / 24, m = 1 - t;
        P.push(k === 'Q' ? [m * m * x + 2 * m * t * cx1 + t * t * fx, m * m * y + 2 * m * t * cy1 + t * t * fy] : k === 'L' ? [m * x + t * fx, m * y + t * fy] : [m ** 3 * x + 3 * m * m * t * cx1 + 3 * m * t * t * cx2 + t ** 3 * fx, m ** 3 * y + 3 * m * m * t * cy1 + 3 * m * t * t * cy2 + t ** 3 * fy]);
      }
      [x, y] = [fx, fy];
    }
  }
  const S = [0];
  for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const T = S[S.length - 1], N = Math.max(2, Math.round(T / pas)), r = [];
  for (let i = 0, j = 1; i <= N; i++) {
    const s = (T * i) / N;
    while (j < P.length - 1 && S[j] < s) j++;
    const g = S[j] - S[j - 1] || 1, k = (s - S[j - 1]) / g, a = P[j - 1], b = P[j];
    r.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[0] - a[0]) / g, (b[1] - a[1]) / g]);
  }
  return r;
}
/** Contour moutonné (boucles, afro) autour d'une ellipse, entre deux angles en degrés (0 = droite, -90 = haut). */
export function moutonne(cx, cy, rx, ry, a0, a1, nb, amp) {
  let d = '';
  for (let i = 0; i <= nb; i++) {
    const A = (k, e) => { const a = ((a0 + ((a1 - a0) * (i - k)) / nb) * Math.PI) / 180; return [cx + Math.cos(a) * (rx + e), cy + Math.sin(a) * (ry + e)]; };
    const g = amp * (1 + 0.3 * Math.sin(i * 2.3)), [x, y] = A(0, Math.sin(i * 1.7) * amp * 0.16), [b, c] = A(0.86, g), [e, f] = A(0.2, g * 1.1);
    d += i ? `C${n(b)} ${n(c)} ${n(e)} ${n(f)} ${n(x)} ${n(y)}` : `M${n(x)} ${n(y)}`;
  }
  return d;
}
