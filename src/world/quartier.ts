// Construit le quartier en volumes gris à partir de quartier.json (issu du relevé) et de lieux.csv.
import * as THREE from 'three/webgpu';
import brut from './quartier.json';
import type { Mur } from './collision';
import type { Donnees, Lieu } from '../game/donnees';

interface Piece { k: string; g?: string; m: number[] }
const q = brut as unknown as { pieces: Piece[]; murs: Mur[]; solChambre: { p: [number, number][]; y: number } };

const GRIS: Record<string, number> = {
  bati: 0x9c9a95, fond: 0x8d8b86, immeuble: 0xa9a7a1, devanture: 0x8f8780, toit: 0x77756f, garde: 0x6f6d68, cafe: 0xb4b0a6,
  tronc: 0x6b655c, feuillage: 0x86907f, reverbere: 0x55534f, porte: 0x5f6f7c, sacs: 0x9a8f78, meuble: 0x8a7f70,
};

/** Position three.js (mètres) d'un lieu donné en cm Unreal. */
export const posLieu = (l: Lieu) => new THREE.Vector3(l.Y / 100, l.Z / 100, -l.X / 100);

export interface Quartier {
  groupe: THREE.Group;
  /** Murs actifs pour le jour donné (certains groupes n'existent que certaines années). */
  murs(jour: string, ouverts: Set<string>): Mur[];
  /** Affiche ou cache les groupes selon le jour. */
  reglerJour(jour: string): void;
}

// Groupes de pièces présents seulement certains jours.
const PRESENCE: Record<string, string[]> = { controle41: ['1941', '1941b', '1942', 'fin'], barrage: ['1942', 'fin'] };
const present = (g: string | undefined, jour: string) => !g || !PRESENCE[g] || PRESENCE[g].includes(jour);

export function construireQuartier(d: Donnees): Quartier {
  const groupe = new THREE.Group();
  const boite = new THREE.BoxGeometry(1, 1, 1);
  const parCle = new Map<string, Piece[]>();
  for (const p of q.pieces) { const c = `${p.k}|${p.g ?? ''}`; (parCle.get(c) ?? parCle.set(c, []).get(c)!).push(p); }
  const parGroupe = new Map<string, THREE.Object3D[]>();
  const m4 = new THREE.Matrix4();
  for (const [cle, pieces] of parCle) {
    const [k, g] = cle.split('|');
    const mat = new THREE.MeshLambertMaterial({ color: GRIS[k] ?? 0x999999, side: THREE.DoubleSide });
    const mesh = new THREE.InstancedMesh(boite, mat, pieces.length);
    pieces.forEach((p, i) => mesh.setMatrixAt(i, m4.fromArray(p.m)));
    mesh.instanceMatrix.needsUpdate = true; mesh.frustumCulled = false;
    groupe.add(mesh);
    if (g) (parGroupe.get(g) ?? parGroupe.set(g, []).get(g)!).push(mesh);
  }
  // Sol
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ color: 0x7d7b76 }));
  sol.rotation.x = -Math.PI / 2; groupe.add(sol);

  // Mobilier du Bougnat, placé par lieux.csv (Type table ou comptoir)
  const mursMeubles: Mur[] = [];
  const meuble = new THREE.MeshLambertMaterial({ color: GRIS.meuble });
  const carre = (x: number, z: number, dx: number, dz: number): [number, number][] => [[x - dx, z - dz], [x + dx, z - dz], [x + dx, z + dz], [x - dx, z + dz]];
  for (const l of d.lieux) {
    const p = posLieu(l);
    if (l.Type === 'table') {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 16), meuble); t.position.set(p.x, 0.74, p.z);
      const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.72, 8), meuble); pied.position.set(p.x, 0.36, p.z);
      groupe.add(t, pied); mursMeubles.push({ p: carre(p.x, p.z, 0.35, 0.35), y0: 0, y1: 0.77 });
    } else if (l.Type === 'comptoir') {
      const c = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 0.6), meuble); c.position.set(p.x, 0.55, p.z - 0.5);
      groupe.add(c); mursMeubles.push({ p: carre(p.x, p.z - 0.5, 1.6, 0.3), y0: 0, y1: 1.1 });
    }
  }

  // Lumière provisoire (la passe graphique vient plus tard)
  groupe.add(new THREE.HemisphereLight(0xe6ecf2, 0x8a847a, 2.2));
  const soleil = new THREE.DirectionalLight(0xfff2dc, 1.6); soleil.position.set(40, 80, 30); groupe.add(soleil);

  const tous = [...q.murs, ...mursMeubles];
  return {
    groupe,
    murs: (jour, ouverts) => tous.filter(m => present(m.g, jour) && !(m.g && ouverts.has(m.g))),
    reglerJour: jour => { for (const [g, objets] of parGroupe) for (const o of objets) o.visible = present(g, jour); },
  };
}
