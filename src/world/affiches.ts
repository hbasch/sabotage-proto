// Affiches collées dans la rue : murs (decor.csv), colonne Morris (lieux.csv) et façades (pioche dans les archives
// marquées pour la rue). Pour chaque année, une archive ou un texte ; « A > B » : si A n'est pas encore collée ce
// jour-là (colonne Depuis d'archives.csv), on prend B. Toutes passent par le même traitement (archives.ts).
import * as THREE from 'three/webgpu';
import type { Archive, Donnees } from '../game/donnees';
import { textureArchive } from './archives';
import { panneau } from './textures';

export const ANNEES = ['1939', '1941', '1942'] as const;
export type Annee = typeof ANNEES[number];
export type Variantes = Partial<Record<Annee, string>>;
/** Une affiche posée : ce qu'elle montre change avec le jour. */
export interface Affiche { mesh: THREE.Mesh; centre: THREE.Vector3; normale: THREE.Vector3; archive: Archive | null }
interface Pose { a: Affiche; variantes: Variantes; grand: number; largeurMax: number; colonne: boolean }

const plan = new THREE.PlaneGeometry(1, 1);
/** Les variantes d'une ligne de décor : « 1939 ;; 1941 ;; 1942 », la dernière vaut pour les années suivantes. */
export function variantesParAnnee(texte: string, annees = ''): Variantes {
  const v = texte.split(/\s*;;\s*/); const permises = annees ? annees.split('|') : [...ANNEES]; const r: Variantes = {};
  ANNEES.forEach((an, i) => { if (permises.includes(an)) r[an] = v[Math.min(i, v.length - 1)] ?? ''; });
  return r;
}

export class Afficheur {
  readonly groupe = new THREE.Group();
  readonly liste: Affiche[] = [];
  private poses: Pose[] = [];
  private mats = new Map<string, THREE.Material>();
  private archives: Map<string, Archive>;
  constructor(private d: Donnees) { this.archives = new Map(d.archives.map(a => [a.Name, a])); this.groupe.name = 'affiches'; }

  /** Pose une affiche à plat contre un mur (normale = +z après la rotation ry). grand : grand côté en mètres. */
  poser(x: number, y: number, z: number, ry: number, variantes: Variantes, grand = 1.2, largeurMax = Infinity, roulis = 0): Affiche {
    const mesh = new THREE.Mesh(plan); mesh.position.set(x, y, z); mesh.rotation.set(0, ry, roulis, 'YXZ'); mesh.visible = false; mesh.receiveShadow = true;
    return this.ajouter(mesh, variantes, grand, largeurMax, false, new THREE.Vector3(x, y, z));
  }
  /** Pose une affiche enroulée sur la colonne Morris (largeur fixe, la hauteur suit les proportions de l'archive). */
  enrouler(cx: number, y: number, cz: number, rayon: number, angle: number, largeur: number, variantes: Variantes, hauteurMax = 1.35): Affiche {
    const theta = largeur / rayon; const geo = new THREE.CylinderGeometry(rayon, rayon, 1, 16, 1, true, -theta / 2, theta);
    const mesh = new THREE.Mesh(geo); mesh.position.set(cx, y, cz); mesh.rotation.y = angle; mesh.visible = false; mesh.receiveShadow = true;
    const n = new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle));
    return this.ajouter(mesh, variantes, hauteurMax, largeur, true, new THREE.Vector3(cx, y, cz).addScaledVector(n, rayon));
  }
  private ajouter(mesh: THREE.Mesh, variantes: Variantes, grand: number, largeurMax: number, colonne: boolean, centre: THREE.Vector3): Affiche {
    const ry = mesh.rotation.y; const a: Affiche = { mesh, centre, normale: new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), archive: null };
    this.groupe.add(mesh); this.liste.push(a); this.poses.push({ a, variantes, grand, largeurMax, colonne }); return a;
  }

  /** Le choix d'une variante pour une date : la première archive déjà collée, ou un texte. '' si rien. */
  choisir(variante: string, date: string): string {
    return variante.split(/\s*>\s*/).filter(Boolean).find(s => { const a = this.archives.get(s); return !a || !a.Depuis || a.Depuis <= date; }) ?? '';
  }

  /** Met la rue au jour dit (Name de jours.csv). */
  regler(jour: string) {
    const j = this.d.jours.find(x => x.Name === jour); if (!j) return;
    const an = j.Annee as Annee;
    for (const p of this.poses) {
      const m = p.a.mesh; const choix = this.choisir(p.variantes[an] ?? '', j.Date);
      if (!choix) { m.visible = false; p.a.archive = null; continue; }
      const a = this.archives.get(choix) ?? null; const ratio = a?.Ratio || 0.75;
      if (p.colonne) m.scale.set(1, Math.min(p.grand, p.largeurMax / ratio), 1);
      else {
        let w = ratio >= 1 ? p.grand : p.grand * ratio, h = ratio >= 1 ? p.grand / ratio : p.grand;
        if (w > p.largeurMax) { h *= p.largeurMax / w; w = p.largeurMax; }
        m.scale.set(w, h, 1);
      }
      m.material = this.materiau(choix, a, an); m.visible = true; p.a.archive = a;
    }
  }

  private materiau(cle: string, a: Archive | null, an: Annee): THREE.Material {
    let m = this.mats.get(cle);
    if (!m) {
      const map = a ? textureArchive(a) : panneau(cle.split(' / '), an === '1939' ? 'affiche' : 'avis');
      m = new THREE.MeshStandardNodeMaterial({ map, roughness: 0.95, alphaTest: 0.5 }); this.mats.set(cle, m);
    }
    return m;
  }
}
