// Collision du joueur avec les murs : un cercle (au sol) contre des polygones convexes.
export interface Mur { p: [number, number][]; y0: number; y1: number; g?: string }
export const HAUTEUR_JOUEUR = 1.7, RAYON_JOUEUR = 0.3;

/** Le mur gêne-t-il un joueur dont les pieds sont à la hauteur piedsY ? */
export const murGene = (m: Mur, piedsY: number) => m.y0 < piedsY + HAUTEUR_JOUEUR - 0.1 && m.y1 > piedsY + 0.35;

/** Point le plus proche sur le polygone, et distance signée (négative à l'intérieur). */
export function versPolygone(p: [number, number][], x: number, z: number) {
  let dedans = true, meilleur = Infinity, bx = 0, bz = 0;
  for (let i = 0; i < p.length; i++) {
    const [ax, az] = p[i], [cx, cz] = p[(i + 1) % p.length];
    const ex = cx - ax, ez = cz - az; const l2 = ex * ex + ez * ez || 1e-9;
    if (ex * (z - az) - ez * (x - ax) < 0) dedans = false;                 // polygone en sens trigonométrique
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / l2));
    const qx = ax + t * ex, qz = az + t * ez; const d = Math.hypot(x - qx, z - qz);
    if (d < meilleur) { meilleur = d; bx = qx; bz = qz; }
  }
  return { d: dedans ? -meilleur : meilleur, bx, bz };
}

export const distanceAuMur = (m: Mur, x: number, z: number) => versPolygone(m.p, x, z).d;

/** Repousse la position hors des murs. Renvoie la position corrigée. */
export function pousser(x: number, z: number, murs: Mur[], rayon = RAYON_JOUEUR): [number, number] {
  for (let passe = 0; passe < 3; passe++) {
    for (const m of murs) {
      const { d, bx, bz } = versPolygone(m.p, x, z);
      if (d >= rayon) continue;
      let nx = x - bx, nz = z - bz; const n = Math.hypot(nx, nz) || 1e-6; nx /= n; nz /= n;
      if (d < 0) { x = bx - nx * rayon; z = bz - nz * rayon; }             // à l'intérieur : sortir par le bord le plus proche
      else { x = bx + nx * rayon; z = bz + nz * rayon; }
    }
  }
  return [x, z];
}

export function dansPolygone(p: [number, number][], x: number, z: number): boolean { return versPolygone(p, x, z).d <= 0; }
