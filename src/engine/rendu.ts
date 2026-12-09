// Rendu three.js : WebGPU quand le navigateur le permet, sinon WebGL2 (le repli est géré par WebGPURenderer).
// Chaîne d'image : scène, puis occlusion ambiante (assombrit les creux et les angles), puis saturation réglable.
import * as THREE from 'three/webgpu';
import { dot, float, select, vec4, length, mix, mrt, normalView, output, pass, rand, saturation, screenUV, smoothstep, time, uniform, vec3 } from 'three/tsl';
import { ao } from 'three/addons/tsl/display/GTAONode.js';
import { denoise } from 'three/addons/tsl/display/DenoiseNode.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { RACINE } from './racine';

export interface Rendu {
  renderer: THREE.WebGPURenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; canvas: HTMLCanvasElement; moteur: string;
  /** 1 = couleurs normales, 0 = noir et blanc. */
  saturation: { value: number };
  teinte: { value: THREE.Color };
  dessiner(): void;
}

export async function creerRendu(parent: HTMLElement): Promise<Rendu> {
  const renderer = new THREE.WebGPURenderer({ antialias: true });
  await renderer.init();
  renderer.setPixelRatio(1);   // pas de rendu en 2x sur les écrans haute densité : l'occlusion et le débruitage coûtent par pixel
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;   // le tonemapper filmique d'Unreal
  const canvas = renderer.domElement; parent.append(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 500);
  camera.rotation.order = 'YXZ';
  const taille = () => { const w = parent.clientWidth, h = parent.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  taille(); window.addEventListener('resize', taille);
  const webgpu = !!(renderer.backend as unknown as { isWebGPUBackend?: boolean }).isWebGPUBackend;

  // Reflets : une petite carte d'environnement (ciel, horizon, sol) pour que le verre, le zinc et les métaux
  // reflètent quelque chose au lieu de virer au noir. Faible : l'éclairage reste celui du soleil et du ciel.
  try {
    const env = new THREE.Scene(); const geo = new THREE.SphereGeometry(10, 32, 16); const pos = geo.attributes.position; const cols = new Float32Array(pos.count * 3);
    const sol = new THREE.Color(0x7d766a), horizon = new THREE.Color(0xe2e6e4), zenith = new THREE.Color(0x86a9d4), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / 10; if (y < 0) c.copy(horizon).lerp(sol, Math.min(1, -y * 4)); else c.copy(horizon).lerp(zenith, Math.min(1, y * 1.6)); cols.set([c.r, c.g, c.b], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    env.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(env, 0.02).texture; scene.environmentIntensity = 0.35;
  } catch (e) { console.warn('Pas de carte d’environnement.', e); }
  // Puis le ciel couvert d'Unreal (Poly Haven « kloofendal overcast ») : lumière d'ambiance et reflets, comme la SkyLight.
  // Intensité de ce ciel réglée selon le moment de la journée (quartier.ts, reglerMoment).
  new HDRLoader().load(`${RACINE}textures/ciel_couvert.hdr`, hdr => { hdr.mapping = THREE.EquirectangularReflectionMapping; scene.environment = hdr; }, undefined, () => {});

  const sat = uniform(1);
  const teinteAnnee = uniform(new THREE.Color(1, 1, 1));   // étalonnage de l'année (quartier.teinteJour)
  let dessiner = () => renderer.render(scene, camera);
  let effets = 'sans effets';
  try {
    const chaine = new THREE.RenderPipeline(renderer);
    const passe = pass(scene, camera);
    passe.setMRT(mrt({ output, normal: normalView }));
    const occlusion = ao(passe.getTextureNode('depth'), passe.getTextureNode('normal'), camera);
    occlusion.resolutionScale = 0.5; occlusion.radius.value = 0.6;
    // L'occlusion brute est granuleuse : on la lisse en respectant les arêtes (profondeur et normales).
    const lisse = denoise(occlusion.getTextureNode(), passe.getTextureNode('depth'), passe.getTextureNode('normal'), camera);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const image: any = passe.getTextureNode('output'), facteur: any = lisse;     // les types de three ne décrivent pas ces nœuds
    // Grain de pellicule très léger et coins un peu assombris : la même matière que les archives.
    const grain = rand(screenUV.mul(1000).add(time.mul(37.1).fract())).sub(0.5).mul(0.02);
    const coins = mix(float(0.8), float(1), smoothstep(0.78, 0.32, length(screenUV.sub(0.5))));
    // Pas de halo (BloomNode) : sous WebGL2 il noircit parfois toute l'image. Pixels NaN écartés.
    const lumBrute = dot(image, vec3(0.333));
    const propre: any = select(lumBrute.greaterThanEqual(0).and(lumBrute.lessThan(64)), image, vec4(0, 0, 0, 1));
    // Étalonnage léger, façon pellicule : ombres un peu froides, hautes lumières chaudes, contraste doux.
    const base: any = propre.mul(facteur.r);
    const lum = dot(base, vec3(0.2126, 0.7152, 0.0722));
    const teinte = mix(vec3(0.94, 0.98, 1.05), vec3(1.05, 1.0, 0.92), smoothstep(0.05, 0.7, lum));
    const etalonne = base.mul(teinte).max(0).div(0.18).pow(1.08).mul(0.18);   // contraste autour du gris moyen (image linéaire)
    chaine.outputNode = saturation(etalonne.mul(teinteAnnee), sat.mul(0.92)).mul(coins).add(grain);
    dessiner = () => chaine.render(); effets = 'occlusion';
  } catch (e) { console.warn('Effets d’image indisponibles, rendu simple.', e); }
  // Fenêtre repliée (taille nulle) : rien à dessiner, et WebGPU refuse les cibles vides.
  const dessinerSiVisible = () => { if (canvas.width > 0 && canvas.height > 0) dessiner(); };
  return { renderer, scene, camera, canvas, moteur: `${webgpu ? 'WebGPU' : 'WebGL2'} · ${effets}`, saturation: sat, teinte: teinteAnnee, dessiner: dessinerSiVisible };
}
