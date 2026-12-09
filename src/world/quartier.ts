// Construit le quartier à partir de quartier.json (issu du relevé) et de lieux.csv, et règle l'ambiance du moment.
import * as THREE from 'three/webgpu';
import { float, mix, mx_fractal_noise_float, normalize, positionLocal, smoothstep, time, uniform, vec3 } from 'three/tsl';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import brut from './quartier.json';
import mobilier from './mobilier.json';   // café de SF5GASP (tools/convertir-mobilier.mjs)
import { dansPolygone, versPolygone, type Mur } from './collision';
import { construireDecor, posDecor } from './decor';
import { PROPS, declarerProps, defensePassive, piecesModele } from './modeles';
import { Afficheur, type Affiche } from './affiches';
import { estDevantureDuReleve } from './devantures';
import { construireImmeubles } from './immeubles';
import type { Donnees, Lieu } from '../game/donnees';
import { creerMateriaux } from './materiaux';
import { ecorce, feuillage, panneau, toileJute } from './textures';

interface Piece { k: string; g?: string; n?: string; m: number[] }
const q = brut as unknown as { pieces: Piece[]; murs: Mur[]; solChambre: { p: [number, number][]; y: number }; modeles: { n: string; m: number[] }[] };
/** Pièce du relevé dont le vrai modèle Unreal est exporté (data/props.csv, Name = nom du mesh) : on pose le modèle, pas la boîte. */
export const remplacee = (p: { n?: string }) => !!p.n && PROPS.has(p.n);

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
  /** Teinte d'étalonnage de l'année (multiplie l'image) : 1939 doré, 1941 froid et terne, 1942 pâle. */
  teinteJour(): [number, number, number];
  /** Toutes les affiches collées (archives) : on peut lire de près celles qui sont visibles. */
  affiches: Affiche[];
}

// Groupes de pièces présents seulement certains jours.
const PRESENCE: Record<string, string[]> = { controle41: ['1941', '1941b', '1942', 'fin'], barrage: ['1942', 'fin'] };
const present = (g: string | undefined, jour: string) => !g || !PRESENCE[g] || PRESENCE[g].includes(jour);
const annee = (jour: string) => (jour === '1939' ? 'Etat1939' : jour.startsWith('1941') ? 'Etat1941' : 'Etat1942') as 'Etat1939' | 'Etat1941' | 'Etat1942';

// Ambiances. soleil : [azimut, hauteur] en degrés. La saturation baisse avec les années (photo documentaire).
interface Ambiance { soleil: [number, number]; couleur: number; force: number; ciel: number; horizon: number; ambiante: number; saturation: number; env?: number }
const JOURS: Record<string, { couleur: number; force: number; ciel: number; horizon: number; saturation: number }> = {
  '1939': { couleur: 0xfff0d2, force: 3.4, ciel: 0x6f9fd6, horizon: 0xdfe6e8, saturation: 1.0 },
  '1941': { couleur: 0xf3ead9, force: 3.0, ciel: 0x8a9bb0, horizon: 0xd9d9d2, saturation: 0.62 },
  '1942': { couleur: 0xfdf4e2, force: 3.1, ciel: 0x7fa3cf, horizon: 0xe2e6e2, saturation: 0.78 },
};
function ambiance(jour: string, phase: string): Ambiance {
  const j = JOURS[jour === '1941b' ? '1941' : jour === 'fin' ? '1942' : jour];
  if (phase === 'retour') return { ...j, soleil: [-70, 9], couleur: 0xffa35a, force: j.force * 0.85, ciel: 0x4f6690, horizon: 0xf0b07a, ambiante: 0.7, env: 0.3 };   // soir, avant le couvre-feu : soleil rasant orangé, ciel plus sombre
  if (phase === 'journee' || phase === 'fin') return { ...j, soleil: [25, 58], ambiante: 1.0 };
  return { ...j, soleil: [110, 30], ambiante: 0.9 };                                                                                    // matin
}

/** Blocs bas du relevé posés dans la chambre (le lit en volume gris) : remplacés par les meubles de decor.csv. */
function meubleDuReleve(p: Piece): boolean {
  if (p.k !== 'chambre') return false;
  const m = new THREE.Matrix4().fromArray(p.m), b = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(), new THREE.Vector3(1, 1, 1)).applyMatrix4(m);
  return b.min.y > q.solChambre.y - 0.2 && b.max.y < q.solChambre.y + 1.3 && b.max.y - b.min.y > 0.5 && dansPolygone(q.solChambre.p, m.elements[12], m.elements[14]);
}

