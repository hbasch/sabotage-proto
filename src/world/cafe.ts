// Intérieur du Bougnat : comptoir en zinc, arrière-bar, lambris, coin épicerie, banquette, poêle, lampes.
// La salle vient du relevé (convertir-releve.mjs) : x de -23 à -7, z de 8,5 à 17, 3,2 m sous plafond (mètres, repère du jeu).
// Les tables et le comptoir suivent lieux.csv (Type table, comptoir).
import * as THREE from 'three/webgpu';
import { abs, normalWorld, positionWorld, select, texture, vec2 } from 'three/tsl';
import type { Donnees } from '../game/donnees';
import type { Poseur } from './props';
import { PROPS } from './modeles';
import mobilier from './mobilier.json';
import type { Mur } from './collision';

const X0 = -23, X1 = -7, Z0 = 8.5, Z1 = 17, H = 3.2;
const carre = (x: number, z: number, dx: number, dz: number): [number, number][] => [[x - dx, z - dz], [x + dx, z - dz], [x + dx, z + dz], [x - dx, z + dz]];

export function construireCafe(d: Donnees, mats: Record<string, THREE.Material>, poseur: Poseur) {
  const g = new THREE.Group(); g.name = 'cafe'; const murs: Mur[] = [];
  // Le café de SF5GASP (mobilier.json) apporte comptoir, lambris, banquettes et vaisselle : on ne les dessine plus ici.
  const sf5 = PROPS.has('sm_Counter_01_06');
  // Bois et marbre des boîtes du café projetés dans le monde : un panneau de 16 m n'étire plus le grain d'une seule image.
  const uvMonde = select(abs(normalWorld.y).greaterThan(0.6), positionWorld.xz,
    select(abs(normalWorld.x).greaterThan(abs(normalWorld.z)), vec2(positionWorld.z, positionWorld.y), vec2(positionWorld.x, positionWorld.y))).div(0.7);
  const projete = new Map<string, THREE.Material>();
  const matBoite = (n: string) => {
    const m = mats[n] as THREE.MeshStandardNodeMaterial; if (!m?.map || !['bois', 'bois_fonce', 'bois_clair', 'marbre'].includes(n)) return mats[n];
    if (!projete.has(n)) { const c = m.clone(); (c as unknown as { colorNode: unknown }).colorNode = texture(m.map, uvMonde); projete.set(n, c); }
    return projete.get(n)!;
  };
  const boite = (w: number, h: number, p: number, x: number, y: number, z: number, mat: string, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, p), matBoite(mat)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const lieu = (n: string) => { const l = d.lieux.find(x => x.Name === n); return l ? { x: l.Y / 100, z: -l.X / 100 } : null; };

  // Lambris : panneaux de bois jusqu'à 1,1 m, avec une cimaise ; sauf la porte et la vitrine (façade est).
  const lambris = (x0: number, z0: number, x1: number, z1: number) => {
    const long = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(z1 - z0, x1 - x0) * -1; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (sf5) return;
    if (PROPS.has('lambris_panneau')) {           // lambris à lames du pack Paris (3,01 m × 1,30 m), étiré juste ce qu'il faut
      const n = Math.max(1, Math.round(long / 3.01)), s = long / (n * 3.01);
      const versSalle = Math.sin(ry) * ((X0 + X1) / 2 - cx) + Math.cos(ry) * ((Z0 + Z1) / 2 - cz) > 0 ? ry + Math.PI : ry;   // la face à lames du modèle regarde son -z
      const dedans = versSalle === ry ? 1 : -1, ox = -Math.sin(ry) * 0.1 * dedans, oz = -Math.cos(ry) * 0.1 * dedans;   // décollé du mur vers la salle
      for (let i = 0; i < n; i++) { const k = (i + 0.5) / n - 0.5; poseur.ajouter('lambris_panneau', cx + (x1 - x0) * k + ox, 0, cz + (z1 - z0) * k + oz, versSalle, s, 0.85); }
      return;
    }
    boite(long, 1.1, 0.03, cx, 0.55, cz, 'bois_fonce', ry); boite(long, 0.05, 0.06, cx, 1.12, cz, 'bois', ry);
    for (let t = 0.6; t < long - 0.3; t += 1.2) { const k = t / long - 0.5; boite(0.02, 0.86, 0.035, cx + (x1 - x0) * k, 0.55, cz + (z1 - z0) * k, 'bois_fonce', ry); }
  };
  lambris(X0, Z0 + 0.02, X1, Z0 + 0.02); lambris(X0, Z1 - 0.02, X1, Z1 - 0.02); lambris(X0 + 0.02, Z0, X0 + 0.02, Z1);
  lambris(X1 - 0.02, Z0, X1 - 0.02, 9.35); lambris(X1 - 0.02, 13.45, X1 - 0.02, 14.0); lambris(X1 - 0.02, 15.2, X1 - 0.02, Z1);
  // Corniche au plafond
  for (const [x, z, w, p] of [[(X0 + X1) / 2, Z0 + 0.06, X1 - X0, 0.12], [(X0 + X1) / 2, Z1 - 0.06, X1 - X0, 0.12], [X0 + 0.06, (Z0 + Z1) / 2, 0.12, Z1 - Z0]]) boite(w, 0.12, p, x, H - 0.06, z, 'bois');

  // Comptoir : le long du mur nord, côté clients au sud. Le lieu « bougnat_comptoir » est devant.
  const c = lieu('bougnat_comptoir') ?? { x: -14.5, z: 10.7 };
  const cx0 = c.x - 3.5, cx1 = c.x + 3.4, cz = c.z - 0.95;    // face avant à c.z - 0.65
  // Comptoir en vrai modèle (pack Paris d'Unreal, props.csv « comptoir_module ») : modules de 81 cm bout à bout,
  // dessus de marbre à 98 cm, barre de laiton au pied. Repli : le comptoir dessiné.
  if (sf5) { /* comptoir en L de SF5GASP */ }
  else if (PROPS.has('comptoir_module')) {
    const n = Math.round((cx1 - cx0) / 0.81), x0 = (cx0 + cx1) / 2 - (n - 1) * 0.81 / 2;
    for (let i = 0; i < n; i++) poseur.ajouter('comptoir_module', x0 + i * 0.81, 0, cz, 0);
    for (let x = cx0 + 1.75; x < cx1; x += 3.5) poseur.ajouter('barre_comptoir', x, 0, cz + 0.42, 0);
  } else {
    boite(cx1 - cx0, 1.02, 0.6, (cx0 + cx1) / 2, 0.51, cz, 'bois_fonce');
    for (let x = cx0 + 0.35; x < cx1 - 0.2; x += 0.7) boite(0.5, 0.6, 0.02, x, 0.55, cz + 0.31, 'bois');
    boite(cx1 - cx0 + 0.12, 0.05, 0.74, (cx0 + cx1) / 2, 1.045, cz + 0.04, 'zinc');
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, cx1 - cx0, 8), mats.laiton); rail.rotation.z = Math.PI / 2; rail.position.set((cx0 + cx1) / 2, 0.16, cz + 0.42); g.add(rail);
  }
  if (sf5) {   // collisions du comptoir en L de SF5GASP : une boîte par module posé au sol
    const tablesJeu = d.lieux.filter(l => l.Type === 'table').map(l => [l.Y / 100, -l.X / 100]);
    for (const o of (mobilier as { cafe: { n: string; m: number[] }[] }).cafe) {
      if (/^sm_Counter_01_/.test(o.n) && o.m[13] < 0.5) murs.push({ p: carre(o.m[12], o.m[14], 0.45, 0.45), y0: 0, y1: 1.1 });
      if (/^sm_Table_01/.test(o.n) && !tablesJeu.some(([x, z]) => Math.hypot(o.m[12] - x, o.m[14] - z) < 1.5)) murs.push({ p: carre(o.m[12], o.m[14], 0.33, 0.33), y0: 0, y1: 0.77 });
      if (/^sm_Lounge_01/.test(o.n)) murs.push({ p: carre(o.m[12], o.m[14], 0.5, 0.5), y0: 0, y1: 0.9 });
    }
  } else murs.push({ p: [[cx0, cz - 0.32], [cx1, cz - 0.32], [cx1, cz + 0.35], [cx0, cz + 0.35]], y0: 0, y1: 1.1 });
  // Sur le comptoir
  if (!sf5) {
  poseur.ajouter('percolateur', cx1 - 0.6, 1.07, cz, 0);
  poseur.ajouter('caisse_enregistreuse', cx0 + 0.5, 1.07, cz, 0);
  for (let i = 0; i < 8; i++) poseur.ajouter('verre', c.x - 1.2 + (i % 4) * 0.09, 1.07, cz - 0.15 + Math.floor(i / 4) * 0.09, 0);
  poseur.ajouter('bouteille_verte', c.x + 0.9, 1.07, cz - 0.1); poseur.ajouter('bouteille_claire', c.x + 1.05, 1.07, cz - 0.05);
  poseur.ajouter('pain', c.x - 2.4, 1.07, cz, 0.3, 0.8);
  }

  // Arrière-bar : miroir et étagères chargées de bouteilles
  const [ax0, ax1] = sf5 ? [-12.7, -8.6] : [cx0, cx1];   // derrière le comptoir en U de SF5GASP
  const miroir = new THREE.Mesh(new THREE.PlaneGeometry(ax1 - ax0 - 0.6, 1.1), new THREE.MeshStandardNodeMaterial({ color: 0x9aa4a6, roughness: 0.08, metalness: 0.9 })); miroir.position.set((ax0 + ax1) / 2, 2.1, Z0 + 0.04); g.add(miroir);
  boite(ax1 - ax0 - 0.4, 1.4, 0.06, (ax0 + ax1) / 2, 2.1, Z0 + 0.02, 'bois_fonce').scale.set(1, 1, 0.5);
  const sortes = ['bouteille_verte', 'bouteille_brune', 'bouteille_claire'];
  for (const [k, y] of [1.25, 1.65, 2.05].entries()) {
    boite(ax1 - ax0 - 0.5, 0.03, 0.26, (ax0 + ax1) / 2, y, Z0 + 0.15, 'bois');
    for (let x = ax0 + 0.45; x < ax1 - 0.4; x += 0.11) if (Math.sin(x * 37 + k * 11) > -0.6) poseur.ajouter(sortes[Math.abs(Math.round(x * 7 + k)) % 3], x, y + 0.015, Z0 + 0.14 + Math.sin(x * 13) * 0.04, 0);
  }
  murs.push({ p: [[ax0 - 0.3, Z0], [ax1 + 0.3, Z0], [ax1 + 0.3, Z0 + 0.3], [ax0 - 0.3, Z0 + 0.3]], y0: 0, y1: 2.6 });

  // Coin épicerie, mur ouest : étagères de bocaux et de conserves, comptoir avec la balance, sacs et tonneaux
  for (const [k, y] of [0.9, 1.35, 1.8, 2.25].entries()) {
    boite(0.3, 0.03, 3.6, X0 + 0.18, y, 11.2, 'bois');
    for (let z = 9.6; z < 12.9; z += 0.2) poseur.ajouter(k % 2 ? 'bocal' : 'boite_conserve', X0 + 0.16, y + 0.015, z, 0);
  }
  for (const z of [9.4, 13.0]) boite(0.32, 2.4, 0.04, X0 + 0.18, 1.2, z, 'bois_fonce');
  murs.push({ p: [[X0, 9.3], [X0 + 0.35, 9.3], [X0 + 0.35, 13.1], [X0, 13.1]], y0: 0, y1: 2.4 });
  boite(1.6, 0.9, 0.55, X0 + 1.6, 0.45, Z0 + 0.4, 'bois_fonce'); boite(1.7, 0.04, 0.62, X0 + 1.6, 0.92, Z0 + 0.4, 'marbre');
  poseur.ajouter('balance', X0 + 1.3, 0.94, Z0 + 0.4, 0); poseur.ajouter('bocal', X0 + 2.0, 0.94, Z0 + 0.35, 0);
  murs.push({ p: carre(X0 + 1.6, Z0 + 0.4, 0.85, 0.3), y0: 0, y1: 1 });
  for (const [x, z, r] of [[X0 + 0.5, 14.6, 0.2], [X0 + 0.55, 15.3, -0.4], [X0 + 0.5, 16.1, 0.9], [X0 + 1.1, 16.5, 0.1]]) poseur.ajouter('sac_charbon', x, 0, z, r);
  murs.push({ p: [[X0, 14.2], [X0 + 1.4, 14.2], [X0 + 1.4, Z1], [X0, Z1]], y0: 0, y1: 1 });

  // Banquette le long du mur sud, poêle, porte-manteau, horloge
  const bx0 = -20.5, bx1 = -15.8;
  boite(bx1 - bx0, 0.44, 0.5, (bx0 + bx1) / 2, 0.22, Z1 - 0.27, 'bois_fonce');
  boite(bx1 - bx0, 0.1, 0.48, (bx0 + bx1) / 2, 0.49, Z1 - 0.27, 'cuir');
  boite(bx1 - bx0, 0.5, 0.1, (bx0 + bx1) / 2, 0.82, Z1 - 0.07, 'cuir');
  murs.push({ p: [[bx0, Z1 - 0.55], [bx1, Z1 - 0.55], [bx1, Z1], [bx0, Z1]], y0: 0, y1: 1 });
  poseur.ajouter('poele', -13.2, 0, 16.3, 0); murs.push({ p: carre(-13.2, 16.3, 0.3, 0.3), y0: 0, y1: 1.2 });
  poseur.ajouter('porte_manteau', X1 - 0.5, 0, 16.5, 0); murs.push({ p: carre(X1 - 0.5, 16.5, 0.22, 0.22), y0: 0, y1: 1.8 });
  poseur.ajouter('horloge', -18, 2.45, Z1 - 0.02, Math.PI);

  // Tables et chaises (lieux.csv), lampes au-dessus
  for (const l of d.lieux) {
    if (l.Type !== 'table') continue;
    const x = l.Y / 100, z = -l.X / 100;
    poseur.ajouter('table', x, 0, z, 0);
    for (const a of [0.5, 3.4]) { const sx = x + Math.cos(a) * 0.72, sz = z + Math.sin(a) * 0.72; poseur.ajouter('chaise', sx, 0, sz, Math.atan2(x - sx, z - sz)); }
    poseur.ajouter('lampe_suspendue', x, H - 1.2, z, 0);
    murs.push({ p: carre(x, z, 0.33, 0.33), y0: 0, y1: 0.77 });
  }
  for (const x of [cx0 + 1.2, cx1 - 1.2]) poseur.ajouter('lampe_suspendue', x, H - 1.2, cz + 0.2, 0);
  poseur.ajouter('lampe_suspendue', X0 + 1.8, H - 1.2, 11, 0);

  return { groupe: g, murs };
}
