// Convertit le relevé du café de SF5GASP (export_cafe_sf5.py -> tools/releve/cafe_sf5_placements.json)
// en transformations three pour les vrais modèles : src/world/mobilier.json { cafe: [{ n, m:[16] }] }.
// Usage : node tools/convertir-mobilier.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const src = JSON.parse(readFileSync(new URL('./releve/cafe_sf5_placements.json', import.meta.url), 'utf8'));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b) => a.map((v, i) => v + b[i]); const mul = (a, s) => a.map(v => v * s);
function qrot([x, y, z, w], v) { const u = [x, y, z]; return add(v, mul(cross(u, add(cross(u, v), mul(v, w))), 2)); }
/** FRotator (roll, pitch, yaw en degrés) vers quaternion, comme FRotator::Quaternion d'Unreal. */
function quat([roll, pitch, yaw]) {
  const d = Math.PI / 360, [SR, CR] = [Math.sin(roll * d), Math.cos(roll * d)], [SP, CP] = [Math.sin(pitch * d), Math.cos(pitch * d)], [SY, CY] = [Math.sin(yaw * d), Math.cos(yaw * d)];
  return [CR * SP * SY - SR * CP * CY, -CR * SP * CY - SR * CP * SY, CR * CP * SY - SR * SP * CY, CR * CP * CY + SR * SP * SY];
}
const C = v => [v[1], v[2], -v[0]], Ci = v => [-v[2], v[0], v[1]];
// Mobilier et décor intérieur du café (pack Paris « Restaurant », cafetière, journaux, chaise en bois)
const GARDER = /\/Restaurant\/|coffee_pot|Newspaper|Wooden_Chair/, SOL = /FloorTiles|FloorWoodPlanks|Slab_01|CeilingPanel/;   // sol et plafond : ceux du jeu
const cafe = [];
for (const p of src) {
  if (!GARDER.test(p.mesh) || SOL.test(p.mesh)) continue;
  const q = quat(p.rot), col = e => C(qrot(q, Ci(e).map((v, i) => v * p.ech[i])));
  const [a, b, c] = [col([1, 0, 0]), col([0, 1, 0]), col([0, 0, 1])], t = C(p.pos).map(v => v / 100);
  cafe.push({ n: p.mesh.split('/').pop(), m: [...a, 0, ...b, 0, ...c, 0, ...t, 1].map(v => Math.round(v * 10000) / 10000) });
}
writeFileSync(new URL('../src/world/mobilier.json', import.meta.url), JSON.stringify({ source: 'SF5GASP, MAP_Quartier_Montmartre_CLAUDE', cafe }));
console.log(cafe.length, 'objets du café', [...new Set(cafe.map(o => o.n))].length, 'modèles');
