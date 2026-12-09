// La partie en 3D : le joueur marche dans le quartier, et le bouton E déclenche sur place les étapes du cœur du jeu.
import * as THREE from 'three/webgpu';
import type { Jeu } from './jeu';
import { evaluer } from './conditions';
import type { Lieu } from './donnees';
import { creerRendu } from '../engine/rendu';
import { Controles } from '../engine/controles';
import { construireQuartier, posLieu } from '../world/quartier';
import type { Affiche } from '../world/affiches';
import { HAUTEUR_JOUEUR, murGene, pousser, type Mur } from '../world/collision';
import { creerHud, type Etiquette } from '../ui/hud';
import { Audio } from '../engine/audio';
import { creerMemoire } from '../ui/memoire';
import { creerDebug } from '../ui/debug';
import { lieuDuPersonnage } from './presences';
import { accessoiresDuJour, creerActeur, RACINE, type Acteur } from '../world/personnages';
import { creerTemoin, majTemoin, masque, type Temoin } from './temoins';
import { balaiEnMain } from '../world/costumes';

// Écoute : rayon où l'on entend une table, secondes de prétexte données par un geste, secondes avant que la table se taise.
const RAYON_ECOUTE = 3.2, PRETEXTE = 4.5, PATIENCE = 4;
const PORTEE_E = 2.8, PORTEE_ALLER = 2.5, PORTEE_PORTE = 1.8, YEUX = HAUTEUR_JOUEUR - 0.1;

