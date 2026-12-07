// Chapeaux et tabliers d'époque, ajoutés aux personnages Rocketbox (personnages.csv : Chapeau, Tablier).
// Un chapeau a son origine au bas de la calotte, au centre de la tête, visière vers +z ; il suit l'os de la tête.
import * as THREE from 'three/webgpu';

const V = (x: number, y: number) => new THREE.Vector2(x, y);
const tour = (p: [number, number][], seg = 20) => new THREE.LatheGeometry(p.map(([r, y]) => V(Math.max(0.0005, r), y)), seg);
const feutre = (c: number) => new THREE.MeshStandardNodeMaterial({ color: c, roughness: 0.95 });

export const CHAPEAUX: Record<string, () => THREE.Object3D> = {
  casquette: () => { const g = new THREE.Group(); const m = feutre(0x4a4640);
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), m); c.scale.set(1.08, 0.42, 1.18); c.position.z = 0.015; g.add(c);
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 16, 1, false, -Math.PI / 2, Math.PI), m); v.scale.set(1, 1, 0.6); v.position.set(0, 0.008, 0.09); v.rotation.x = 0.12; g.add(v); return g; },
  feutre: () => { const g = new THREE.Group(); const m = feutre(0x2f2b27);
    const cal = new THREE.Mesh(tour([[0.095, 0], [0.098, 0.06], [0.09, 0.1], [0.06, 0.115], [0, 0.105]]), m); cal.scale.set(1, 1, 1.12); g.add(cal);
    const bord = new THREE.Mesh(tour([[0.095, 0.01], [0.16, 0.005], [0.165, 0.015], [0.1, 0.018]], 24), m); bord.scale.set(1, 1, 1.1); g.add(bord);
    const ruban = new THREE.Mesh(new THREE.CylinderGeometry(0.0985, 0.0985, 0.022, 20, 1, true), feutre(0x141210)); ruban.scale.set(1, 1, 1.12); ruban.position.y = 0.03; g.add(ruban); return g; },
  beret: () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 8), feutre(0x1f2026)); b.scale.set(1, 0.28, 1.05); b.position.set(0.01, 0.03, -0.005); b.rotation.z = -0.12; g.add(b);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.02, 4), feutre(0x1f2026)); t.position.y = 0.07; g.add(t); return g; },
  cloche: () => { const g = new THREE.Group(); const m = feutre(0x5a3f3a);
    const c = new THREE.Mesh(tour([[0.125, -0.03], [0.118, 0.02], [0.105, 0.08], [0.07, 0.115], [0, 0.12]]), m); c.scale.set(1, 1, 1.1); g.add(c);
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.008, 6, 24), feutre(0x2a1e1c)); r.rotation.x = Math.PI / 2; r.position.y = 0.0; r.scale.set(1, 1.1, 1); g.add(r); return g; },
  fichu: () => { const g = new THREE.Group(); const m = feutre(0x6b4a3a); m.side = THREE.DoubleSide;
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.118, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), m); f.scale.set(1.05, 1.0, 1.12); f.position.set(0, -0.045, -0.012); g.add(f);
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), m); n.position.set(0, -0.12, -0.11); g.add(n); return g; },
  calot: () => { const g = new THREE.Group(); const m = feutre(0x59604f);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.07, 4, 1), m); c.rotation.y = Math.PI / 4; c.scale.set(0.75, 1, 1.45); c.position.y = 0.03; g.add(c);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.02, 6), feutre(0x8a6a3a)); r.rotation.x = Math.PI / 2; r.position.set(0, 0.03, 0.1); g.add(r); return g; },
  casque: () => { const g = new THREE.Group(); const m = new THREE.MeshStandardNodeMaterial({ color: 0x4e5548, roughness: 0.6, metalness: 0.2 });
    const c = new THREE.Mesh(tour([[0.17, -0.07], [0.15, -0.05], [0.13, -0.035], [0.13, 0.03], [0.11, 0.1], [0.06, 0.14], [0, 0.15]], 24), m); c.scale.set(1, 1, 1.12); c.position.z = -0.01; g.add(c); return g; },
};

/** Tablier : panneau légèrement galbé, de la taille aux genoux. Origine à la taille, devant vers +z. */
export function tablier(couleur: string): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(0.44, 0.62, 6, 1); const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setXYZ(i, x, pos.getY(i) - 0.31, -x * x * 1.6); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardNodeMaterial({ color: new THREE.Color(couleur), roughness: 0.95, side: THREE.DoubleSide }));
  m.castShadow = true; return m;
}
