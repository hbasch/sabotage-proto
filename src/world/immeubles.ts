// Immeubles héros : les mêmes immeubles que dans Unreal (générés par Blender, Sources/Blender_Montmartre_Hero),
// convertis en GLB (tools/heros) et posés le long des rues (data/immeubles.csv). Les matériaux reprennent ceux
// d'Unreal : enduit tuilé teinté, moellons là où l'enduit est tombé, suie et humidité, peinture écaillée.
// Couleurs de sommets « Col » : R crasse et suie, G humidité, B usure (enduit tombé, peinture écaillée, rouille).
import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { color, float, mix, smoothstep, texture, triplanarTexture, vec3, vertexColor, positionLocal, vec2 } from 'three/tsl';
import type { Donnees, Immeuble, ModeleImmeuble } from '../game/donnees';
import type { Mur } from './collision';
import { RACINE } from '../engine/racine';
import { patine } from './patine';

const TEINTES: Record<string, number> = { jaune: 0xe8d6a8, creme: 0xeee2c6, blanc: 0xefebe2, rose: 0xe8cbb9, gris: 0xd6d2c8, ocre: 0xdfc092 };
const VOLETS = [0x9aa9ad, 0x7d8b78, 0xb9b4a6, 0x7b8e99, 0x8f9c8a];
const PORTES = [0x2e4a3b, 0x5a3a28, 0x3b4a5a, 0x6a2a22];

/** Position three.js (coin gauche de la façade) et cap d'une ligne de immeubles.csv. */
export const posImmeuble = (i: Immeuble) => ({ x: i.Y / 100, y: i.Z / 100, z: -i.X / 100, ry: Math.PI - i.Lacet * Math.PI / 180 });

/** Les murs couverts par un immeuble héros : on n'y pose ni boutique, ni porte, ni affiche. */
export function couvert(d: Donnees, x: number, z: number): boolean {
  return d.immeubles.some(i => {
    const m = d.immeublesModeles.find(k => k.Name === i.Modele); if (!m) return false;
    const p = posImmeuble(i); const dx = Math.cos(p.ry), dz = -Math.sin(p.ry), nx = Math.sin(p.ry), nz = Math.cos(p.ry);
    const v = (x - p.x) * dx + (z - p.z) * dz, w = (x - p.x) * nx + (z - p.z) * nz;
    return v > -0.5 && v < m.Largeur + 0.5 && Math.abs(w) < 1.6;
  });
}

