// Coiffures, tabliers et accessoires d'époque ajoutés aux personnages Rocketbox (personnages.csv : Chapeau, Tablier,
// Accessoires). Tout est modelé ici, à la main, en mètres.
// Une coiffure a son origine 8,5 cm sous le sommet du crâne, au centre de la tête, visage vers +z ; elle suit l'os de la tête.
import * as THREE from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x: number, y: number) => new THREE.Vector2(x, y);
const tour = (p: [number, number][], seg = 28) => new THREE.LatheGeometry(p.map(([r, y]) => V(Math.max(0.0005, r), y)), seg);
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Étoffe : couleur, grain tissé léger, pois éventuels. Les textures sont partagées. */
const etoffes = new Map<string, THREE.MeshStandardNodeMaterial>();
function etoffe(couleur: number, o: { pois?: number; rugosite?: number; metal?: number; double?: boolean; grain?: number } = {}): THREE.MeshStandardNodeMaterial {
  const cle = `${couleur}|${o.pois}|${o.rugosite}|${o.metal}|${o.double}|${o.grain}`; let m = etoffes.get(cle);
  if (!m) {
    const t = 128, cv = document.createElement('canvas'); cv.width = cv.height = t; const c = cv.getContext('2d')!;
    c.fillStyle = '#' + couleur.toString(16).padStart(6, '0'); c.fillRect(0, 0, t, t);
    let s = couleur % 233280; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; const g = o.grain ?? 0.1;
    for (let i = 0; i < 2600; i++) { c.fillStyle = r() < 0.5 ? `rgba(0,0,0,${r() * g})` : `rgba(255,255,255,${r() * g * 0.8})`; c.fillRect(r() * t, r() * t, 1 + r() * 2, 1); }
    if (o.pois !== undefined) { c.fillStyle = '#' + o.pois.toString(16).padStart(6, '0'); for (let y = 8; y < t; y += 16) for (let x = 8; x < t; x += 16) { c.beginPath(); c.arc(x + ((y / 16) % 2) * 8, y, 2.2, 0, 6.3); c.fill(); } }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 3);
    m = new THREE.MeshStandardNodeMaterial({ map: tex, roughness: o.rugosite ?? 0.95, metalness: o.metal ?? 0, side: o.double ? THREE.DoubleSide : THREE.FrontSide });
    etoffes.set(cle, m);
  }
  return m;
}
const piece = (g: THREE.BufferGeometry, m: THREE.Material, p?: THREE.Vector3, r?: [number, number, number], s?: [number, number, number]) => {
  const o = new THREE.Mesh(g, m); if (p) o.position.copy(p); if (r) o.rotation.set(...r); if (s) o.scale.set(...s); o.castShadow = true; return o;
};
/** Barre entre deux points (sangle, manche, canon). */
function barre(a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material, seg = 8, r2 = r): THREE.Mesh {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r2, r, d.length(), seg);
  const o = new THREE.Mesh(g, m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); o.castShadow = true; return o;
}

