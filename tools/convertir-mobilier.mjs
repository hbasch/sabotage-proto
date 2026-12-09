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
// (la cafetière de SF5GASP est écartée : 34 Mo pour un objet de table)
const GARDER = /\/Restaurant\/|Newspaper|Wooden_Chair/, SOL = /FloorTiles|FloorWoodPlanks|Slab_01|CeilingPanel/;   // sol et plafond : ceux du jeu
const cafe = [];
for (const p of src) {
  if (!GARDER.test(p.mesh) || SOL.test(p.mesh)) continue;
  const q = quat(p.rot), col = e => C(qrot(q, Ci(e).map((v, i) => v * p.ech[i])));
  const [a, b, c] = [col([1, 0, 0]), col([0, 1, 0]), col([0, 0, 1])], t = C(p.pos).map(v => v / 100);
  cafe.push({ n: p.mesh.split('/').pop(), m: [...a, 0, ...b, 0, ...c, 0, ...t, 1].map(v => Math.round(v * 10000) / 10000) });
}
// Éléments « Hero » de Montmartre posés sur les façades dans SF5GASP (persiennes, garde-corps, volets, fenêtres
// de rez-de-chaussée, trappes de cave, soupiraux, sonnettes, plaques...) et immeubles Hero entiers : tout le niveau.
const tout = JSON.parse(readFileSync(new URL('./releve/quartier_sf5_placements.json', import.meta.url), 'utf8')).placements;
const rue = [];
for (const p of tout) {
  if (!/\/Montmartre\/Hero\//.test(p.mesh)) continue;
  const q = quat(p.rot), col = e => C(qrot(q, Ci(e).map((v, i) => v * p.ech[i])));
  const [a, b, c] = [col([1, 0, 0]), col([0, 1, 0]), col([0, 0, 1])], t = C(p.pos).map(v => v / 100);
  rue.push({ n: p.mesh.split('/').pop(), m: [...a, 0, ...b, 0, ...c, 0, ...t, 1].map(v => Math.round(v * 10000) / 10000) });
}
// Emprise au sol de chaque immeuble Hero (boîte de sa façade, repère three) : le jeu y retire le bâti dessiné du relevé.
const bornes = JSON.parse(readFileSync(new URL('./releve/hero_bornes.json', import.meta.url), 'utf8'));
const emprises = [];
for (const p of tout) {
  const n = p.mesh.split('/').pop(); if (!/^SM_HER_.*_Facade$/.test(n) || !bornes[n]) continue;
  const [mn, mx] = bornes[n], q = quat(p.rot), pts = [];
  for (const x of [mn[0], mx[0]]) for (const y of [mn[1], mx[1]]) for (const z of [mn[2], mx[2]]) pts.push(C(add(qrot(q, [x * p.ech[0], y * p.ech[1], z * p.ech[2]]), p.pos)).map(v => v / 100));
  const bas = pts.filter((_, i) => i % 2 === 0);   // z min : les 4 coins du bas, dans l'ordre (x,y) 00 01 10 11
  emprises.push({ n, p: [bas[0], bas[1], bas[3], bas[2]].map(v => [Math.round(v[0] * 100) / 100, Math.round(v[2] * 100) / 100]), y1: Math.round(Math.max(...pts.map(v => v[1])) * 100) / 100 });
}
writeFileSync(new URL('../src/world/mobilier.json', import.meta.url), JSON.stringify({ source: 'SF5GASP, MAP_Quartier_Montmartre_CLAUDE', cafe, rue, emprises }));
console.log(emprises.length, 'immeubles Hero');
console.log(cafe.length, 'objets du café', rue.length, 'éléments Hero dans la rue');
