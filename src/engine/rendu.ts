// Rendu three.js : WebGPU quand le navigateur le permet, sinon WebGL2 (le repli est géré par WebGPURenderer).
// Chaîne d'image : scène, puis occlusion ambiante (assombrit les creux et les angles), puis saturation réglable.
import * as THREE from 'three/webgpu';
import { mrt, normalView, output, pass, saturation, uniform } from 'three/tsl';
import { ao } from 'three/addons/tsl/display/GTAONode.js';
import { denoise } from 'three/addons/tsl/display/DenoiseNode.js';

export interface Rendu {
  renderer: THREE.WebGPURenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; canvas: HTMLCanvasElement; moteur: string;
  /** 1 = couleurs normales, 0 = noir et blanc. */
  saturation: { value: number };
  dessiner(): void;
}

export async function creerRendu(parent: HTMLElement): Promise<Rendu> {
  const renderer = new THREE.WebGPURenderer({ antialias: true });
  await renderer.init();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.0;
  const canvas = renderer.domElement; parent.append(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 500);
  camera.rotation.order = 'YXZ';
  const taille = () => { const w = parent.clientWidth, h = parent.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  taille(); window.addEventListener('resize', taille);
  const webgpu = !!(renderer.backend as unknown as { isWebGPUBackend?: boolean }).isWebGPUBackend;

  const sat = uniform(1);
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
    chaine.outputNode = saturation(image.mul(facteur.r), sat);
    dessiner = () => chaine.render(); effets = 'occlusion';
  } catch (e) { console.warn('Effets d’image indisponibles, rendu simple.', e); }
  return { renderer, scene, camera, canvas, moteur: `${webgpu ? 'WebGPU' : 'WebGL2'} · ${effets}`, saturation: sat, dessiner };
}
