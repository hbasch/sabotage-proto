// Décor : objets posés depuis data/decor.csv, détails de façade générés (balcons, jardinières, lanternes,
// cheminées) et intérieur du Bougnat. Tout dépend de l'année quand la colonne Annees le dit.
import * as THREE from 'three/webgpu';
import type { Archive, Decor, Donnees } from '../game/donnees';
import { OBJETS, Poseur, creerMateriauxObjets } from './props';
import { texteEnseigne, toileStore } from './textures';
import { textureAffiche, textureArchive } from './archives';
import { construireCafe } from './cafe';
import type { Mur } from './collision';

/** Position et cap three.js d'une ligne de decor.csv (cm Unreal, lacet Unreal en degrés). */
export const posDecor = (d: Decor) => ({ x: d.Y / 100, y: d.Z / 100, z: -d.X / 100, ry: Math.PI - d.Lacet * Math.PI / 180 });
const ANNEES = ['1939', '1941', '1942'];
const annee = (jour: string) => (jour === '1939' ? '1939' : jour.startsWith('1941') ? '1941' : '1942');

interface Piece { k: string; m: number[] }
/** Affiche qu'on peut lire de près : centre et normale en mètres three.js, année où elle est collée. */
export interface AfficheLisible { an: string; centre: THREE.Vector3; normale: THREE.Vector3; archive: Archive }

