// Objets du décor fabriqués par le code : géométries simples assemblées (tour, tubes, boîtes).
// Chaque objet est une liste de parties (géométrie + nom de matériau). Les objets répétés sont dessinés
// en instances : une seule copie de la géométrie par partie, quel que soit le nombre d'objets posés.
import * as THREE from 'three/webgpu';
import { PROPS, piecesModele } from './modeles';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from './textures';

export type Partie = { geo: THREE.BufferGeometry; mat: string };
const V = (x: number, y: number) => new THREE.Vector2(x, y);
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------- Aides de construction
const place = (g: THREE.BufferGeometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s: number | [number, number, number] = 1) => {
  const m = new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? v3(...s) : v3(s, s, s));
  return g.applyMatrix4(m);
};
const boite = (w: number, h: number, d: number, x = 0, y = 0, z = 0, ry = 0) => place(new THREE.BoxGeometry(w, h, d), x, y, z, 0, ry);
const cyl = (r1: number, r2: number, h: number, x = 0, y = 0, z = 0, seg = 12) => place(new THREE.CylinderGeometry(r1, r2, h, seg), x, y + h / 2, z);
/** Tige cylindrique entre deux points. */
function tige(a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 6) {
  const d = b.clone().sub(a); const g = new THREE.CylinderGeometry(r, r, d.length(), seg);
  const q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.clone().normalize());
  return g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, v3(1, 1, 1)));
}
const tour = (profil: [number, number][], seg = 16) => new THREE.LatheGeometry(profil.map(([r, y]) => V(Math.max(0.0005, r), y)), seg);
const tube = (pts: THREE.Vector3[], r: number, seg = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 6, false);
const tore = (R: number, r: number, y = 0, x = 0, z = 0, rx = Math.PI / 2) => place(new THREE.TorusGeometry(R, r, 6, 24), x, y, z, rx);

/** Fusionne des parties de même matériau. */
function grouper(parties: Partie[]): Partie[] {
  const par = new Map<string, THREE.BufferGeometry[]>();
  for (const p of parties) { const g = p.geo.index ? p.geo.toNonIndexed() : p.geo; g.deleteAttribute('uv1'); (par.get(p.mat) ?? par.set(p.mat, []).get(p.mat)!).push(g); }
  return [...par].map(([mat, gs]) => ({ mat, geo: mergeGeometries(gs, false)! }));
}

/** Tas de petites sphères tassées en dôme sur 0,36 × 0,6 m (fruits, légumes), graine fixe. */
function tas(mat: string, r: number): Partie[] {
  const gs: THREE.BufferGeometry[] = []; let g = 7; const h = () => { const v = Math.sin(g++ * 12.9898) * 43758.5453; return v - Math.floor(v); };
  for (let x = -0.15; x <= 0.15; x += r * 1.7) for (let z = -0.27; z <= 0.27; z += r * 1.7) {
    const dome = 0.06 + 0.07 * (1 - Math.hypot(x / 0.18, z / 0.3));
    gs.push(place(new THREE.IcosahedronGeometry(r * (0.85 + h() * 0.3), 1), x + (h() - 0.5) * r * 0.5, Math.max(r, dome), z + (h() - 0.5) * r * 0.5, h(), h(), 0, [1, 0.9, 1]));
  }
  return [{ mat, geo: mergeGeometries(gs.map(x => x.toNonIndexed()), false)! }];
}

// ---------- Les objets. Origine au sol, face avant vers +z.
function lucarne(vitre: string, rideaux: boolean): Partie[] {
  const p: Partie[] = [
    { mat: 'platre', geo: boite(1.9, 0.95, 0.3, 0, 0.475, 0.15) }, { mat: 'platre', geo: boite(1.9, 2.3, 0.3, 0, 3.35, 0.15) },
    { mat: 'platre', geo: boite(0.45, 1.25, 0.3, -0.725, 1.575, 0.15) }, { mat: 'platre', geo: boite(0.45, 1.25, 0.3, 0.725, 1.575, 0.15) },
    { mat: 'bois_clair', geo: boite(1.08, 0.04, 0.16, 0, 0.97, 0.06) },
    { mat: vitre, geo: boite(1.0, 1.25, 0.01, 0, 1.575, 0.2) },
    ...[-0.5, 0, 0.5].map(x => ({ mat: 'drap_blanc', geo: boite(0.05, 1.25, 0.05, x, 1.575, 0.19) })),
    ...[0.97, 1.575, 2.18].map(y => ({ mat: 'drap_blanc', geo: boite(1.0, 0.04, 0.05, 0, y, 0.19) })),
  ];
  if (rideaux) for (const c of [-1, 1]) { p.push({ mat: 'drap_blanc', geo: boite(0.26, 1.35, 0.02, c * 0.48, 1.56, -0.02) }); for (let k = 0; k < 4; k++) p.push({ mat: 'drap', geo: boite(0.008, 1.35, 0.022, c * (0.38 + k * 0.065), 1.56, -0.02) }); }
  p.push({ mat: 'fonte', geo: tige(v3(-0.65, 2.25, -0.03), v3(0.65, 2.25, -0.03), 0.008) });
  return grouper(p);
}

