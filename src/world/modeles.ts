// Props venus d'Unreal (tools/props) : GLB en mètres (repère glTF) + materiaux.json qui traduit les
// Material Instances d'Unreal en matériaux PBR. Un objet de decor.csv dont le nom figure dans data/props.csv
// prend le modèle ; sinon, ou si le fichier manque, il garde sa version procédurale (props.ts).
import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RACINE } from '../engine/racine';
import type { PropModele } from '../game/donnees';

export interface Piece { geo: THREE.BufferGeometry; mat: THREE.Material; role?: string }
interface MatInfo {
  base?: string; normale?: string; orm?: string; couleur?: string; rugosite?: number; metal?: number;
  transparent?: boolean; opacite?: number; decoupe?: boolean; emissif?: string; masque_emissif?: string; role?: string; garder?: boolean;
}

const DOSSIER = `${RACINE}props/`;
const chargeurTex = new THREE.TextureLoader();
const textures = new Map<string, THREE.Texture>();
function tex(f: string, srgb: boolean): THREE.Texture {
  let t = textures.get(f);
  if (!t) {
    t = chargeurTex.load(DOSSIER + 'tex/' + f); t.flipY = false; t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; textures.set(f, t);
  }
  return t;
}

let infos: Promise<{ materiaux: Record<string, MatInfo> } | null> | null = null;
const materiaux = new Map<string, THREE.Material>();
// Défense passive (1941, 1942) : les verres des réverbères et lanternes sont peints en bleu.
const verres: { m: THREE.MeshStandardNodeMaterial; couleur: THREE.Color; opacite: number }[] = [];
let bleu = false;
function peindre(v: (typeof verres)[number]) { v.m.color.copy(bleu ? new THREE.Color(0x1f2c4d) : v.couleur); v.m.opacity = bleu ? 0.9 : v.opacite; }
export function defensePassive(active: boolean): void { bleu = active; verres.forEach(peindre); }
function materiau(nom: string, info: MatInfo | undefined, origine: THREE.Material): { mat: THREE.Material; role?: string } {
  if (!info || info.garder) return { mat: origine };
  let m = materiaux.get(nom);
  if (!m) {
    const s = new THREE.MeshStandardNodeMaterial({ color: info.couleur ?? 0xffffff, roughness: info.rugosite ?? 0.7, metalness: info.metal ?? 0 });
    if (info.base) s.map = tex(info.base, true);
    if (info.normale) s.normalMap = tex(info.normale, false);
    if (info.orm) { const o = tex(info.orm, false); s.aoMap = o; s.roughnessMap = o; s.metalnessMap = o; s.aoMapIntensity = 0.8; }
    if (info.transparent) { s.transparent = true; s.opacity = info.opacite ?? 0.5; s.depthWrite = false; }
    if (info.decoupe) { s.alphaTest = 0.4; s.side = THREE.DoubleSide; }
    if (info.emissif) { s.emissive = new THREE.Color(info.emissif); s.emissiveIntensity = 0; if (info.masque_emissif) s.emissiveMap = tex(info.masque_emissif, true); }
    s.name = nom; m = s; materiaux.set(nom, m);
    if (info.role === 'verre') { verres.push({ m: s, couleur: s.color.clone(), opacite: s.opacity }); peindre(verres[verres.length - 1]); }
  }
  return { mat: m, role: info.role };
}

const gltf = new GLTFLoader();
const pieces = new Map<string, Promise<Piece[] | null>>();
/** Pièces d'un modèle, une géométrie par matériau, dans le repère du proto : mètres, y en haut, l'avant
 *  d'Unreal (+X) tourné vers -z, puis la rotation et l'échelle de props.csv. */
export function piecesModele(p: PropModele): Promise<Piece[] | null> {
  const cle = `${p.Fichier}|${p.Rotation}|${p.Echelle}|${p.DecalageY}|${p.Centrer}|${p.Masquer}`;
  let r = pieces.get(cle);
  if (!r) {
    infos ??= fetch(DOSSIER + 'materiaux.json').then(x => x.json()).catch(() => null);
    r = Promise.all([infos, gltf.loadAsync(DOSSIER + p.Fichier + '.glb')]).then(([inf, g]) => {
      const e = Number(p.Echelle) || 1, masques = new Set((p.Masquer ?? '').split('|').map(m => m.trim()).filter(Boolean));
      const corr = new THREE.Matrix4().makeTranslation(0, Number(p.DecalageY) || 0, 0)
        .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2 + (Number(p.Rotation) || 0) * Math.PI / 180)).multiply(new THREE.Matrix4().makeScale(e, e, e));
      g.scene.updateMatrixWorld(true);
      if (p.Centrer === '1') {                                     // pivot dans un coin chez Unreal : on recentre en plan
        const c = new THREE.Box3().setFromObject(g.scene).getCenter(new THREE.Vector3());
        g.scene.position.x -= c.x; g.scene.position.z -= c.z; g.scene.updateMatrixWorld(true);
      }
      const parMat = new Map<THREE.Material, { geos: THREE.BufferGeometry[]; role?: string }>();
      g.scene.traverse(o => {
        const m = o as THREE.Mesh; if (!m.isMesh) return;
        const src = [m.material].flat()[0] as THREE.Material;
        if (masques.has(src.name)) return;
        const { mat, role } = materiau(src.name, inf?.materiaux[src.name], src);
        const geo = m.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(corr, m.matrixWorld));
        for (const n of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv', 'tangent'].includes(n)) geo.deleteAttribute(n);
        (parMat.get(mat) ?? parMat.set(mat, { geos: [], role }).get(mat)!).geos.push(geo);
      });
      return [...parMat].map(([mat, { geos, role }]) => ({ mat, role, geo: geos.length > 1 ? mergeGeometries(geos) ?? geos[0] : geos[0] }));
    }).catch(e => { console.warn('Prop introuvable', p.Fichier, e); return null; });
    pieces.set(cle, r);
  }
  return r;
}

/** Les props déclarés (data/props.csv), par nom d'objet. */
export const PROPS = new Map<string, PropModele>();
export function declarerProps(liste: PropModele[]): void { PROPS.clear(); for (const p of liste) PROPS.set(p.Name, p); }
