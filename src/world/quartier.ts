// Construit le quartier à partir de quartier.json (issu du relevé) et de lieux.csv, et règle l'ambiance du moment.
import * as THREE from 'three/webgpu';
import { mix, normalize, positionLocal, smoothstep, uniform } from 'three/tsl';
import brut from './quartier.json';
import { dansPolygone, type Mur } from './collision';
import { construireDecor, type AfficheLisible } from './decor';
import { textureAffiche } from './archives';
import type { Donnees, Lieu } from '../game/donnees';
import { creerMateriaux } from './materiaux';
import { panneau } from './textures';

interface Piece { k: string; g?: string; m: number[] }
const q = brut as unknown as { pieces: Piece[]; murs: Mur[]; solChambre: { p: [number, number][]; y: number } };

/** Position three.js (mètres) d'un lieu donné en cm Unreal. */
export const posLieu = (l: Lieu) => new THREE.Vector3(l.Y / 100, l.Z / 100, -l.X / 100);

export interface Quartier {
  groupe: THREE.Group;
  murs(jour: string, ouverts: Set<string>): Mur[];
  /** Règle tout ce qui dépend du moment : groupes présents, lumière, ciel, vitres, ardoise, affiches. */
  reglerMoment(jour: string, phase: string): void;
  /** À appeler à chaque image : le soleil et le ciel suivent le joueur. */
  suivre(pos: THREE.Vector3): void;
  /** Saturation propre au jour (1939 franche, 1941 désaturée). */
  saturationJour(): number;
  /** Affiches qu'on peut lire de près (archives). */
  affiches: AfficheLisible[];
}

// Groupes de pièces présents seulement certains jours.
const PRESENCE: Record<string, string[]> = { controle41: ['1941', '1941b', '1942', 'fin'], barrage: ['1942', 'fin'] };
const present = (g: string | undefined, jour: string) => !g || !PRESENCE[g] || PRESENCE[g].includes(jour);
const annee = (jour: string) => (jour === '1939' ? 'Etat1939' : jour.startsWith('1941') ? 'Etat1941' : 'Etat1942') as 'Etat1939' | 'Etat1941' | 'Etat1942';

// Ambiances. soleil : [azimut, hauteur] en degrés. La saturation baisse avec les années (photo documentaire).
interface Ambiance { soleil: [number, number]; couleur: number; force: number; ciel: number; horizon: number; ambiante: number; saturation: number }
const JOURS: Record<string, { couleur: number; force: number; ciel: number; horizon: number; saturation: number }> = {
  '1939': { couleur: 0xfff0d2, force: 3.4, ciel: 0x6f9fd6, horizon: 0xdfe6e8, saturation: 1.0 },
  '1941': { couleur: 0xf3ead9, force: 3.0, ciel: 0x8a9bb0, horizon: 0xd9d9d2, saturation: 0.62 },
  '1942': { couleur: 0xfdf4e2, force: 3.1, ciel: 0x7fa3cf, horizon: 0xe2e6e2, saturation: 0.78 },
};
function ambiance(jour: string, phase: string): Ambiance {
  const j = JOURS[jour === '1941b' ? '1941' : jour === 'fin' ? '1942' : jour];
  if (phase === 'retour') return { ...j, soleil: [-70, 14], couleur: 0xffc890, force: j.force * 0.9, horizon: 0xe8cdb0, ambiante: 1.05 };   // soir, avant le couvre-feu
  if (phase === 'journee' || phase === 'fin') return { ...j, soleil: [25, 58], ambiante: 1.0 };
  return { ...j, soleil: [110, 30], ambiante: 0.9 };                                                                                    // matin
}

