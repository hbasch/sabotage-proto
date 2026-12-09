// Décor : objets posés depuis data/decor.csv, détails de façade générés (balcons, jardinières, lanternes,
// cheminées) et intérieur du Bougnat. Tout dépend de l'année quand la colonne Annees le dit.
import * as THREE from 'three/webgpu';
import type { Decor, Devanture, Donnees } from '../game/donnees';
import { OBJETS, Poseur, creerMateriauxObjets } from './props';
import { PROPS } from './modeles';
import { texteEnseigne } from './textures';
import { textureArchive } from './archives';
import { ANNEES as ANNEES_AFF, type Afficheur, type Variantes, variantesParAnnee } from './affiches';
import { construireCafe } from './cafe';
import { Devantures, grouperDevantures } from './devantures';
import { couvert } from './immeubles';
import { dansPolygone, type Mur } from './collision';

/** Position et cap three.js d'une ligne de decor.csv (cm Unreal, lacet Unreal en degrés). */
export const posDecor = (d: Decor) => ({ x: d.Y / 100, y: d.Z / 100, z: -d.X / 100, ry: Math.PI - d.Lacet * Math.PI / 180 });
const ANNEES = ['1939', '1941', '1942'];
const annee = (jour: string) => (jour === '1939' ? '1939' : jour.startsWith('1941') ? '1941' : '1942');

interface Piece { k: string; n?: string; m: number[] }
/** Part des emplacements de façade couverts d'affiches, selon l'année. */
const DENSITE: Record<string, number> = { 1939: 0.2, 1941: 0.45, 1942: 0.5 };
/** Pas d'affiches de rue près de ces lieux (rayon en m) : cour privée, escalier, planque, colonne Morris. */
const SANS_AFFICHES: Record<string, number> = { cour: 8, escalier: 5, anfractuosite: 3, affiches: 2 };
/** Pas de boutiques du relevé dans la cour (rayon en m) : c'est une cour d'immeuble, ses panneaux du relevé y donnaient des enseignes enfouies ou à l'envers. */
const SANS_BOUTIQUES: Record<string, number> = { cour: 10.5, escalier: 6 };

