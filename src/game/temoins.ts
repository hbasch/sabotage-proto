// Témoins : personnages qui regardent autour d'eux (personnages.csv : Temoin, ConeAngle, ConePortee, Regard, RegardCible).
// Leur cône de vision est dessiné au sol. Un témoin voit Suzanne si elle est dans son cône et qu'aucun mur ne les sépare.
import * as THREE from 'three/webgpu';
import type { Personnage } from './donnees';
import { dansPolygone, type Mur } from '../world/collision';

export interface Temoin {
  p: Personnage; groupe: THREE.Object3D; yeux: number;
  regard: number;                 // direction du regard dans le monde (angle comme rotation.y)
  actif: boolean;                 // regarde dehors (faux : la voisine est rentrée, le témoin s'est détourné)
  voit: boolean;
  marche: boolean;                // en train de marcher (ronde) : l'acteur joue le clip « marche »
  cone: THREE.Mesh;
  t: number; aller: THREE.Vector3; retour: THREE.Vector3;
  pauseVers?: THREE.Vector3;      // pour une ronde : ce que le témoin regarde quand il s'arrête
}

const angle = (dx: number, dz: number) => Math.atan2(dx, dz);
const ecart = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export function creerTemoin(p: Personnage, groupe: THREE.Object3D, cible: THREE.Vector3, yeux: number, scene: THREE.Object3D, pauseVers?: THREE.Vector3): Temoin {
  const r = p.ConePortee / 100, ouverture = p.ConeAngle * Math.PI / 180;
  // Secteur centré sur -y, qui devient +z une fois couché : l'avant du personnage (rotation.y = regard).
  const geo = new THREE.CircleGeometry(r, 32, -Math.PI / 2 - ouverture / 2, ouverture); geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicNodeMaterial({ color: 0xffe9a8, transparent: true, opacity: 0.16, depthWrite: false, fog: false });
  const cone = new THREE.Mesh(geo, mat); cone.renderOrder = 2; cone.position.y = 0.04; scene.add(cone);
  const base = groupe.position.clone();
  return { p, groupe, yeux, regard: angle(cible.x - base.x, cible.z - base.z), actif: true, voit: false, marche: false, cone, t: Math.random() * 10, aller: base, retour: cible.clone().setY(base.y), pauseVers };
}

/** Un mur coupe-t-il la ligne de vue ? Échantillonnage tous les 30 cm, murs plus hauts que la ligne à cet endroit. */
export function masque(murs: Mur[], a: THREE.Vector3, b: THREE.Vector3): boolean {
  const d = a.distanceTo(b); const n = Math.max(2, Math.ceil(d / 0.3));
  const proches = murs.filter(m => { const xs = m.p.map(q => q[0]), zs = m.p.map(q => q[1]); return Math.max(...xs) >= Math.min(a.x, b.x) - 0.5 && Math.min(...xs) <= Math.max(a.x, b.x) + 0.5 && Math.max(...zs) >= Math.min(a.z, b.z) - 0.5 && Math.min(...zs) <= Math.max(a.z, b.z) + 0.5; });
  for (let i = 1; i < n - 1; i++) {
    const t = i / n; const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t;
    for (const m of proches) if (m.y0 < y && m.y1 > y && dansPolygone(m.p, x, z)) return true;
  }
  return false;
}

/** Avance le comportement du témoin et calcule s'il voit Suzanne (yeux de Suzanne en `suzanne`). */
export function majTemoin(w: Temoin, dt: number, suzanne: THREE.Vector3, murs: Mur[], enConversation = false): void {
  const g = w.groupe;
  if (enConversation) {                                // il parle à Suzanne : il s'arrête et la regarde
    w.regard = angle(suzanne.x - g.position.x, suzanne.z - g.position.z); g.rotation.y += ecart(w.regard, g.rotation.y) * Math.min(1, dt * 4);
  } else w.t += dt;
  if (enConversation) { w.marche = false; } else if (w.p.Regard === 'balaye') {                       // regarde sa porte, et tourne la tête de temps en temps
    const base = angle(w.retour.x - g.position.x, w.retour.z - g.position.z);
    w.regard = base + Math.sin(w.t * 2 * Math.PI / 10) * 1.3; w.actif = true;
  } else if (w.p.Regard === 'intermittent') {          // à la fenêtre 4 s, rentrée 4 s
    w.actif = (w.t % 8) < 4;
  } else if (w.p.Regard === 'ronde') {                 // va et vient entre deux points, s'arrête et regarde autour
    const L = w.aller.distanceTo(w.retour), v = w.p.Silhouette === 'femme' ? 1.2 : 1.0, pause = 3,   // vitesse du pas des clips Rocketbox
    cycle = 2 * (L / v + pause); const c = w.t % cycle;
    let k: number, dir: number;
    if (c < L / v) { k = c * v / L; dir = 1; } else if (c < L / v + pause) { k = 1; dir = 0; } else if (c < 2 * L / v + pause) { k = 1 - (c - L / v - pause) * v / L; dir = -1; } else { k = 0; dir = 0; }
    g.position.lerpVectors(w.aller, w.retour, k);
    const marche = angle(w.retour.x - w.aller.x, w.retour.z - w.aller.z) + (dir < 0 ? Math.PI : 0);
    const arret = w.pauseVers ? angle(w.pauseVers.x - g.position.x, w.pauseVers.z - g.position.z) : marche + Math.PI / 2;
    w.regard = dir === 0 ? arret + Math.sin(w.t * 1.5) * 0.6 : marche + Math.sin(w.t * 0.8) * 0.5;
    g.rotation.y = dir === 0 ? w.regard : marche; w.marche = dir !== 0;
  }
  if (w.p.Regard !== 'ronde' && !enConversation) g.rotation.y += ecart(w.regard, g.rotation.y) * Math.min(1, dt * 3);
  // Vue
  const oeil = g.position.clone().setY(g.position.y + w.yeux);
  const dx = suzanne.x - oeil.x, dz = suzanne.z - oeil.z; const dist = Math.hypot(dx, dz);
  const dans = w.actif && dist < w.p.ConePortee / 100 && Math.abs(ecart(angle(dx, dz), w.regard)) < (w.p.ConeAngle * Math.PI / 180) / 2;
  w.voit = dans && !masque(murs, oeil, suzanne);
  // Cône au sol
  w.cone.position.set(g.position.x, 0.04, g.position.z); w.cone.rotation.y = w.regard;
  const m = w.cone.material as THREE.MeshBasicNodeMaterial;
  m.color.set(w.voit ? 0xd9482f : 0xffe9a8); m.opacity += ((w.actif ? (w.voit ? 0.22 : 0.12) : 0) - m.opacity) * Math.min(1, dt * 6);
  w.cone.visible = m.opacity > 0.01;
}
