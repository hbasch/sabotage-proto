// La partie en 3D : le joueur marche dans le quartier, et le bouton E déclenche sur place les étapes du cœur du jeu.
import * as THREE from 'three/webgpu';
import type { Jeu } from './jeu';
import { evaluer } from './conditions';
import type { Lieu } from './donnees';
import { creerRendu } from '../engine/rendu';
import { Controles } from '../engine/controles';
import { construireQuartier, posLieu } from '../world/quartier';
import { HAUTEUR_JOUEUR, murGene, pousser } from '../world/collision';
import { creerHud, type Etiquette } from '../ui/hud';

const PORTEE_E = 2.8, PORTEE_ALLER = 2.5, PORTEE_PORTE = 1.8, YEUX = HAUTEUR_JOUEUR - 0.1;
const colonneJour = (jour: string) => (jour === '1939' ? 'Lieu1939' : jour.startsWith('1941') ? 'Lieu1941' : 'Lieu1942') as 'Lieu1939' | 'Lieu1941' | 'Lieu1942';

export async function lancerPartie3d(racine: HTMLElement, jeu: Jeu) {
  racine.innerHTML = ''; const cadre = document.createElement('div'); cadre.className = 'jeu3d'; racine.append(cadre);
  const { renderer, scene, camera, canvas, moteur } = await creerRendu(cadre);
  const controles = new Controles(canvas);
  const quartier = construireQuartier(jeu.d); scene.add(quartier.groupe);
  scene.background = new THREE.Color(0xc9d2da); scene.fog = new THREE.Fog(0xc9d2da, 30, 220);
  const hud = creerHud(cadre, jeu, moteur);
  const lieu = (n: string) => jeu.d.lieux.find(l => l.Name === n)!;

  // --- Joueur : position des pieds
  const pieds = new THREE.Vector3(); let dernierFondu = '';
  const placer = (l: Lieu, regardVers?: THREE.Vector3) => { pieds.copy(posLieu(l)); if (regardVers) controles.lacet = Math.atan2(pieds.x - regardVers.x, pieds.z - regardVers.z); controles.tangage = 0; };

  // --- Personnages : une capsule par personnage présent ce jour-là
  const persos = new THREE.Group(); scene.add(persos);
  const capsule = new THREE.CapsuleGeometry(0.28, 1.1, 4, 10); const matPerso = new THREE.MeshLambertMaterial({ color: 0x4f5560 });
  let persosEtiquettes: { texte: string; pos: THREE.Vector3 }[] = []; let clePersos = '';
  function peupler(jour: string) {
    const cle = jour + JSON.stringify(jeu.flags); if (cle === clePersos) return; clePersos = cle;
    persos.clear(); persosEtiquettes = []; const parLieu = new Map<string, number>(); const col = colonneJour(jour);
    for (const p of jeu.d.personnages) {
      const l = p[col]; if (!l || !evaluer(p.Condition, jeu)) continue;
      const n = parLieu.get(l) ?? 0; parLieu.set(l, n + 1);
      const base = posLieu(lieu(l)); const a = n * 2.1 + 0.6;
      const m = new THREE.Mesh(capsule, matPerso); m.position.set(base.x + Math.cos(a) * 0.9, base.y + 0.83, base.z + Math.sin(a) * 0.9); persos.add(m);
      persosEtiquettes.push({ texte: p.Libelle, pos: m.position.clone().setY(base.y + 1.85) });
    }
  }
  const lieuxEtiquettes = jeu.d.lieux.filter(l => l.Type === 'lieu' && !l.Name.startsWith('bougnat_')).map(l => ({ texte: l.Libelle, pos: posLieu(l).setY(l.Z / 100 + 2.6) }));

  // --- Boucle
  let selection = 0; const ouverts = new Set<string>(); const v3 = new THREE.Vector3(); let avant = performance.now();
  hud.onChoix = i => { jeu.agir(i); selection = 0; };

  function image(maintenant: number) {
    const dt = Math.min(0.05, (maintenant - avant) / 1000); avant = maintenant;
    const frappes = controles.lireFrappes(); const E = frappes.includes('KeyE') || frappes.includes('Enter');
    const v = jeu.vue(); let invite = '';

    if (v.genre === 'fin') {
      if (E) { jeu.recommencer(); ouverts.clear(); dernierFondu = ''; }
    } else {
      const e = v.etape; const cible = lieu(e.Lieu); const pc = posLieu(cible);
      quartier.reglerJour(e.Jour); peupler(e.Jour);
      // Un fondu ouvre un nouveau moment : le joueur est posé au lieu de l'étape.
      if (v.genre === 'etape' && e.Type === 'fondu' && dernierFondu !== e.Name) { dernierFondu = e.Name; placer(cible, posLieu(lieu('chambre_porte'))); if (e.Jour === '1942') ouverts.delete('barrage'); }
      const enScene = v.genre !== 'etape';
      const libre = !enScene || (v.genre === 'replique' && v.replique.Type === 'ecoute');

      if (libre && !(v.genre === 'etape' && e.Type === 'fondu')) {      // marcher
        const [d, a] = controles.deplacement(true); const n = Math.hypot(d, a);
        if (n > 0) {
          const vit = (controles.presse ? 5 : 2.8) * dt / n; const s = Math.sin(controles.lacet), c = Math.cos(controles.lacet);
          const nx = pieds.x + (d * c - a * s) * vit, nz = pieds.z + (-d * s - a * c) * vit;
          const murs = quartier.murs(e.Jour, ouverts).filter(m => murGene(m, pieds.y));
          [pieds.x, pieds.z] = pousser(nx, nz, murs);
        }
      }
      const memeNiveau = Math.abs(pieds.y - pc.y) < 2; const dist = memeNiveau ? Math.hypot(pieds.x - pc.x, pieds.z - pc.z) : Infinity;

      if (v.genre === 'etape') {
        if (e.Type === 'fondu') { if (E) jeu.agir(); }
        else if (e.Type === 'aller') { if (dist < PORTEE_ALLER) jeu.agir(); }
        else if (dist < PORTEE_E) { invite = jeu.d.textes['verbe_' + e.Type]; if (E) { jeu.agir(); if (e.Type === 'controle') ouverts.add(e.Lieu); } }
        if (!invite && e.Type !== 'fondu') {                                // portes (changement de niveau)
          const passages = jeu.d.portes.flatMap(p => [[p.LieuA, p.LieuB, p.LibelleAversB], [p.LieuB, p.LieuA, p.LibelleBversA]]);
          const passage = passages.find(([de]) => { const pd = posLieu(lieu(de)); return Math.abs(pieds.y - pd.y) < 2 && Math.hypot(pieds.x - pd.x, pieds.z - pd.z) < PORTEE_PORTE; });
          if (passage) {
            invite = passage[2];
            if (E) { placer(lieu(passage[1])); if (Math.abs(pieds.y - pc.y) < 2) controles.lacet = Math.atan2(pieds.x - pc.x, pieds.z - pc.z); }
          }
        }
      } else if (v.genre === 'replique') { if (E) jeu.agir(); }
      else {
        const n = v.choix.length;
        if (frappes.includes('ArrowDown')) selection = (selection + 1) % n;
        if (frappes.includes('ArrowUp')) selection = (selection + n - 1) % n;
        if (E) { jeu.agir(selection); selection = 0; }
      }
    }

    camera.position.set(pieds.x, pieds.y + YEUX, pieds.z); camera.rotation.set(controles.tangage, controles.lacet, 0);
    const v2 = jeu.vue();
    hud.rendre(v2, invite, selection, controles.souriePrise);
    // Étiquettes : projetées à l'écran
    const w = canvas.clientWidth, h = canvas.clientHeight; const liste: Etiquette[] = [];
    const projeter = (texte: string, pos: THREE.Vector3, genre: 'perso' | 'lieu', portee: number) => {
      const d = pos.distanceTo(camera.position); v3.copy(pos).project(camera);
      liste.push({ texte, genre, x: (v3.x + 1) / 2 * w, y: (1 - v3.y) / 2 * h, visible: v2.genre !== 'fin' && d < portee && v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1 && Math.abs(pos.y - camera.position.y) < 6 });
    };
    for (const p of persosEtiquettes) projeter(p.texte, p.pos, 'perso', 18);
    for (const l of lieuxEtiquettes) projeter(l.texte, l.pos, 'lieu', 28);
    hud.etiqueter(liste);
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(image);
  return { pieds, controles, image };     // exposé pour les tests dans le navigateur
}