export function construireImmeubles(d: Donnees) {
  const groupe = new THREE.Group(); groupe.name = 'immeubles';
  const murs: Mur[] = [];
  // Les ferronneries et petits détails (40 % des triangles) ne se dessinent qu'à moins de 35 m.
  const details: { x: number; z: number; meshes: THREE.Mesh[] }[] = [];
  const DETAILS = new Set(['HER_Fer', 'HER_Fonte', 'HER_Laiton', 'HER_Dentelle', 'HER_Decal_Affiche', 'HER_Email_Numero']);
  const chargeur = new THREE.TextureLoader();
  const cache = new Map<string, THREE.Texture>();
  const tex = (f: string, srgb = true) => {
    let t = cache.get(f); if (t) return t;
    t = chargeur.load(`${RACINE}textures/${f}`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    cache.set(f, t); return t;
  };
  const vc = vertexColor();
  // Projection sur trois plans en coordonnées locales de l'immeuble : pas d'UV à transporter, pas de couture.
  const tri = (f: string, echelle: number) => triplanarTexture(texture(tex(f)), null, null, float(echelle));
  /** Le grain d'une texture autour de 1 (sa luminance divisée par la moyenne), adouci : la couleur vient de la teinte. */
  const grain = (f: string, echelle: number, moyenne: number, force = 0.6) => tri(f, echelle).rgb.dot(vec3(0.299, 0.587, 0.114)).div(moyenne).pow(force);

  // Matériaux partagés
  const std = (o: ConstructorParameters<typeof THREE.MeshStandardNodeMaterial>[0]) => new THREE.MeshStandardNodeMaterial(o);
  const pierre = std({ roughness: 0.85 }); pierre.colorNode = color(0xe9e1cf).mul(grain('enduit.jpg', 1.1, 0.24, 0.5)).mul(float(1).sub(vc.r.mul(0.5)));
  const fer = std({ roughness: 0.55, metalness: 0.55 }); fer.colorNode = mix(color(0x1e1d1b), color(0x5a3422), smoothstep(0.5, 0.8, vc.b));
  const laiton = std({ color: 0xb4924e, roughness: 0.32, metalness: 0.85 });
  const zinc = std({ roughness: 0.5, metalness: 0.55 }); zinc.colorNode = color(0x8b9196).mul(mix(float(1), tri('tole.jpg', 0.5).r.mul(0.6).add(0.55), float(0.35))).mul(float(1).sub(vc.r.mul(0.4)));
  const brique = std({ roughness: 0.9 }); brique.colorNode = color(0x8e5040).mul(grain('enduit.jpg', 1.6, 0.24, 0.8)).mul(float(1).sub(vc.r.mul(0.5)));
  const terre = std({ color: 0xa65e3e, roughness: 0.85 });
  const vitre = std({ color: 0x1b2327, roughness: 0.06, metalness: 0.1 });
  const interieur = std({ color: 0x2b2722, roughness: 0.95 });
  const dentelle = std({ map: tex('dentelle.png'), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.9 });
  const affiche = std({ map: tex('defense_afficher.png'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, roughness: 0.9 });
  const numero = std({ map: tex('plaque_numero.png'), roughness: 0.3 });
  const fenetre = std({ roughness: 0.7 }); fenetre.colorNode = peinte(0xddd8ca, 'planches.jpg', 0.9);

  /** Bois ou fer peint : la couleur, le grain du bois sous la peinture, écaillée là où l'usure (B) est forte. */
  function peinte(c: number, detail: string, echelle: number) {
    const nu = tri('bois_nu.jpg', 0.8).rgb;
    return mix(color(c).mul(grain(detail, echelle, 0.22, 0.5)), nu, smoothstep(0.55, 0.75, vc.b)).mul(float(1).sub(vc.r.mul(0.45)));
  }
  function enduit(teinte: number, k: number) {
    const m = std({ roughness: 0.93 });
    // Patine en mètres sur la façade (plan z = 0 de l'immeuble), décalée d'un immeuble à l'autre.
    const pat = patine(positionLocal.x.add(positionLocal.z), positionLocal.y, vec2(k * 0.37, k * 0.61));
    const base = color(teinte).mul(grain('enduit.jpg', 0.42, 0.24, 0.45)).mul(pat.teinte);
    const tombe = smoothstep(0.42, 0.58, vc.b);
    const c = mix(base, tri('moellons.jpg', 0.55).rgb.mul(0.95).mul(pat.teinte), tombe);
    m.colorNode = c.mul(float(1).sub(vc.r.mul(0.55))).mul(mix(vec3(1), vec3(0.8, 0.82, 0.76), vc.g));
    return m;
  }
  const soubassement = std({ roughness: 0.8 }); soubassement.colorNode = peinte(0x6d7468, 'enduit.jpg', 0.9);

  const chargeurGltf = new GLTFLoader();
  const modeles = new Map<string, Promise<THREE.Group | null>>();
  const charger = (m: ModeleImmeuble) => {
    let p = modeles.get(m.Name);
    if (!p) { p = chargeurGltf.loadAsync(`${RACINE}immeubles/${m.Fichier}`).then(g => g.scene).catch(e => { console.warn('Immeuble introuvable', m.Fichier, e); return null; }); modeles.set(m.Name, p); }
    return p;
  };

  d.immeubles.forEach((i, k) => {
    const m = d.immeublesModeles.find(x => x.Name === i.Modele); if (!m) return;
    const p = posImmeuble(i);
    // Façade 36 cm devant le mur du relevé : les fenêtres et la porte, en retrait de 28 et 20 cm dans leurs tableaux,
    // restent devant la boîte grise qui sert de volume. Comme une maison un peu en saillie sur sa voisine.
    const AVANCEE = 0.36;
    const pivot = new THREE.Group(); pivot.position.set(p.x + Math.sin(p.ry) * AVANCEE, p.y, p.z + Math.cos(p.ry) * AVANCEE); pivot.rotation.y = p.ry; groupe.add(pivot);
    // Matériaux propres à l'immeuble : teinte de l'enduit, couleur des volets et de la porte
    const propres: Record<string, THREE.Material> = {
      HER_Enduit: enduit(TEINTES[m.Teinte] ?? TEINTES.creme, k), HER_Soubassement: soubassement,
      HER_Bois_Volet: Object.assign(std({ roughness: 0.75 }), { colorNode: peinte(VOLETS[k % VOLETS.length], 'planches.jpg', 0.9) }),
      HER_Bois_Porte: Object.assign(std({ roughness: 0.6 }), { colorNode: peinte(PORTES[k % PORTES.length], 'porte.jpg', 0.7) }),
      HER_Bois_Fenetre: fenetre, HER_Pierre: pierre, HER_Fer: fer, HER_Fonte: fer, HER_Laiton: laiton, HER_Zinc: zinc,
      HER_Brique: brique, HER_TerreCuite: terre, HER_Vitre: vitre, HER_Interieur: interieur, HER_Dentelle: dentelle,
      HER_Decal_Affiche: affiche, HER_Email_Numero: numero,
    };
    void charger(m).then(scene => {
      if (!scene) return;
      const c = scene.clone(true);
      c.traverse(o => {
        if (!(o instanceof THREE.Mesh)) return;
        const nom = (Array.isArray(o.material) ? o.material[0] : o.material)?.name ?? o.name;
        // Couleurs de sommets livrées sur 4 octets : on les repasse en trois flottants (lecture sûre en WebGL comme en WebGPU).
        const col = o.geometry.attributes.color;
        if (col && col.itemSize === 4) { const f = new Float32Array(col.count * 3); for (let i = 0; i < col.count; i++) { f[i * 3] = col.getX(i); f[i * 3 + 1] = col.getY(i); f[i * 3 + 2] = col.getZ(i); } o.geometry.setAttribute('color', new THREE.BufferAttribute(f, 3)); }
        // Pièces sombres derrière les fenêtres : 4,6 m de profondeur à l'origine, elles ressortaient dans les cours
        // derrière les murs minces. Ramenées à 55 cm.
        if (nom === 'HER_Interieur') { o.scale.z = 0.12; o.castShadow = false; }
        o.userData.her = nom; o.material = propres[nom] ?? pierre; o.castShadow = nom !== 'HER_Dentelle' && nom !== 'HER_Decal_Affiche'; o.receiveShadow = true;
      });
      pivot.add(c);
      const proches: THREE.Mesh[] = []; c.traverse(o => { if (o instanceof THREE.Mesh && DETAILS.has(o.userData.her)) proches.push(o); });
      details.push({ x: p.x + Math.cos(p.ry) * m.Largeur / 2, z: p.z - Math.sin(p.ry) * m.Largeur / 2, meshes: proches });
    });
    // Collision : la saillie, plus les volets ouverts et les appuis du rez-de-chaussée
    const dx = Math.cos(p.ry), dz = -Math.sin(p.ry), nx = Math.sin(p.ry), nz = Math.cos(p.ry); const L = m.Largeur, e = AVANCEE + 0.3;
    murs.push({ p: [[p.x, p.z], [p.x + dx * L, p.z + dz * L], [p.x + dx * L + nx * e, p.z + dz * L + nz * e], [p.x + nx * e, p.z + nz * e]], y0: 0, y1: 3 });
  });
  /** Défense passive : vitres peintes en bleu nuit, mates. */
  const calfeutrer = (actif: boolean) => { vitre.color.setHex(actif ? 0x24345c : 0x1b2327); vitre.roughness = actif ? 0.6 : 0.06; };
  return {
    calfeutrer,
    groupe, murs,
    /** À chaque image : montre les détails des immeubles proches du joueur. */
    suivre(x: number, z: number) { for (const d of details) { const v = Math.hypot(d.x - x, d.z - z) < 35; if (d.meshes[0] && d.meshes[0].visible !== v) for (const m of d.meshes) m.visible = v; } },
  };
}
