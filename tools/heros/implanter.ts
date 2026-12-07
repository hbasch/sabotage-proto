// Place les immeubles héros (data/immeubles_modeles.csv) le long des murs de rue du relevé, près des lieux du jeu,
// et écrit data/immeubles.csv (positions en cm et lacet Unreal, comme decor.csv). À relancer si le relevé change :
//   npx vite-node tools/heros/implanter.ts
// Règles : mur de 8 à 26 m de haut (au-dessus du héros, la boîte du relevé fait un étage en retrait), rue dégagée devant, bâti plein derrière,
// pas dans la cour, l'escalier, la planque ni le Bougnat, pas sur une enseigne ou une affiche du décor.
import { readFileSync, writeFileSync } from 'node:fs';
import { lireCsv } from '../../src/engine/csv';
import { dansPolygone, type Mur } from '../../src/world/collision';
import brut from '../../src/world/quartier.json';

const murs = (brut as unknown as { murs: Mur[] }).murs;
const lieux = lireCsv(readFileSync('data/lieux.csv', 'utf8'));
const decor = lireCsv(readFileSync('data/decor.csv', 'utf8'));
const modeles = lireCsv(readFileSync('data/immeubles_modeles.csv', 'utf8')).map(m => ({ ...m, L: Number(m.Largeur) }));

const sol = murs.filter(m => m.y0 < 1.2 && m.y1 > 0.4);
const libre = (x: number, z: number) => !sol.some(m => dansPolygone(m.p, x, z));
const cafe = (x: number, z: number) => x > -24 && x < -6 && z > 7.5 && z < 18;
const pos = (l: Record<string, string>) => ({ x: Number(l.Y) / 100, z: -Number(l.X) / 100 });
const auSol = lieux.filter(l => Number(l.Z) < 100 && l.Type !== 'decor').map(pos);
const interdits = [['cour', 9], ['escalier', 6], ['anfractuosite', 4], ['affiches', 3], ['photo', 4]].map(([n, r]) => ({ ...pos(lieux.find(l => l.Name === n)!), r: Number(r) }));
const prises = decor.map(pos);
const ok = (x: number, z: number) => auSol.some(l => Math.hypot(l.x - x, l.z - z) < 26) && !interdits.some(l => Math.hypot(l.x - x, l.z - z) < l.r) && !cafe(x, z);

let graine = 3; const hasard = () => { const s = Math.sin(graine++ * 127.1) * 43758.5453; return s - Math.floor(s); };
const lignes: string[][] = [['Name', 'Modele', 'X', 'Y', 'Z', 'Lacet']]; let n = 0; let dernier = '';
for (const m of murs) {
  if (m.g || m.y0 > 0.3 || m.y1 < 8 || m.y1 > 26) continue;
  for (let i = 0; i < m.p.length; i++) {
    const [ax, az] = m.p[i], [bx, bz] = m.p[(i + 1) % m.p.length]; const L = Math.hypot(bx - ax, bz - az); if (L < 5.5) continue;
    const tx = (bx - ax) / L, tz = (bz - az) / L; let nx = tz, nz = -tx;
    if (dansPolygone(m.p, (ax + bx) / 2 + nx * 0.2, (az + bz) / 2 + nz * 0.2)) { nx = -nx; nz = -nz; }
    // Vu de la rue, la droite est (nz, -nx) : on remplit de gauche à droite.
    const dx = nz, dz = -nx; const sens = tx * dx + tz * dz > 0;
    const [gx, gz] = sens ? [ax, az] : [bx, bz];
    let u = 0.3;
    while (u < L - 4.5) {
      const reste = L - 0.3 - u;
      const choix = modeles.filter(md => md.L <= reste && md.Name !== dernier);
      if (!choix.length) break;
      const md = choix[Math.floor(hasard() * choix.length)];
      const x0 = gx + dx * u, z0 = gz + dz * u, xm = x0 + dx * md.L / 2, zm = z0 + dz * md.L / 2;
      const devant = [0.25, 0.5, 0.75].every(f => { const px = x0 + dx * md.L * f, pz = z0 + dz * md.L * f; return libre(px + nx * 1.5, pz + nz * 1.5) && libre(px + nx * 3, pz + nz * 3); });
      const derriere = [0.25, 0.75].every(f => { const px = x0 + dx * md.L * f, pz = z0 + dz * md.L * f; return !libre(px - nx * 2, pz - nz * 2) && !libre(px - nx * Math.min(5, Number(md.Profondeur) - 0.5), pz - nz * Math.min(5, Number(md.Profondeur) - 0.5)); });
      const loin = !prises.some(p => { const v = (p.x - x0) * dx + (p.z - z0) * dz, w = (p.x - x0) * nx + (p.z - z0) * nz; return v > -0.5 && v < md.L + 0.5 && Math.abs(w) < 1.5; });
      if (ok(xm, zm) && devant && derriere && loin) {
        const ry = Math.atan2(nx, nz);
        lignes.push([`IMM_${String(++n).padStart(3, '0')}`, md.Name, (-z0 * 100).toFixed(0), (x0 * 100).toFixed(0), '0', ((Math.PI - ry) * 180 / Math.PI).toFixed(1)]);
        dernier = md.Name; u += md.L + 0.02;
      } else u += 1;
    }
  }
}
writeFileSync('data/immeubles.csv', lignes.map(l => l.join(',')).join('\n') + '\n');
console.log(`${n} immeubles posés`);