export function construireQuartier(d: Donnees, saturation: { value: number }): Quartier {
  const groupe = new THREE.Group();
  const mats = creerMateriaux();
  const boite = new THREE.BoxGeometry(1, 1, 1);
  const parCle = new Map<string, Piece[]>();
  for (const p of q.pieces) { if (p.k === 'feuillage' || p.k === 'tronc') continue; const c = `${p.k}|${p.g ?? ''}`; (parCle.get(c) ?? parCle.set(c, []).get(c)!).push(p); }
  const parGroupe = new Map<string, THREE.Object3D[]>();
  const m4 = new THREE.Matrix4();
  for (const [cle, pieces] of parCle) {
    const [k, g] = cle.split('|');
    const mesh = new THREE.InstancedMesh(boite, mats.parGenre[k] ?? mats.parGenre.immeuble, pieces.length);
    pieces.forEach((p, i) => mesh.setMatrixAt(i, m4.fromArray(p.m)));
    mesh.instanceMatrix.needsUpdate = true; mesh.frustumCulled = false; mesh.castShadow = k !== 'vitre'; mesh.receiveShadow = true;
    groupe.add(mesh);
    if (g) (parGroupe.get(g) ?? parGroupe.set(g, []).get(g)!).push(mesh);
  }
  // La butte : le sol s'arrête au bord, Paris est en contrebas
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(320, 137), mats.sol); sol.rotation.x = -Math.PI / 2; sol.position.set(10, 0, 51.5); sol.receiveShadow = true; groupe.add(sol);
  const talus = new THREE.Mesh(new THREE.BoxGeometry(320, 40, 137), mats.parGenre.bati); talus.position.set(10, -20.02, 51.5); groupe.add(talus);
  {
    const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0); const villes: THREE.Matrix4[] = []; let k = 1;
    const h = () => { const s = Math.sin(k++ * 91.7) * 43758.5; return s - Math.floor(s); };
    for (let x = -480; x <= 500; x += 24) for (let z = -460; z <= 500; z += 24) {
      if (Math.abs(x - 10) < 175 && z > -40 && z < 135) continue;
      if (h() < 0.12) continue;                                   // rues et places
      const l = 12 + h() * 9, p = 12 + h() * 9, ht = 14 + h() * 12;
      villes.push(new THREE.Matrix4().compose(new THREE.Vector3(x + (h() - 0.5) * 5, -38, z + (h() - 0.5) * 5), new THREE.Quaternion(), new THREE.Vector3(l, ht, p)));
    }
    const ville = new THREE.InstancedMesh(geo, mats.parGenre.bati, villes.length); villes.forEach((m, i) => ville.setMatrixAt(i, m)); ville.frustumCulled = false; groupe.add(ville);
  }

  // Arbres : un tronc et trois masses de feuillage
  const tronc = new THREE.CylinderGeometry(0.16, 0.22, 4, 8), boule = new THREE.IcosahedronGeometry(1, 1);
  for (const p of q.pieces) if (p.k === 'tronc') {
    const x = p.m[12], z = p.m[14];
    const t = new THREE.Mesh(tronc, mats.parGenre.tronc); t.position.set(x, 2, z); t.castShadow = true; groupe.add(t);
    [[0, 5.2, 0, 2.3], [1.1, 4.4, 0.6, 1.6], [-0.9, 4.6, -0.8, 1.7]].forEach(([dx, y, dz, r]) => { const f = new THREE.Mesh(boule, mats.parGenre.feuillage); f.position.set(x + dx, y, z + dz); f.scale.setScalar(r); f.castShadow = true; groupe.add(f); });
  }

  // Décor : café, objets de decor.csv, détails de façade
  const mursMeubles: Mur[] = [];
  const carre = (x: number, z: number, dx: number, dz: number): [number, number][] => [[x - dx, z - dz], [x + dx, z - dz], [x + dx, z + dz], [x - dx, z + dz]];
  const pose = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; groupe.add(o); return o; };
  const bois = new THREE.MeshStandardNodeMaterial({ color: 0x4a3626, roughness: 0.6 });
  const mursSol = q.murs.filter(m => m.y0 < 1.2 && m.y1 > 0.4);
  const estLibre = (x: number, z: number) => !mursSol.some(m => { const xs = m.p.map(v => v[0]), zs = m.p.map(v => v[1]); return x >= Math.min(...xs) && x <= Math.max(...xs) && z >= Math.min(...zs) && z <= Math.max(...zs) && dansPolygone(m.p, x, z); });
  const decor = construireDecor(d, q.pieces, estLibre); groupe.add(decor.groupe); mursMeubles.push(...decor.murs);
  const lisibles: AfficheLisible[] = [...decor.lisibles];

  // Panneaux dont le texte change selon l'année : ardoise du café, colonne d'affiches
  const majPanneaux: ((col: 'Etat1939' | 'Etat1941' | 'Etat1942') => void)[] = [];
  const ardoise = d.lieux.find(l => l.Name === 'ardoise');
  if (ardoise) {
    const p = posLieu(ardoise); const mat = new THREE.MeshStandardNodeMaterial({ roughness: 0.9 });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), mat); o.position.set(p.x, 1.75, p.z + 0.02); groupe.add(o);
    const cadre = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.03), bois); cadre.position.set(p.x, 1.75, p.z); groupe.add(cadre);
    majPanneaux.push(col => { mat.map?.dispose(); mat.map = panneau(ardoise[col].split(' / '), 'ardoise'); mat.needsUpdate = true; });
  }
  const affiches = d.lieux.find(l => l.Name === 'affiches');
  if (affiches) {
    const p = posLieu(affiches);
    pose(new THREE.CylinderGeometry(0.75, 0.75, 3.2, 20), new THREE.MeshStandardNodeMaterial({ color: 0x4d5a4a, roughness: 0.8 }), p.x, 1.6, p.z);
    pose(new THREE.ConeGeometry(0.95, 0.7, 20), new THREE.MeshStandardNodeMaterial({ color: 0x3c463a, roughness: 0.7 }), p.x, 3.55, p.z);
    const mat = new THREE.MeshStandardNodeMaterial({ roughness: 0.95, alphaTest: 0.5 });
    const faces = [0, 2.1, 4.2];
    for (const a of faces) { const o = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), mat); o.position.set(p.x + Math.sin(a) * 0.77, 1.7, p.z + Math.cos(a) * 0.77); o.rotation.y = a; groupe.add(o); }
    mursMeubles.push({ p: carre(p.x, p.z, 0.7, 0.7), y0: 0, y1: 3.2 });
    // Une texture par année, gardée : une archive se charge une fois.
    const parCol = Object.fromEntries((['Etat1939', 'Etat1941', 'Etat1942'] as const).map(col => [col, textureAffiche(d, affiches[col], col === 'Etat1939' ? 'affiche' : 'avis')]));
    for (const [col, { archive }] of Object.entries(parCol)) if (archive) for (const a of faces) {
      const normale = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
      lisibles.push({ an: col.slice(4), centre: new THREE.Vector3(p.x, 1.7, p.z).addScaledVector(normale, 0.78), normale, archive });
    }
    majPanneaux.push(col => { mat.map = parCol[col].tex; mat.needsUpdate = true; });
  }

  // Lumières
  const hemi = new THREE.HemisphereLight(0xcfe0f2, 0x8a8172, 1.0); groupe.add(hemi);
  const soleil = new THREE.DirectionalLight(0xffffff, 3); soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.06;
  const oc = soleil.shadow.camera; oc.left = oc.bottom = -75; oc.right = oc.top = 75; oc.near = 1; oc.far = 400;
  groupe.add(soleil, soleil.target);
  const bougnat = d.lieux.find(l => l.Name === 'bougnat_table3');
  if (bougnat) { const p = posLieu(bougnat); for (const dz of [-3.5, 3.5]) { const l = new THREE.PointLight(0xffd9a0, 14, 14, 1.6); l.position.set(p.x, 2.7, p.z + dz * 0); l.position.x += dz; groupe.add(l); } }
  const chambre = d.lieux.find(l => l.Name === 'chambre');
  if (chambre) { const p = posLieu(chambre); const l = new THREE.PointLight(0xffe2b8, 9, 10, 1.6); l.position.set(p.x, p.y + 2, p.z); groupe.add(l); }

  // Ciel : une grande sphère en dégradé, centrée sur le joueur
  const cZenith = uniform(new THREE.Color(0x6f9fd6)), cHorizon = uniform(new THREE.Color(0xdfe6e8));
  const matCiel = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, fog: false, depthWrite: false });
  matCiel.colorNode = mix(cHorizon, cZenith, smoothstep(0.0, 0.55, normalize(positionLocal).y));
  const ciel = new THREE.Mesh(new THREE.SphereGeometry(450, 24, 12), matCiel); ciel.renderOrder = -1; groupe.add(ciel);
  const brume = new THREE.Fog(0xdfe6e8, 40, 520);

  const dirSoleil = new THREE.Vector3(0.3, 0.8, 0.3); let moment = ''; let satJour = 1;
  const tous = [...q.murs, ...mursMeubles];
  return {
    groupe, affiches: lisibles,
    murs: (jour, ouverts) => tous.filter(m => present(m.g, jour) && !(m.g && ouverts.has(m.g))),
    reglerMoment(jour, phase) {
      if (moment === jour + phase) return; moment = jour + phase;
      for (const [g, objets] of parGroupe) for (const o of objets) o.visible = present(g, jour);
      decor.reglerAnnee(jour);
      const a = ambiance(jour, phase);
      const az = a.soleil[0] * Math.PI / 180, h = a.soleil[1] * Math.PI / 180; dirSoleil.set(Math.sin(az) * Math.cos(h), Math.sin(h), Math.cos(az) * Math.cos(h));
      soleil.color.set(a.couleur); soleil.intensity = a.force; hemi.intensity = a.ambiante; hemi.color.set(a.ciel).lerp(new THREE.Color(0xffffff), 0.55);
      cZenith.value.set(a.ciel); cHorizon.value.set(a.horizon); brume.color.set(a.horizon);
      saturation.value = satJour = a.saturation; mats.calfeutre.value = jour === '1939' ? 0 : 1;
      for (const maj of majPanneaux) maj(annee(jour));
      if (groupe.parent) (groupe.parent as THREE.Scene).fog = brume;
    },
    saturationJour: () => satJour,
    suivre(pos) {
      ciel.position.copy(pos);
      soleil.target.position.set(Math.round(pos.x / 4) * 4, 0, Math.round(pos.z / 4) * 4);
      soleil.position.copy(soleil.target.position).addScaledVector(dirSoleil, 200);
    },
  };
}
