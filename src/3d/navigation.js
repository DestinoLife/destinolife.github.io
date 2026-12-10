// Navigation (V2.0) : grille de passage construite à partir des collisions du décor (murs, meubles, arbres,
// fontaine…), recherche de chemin A* et lissage en lignes droites. Sert aux PNJ et au clic « aller là ».
// Les portes sont des trous dans les murs : la grille les trouve d'elle-même.
export const BORNES = { x0: -44, x1: 44, z0: -32.8, z1: 23.5 };

export function creerNavigation(col, { pas = 0.25, rayon = 0.3, bornes = BORNES } = {}) {
  const nx = Math.ceil((bornes.x1 - bornes.x0) / pas) + 1, nz = Math.ceil((bornes.z1 - bornes.z0) / pas) + 1;
  const bloque = new Uint8Array(nx * nz);
  const cx = (x) => Math.round((x - bornes.x0) / pas), cz = (z) => Math.round((z - bornes.z0) / pas);
  const wx = (i) => bornes.x0 + i * pas, wz = (j) => bornes.z0 + j * pas;
  const marquer = (x0, z0, x1, z1, test) => {
    for (let j = Math.max(0, cz(z0) - 1); j <= Math.min(nz - 1, cz(z1) + 1); j++)
      for (let i = Math.max(0, cx(x0) - 1); i <= Math.min(nx - 1, cx(x1) + 1); i++)
        if (test(wx(i), wz(j))) bloque[j * nx + i] = 1;
  };
  for (const b of col.boites) marquer(b.x0 - rayon, b.z0 - rayon, b.x1 + rayon, b.z1 + rayon, (x, z) => {
    const dx = x - Math.max(b.x0, Math.min(x, b.x1)), dz = z - Math.max(b.z0, Math.min(z, b.z1));
    return dx * dx + dz * dz < rayon * rayon;
  });
  for (const c of col.cercles) { const r = c.r + rayon; marquer(c.x - r, c.z - r, c.x + r, c.z + r, (x, z) => (x - c.x) ** 2 + (z - c.z) ** 2 < r * r); }

  const libreC = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && !bloque[j * nx + i];
  const libre = (x, z) => libreC(cx(x), cz(z));

  // Cellule libre la plus proche (recherche en anneaux)
  function proche(i, j) {
    if (libreC(i, j)) return [i, j];
    for (let r = 1; r < 40; r++) {
      let best = null, bd = 1e9;
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r || !libreC(i + di, j + dj)) continue;
        const d = di * di + dj * dj;
        if (d < bd) { bd = d; best = [i + di, j + dj]; }
      }
      if (best) return best;
    }
    return null;
  }

  // Ligne droite sans obstacle entre deux cellules (parcours de la grille)
  function vue(i0, j0, i1, j1) {
    const n = Math.max(Math.abs(i1 - i0), Math.abs(j1 - j0)) * 2;
    for (let k = 1; k < n; k++) {
      const i = Math.round(i0 + ((i1 - i0) * k) / n), j = Math.round(j0 + ((j1 - j0) * k) / n);
      if (!libreC(i, j)) return false;
    }
    return true;
  }

  // A* (8 voisins, pas de coupe d'angle), tas binaire ; tampons réutilisés
  const g = new Float32Array(nx * nz), parent = new Int32Array(nx * nz), ferme = new Uint8Array(nx * nz), vu = new Uint32Array(nx * nz);
  let tour = 0;
  const f = new Float32Array(nx * nz);
  // Tas binaire : chaque entrée garde la priorité qu'elle avait à l'insertion (doublons ignorés à la sortie)
  const tasN = [], tasF = [];
  const pousser = (n, p) => {
    let k = tasN.length;
    tasN.push(n); tasF.push(p);
    while (k > 0) { const q = (k - 1) >> 1; if (tasF[q] <= p) break; tasN[k] = tasN[q]; tasF[k] = tasF[q]; k = q; }
    tasN[k] = n; tasF[k] = p;
  };
  const tirer = () => {
    const haut = tasN[0], dn = tasN.pop(), df = tasF.pop(), n = tasN.length;
    if (n) {
      let k = 0;
      for (;;) {
        const l = 2 * k + 1, r = l + 1;
        let m = k, fm = df;
        if (l < n && tasF[l] < fm) { m = l; fm = tasF[l]; }
        if (r < n && tasF[r] < fm) m = r;
        if (m === k) break;
        tasN[k] = tasN[m]; tasF[k] = tasF[m]; k = m;
      }
      tasN[k] = dn; tasF[k] = df;
    }
    return haut;
  };
  const VOIS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];

  function chemin(ax, az, bx, bz) {
    const a = proche(cx(ax), cz(az)), b = proche(cx(bx), cz(bz));
    if (!a || !b) return null;
    const depart = a[1] * nx + a[0], but = b[1] * nx + b[0];
    if (++tour === 0xffffffff) { vu.fill(0); tour = 1; }
    tasN.length = 0; tasF.length = 0;
    const h = (n) => { const di = Math.abs((n % nx) - b[0]), dj = Math.abs(((n / nx) | 0) - b[1]); return Math.max(di, dj) + (Math.SQRT2 - 1) * Math.min(di, dj); };
    vu[depart] = tour; g[depart] = 0; f[depart] = h(depart); parent[depart] = -1; ferme[depart] = 0;
    pousser(depart, f[depart]);
    let trouve = false, iter = 0;
    while (tasN.length && iter++ < 60000) {
      const n = tirer();
      if (ferme[n] && vu[n] === tour) continue;
      ferme[n] = 1;
      if (n === but) { trouve = true; break; }
      const i = n % nx, j = (n / nx) | 0;
      for (const [di, dj, cout] of VOIS) {
        const ii = i + di, jj = j + dj;
        if (!libreC(ii, jj) || (di && dj && (!libreC(i + di, j) || !libreC(i, j + dj)))) continue;
        const m = jj * nx + ii, ng = g[n] + cout;
        if (vu[m] !== tour) { vu[m] = tour; ferme[m] = 0; g[m] = Infinity; }
        if (ferme[m] || ng >= g[m]) continue;
        g[m] = ng; f[m] = ng + h(m); parent[m] = n;
        pousser(m, f[m]);
      }
    }
    if (!trouve) return null;
    const cellules = [];
    for (let n = but; n !== -1; n = parent[n]) cellules.push(n);
    cellules.reverse();
    // Lissage : on garde un point seulement quand la ligne droite ne passe plus
    const pts = [];
    let k = 0;
    while (k < cellules.length - 1) {
      let s = cellules.length - 1;
      const i0 = cellules[k] % nx, j0 = (cellules[k] / nx) | 0;
      while (s > k + 1 && !vue(i0, j0, cellules[s] % nx, (cellules[s] / nx) | 0)) s--;
      pts.push({ x: wx(cellules[s] % nx), z: wz((cellules[s] / nx) | 0) });
      k = s;
    }
    return pts;
  }

  return { chemin, libre, pas, nx, nz, bloque, bornes, cellulesLibres: () => bloque.length - bloque.reduce((s, v) => s + v, 0) };
}