export async function lancerPartie3d(racine: HTMLElement, jeu: Jeu) {
  racine.innerHTML = ''; const cadre = document.createElement('div'); cadre.className = 'jeu3d'; racine.append(cadre);
  const rendu = await creerRendu(cadre); const { renderer, scene, camera, canvas, moteur } = rendu;
  const controles = new Controles(canvas); const audio = new Audio(); void audio.chargerVoix(RACINE);
  for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => audio.reveiller());
  const quartier = construireQuartier(jeu.d, rendu.saturation); scene.add(quartier.groupe);
  const hud = creerHud(cadre, jeu, moteur);
  hud.son(audio.coupe); hud.onSon = () => hud.son(audio.basculer());
  // Mémoire : s'ouvre quand on libère la souris (Échap) ou avec Tab ; le jeu est en pause tant qu'elle est ouverte.
  const memoire = creerMemoire(cadre, jeu); let avaitSouris = false;
  document.addEventListener('pointerlockchange', () => { const prise = document.pointerLockElement === canvas; if (!prise && avaitSouris && !debug.ouvert) memoire.montrer(true); if (prise) memoire.montrer(false); avaitSouris = prise; });
  window.addEventListener('keydown', ev => { if (ev.code === 'Tab') { ev.preventDefault(); const o = !memoire.ouverte; memoire.montrer(o); if (o) document.exitPointerLock?.(); } });
  cadre.addEventListener('click', () => { if (memoire.ouverte) memoire.montrer(false); });
  // Debug : un saut d'étape pose Suzanne au lieu de la nouvelle étape.
  const debug = creerDebug(cadre, jeu, nom => { dernierFondu = ''; ouverts.clear(); const e = nom ? jeu.etape : undefined; if (e && e.Type !== 'fondu') placer(lieu(e.Lieu)); });
  const lieu = (n: string) => jeu.d.lieux.find(l => l.Name === n)!;

  // --- Joueur : position des pieds
  const pieds = new THREE.Vector3(); let dernierFondu = '';
  const placer = (l: Lieu, regardVers?: THREE.Vector3) => { pieds.copy(posLieu(l)); if (regardVers) controles.lacet = Math.atan2(pieds.x - regardVers.x, pieds.z - regardVers.z); controles.tangage = 0; };

  // --- Personnages : une capsule par personnage présent ce jour-là
  const persos = new THREE.Group(); scene.add(persos);
  // Mannequins simples : un corps, une tête, et une coiffe selon la silhouette (personnages.csv).
  const gTete = new THREE.SphereGeometry(0.115, 12, 10), gHomme = new THREE.CylinderGeometry(0.2, 0.17, 1.45, 10), gFemme = new THREE.CylinderGeometry(0.15, 0.32, 1.38, 12);
  const gChapeau = new THREE.CylinderGeometry(0.16, 0.16, 0.07, 12), gCasque = new THREE.SphereGeometry(0.15, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), gCheveux = new THREE.SphereGeometry(0.125, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6);
  const peau = new THREE.MeshStandardNodeMaterial({ color: 0xcfa98c, roughness: 0.8 });
  const tissus = [0x3b3f48, 0x4a4238, 0x2f3a36, 0x55504a, 0x3e3340].map(c => new THREE.MeshStandardNodeMaterial({ color: c, roughness: 0.9 }));
  const robes = [0x5c6a78, 0x7a5f52, 0x6b6f5a, 0x7d7068].map(c => new THREE.MeshStandardNodeMaterial({ color: c, roughness: 0.9 }));
  const feldgrau = new THREE.MeshStandardNodeMaterial({ color: 0x5a6156, roughness: 0.85 }), sombre = new THREE.MeshStandardNodeMaterial({ color: 0x2a2623, roughness: 0.8 });
  function mannequin(silhouette: string, n: number): THREE.Group {
    const g = new THREE.Group(); const femme = silhouette === 'femme', soldat = silhouette === 'soldat';
    const corps = new THREE.Mesh(femme ? gFemme : gHomme, soldat ? feldgrau : femme ? robes[n % robes.length] : tissus[n % tissus.length]); corps.position.y = femme ? 0.69 : 0.725;
    const tete = new THREE.Mesh(gTete, peau); tete.position.y = 1.58;
    const coiffe = new THREE.Mesh(soldat ? gCasque : femme ? gCheveux : gChapeau, soldat ? feldgrau : sombre); coiffe.position.y = soldat ? 1.6 : femme ? 1.6 : 1.7;
    g.add(corps, tete, coiffe); g.traverse(o => { o.castShadow = true; }); return g;
  }
  let persosEtiquettes: { texte: string; pos: THREE.Vector3 }[] = []; let clePersos = '';
  let mursPersos: Mur[] = [];                                             // on ne traverse pas les gens
  let assis: { lieu: string; m: THREE.Object3D; repos: number }[] = [];      // qui est à quel lieu, pour les regards et les murmures
  let acteurs: { nom: string; acteur: Acteur }[] = [];
  let temoins: Temoin[] = [];
  const balcon = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.7), new THREE.MeshStandardNodeMaterial({ color: 0x3c4042, roughness: 0.6 })); balcon.visible = false; scene.add(balcon);
  // Balai tenu à la première personne pendant les étapes « balayer » : il balaie quand on marche ou qu'on appuie sur E.
  const balai = balaiEnMain(); balai.visible = false; camera.add(balai); if (!camera.parent) scene.add(camera); let coupBalai = 0, phaseBalai = 0;
  function peupler(jour: string) {
    const cle = jour + (jeu.etape?.Name ?? '') + JSON.stringify({ ...jeu.flags, vu_maintenant: 0 });   /* vu_maintenant change à chaque image : hors de la clé */ if (cle === clePersos) return; clePersos = cle;
    persos.clear(); persosEtiquettes = []; assis = []; mursPersos = []; acteurs = [];
    for (const w of temoins) scene.remove(w.cone); temoins = []; balcon.visible = false;
    const parLieu = new Map<string, number>();
    for (const p of jeu.d.personnages) {
      const l = lieuDuPersonnage(jeu.d, p, jour, jeu.etape?.Name, c => evaluer(c, jeu)); if (!l) continue;
      const n = parLieu.get(l) ?? 0; parLieu.set(l, n + 1);
      const L = lieu(l); const base = posLieu(L);
      // Aux tables : sur les deux chaises (mêmes angles que le mobilier), puis debout autour. Ailleurs : en cercle.
      const surChaise = L.Type === 'table' && n < 2;
      const a = surChaise ? [0.5, 3.4][n] : n * 2.1 + 0.6; const r = surChaise ? 0.72 : L.Type === 'table' ? 1.15 : L.Type === 'poste' && n === 0 ? 0 : 1.05;
      let x = base.x + Math.cos(a) * r, z = base.z + Math.sin(a) * r;
      // Lieu de groupe (lieux.csv, colonne Groupe = lacet en degrés, comme decor.csv) : deux rangs face à ce lacet, 2,5 m derrière le lieu.
      const face = L.Groupe ? Math.PI - Number(L.Groupe) * Math.PI / 180 : NaN;
      if (!isNaN(face)) { const fx = Math.sin(face), fz = Math.cos(face), rang = n % 2, u = (Math.floor(n / 2) - 1.5 + rang * 0.5) * 0.75, recul = 2.5 + rang * 0.7;
        x = base.x - fx * recul + fz * u; z = base.z - fz * recul - fx * u; }
      const acteur = creerActeur(p.Modele, p.Silhouette, surChaise ? 'assis' : 'debout', (n * 0.37) % 1, () => mannequin(p.Silhouette, persos.children.length), { chapeau: p.Chapeau, tablier: p.Tablier, femme: p.Silhouette === 'femme', texte: c => jeu.d.textes[c] ?? c, accessoires: accessoiresDuJour(p.Accessoires, jour) });
      const g = acteur.groupe; g.position.set(x, base.y, z);
      g.rotation.y = !isNaN(face) ? face : r === 0 ? 0 : Math.atan2(base.x - x, base.z - z);   // face au centre du lieu (un poste regarde vers le sud)
      persos.add(g); acteurs.push({ nom: p.Name, acteur }); assis.push({ lieu: l, m: g, repos: g.rotation.y });
      const rr = 0.22; mursPersos.push({ p: [[x - rr, z - rr], [x + rr, z - rr], [x + rr, z + rr], [x - rr, z + rr]], y0: base.y, y1: base.y + 1.7 });
      persosEtiquettes.push({ texte: p.Libelle, pos: new THREE.Vector3(x, base.y + (surChaise ? 1.6 : 2.0), z) });
      if (L.Type === 'temoin' && base.y > 1) { g.position.set(base.x, base.y, base.z); balcon.position.set(base.x, base.y - 0.06, base.z); balcon.visible = true; persosEtiquettes[persosEtiquettes.length - 1].pos.set(base.x, base.y + 2, base.z); }
      if (Number(p.Temoin) && p.RegardCible) { const c = posLieu(lieu(p.RegardCible)); g.rotation.y = Math.atan2(c.x - g.position.x, c.z - g.position.z); temoins.push(creerTemoin(p, g, c, 1.6, scene, p.Regard === 'ronde' ? posLieu(lieu('anfractuosite')) : undefined)); }
    }
  }
  const lieuxEtiquettes = jeu.d.lieux.filter(l => l.Type === 'lieu' && !l.Name.startsWith('bougnat_')).map(l => ({ nom: l.Name, texte: l.Libelle, pos: posLieu(l).setY(l.Z / 100 + 2.6) }));

  // --- Boucle
  const ecoute = { ligne: '', t: 0, pretexte: 0, regard: 0, clarte: 0 };
  let salut = '', salutT = 0;
  let tension = 0; let parleurVise = '', viseLacet = 0, viseT = 0;
  let selection = 0; const ouverts = new Set<string>(); const v3 = new THREE.Vector3(); let avant = performance.now();
  hud.onChoix = i => { jeu.agir(i); selection = 0; };
  // Affiche collée et regardée de près (moins de 2,4 m, devant elle, dans l'axe du regard)
  const dirVue = new THREE.Vector3();
  function afficheVisee(): Affiche | null {
    camera.getWorldDirection(dirVue); const h = Math.hypot(dirVue.x, dirVue.z) || 1;
    let meilleure: Affiche | null = null, dMin = 2.4;
    for (const a of quartier.affiches) {
      if (!a.archive || !a.mesh.visible) continue;
      const dx = a.centre.x - pieds.x, dz = a.centre.z - pieds.z, d = Math.hypot(dx, dz);
      if (d > dMin || Math.abs(a.centre.y - (pieds.y + YEUX)) > 1.6) continue;
      if (a.normale.x * dx + a.normale.z * dz > 0) continue;                // derrière
      if ((dx * dirVue.x + dz * dirVue.z) / (d * h) < 0.75) continue;      // pas dans le regard
      meilleure = a; dMin = d;
    }
    return meilleure;
  }

  function image(maintenant: number) {
    const dt = Math.max(0, Math.min(0.1, (maintenant - avant) / 1000)); avant = maintenant;
    const frappes = controles.lireFrappes();
    if (frappes.includes('KeyM')) hud.son(audio.basculer());
    // Une affiche lue dans la rue : le jeu attend, E la referme.
    if (hud.lecture && !memoire.ouverte && !debug.ouvert) {
      if (frappes.includes('KeyE') || frappes.includes('Enter')) hud.lire(null);
      audio.taire(); hud.rendre(jeu.vue(), '', selection, controles.souriePrise); quartier.suivre(pieds); rendu.dessiner(); return;
    }
    const enPause = memoire.ouverte || debug.ouvert; const E = !enPause && (frappes.includes('KeyE') || frappes.includes('Enter'));
    if (enPause) { audio.taire(); quartier.suivre(pieds); rendu.dessiner(); return; }
    const v = jeu.vue(); let invite = '';

    if (v.genre === 'fin') {
      if (E) { jeu.recommencer(); ouverts.clear(); dernierFondu = ''; }
      audio.taire(); hud.ambiance(1, ''); hud.tension(0); tension = 0; balai.visible = false;
    } else {
      const e = v.etape; const cible = lieu(e.Lieu); const pc = posLieu(cible);
      quartier.reglerMoment(e.Jour, e.Phase); peupler(e.Jour);
      // Un fondu ouvre un nouveau moment : le joueur est posé au lieu de l'étape.
      if (v.genre === 'etape' && e.Type === 'fondu' && dernierFondu !== e.Name) { dernierFondu = e.Name; placer(cible, posLieu(lieu('chambre_porte'))); if (e.Jour === '1942') ouverts.delete('barrage'); }
      const enScene = v.genre !== 'etape';
      const libre = !enScene || (v.genre === 'replique' && v.replique.Type === 'ecoute');

      if (libre && !(v.genre === 'etape' && e.Type === 'fondu')) {      // marcher
        const [d, a] = enPause ? [0, 0] : controles.deplacement(true); const n = Math.hypot(d, a);
        if (n > 0) {
          const vit = (controles.presse ? 5 : 2.8) * dt / n; const s = Math.sin(controles.lacet), c = Math.cos(controles.lacet);
          const nx = pieds.x + (d * c - a * s) * vit, nz = pieds.z + (-d * s - a * c) * vit;
          const murs = [...quartier.murs(e.Jour, ouverts), ...mursPersos].filter(m => murGene(m, pieds.y));
          [pieds.x, pieds.z] = pousser(nx, nz, murs);
        }
      }
      const yeuxSuzanne = new THREE.Vector3(pieds.x, pieds.y + 1.2, pieds.z); const mursVue = quartier.murs(e.Jour, ouverts);
      const quiParle = v.genre === 'replique' ? v.replique.Locuteur : '';
      for (const w of temoins) { majTemoin(w, dt, yeuxSuzanne, mursVue, quiParle === w.p.Name); acteurs.find(a => a.acteur.groupe === w.groupe)?.acteur.marcher(w.marche); }
      const vue = temoins.some(w => w.voit);
      jeu.flags.vu_maintenant = vue ? 1 : 0;
      const discret = v.genre === 'etape' && (e.Type === 'cacher' || e.Type === 'recuperer');
      const memeNiveau = Math.abs(pieds.y - pc.y) < 2; const dist = memeNiveau ? Math.hypot(pieds.x - pc.x, pieds.z - pc.z) : Infinity;
      const enEcoute = v.genre === 'replique' && v.replique.Type === 'ecoute';
      let regardee = false;
      if (enEcoute && v.genre === 'replique') {
        // Tant que Suzanne a un prétexte (un geste, ou le balai en marchant), elle entend la table. Plantée là, on la regarde, puis on se tait.
        if (ecoute.ligne !== v.replique.Name) { if (!ecoute.ligne.startsWith(v.replique.Scene)) { ecoute.pretexte = PRETEXTE; ecoute.regard = 0; } ecoute.ligne = v.replique.Name; ecoute.t = 0; }
        const proche = dist < RAYON_ECOUTE; const bouge = Math.hypot(...controles.deplacement(true)) > 0;
        if (proche && E) ecoute.pretexte = PRETEXTE;
        if (proche && bouge && e.Type === 'balayer') ecoute.pretexte = Math.max(ecoute.pretexte, 1.2);
        ecoute.pretexte = Math.max(0, ecoute.pretexte - dt);
        let cible = 0;
        if (proche && ecoute.pretexte > 0) { ecoute.t += dt; ecoute.regard = Math.max(0, ecoute.regard - dt * 2); cible = 1; invite = ecoute.pretexte < 1.5 ? jeu.d.textes['geste_' + e.Type] : ''; }
        else if (proche) { ecoute.regard += dt; regardee = true; cible = 0.2; invite = jeu.d.textes['geste_' + e.Type]; if (ecoute.regard > PATIENCE) { jeu.interrompreEcoute(); ecoute.ligne = ''; } }
        ecoute.clarte += (cible - ecoute.clarte) * Math.min(1, dt * 4);
        if (ecoute.t > 1.0 + v.texte.length * 0.045) jeu.agir();
      } else { ecoute.ligne = ''; ecoute.clarte = 1; }
      const avecBalai = e.Type === 'balayer' && (v.genre === 'etape' || enEcoute);
      balai.visible = avecBalai;
      if (avecBalai) {
        if (E || Math.hypot(...controles.deplacement(true)) > 0) coupBalai = 0.6;
        coupBalai = Math.max(0, coupBalai - dt); if (coupBalai > 0) phaseBalai += dt * 9;
        balai.position.set(Math.sin(phaseBalai) * 0.14 * Math.min(1, coupBalai * 3), 0, 0); balai.rotation.set(0, 0, Math.sin(phaseBalai) * 0.12 * Math.min(1, coupBalai * 3));
      }
      // Les clients de la table se tournent vers Suzanne quand elle est plantée là.
      const parleur = v.genre === 'replique' ? v.replique.Locuteur : '';
      for (const [k, a] of assis.entries()) {
        const versSuzanne = Math.atan2(pieds.x - a.m.position.x, pieds.z - a.m.position.z);
        acteurs[k]?.acteur.maj(dt, regardee && a.lieu === e.Lieu ? versSuzanne : null);
        acteurs[k]?.acteur.parler(acteurs[k].nom === parleur);
      }
      // Plus de murmures de tables : le brouhaha gênait et restait collé d'une année à l'autre (playtest du 9 décembre).
      // Objet porté : l'image se resserre et le cœur bat, plus fort près des soldats, quand on est vue, et au contrôle.
      const porte = jeu.flags.arme_en_main || jeu.flags.papiers_en_main;
      let tCible = 0;
      if (porte) {
        tCible = 0.3;
        for (const w of temoins) if (w.p.Silhouette === 'soldat') { const d = Math.hypot(w.groupe.position.x - pieds.x, w.groupe.position.z - pieds.z); if (Math.abs(w.groupe.position.y - pieds.y) < 2) tCible += Math.max(0, 1 - d / 14) * 0.4; }
        if (vue) tCible += 0.2;
        if (e.Type === 'controle' && (v.genre !== 'etape' || dist < 6)) tCible = v.genre === 'etape' ? Math.max(tCible, 0.7) : 1;
      }
      tension += (Math.min(1, tCible) - tension) * Math.min(1, dt * (tCible > tension ? 1.5 : 0.6));
      hud.tension(tension); audio.coeur(tension); rendu.saturation.value = quartier.saturationJour() * (1 - tension * 0.45); rendu.teinte.value.setRGB(...quartier.teinteJour());
      const prochePlanque = discret && dist < 6;
      salutT -= dt; if (salutT <= 0 || v.genre !== 'etape') salut = '';
      hud.ambiance(enEcoute ? ecoute.clarte : 1, salut ? salut : regardee && ecoute.regard > 0.6 ? jeu.d.textes.on_te_regarde : enEcoute && e.Jour === '1939' ? jeu.d.textes.aide_ecoute : prochePlanque ? (vue ? jeu.d.textes.on_te_voit : jeu.d.textes.personne) : '');

      if (v.genre === 'etape') {
        if (e.Type === 'fondu') { if (E) jeu.agir(); }
        else if (e.Type === 'aller') { if (dist < PORTEE_ALLER) jeu.agir(); }
        else if (dist < PORTEE_E) { invite = jeu.d.textes['verbe_' + e.Type]; if (E) { jeu.agir(); if (e.Type === 'controle') ouverts.add(e.Lieu); } }
        if (!invite && e.Type !== 'fondu') {                                // portes (changement de niveau)
          const passages = jeu.d.portes.flatMap(p => [[p.LieuA, p.LieuB, p.LibelleAversB], [p.LieuB, p.LieuA, p.LibelleBversA]]);
          const passage = passages.find(([de]) => { const pd = posLieu(lieu(de)); return Math.abs(pieds.y - pd.y) < 2 && Math.hypot(pieds.x - pd.x, pieds.z - pd.z) < PORTEE_PORTE; });
          // Tant que l'étape se joue à cet étage (la radio dans la chambre, la gardienne dans la cour), la porte attend.
          const attendre = !!passage && e.Type !== 'aller' && Math.abs(posLieu(lieu(passage[0])).y - pc.y) < 2;
          if (passage && attendre) { invite = `${jeu.d.textes.pas_encore} ${e.Objectif.charAt(0).toLowerCase()}${e.Objectif.slice(1)}`; }
          else if (passage) {
            invite = passage[2];
            if (E) { placer(lieu(passage[1])); if (Math.abs(pieds.y - pc.y) < 2) controles.lacet = Math.atan2(pieds.x - pc.x, pieds.z - pc.z); }
          }
        }
        if (!invite && e.Type !== 'fondu') {                                // saluer quelqu'un qu'on regarde de près (personnages.csv, colonne Salut)
          camera.getWorldDirection(v3); let qui: { nom: string; acteur: Acteur } | null = null, dMin = 2.2;
          for (const a of acteurs) { const gp = a.acteur.groupe.position; const dx = gp.x - pieds.x, dz = gp.z - pieds.z, d = Math.hypot(dx, dz);
            if (d < dMin && Math.abs(gp.y - pieds.y) < 1 && (dx * v3.x + dz * v3.z) / (d * (Math.hypot(v3.x, v3.z) || 1)) > 0.8) { dMin = d; qui = a; } }
          const p = qui && jeu.d.personnages.find(x => x.Name === qui!.nom);
          // La personne de l'étape en cours (on lui parle, on la sert) : E joue l'étape, même un peu loin du lieu.
          const delEtape = qui && assis.find(x => x.m === qui!.acteur.groupe)?.lieu === e.Lieu && ['parler', 'servir'].includes(e.Type);
          if (delEtape) { invite = jeu.d.textes['verbe_' + e.Type]; if (E) jeu.agir(); }
          else if (p?.Salut) { invite = jeu.d.textes.verbe_saluer; if (E) { salut = p.Salut; salutT = 4; } }
        }
        if (!invite && e.Type !== 'fondu') {                                // affiches qu'on peut lire de près
          const a = afficheVisee();
          if (a?.archive) { invite = jeu.d.textes.verbe_lire_affiche; if (E) hud.lire(a.archive); }
        }
      } else if (v.genre === 'replique') { if (E && !enEcoute) jeu.agir(); }
      else {
        const n = v.choix.length;
        if (frappes.includes('ArrowDown')) selection = (selection + 1) % n;
        if (frappes.includes('ArrowUp')) selection = (selection + n - 1) % n;
        if (E) { jeu.agir(selection); selection = 0; }
      }
    }

    camera.position.set(pieds.x, pieds.y + YEUX, pieds.z); camera.rotation.set(controles.tangage, controles.lacet, 0);
    // Pendant une scène, le regard se tourne doucement vers celui qui parle (s'il est là, à moins de 6 m).
    if (v.genre === 'replique' && v.replique.Type !== 'ecoute' && v.replique.Locuteur !== parleurVise) {
      parleurVise = v.replique.Locuteur; const a = acteurs.find(x => x.nom === parleurVise);
      if (a && a.acteur.groupe.position.distanceTo(pieds) < 6) { const p = a.acteur.groupe.position; viseLacet = Math.atan2(pieds.x - p.x, pieds.z - p.z); viseT = 0.6; }
    }
    if (viseT > 0) { viseT -= dt; controles.lacet += Math.atan2(Math.sin(viseLacet - controles.lacet), Math.cos(viseLacet - controles.lacet)) * Math.min(1, dt * 6); controles.tangage += (0 - controles.tangage) * Math.min(1, dt * 6); }
    const v2 = jeu.vue();
    audio.dire(v2.genre === 'replique' ? v2.replique.Name : '');
    const doc = v2.genre === 'replique' && v2.replique.Archive ? jeu.d.archives.find(a => a.Name === v2.replique.Archive) : undefined;
    audio.radio(doc?.Type === 'radio' ? (doc.Son ? `${RACINE}archives/${doc.Son}` : '-') : '');
    hud.rendre(v2, invite, selection, controles.souriePrise);
    // Étiquettes : projetées à l'écran
    const w = canvas.clientWidth, h = canvas.clientHeight; const liste: Etiquette[] = [];
    const projeter = (texte: string, pos: THREE.Vector3, genre: 'perso' | 'lieu', portee: number) => {
      const d = pos.distanceTo(camera.position); v3.copy(pos).project(camera);
      liste.push({ texte, genre, x: (v3.x + 1) / 2 * w, y: (1 - v3.y) / 2 * h, visible: v2.genre !== 'fin' && d < portee && v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1 && Math.abs(pos.y - camera.position.y) < 6 });
    };
    // Peu d'étiquettes : les gens à moins de 6 m ; le lieu de l'objectif de loin, les autres lieux seulement tout près.
    const but = v2.genre === 'etape' ? v2.etape.Lieu : '';
    for (const p of persosEtiquettes) projeter(p.texte, p.pos, 'perso', 6);
    for (const l of lieuxEtiquettes) projeter(l.texte, l.pos, 'lieu', l.nom === but ? 28 : 5);
    hud.etiqueter(liste);
    quartier.suivre(pieds); rendu.dessiner();
  }
  renderer.setAnimationLoop(image);
  // Exposé pour les tests dans le navigateur. boucle(false) arrête la boucle d'images : le test appelle alors image() lui-même.
  const diag = (a: THREE.Vector3, b: THREE.Vector3) => { const mm = quartier.murs(jeu.etape?.Jour ?? '1939', ouverts); return { n: mm.length, masque: masque(mm, a, b), bloquants: mm.map((m, k) => masque([m], a, b) ? [k, m.y0, m.y1, m.g ?? '', JSON.stringify(m.p).slice(0, 90)] : null).filter(Boolean) }; };
  return { pieds, controles, diag, scene, renderer, camera, acteurs: () => acteurs, temoins: () => temoins, affiches: () => quartier.affiches, image, boucle: (active: boolean) => renderer.setAnimationLoop(active ? image : null) };
}