export const CHAPEAUX: Record<string, () => THREE.Object3D> = {
  // Casquette plate d'ouvrier : calotte ample tirée vers l'avant, bandeau, visière courte.
  casquette: () => { const g = new THREE.Group(), m = etoffe(0x55504a, { grain: 0.22, double: true });   // double face : le dessous de la calotte ne laisse plus voir le vide
    g.add(piece(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2 + 0.3), m, v3(0, 0.03, 0.012), [-0.1, 0, 0], [0.127, 0.064, 0.15]));   // calotte prolongée sous l’équateur : elle rejoint le bandeau, même relevée devant
    g.add(piece(tour([[0.108, -0.004], [0.118, 0.012], [0.124, 0.032]], 28), m, v3(0, 0, 0.006), undefined, [1, 1, 1.12]));
    g.add(piece(new THREE.CylinderGeometry(0.105, 0.105, 0.007, 24, 1, false, -Math.PI / 2, Math.PI), m, v3(0, 0.006, 0.075), [0.3, 0, 0], [0.96, 1, 0.66]));
    g.add(piece(new THREE.SphereGeometry(0.009, 8, 6), m, v3(0, 0.093, 0.008)));
    // Enfoncée sur le crâne (le sommet mesuré inclut le volume des cheveux) et un peu basculée vers l'avant, comme on la portait.
    const porte = new THREE.Group(); porte.add(...g.children); porte.position.set(0, -0.014, -0.004); porte.rotation.x = 0.05; porte.scale.set(0.95, 1.18, 0.96); g.add(porte); return g; },
  // Feutre mou : calotte pincée, bord relevé derrière, ruban de gros-grain.
  feutre: () => { const g = new THREE.Group(), m = etoffe(0x3a3531, { grain: 0.12 });
    const cal = tour([[0.099, 0], [0.101, 0.05], [0.094, 0.09], [0.07, 0.108], [0.03, 0.1], [0, 0.092]]); { const p = cal.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y > 0.07 && z > 0.02) p.setX(i, x * (1 - Math.min(0.35, (z - 0.02) * 5))); } cal.computeVertexNormals(); }
    g.add(piece(cal, m, undefined, undefined, [1, 1, 1.13]));
    const bord = tour([[0.098, 0.012], [0.13, 0.004], [0.158, 0.008], [0.162, 0.014], [0.13, 0.014], [0.099, 0.02]], 32); { const p = bord.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), r = Math.hypot(p.getX(i), z); if (r > 0.11) p.setY(i, p.getY(i) + (z < 0 ? -z * 0.16 : -z * 0.1)); } bord.computeVertexNormals(); }
    g.add(piece(bord, m, undefined, undefined, [1, 1, 1.12]));
    g.add(piece(new THREE.CylinderGeometry(0.1015, 0.1, 0.026, 28, 1, true), etoffe(0x191614, { grain: 0.05, rugosite: 0.6 }), v3(0, 0.032, 0), undefined, [1, 1, 1.13])); return g; },
  // Béret basque : galette large couchée sur le côté, bandeau serré, cabillou.
  beret: () => { const g = new THREE.Group(), m = etoffe(0x202129, { grain: 0.14 });
    const b = new THREE.Group(); b.add(piece(tour([[0.092, 0], [0.098, 0.014], [0.138, 0.028], [0.15, 0.044], [0.136, 0.06], [0.08, 0.07], [0, 0.072]], 28), m, undefined, undefined, [1, 1, 1.06]));
    b.add(piece(new THREE.CylinderGeometry(0.003, 0.003, 0.018, 5), m, v3(0, 0.078, 0)));
    b.position.set(0.012, 0.018, -0.006); b.rotation.set(-0.08, 0, -0.2); g.add(b); return g; },
  // Bibi : petit chapeau de dame porté penché sur le front, ruban et nœud.
  bibi: () => { const g = new THREE.Group(), m = etoffe(0x5a3340, { grain: 0.12 }), ruban = etoffe(0x231418, { grain: 0.04, rugosite: 0.5 });
    const b = new THREE.Group(); b.add(piece(tour([[0.07, 0], [0.086, 0.006], [0.09, 0.02], [0.086, 0.05], [0.07, 0.062], [0.03, 0.06], [0, 0.056]], 28), m));
    b.add(piece(new THREE.CylinderGeometry(0.089, 0.091, 0.016, 28, 1, true), ruban, v3(0, 0.022, 0)));
    for (const c of [-1, 1]) b.add(piece(new THREE.SphereGeometry(0.022, 10, 8), ruban, v3(-0.088, 0.024, c * 0.02), undefined, [0.45, 0.8, 1.2]));
    b.position.set(0.018, 0.04, 0.03); b.rotation.set(0.22, 0, -0.2); g.add(b); return g; },
  // Fichu noué sous le menton : couvre les cheveux, dégage le visage, pointe sur la nuque.
  fichu: () => { const g = new THREE.Group(), m = etoffe(0x4a3238, { pois: 0xcfc3ac, double: true, grain: 0.08 });
    const s = new THREE.SphereGeometry(1, 28, 20).toNonIndexed(), p = s.attributes.position, garde: number[] = [];
    const R = v3(0.116, 0.132, 0.146), C = v3(0, -0.038, -0.018);
    for (let i = 0; i < p.count; i += 3) {
      const c = v3(0, 0, 0); for (let k = 0; k < 3; k++) c.add(v3(p.getX(i + k), p.getY(i + k), p.getZ(i + k))); c.multiplyScalar(1 / 3).multiply(R).add(C);
      const visage = c.z > 0.035 && c.y < 0.048 && Math.abs(c.x) < 0.082 - Math.max(0, -0.06 - c.y) * 0.5;
      if (!visage && c.y > (c.z < -0.02 ? -0.21 : -0.15)) for (let k = 0; k < 3; k++) garde.push(p.getX(i + k) * R.x + C.x, p.getY(i + k) * R.y + C.y, p.getZ(i + k) * R.z + C.z);
    }
    const coiffe = new THREE.BufferGeometry(); coiffe.setAttribute('position', new THREE.Float32BufferAttribute(garde, 3));
    const uv: number[] = []; for (let i = 0; i < garde.length; i += 3) uv.push(garde[i] * 6 + garde[i + 2] * 3, garde[i + 1] * 6); coiffe.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); coiffe.computeVertexNormals();
    g.add(piece(coiffe, m));
    const noeud = v3(0, -0.168, 0.072);
    for (const c of [-1, 1]) { g.add(barre(v3(c * 0.078, -0.12, 0.05), noeud, 0.016, m, 6, 0.01)); g.add(barre(noeud, v3(c * 0.035, -0.225, 0.085), 0.012, m, 6, 0.004)); }
    g.add(piece(new THREE.SphereGeometry(0.017, 10, 8), m, noeud));
    g.add(piece(new THREE.ConeGeometry(0.07, 0.12, 12, 1, true), m, v3(0, -0.2, -0.085), [Math.PI + 0.35, 0, 0], [1, 1, 0.3])); return g; },
  // Casque d'acier allemand modèle 35, ajusté sur la tête mesurée (17 × 19 cm, front 8 cm sous le sommet) :
  // bombe, visière courte qui ombre les yeux, jupe évasée qui descend sur les oreilles et la nuque, bord roulé,
  // rivets d'aération, coiffe de cuir dedans, jugulaire plate sous le menton.
  casque: () => casque35(),
};

