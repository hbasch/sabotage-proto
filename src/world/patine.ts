// Vieillissement des murs, commun aux murs du relevé et aux immeubles héros : salissure à grande échelle, coulures
// verticales, remontées d'humidité au pied, enduit tombé sur les moellons. Masques de Sources/Textures_Vieillissement
// (T_Patine_Mur : R salissure, G coulures, B taches moyennes), plaqués en mètres le long du mur.
import * as THREE from 'three/webgpu';
import { float, mix, smoothstep, texture, vec2, vec3 } from 'three/tsl';
import { RACINE } from '../engine/racine';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Noeud = any;                                  // nœuds TSL de types variés (float, vec2…)
let tPatine: THREE.Texture | null = null;
function masques(): THREE.Texture {
  if (!tPatine) {
    tPatine = new THREE.TextureLoader().load(`${RACINE}textures/patine.jpg`);
    tPatine.wrapS = tPatine.wrapT = THREE.RepeatWrapping; tPatine.anisotropy = 8;
  }
  return tPatine;
}

/** Facteurs de patine pour un mur. `u` : abscisse le long du mur (m), `v` : hauteur au-dessus du sol (m),
 *  `graine` : décalage pour que deux murs voisins ne se ressemblent pas. */
export function patine(u: Noeud, v: Noeud, graine: Noeud) {
  const t = masques();
  const grand = texture(t, vec2(u, v).div(7.5).add(graine)).r;
  const moyen = texture(t, vec2(u, v).div(2.7).add(graine.mul(1.7))).b;
  const coul = texture(t, vec2(u.div(2.4), v.div(6)).add(graine.mul(0.6))).g;
  // Les coulures partent du haut et s'effacent vers le bas ; plus marquées là où le mur est déjà sale.
  const coulures = coul.mul(smoothstep(0.25, 0.75, grand.add(0.15))).mul(smoothstep(-1, 6, v));
  // Remontées d'humidité : une bande sombre et un peu verte au pied, au bord irrégulier.
  const humide = smoothstep(1.5, 0.15, v.add(moyen.sub(0.5).mul(0.9)));
  const sale = mix(float(1), float(0.74), smoothstep(0.35, 0.9, grand)).mul(mix(float(1), float(0.9), moyen));
  const teinte = vec3(1).mul(sale).mul(float(1).sub(coulures.mul(0.24))).mul(mix(vec3(1), vec3(0.7, 0.72, 0.64), humide.mul(0.85)));
  // Enduit tombé : quelques plaques, surtout à hauteur d'homme, là où les deux masques se rejoignent.
  const tombe = smoothstep(0.72, 0.76, moyen.mul(0.6).add(grand.mul(0.45))).mul(smoothstep(4.5, 1.5, v));
  return { teinte, tombe, humide };
}
