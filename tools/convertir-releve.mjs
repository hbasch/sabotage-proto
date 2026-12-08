// Convertit le relevé Unreal (tools/releve/montmartre_layout.json) en volumes simples pour le proto.
// Sortie : src/world/quartier.json  { pieces:[{k,g?,n?,m:[16]}], murs:[{p:[[x,z]..],y0,y1,g?}], solChambre:{p,y}, modeles:[{n,m:[16]}] }
// n : nom du mesh Unreal de la pièce ; modeles : sa transformation exacte (repère three, mètres) pour y poser le vrai modèle exporté.
// Repère de sortie : three.js, en mètres. (x, y, z) = (Y_unreal, Z_unreal, -X_unreal) / 100.
// Usage : node tools/convertir-releve.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const src = JSON.parse(readFileSync(new URL('./releve/montmartre_layout.json', import.meta.url), 'utf8'));
const r2 = v => Math.round(v * 100) / 100;

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b) => a.map((v, i) => v + b[i]); const sub = (a, b) => a.map((v, i) => v - b[i]); const mul = (a, s) => a.map(v => v * s);
const len = a => Math.hypot(...a); const norm = a => mul(a, 1 / (len(a) || 1));
function qrot([x, y, z, w], v) { const u = [x, y, z]; return add(v, mul(cross(u, add(cross(u, v), mul(v, w))), 2)); }
const versThree = ([x, y, z]) => [y / 100, z / 100, -x / 100];

/** 8 coins d'une boîte (ordre : bits x,y,z), en cm Unreal. */
function coins(origine, demi, xf) {
  const c = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    let p = [origine[0] + sx * demi[0], origine[1] + sy * demi[1], origine[2] + sz * demi[2]];
    if (xf) p = add(qrot(xf.quat, p.map((v, i) => v * xf.scale[i])), xf.loc);
    c.push(p);
  }
  return c;
}
function enveloppe(pts) { // enveloppe convexe 2D (chaîne monotone)
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const bas = [], haut = [];
  for (const q of p) { while (bas.length >= 2 && cr(bas.at(-2), bas.at(-1), q) <= 0) bas.pop(); bas.push(q); }
  for (const q of p.reverse()) { while (haut.length >= 2 && cr(haut.at(-2), haut.at(-1), q) <= 0) haut.pop(); haut.push(q); }
  return bas.slice(0, -1).concat(haut.slice(0, -1));
}

const pieces = [], murs = [];
function ajouter(k, coinsUE, { mur = true, g, n } = {}) {
  const c = coinsUE.map(versThree);
  const centre = mul(c.reduce(add), 1 / 8);
  let ex = sub(c[4], c[0]); const ey = sub(c[2], c[0]), ez = sub(c[1], c[0]);   // arêtes complètes
  // Le passage Unreal vers three.js retourne le repère : on remet la boîte à l'endroit, sinon ses normales pointent vers l'intérieur.
  if (ex[0] * (ey[1] * ez[2] - ey[2] * ez[1]) - ex[1] * (ey[0] * ez[2] - ey[2] * ez[0]) + ex[2] * (ey[0] * ez[1] - ey[1] * ez[0]) < 0) ex = mul(ex, -1);
  if (len(ex) < 0.02 || len(ey) < 0.02 || len(ez) < 0.02) return;
  const m = [...ex, 0, ...ey, 0, ...ez, 0, ...centre, 1].map(r2);
  pieces.push({ k, m, ...(g ? { g } : {}), ...(n ? { n } : {}) });
  if (!mur) return;
  const ys = c.map(p => p[1]); const p = enveloppe(c.map(q => [r2(q[0]), r2(q[2])]));
  if (p.length >= 3) murs.push({ p, y0: r2(Math.min(...ys)), y1: r2(Math.max(...ys)), ...(g ? { g } : {}) });
}

