// Archives dans la 3D : la feuille d'une archive (feuilles.ts) devient une texture, tenue à jour quand le scan arrive.
import * as THREE from 'three/webgpu';
import type { Archive, Donnees } from '../game/donnees';
import { feuille } from './feuilles';
import { panneau } from './textures';

const textures = new Map<string, THREE.CanvasTexture>();
export function textureArchive(a: Archive): THREE.CanvasTexture {
  let t = textures.get(a.Name); if (t) return t;
  const f = feuille(a); const tex = new THREE.CanvasTexture(f.canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  f.changer(() => { tex.needsUpdate = true; }); textures.set(a.Name, tex); return tex;
}

/** Une affiche du décor : une archive si la valeur est un Name d'archives.csv, sinon un texte « ligne / ligne ». */
export function textureAffiche(d: Donnees, valeur: string, style: 'affiche' | 'avis'): { tex: THREE.Texture; archive?: Archive } {
  const archive = d.archives.find(a => a.Name === valeur);
  return archive ? { tex: textureArchive(archive), archive } : { tex: panneau(valeur.split(' / '), style) };
}

