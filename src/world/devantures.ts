// Rez-de-chaussée des rues : devantures de boutiques (data/devantures.csv), portes d'immeuble, et trottoirs à bordure.
// Tout est fusionné par matériau : une poignée de maillages pour toute la rue. Les couleurs de peinture passent par
// les couleurs de sommets, les enseignes ont chacune leur texture (lettres dorées, comme celle du Bougnat).
import * as THREE from 'three/webgpu';
import { positionWorld, texture } from 'three/tsl';
import { RACINE } from '../engine/racine';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Devanture } from '../game/donnees';
import type { Mur } from './collision';
import { bois, rideauFer, texteEnseigne, vitrine } from './textures';

const ANNEES = ['1939', '1941', '1942'];

/** Les panneaux de devanture du relevé Unreal (kit Paris d'Eloi) au rez-de-chaussée, hors Bougnat : remplacés par de vraies boutiques. */
export function estDevantureDeRue(p: { k: string; m: number[] }) {
  if (p.k !== 'devanture') return false;
  const x = p.m[12], y = p.m[13], z = p.m[14];
  return y < 2 && !(x > -23.8 && x < -6.2 && z > 7.7 && z < 17.8);
}
/** Tout panneau de devanture du relevé hors Bougnat, linteaux et montants hauts compris : aucun n'est dessiné
 *  (les boutiques et les immeubles héros les remplacent, sinon il reste des cadres noirs en l'air). */
export function estDevantureDuReleve(p: { k: string; m: number[] }) {
  const x = p.m[12], z = p.m[14];
  return p.k === 'devanture' && !(x > -23.8 && x < -6.2 && z > 7.7 && z < 17.8);
}
/** Regroupe les panneaux alignés et voisins en devantures : centre au pied du mur, normale, largeur. */
export function grouperDevantures(pieces: { k: string; m: number[] }[]) {
  const pans = pieces.filter(estDevantureDeRue).map(p => {
    const m = new THREE.Matrix4().fromArray(p.m); const cols = [0, 1, 2].map(i => new THREE.Vector3().setFromMatrixColumn(m, i));
    const tailles = cols.map(c => c.length()); const iMince = tailles.indexOf(Math.min(...tailles));
    const autres = [0, 1, 2].filter(i => i !== iMince); const iHaut = autres.reduce((a, b) => (Math.abs(cols[a].y) / tailles[a] > Math.abs(cols[b].y) / tailles[b] ? a : b));
    const iLarg = autres.find(i => i !== iHaut)!;
    const n = cols[iMince].clone().setY(0).normalize(), tg = cols[iLarg].clone().setY(0).normalize();
    return { c: new THREE.Vector3().setFromMatrixPosition(m).setY(0), n, tg, w: tailles[iLarg], mince: tailles[iMince] };
  });
  const groupes: { c: THREE.Vector3; n: THREE.Vector3; w: number; mince: number }[] = []; const pris = new Set<number>();
  pans.forEach((a, i) => {
    if (pris.has(i)) return; pris.add(i); const membres = [a];
    let ajoute = true;
    while (ajoute) {
      ajoute = false;
      pans.forEach((b, j) => {
        if (pris.has(j) || Math.abs(a.n.dot(b.n)) < 0.98) return;
        const proche = membres.some(m => { const d = b.c.clone().sub(m.c); return Math.abs(d.dot(a.n)) < 0.25 && Math.abs(d.dot(a.tg)) < (m.w + b.w) / 2 + 0.35; });
        if (proche) { pris.add(j); membres.push(b); ajoute = true; }
      });
    }
    // Étendue le long du mur
    const us = membres.flatMap(m => { const u = m.c.clone().sub(a.c).dot(a.tg); return [u - m.w / 2, u + m.w / 2]; });
    const u0 = Math.min(...us), u1 = Math.max(...us);
    groupes.push({ c: a.c.clone().addScaledVector(a.tg, (u0 + u1) / 2), n: a.n.clone(), w: u1 - u0, mince: a.mince });
  });
  return groupes;
}
type Couche = 'peint' | 'pierre' | 'vitre' | 'bois' | 'laiton' | 'rideau' | 'trottoir' | 'bordure';