const lisse = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function casque35(): THREE.Object3D {
  const g = new THREE.Group();
  const peinture = etoffe(0x474d45, { grain: 0.09, rugosite: 0.66, metal: 0.2, double: true });
  const Rx = 0.108, Rz = 0.124, H = 0.113, ye = -0.005, cz = 0.0045;        // demi-largeur, demi-longueur, hauteur de la bombe, équateur
  const NA = 96, ND = 22, NJ = 12;                                         // pas en azimut, rangs de la bombe, rangs de la jupe
  // Jupe selon l'azimut a (0 devant) : profondeur sous l'équateur, évasement au bord, courbure.
  const jupe = (a: number) => {
    const f = lisse(0.42, 1.2, Math.abs(a)), d = lisse(1.7, 3.0, Math.abs(a));
    return { prof: 0.016 + 0.05 * f + 0.014 * d, eva: 0.027 * (1 - f) + 0.021 * f * (1 - d) + 0.04 * d, k: 1.15 + 1.05 * f };
  };
  const point = (a: number, rang: number, v = new THREE.Vector3()) => {
    const sa = Math.sin(a), ca = Math.cos(a), n = new THREE.Vector2(sa / Rx, ca / Rz).normalize();
    if (rang <= ND) { const e = (Math.PI / 2) * (1 - rang / ND), h = Math.pow(Math.cos(e), 0.85); return v.set(Rx * sa * h, ye + H * Math.sin(e), cz + Rz * ca * h); }
    const j = jupe(a), t = (rang - ND) / NJ, o = j.eva * Math.pow(t, j.k);
    return v.set(Rx * sa + n.x * o, ye - j.prof * t, cz + Rz * ca + n.y * o);
  };
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], R = ND + NJ;
  for (let r = 0; r <= R; r++) for (let i = 0; i <= NA; i++) { const p = point((i / NA) * Math.PI * 2 - Math.PI, r); pos.push(p.x, p.y, p.z); uv.push(i / NA * 4, r / R * 2); }
  for (let r = 0; r < R; r++) for (let i = 0; i < NA; i++) { const a0 = r * (NA + 1) + i, b0 = a0 + NA + 1; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
  const coque = new THREE.BufferGeometry(); coque.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); coque.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); coque.setIndex(idx); coque.computeVertexNormals();
  g.add(piece(coque, peinture));
  // Bord roulé : un tube qui suit le bord de la jupe.
  const bord: THREE.Vector3[] = []; for (let i = 0; i < NA; i++) bord.push(point((i / NA) * Math.PI * 2 - Math.PI, R));
  g.add(piece(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bord, true), NA, 0.0035, 6, true), peinture));
  // Rivets d'aération, un de chaque côté au-dessus de la tempe.
  for (const c of [-1, 1]) {
    const a = c * 1.38, p = point(a, Math.round(ND * 0.72)), n = p.clone().sub(new THREE.Vector3(0, ye, cz)).normalize();
    const r = piece(new THREE.CylinderGeometry(0.0065, 0.0072, 0.006, 14), peinture, p.clone().addScaledVector(n, 0.0015)); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); g.add(r);
    const t = piece(new THREE.CircleGeometry(0.0028, 10), etoffe(0x141513), p.clone().addScaledVector(n, 0.0047)); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); g.add(t);
  }
  // Coiffe de cuir : bandeau à l'intérieur, sous la visière.
  const cuir = etoffe(0x4a3222, { grain: 0.12, rugosite: 0.7, double: true });
  g.add(piece(new THREE.CylinderGeometry(1, 1, 0.03, 48, 1, true), cuir, v3(0, ye - 0.012, cz), undefined, [Rx - 0.011, 1, Rz - 0.011]));
  // Jugulaire : ruban de cuir de 15 mm, d'une attache à l'autre en passant sous le menton.
  const cote = [v3(0.095, -0.03, 0.012), v3(0.08, -0.085, 0.036), v3(0.064, -0.128, 0.064), v3(0.036, -0.156, 0.084), v3(0, -0.162, 0.09)];
  const trace = [...cote, ...cote.slice(0, -1).reverse().map(p => v3(-p.x, p.y, p.z))];
  const courbe = new THREE.CatmullRomCurve3(trace), M = 40, rp: number[] = [], ri: number[] = [];
  for (let k = 0; k <= M; k++) {
    const t = k / M, p = courbe.getPointAt(t), tg = courbe.getTangentAt(t), n = v3(p.x, 0, p.z - 0.01).normalize(), l = tg.clone().cross(n).normalize().multiplyScalar(0.0075);
    p.addScaledVector(n, 0.002); rp.push(p.x - l.x, p.y - l.y, p.z - l.z, p.x + l.x, p.y + l.y, p.z + l.z);
    if (k) { const q = (k - 1) * 2; ri.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  }
  const ruban = new THREE.BufferGeometry(); ruban.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); ruban.setIndex(ri); ruban.computeVertexNormals();
  g.add(piece(ruban, cuir));
  g.add(piece(new THREE.BoxGeometry(0.004, 0.018, 0.012), etoffe(0x8d8f88, { rugosite: 0.35, metal: 0.9 }), v3(0.082, -0.078, 0.033)));
  g.rotation.x = 0.03; g.position.y = -0.011;                              // porté bas, un peu sur le front : la visière arrive aux sourcils
  const porte = new THREE.Group(); porte.add(g); return porte;
}

