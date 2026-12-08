// Personnages Microsoft Rocketbox (licence MIT), convertis par tools/personnages/. Chargés à la demande, animés en boucle.
import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { CHAPEAUX, tablier } from './costumes';

/** Dossier des fichiers lourds : servis à la racine en développement, à côté de jeu/ une fois en ligne. */
import { RACINE } from '../engine/racine';
export { RACINE };
const loader = new GLTFLoader();
const modeles = new Map<string, Promise<THREE.Object3D | null>>();
const clips = new Map<string, Promise<THREE.AnimationClip[]>>();

function modele(nom: string) {
  if (!modeles.has(nom)) modeles.set(nom, loader.loadAsync(`${RACINE}personnages/${nom}.glb`).then(g => g.scene).catch(e => { console.warn('Personnage introuvable', nom, e); return null; }));
  return modeles.get(nom)!;
}
function animations(sexe: 'm' | 'f') {
  if (!clips.has(sexe)) clips.set(sexe, fetch(`${RACINE}personnages/anim_${sexe}.json`).then(r => r.json()).then((l: Parameters<typeof THREE.AnimationClip.parse>[0][]) => l.map(c => THREE.AnimationClip.parse(c))).catch(() => []));
  return clips.get(sexe)!;
}

export type Pose = 'debout' | 'assis';

export interface Acteur {
  groupe: THREE.Group;            // à placer et orienter ; le modèle est dedans
  pret: Promise<boolean>;         // vrai si le modèle Rocketbox a été chargé
  pose: Pose;
  /** Avance l'animation. regard : direction (angle, en radians dans le monde) que la tête doit suivre, ou null. */
  maj(dt: number, regard: number | null): void;
  parler(oui: boolean): void;
}

export function creerActeur(nomModele: string, silhouette: string, pose: Pose, decalage: number, secours: () => THREE.Object3D, tenue: { chapeau?: string; tablier?: string } = {}): Acteur {
  const groupe = new THREE.Group();
  let mixer: THREE.AnimationMixer | null = null; let actions: Record<string, THREE.AnimationAction> = {}; let cou: THREE.Object3D | null = null;
  let parle = false, tete = 0;
  const pret = (async () => {
    const src = nomModele ? await modele(nomModele) : null;
    if (!src) { groupe.add(secours()); return false; }
    const m = clone(src); m.traverse(o => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.frustumCulled = false; } if (/Neck$/.test(o.name)) cou = o; });
    groupe.add(m);
    habiller(m, tenue);
    const liste = await animations(silhouette === 'femme' ? 'f' : 'm');
    mixer = new THREE.AnimationMixer(m);
    for (const c of liste) actions[c.name] = mixer.clipAction(c);
    const base = actions[pose] ?? actions.debout;
    if (base) { base.play(); base.time = decalage * base.getClip().duration; }
    return true;
  })();
  const vec = new THREE.Vector3(), axe = new THREE.Vector3(0, 1, 0);
  return {
    groupe, pret, pose,
    maj(dt, regard) {
      if (!mixer) return;
      mixer.update(dt);
      // La tête se tourne vers Suzanne (au plus 70 degrés), puis revient.
      let cible = 0;
      if (regard !== null) { const corps = groupe.rotation.y; cible = Math.atan2(Math.sin(regard - corps), Math.cos(regard - corps)); cible = Math.max(-1.2, Math.min(1.2, cible)); }
      tete += (cible - tete) * Math.min(1, dt * 4);
      if (cou && Math.abs(tete) > 0.01) { groupe.updateMatrixWorld(true); (cou as THREE.Object3D).getWorldPosition(vec); (cou as THREE.Object3D).rotateOnWorldAxis(axe, tete); }
    },
    parler(oui) {
      if (oui === parle || pose !== 'debout' || !actions.parle || !actions.debout) return; parle = oui;
      if (oui) { actions.parle.reset().play(); actions.parle.crossFadeFrom(actions.debout, 0.4, false); }
      else { actions.debout.reset().play(); actions.debout.crossFadeFrom(actions.parle, 0.4, false); }
    },
  };
}

/** Pose chapeau et tablier, en pose de repos (avant toute animation) : ils suivent ensuite la tête et le bassin. */
function habiller(m: THREE.Object3D, tenue: { chapeau?: string; tablier?: string }) {
  if (!tenue.chapeau && !tenue.tablier) return;
  m.updateMatrixWorld(true);
  const boite = new THREE.Box3().setFromObject(m); const os = (fin: RegExp) => { let b: THREE.Object3D | null = null; m.traverse(o => { if (!b && fin.test(o.name)) b = o; }); return b as THREE.Object3D | null; };
  const tete = os(/Head$/), bassin = os(/Pelvis$/);
  const inverse = new THREE.Matrix4().copy(m.parent ? m.parent.matrixWorld : new THREE.Matrix4()).invert();
  const local = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3()).applyMatrix4(inverse);
  if (tenue.chapeau && CHAPEAUX[tenue.chapeau] && tete) {
    const h = CHAPEAUX[tenue.chapeau](); const t = local(tete);
    const sommet = tete.getWorldPosition(new THREE.Vector3()).setY(boite.max.y).applyMatrix4(inverse);   // sommet du crâne, ramené dans le repère du parent
    h.position.set(t.x, sommet.y - 0.085, t.z + 0.005); h.traverse(o => { o.castShadow = true; });
    m.parent!.add(h); h.updateMatrixWorld(true); tete.attach(h);
  }
  if (tenue.tablier && bassin) {
    const a = tablier(tenue.tablier); const b = local(bassin);
    a.position.set(b.x, b.y + 0.08, b.z + 0.13); m.parent!.add(a); a.updateMatrixWorld(true); bassin.attach(a);
  }
}