// --- Brushes de blockout : masses bâties. Bas ramené au sol.
let solChambre = null;
src.brushes.forEach((b, i) => {
  let z0 = b.origin[2] - b.extent[2], z1 = b.origin[2] + b.extent[2];
  if (z1 <= 20) return;                         // sous le sol (rue en contrebas) : ignoré pour l'instant
  z0 = Math.max(z0, 0);
  const c = coins([b.origin[0], b.origin[1], (z0 + z1) / 2], [b.extent[0], b.extent[1], (z1 - z0) / 2]);
  if (i === 60) solChambre = { p: enveloppe(c.map(versThree).map(q => [r2(q[0]), r2(q[2])])), y: r2(z1 / 100) };
  ajouter(i >= 57 ? 'chambre' : 'bati', c);
});

// --- Pièces modulaires et gros immeubles
const FOND = process.argv.includes('--sans-fond') ? false : true;
// Transformation d'un mesh posé, du repère Unreal (cm, X avant, Y droite, Z haut) au repère three : M = C·R·S·C⁻¹, T = C·loc.
const C = v => [v[1], v[2], -v[0]], Ci = v => [-v[2], v[0], v[1]];
const modeles = [];
function poser(n, xf) {
  const col = e => C(qrot(xf.quat, Ci(e).map((v, i) => v * xf.scale[i])));
  const [a, b, c] = [col([1, 0, 0]), col([0, 1, 0]), col([0, 0, 1])], t = C(xf.loc).map(v => v / 100);
  modeles.push({ n, m: [...a, 0, ...b, 0, ...c, 0, ...t, 1].map(v => Math.round(v * 10000) / 10000) });
}
for (const b of src.boxes) {
  const chemin = b.mesh.path; const c = coins(b.mesh.origin, b.mesh.extent, b.xform);
  const n = chemin.split('/').pop();
  if (!/RoadSplines|TreeGrate|Tree_03|StreetLamp|AutresBatiments|Building4Mod|Sandbag/.test(chemin)) poser(n, b.xform);
  if (/RoadSplines|TreeGrate/.test(chemin)) continue;
  if (/AutresBatiments|Building4Mod/.test(chemin)) { if (FOND) ajouter('fond', c); continue; }
  if (/Tree_03/.test(chemin)) {
    const ctr = mul(c.reduce(add), 1 / 8);
    ajouter('tronc', coins([ctr[0], ctr[1], 200], [18, 18, 200]));
    ajouter('feuillage', coins([ctr[0], ctr[1], 600], [220, 220, 220]), { mur: false });
    continue;
  }
  if (/Sandbag/.test(chemin)) { ajouter('sacs', c, { g: b.xform.loc[0] > -2000 ? 'controle41' : 'barrage' }); continue; }
  if (/StreetLamp/.test(chemin)) {                 // l'emprise du relevé englobe la potence : on refait un mât et une lanterne
    const ctr = mul(c.reduce(add), 1 / 8);
    ajouter('reverbere', coins([ctr[0], ctr[1], 190], [7, 7, 190]));
    ajouter('lanterne', coins([ctr[0], ctr[1], 405], [16, 16, 25]), { mur: false });
    continue;
  }
  if (/Door/.test(chemin)) { ajouter('porte', c, { mur: false, n }); continue; }
  if (/hop[Ff]ront|RestaurantFront/.test(chemin)) { ajouter('devanture', c, { n }); continue; }
  if (/CanalWall|BalconyBarrier/.test(chemin)) { ajouter('garde', c, { n }); continue; }
  if (/Window/.test(chemin)) { ajouter('fenetre', c, { n }); continue; }
  if (/Roof/.test(chemin)) { ajouter('toit', c, { n }); continue; }
  if (/Gutter/.test(chemin)) { ajouter('gouttiere', c, { mur: false, n }); continue; }
  ajouter('immeuble', c, { n });
}