export const OBJETS: Record<string, () => Partie[]> = {
  chaise: () => {
    const p: Partie[] = [];
    p.push({ mat: 'bois', geo: cyl(0.2, 0.2, 0.03, 0, 0.45, 0.02, 16) });
    p.push({ mat: 'bois_fonce', geo: tore(0.2, 0.013, 0.45, 0, 0.02) });
    for (const [x, z] of [[-0.14, 0.15], [0.14, 0.15], [-0.14, -0.12], [0.14, -0.12]]) p.push({ mat: 'bois_fonce', geo: tige(v3(x, 0.45, z), v3(x * 1.2, 0, z * 1.2), 0.015) });
    p.push({ mat: 'bois_fonce', geo: tore(0.17, 0.008, 0.18, 0, 0.02) });
    p.push({ mat: 'bois_fonce', geo: tube([v3(-0.15, 0.45, -0.12), v3(-0.16, 0.7, -0.17), v3(-0.1, 0.9, -0.2), v3(0.1, 0.9, -0.2), v3(0.16, 0.7, -0.17), v3(0.15, 0.45, -0.12)], 0.014) });
    p.push({ mat: 'bois_fonce', geo: tube([v3(-0.09, 0.6, -0.15), v3(-0.08, 0.78, -0.18), v3(0, 0.82, -0.19), v3(0.08, 0.78, -0.18), v3(0.09, 0.6, -0.15)], 0.01) });
    return grouper(p);
  },
  table: () => grouper([
    { mat: 'marbre', geo: cyl(0.36, 0.36, 0.03, 0, 0.73) },
    { mat: 'fonte', geo: place(tour([[0, 0], [0.05, 0.02], [0.03, 0.1], [0.025, 0.5], [0.04, 0.68], [0.12, 0.72], [0, 0.73]]), 0, 0, 0) },
    ...[0, 2.09, 4.19].map(a => ({ mat: 'fonte', geo: place(new THREE.BoxGeometry(0.04, 0.03, 0.32), Math.sin(a) * 0.15, 0.015, Math.cos(a) * 0.15, 0, a) })),
  ]),
  bouteille_verte: () => [{ mat: 'verre_vert', geo: tour([[0, 0], [0.036, 0.005], [0.036, 0.2], [0.03, 0.23], [0.013, 0.26], [0.012, 0.31], [0.014, 0.32], [0, 0.32]], 10) }],
  bouteille_brune: () => [{ mat: 'verre_brun', geo: tour([[0, 0], [0.04, 0.005], [0.04, 0.15], [0.02, 0.2], [0.012, 0.25], [0.014, 0.26], [0, 0.26]], 10) }],
  bouteille_claire: () => [{ mat: 'verre_clair', geo: tour([[0, 0], [0.033, 0.005], [0.033, 0.18], [0.012, 0.24], [0.011, 0.29], [0, 0.29]], 10) }],
  verre: () => [{ mat: 'verre_clair', geo: tour([[0, 0], [0.028, 0.002], [0.032, 0.1], [0.03, 0.1], [0, 0.01]], 10) }],
  percolateur: () => grouper([
    { mat: 'laiton', geo: tour([[0, 0], [0.17, 0], [0.17, 0.08], [0.13, 0.1], [0.13, 0.5], [0.15, 0.53], [0.1, 0.6], [0.03, 0.66], [0.04, 0.7], [0, 0.74]], 20) },
    { mat: 'fonte', geo: tige(v3(0.12, 0.25, 0.04), v3(0.2, 0.18, 0.1), 0.012) }, { mat: 'fonte', geo: tige(v3(-0.12, 0.25, 0.04), v3(-0.2, 0.18, 0.1), 0.012) },
    { mat: 'laiton', geo: place(new THREE.SphereGeometry(0.035, 10, 8), 0, 0.76, 0) },
  ]),
  caisse_enregistreuse: () => grouper([
    { mat: 'laiton', geo: boite(0.36, 0.22, 0.3, 0, 0.11, 0) }, { mat: 'laiton', geo: place(new THREE.BoxGeometry(0.36, 0.2, 0.12), 0, 0.3, -0.08, -0.4) },
    { mat: 'bois_fonce', geo: boite(0.38, 0.06, 0.34, 0, 0.03, 0) }, { mat: 'papier', geo: boite(0.16, 0.08, 0.01, 0, 0.42, -0.1) },
  ]),
  lampadaire: () => grouper([
    { mat: 'fonte', geo: tour([[0, 0], [0.2, 0], [0.2, 0.12], [0.13, 0.2], [0.1, 0.6], [0.07, 0.7], [0.06, 2.6], [0.08, 2.7], [0.05, 2.8], [0.05, 3.3], [0, 3.32]], 12) },
    { mat: 'fonte', geo: tige(v3(-0.35, 2.75, 0), v3(0.35, 2.75, 0), 0.015) },
    { mat: 'lampe', geo: place(tour([[0.08, 0], [0.2, 0.32], [0.17, 0.4], [0, 0.4]], 6), 0, 3.3, 0) },
    { mat: 'fonte', geo: place(tour([[0.22, 0], [0.12, 0.12], [0.02, 0.2], [0, 0.22]], 6), 0, 3.7, 0) },
    { mat: 'fonte', geo: place(new THREE.SphereGeometry(0.04, 8, 6), 0, 3.95, 0) },
  ]),
  lanterne_murale: () => grouper([
    { mat: 'fonte', geo: tige(v3(0, 0.15, 0), v3(0, 0.15, 0.55), 0.015) }, { mat: 'fonte', geo: tube([v3(0, -0.15, 0), v3(0, 0.0, 0.3), v3(0, 0.15, 0.55)], 0.01, 10) },
    { mat: 'lampe', geo: place(tour([[0.05, 0], [0.12, 0.22], [0.1, 0.27], [0, 0.27]], 6), 0, -0.1, 0.55) },
    { mat: 'fonte', geo: place(tour([[0.14, 0], [0.06, 0.08], [0, 0.12]], 6), 0, 0.17, 0.55) },
  ]),
  // Fontaine Wallace (grand modèle, 2,7 m) : socle octogonal, piédestal à panneaux, quatre cariatides qui portent
  // un dôme à écailles coiffé d'une pointe ; un filet d'eau tombe au centre dans la vasque.
  fontaine_wallace: () => grouper([
    { mat: 'pierre', geo: place(new THREE.CylinderGeometry(0.78, 0.82, 0.12, 8), 0, 0.06, 0, 0, Math.PI / 8) },
    { mat: 'fonte_verte', geo: place(new THREE.CylinderGeometry(0.56, 0.66, 0.2, 8), 0, 0.22, 0, 0, Math.PI / 8) },
    { mat: 'fonte_verte', geo: place(new THREE.CylinderGeometry(0.46, 0.5, 0.62, 8), 0, 0.63, 0, 0, Math.PI / 8) },
    ...[0, 1, 2, 3].map(i => ({ mat: 'fonte_verte', geo: place(new THREE.BoxGeometry(0.3, 0.42, 0.03), Math.sin(i * Math.PI / 2) * 0.455, 0.63, Math.cos(i * Math.PI / 2) * 0.455, 0, i * Math.PI / 2) })),
    { mat: 'fonte_verte', geo: tour([[0.5, 0.94], [0.58, 0.98], [0.6, 1.04], [0.52, 1.08], [0.44, 1.1], [0.3, 1.14], [0.3, 1.2], [0, 1.2]], 24) },
    // Cariatides : jupe drapée, taille, buste, tête, bras levés vers le dôme
    ...[0, 1, 2, 3].flatMap(i => {
      const a = i * Math.PI / 2 + Math.PI / 4, x = Math.sin(a) * 0.27, z = Math.cos(a) * 0.27;
      return [
        { mat: 'fonte_verte', geo: tour([[0.085, 0], [0.09, 0.05], [0.075, 0.3], [0.06, 0.5], [0.05, 0.58], [0.065, 0.68], [0.07, 0.78], [0.03, 0.83], [0.045, 0.88], [0.05, 0.94], [0.03, 0.99], [0, 1.0]], 12).translate(x, 1.2, z) },
        ...[-1, 1].map(c => ({ mat: 'fonte_verte', geo: tige(v3(x + Math.cos(a) * 0.06 * c, 1.97, z - Math.sin(a) * 0.06 * c), v3(x + Math.cos(a) * 0.09 * c, 2.22, z - Math.sin(a) * 0.09 * c), 0.018, 6) })),
      ];
    }),
    { mat: 'fonte_verte', geo: tour([[0.5, 2.2], [0.54, 2.23], [0.54, 2.28], [0.5, 2.31], [0.47, 2.4], [0.4, 2.5], [0.28, 2.58], [0.14, 2.63], [0.08, 2.66], [0.1, 2.7], [0.05, 2.76], [0.025, 2.9], [0, 2.95]], 24) },
    { mat: 'fonte_verte', geo: place(new THREE.CylinderGeometry(0.5, 0.5, 0.03, 24), 0, 2.2, 0) },
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ mat: 'fonte_verte', geo: place(new THREE.SphereGeometry(0.035, 8, 6), Math.sin(i * Math.PI / 4) * 0.53, 2.255, Math.cos(i * Math.PI / 4) * 0.53) })),
    { mat: 'verre_clair', geo: cyl(0.008, 0.012, 1.0, 0, 1.2, 0, 6) },
  ]),
  banc: () => grouper([
    ...[0, 1, 2].map(i => ({ mat: 'bois', geo: boite(1.8, 0.035, 0.09, 0, 0.44, 0.12 - i * 0.11) })),
    ...[0, 1].map(i => ({ mat: 'bois', geo: place(new THREE.BoxGeometry(1.8, 0.09, 0.03), 0, 0.62 + i * 0.13, -0.2, -0.15) })),
    ...[-0.8, 0.8].flatMap(x => [{ mat: 'fonte_verte', geo: tige(v3(x, 0, 0.18), v3(x, 0.44, 0.12), 0.025) }, { mat: 'fonte_verte', geo: tige(v3(x, 0, -0.18), v3(x, 0.85, -0.22), 0.025) }, { mat: 'fonte_verte', geo: tige(v3(x, 0.44, 0.15), v3(x, 0.44, -0.2), 0.02) }]),
  ]),
  borne: () => [{ mat: 'pierre', geo: tour([[0, 0], [0.16, 0], [0.15, 0.4], [0.12, 0.62], [0.06, 0.72], [0, 0.74]], 10) }],
  tonneau: () => grouper([
    { mat: 'bois', geo: tour([[0, 0], [0.26, 0], [0.3, 0.2], [0.31, 0.4], [0.3, 0.6], [0.26, 0.8], [0, 0.8]], 14) },
    ...[0.1, 0.7, 0.3, 0.5].map((y, i) => ({ mat: 'fonte', geo: tore(i < 2 ? 0.275 : 0.305, 0.012, y) })),
  ]),
  caisse: () => grouper([{ mat: 'bois_clair', geo: boite(0.6, 0.38, 0.42, 0, 0.19, 0) }, ...[-0.29, 0.29].map(x => ({ mat: 'bois', geo: boite(0.03, 0.4, 0.44, x, 0.2, 0) }))]),
  sac_charbon: () => {
    const g = new THREE.IcosahedronGeometry(0.3, 2); const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); const k = 1 + Math.sin(i * 12.9898) * 0.06; pos.setXYZ(i, pos.getX(i) * 1.1 * k * (y < 0 ? 1.1 : 0.85), (y + 0.3) * 0.95, pos.getZ(i) * 0.8 * k); }
    g.computeVertexNormals();
    return grouper([{ mat: 'jute', geo: g }, { mat: 'charbon', geo: place(new THREE.SphereGeometry(0.2, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0, 0.5, 0, 0, 0, 0, [1.3, 0.4, 0.9]) }]);
  },
  charrette: () => {
    const p: Partie[] = [{ mat: 'bois', geo: boite(1.4, 0.06, 0.85, 0, 0.62, 0) }, { mat: 'bois', geo: boite(1.4, 0.25, 0.04, 0, 0.77, 0.42) }, { mat: 'bois', geo: boite(1.4, 0.25, 0.04, 0, 0.77, -0.42) }];
    for (const z of [-0.5, 0.5]) { p.push({ mat: 'bois_fonce', geo: place(new THREE.TorusGeometry(0.45, 0.03, 6, 24), 0.1, 0.45, z) }); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 6; p.push({ mat: 'bois_fonce', geo: tige(v3(0.1 - Math.cos(a) * 0.44, 0.45 - Math.sin(a) * 0.44, z), v3(0.1 + Math.cos(a) * 0.44, 0.45 + Math.sin(a) * 0.44, z), 0.012) }); } }
    for (const z of [-0.35, 0.35]) p.push({ mat: 'bois', geo: tige(v3(0.7, 0.62, z), v3(1.6, 0.5, z), 0.025) });
    p.push({ mat: 'bois', geo: tige(v3(-0.7, 0.6, -0.3), v3(-0.75, 0, -0.3), 0.03) }, { mat: 'bois', geo: tige(v3(-0.7, 0.6, 0.3), v3(-0.75, 0, 0.3), 0.03) });
    return grouper(p);
  },
  velo: () => {
    const p: Partie[] = []; const roue = (x: number) => { p.push({ mat: 'pneu', geo: place(new THREE.TorusGeometry(0.33, 0.018, 6, 28), x, 0.35, 0, 0, Math.PI / 2) }); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 8; p.push({ mat: 'acier', geo: tige(v3(x, 0.35 - Math.sin(a) * 0.32, Math.cos(a) * 0.32), v3(x, 0.35 + Math.sin(a) * 0.32, -Math.cos(a) * 0.32), 0.003, 3) }); } };
    roue(-0.52); roue(0.52);
    const S = v3(-0.12, 0.85, 0), P = v3(0, 0.38, 0), H = v3(0.4, 0.88, 0);
    for (const [a, b] of [[S, P], [P, H], [S, H], [P, v3(-0.52, 0.35, 0)], [S, v3(-0.52, 0.35, 0)], [H, v3(0.52, 0.35, 0)]] as const) p.push({ mat: 'fonte', geo: tige(a, b, 0.016) });
    p.push({ mat: 'fonte', geo: tige(v3(0.42, 0.98, -0.25), v3(0.42, 0.98, 0.25), 0.012) }, { mat: 'cuir', geo: boite(0.22, 0.05, 0.12, -0.14, 0.9, 0) });
    return grouper(p);
  },
  jardiniere: () => grouper([{ mat: 'terre_cuite', geo: boite(0.8, 0.18, 0.2, 0, 0.09, 0) }, ...[-0.28, -0.1, 0.08, 0.26].map((x, i) => ({ mat: i % 2 ? 'fleur' : 'plante', geo: place(new THREE.IcosahedronGeometry(0.11, 0), x, 0.25, 0, i, i, 0, [1, 0.8, 0.8]) }))]),
  balcon: () => {
    const p: Partie[] = [{ mat: 'pierre', geo: boite(1.5, 0.1, 0.45, 0, 0, 0.22) }, { mat: 'fonte', geo: tige(v3(-0.72, 0.95, 0.43), v3(0.72, 0.95, 0.43), 0.02) }, { mat: 'fonte', geo: tige(v3(-0.72, 0.1, 0.43), v3(0.72, 0.1, 0.43), 0.012) }];
    for (let k = 0; k <= 12; k++) { const x = -0.72 + k * 0.12; p.push({ mat: 'fonte', geo: tige(v3(x, 0.05, 0.43), v3(x, 0.95, 0.43), 0.008, 4) }); }
    for (const x of [-0.72, 0.72]) p.push({ mat: 'fonte', geo: tige(v3(x, 0.95, 0.43), v3(x, 0.95, 0.02), 0.015) });
    p.push({ mat: 'fonte', geo: tube([v3(-0.6, 0.5, 0.43), v3(-0.3, 0.75, 0.43), v3(0, 0.5, 0.43), v3(0.3, 0.75, 0.43), v3(0.6, 0.5, 0.43)], 0.008, 30) });
    return grouper(p);
  },
  cheminee: () => grouper([{ mat: 'brique', geo: boite(0.55, 1.0, 1.1, 0, 0.5, 0) }, { mat: 'pierre', geo: boite(0.65, 0.08, 1.2, 0, 1.02, 0) }, ...[-0.35, 0, 0.35].map(z => ({ mat: 'terre_cuite', geo: tour([[0.09, 0], [0.11, 0.05], [0.08, 0.3], [0.1, 0.34], [0.08, 0.36]], 8).translate(0, 1.06, z) }))]),
  descente: () => [{ mat: 'zinc', geo: cyl(0.045, 0.045, 1, 0, 0, 0, 8) }],
  grille_arbre: () => [{ mat: 'fonte', geo: place(new THREE.RingGeometry(0.25, 0.75, 16, 1), 0, 0.02, 0, -Math.PI / 2) }],
  poele: () => grouper([
    { mat: 'fonte', geo: tour([[0, 0], [0.22, 0], [0.22, 0.08], [0.18, 0.12], [0.2, 0.7], [0.24, 0.75], [0.16, 0.85], [0.07, 0.9], [0, 0.9]], 16).translate(0, 0.15, 0) },
    ...[0, 2.09, 4.19].map(a => ({ mat: 'fonte', geo: tige(v3(Math.sin(a) * 0.12, 0.15, Math.cos(a) * 0.12), v3(Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2), 0.02) })),
    { mat: 'fonte', geo: cyl(0.07, 0.07, 2.3, 0, 1.0, 0, 10) },
  ]),
  lampe_suspendue: () => grouper([{ mat: 'fonte', geo: tige(v3(0, 0.3, 0), v3(0, 1.2, 0), 0.006, 4) }, { mat: 'opaline', geo: tour([[0.03, 0.3], [0.08, 0.27], [0.22, 0.12], [0.24, 0.08], [0.2, 0.07]], 16) }]),
  porte_manteau: () => grouper([{ mat: 'bois_fonce', geo: tour([[0, 0], [0.22, 0], [0.2, 0.04], [0.03, 0.06], [0.025, 1.75], [0.04, 1.8], [0, 1.85]], 10) }, ...[0, 1.57, 3.14, 4.71].map(a => ({ mat: 'bois_fonce', geo: tige(v3(0, 1.62, 0), v3(Math.sin(a) * 0.18, 1.74, Math.cos(a) * 0.18), 0.012) })), { mat: 'drap', geo: place(new THREE.CylinderGeometry(0.12, 0.2, 0.9, 8), 0.12, 1.25, 0.06) }]),
  horloge: () => grouper([{ mat: 'bois_fonce', geo: place(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 24), 0, 0, 0.03, Math.PI / 2) }, { mat: 'papier', geo: place(new THREE.CircleGeometry(0.18, 24), 0, 0, 0.065) }, { mat: 'fonte', geo: boite(0.012, 0.14, 0.005, 0, 0.05, 0.07) }, { mat: 'fonte', geo: place(new THREE.BoxGeometry(0.012, 0.1, 0.005), 0.035, -0.02, 0.07, 0, 0, 1.0) }]),
  balance: () => grouper([{ mat: 'fonte', geo: boite(0.3, 0.12, 0.2, 0, 0.06, 0) }, { mat: 'laiton', geo: cyl(0.13, 0.11, 0.03, -0.08, 0.2, 0) }, { mat: 'laiton', geo: cyl(0.1, 0.1, 0.02, 0.1, 0.16, 0) }, { mat: 'fonte', geo: tige(v3(-0.08, 0.12, 0), v3(-0.08, 0.2, 0), 0.015) }]),
  bocal: () => [{ mat: 'verre_clair', geo: tour([[0, 0], [0.08, 0], [0.08, 0.22], [0.05, 0.25], [0.05, 0.28], [0, 0.28]], 10) }, { mat: 'bonbons', geo: cyl(0.07, 0.07, 0.15, 0, 0.01, 0, 10) }],
  boite_conserve: () => [{ mat: 'fer_blanc', geo: cyl(0.045, 0.045, 0.12, 0, 0, 0, 10) }],
  pain: () => grouper([{ mat: 'osier', geo: tour([[0, 0], [0.25, 0], [0.32, 0.25], [0.3, 0.26], [0.22, 0.02], [0, 0.02]], 14) }, ...[0, 1, 2, 3].map(i => ({ mat: 'croute', geo: place(new THREE.CapsuleGeometry(0.03, 0.6, 3, 6), -0.08 + i * 0.05, 0.4, 0, 0.2 - i * 0.1, 0, 0.15) }))]),
  // Corde à linge tendue d'un mur à l'autre (8,7 m), qui fléchit au milieu ; draps, chemises et torchons pliés sur la corde,
  // avec des plis qui ondulent et des pinces de bois. Crochets de fonte scellés aux deux bouts.
  linge: () => {
    const L = 4.35, fleche = 0.32, corde = (x: number) => -fleche * (1 - (x / L) ** 2);
    const p: Partie[] = [{ mat: 'fonte', geo: tube(Array.from({ length: 13 }, (_, k) => { const x = -L + k * 2 * L / 12; return v3(x, corde(x), 0); }), 0.005, 36) }];
    for (const c of [-1, 1]) p.push({ mat: 'fonte', geo: tige(v3(c * L, 0, 0), v3(c * (L - 0.12), 0, 0), 0.012) });
    const pieces: [number, number, number, string][] = [[-3.3, 1.1, 1.3, 'drap_blanc'], [-2.0, 0.55, 0.75, 'drap'], [-1.2, 0.45, 0.45, 'drap_blanc'], [-0.2, 1.2, 1.5, 'drap_blanc'], [0.95, 0.6, 0.7, 'drap'], [1.85, 0.42, 0.4, 'drap_blanc'], [2.9, 1.0, 1.2, 'drap']];
    pieces.forEach(([x, w, h, mat], n) => {
      const g = new THREE.PlaneGeometry(w, h, 8, 10); const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i), t = 0.5 - pos.getY(i) / h;            // t : 0 en haut, 1 en bas
        const xx = x + u, y = corde(xx) - t * h * 0.98;
        const pli = Math.sin(u / w * Math.PI * (3 + n % 3) + n) * 0.035 * (0.3 + t), vent = Math.sin(t * 2.2 + n) * 0.06 * t;
        pos.setXYZ(i, xx, y, pli + vent);
      }
      g.computeVertexNormals(); p.push({ mat, geo: g });
      for (const c of [-0.4, 0.4]) { const px = x + c * w; p.push({ mat: 'bois_clair', geo: boite(0.018, 0.07, 0.022, px, corde(px) - 0.015, 0) }); }
    });
    return grouper(p);
  },
  parasol_store: () => [],
  table_bois: () => grouper([
    { mat: 'bois', geo: boite(0.8, 0.03, 0.5, 0, 0.725, 0) },
    ...[[-0.36, -0.21], [0.36, -0.21], [-0.36, 0.21], [0.36, 0.21]].map(([x, z]) => ({ mat: 'bois_fonce', geo: boite(0.04, 0.71, 0.04, x, 0.355, z) })),
    { mat: 'bois_fonce', geo: boite(0.7, 0.08, 0.02, 0, 0.66, 0.22) },
  ]),
  // ---------- Chambre de bonne
  // Étal de primeur : tas de fruits ou de légumes (sphères tassées), à poser dans une cagette (0,36 × 0,6 m, 0,2 m de haut).
  fruits_rouges: () => tas('fruit_rouge', 0.045), fruits_orange: () => tas('fruit_orange', 0.04), legumes: () => tas('legume_vert', 0.07), pommes_de_terre: () => tas('terre', 0.04),
  // Bidon à lait en fer-blanc (crémerie, laiterie) : corps, épaulement, col, couvercle et deux poignées.
  bidon_lait: () => grouper([
    { mat: 'fer_blanc', geo: tour([[0, 0], [0.16, 0], [0.165, 0.02], [0.165, 0.42], [0.15, 0.48], [0.08, 0.55], [0.075, 0.62], [0.09, 0.63], [0.09, 0.66], [0, 0.68]], 18) },
    ...[-1, 1].map(c => ({ mat: 'fer_blanc', geo: tige(v3(c * 0.165, 0.38, 0), v3(c * 0.2, 0.44, 0), 0.008) })),
  ]),
  // Présentoir à journaux de papeterie : chevalet de bois, deux pinces de journaux de chaque côté.
  presentoir_journaux: () => {
    const p: Partie[] = [];
    for (const c of [-1, 1]) {
      p.push({ mat: 'bois_fonce', geo: place(new THREE.BoxGeometry(0.62, 1.05, 0.03), 0, 0.52, c * 0.13, c * -0.25) });
      for (const [x, y] of [[-0.15, 0.78], [0.15, 0.78], [-0.15, 0.36], [0.15, 0.36]]) p.push({ mat: 'papier', geo: place(new THREE.BoxGeometry(0.26, 0.34, 0.006), x, y, c * (0.15 - 0.247 * (y - 0.52)), c * -0.25) });
    }
    return grouper(p);
  },
  // Lit en fer : tête vers -z, pieds vers +z ; sommier, matelas, drap rabattu, couverture de laine, oreiller.
  lit_fer: () => grouper([
    ...[-0.43, 0.43].flatMap(x => [{ mat: 'fonte', geo: tige(v3(x, 0, -0.95), v3(x, 1.15, -0.95), 0.018) }, { mat: 'fonte', geo: tige(v3(x, 0, 0.95), v3(x, 0.8, 0.95), 0.018) }, { mat: 'laiton', geo: place(new THREE.SphereGeometry(0.03, 8, 6), x, 1.17, -0.95) }, { mat: 'laiton', geo: place(new THREE.SphereGeometry(0.03, 8, 6), x, 0.82, 0.95) }]),
    { mat: 'fonte', geo: tige(v3(-0.43, 1.1, -0.95), v3(0.43, 1.1, -0.95), 0.014) }, { mat: 'fonte', geo: tige(v3(-0.43, 0.55, -0.95), v3(0.43, 0.55, -0.95), 0.012) },
    { mat: 'fonte', geo: tige(v3(-0.43, 0.75, 0.95), v3(0.43, 0.75, 0.95), 0.014) },
    ...[-0.28, -0.14, 0, 0.14, 0.28].flatMap(x => [{ mat: 'fonte', geo: tige(v3(x, 0.55, -0.95), v3(x, 1.1, -0.95), 0.008, 4) }, { mat: 'fonte', geo: tige(v3(x, 0.38, 0.95), v3(x, 0.75, 0.95), 0.008, 4) }]),
    { mat: 'fonte', geo: boite(0.9, 0.05, 1.9, 0, 0.36, 0) },
    { mat: 'drap_blanc', geo: boite(0.86, 0.16, 1.86, 0, 0.46, 0) },
    { mat: 'couverture', geo: boite(0.9, 0.06, 1.3, 0, 0.56, 0.3) }, { mat: 'couverture', geo: boite(0.03, 0.22, 1.3, -0.46, 0.46, 0.3) }, { mat: 'couverture', geo: boite(0.03, 0.22, 1.3, 0.46, 0.46, 0.3) },
    { mat: 'drap_blanc', geo: boite(0.9, 0.065, 0.22, 0, 0.562, -0.42) },
    { mat: 'drap_blanc', geo: place(new THREE.SphereGeometry(0.5, 12, 8), 0, 0.58, -0.72, 0, 0, 0, [0.62, 0.14, 0.4]) },
  ]),
  // Armoire à une porte et glace, corniche, pieds ; face vers +z.
  armoire: () => grouper([
    { mat: 'bois_fonce', geo: boite(1.0, 1.8, 0.5, 0, 1.0, 0) }, { mat: 'bois', geo: boite(1.08, 0.08, 0.56, 0, 1.94, 0) }, { mat: 'bois', geo: boite(1.04, 0.1, 0.52, 0, 0.1, 0) },
    { mat: 'bois', geo: boite(0.42, 1.5, 0.02, -0.25, 1.02, 0.255) }, { mat: 'bois', geo: boite(0.42, 1.5, 0.02, 0.25, 1.02, 0.255) },
    { mat: 'miroir', geo: boite(0.3, 1.2, 0.005, 0.25, 1.05, 0.268) },
    { mat: 'laiton', geo: place(new THREE.SphereGeometry(0.018, 8, 6), -0.06, 1.0, 0.275) }, { mat: 'laiton', geo: place(new THREE.SphereGeometry(0.018, 8, 6), 0.06, 1.0, 0.275) },
  ]),
  // Table de toilette : plateau de marbre, cuvette et broc en émail, serviette ; glace au mur derrière (face vers +z).
  toilette: () => grouper([
    { mat: 'marbre', geo: boite(0.7, 0.03, 0.42, 0, 0.775, 0) }, { mat: 'bois_fonce', geo: boite(0.66, 0.12, 0.38, 0, 0.7, 0) },
    ...[[-0.3, -0.17], [0.3, -0.17], [-0.3, 0.17], [0.3, 0.17]].map(([x, z]) => ({ mat: 'bois_fonce', geo: boite(0.04, 0.64, 0.04, x, 0.32, z) })),
    { mat: 'email', geo: tour([[0, 0.79], [0.09, 0.79], [0.19, 0.88], [0.2, 0.89], [0.18, 0.885], [0.08, 0.81], [0, 0.81]], 20).translate(-0.1, 0, 0) },
    { mat: 'email', geo: tour([[0, 0.79], [0.07, 0.79], [0.09, 0.9], [0.06, 1.0], [0.045, 1.05], [0.06, 1.1], [0.05, 1.1], [0, 0.8]], 14).translate(0.22, 0, -0.05) },
    { mat: 'email', geo: place(new THREE.TorusGeometry(0.05, 0.008, 6, 12, Math.PI), 0.3, 0.98, -0.05, 0, 0, -Math.PI / 2) },
    { mat: 'drap_blanc', geo: boite(0.02, 0.4, 0.3, 0.36, 0.56, 0) },
    { mat: 'bois', geo: boite(0.46, 0.6, 0.03, 0, 1.5, -0.2) }, { mat: 'miroir', geo: boite(0.38, 0.52, 0.005, 0, 1.5, -0.182) },
  ]),
  // Pierre descellée du mur de la cour (face vers +z) : un moellon qui dépasse, le joint vidé tout autour, des gravats au pied.
  pierre_descellee: () => grouper([
    { mat: 'charbon', geo: boite(0.44, 0.3, 0.01, 0, 0, 0.012) },
    { mat: 'moellon', geo: boite(0.36, 0.22, 0.09, 0.01, -0.005, 0.05, 0.06) },
    ...[[-0.25, 0.1], [0.05, 0.16], [0.3, 0.05], [-0.1, 0.22]].map(([x, z], i) => ({ mat: 'moellon', geo: boite(0.05 + i * 0.012, 0.03, 0.04, x, -0.735, z, i) })),
  ]),
  // Porte de chambre à panneaux, dans son huisserie (face vers +z), bouton de porcelaine.
  porte_chambre: () => grouper([
    { mat: 'bois_fonce', geo: boite(0.96, 2.1, 0.06, 0, 1.05, 0.03) },
    { mat: 'bois', geo: boite(0.82, 2.0, 0.04, 0, 1.0, 0.065) },
    ...[0.5, 1.45].map(y => ({ mat: 'bois_fonce', geo: boite(0.6, y < 1 ? 0.7 : 0.9, 0.012, 0, y, 0.09) })),
    { mat: 'email', geo: place(new THREE.SphereGeometry(0.028, 10, 8), 0.32, 1.0, 0.12) },
  ]),
  tapis: () => [{ mat: 'tapis', geo: boite(1.5, 0.012, 0.8, 0, 0.006, 0) }],
  valise: () => grouper([{ mat: 'cuir', geo: boite(0.62, 0.2, 0.4, 0, 0.1, 0) }, { mat: 'laiton', geo: boite(0.05, 0.03, 0.01, -0.18, 0.12, 0.205) }, { mat: 'laiton', geo: boite(0.05, 0.03, 0.01, 0.18, 0.12, 0.205) }, { mat: 'cuir', geo: place(new THREE.TorusGeometry(0.06, 0.01, 6, 10, Math.PI), 0, 0.12, 0.21) }]),
  // Lucarne : pan de mur (allège et linteau), châssis à deux vantaux, rideaux. Face intérieure vers -z, largeur 1,9 m.
  // Vitre claire en 1939, peinte en bleu ensuite (défense passive).
  lucarne_claire: () => lucarne('ciel_vitre', true),
  lucarne_bleue: () => lucarne('vitre_bleue', false),
  // Poste de TSF « chapelle » : caisse en bois arrondie, toile du haut-parleur, cadran et deux boutons
  poste_tsf: () => grouper([
    { mat: 'bois_fonce', geo: boite(0.42, 0.24, 0.22, 0, 0.12, 0) },
    { mat: 'bois_fonce', geo: place(new THREE.CylinderGeometry(0.21, 0.21, 0.22, 20, 1, false, -Math.PI / 2, Math.PI), 0, 0.24, 0, -Math.PI / 2) },
    { mat: 'jute', geo: place(new THREE.CircleGeometry(0.13, 20, 0, Math.PI), 0, 0.25, 0.112) },
    { mat: 'jute', geo: boite(0.26, 0.1, 0.004, 0, 0.2, 0.111) },
    { mat: 'papier', geo: place(new THREE.CircleGeometry(0.035, 16), 0, 0.075, 0.112) },
    ...[-0.13, 0.13].map(x => ({ mat: 'bois_clair', geo: place(new THREE.CylinderGeometry(0.022, 0.022, 0.025, 10), x, 0.075, 0.122, Math.PI / 2) })),
  ]),
};

