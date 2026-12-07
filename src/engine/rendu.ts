// Rendu three.js : WebGPU quand le navigateur le permet, sinon WebGL2 (le repli est géré par WebGPURenderer).
import * as THREE from 'three/webgpu';

export interface Rendu { renderer: THREE.WebGPURenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; canvas: HTMLCanvasElement; moteur: string }

export async function creerRendu(parent: HTMLElement): Promise<Rendu> {
  const renderer = new THREE.WebGPURenderer({ antialias: true });
  await renderer.init();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const canvas = renderer.domElement; parent.append(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 400);
  camera.rotation.order = 'YXZ';
  const taille = () => { const w = parent.clientWidth, h = parent.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  taille(); window.addEventListener('resize', taille);
  const moteur = (renderer.backend as unknown as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'WebGPU' : 'WebGL2';
  return { renderer, scene, camera, canvas, moteur };
}