/** Tablier noué à la taille : il enveloppe le devant et les hanches.
 *  Origine à la taille, devant vers +z. */
export function tablier(couleur: string, femme: boolean): THREE.Object3D {
  const g = new THREE.Group(), m = etoffe(new THREE.Color(couleur).getHex(), { double: true, grain: 0.12 });
  const haut = femme ? 0.56 : 0.72, rx = femme ? 0.235 : 0.19, rz = femme ? 0.175 : 0.15, ouv = femme ? 1.75 : 1.9;      // demi-angle couvert, en radians
  const pan = new THREE.PlaneGeometry(1, 1, 24, 6), p = pan.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, v = 0.5 - p.getY(i), a = u * ouv, ev = 1 + v * (femme ? 0.24 : 0.1) + Math.sin(a * 7) * 0.012 * v;
    p.setXYZ(i, Math.sin(a) * rx * ev, -v * haut, Math.cos(a) * rz * ev + 0.012);
  }
  pan.computeVertexNormals(); g.add(piece(pan, m));
  g.add(piece(new THREE.TorusGeometry(1, 0.012, 6, 40), m, v3(0, -0.005, 0.012), [Math.PI / 2, 0, 0], [rx * 1.01, rz * 1.01, 1]));
  g.add(piece(new THREE.SphereGeometry(0.02, 8, 6), m, v3(0, -0.005, -rz - 0.005)));
  for (const c of [-1, 1]) g.add(barre(v3(0, -0.005, -rz - 0.005), v3(c * 0.06, -0.16, -rz - 0.02), 0.012, m, 5, 0.006));
  return g;
}

