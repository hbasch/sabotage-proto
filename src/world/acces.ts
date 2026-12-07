// Carte d'accès : quelles cases du sol sont atteignables à pied depuis un point. Sert aux tests (et au debug).
import { distanceAuMur, murGene, RAYON_JOUEUR, type Mur } from './collision';

export function carteAcces(murs: Mur[], depart: [number, number], pas = 0.25, marge = 60, piedsY = 0) {
  const sol = murs.filter(m => murGene(m, piedsY));
  const x0 = depart[0] - marge, z0 = depart[1] - marge, n = Math.round(2 * marge / pas);
  const libre = new Uint8Array(n * n).fill(1);
  for (const m of sol) {
    const xs = m.p.map(q => q[0]), zs = m.p.map(q => q[1]);
    const i0 = Math.max(0, Math.floor((Math.min(...xs) - RAYON_JOUEUR - x0) / pas)), i1 = Math.min(n - 1, Math.ceil((Math.max(...xs) + RAYON_JOUEUR - x0) / pas));
    const j0 = Math.max(0, Math.floor((Math.min(...zs) - RAYON_JOUEUR - z0) / pas)), j1 = Math.min(n - 1, Math.ceil((Math.max(...zs) + RAYON_JOUEUR - z0) / pas));
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++)
      if (libre[i * n + j] && distanceAuMur(m, x0 + i * pas, z0 + j * pas) < RAYON_JOUEUR) libre[i * n + j] = 0;
  }
  const vu = new Uint8Array(n * n); const file: number[] = [];
  const idx = (x: number, z: number) => Math.round((x - x0) / pas) * n + Math.round((z - z0) / pas);
  // Départ dans un mur (un lieu posé contre une façade) : on part de la case libre la plus proche, à 3 m au plus.
  let d = idx(depart[0], depart[1]);
  if (!libre[d]) {
    const ci = Math.round((depart[0] - x0) / pas), cj = Math.round((depart[1] - z0) / pas); let meilleur = Infinity;
    const r = Math.ceil(3 / pas);
    for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) { if (i < 0 || j < 0 || i >= n || j >= n || !libre[i * n + j]) continue; const q = (i - ci) ** 2 + (j - cj) ** 2; if (q < meilleur) { meilleur = q; d = i * n + j; } }
  }
  if (libre[d]) { vu[d] = 1; file.push(d); }
  while (file.length) {
    const c = file.pop()!; const i = Math.floor(c / n), j = c % n;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= n || b >= n) continue;
      const k = a * n + b; if (libre[k] && !vu[k]) { vu[k] = 1; file.push(k); }
    }
  }
  /** Atteignable à moins de `rayon` mètres du point ? */
  const atteint = (x: number, z: number, rayon = 2) => {
    const r = Math.ceil(rayon / pas), ci = Math.round((x - x0) / pas), cj = Math.round((z - z0) / pas);
    for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++)
      if (i >= 0 && j >= 0 && i < n && j < n && vu[i * n + j] && Math.hypot(i - ci, j - cj) * pas <= rayon) return true;
    return false;
  };
  return { atteint, vu, libre, n, x0, z0, pas };
}
