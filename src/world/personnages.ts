// Personnages Microsoft Rocketbox (licence MIT), convertis par tools/personnages/. Chargés à la demande, animés en boucle.
import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { ACCESSOIRES, CHAPEAUX, tablier, type Reperes } from './costumes';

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
  /** Marche sur place (clip « marche ») pendant qu'on le déplace ; retour à l'attente sinon. */
  marcher(oui: boolean): void;
  parler(oui: boolean): void;
}

export function creerActeur(nomModele: string, silhouette: string, pose: Pose, decalage: number, secours: () => THREE.Object3D, tenue: Tenue = {}): Acteur {
  const groupe = new THREE.Group();
  let mixer: THREE.AnimationMixer | null = null; let actions: Record<string, THREE.AnimationAction> = {}; let cou: THREE.Object3D | null = null;
  let parle = false, marche = false, tete = 0;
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
    marcher(oui) {
      if (oui === marche || pose !== 'debout' || !actions.marche || !actions.debout) return; marche = oui;
      const [de, vers] = oui ? [parle && actions.parle ? actions.parle : actions.debout, actions.marche] : [actions.marche, actions.debout];
      vers.reset().play(); vers.crossFadeFrom(de, 0.3, false); if (oui) parle = false;
    },
    parler(oui) {
      if (marche) return;
      if (oui === parle || pose !== 'debout' || !actions.parle || !actions.debout) return; parle = oui;
      if (oui) { actions.parle.reset().play(); actions.parle.crossFadeFrom(actions.debout, 0.4, false); }
      else { actions.debout.reset().play(); actions.debout.crossFadeFrom(actions.parle, 0.4, false); }
    },
  };
}

export interface Tenue { chapeau?: string; tablier?: string; accessoires?: string[]; femme?: boolean; texte?: (cle: string) => string }

/** Pose coiffure, tablier et accessoires sur le modèle au repos (avant toute animation) : chacun suit ensuite son os. */
function habiller(m: THREE.Object3D, tenue: Tenue) {
  const acc = tenue.accessoires ?? [];
  if (!tenue.chapeau && !tenue.tablier && !acc.length) return;
  m.updateMatrixWorld(true);
  const parent = m.parent!, monde = parent.matrixWorld, inverse = monde.clone().invert();
  const boite = new THREE.Box3().setFromObject(m); const os = (fin: RegExp) => { let b: THREE.Object3D | null = null; m.traverse(o => { if (!b && fin.test(o.name)) b = o; }); return b as THREE.Object3D | null; };
  const local = (o: THREE.Object3D | null) => (o ? o.getWorldPosition(new THREE.Vector3()).applyMatrix4(inverse) : new THREE.Vector3());
  const tete = os(/Head$/), bassin = os(/Pelvis$/), buste = os(/Spine2$/), mainD = os(/R_Hand$/), mainG = os(/L_Hand$/), epG = os(/L_UpperArm$/), epD = os(/R_UpperArm$/);
  const poser = (objet: THREE.Object3D, o: THREE.Object3D | null) => { if (!o) return; objet.traverse(x => { x.castShadow = true; x.frustumCulled = false; }); parent.add(objet); objet.updateMatrixWorld(true); o.attach(objet); };
  // Le policier Rocketbox porte radio, étui et pistolet modernes : on les retire quand il reçoit son ceinturon.
  const cacher = (motif: RegExp) => m.traverse(o => { const me = o as THREE.Mesh; if (!me.isMesh) return; const l = Array.isArray(me.material) ? me.material : [me.material]; if (l.every(x => motif.test(x.name))) me.visible = false; else if (Array.isArray(me.material)) me.material = me.material.map(x => (motif.test(x.name) ? Object.assign(x.clone(), { visible: false }) : x)); });
  if (acc.includes('ceinturon')) cacher(/equ|pistol/);
  // Sous un fichu, les cheveux (cartes transparentes du modèle) dépasseraient : on les retire.
  if (tenue.chapeau === 'fichu') cacher(/opacity/);
  if (tenue.chapeau && CHAPEAUX[tenue.chapeau] && tete) {
    const h = CHAPEAUX[tenue.chapeau](); const t = local(tete);
    const sommet = tete.getWorldPosition(new THREE.Vector3()).setY(boite.max.y).applyMatrix4(inverse);   // sommet du crâne, ramené dans le repère du parent
    h.position.set(t.x, sommet.y - 0.085, t.z + 0.005); poser(h, tete);
  }
  const rayon = new THREE.Raycaster(), corps: THREE.Object3D[] = []; m.traverse(o => { if ((o as THREE.Mesh).isMesh) corps.push(o); });
  const reperes: Reperes = {
    taille: local(bassin).add(new THREE.Vector3(0, 0.1, 0)), poitrine: local(buste), epauleG: local(epG), epauleD: local(epD),
    mainD: local(mainD), mainG: local(mainG), avantBrasD: local(os(/R_Forearm$/)), avantBrasG: local(os(/L_Forearm$/)),
    rayon(o, d) {
      rayon.set(o.clone().applyMatrix4(monde), d.clone().transformDirection(monde)); const t = rayon.intersectObjects(corps, false).find(h => { const ms = (h.object as THREE.Mesh).material; const mt = Array.isArray(ms) ? ms[h.face!.materialIndex] : ms; return mt.visible !== false && h.object.visible; });
      return t ? t.point.clone().applyMatrix4(inverse) : null;
    },
    surface(x, y, devant = true) {
      const o = new THREE.Vector3(x, y, devant ? 1.5 : -1.5).applyMatrix4(monde), d = new THREE.Vector3(0, 0, devant ? -1 : 1).transformDirection(monde);
      rayon.set(o, d); const t = rayon.intersectObjects(corps, false)[0];
      return t ? t.point.clone().applyMatrix4(inverse) : new THREE.Vector3(x, y, devant ? 0.12 : -0.12);
    },
  };
  if (tenue.tablier && bassin) {
    const a = tablier(tenue.tablier, !!tenue.femme); const y = reperes.taille.y, av = reperes.surface(0, y - 0.1, true), ar = reperes.surface(0, y - 0.1, false);
    a.position.set(0, y, (av.z + ar.z) / 2); a.position.x = local(bassin).x; poser(a, bassin);
  }
  const cibles: Record<string, THREE.Object3D | null> = { bassin, buste, mainD, mainG, epauleG: os(/L_Clavicle$/) };
  for (const nom of acc) { const f = ACCESSOIRES[nom]; if (!f) continue; const { objet, os: ou } = f(reperes, tenue.texte ?? (c => c)); poser(objet, cibles[ou]); }
}

/** Colonne Accessoires de personnages.csv : `nom|nom@1942` (@ : seulement ce jour-là, par son année). */
export function accessoiresDuJour(colonne: string | undefined, jour: string): string[] {
  return (colonne ?? '').split('|').map(a => a.trim()).filter(Boolean).filter(a => !a.includes('@') || jour.startsWith(a.split('@')[1])).map(a => a.split('@')[0]);
}