/** Matériaux partagés par nom. */
export function creerMateriauxObjets(): Record<string, THREE.Material> {
  const std = (color: number, roughness = 0.8, metalness = 0, extra: Partial<THREE.MeshStandardNodeMaterial> = {}) => Object.assign(new THREE.MeshStandardNodeMaterial({ color, roughness, metalness }), extra);
  const verre = (color: number) => std(color, 0.15, 0, { transparent: true, opacity: 0.78 });
  const lampe = new THREE.MeshStandardNodeMaterial({ color: 0xfff1c8, emissive: new THREE.Color(0xffc97a), emissiveIntensity: 1.6, roughness: 0.3 });
  const bois = std(0xffffff, 0.75); bois.map = T.bois(0x7a5232); const boisC = std(0xffffff, 0.8); boisC.map = T.bois(0xa77d50); const boisF = std(0xffffff, 0.6); boisF.map = T.bois(0x3e2a1c);
  const marbre = std(0xffffff, 0.25); marbre.map = T.marbre();
  return {
    bois, bois_clair: boisC, bois_fonce: boisF, marbre,
    fonte: std(0x22241f, 0.55, 0.4), fonte_verte: std(0x2d3f33, 0.5, 0.35), acier: std(0x8a8d90, 0.35, 0.8), pneu: std(0x1b1b1b, 0.9),
    laiton: std(0xb58a3a, 0.3, 0.9), zinc: std(0x8e959a, 0.3, 0.7), fer_blanc: std(0xb9bcbd, 0.35, 0.7),
    verre_vert: verre(0x24452a), verre_brun: verre(0x4a2a12), verre_clair: verre(0xcfdccf),
    lampe, opaline: new THREE.MeshStandardNodeMaterial({ color: 0xf3eedd, emissive: new THREE.Color(0xffe0a8), emissiveIntensity: 0.9, roughness: 0.4, side: THREE.DoubleSide }),
    pierre: std(0x9e988b, 0.9), brique: std(0x8a5a44, 0.9), terre_cuite: std(0xa85a3a, 0.85),
    jute: std(0x5a4a36, 1), charbon: std(0x141414, 0.95), cuir: std(0x3b2418, 0.6), papier: std(0xe9e2cf, 0.9),
    cuir_banquette: std(0x5a1f1a, 0.55),
    plante: std(0x3f5a2e, 0.9), fleur: std(0xa3302a, 0.8), bonbons: std(0xb8503a, 0.6), osier: std(0x9c7a46, 0.95), croute: std(0xc08a4a, 0.8),
    couverture: std(0x5d6b78, 1), moellon: std(0x7d766a, 1), tapis: std(0x6b3a30, 1), email: std(0xf0efe8, 0.25), miroir: std(0xb9c4c9, 0.06, 1), platre: std(0xcfc6ac, 0.95),
    ciel_vitre: new THREE.MeshStandardNodeMaterial({ color: 0xdfe9f2, emissive: new THREE.Color(0xcfe0f2), emissiveIntensity: 1.3, roughness: 0.3 }), vitre_bleue: std(0x1f2c4a, 0.5),
    fruit_rouge: std(0x9a2a1e, 0.45), fruit_orange: std(0xc9781e, 0.5), legume_vert: std(0x4f6b2c, 0.8), terre: std(0x7a6040, 0.95),
    drap: std(0x5b5e66, 1, 0, { side: THREE.DoubleSide }), drap_blanc: std(0xe8e4d8, 1, 0, { side: THREE.DoubleSide }),
  };
}

