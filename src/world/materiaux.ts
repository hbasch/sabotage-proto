// Matériaux du quartier. Les textures sont plaquées en coordonnées du monde (mètres) :
// des volumes de tailles différentes reçoivent ainsi des fenêtres et des pavés à la même échelle.
import * as THREE from 'three/webgpu';
import { dot, float, floor, hash, mix, normalMap, normalWorld, positionWorld, select, smoothstep, step, texture, uniform, vec2, vec3 } from 'three/tsl';
import { RACINE } from '../engine/racine';
import * as T from './textures';
import { patine } from './patine';

export interface Materiaux { parGenre: Record<string, THREE.Material>; sol: THREE.Material; calfeutre: { value: number } }

export function creerMateriaux(ySolChambre = 8.63, boiteChambre: [number, number, number, number] = [0, 0, 0, 0]): Materiaux {
  const calfeutre = uniform(0);                              // 0 en 1939, 1 à partir de 1941 : vitres peintes, volets tirés
  const tEnduit = T.enduit(), tFacade = T.facade(false), tFacadeNuit = T.facade(true), tRdc = T.rezDeChaussee(), tZinc = T.zinc(), tPaves = T.paves(), tCarrelage = T.carrelage();

  // Textures scannées (Poly Haven, les mêmes que dans Unreal) : grain d'enduit, pavés.
  const chargeur = new THREE.TextureLoader();
  const scan = (f: string, srgb = true) => { const tx = chargeur.load(`${RACINE}textures/${f}`); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.anisotropy = 8; if (srgb) tx.colorSpace = THREE.SRGBColorSpace; return tx; };
  const sEnduit = scan('enduit.jpg'), sMoellons = scan('moellons.jpg'), sPaves = scan('paves.jpg'), sPavesN = scan('paves_n.jpg', false), sPavesR = scan('paves_r.jpg', false);
  const lum = vec3(0.299, 0.587, 0.114);

  // Coordonnée le long d'un mur, quelle que soit son orientation.
  const tangente = vec2(normalWorld.z.negate(), normalWorld.x);
  const u = dot(positionWorld.xz, tangente), v = positionWorld.y;
  const dessus = step(0.6, normalWorld.y);                   // faces tournées vers le ciel
  const pied = mix(float(0.62), float(1), smoothstep(0, 1.6, v));   // assombrit le bas des murs (fausse occlusion)

  const mat = (couleur: unknown, rugosite = 0.92) => { const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide }); (m as unknown as { colorNode: unknown }).colorNode = couleur; m.roughness = rugosite; m.metalness = 0; return m; };

  // Façades des masses bâties : rez-de-chaussée, puis étages à fenêtres. Une teinte par maison (tous les 9 m).
  const maison = floor(u.div(9)).add(floor(positionWorld.x.add(positionWorld.z).div(60)).mul(7.3));
  const teinte = mix(vec3(1.0, 0.93, 0.78), vec3(0.86, 0.8, 0.74), hash(maison)).mul(mix(float(0.86), float(1.04), hash(maison.add(31))));
  const uvEtage = vec2(u.div(3), v.sub(3.4).div(3.1));
  const etage = mix(texture(tFacade, uvEtage), texture(tFacadeNuit, uvEtage), calfeutre);
  const rdc = texture(tRdc, vec2(u.div(3), v.div(3.4)));
  // Grain de l'enduit scanné, ramené autour de 1 : la couleur reste celle de la maison, comme dans Unreal.
  const grainEnduit = texture(sEnduit, vec2(u, v).div(2.4)).rgb.dot(lum).div(0.24).pow(0.45);
  // Patine (salissure, coulures, humidité au pied, enduit tombé), décalée d'une maison à l'autre.
  const pat = patine(u, v, vec2(hash(maison), hash(maison.add(17))).mul(5));
  const moellons = texture(sMoellons, vec2(u, v).div(1.8)).rgb.mul(0.92);
  const mur = select(v.lessThan(3.4), rdc, etage).rgb.mul(teinte).mul(pied).mul(grainEnduit).mul(pat.teinte);
  const toit = texture(tZinc, positionWorld.xz.div(2)).rgb;
  const facade = mat(mix(mur, toit, dessus));

  // Murs nus du relevé (cours, pignons, murs de soutènement) : enduit patiné, moellons là où il est tombé.
  // Une teinte d'enduit par pan de mur (tous les 11 m) : crème, ocre clair, gris rosé, comme les façades voisines.
  const pan = floor(u.div(11)).add(floor(positionWorld.x.sub(positionWorld.z).div(45)).mul(3.1));
  const teintePan = mix(mix(vec3(1.0, 0.9, 0.7), vec3(0.96, 0.78, 0.55), hash(pan)), vec3(0.92, 0.76, 0.68), hash(pan.add(5)).mul(0.7));
  const uni = (r: number, g: number, b: number) => mix(teintePan.mul(vec3(r, g, b)).mul(grainEnduit).mul(pat.teinte), moellons.mul(pat.teinte), pat.tombe).mul(pied);
  void tEnduit;
  const plat = (hex: number, rug = 0.9) => new THREE.MeshStandardNodeMaterial({ color: hex, roughness: rug, metalness: 0, side: THREE.DoubleSide });
  const c = (hex: number) => { const k = new THREE.Color(hex); return vec3(k.r, k.g, k.b); };

  // Pavés scannés : couleur, relief (carte de normales) et rugosité ; un carreau de texture fait 2,5 m.
  const uvSol = positionWorld.xz.div(2.5);
  const sol = mat(texture(sPaves, uvSol).rgb.mul(1.15), 0.95);
  sol.normalNode = normalMap(texture(sPavesN, uvSol)); sol.roughnessNode = texture(sPavesR, uvSol).r;
  void tPaves;
  // Chambre de bonne : parquet, plinthe, papier peint jusqu'à 2,5 m, plâtre au-dessus et au plafond.
  const hCh = positionWorld.y.sub(ySolChambre);
  const parquet = texture(scan('planches.jpg'), positionWorld.xz.div(vec2(1.1, 2.2))).rgb.mul(vec3(0.62, 0.45, 0.3)).mul(1.5);
  const papier = texture(T.papierPeint(), vec2(u, v).div(0.9)).rgb.mul(mix(float(1), float(0.86), pat.teinte.x.oneMinus().mul(2).clamp(0, 1)));
  const platre = vec3(0.9, 0.87, 0.8).mul(grainEnduit.mul(0.3).add(0.7));
  const murCh = mix(vec3(0.3, 0.2, 0.13), mix(papier, platre, step(2.5, hCh)), step(0.12, hCh));
  // Les murs voisins du relevé qui ferment la chambre reçoivent le même papier peint, côté pièce.
  const [cx0, cz0, cx1, cz1] = boiteChambre;
  const dansChambre = step(cx0, positionWorld.x).mul(step(positionWorld.x, cx1)).mul(step(cz0, positionWorld.z)).mul(step(positionWorld.z, cz1)).mul(step(-0.05, hCh)).mul(step(hCh, 4.4));
  const matChambre = mat(mix(murCh, mix(platre, parquet, step(hCh, float(0.3))), step(0.6, normalWorld.y.abs())), 0.85);
  const parGenre: Record<string, THREE.Material> = {
    bati: facade, fond: facade,
    cloture: mat(mix(uni(0.95, 0.92, 0.85), vec3(0.56, 0.53, 0.48).mul(grainEnduit), dessus)),   // mur de clôture bas : enduit, chaperon de pierre (pas de zinc)
    immeuble: mat(mix(uni(1.0, 0.97, 0.9), mix(murCh, platre, step(0.6, normalWorld.y.abs())), dansChambre)), chambre: matChambre, cafe: mat(vec3(0.93, 0.86, 0.72).mul(grainEnduit).mul(mix(float(0.8), float(1), smoothstep(0, 1.2, v)))),   // salle du Bougnat : enduit peint propre, sans enduit tombé
    plafond: plat(0xd8d2c2), carrelage: mat(texture(tCarrelage, positionWorld.xz.div(0.44)).rgb, 0.6),   // carreaux de ciment de 22 cm
    toit: mat(texture(tZinc, positionWorld.xz.add(positionWorld.y).div(2)).rgb), gouttiere: plat(0x5c6164), garde: plat(0x8d887c, 0.9), lanterne: mat(mix(c(0xe8e2c8), c(0x26304a), calfeutre), 0.4),
    fenetre: mat(mix(c(0x46525a), c(0x1c2230), calfeutre), 0.35), // Vitrine du café : claire en 1939, passée au bleu de la défense passive ensuite (plus opaque).
    vitre: Object.assign(mat(mix(c(0x8fa3a8), c(0x2f4f86), calfeutre), 0.1), { transparent: true, depthWrite: false, opacityNode: mix(float(0.32), float(0.8), calfeutre) }),
    facade_cafe: plat(0x2a3d31, 0.5),
    devanture: plat(0x26382d, 0.55), porte: plat(0x3e4a44, 0.7),
    tronc: plat(0x4a4038), feuillage: plat(0x5f7a4c), reverbere: plat(0x2e3133, 0.5), sacs: plat(0x8d8268),
  };
  return { parGenre, sol, calfeutre };
}