export function construireQuartier(d: Donnees, saturation: { value: number }): Quartier {
  declarerProps(d.props);
  const groupe = new THREE.Group();
  const xs = q.solChambre.p.map(c => c[0]), zs = q.solChambre.p.map(c => c[1]);
  const mats = creerMateriaux(q.solChambre.y, [Math.min(...xs) + 1.5, Math.min(...zs), Math.max(...xs) - 1, 31]);
  const boite = new THREE.BoxGeometry(1, 1, 1);
  const parCle = new Map<string, Piece[]>();
  // Immeubles Hero de SF5GASP (mobilier.json, emprises) : là où ils sont posés, le bâti dessiné du relevé disparaît.
  const emprises = (mobilier as unknown as { emprises: { p: [number, number][]; y1: number }[] }).emprises;
  const sousHero = (x: number, z: number, marge = 0.4) => emprises.some(e => versPolygone(e.p, x, z).d < marge);
  const BATI = new Set(['immeuble', 'fenetre', 'toit', 'garde', 'bati', 'gouttiere', 'fond', 'porte', 'devanture']);
  for (const p of q.pieces) { if (p.k === 'feuillage' || p.k === 'tronc' || p.k === 'sacs' || p.k === 'reverbere' || p.k === 'lanterne' ||   // réverbères du relevé : candélabres du pack (decor.csv)
       estDevantureDuReleve(p) || remplacee(p)) continue;
    if (BATI.has(p.k) && sousHero(p.m[12], p.m[14])) continue; if (meubleDuReleve(p)) continue;
    if (p.k === 'toit' && p.m[13] < 3) continue;   // « toits » au ras du sol du relevé (appentis de blockout) : de grands plans de zinc inclinés contre les murs de la cour
 const hautBox = Math.max(Math.abs(p.m[1]), Math.abs(p.m[5]), Math.abs(p.m[9]));   // hauteur de la boîte (axe vertical quel qu'il soit)
    const c = `${p.k === 'bati' && hautBox < 4.5 ? 'cloture' : p.k}|${p.g ?? ''}`; (parCle.get(c) ?? parCle.set(c, []).get(c)!).push(p); }
  const parGroupe = new Map<string, THREE.Object3D[]>();
  // Vrais modèles de la map d'Eloi (pack Paris exporté), à la transformation exacte du relevé ; collisions inchangées (murs du relevé).
  { const parNom = new Map<string, THREE.Matrix4[]>();
    // Fenêtre de rez-de-chaussée Hero là où le jeu pose une porte (decor.csv, devanture : chez Minot) : la porte l'emporte.
    const portes = d.decor.filter(l => l.Objet === 'devanture').map(l => [l.Y / 100, -l.X / 100]);
    const ruesHero = (mobilier as { rue: { n: string; m: number[] }[] }).rue.filter(o => !(o.m[13] < 2.5 && /RDC|BriseBise|TrappeCave|Soupirail|ArretVolet/.test(o.n) && portes.some(([x, z]) => Math.hypot(o.m[12] - x, o.m[14] - z) < 1.1)));
    // Tables et chaises de SF5GASP qui tomberaient sur une table de jeu (lieux.csv, Type table) : on garde celles du jeu, où l'on s'assoit.
    const tablesJeu = d.lieux.filter(l => l.Type === 'table').map(l => [l.Y / 100, -l.X / 100]);
    const tousCafe = (mobilier as { cafe: { n: string; m: number[] }[] }).cafe;
    const tablesSf5 = tousCafe.filter(o => /Table_01/.test(o.n)).map(o => [o.m[12], o.m[14]]);
    const cafeSf5 = tousCafe.filter(o => !(/Table_01|WickerChair|Wooden_Chair/.test(o.n) && tablesJeu.some(([x, z]) => Math.hypot(o.m[12] - x, o.m[14] - z) < 1.5))
      && !(/WickerChair|Wooden_Chair/.test(o.n) && tablesSf5.some(([x, z]) => Math.hypot(o.m[12] - x, o.m[14] - z) < 0.4)));   // chaise rangée sous une table, coincée
    // Dans la cour d'immeuble : ni devanture, ni encadrement de porte, ni store de boutique venus du relevé.
    const lc = d.lieux.find(l => l.Name === 'cour'), dansCour = (x: number, z: number) => !!lc && Math.hypot(x - lc.Y / 100, z + lc.X / 100) < 10.5;
    for (const o of [...q.modeles.filter(o => !sousHero(o.m[12], o.m[14], 0.2) && !(dansCour(o.m[12], o.m[14]) && /Shopfront|RestaurantFront|Door|WindowUmbrella|SignBoard|Combined_72913C9C/.test(o.n))), ...cafeSf5, ...ruesHero]) if (PROPS.has(o.n)) (parNom.get(o.n) ?? parNom.set(o.n, []).get(o.n)!).push(new THREE.Matrix4().fromArray(o.m));
    // Modèles répétés moins de 60 fois (immeubles Hero, détails de façade, mobilier du café) : fusionnés par matériau et par carré de 24 m,
    // pour dessiner quelques centaines d'objets au lieu de plus d'un millier (le jeu ramait). Les autres restent instanciés.
    type Lot = { geos: THREE.BufferGeometry[]; mat: THREE.Material; ombre: boolean };
    const lots = new Map<string, Lot>(); const CARRE = 24;
    const signature = (g: THREE.BufferGeometry) => Object.keys(g.attributes).sort().join(',') + (g.index ? '|i' : '|n');
    void Promise.all([...parNom].map(([n, liste]) => piecesModele(PROPS.get(n)!).then(pcs => { for (const pc of pcs ?? []) {
      // Enduit des immeubles Hero de SF5GASP : l'enduit patiné du jeu, projeté dans le monde (le matériau d'Unreal est procédural).
      const mat = (pc.mat as THREE.Material).name === 'MI_HER_Enduit' ? mats.parGenre.immeuble : pc.mat;
      if (liste.length <= 60 && pc.geo.attributes.position.count * liste.length < 400000) {
        for (const m of liste) { const cle = `${mat.uuid}|${signature(pc.geo)}|${Math.floor(m.elements[12] / CARRE)},${Math.floor(m.elements[14] / CARRE)}|${pc.role !== 'verre'}`;
          const lot = lots.get(cle) ?? lots.set(cle, { geos: [], mat, ombre: pc.role !== 'verre' }).get(cle)!; lot.geos.push(pc.geo.clone().applyMatrix4(m)); }
        continue;
      }
      const im = new THREE.InstancedMesh(pc.geo, mat, liste.length); liste.forEach((m, i) => im.setMatrixAt(i, m));
      im.instanceMatrix.needsUpdate = true; im.castShadow = pc.role !== 'verre'; im.receiveShadow = true; im.computeBoundingSphere(); groupe.add(im);   // découpé hors champ (sphère de tous ses exemplaires)
    } }))).then(() => { for (const lot of lots.values()) {
      const g = lot.geos.length === 1 ? lot.geos[0] : mergeGeometries(lot.geos); if (!g) { console.warn('Fusion impossible', lot.mat.name); continue; }
      const me = new THREE.Mesh(g, lot.mat); me.castShadow = lot.ombre; me.receiveShadow = true; me.matrixAutoUpdate = false; groupe.add(me);
    } }); }
  const m4 = new THREE.Matrix4();
  for (const [cle, pieces] of parCle) {
    const [k, g] = cle.split('|');
    const mesh = new THREE.InstancedMesh(boite, mats.parGenre[k] ?? mats.parGenre.immeuble, pieces.length);
    pieces.forEach((p, i) => mesh.setMatrixAt(i, m4.fromArray(p.m)));
    mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); mesh.castShadow = k !== 'vitre'; mesh.receiveShadow = true;
    groupe.add(mesh);
    if (g) (parGroupe.get(g) ?? parGroupe.set(g, []).get(g)!).push(mesh);
  }
  // Sacs de sable des contrôles : chaque bloc du relevé devient un muret de sacs empilés en quinconce.
  {
    const parG = new Map<string, THREE.BufferGeometry[]>(); let s = 3; const h = () => { const v = Math.sin(s++ * 12.9898) * 43758.5453; return v - Math.floor(v); };
    const sac = new THREE.SphereGeometry(1, 10, 7); { const p = sac.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, Math.sign(p.getX(i)) * Math.abs(p.getX(i)) ** 0.55, Math.sign(p.getY(i)) * Math.abs(p.getY(i)) ** 0.7, Math.sign(p.getZ(i)) * Math.abs(p.getZ(i)) ** 0.6); sac.computeVertexNormals(); }
    for (const p of q.pieces) if (p.k === 'sacs') {
      const m = new THREE.Matrix4().fromArray(p.m); const cols = [0, 1, 2].map(i => new THREE.Vector3().setFromMatrixColumn(m, i));
      const iH = cols.reduce((a, c, i) => (Math.abs(c.y) > Math.abs(cols[a].y) ? i : a), 0); const hz = cols.filter((_, i) => i !== iH).sort((a, b) => b.length() - a.length());
      const L = hz[0].length(), E = hz[1].length(), Ht = cols[iH].length(), dir = hz[0].clone().normalize(), nrm = hz[1].clone().normalize();
      const c = new THREE.Vector3().setFromMatrixPosition(m); const y0 = c.y - Ht / 2, ry = Math.atan2(-dir.z, dir.x);
      if (L < 0.9) continue;                                   // bloc étroit et haut : ferait une colonne de sacs, pas un muret
      const Hm = Math.min(Ht, L < 2 ? 0.6 : 0.95);             // muret : 3 à 5 rangs, jamais plus haut que la poitrine
      const rangs = Math.max(1, Math.round(Hm / 0.19)), prof = Math.max(1, Math.round(E / 0.34)), l = parG.get(p.g ?? '') ?? parG.set(p.g ?? '', []).get(p.g ?? '')!;
      for (let r = 0; r < rangs; r++) { const n = Math.max(1, Math.round(L / 0.62)) - (r % 2); for (let i = 0; i < n; i++) for (let k = 0; k < prof; k++) {
        const t = (i + 0.5) / n - 0.5, e = prof > 1 ? (k + 0.5) / prof - 0.5 : 0;
        const pos = c.clone().setY(y0 + (r + 0.5) * Hm / rangs).addScaledVector(dir, t * (L - (r % 2) * 0.3)).addScaledVector(nrm, e * E);
        if (pos.x > -23.8 && pos.x < -6.35 && pos.z > 7.7 && pos.z < 17.8) continue;   // le bloc du relevé mord sur le café : pas de sacs à l'intérieur
        const g = sac.clone(); g.applyMatrix4(new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler((h() - 0.5) * 0.12, ry + (h() - 0.5) * 0.25, (h() - 0.5) * 0.1)), new THREE.Vector3(0.33 + h() * 0.03, Hm / rangs * 0.62, Math.min(0.2, E / prof * 0.6))));
        l.push(g);
      } }
    }
    const jute = new THREE.MeshStandardNodeMaterial({ map: toileJute(), roughness: 1 });
    for (const [g, geos] of parG) { const o = new THREE.Mesh(mergeGeometries(geos, false)!, jute); o.castShadow = o.receiveShadow = true; groupe.add(o); if (g) (parGroupe.get(g) ?? parGroupe.set(g, []).get(g)!).push(o); }
  }
  // La butte : le sol s'arrête au bord, Paris est en contrebas
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(320, 137), mats.sol); sol.rotation.x = -Math.PI / 2; sol.position.set(10, 0, 51.5); sol.receiveShadow = true; groupe.add(sol);
  const talus = new THREE.Mesh(new THREE.BoxGeometry(320, 40, 137), mats.parGenre.bati); talus.position.set(10, -20.02, 51.5); groupe.add(talus);
  {
    const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0); const villes: THREE.Matrix4[] = [], combles: THREE.Matrix4[] = [], souches: THREE.Matrix4[] = []; let k = 1;
    const h = () => { const s = Math.sin(k++ * 91.7) * 43758.5; return s - Math.floor(s); };
    for (let x = -480; x <= 500; x += 24) for (let z = -460; z <= 500; z += 24) {
      if (Math.abs(x - 10) < 175 && z > -40 && z < 135) continue;
      if (h() < 0.12) continue;                                   // rues et places
      const l = 10 + h() * 12, p = 9 + h() * 10, ht = 12 + h() * 16, tourne = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (h() - 0.5) * 1.2);
      const px = x + (h() - 0.5) * 5, pz = z + (h() - 0.5) * 5;
      villes.push(new THREE.Matrix4().compose(new THREE.Vector3(px, -38, pz), tourne, new THREE.Vector3(l, ht, p)));
      // Comble brisé en zinc (toit à la Mansart) et deux souches de cheminées par pâté de maisons.
      const hc = 2.6 + h() * 1.4; combles.push(new THREE.Matrix4().compose(new THREE.Vector3(px, -38 + ht, pz), tourne, new THREE.Vector3(l, hc, p)));
      for (let c = 0; c < 2; c++) souches.push(new THREE.Matrix4().compose(new THREE.Vector3(px + (h() - 0.5) * l * 0.6, -38 + ht + hc - 0.4, pz + (h() - 0.5) * p * 0.6), new THREE.Quaternion(), new THREE.Vector3(1.6 + h() * 2.4, 2.2, 0.8)));
    }
    const pose = (g: THREE.BufferGeometry, m: THREE.Material, l: THREE.Matrix4[]) => { const im = new THREE.InstancedMesh(g, m, l.length); l.forEach((x, i) => im.setMatrixAt(i, x)); im.computeBoundingSphere(); groupe.add(im); };
    const comble = new THREE.CylinderGeometry(0.5, Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0);   // tronc de pyramide de base 1 × 1
    pose(comble, new THREE.MeshStandardNodeMaterial({ color: 0x77828c, roughness: 0.45, metalness: 0.35, flatShading: true }), combles);
    pose(geo, new THREE.MeshStandardNodeMaterial({ color: 0x9a6a55, roughness: 0.9 }), souches);
    const ville = new THREE.InstancedMesh(geo, mats.parGenre.bati, villes.length); villes.forEach((m, i) => ville.setMatrixAt(i, m)); ville.frustumCulled = false; groupe.add(ville);
  }

  // Arbres (platanes) : tronc à écorce en plaques, trois maîtresses branches, feuillage en cartes. Couleurs de sommets :
  // l'intérieur et le dessous sont sombres, le dessus pris par la lumière. Tout est fusionné : trois maillages en tout.
  {
    const feuilles: THREE.BufferGeometry[] = [], cartes: THREE.BufferGeometry[] = [], bois: THREE.BufferGeometry[] = []; const pieds: THREE.Matrix4[] = []; let s = 7;
    const h = () => { const v = Math.sin(s++ * 78.233) * 43758.5453; return v - Math.floor(v); };
    const vert = [new THREE.Color(0xf2f6e4), new THREE.Color(0xffffff), new THREE.Color(0xe4ecd6)];   // nuance par arbre, le vert vient de la texture
    const tige = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) => {
      const d = b.clone().sub(a); const g = new THREE.CylinderGeometry(r1, r0, d.length(), 7);
      g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
      bois.push(g.toNonIndexed());
    };
    // Platanes du relevé, plus ceux ajoutés dans decor.csv (Objet « arbre »)
    const cour = d.lieux.find(l => l.Name === 'cour');   // pas de platane municipal dans une cour d'immeuble
    // Un platane du relevé pris dans un bâtiment (à moins d'1 m d'une façade) n'est pas planté.
    const grands = q.murs.filter(m => m.y0 < 1.2 && m.y1 > 2 && Math.max(Math.max(...m.p.map(v => v[0])) - Math.min(...m.p.map(v => v[0])), Math.max(...m.p.map(v => v[1])) - Math.min(...m.p.map(v => v[1]))) > 1.6);
    const contreMur = (x: number, z: number) => grands.some(m => dansPolygone(m.p, x, z) || m.p.some((a, i) => { const b = m.p[(i + 1) % m.p.length]; const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz) < 1; }));
    const troncs = [...q.pieces.filter(p => p.k === 'tronc').map(p => [p.m[12], p.m[14]]).filter(([x, z]) => !contreMur(x, z) && !(cour && Math.hypot(x - cour.Y / 100, z + cour.X / 100) < 7)), ...d.decor.filter(l => l.Objet === 'arbre').map(l => [l.Y / 100, -l.X / 100])];
    for (const [x, z] of troncs) { const base = new THREE.Vector3(x, 0, z), fourche = new THREE.Vector3(x, 3.3, z);
      tige(base, fourche, 0.24, 0.17);
      pieds.push(new THREE.Matrix4().makeTranslation(x, 0.012, z));
      const teinte = vert[Math.floor(h() * vert.length)];
      for (let k = 0; k < 3; k++) {
        const a = k * 2.1 + h(); const bout = new THREE.Vector3(x + Math.cos(a) * 1.3, 4.6 + h() * 0.6, z + Math.sin(a) * 1.3); tige(fourche, bout, 0.13, 0.06);
      }
      // Feuillage : des cartes (petits plans texturés de feuilles) autour de quelques touffes. Les normales pointent
      // depuis le cœur de la couronne : la lumière modèle l'arbre entier, pas chaque carte.
      const coeur = new THREE.Vector3(x, 5.3, z);
      { const noyau = new THREE.IcosahedronGeometry(0.95, 2); noyau.scale(1.1, 0.75, 1.1); noyau.translate(x, 5.4, z); const n = noyau.attributes.position.count; const cols = new Float32Array(n * 3); for (let i = 0; i < n; i++) cols.set([teinte.r * 0.11, teinte.g * 0.16, teinte.b * 0.07], i * 3); noyau.setAttribute('color', new THREE.BufferAttribute(cols, 3)); noyau.computeVertexNormals(); feuilles.push(noyau); }
      for (let k = 0; k < 15; k++) {
        const a = h() * Math.PI * 2, r = Math.sqrt(h()) * 2.0, y = 4.5 + h() * 2.0 - r * 0.3, R = 0.7 + h() * 0.6;
        const cx = x + Math.cos(a) * r, cz = z + Math.sin(a) * r;
        for (let j = 0; j < 12; j++) {
          const dir = new THREE.Vector3(h() - 0.5, h() - 0.5, h() - 0.5).normalize(); const c0 = new THREE.Vector3(cx, y, cz).addScaledVector(dir, R * (0.5 + h() * 0.5));
          const t = 1.0 + h() * 0.7; const g = new THREE.PlaneGeometry(t, t).toNonIndexed();
          g.applyMatrix4(new THREE.Matrix4().compose(c0, new THREE.Quaternion().setFromEuler(new THREE.Euler(h() * 6.28, h() * 6.28, h() * 6.28)), new THREE.Vector3(1, 1, 1)));
          const pos = g.attributes.position, nor = g.attributes.normal, cols = new Float32Array(pos.count * 3); const n = new THREE.Vector3(), c = new THREE.Color();
          for (let i = 0; i < pos.count; i++) {
            n.set(pos.getX(i), pos.getY(i), pos.getZ(i)).sub(coeur).normalize(); n.y += 0.35; n.normalize(); nor.setXYZ(i, n.x, n.y, n.z);
            const dehors = Math.min(1, c0.distanceTo(coeur) / 2.6), haut = Math.min(1, Math.max(0, (pos.getY(i) - 3.8) / 3.2));
            c.copy(teinte).multiplyScalar((0.5 + 0.6 * haut) * (0.6 + 0.5 * dehors) * (0.92 + h() * 0.16)); cols.set([c.r, c.g, c.b], i * 3);
          }
          g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); cartes.push(g);
        }
      }
    }
    // Grille de fonte au pied de chaque arbre (pack Paris).
    const grille = PROPS.get('grille_arbre');
    if (grille && pieds.length) piecesModele(grille).then(pieces => { for (const pc of pieces ?? []) { const im = new THREE.InstancedMesh(pc.geo, pc.mat, pieds.length); pieds.forEach((m, i) => im.setMatrixAt(i, m)); im.receiveShadow = true; im.frustumCulled = false; groupe.add(im); } });
    if (cartes.length) {
      const matF = new THREE.MeshStandardNodeMaterial({ map: feuillage(), vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 });
      const f = new THREE.Mesh(mergeGeometries(cartes, false)!, matF); f.castShadow = f.receiveShadow = true; groupe.add(f);
      const noyaux = new THREE.Mesh(mergeGeometries(feuilles.map(g => { g.deleteAttribute('uv'); return g; }), false)!, new THREE.MeshStandardNodeMaterial({ vertexColors: true, roughness: 1 })); noyaux.castShadow = true; groupe.add(noyaux);
      const b = new THREE.Mesh(mergeGeometries(bois, false)!, new THREE.MeshStandardNodeMaterial({ map: ecorce(), roughness: 0.9 })); b.castShadow = b.receiveShadow = true; groupe.add(b);
    }
  }

  // Décor : café, objets de decor.csv, détails de façade
  const mursMeubles: Mur[] = emprises.map(e => ({ p: e.p, y0: -1, y1: e.y1 }));   // immeubles Hero : leur volume bloque le passage
  const carre = (x: number, z: number, dx: number, dz: number): [number, number][] => [[x - dx, z - dz], [x + dx, z - dz], [x + dx, z + dz], [x - dx, z + dz]];
  const pose = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; groupe.add(o); return o; };
  const bois = new THREE.MeshStandardNodeMaterial({ color: 0x4a3626, roughness: 0.6 });
  // Murs du relevé dont un immeuble Hero a pris la place (plus de la moitié de leur emprise dessous) : leurs pièces ne sont
  // plus dessinées, donc ni collision ni boutique ou trottoir posés le long (sinon un mur invisible au milieu de la rue).
  const dedans = (p: [number, number][], x: number, z: number) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < p[j][0] + (p[i][0] - p[j][0]) * (z - p[j][1]) / (p[i][1] - p[j][1])) c = !c; return c; };   // quel que soit le sens du polygone
  const dansHero = (x: number, z: number) => emprises.some(e => dedans(e.p, x, z));
  const remplaceParHero = (m: Mur) => {
    if (m.g || m.y1 < 2.8) return false;
    const xs = m.p.map(v => v[0]), zs = m.p.map(v => v[1]); let n = 0, dessous = 0;
    for (let x = Math.min(...xs) + 0.25; x < Math.max(...xs); x += 0.5) for (let z = Math.min(...zs) + 0.25; z < Math.max(...zs); z += 0.5) if (dedans(m.p, x, z)) { n++; if (dansHero(x, z)) dessous++; }
    return n > 0 && dessous / n > 0.5;
  };
  const mursReleve = q.murs.filter(m => !remplaceParHero(m));
  const mursSol = mursReleve.filter(m => m.y0 < 1.2 && m.y1 > 0.4);
  const estLibre = (x: number, z: number) => !mursSol.some(m => { const xs = m.p.map(v => v[0]), zs = m.p.map(v => v[1]); return x >= Math.min(...xs) && x <= Math.max(...xs) && z >= Math.min(...zs) && z <= Math.max(...zs) && dansPolygone(m.p, x, z); });
  const afficheur = new Afficheur(d); groupe.add(afficheur.groupe);
  const decor = construireDecor(d, q.pieces, estLibre, afficheur, mursSol, (x, z) => sousHero(x, z, 1.2)); groupe.add(decor.groupe); mursMeubles.push(...decor.murs);
  const immeubles = construireImmeubles(d); groupe.add(immeubles.groupe); mursMeubles.push(...immeubles.murs);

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
    // Colonne d'Unreal si props.csv la donne (fût à 0,41 m de rayon avant l'échelle), sinon colonne simple.
    const morris = PROPS.get('colonne_morris');
    const rayon = morris ? 0.41 * (Number(morris.Echelle) || 1) + 0.012 : 0.765, largeur = morris ? 0.8 : 0.95;
    if (morris) {
      const g = new THREE.Group(); g.position.set(p.x, 0, p.z); groupe.add(g);
      piecesModele(morris).then(pieces => { for (const pc of pieces ?? []) { const o = new THREE.Mesh(pc.geo, pc.mat); o.castShadow = o.receiveShadow = true; g.add(o); } });
    } else {
      pose(new THREE.CylinderGeometry(0.75, 0.75, 3.2, 20), new THREE.MeshStandardNodeMaterial({ color: 0x4d5a4a, roughness: 0.8 }), p.x, 1.6, p.z);
      pose(new THREE.ConeGeometry(0.95, 0.7, 20), new THREE.MeshStandardNodeMaterial({ color: 0x3c463a, roughness: 0.7 }), p.x, 3.55, p.z);
    }
    mursMeubles.push({ p: carre(p.x, p.z, rayon, rayon), y0: 0, y1: 3.2 });
    // Trois affiches enroulées ; dans lieux.csv, une par face séparée par « | », année par année.
    for (const [k, a] of [Math.PI / 2, Math.PI, -Math.PI / 2].entries()) {          // est (la place), sud, ouest : pas contre le mur
      const face = (v: string) => v.split(/\s*\|\s*/)[k] ?? '';
      afficheur.enrouler(p.x, 1.75, p.z, rayon, a, largeur, { 1939: face(affiches.Etat1939), 1941: face(affiches.Etat1941), 1942: face(affiches.Etat1942) });
    }
  }

  // Lumières
  const hemi = new THREE.HemisphereLight(0xcfe0f2, 0x8a8172, 1.0); groupe.add(hemi);
  const soleil = new THREE.DirectionalLight(0xffffff, 3); soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.06;
  const oc = soleil.shadow.camera; oc.left = oc.bottom = -45; oc.right = oc.top = 45;   // ombres sur 90 m autour de Suzanne : moins d'objets dans la passe d'ombre oc.near = 1; oc.far = 400;
  soleil.shadow.autoUpdate = false; let imagesOmbre = 0, momentOmbre = '';
  groupe.add(soleil, soleil.target);
  const bougnat = d.lieux.find(l => l.Name === 'bougnat_table3');
  if (bougnat) { const p = posLieu(bougnat); for (const dz of [-3.5, 3.5]) { const l = new THREE.PointLight(0xffd9a0, 14, 14, 1.6); l.position.set(p.x, 2.7, p.z + dz * 0); l.position.x += dz; groupe.add(l); } }
  // Doublage de la chambre (decor.csv, Objet « doublage ») : cloisons tapissées devant le dos de la façade du relevé,
  // avec l'embrasure des fenêtres. Largeur × Hauteur en m, posées depuis le bas.
  for (const l of d.decor) if (l.Objet === 'doublage') {
    const p = posDecor(l); const b = new THREE.Mesh(new THREE.BoxGeometry(l.Largeur, l.Hauteur, 0.05), mats.parGenre.chambre);
    b.position.set(p.x, p.y + l.Hauteur / 2, p.z); b.rotation.y = p.ry; b.receiveShadow = true; groupe.add(b);
  }
  // Murs pleins (decor.csv, Objet « mur ») : enduit des immeubles, Largeur × Hauteur en m, 30 cm d'épaisseur, avec collision.
  // Bouchent les trous du relevé (cour fermée).
  for (const l of d.decor) if (l.Objet === 'mur') {
    const p = posDecor(l); const b = new THREE.Mesh(new THREE.BoxGeometry(l.Largeur, l.Hauteur, 0.3), mats.parGenre.immeuble);
    b.position.set(p.x, p.y + l.Hauteur / 2, p.z); b.rotation.y = p.ry; b.castShadow = b.receiveShadow = true; groupe.add(b);
    const c = Math.cos(p.ry), sn = Math.sin(p.ry), coin = (u: number, w: number): [number, number] => [p.x + c * u + sn * w, p.z - sn * u + c * w];
    mursMeubles.push({ p: [coin(-l.Largeur / 2, -0.15), coin(l.Largeur / 2, -0.15), coin(l.Largeur / 2, 0.15), coin(-l.Largeur / 2, 0.15)], y0: p.y, y1: p.y + l.Hauteur });
  }
  const chambre = d.lieux.find(l => l.Name === 'chambre');
  if (chambre) { const p = posLieu(chambre); const l = new THREE.PointLight(0xffe2b8, 9, 10, 1.6); l.position.set(p.x, p.y + 2, p.z); groupe.add(l); }

  // Ciel : une grande sphère en dégradé, centrée sur le joueur
  const cZenith = uniform(new THREE.Color(0x6f9fd6)), cHorizon = uniform(new THREE.Color(0xdfe6e8)), cNuages = uniform(0.7);
  const matCiel = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, fog: false, depthWrite: false });
  // Nuages : bruit fractal projeté sur un plafond, qui dérive lentement ; ils s'effacent vers l'horizon.
  const dir = normalize(positionLocal); const plafond = dir.xz.div(dir.y.max(0.06)).mul(0.9);
  const bruit = mx_fractal_noise_float(vec3(plafond.x.add(time.mul(0.004)), plafond.y, float(0.3)), 4, 2.0, 0.5);
  const nuages = smoothstep(0.05, 0.45, bruit).mul(smoothstep(0.03, 0.25, dir.y)).mul(cNuages);
  matCiel.colorNode = mix(mix(cHorizon, cZenith, smoothstep(0.0, 0.55, dir.y)), cHorizon.mul(1.04), nuages.mul(0.85));
  const ciel = new THREE.Mesh(new THREE.SphereGeometry(450, 24, 12), matCiel); ciel.renderOrder = -1; groupe.add(ciel);
  const brume = new THREE.Fog(0xdfe6e8, 40, 520);

  const dirSoleil = new THREE.Vector3(0.3, 0.8, 0.3); let moment = ''; let satJour = 1; let teinteJ: [number, number, number] = [1, 1, 1];
  const tous = [...mursReleve, ...mursMeubles];
  return {
    groupe, affiches: afficheur.liste,
    murs: (jour, ouverts) => tous.filter(m => present(m.g, jour) && !(m.g && ouverts.has(m.g))),
    reglerMoment(jour, phase) {
      if (moment === jour + phase) return; moment = jour + phase;
      for (const [g, objets] of parGroupe) for (const o of objets) o.visible = present(g, jour);
      decor.reglerAnnee(jour); afficheur.regler(jour);
      const a = ambiance(jour, phase);
      const az = a.soleil[0] * Math.PI / 180, h = a.soleil[1] * Math.PI / 180; dirSoleil.set(Math.sin(az) * Math.cos(h), Math.sin(h), Math.cos(az) * Math.cos(h));
      soleil.color.set(a.couleur); soleil.intensity = a.force; hemi.intensity = a.ambiante * 0.4; hemi.color.set(a.ciel).lerp(new THREE.Color(0xffffff), 0.55);
      cZenith.value.set(a.ciel); cHorizon.value.set(a.horizon); brume.color.set(a.horizon); cNuages.value = jour === '1939' ? 0.45 : 0.8;
      saturation.value = satJour = a.saturation;
      teinteJ = jour === '1939' ? [1.03, 1.0, 0.95] : jour.startsWith('1941') ? [0.95, 0.98, 1.04] : [1.02, 1.02, 1.0]; mats.calfeutre.value = jour === '1939' ? 0 : 1; immeubles.calfeutrer(jour !== '1939'); defensePassive(jour !== '1939');
      for (const maj of majPanneaux) maj(annee(jour));
      if (groupe.parent) { const sc = groupe.parent as THREE.Scene; sc.fog = brume; sc.environmentIntensity = a.env ?? 0.75; }
    },
    saturationJour: () => satJour,
    teinteJour: () => teinteJ,
    suivre(pos) {
      immeubles.suivre(pos.x, pos.z);
      ciel.position.copy(pos);
      const tx = Math.round(pos.x / 4) * 4, tz = Math.round(pos.z / 4) * 4;
      // Carte d'ombre recalculée seulement quand elle doit changer (Suzanne a fait 4 m, le moment a changé) et quatre fois
      // par seconde pour les gens qui marchent : la passe d'ombre coûtait les deux tiers des dessins de chaque image.
      imagesOmbre++;
      if (tx !== soleil.target.position.x || tz !== soleil.target.position.z || moment !== momentOmbre || imagesOmbre >= 15) { soleil.shadow.needsUpdate = true; imagesOmbre = 0; momentOmbre = moment; }
      soleil.target.position.set(tx, 0, tz);
      soleil.position.copy(soleil.target.position).addScaledVector(dirSoleil, 200);
    },
  };
}