export class Devantures {
  private parts: Record<string, THREE.BufferGeometry[]> = {};
  private enseignes: { m: THREE.Mesh; an?: string }[] = [];
  /** Enseigne : image peinte (devantures.csv, colonne Image : 1939 | 1941-42) sinon lettrage dessiné. */
  private poserEnseigne(def: Devanture, geo: THREE.PlaneGeometry, mat4: THREE.Matrix4) {
    const imgs = (def.Image ?? '').split('|').filter(Boolean);
    const charge = (f: string) => { const t = new THREE.TextureLoader().load(`${RACINE}textures/enseignes/${f}.jpg`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    const plan = (tex: THREE.Texture) => { const pl = new THREE.Mesh(geo, new THREE.MeshStandardNodeMaterial({ map: tex, roughness: 0.6 })); pl.applyMatrix4(mat4); return pl; };
    if (!imgs.length) { this.enseignes.push({ m: plan(texteEnseigne([def.Enseigne], 'enseigne', 1024, 128, def.Couleur || '#2a3a30')) }); return; }
    if (imgs.length === 1) { this.enseignes.push({ m: plan(charge(imgs[0])) }); return; }
    this.enseignes.push({ m: plan(charge(imgs[0])), an: '1939' });
    const t41 = charge(imgs[1]); for (const an of ['1941', '1942']) this.enseignes.push({ m: plan(t41), an });
  }
  readonly murs: Mur[] = [];
  private couleur = new THREE.Color();

  private ajouter(couche: Couche | string, g: THREE.BufferGeometry, m: THREE.Matrix4, teinte?: THREE.Color) {
    const geo = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m); geo.deleteAttribute('uv1');
    const n = geo.attributes.position.count; const c = teinte ?? new THREE.Color(1, 1, 1); const cols = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    (this.parts[couche] ??= []).push(geo);
  }
  /** Boîte dans le repère local (x le long du mur, y vers le haut, z vers la rue). */
  private boite(couche: Couche | string, base: THREE.Matrix4, w: number, h: number, d: number, x: number, y: number, z: number, teinte?: THREE.Color) {
    this.ajouter(couche, new THREE.BoxGeometry(w, h, d), base.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)), teinte);
  }
  private repere(x: number, z: number, ry: number) { return new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z); }

  /** Une boutique de largeur W centrée en (x, z), face à la rue selon ry. */
  boutique(x: number, z: number, ry: number, def: Devanture, W = 2.9) {
    const m = this.repere(x, z, ry); const D = 0.16; const peint = this.couleur.set(def.Couleur || '#3a3a36').clone();
    const fonce = peint.clone().multiplyScalar(0.7);
    this.boite('peint', m, 0.24, 2.8, D, -W / 2 + 0.12, 1.4, D / 2, peint);            // pilastres
    this.boite('peint', m, 0.24, 2.8, D, W / 2 - 0.12, 1.4, D / 2, peint);
    this.boite('peint', m, W + 0.12, 0.52, D + 0.08, 0, 3.02, (D + 0.08) / 2, peint);   // bandeau de l'enseigne
    this.boite('peint', m, W + 0.24, 0.07, D + 0.18, 0, 3.31, (D + 0.18) / 2, fonce);   // corniche
    this.boite('peint', m, W - 0.48, 0.5, D - 0.02, 0, 0.25, (D - 0.02) / 2, fonce);    // soubassement
    const lv = W - 0.48;
    this.boite('vitre', m, lv, 2.18, 0.02, 0, 1.6, 0.05);                              // vitrine
    for (const mx of [-lv / 6, lv / 4]) this.boite('peint', m, 0.05, 2.18, 0.07, mx, 1.6, 0.07, peint);   // montants
    this.boite('peint', m, lv, 0.05, 0.07, 0, 2.05, 0.07, peint);                       // traverse
    this.boite('laiton', m, 0.03, 0.16, 0.03, lv / 4 + 0.12, 1.1, 0.12);               // poignée de la porte vitrée
    // Étalage de livres derrière la vitre : deux tablettes de dos serrés, de hauteurs et de teintes inégales
    if (def.Etalage === 'livres') {
      let g = Math.round(x * 31 + z * 17); const h = () => { const v = Math.sin(g++ * 12.9898) * 43758.5453; return v - Math.floor(v); };
      const DOS = [0x6b2a22, 0x2f4f3a, 0x8a7a5a, 0x34405c, 0xb9a77c, 0x4a3b2a, 0x7a1f1a, 0xd8cdb0];
      for (const [y0, u0, u1] of [[0.56, -lv / 2 + 0.06, lv / 4 + 0.02], [1.22, -lv / 2 + 0.06, lv / 4 + 0.02]] as const) {
        this.boite('peint', m, u1 - u0, 0.03, 0.1, (u0 + u1) / 2, y0 - 0.015, 0.11, fonce);
        for (let u = u0 + 0.02; u < u1 - 0.05;) {
          const e = 0.025 + h() * 0.035, ht = 0.19 + h() * 0.1;
          if (h() > 0.12) this.boite('peint', m, e, ht, 0.08, u + e / 2, y0 + ht / 2, 0.11, this.couleur.setHex(DOS[Math.floor(h() * DOS.length)]).multiplyScalar(0.75 + h() * 0.4).clone());
          u += e + 0.004;
        }
      }
    }
    // Rideau de fer baissé les années où la boutique est fermée
    for (const an of ANNEES) if (def.Fermee.split('|').includes(an)) this.boite('rideau_' + an, m, lv + 0.06, 2.2, 0.03, 0, 1.6, 0.13);
    // Enseigne peinte
    this.poserEnseigne(def, new THREE.PlaneGeometry(W, 0.44), m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 3.02, D + 0.081)));
    this.bloquer(x, z, ry, W + 0.2, D + 0.1);
  }

  /** Devanture posée en vrai modèle (kit Montmartre, huilerie…) : seulement l'enseigne peinte sur son panneau et la collision.
   *  y et avance : hauteur et saillie du panneau d'enseigne du modèle. */
  enseigneSeule(x: number, z: number, ry: number, def: Devanture, W: number, y: number, avance: number, l: number) {
    if (def.Enseigne) {
      this.poserEnseigne(def, new THREE.PlaneGeometry(l, l / 8), this.repere(x, z, ry).multiply(new THREE.Matrix4().makeTranslation(0, y, avance)));
    }
    this.bloquer(x, z, ry, W + 0.2, 0.3);
  }

  /** Porte d'immeuble : encadrement de pierre, deux vantaux de bois, imposte vitrée. */
  porte(x: number, z: number, ry: number, def: Devanture) {
    const m = this.repere(x, z, ry); const b = this.couleur.set(def.Couleur || '#3a2a1e').clone();
    this.boite('pierre', m, 0.3, 3.1, 0.14, -0.8, 1.55, 0.07); this.boite('pierre', m, 0.3, 3.1, 0.14, 0.8, 1.55, 0.07);
    this.boite('pierre', m, 1.9, 0.35, 0.16, 0, 3.25, 0.08);
    this.boite('bois', m, 0.64, 2.6, 0.06, -0.33, 1.3, 0.03, b); this.boite('bois', m, 0.64, 2.6, 0.06, 0.33, 1.3, 0.03, b);
    for (const px of [-0.33, 0.33]) for (const py of [0.6, 1.75]) this.boite('bois', m, 0.46, py < 1 ? 0.8 : 1.1, 0.03, px, py, 0.07, b.clone().multiplyScalar(0.8));   // panneaux
    this.boite('vitre', m, 1.3, 0.45, 0.03, 0, 2.85, 0.03);
    this.boite('laiton', m, 0.04, 0.04, 0.05, -0.06, 1.15, 0.09); this.boite('laiton', m, 0.04, 0.04, 0.05, 0.06, 1.15, 0.09);
    this.bloquer(x, z, ry, 1.9, 0.16);
  }

  /** Porte de jardin dans un mur bas : deux piliers de pierre, un vantail de bois plein, un chaperon. */
  portillon(x: number, z: number, ry: number, def: Devanture) {
    const m = this.repere(x, z, ry); const b = this.couleur.set(def.Couleur || '#3a2a1e').clone();
    for (const px of [-0.66, 0.66]) { this.boite('pierre', m, 0.32, 2.2, 0.2, px, 1.1, 0.06); this.boite('pierre', m, 0.4, 0.08, 0.28, px, 2.24, 0.06); }
    this.boite('pierre', m, 1.0, 0.16, 0.16, 0, 2.08, 0.06);
    this.boite('bois', m, 1.0, 2.0, 0.05, 0, 1.0, 0.045, b);
    for (const py of [0.5, 1.42]) this.boite('bois', m, 0.78, py < 1 ? 0.7 : 0.9, 0.03, 0, py, 0.08, b.clone().multiplyScalar(0.8));
    this.boite('laiton', m, 0.04, 0.12, 0.05, 0.38, 1.05, 0.09);
    this.boite('laiton', m, 0.1, 0.14, 0.02, -0.25, 1.62, 0.1);                         // boîte aux lettres
    this.bloquer(x, z, ry, 1.7, 0.2);
  }

  /** Trottoir le long d'un mur, de a à b, et bordure de granit côté rue (n : normale vers la rue). */
  trottoir(ax: number, az: number, bx: number, bz: number, nx: number, nz: number, largeur = 1.5) {
    const L = Math.hypot(bx - ax, bz - az); const ry = Math.atan2(nx, nz); const mx = (ax + bx) / 2, mz = (az + bz) / 2;
    const m = this.repere(mx, mz, ry);
    this.boite('trottoir', m, L, 0.05, largeur, 0, 0.025, largeur / 2);
    this.boite('bordure', m, L, 0.09, 0.2, 0, 0.045, largeur + 0.1);
  }

  bloquer(x: number, z: number, ry: number, w: number, d: number) {
    const c = Math.cos(ry), s = Math.sin(ry); const pt = (u: number, v: number): [number, number] => [x + u * c + v * s, z - u * s + v * c];
    this.murs.push({ p: [pt(-w / 2, 0), pt(w / 2, 0), pt(w / 2, d), pt(-w / 2, d)], y0: 0, y1: 3.3 });
  }

  construire(): { groupe: THREE.Group; parAnnee: Record<string, THREE.Object3D[]> } {
    const groupe = new THREE.Group(); groupe.name = 'devantures'; const parAnnee: Record<string, THREE.Object3D[]> = { 1939: [], 1941: [], 1942: [] };
    const tBois = bois(0x6a4a32); tBois.repeat.set(2, 2);
    const scan = (f: string) => { const tx = new THREE.TextureLoader().load(`${RACINE}textures/${f}`); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx; };
    const mats: Record<string, THREE.Material> = {
      peint: new THREE.MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.55 }),
      pierre: new THREE.MeshStandardNodeMaterial({ color: 0xcfc6b4, roughness: 0.9 }),
      vitre: new THREE.MeshStandardNodeMaterial({ map: vitrine(), roughness: 0.1, metalness: 0 }),
      bois: new THREE.MeshStandardNodeMaterial({ vertexColors: true, map: tBois, roughness: 0.7 }),
      laiton: new THREE.MeshStandardNodeMaterial({ color: 0xb08d4a, roughness: 0.35, metalness: 0.6 }),
      rideau: new THREE.MeshStandardNodeMaterial({ map: rideauFer(), roughness: 0.65, metalness: 0.15 }),
      trottoir: Object.assign(new THREE.MeshStandardNodeMaterial({ roughness: 0.95 }), { colorNode: texture(scan('asphalte.jpg'), positionWorld.xz.div(3)).rgb.mul(1.25) }),
      bordure: Object.assign(new THREE.MeshStandardNodeMaterial({ roughness: 0.85 }), { colorNode: texture(scan('granit.jpg'), positionWorld.xz.add(positionWorld.y).div(1.5)).rgb.mul(1.3) }),
    };
    for (const [couche, geos] of Object.entries(this.parts)) {
      const an = couche.startsWith('rideau_') ? couche.slice(7) : ''; const mat = mats[an ? 'rideau' : couche];
      const mesh = new THREE.Mesh(mergeGeometries(geos, false)!, mat); mesh.castShadow = couche !== 'trottoir' && couche !== 'bordure'; mesh.receiveShadow = true;
      groupe.add(mesh); if (an) parAnnee[an].push(mesh);
    }
    for (const e of this.enseignes) { groupe.add(e.m); if (e.an) parAnnee[e.an].push(e.m); }
    return { groupe, parAnnee };
  }
}