// --- Tronçons de spline : murs, devantures, garde-corps (les chaussées sont à plat : ignorées)
for (const s of src.segments) {
  if (/Road/.test(s.actor)) continue;
  const dir = sub(s.p1, s.p0); if (len(dir) < 1) continue;
  const lat = norm(cross(s.up, dir)); const o = s.mesh.origin, e = s.mesh.extent;
  const c = [];
  for (const t of [0, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const sc = t ? s.scale1 : s.scale0;
    c.push(add(add(add(s.p0, mul(dir, t)), mul(lat, (o[1] + sy * e[1]) * sc[0])), mul(s.up, (o[2] + sz * e[2]) * sc[1])));
  }
  const k = /GuardRail|Barrier|CanalWall/.test(s.mat) ? 'garde' : /ShopFront/.test(s.mat) ? 'devanture' : /Roof/.test(s.mat) ? 'toit' : 'immeuble';
  ajouter(k, c);
}

// --- Intérieur du Bougnat : le relevé n'en donne que l'emprise. Salle simple avec porte et vitrine côté rue.
{
  const X0 = -1700, X1 = -850, Y0 = -2300, Y1 = -700, H = 320, E = 15;      // cm Unreal
  const PX0 = -1520, PX1 = -1400;                                            // porte
  const VX0 = -1340, VX1 = -940;                                             // vitrine
  const bloc = (k, x0, x1, y0, y1, z0, z1, mur = true) => ajouter(k, coins([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2]), { mur });
  bloc('cafe', X0, X1, Y0 - E, Y0, 0, H); bloc('cafe', X0 - E, X0, Y0 - E, Y1 + E, 0, H); bloc('cafe', X1, X1 + E, Y0 - E, Y1 + E, 0, H);
  bloc('facade_cafe', X0, PX0, Y1, Y1 + E, 0, H);                            // façade : à gauche de la porte
  bloc('devanture', PX0, PX1, Y1, Y1 + E, 225, H, false);                    // linteau de la porte
  bloc('facade_cafe', PX1, VX0, Y1, Y1 + E, 0, H);                           // trumeau
  bloc('devanture', VX0, VX1, Y1, Y1 + E, 0, 85);                            // allège de la vitrine
  bloc('devanture', VX0, VX1, Y1, Y1 + E, 245, H, false);                    // linteau de la vitrine
  bloc('vitre', VX0, VX1, Y1 + 5, Y1 + 8, 85, 245);                          // la vitre (bloque le passage)
  bloc('facade_cafe', VX1, X1, Y1, Y1 + E, 0, H);
  bloc('plafond', X0 - E, X1 + E, Y0 - E, Y1 + E, H, H + 20, false);
  // L'immeuble au-dessus du café (le relevé n'a que la salle) et son parement extérieur côtés sud et ouest
  bloc('bati', X0 - E - 6, X1 + E + 6, Y0 - E - 6, Y1 + E + 6, H + 20, 1250, false);
  bloc('bati', X0 - E - 6, X0 - E, Y0 - E - 6, Y1 + E + 6, 0, H + 20);
  bloc('bati', X0 - E - 6, X1 + E + 6, Y0 - E - 6, Y0 - E, 0, H + 20);
  bloc('devanture', X0 - E, X1 + E, Y1 + E, Y1 + E + 12, H + 20, H + 45, false);   // bandeau au-dessus de la devanture
  bloc('carrelage', X0, X1, Y0, Y1, 0, 2, false);
}

const sortie = { unite: 'm', repere: 'three (x=Y_ue, y=Z_ue, z=-X_ue)', pieces, murs, solChambre, modeles };
writeFileSync(new URL('../src/world/quartier.json', import.meta.url), JSON.stringify(sortie));
const parK = {}; for (const p of pieces) parK[p.k] = (parK[p.k] || 0) + 1;
console.log(`quartier.json : ${pieces.length} pièces, ${murs.length} murs`, parK);