/** Pose d'objets : on accumule les positions, puis on crée une instance par partie. */
export class Poseur {
  private poses = new Map<string, THREE.Matrix4[]>();
  ajouter(nom: string, x: number, y: number, z: number, ry = 0, s = 1, sy = s): void {
    if (!OBJETS[nom] && !PROPS.has(nom)) { console.warn('Objet inconnu', nom); return; }
    const m = new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), ry), v3(s, sy, s));
    (this.poses.get(nom) ?? this.poses.set(nom, []).get(nom)!).push(m);
  }
  construire(mats: Record<string, THREE.Material>): THREE.Group {
    const g = new THREE.Group(); g.name = 'objets';
    const instancier = (geo: THREE.BufferGeometry, mat: THREE.Material, liste: THREE.Matrix4[], ombre: boolean) => {
      const im = new THREE.InstancedMesh(geo, mat, liste.length);
      liste.forEach((m, i) => im.setMatrixAt(i, m)); im.instanceMatrix.needsUpdate = true; im.castShadow = ombre; im.receiveShadow = true; im.computeBoundingSphere(); g.add(im);
    };
    const procedural = (nom: string, liste: THREE.Matrix4[]) => { for (const p of OBJETS[nom]?.() ?? []) instancier(p.geo, mats[p.mat] ?? mats.bois, liste, !p.mat.startsWith('verre')); };
    for (const [nom, liste] of this.poses) {
      const prop = PROPS.get(nom);
      if (!prop) { procedural(nom, liste); continue; }
      // Modèle d'Unreal : arrive un peu après ; s'il manque, l'objet procédural le remplace.
      piecesModele(prop).then(pieces => {
        if (!pieces) { procedural(nom, liste); return; }
        for (const p of pieces) instancier(p.geo, p.mat, liste, p.role !== 'verre');
      });
    }
    return g;
  }
}