export function construireDecor(d: Donnees, pieces: Piece[], estLibre: (x: number, z: number) => boolean, afficheur: Afficheur, mursRue: Mur[], sousHero: (x: number, z: number) => boolean = () => false) {
  const mats = creerMateriauxObjets();
  const groupe = new THREE.Group(); groupe.name = 'decor';
  const murs: Mur[] = [];
  const parAnnee: Record<string, THREE.Object3D[]> = { 1939: [], 1941: [], 1942: [] };
  const poseurs: Record<string, Poseur> = { tous: new Poseur(), 1939: new Poseur(), 1941: new Poseur(), 1942: new Poseur() };
  const annees = (a: string) => (a ? a.split('|') : []);
  const ranger = (o: THREE.Object3D, a: string) => { const l = annees(a); if (!l.length) groupe.add(o); else for (const x of ANNEES) if (l.includes(x)) { const c = l.length === 1 ? o : o.clone(); (parAnnee[x]).push(c); groupe.add(c); } };
  const pivot = (x: number, y: number, z: number, ry: number) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = ry; return o; };
  const bloque = (x: number, z: number, r: number) => murs.push({ p: [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], y0: 0, y1: 1.2 });
  const RAYON: Record<string, number> = { table: 0.3, fontaine_wallace: 0.65, lampadaire: 0.15, candelabre_double: 0.2, borne: 0.15, tonneau: 0.3, charrette: 0.6, banc: 0.3, sac_charbon: 0.3, caisse: 0.3 };

  for (const l of d.decor) {
    const { x, y, z, ry } = posDecor(l); const s = l.Echelle || 1;
    if (OBJETS[l.Objet] || PROPS.has(l.Objet)) {
      const a = annees(l.Annees);
      if (!a.length) poseurs.tous.ajouter(l.Objet, x, y, z, ry, s); else for (const an of a) poseurs[an]?.ajouter(l.Objet, x, y, z, ry, s);
      if (RAYON[l.Objet] && y < 0.5 && !a.length) bloque(x, z, RAYON[l.Objet]);
      // Encombrement donné dans decor.csv (Largeur × Hauteur = largeur × profondeur, en m) : mur de collision, l'année comprise.
      else if (l.Largeur > 0 && l.Hauteur > 0) {
        const c = Math.cos(ry), sn = Math.sin(ry), w = l.Largeur / 2, p = l.Hauteur / 2;
        const coin = (u: number, v: number): [number, number] => [x + u * c + v * sn, z - u * sn + v * c];
        murs.push({ p: [coin(-w, -p), coin(w, -p), coin(w, p), coin(-w, p)], y0: y, y1: y + 2.2, g: a.length ? `decor_${l.Name}` : undefined });
      }
      continue;
    }
    if (l.Objet === 'devanture' || l.Objet === 'doublage' || l.Objet === 'mur') continue;                                 // posée plus bas, avec le rez-de-chaussée des rues
    if (l.Objet === 'arbre') { bloque(x, z, 0.3); continue; }                // platane ajouté : dessiné avec ceux du relevé (quartier.ts)
    const o = pivot(x, y, z, ry);
    if (l.Objet === 'enseigne' || l.Objet === 'plaque') {
      const tex = texteEnseigne(l.Texte.split(' / '), l.Objet, l.Objet === 'plaque' ? 512 : 1024, l.Objet === 'plaque' ? 136 : 160);
      const face = new THREE.MeshStandardNodeMaterial({ map: tex, roughness: l.Objet === 'plaque' ? 0.3 : 0.6 });
      const tranche = new THREE.MeshStandardNodeMaterial({ color: l.Objet === 'plaque' ? 0x1d3f7a : 0x22302a, roughness: 0.6 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(l.Largeur, l.Hauteur, 0.06), [tranche, tranche, tranche, tranche, face, tranche]); b.position.z = 0.03; b.castShadow = true; o.add(b);
    } else if (l.Objet === 'vitre') {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l.Largeur, l.Hauteur), new THREE.MeshBasicNodeMaterial({ map: texteEnseigne(l.Texte.split(' / '), 'vitre', 1024, 220), transparent: true, depthWrite: false }));
      m.position.z = 0.02; m.renderOrder = 2; o.add(m);                    // après la vitre teintée (transparente aussi), sinon le bleu cache le lettrage
      const m2 = m.clone(); m2.rotation.y = Math.PI; m2.position.z = -0.02; o.add(m2);
    } else if (l.Objet === 'bandes') {                                     // bandes de papier gommé en croix sur une vitre (contre les éclats)
      const W = l.Largeur, H = l.Hauteur, e = 0.05, n = Math.max(1, Math.round(W / H)), pw = W / n;
      const papier = new THREE.MeshStandardNodeMaterial({ color: 0x9c8460, roughness: 1, side: THREE.DoubleSide });
      const bande = (x: number, y: number, long: number, a: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(long, e), papier); m.position.set(x, y, 0); m.rotation.z = a; o.add(m); };
      const diag = Math.hypot(pw, H), a = Math.atan2(H, pw);
      for (let k = 0; k < n; k++) { const cx = -W / 2 + pw * (k + 0.5); bande(cx, 0, diag, a); bande(cx, 0, diag, -a); }
      bande(0, 0, W, 0);
    } else if (l.Objet === 'affiche' || l.Objet === 'cadre') {             // archive ou texte, une variante par année ; « cadre » : sous cadre de bois
      if (l.Objet === 'cadre') { const c = new THREE.Mesh(new THREE.BoxGeometry(l.Largeur + 0.1, l.Hauteur + 0.1, 0.03), mats.bois_fonce); c.position.set(x, y, z); c.rotation.y = ry; groupe.add(c); }
      afficheur.poser(x + Math.sin(ry) * 0.02, y, z + Math.cos(ry) * 0.02, ry, variantesParAnnee(l.Texte, l.Annees), Math.max(l.Largeur, l.Hauteur), l.Largeur * 1.6);
      continue;
    } else if (l.Objet === 'document') {                                   // archive posée à plat (journal sur le comptoir…)
      const a = d.archives.find(x => x.Name === l.Texte); if (!a) { console.warn('Archive inconnue', l.Texte); continue; }
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l.Largeur, l.Hauteur), new THREE.MeshStandardNodeMaterial({ map: textureArchive(a), roughness: 0.9, alphaTest: 0.5 }));
      m.rotation.x = -Math.PI / 2; m.position.y = 0.004; m.receiveShadow = true; o.add(m);
    } else { console.warn('Objet de décor inconnu', l.Objet); continue; }
    ranger(o, l.Annees);
  }

  // ---------- Détails de façade, déduits des volumes du relevé (masses bâties « bati »)
  const hasard = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const dehors = (x: number, z: number) => estLibre(x, z) && !(x > -23.3 && x < -6.7 && z > 8.2 && z < 17.3);   // pas dans la salle du café
  // Boutique : vrai modèle (devantures.csv, colonnes Modele et ModeleFerme = noms de props.csv) ou devanture dessinée.
  // Le kit Montmartre fait 3,06 m de large : étiré à la largeur de la devanture ; enseigne peinte sur son panneau.
  const fondBoutique = new THREE.MeshStandardNodeMaterial({ color: 0x15171a, roughness: 0.9 });
  const poserBoutique = (def: Devanture, x: number, z: number, ry: number, W: number) => {
    if (!def.Modele || !PROPS.has(def.Modele)) { dev.boutique(x, z, ry, def, W); return; }
    const fermee = def.Fermee.split('|').filter(Boolean), kit = def.Modele.startsWith('devanture_mtm');
    const s = kit ? W / 3.06 : 1;
    for (const an of ANNEES) {
      const m = fermee.includes(an) && def.ModeleFerme && PROPS.has(def.ModeleFerme) ? def.ModeleFerme : def.Modele;
      poseurs[an].ajouter(m, x, 0, z, ry, s, 1);
    }
    if (kit) dev.enseigneSeule(x, z, ry, def, W, 2.92, 0.2, Math.min(W - 0.4, 2.9)); else dev.enseigneSeule(x, z, ry, { ...def, Enseigne: '' }, W, 0, 0, 0);
    // Les devantures sans intérieur (cordonnerie, épicerie, huilerie) : fond sombre derrière les vitrines, contre le mur.
    if (!kit) { const f = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, 3.6), fondBoutique); f.position.set(x - Math.sin(ry) * 0.45, 1.9, z - Math.cos(ry) * 0.45); f.rotation.y = ry; groupe.add(f); }
  };
  // Rez-de-chaussée aveugles habillés avec le kit Montmartre (SF5GASP) : modules d'une travée de 3 m, façade sur le plan du mur.
  // Décalages devant le mur (m) : le mur du relevé est plein, une menuiserie en retrait y disparaîtrait.
  const poseKit = (nom: string, x: number, z: number, ry: number, v: number, ans = ANNEES) => { const sx = x + Math.sin(ry) * v, sz = z + Math.cos(ry) * v; for (const an of ans) poseurs[an].ajouter(nom, sx, 0, sz, ry); };
  const poserPorte = (x: number, z: number, ry: number, def: Devanture) => {
    if (!PROPS.has('porte_immeuble_mtm')) { dev.porte(x, z, ry, def); return; }
    poseKit(hasard(graine++) < 0.25 && PROPS.has('porte_cochere_mtm') ? 'porte_cochere_mtm' : 'porte_immeuble_mtm', x, z, ry, 0.02);
    dev.bloquer(x, z, ry, 1.9, 0.35);
  };
  const poserFenetre = (x: number, z: number, ry: number) => {
    if (hasard(graine++) < 0.45) { poseKit('fenetre_rdc', x, z, ry, 0.06); poseKit('barreaux_rdc', x, z, ry, 0.11); }
    else {
      poseKit('fenetre_etage', x, z, ry, 0.06);
      // Persiennes : ouvertes en 1939 ; en 1941-42, souvent fermées ou entrouvertes (couvre-feu, défense passive)
      // Persiennes ouvertes du kit : battants à angle droit, ils dépassent dans la rue ; on laisse la fenêtre nue à la place.
      for (const an of ANNEES) { const r = hasard(graine++); if (an === '1939' || r < 0.35) continue; poseKit(r < 0.7 ? 'persiennes_fermees' : 'persiennes_entrouvertes', x, z, ry, 0.1, [an]); }
    }
    if (hasard(graine++) < 0.5 && PROPS.has('soupirail')) poseKit('soupirail', x, z, ry, -0.49);
  };
  // Garniture d'une boutique (devantures.csv) : store banne (colonne Store : deux couleurs, ou « lambrequin »), étal sur le trottoir
  // (colonne Etalage). En 1939, store tiré et étal plein ; en 1941-42, moins de stores tirés et des étals maigres ou vides ;
  // rien les années où la boutique est fermée (rideau baissé).
  const garnir = (def: Devanture, x: number, z: number, ry: number, W: number) => {
    if (!dehors(x + Math.sin(ry) * 1.6, z + Math.cos(ry) * 1.6)) return;            // pas de place devant
    const c = Math.cos(ry), sn = Math.sin(ry); const at = (u: number, v: number) => ({ x: x + c * u + sn * v, z: z - sn * u + c * v });
    const ouverte = ANNEES.filter(an => !def.Fermee.split('|').includes(an));
    const tire = ouverte.filter(an => an === '1939' || hasard(graine++) < 0.4);
    if (def.Store === 'lambrequin') for (const an of ouverte) poseurs[an].ajouter('lambrequin_boulangerie', x, 2.5, z, ry, W / 2.9, 1);
    else if (def.Store && tire.length) for (const an of tire) poseurs[an].ajouter(def.Store, x, 3.22, z, ry, Math.min(1.0, W / 1.9), 0.62);   // store du pack Paris (props.csv)
    const pose = (nom: string, u: number, v: number, ans: string[], y = 0, r = 0, s = 1) => { const p = at(u, v); for (const an of ans) poseurs[an].ajouter(nom, p.x, y, p.z, ry + r, s); };
    const pleine = ouverte.filter(an => an === '1939'), maigre = ouverte.filter(an => an !== '1939');
    const u0 = -W / 2 + 0.45;
    switch (def.Etalage) {
      case 'primeur': {
        const tas = ['fruits_rouges', 'legumes', 'fruits_orange', 'pommes_de_terre'];
        tas.forEach((t, k) => { const u = u0 + k * 0.46; pose('cagette', u, 0.62, ouverte, 0.32, 0, 1); pose('caisse', u, 0.62, k % 2 ? [] : ouverte, 0, 0, 0.75); pose(t, u, 0.62, pleine, 0.33); });
        pose('pommes_de_terre', u0 + 0.46, 0.62, maigre, 0.27, 0, 0.6); break;
      }
      case 'pain': pose('corbeille_pain', u0, 0.45, pleine); pose('panier', u0 + 0.6, 0.4, ouverte, 0, 0.3, 1); break;
      case 'cremerie': pose('bidon_lait', u0, 0.4, ouverte); pose('bidon_lait', u0 + 0.36, 0.42, pleine, 0, 1.2); pose('bidon_lait', u0 + 0.2, 0.75, pleine, 0, 2.1); break;
      case 'charbon': pose('sac_charbon', u0, 0.45, ouverte, 0, 0.4); pose('sac_charbon', u0 + 0.5, 0.42, pleine, 0, -0.3); pose('tonneau', u0 + 1.15, 0.5, ouverte); break;
      case 'paniers': pose('panier', u0, 0.4, ouverte, 0, 0.2); pose('panier', u0, 0.42, pleine, 0.26, 1.1, 0.9); pose('panier', u0 + 0.62, 0.4, pleine, 0, -0.4); break;
      case 'journaux': pose('presentoir_journaux', u0 + 0.1, 0.55, ouverte); break;
      case 'plantes': pose('jardiniere', u0 + 0.2, 0.25, ouverte); pose('jardiniere', u0 + 1.1, 0.25, pleine); break;
    }
  };
  let graine = 1;
  // Pioche des affiches de rue par année (colonne Rue d'archives.csv), et places déjà prises par le décor.
  const pioche = Object.fromEntries(ANNEES_AFF.map(an => [an, d.archives.filter(a => a.Rue.split('|').includes(an)).map(a => a.Name)])) as Record<string, string[]>;
  const prises = d.decor.map(posDecor);
  const pres = (x: number, z: number) => prises.some(p => Math.hypot(p.x - x, p.z - z) < 1.6);
  for (const p of pieces) {
    if (p.k !== 'bati') continue;
    // Axes du bloc : la verticale n'est pas toujours la 2e colonne (les brushes du relevé ont Z Unreal en 3e) ; on la cherche.
    const m = new THREE.Matrix4().fromArray(p.m); const cols = [0, 1, 2].map(i => new THREE.Vector3().setFromMatrixColumn(m, i)), c = new THREE.Vector3().setFromMatrixPosition(m);
    const iv = cols.reduce((b, v, i) => (Math.abs(v.y) / v.length() > Math.abs(cols[b].y) / cols[b].length() ? i : b), 0);
    const [ex, ez] = cols.filter((_, i) => i !== iv), ey = cols[iv];
    const W = ex.length(), Hh = ey.length(), D = ez.length(); const haut = c.y + Hh / 2; if (Hh < 4 || haut < 6) continue;
    const epais = Math.min(W, D) >= 5;
    const etages = Math.floor((haut - 3.4) / 3.1);
    // Cheminées sur le toit
    const nb = Math.max(1, Math.round(Math.max(W, D) / 9));
    for (let i = 0; i < (epais ? nb : 0); i++) { const t = (i + 0.5) / nb - 0.5; const long = W > D ? ex : ez; const pos = c.clone().addScaledVector(long, t * 0.8); poseurs.tous.ajouter('cheminee', pos.x, haut, pos.z, W > D ? Math.PI / 2 : 0); }
    // Quatre faces : seulement celles qui donnent sur un espace libre
    for (const [axe, larg, prof] of [[ex, D, W], [ex.clone().negate(), D, W], [ez, W, D], [ez.clone().negate(), W, D]] as [THREE.Vector3, number, number][]) {
      const n = axe.clone().normalize(); const centreFace = c.clone().addScaledVector(n, prof / 2);
      if (!dehors(centreFace.x + n.x * 2, centreFace.z + n.z * 2)) continue;
      const tg = new THREE.Vector3(-n.z, 0, n.x); const ry = Math.atan2(n.x, n.z);
      // Fenêtres alignées sur la texture : centre tous les 3 m, à 1,5 m modulo 3 le long de la façade
      const u0 = centreFace.x * tg.x + centreFace.z * tg.z; const debut = Math.ceil((u0 - larg / 2 - 1.5) / 3) * 3 + 1.5;
      for (let u = debut; u <= u0 + larg / 2 - 1; u += 3) {
        const du = u - u0; const base = centreFace.clone().addScaledVector(tg, du);
        if (!dehors(base.x + n.x * 1.2, base.z + n.z * 1.2) || sousHero(base.x, base.z)) continue;
        for (let k = 0; k < etages; k++) {
          const y = 3.4 + k * 3.1 + 0.8; const h = hasard(graine++);
          if (k === 0 && h < 0.18) poseurs.tous.ajouter('balcon', base.x, y - 0.12, base.z, ry);
          else if (h < 0.28) poseurs.tous.ajouter('jardiniere', base.x + n.x * 0.12, y - 0.02, base.z + n.z * 0.12, ry);
        }
        const h2 = hasard(graine++);
        if (h2 < 0.12 && c.y - Hh / 2 < 0.5) poseurs.tous.ajouter('lanterne_murale', base.x, 2.9, base.z, ry);
      }
    }
  }

  // ---------- Affiches de rue : le long des murs qu'on longe à pied (relevé de collision), tous les 3 m, près des lieux
  // du jeu. Pioche par année dans les archives marquées Rue ; parfois la même deux fois de suite, comme sur les photos d'époque.
  const lieuxSol = d.lieux.filter(l => l.Z < 100 && l.Type !== 'decor').map(l => ({ x: l.Y / 100, z: -l.X / 100 }));
  const presDuJeu = (x: number, z: number) => lieuxSol.some(l => Math.hypot(l.x - x, l.z - z) < 24);
  const interdits = d.lieux.filter(l => SANS_AFFICHES[l.Name]).map(l => ({ x: l.Y / 100, z: -l.X / 100, r: SANS_AFFICHES[l.Name] }));
  const interdit = (x: number, z: number) => interdits.some(l => Math.hypot(l.x - x, l.z - z) < l.r);
  // Rez-de-chaussée : boutiques et portes d'immeuble (data/devantures.csv), trottoirs, puis affiches sur ce qui reste.
  const dev = new Devantures();
  // Devantures des lieux d'étape (decor.csv, Objet « devanture », Texte = Name dans devantures.csv) : posées à leur place, hors tirage.
  const posees = new Set(d.decor.filter(l => l.Objet === 'devanture').map(l => l.Texte));
  for (const l of d.decor) {
    if (l.Objet !== 'devanture') continue;
    const def = d.devantures.find(v => v.Name === l.Texte); if (!def) { console.warn('Devanture inconnue', l.Texte); continue; }
    const { x, z, ry } = posDecor(l); const W = l.Largeur || 2.9;
    if (def.Genre === 'boutique') { poserBoutique(def, x, z, ry, W); garnir(def, x, z, ry, W); for (const u of [-W / 3, W / 3]) prises.push({ x: x + Math.cos(ry) * u, y: 0, z: z - Math.sin(ry) * u, ry }); }
    else if (def.Genre === 'portillon') dev.portillon(x, z, ry, def); else dev.porte(x, z, ry, def);
  }
  const boutiques = d.devantures.filter(v => v.Genre === 'boutique' && !posees.has(v.Name)), portes = d.devantures.filter(v => v.Genre === 'porte' && !posees.has(v.Name));
  let nb = 0, np = 0;
  // D'abord les devantures du relevé Unreal : de vraies boutiques à leur place, une enseigne par devanture.
  const horsBoutiques = d.lieux.filter(l => SANS_BOUTIQUES[l.Name]).map(l => ({ x: l.Y / 100, z: -l.X / 100, r: SANS_BOUTIQUES[l.Name] }));
  // Devantures du relevé : seulement celles dont le vrai modèle n'est pas posé (quartier.ts)
  for (const g of grouperDevantures(pieces.filter(p => !(p.n && PROPS.has(p.n))))) {
    if (couvert(d, g.c.x, g.c.z) || sousHero(g.c.x, g.c.z) || horsBoutiques.some(l => Math.hypot(l.x - g.c.x, l.z - g.c.z) < l.r)) continue;
    let n = g.n.clone(); if (!dehors(g.c.x + n.x * 1.2, g.c.z + n.z * 1.2)) n.negate();
    const base = g.c.clone().addScaledVector(n, -g.mince / 2);
    { const def = boutiques[nb++ % boutiques.length], W = Math.max(2.2, Math.min(g.w, 6)), ry = Math.atan2(n.x, n.z); poserBoutique(def, base.x, base.z, ry, W); garnir(def, base.x + n.x * 0.16, base.z + n.z * 0.16, ry, W); }
    prises.push({ x: base.x, y: 0, z: base.z, ry: 0 });
  }
  const auCafe = (x: number, z: number) => x > -23.8 && x < -6.2 && z > 7.7 && z < 17.8;
  const presDe = (x: number, z: number, r: number) => prises.some(p => Math.hypot(p.x - x, p.z - z) < r);
  for (const m of mursRue) {
    if (m.g || m.y0 > 0.3 || m.y1 < 2.8) continue;
    let precedente: Variantes | null = null;
    for (let i = 0; i < m.p.length; i++) {
      const [ax, az] = m.p[i], [bx, bz] = m.p[(i + 1) % m.p.length]; const L = Math.hypot(bx - ax, bz - az); if (L < 1.2) continue;
      const tx = (bx - ax) / L, tz = (bz - az) / L; let nx = tz, nz = -tx;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2; if (dansPolygone(m.p, mx + nx * 0.2, mz + nz * 0.2)) { nx = -nx; nz = -nz; }
      const ry = Math.atan2(nx, nz); precedente = null;
      // Trottoir le long des murs qui donnent sur une rue (assez de place devant), hors cour et escalier
      // Trottoir continu le long des façades sur rue (hors cour) : largeur selon la place devant (0,8 à 1,5 m), prolongé
      // aux deux bouts pour rejoindre celui de la façade voisine au coin (la texture est projetée au sol : le recouvrement ne se voit pas).
      if (L > 1.2 && !interdit(mx, mz) && lieuxSol.some(l => Math.hypot(l.x - mx, l.z - mz) < 45) && dehors(mx + nx * 0.6, mz + nz * 0.6)) {
        let libre = 0.6; while (libre < 6 && dehors(mx + nx * (libre + 0.3), mz + nz * (libre + 0.3))) libre += 0.3;
        const w = Math.max(0.8, Math.min(1.5, (libre - 2.6) / 2));
        if (libre >= 3.2) dev.trottoir(ax - tx * w, az - tz * w, bx + tx * w, bz + tz * w, nx, nz, w);
      }
      for (let u = (L % 3) / 2 + 1.5; u <= L - 1.2; u += 3) {
        const x = ax + tx * u, z = az + tz * u;
        if (!presDuJeu(x, z) || sousHero(x, z) || interdit(x, z) || !dehors(x + nx * 1.2, z + nz * 1.2) || !dehors(x + nx * 0.3, z + nz * 0.3) || pres(x, z) || couvert(d, x, z)) { precedente = null; continue; }
        const h = hasard(graine++);
        if (!auCafe(x, z) && !presDe(x, z, 3) && u > 1.6 && u < L - 1.6) {
          if (h < 0.3 && boutiques.length) { const def = boutiques[nb++ % boutiques.length]; poserBoutique(def, x, z, ry, 2.9); garnir(def, x + nx * 0.16, z + nz * 0.16, ry, 2.9); precedente = null; continue; }
          if (h < 0.48 && portes.length) { poserPorte(x, z, ry, portes[np++ % portes.length]); precedente = null; continue; }
          if (h < 0.74 && PROPS.has('fenetre_rdc')) { poserFenetre(x, z, ry); precedente = null; continue; }
        }
        const v: Variantes = {}; let une = false;
        for (const an of ANNEES_AFF) {
          if (hasard(graine++) > DENSITE[an] || !pioche[an].length) continue;
          if (precedente?.[an] && hasard(graine++) < 0.35) v[an] = precedente[an];
          else { const k = Math.floor(hasard(graine++) * pioche[an].length); v[an] = [...pioche[an].slice(k), ...pioche[an].slice(0, k)].join(' > '); }
          une = true;
        }
        precedente = une ? v : null;
        if (une) afficheur.poser(x + nx * 0.03, 1.65 + (hasard(graine++) - 0.5) * 0.15, z + nz * 0.03, ry, v, 1.15, 1.3, (hasard(graine++) - 0.5) * 0.03);
      }
    }
  }
  // Plaques d'égout au milieu des rues (pack Paris) : une maille de 9 m, gardée là où la chaussée est libre sur 2,5 m alentour.
  for (let gx = -60; gx <= 60; gx += 9) for (let gz = -60; gz <= 60; gz += 9) {
    const x = gx + (hasard(graine++) - 0.5) * 4, z = gz + (hasard(graine++) - 0.5) * 4;
    if (!presDuJeu(x, z) || interdit(x, z) || hasard(graine++) > 0.55) continue;
    if (![0, 1, 2, 3, 4, 5, 6, 7].every(k => dehors(x + Math.cos(k * 0.785) * 2.5, z + Math.sin(k * 0.785) * 2.5)) || !dehors(x, z)) continue;
    poseurs.tous.ajouter('plaque_egout', x, 0, z, Math.floor(hasard(graine++) * 4) * Math.PI / 2, 0.75);
  }
  const rdc = dev.construire(); groupe.add(rdc.groupe); murs.push(...dev.murs);
  for (const an of ANNEES) parAnnee[an].push(...rdc.parAnnee[an]);

  // ---------- Intérieur du Bougnat
  const cafe = construireCafe(d, mats, poseurs.tous);
  groupe.add(cafe.groupe); murs.push(...cafe.murs);

  groupe.add(poseurs.tous.construire(mats));
  for (const an of ANNEES) { const g = poseurs[an].construire(mats); parAnnee[an].push(g); groupe.add(g); }
  return {
    groupe, murs,
    reglerAnnee(jour: string) { const a = annee(jour); for (const an of ANNEES) for (const o of parAnnee[an]) o.visible = false; for (const o of parAnnee[a]) o.visible = true; },
  };
}