export function construireDecor(d: Donnees, pieces: Piece[], estLibre: (x: number, z: number) => boolean) {
  const mats = creerMateriauxObjets();
  const groupe = new THREE.Group(); groupe.name = 'decor';
  const murs: Mur[] = []; const lisibles: AfficheLisible[] = [];
  const parAnnee: Record<string, THREE.Object3D[]> = { 1939: [], 1941: [], 1942: [] };
  const poseurs: Record<string, Poseur> = { tous: new Poseur(), 1939: new Poseur(), 1941: new Poseur(), 1942: new Poseur() };
  const annees = (a: string) => (a ? a.split('|') : []);
  const ranger = (o: THREE.Object3D, a: string) => { const l = annees(a); if (!l.length) groupe.add(o); else for (const x of ANNEES) if (l.includes(x)) { const c = l.length === 1 ? o : o.clone(); (parAnnee[x]).push(c); groupe.add(c); } };
  const pivot = (x: number, y: number, z: number, ry: number) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = ry; return o; };
  const bloque = (x: number, z: number, r: number) => murs.push({ p: [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], y0: 0, y1: 1.2 });
  const RAYON: Record<string, number> = { table: 0.3, fontaine_wallace: 0.65, lampadaire: 0.15, borne: 0.15, tonneau: 0.3, charrette: 0.6, banc: 0.3, sac_charbon: 0.3, caisse: 0.3 };

  for (const l of d.decor) {
    const { x, y, z, ry } = posDecor(l); const s = l.Echelle || 1;
    if (OBJETS[l.Objet]) {
      const a = annees(l.Annees);
      if (!a.length) poseurs.tous.ajouter(l.Objet, x, y, z, ry, s); else for (const an of a) poseurs[an]?.ajouter(l.Objet, x, y, z, ry, s);
      if (RAYON[l.Objet] && y < 0.5 && !a.length) bloque(x, z, RAYON[l.Objet]);
      continue;
    }
    const o = pivot(x, y, z, ry);
    if (l.Objet === 'enseigne' || l.Objet === 'plaque') {
      const tex = texteEnseigne(l.Texte.split(' / '), l.Objet, l.Objet === 'plaque' ? 512 : 1024, l.Objet === 'plaque' ? 136 : 160);
      const face = new THREE.MeshStandardNodeMaterial({ map: tex, roughness: l.Objet === 'plaque' ? 0.3 : 0.6 });
      const tranche = new THREE.MeshStandardNodeMaterial({ color: l.Objet === 'plaque' ? 0x1d3f7a : 0x22302a, roughness: 0.6 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(l.Largeur, l.Hauteur, 0.06), [tranche, tranche, tranche, tranche, face, tranche]); b.position.z = 0.03; b.castShadow = true; o.add(b);
    } else if (l.Objet === 'vitre') {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l.Largeur, l.Hauteur), new THREE.MeshBasicNodeMaterial({ map: texteEnseigne(l.Texte.split(' / '), 'vitre', 1024, 220), transparent: true, depthWrite: false }));
      m.position.z = 0.02; o.add(m);
      const m2 = m.clone(); m2.rotation.y = Math.PI; m2.position.z = -0.02; o.add(m2);
    } else if (l.Objet === 'store') {
      const [c1, c2] = (l.Texte || '#7a2a22 #e6dcc4').split(' ');
      const geo = new THREE.PlaneGeometry(l.Largeur, l.Hauteur, 1, 6); const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) { const t = (pos.getY(i) / l.Hauteur) + 0.5; pos.setXYZ(i, pos.getX(i), -(1 - t) * 0.55 - Math.sin((1 - t) * Math.PI) * 0.05, (1 - t) * l.Hauteur); }
      geo.computeVertexNormals();
      const tex = toileStore(c1, c2); tex.repeat.set(l.Largeur / 1.0, 1);
      const m = new THREE.Mesh(geo, new THREE.MeshStandardNodeMaterial({ map: tex, side: THREE.DoubleSide, alphaTest: 0.5, roughness: 0.95 })); m.castShadow = true; o.add(m);
    } else if (l.Objet === 'affiche') {
      const variantes = l.Texte.split(' ;; ');
      for (const [i, an] of ANNEES.entries()) {
        if (l.Annees && !annees(l.Annees).includes(an)) continue;
        const { tex, archive } = textureAffiche(d, variantes[Math.min(i, variantes.length - 1)], an === '1939' ? 'affiche' : 'avis');
        const m = new THREE.Mesh(new THREE.PlaneGeometry(l.Largeur, l.Hauteur), new THREE.MeshStandardNodeMaterial({ map: tex, roughness: 0.95, alphaTest: 0.5 }));
        const p = pivot(x, y, z, ry); m.position.z = 0.02; p.add(m); parAnnee[an].push(p); groupe.add(p);
        const normale = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry));
        if (archive) lisibles.push({ an, centre: new THREE.Vector3(x, y, z).addScaledVector(normale, 0.02), normale, archive });
      }
      continue;
    } else if (l.Objet === 'document') {                                   // archive posée à plat (journal sur le comptoir…)
      const a = d.archives.find(x => x.Name === l.Texte); if (!a) { console.warn('Archive inconnue', l.Texte); continue; }
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l.Largeur, l.Hauteur), new THREE.MeshStandardNodeMaterial({ map: textureArchive(a), roughness: 0.9, alphaTest: 0.5 }));
      m.rotation.x = -Math.PI / 2; m.position.y = 0.004; m.receiveShadow = true; o.add(m);
    } else { console.warn('Objet de décor inconnu', l.Objet); continue; }
    ranger(o, l.Annees);
  }

  // ---------- Détails de façade, déduits des volumes du relevé (masses bâties « bati »)
  const hasard = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const dehors = (x: number, z: number) => estLibre(x, z) && !(x > -23.3 && x < -6.7 && z > 8.2 && z < 17.3);   // pas dans la salle du café
  let graine = 1;
  for (const p of pieces) {
    if (p.k !== 'bati') continue;
    const m = new THREE.Matrix4().fromArray(p.m); const ex = new THREE.Vector3().setFromMatrixColumn(m, 0), ey = new THREE.Vector3().setFromMatrixColumn(m, 1), ez = new THREE.Vector3().setFromMatrixColumn(m, 2), c = new THREE.Vector3().setFromMatrixPosition(m);
    const W = ex.length(), Hh = ey.length(), D = ez.length(); const haut = c.y + Hh / 2; if (Hh < 4 || haut < 6) continue;
    const epais = Math.min(W, D) >= 5;
    const etages = Math.floor((haut - 3.4) / 3.1);
    // Cheminées sur le toit
    const nb = Math.max(1, Math.round(Math.max(W, D) / 9));
    for (let i = 0; i < (epais ? nb : 0); i++) { const t = (i + 0.5) / nb - 0.5; const long = W > D ? ex : ez; const pos = c.clone().addScaledVector(long, t * 0.8); poseurs.tous.ajouter('cheminee', pos.x, haut, pos.z, W > D ? Math.PI / 2 : 0); }
    // Quatre faces : seulement celles qui donnent sur un espace libre
    for (const [axe, larg, prof] of [[ex, D, W], [ex.clone().negate(), D, W], [ez, W, D], [ez.clone().negate(), W, D]] as [THREE.Vector3, number, number][]) {
      const n = axe.clone().normalize(); const centreFace = c.clone().addScaledVector(n, prof / 2);
      if (!dehors(centreFace.x + n.x * 2, centreFace.z + n.z * 2)) continue;
      const tg = new THREE.Vector3(-n.z, 0, n.x); const ry = Math.atan2(n.x, n.z);
      // Fenêtres alignées sur la texture : centre tous les 3 m, à 1,5 m modulo 3 le long de la façade
      const u0 = centreFace.x * tg.x + centreFace.z * tg.z; const debut = Math.ceil((u0 - larg / 2 - 1.5) / 3) * 3 + 1.5;
      for (let u = debut; u <= u0 + larg / 2 - 1; u += 3) {
        const du = u - u0; const base = centreFace.clone().addScaledVector(tg, du);
        if (!dehors(base.x + n.x * 1.2, base.z + n.z * 1.2)) continue;
        for (let k = 0; k < etages; k++) {
          const y = 3.4 + k * 3.1 + 0.8; const h = hasard(graine++);
          if (k === 0 && h < 0.18) poseurs.tous.ajouter('balcon', base.x, y - 0.12, base.z, ry);
          else if (h < 0.28) poseurs.tous.ajouter('jardiniere', base.x + n.x * 0.12, y - 0.02, base.z + n.z * 0.12, ry);
        }
        const h2 = hasard(graine++);
        if (h2 < 0.12 && c.y - Hh / 2 < 0.5) poseurs.tous.ajouter('lanterne_murale', base.x, 2.9, base.z, ry);
      }
    }
  }

  // ---------- Intérieur du Bougnat
  const cafe = construireCafe(d, mats, poseurs.tous);
  groupe.add(cafe.groupe); murs.push(...cafe.murs);

  groupe.add(poseurs.tous.construire(mats));
  for (const an of ANNEES) { const g = poseurs[an].construire(mats); parAnnee[an].push(g); groupe.add(g); }
  return {
    groupe, murs, lisibles,
    reglerAnnee(jour: string) { const a = annee(jour); for (const an of ANNEES) for (const o of parAnnee[an]) o.visible = false; for (const o of parAnnee[a]) o.visible = true; },
  };
}