// ---------- Accessoires. Chacun reçoit des repères mesurés sur le modèle au repos (bras écartés), en mètres dans le
// repère du personnage (devant vers +z, gauche du personnage vers +x), et dit à quel os il s'attache.
/** Balai vu à la première personne (étapes « balayer ») : dans le repère de la caméra, la main droite en bas à droite
 *  de l'image, la paille au sol un mètre devant. */
export function balaiEnMain(): THREE.Object3D {
  const g = new THREE.Group(), bois = etoffe(0x8a6a44, { grain: 0.15 }), paille = etoffe(0x7a6038, { grain: 0.3 });
  const main = v3(0.34, -0.5, -0.6), bas = v3(0.06, -0.78, -1.45), axe = bas.clone().sub(main).normalize();
  g.add(barre(main.clone().addScaledVector(axe, -0.15), bas, 0.011, bois, 8));
  g.add(barre(bas, bas.clone().addScaledVector(axe, 0.38), 0.035, paille, 10, 0.1));
  g.add(barre(bas.clone().addScaledVector(axe, 0.02), bas.clone().addScaledVector(axe, 0.06), 0.04, etoffe(0x2a2520), 10));
  g.traverse(o => { o.frustumCulled = false; }); return g;
}
export interface Reperes {
  taille: THREE.Vector3; poitrine: THREE.Vector3; epauleG: THREE.Vector3; epauleD: THREE.Vector3;
  mainD: THREE.Vector3; mainG: THREE.Vector3; avantBrasD: THREE.Vector3; avantBrasG: THREE.Vector3;
  /** Point de la surface du corps visé depuis l'avant (ou l'arrière) à la hauteur y et au décalage x. */
  surface(x: number, y: number, devant?: boolean): THREE.Vector3;
  /** Premier point du corps touché par un rayon (repère du personnage), ou null. */
  rayon(origine: THREE.Vector3, direction: THREE.Vector3): THREE.Vector3 | null;
}
type Os = 'bassin' | 'buste' | 'mainD' | 'mainG' | 'epauleG';
export const ACCESSOIRES: Record<string, (r: Reperes, texte: (cle: string) => string) => { objet: THREE.Object3D; os: Os }> = {
  // Balai de bouleau de la gardienne, tenu dans la main droite, le long du bras.
  balai: r => { const g = new THREE.Group(), bois = etoffe(0x8a6a44, { grain: 0.15 }), paille = etoffe(0x7a6038, { grain: 0.3 });
    const d = r.mainD.clone().sub(r.avantBrasD).normalize(), paume = r.mainD.clone().addScaledVector(d, 0.07).add(v3(0, 0, 0.035));
    // Manche incliné vers l'avant et vers l'extérieur : la paille touche le sol devant le pied droit, à l'écart du tablier.
    const ecart = v3(-0.1, 0, 0.15), axe = d.clone().multiplyScalar(0.5).add(ecart).normalize();
    const haut = paume.clone().addScaledVector(axe, -0.62), bas = paume.clone().addScaledVector(axe, 0.5);
    g.add(barre(haut, bas, 0.013, bois, 8)); g.add(barre(bas, bas.clone().addScaledVector(axe, 0.36), 0.03, paille, 10, 0.085));
    g.add(barre(bas.clone().addScaledVector(axe, 0.02), bas.clone().addScaledVector(axe, 0.05), 0.034, etoffe(0x2a2520), 10)); return { objet: g, os: 'mainD' }; },
  // Sac à main de cuir, tenu par l'anse dans la main gauche.
  sac: r => { const g = new THREE.Group(), cuir = etoffe(0x3a2218, { grain: 0.08, rugosite: 0.55 }), laiton = etoffe(0xb08d4a, { rugosite: 0.4, metal: 0.8 });
    const d = r.mainG.clone().sub(r.avantBrasG).normalize(), paume = r.mainG.clone().addScaledVector(d, 0.07), c = paume.clone().addScaledVector(d, 0.2);
    const q = new THREE.Quaternion().setFromUnitVectors(v3(0, -1, 0), d);
    const sac = new THREE.Group(); sac.position.copy(c); sac.quaternion.copy(q);
    sac.add(piece(new THREE.BoxGeometry(0.07, 0.16, 0.24), cuir), piece(new THREE.BoxGeometry(0.075, 0.07, 0.245), cuir, v3(0, 0.05, 0)), piece(new THREE.SphereGeometry(0.01, 8, 6), laiton, v3(0.04, 0.02, 0)));
    const anse = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.007, 6, 16, Math.PI), cuir); anse.rotation.y = Math.PI / 2; anse.position.y = 0.08; anse.scale.y = 1.5; sac.add(anse);
    g.add(sac); return { objet: g, os: 'mainG' }; },
  // Ceinturon de cuir noir, boucle, deux cartouchières triples.
  ceinturon: r => { const g = new THREE.Group(), cuir = etoffe(0x17140f, { grain: 0.05, rugosite: 0.5 }), acier = etoffe(0x8d8f88, { rugosite: 0.35, metal: 0.9 });
    const y = r.taille.y + 0.03, av = r.surface(0, y, true), ar = r.surface(0, y, false), cote = Math.abs(r.surface(0.4, y, true).x) || 0.17;
    const rz = (av.z - ar.z) / 2 + 0.008, cz = (av.z + ar.z) / 2, rx = Math.max(0.15, Math.min(0.22, cote + 0.008));
    g.add(piece(new THREE.CylinderGeometry(1, 1, 0.048, 40, 1, true), etoffe(0x17140f, { grain: 0.05, rugosite: 0.5, double: true }), v3(0, y, cz), undefined, [rx, 1, rz]));
    g.add(piece(new THREE.BoxGeometry(0.058, 0.05, 0.008), acier, v3(0, y, cz + rz + 0.002)));
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = s * (0.42 + k * 0.2); g.add(piece(new THREE.BoxGeometry(0.036, 0.07, 0.03), cuir, v3(Math.sin(a) * (rx + 0.012), y - 0.005, cz + Math.cos(a) * (rz + 0.012)), [0, a, 0])); }
    return { objet: g, os: 'bassin' }; },
  // Fusil Mauser 98k porté à la bretelle sur l'épaule droite, canon vers le haut.
  fusil: r => { const g = new THREE.Group(), bois = etoffe(0x4a3020, { grain: 0.12, rugosite: 0.6 }), acier = etoffe(0x24262a, { rugosite: 0.4, metal: 0.8 }), cuir = etoffe(0x3a2a1c, { rugosite: 0.6 });
    const e = r.epauleD, dos = r.surface(e.x + 0.05, e.y - 0.25, false), x = e.x - 0.01, z = dos.z - 0.05;
    const crosse = v3(x + 0.03, e.y - 0.76, z + 0.01), bouche = v3(x - 0.05, e.y + 0.3, z - 0.03), d = bouche.clone().sub(crosse).normalize();
    g.add(barre(crosse, crosse.clone().addScaledVector(d, 0.3), 0.03, bois, 8, 0.022));
    g.add(barre(crosse.clone().addScaledVector(d, 0.3), crosse.clone().addScaledVector(d, 0.88), 0.022, bois, 8, 0.017));
    g.add(barre(crosse.clone().addScaledVector(d, 0.5), bouche, 0.0085, acier, 8));
    g.add(barre(crosse.clone().addScaledVector(d, 0.36).add(v3(0.03, 0, 0)), crosse.clone().addScaledVector(d, 0.42).add(v3(0.055, -0.02, 0)), 0.006, acier, 6));
    // Bretelle : du battant haut, elle passe sur l'épaule, redescend devant et file sous le bras vers la crosse.
    const haut = crosse.clone().addScaledVector(d, 0.8).add(v3(0, 0, 0.02)), bas = crosse.clone().addScaledVector(d, 0.1).add(v3(0, 0, 0.025)), xs = e.x * 0.72;
    const dessus = (r.rayon(v3(xs, e.y + 0.5, 0), v3(0, -1, 0)) ?? v3(xs, e.y + 0.08, 0)).add(v3(0, 0.008, 0));
    const devant = r.surface(xs, e.y - 0.12, true).add(v3(0, 0, 0.012)), aisselle = r.surface(e.x * 0.86, e.y - 0.22, true).add(v3(0, 0, 0.008));
    const trace = new THREE.CatmullRomCurve3([haut, dessus.clone().add(v3(0, 0, -0.06)), dessus, dessus.clone().add(v3(0, -0.05, 0.065)), devant, aisselle, bas]);
    g.add(piece(new THREE.TubeGeometry(trace, 60, 0.0065, 5, false), cuir, undefined, undefined));
    return { objet: g, os: 'buste' }; },
  // Étoile jaune cousue sur le côté gauche de la poitrine (ordonnance du 29 mai 1942). L'inscription vient de textes.csv.
  etoile: (r, texte) => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d')!;
    const tri = (rot: number) => { c.beginPath(); for (let k = 0; k < 3; k++) { const a = rot + k * 2.0944; c.lineTo(128 + Math.sin(a) * 118, 128 - Math.cos(a) * 118); } c.closePath(); };
    c.lineJoin = 'round'; c.fillStyle = '#d9b33a'; tri(0); c.fill(); tri(Math.PI); c.fill();
    c.strokeStyle = '#15120c'; c.lineWidth = 9; tri(0); c.stroke(); tri(Math.PI); c.stroke();
    c.fillStyle = '#15120c'; c.font = 'bold 50px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texte('etoile_inscription'), 128, 131);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const p = r.surface(r.poitrine.x + 0.085, r.poitrine.y + 0.03, true), n = r.surface(r.poitrine.x + 0.125, r.poitrine.y + 0.03, true).sub(p);
    const o = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), new THREE.MeshStandardNodeMaterial({ map: t, transparent: true, alphaTest: 0.5, roughness: 0.95, side: THREE.DoubleSide }));
    o.position.copy(p).add(v3(0, 0, 0.006)); o.rotation.y = Math.atan2(-n.z, n.x) * 0.9; o.rotation.x = -0.12; return { objet: o, os: 'buste' }; },
};
void mergeGeometries;
