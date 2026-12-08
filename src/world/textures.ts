// Textures dessinées par le code (canvas), en attendant les scans Poly Haven de la passe graphique finale.
import * as THREE from 'three/webgpu';

// Hasard reproductible : les textures sont identiques d'un lancement à l'autre.
function alea(graine: number) { let s = graine >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function toile(taille: number, dessiner: (c: CanvasRenderingContext2D, t: number, r: () => number) => void, graine = 1): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = cv.height = taille;
  dessiner(cv.getContext('2d')!, taille, alea(graine));
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}
function grain(c: CanvasRenderingContext2D, t: number, r: () => number, n: number, force: number) {
  for (let i = 0; i < n; i++) { const g = r() < 0.5 ? 0 : 255; c.fillStyle = `rgba(${g},${g},${g},${r() * force})`; const s = 1 + r() * 5; c.fillRect(r() * t, r() * t, s, s * (0.5 + r())); }
}
function coulures(c: CanvasRenderingContext2D, t: number, r: () => number, n: number) {
  for (let i = 0; i < n; i++) { const x = r() * t, y = r() * t * 0.6, h = 30 + r() * 140; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(40,36,30,0.10)'); g.addColorStop(1, 'rgba(40,36,30,0)'); c.fillStyle = g; c.fillRect(x, y, 3 + r() * 10, h); }
}

/** Enduit clair, neutre : la teinte de chaque maison est donnée par le matériau. */
export const enduit = () => toile(512, (c, t, r) => { c.fillStyle = '#d9d4c8'; c.fillRect(0, 0, t, t); grain(c, t, r, 5000, 0.06); coulures(c, t, r, 14); }, 11);

/** Un module de façade (3 m de large, 3,1 m de haut) : une fenêtre et ses volets. `calfeutre` : vitres peintes, volets tirés. */
export const facade = (calfeutre: boolean) => toile(1024, (c, t, r) => {
  c.fillStyle = '#d9d4c8'; c.fillRect(0, 0, t, t); grain(c, t, r, 9000, 0.05); coulures(c, t, r, 8);
  const m = t / 3;                                   // pixels par mètre (en largeur)
  const ky = t / (3.1 * m), fx = 0.95 * m, fw = 1.1 * m, fy = 0.45 * m * ky, fh = 1.85 * m * ky, e = t / 512;
  const ombre = (x: number, y: number, w: number, h: number, a: number) => { c.fillStyle = `rgba(20,18,14,${a})`; c.fillRect(x, y, w, h); };
  c.fillStyle = '#c6c0b2'; c.fillRect(fx - 12 * e, fy - 14 * e, fw + 24 * e, fh + 26 * e);               // encadrement en pierre
  ombre(fx - 12 * e, fy + fh + 12 * e, fw + 30 * e, 5 * e, 0.18);
  c.fillStyle = calfeutre ? '#1f2c4a' : '#27323a'; c.fillRect(fx, fy, fw, fh);                           // vitre (bleu de défense passive)
  if (!calfeutre) {
    c.fillStyle = 'rgba(238,232,214,0.85)'; c.fillRect(fx + 4 * e, fy, fw - 8 * e, fh * 0.62);            // rideau de dentelle
    for (let x = fx + 6 * e; x < fx + fw - 6 * e; x += 7 * e) ombre(x, fy, 2 * e, fh * 0.62, 0.05 + r() * 0.08);
    const g = c.createLinearGradient(fx, fy, fx + fw, fy + fh); g.addColorStop(0, 'rgba(190,215,235,0.30)'); g.addColorStop(0.45, 'rgba(190,215,235,0)'); c.fillStyle = g; c.fillRect(fx, fy, fw, fh);
  }
  ombre(fx, fy, fw, 14 * e, 0.45); ombre(fx, fy, 7 * e, fh, 0.3);                                         // ombre du tableau : la fenêtre est en retrait
  c.strokeStyle = '#ece7da'; c.lineWidth = 6 * e; c.strokeRect(fx, fy, fw, fh);                          // menuiserie : deux vantaux, petits bois
  c.beginPath(); c.moveTo(fx + fw / 2, fy); c.lineTo(fx + fw / 2, fy + fh); c.stroke();
  c.lineWidth = 3 * e; c.beginPath(); for (const k of [0.33, 0.66]) { c.moveTo(fx, fy + fh * k); c.lineTo(fx + fw, fy + fh * k); } c.stroke();
  const volet = (x: number, w: number, clair: number) => {
    ombre(x + 5 * e, fy + 2 * e, w, fh + 10 * e, 0.22);                                                   // ombre portée sur le mur
    c.fillStyle = `rgb(${110 + clair},${126 + clair},${122 + clair})`; c.fillRect(x, fy - 4 * e, w, fh + 8 * e);
    for (let y = fy + 4 * e; y < fy + fh - 2 * e; y += 9 * e) { ombre(x + 5 * e, y, w - 10 * e, 4 * e, 0.3); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(x + 5 * e, y + 4 * e, w - 10 * e, 1.5 * e); }
    c.strokeStyle = 'rgba(40,50,48,0.5)'; c.lineWidth = 2 * e; c.strokeRect(x + 1, fy - 4 * e, w - 2, fh + 8 * e); ombre(x, fy + fh * 0.5, w, 3 * e, 0.3);
  };
  if (calfeutre) { volet(fx, fw / 2 - 1, -12); volet(fx + fw / 2 + 1, fw / 2 - 1, -18); }                 // volets tirés
  else {
    volet(fx - fw / 2 - 10 * e, fw / 2, 0); volet(fx + fw + 10 * e, fw / 2, -8);                          // volets ouverts
    c.strokeStyle = '#1d1e1c'; c.lineWidth = 3 * e; const gy = fy + fh * 0.68;                            // garde-corps en fer
    c.beginPath(); c.moveTo(fx, gy); c.lineTo(fx + fw, gy); c.moveTo(fx, fy + fh - 5 * e); c.lineTo(fx + fw, fy + fh - 5 * e); c.stroke();
    c.lineWidth = 1.6 * e; c.beginPath(); for (let x = fx + 8 * e; x < fx + fw; x += 12 * e) { c.moveTo(x, gy); c.lineTo(x, fy + fh - 5 * e); } c.stroke();
  }
  c.fillStyle = '#b9b3a5'; c.fillRect(fx - 18 * e, fy + fh + 2 * e, fw + 36 * e, 10 * e);                 // appui
  c.fillStyle = '#cfc9bb'; c.fillRect(0, t - 16 * e, t, 12 * e); ombre(0, t - 4 * e, t, 4 * e, 0.22);     // bandeau d'étage et son ombre
}, calfeutre ? 23 : 22);

/** Rez-de-chaussée : soubassement et refends. */
export const rezDeChaussee = () => toile(512, (c, t, r) => {
  c.fillStyle = '#cfc9bb'; c.fillRect(0, 0, t, t); grain(c, t, r, 5000, 0.07);
  c.fillStyle = '#9d978b'; c.fillRect(0, t * 0.76, t, t * 0.24); grain(c, t, r, 1500, 0.08); coulures(c, t, r, 10);
  c.fillStyle = '#b8b2a5'; c.fillRect(0, 0, t, 14);
}, 31);

/** Pavés : carreau de 2 m. */
export const paves = () => toile(512, (c, t, r) => {
  c.fillStyle = '#4a4741'; c.fillRect(0, 0, t, t);
  const h = t / 12;
  for (let j = 0; j < 12; j++) { let x = -((j % 2) * h * 0.8) - r() * 6; while (x < t) { const w = h * (1.2 + r() * 0.7); const g = 108 + r() * 46; c.fillStyle = `rgb(${g + 6},${g + 2},${g - 6})`; c.beginPath(); c.roundRect(x + 2, j * h + 2, w - 4, h - 4, 6); c.fill(); if (x + w > t) { c.beginPath(); c.roundRect(x + 2 - t, j * h + 2, w - 4, h - 4, 6); c.fill(); } x += w; } }
  grain(c, t, r, 6000, 0.07);
}, 41);

export const zinc = () => toile(256, (c, t, r) => { c.fillStyle = '#7f8588'; c.fillRect(0, 0, t, t); c.fillStyle = 'rgba(0,0,0,0.18)'; for (let x = 0; x < t; x += 64) c.fillRect(x, 0, 5, t); grain(c, t, r, 1500, 0.06); }, 51);

/** Carrelage du café : carreau de 0,8 m (damier de quatre). */
export const carrelage = () => toile(256, (c, t, r) => { const d = t / 2; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#b9a98a' : '#7a4a3a'; c.fillRect(i * d, j * d, d, d); } c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 3; c.strokeRect(0, 0, d, d); c.strokeRect(d, d, d, d); grain(c, t, r, 1200, 0.06); }, 61);

/** Panneau de texte : ardoise à la craie ou affiche imprimée. Les lignes viennent de lieux.csv, séparées par « / ». */
export function panneau(lignes: string[], style: 'ardoise' | 'affiche' | 'avis'): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 640; const c = cv.getContext('2d')!;
  c.fillStyle = style === 'ardoise' ? '#22262a' : style === 'avis' ? '#e9e1c4' : '#e6d3a3'; c.fillRect(0, 0, 512, 640);
  if (style === 'avis') { c.strokeStyle = '#111'; c.lineWidth = 10; c.strokeRect(14, 14, 484, 612); }
  c.fillStyle = style === 'ardoise' ? '#e8e6de' : style === 'avis' ? '#111' : '#7a1f18'; c.textAlign = 'center';
  const police = style === 'ardoise' ? '"Segoe Print","Comic Sans MS",cursive' : 'Georgia,serif';
  let y = 90;
  lignes.forEach((l, i) => {
    let taille = i === 0 && style !== 'ardoise' ? 64 : 34; c.font = `${style === 'ardoise' ? '' : 'bold '}${taille}px ${police}`;
    const mots = l.split(' '); let ligne = '';
    for (const m of mots) { if (c.measureText(ligne + m).width > 440 && ligne) { c.fillText(ligne.trim(), 256, y); y += taille * 1.25; ligne = ''; } ligne += m + ' '; }
    c.fillText(ligne.trim(), 256, y); y += taille * 1.6;
  });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}

/** Bois : veines sur une teinte de base. */
export const bois = (teinte: number) => toile(256, (c, t, r) => {
  const k = new THREE.Color(teinte); c.fillStyle = `#${k.getHexString()}`; c.fillRect(0, 0, t, t);
  for (let i = 0; i < 70; i++) { const y = r() * t; c.strokeStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,240,220'},${0.04 + r() * 0.08})`; c.lineWidth = 1 + r() * 3; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= t; x += 16) c.lineTo(x, y + Math.sin(x / 30 + i) * 3); c.stroke(); }
  grain(c, t, r, 800, 0.05);
}, teinte & 0xffff);

/** Marbre blanc veiné. */
export const marbre = () => toile(256, (c, t, r) => {
  c.fillStyle = '#e4e0d8'; c.fillRect(0, 0, t, t);
  for (let i = 0; i < 9; i++) { c.strokeStyle = `rgba(110,105,100,${0.12 + r() * 0.2})`; c.lineWidth = 0.5 + r() * 1.5; c.beginPath(); let x = r() * t, y = 0; c.moveTo(x, y); while (y < t) { x += (r() - 0.5) * 30; y += 10 + r() * 20; c.lineTo(x, y); } c.stroke(); }
  grain(c, t, r, 600, 0.04);
}, 71);

/** Toile de store à rayures, bord festonné en bas. */
export function toileStore(c1: string, c2: string): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c = cv.getContext('2d')!;
  for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? c2 : c1; c.fillRect(i * 16, 0, 16, 128); }
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(16 + i * 32, 128, 12, Math.PI, 0); c.fill(); }
  c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 0; y < 100; y += 3) c.fillRect(0, y, 256, 1);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; return tex;
}

/** Réclame peinte à même le mur, passée par les années : aplat de fond, lettres en capitales sur plusieurs lignes (la première
 *  plus grande), filet d'encadrement ; la peinture s'écaille par plaques (canal alpha) et se délave vers le bas. */
export function reclamePeinte(lignes: string[], fond: string, encre: string, L: number, H: number): THREE.CanvasTexture {
  const px = 128, cv = document.createElement('canvas'); cv.width = Math.round(L * px); cv.height = Math.round(H * px); const c = cv.getContext('2d')!;
  const w = cv.width, h = cv.height;
  c.fillStyle = fond; c.fillRect(0, 0, w, h);
  c.strokeStyle = encre; c.lineWidth = h * 0.025; c.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1);
  c.fillStyle = encre; c.textAlign = 'center'; c.textBaseline = 'middle';
  const poids = lignes.map((_, i) => (i === 0 ? 1.7 : 1)), total = poids.reduce((a, b) => a + b, 0); let y = h * 0.12;
  lignes.forEach((t, i) => {
    const hl = (h * 0.76) * poids[i] / total; let taille = hl * 0.78;
    c.font = `${i === 0 ? 'bold ' : ''}${taille}px Georgia, 'Times New Roman', serif`;
    while (c.measureText(t).width > w * 0.88 && taille > 8) { taille *= 0.95; c.font = `${i === 0 ? 'bold ' : ''}${taille}px Georgia, 'Times New Roman', serif`; }
    c.fillText(t, w / 2, y + hl / 2); y += hl;
  });
  // Usure : plaques écaillées (trous dans l'alpha), voile délavé, coulures verticales
  let g = lignes.join('').length * 7 + w; const r = () => { const v = Math.sin(g++ * 12.9898) * 43758.5453; return v - Math.floor(v); };
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < (w * h) / 1400; i++) { c.globalAlpha = 0.2 + r() * 0.7; c.beginPath(); c.ellipse(r() * w, r() * h, 2 + r() * h * 0.05, 2 + r() * h * 0.03, r() * 3, 0, 7); c.fill(); }
  for (let i = 0; i < w / 6; i++) { c.globalAlpha = 0.12 + r() * 0.2; c.fillRect(r() * w, r() * h * 0.6, 1 + r() * 3, h * (0.2 + r() * 0.6)); }
  const voile = c.createLinearGradient(0, 0, 0, h); voile.addColorStop(0, 'rgba(0,0,0,0.08)'); voile.addColorStop(1, 'rgba(0,0,0,0.3)');
  c.globalAlpha = 1; c.fillStyle = voile; c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}

/** Enseigne peinte (lettres dorées sur fond sombre) ou plaque de rue émaillée (blanc sur bleu). */
export function texteEnseigne(lignes: string[], style: 'enseigne' | 'plaque' | 'vitre', largeur = 1024, hauteur = 160, fond = '#2a3a30'): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = largeur; cv.height = hauteur; const c = cv.getContext('2d')!;
  if (style === 'plaque') { c.fillStyle = '#1d3f7a'; c.fillRect(0, 0, largeur, hauteur); c.strokeStyle = '#2f6b3a'; c.lineWidth = 14; c.strokeRect(7, 7, largeur - 14, hauteur - 14); c.strokeStyle = '#e9e9e4'; c.lineWidth = 4; c.strokeRect(20, 20, largeur - 40, hauteur - 40); }
  else if (style === 'enseigne') { c.fillStyle = fond; c.fillRect(0, 0, largeur, hauteur); c.strokeStyle = '#b8954a'; c.lineWidth = 6; c.strokeRect(10, 10, largeur - 20, hauteur - 20); }
  else c.clearRect(0, 0, largeur, hauteur);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const n = lignes.length;
  lignes.forEach((l, i) => {
    const taille = (i === 0 ? 0.5 : 0.24) * hauteur / Math.max(1, n * 0.75);
    c.font = `${i === 0 ? 'bold ' : ''}${taille}px ${style === 'plaque' ? 'Arial, sans-serif' : 'Georgia, serif'}`;
    c.fillStyle = style === 'plaque' ? '#f1f1ec' : style === 'vitre' ? 'rgba(232,206,140,0.92)' : '#d9b862';
    const y = n === 1 ? hauteur / 2 : hauteur * (0.36 + i * 0.36);
    c.fillText(l, largeur / 2, y, largeur * 0.9);
  });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}

/** Vitrine de boutique : intérieur sombre et chaud (étagères, comptoir), reflets du ciel en biais sur le verre. */
export const vitrine = () => toile(256, (c, t, r) => {
  const fond = c.createLinearGradient(0, 0, 0, t); fond.addColorStop(0, '#3b3a35'); fond.addColorStop(0.5, '#2a2722'); fond.addColorStop(1, '#1d1b18');
  c.fillStyle = fond; c.fillRect(0, 0, t, t);
  for (let y = t * 0.2; y < t * 0.75; y += t * 0.13) { c.fillStyle = 'rgba(120,95,60,0.35)'; c.fillRect(0, y, t, 4); for (let x = 4; x < t; x += 8 + r() * 14) { c.fillStyle = `rgba(${150 + r() * 80},${120 + r() * 60},${80 + r() * 40},${0.15 + r() * 0.25})`; c.fillRect(x, y - 6 - r() * 14, 4 + r() * 8, 6 + r() * 14); } }
  c.fillStyle = 'rgba(90,70,50,0.5)'; c.fillRect(0, t * 0.8, t, t * 0.2);
  const reflet = c.createLinearGradient(0, 0, t, t); reflet.addColorStop(0, 'rgba(210,225,235,0.28)'); reflet.addColorStop(0.35, 'rgba(210,225,235,0.06)'); reflet.addColorStop(0.55, 'rgba(210,225,235,0.18)'); reflet.addColorStop(1, 'rgba(210,225,235,0.03)');
  c.fillStyle = reflet; c.fillRect(0, 0, t, t);
}, 81);

/** Rideau de fer : lames horizontales ondulées, un peu de rouille. */
export const rideauFer = () => toile(256, (c, t, r) => {
  c.fillStyle = '#7d807b'; c.fillRect(0, 0, t, t);
  for (let y = 0; y < t; y += 8) { const g = c.createLinearGradient(0, y, 0, y + 8); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(0.5, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.28)'); c.fillStyle = g; c.fillRect(0, y, t, 8); }
  grain(c, t, r, 1500, 0.08); coulures(c, t, r, 8);
  for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(120,70,35,${0.08 + r() * 0.12})`; c.fillRect(r() * t, t * 0.7 + r() * t * 0.3, 10 + r() * 40, 4 + r() * 20); }
}, 91);

/** Rameau de platane sur fond transparent : des feuilles à cinq pointes de verts variés, pour les cartes de feuillage. */
export function feuillage(): THREE.CanvasTexture {
  const t = 512, cv = document.createElement('canvas'); cv.width = cv.height = t; const c = cv.getContext('2d')!; const r = alea(71);
  const verts = ['#3f5a2c', '#4d6b33', '#5a7a3a', '#6b8a42', '#47632f', '#7a9148'];
  for (let i = 0; i < 150; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * t * 0.44, x = t / 2 + Math.cos(a) * d, y = t / 2 + Math.sin(a) * d, s = 20 + r() * 20, rot = r() * 6.28;
    c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = verts[Math.floor(r() * verts.length)];
    c.beginPath();
    for (let k = 0; k <= 10; k++) { const an = k / 10 * Math.PI * 2, rr = k % 2 ? s * 0.45 : s * (k === 0 || k === 10 ? 1 : 0.8); c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
    c.fill();
    c.strokeStyle = 'rgba(20,35,12,0.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-s * 0.4, 0); c.lineTo(s, 0); c.stroke();
    c.restore();
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}

/** Écorce de platane : plaques claires qui se détachent sur un fond gris-vert. */
export const ecorce = () => toile(256, (c, t, r) => {
  c.fillStyle = '#8b8a74'; c.fillRect(0, 0, t, t);
  const tons = ['#b9b49a', '#6f6d58', '#a09a7e', '#c9c4ab', '#7c7b63'];
  for (let i = 0; i < 90; i++) { c.fillStyle = tons[Math.floor(r() * tons.length)]; c.beginPath(); c.ellipse(r() * t, r() * t, 6 + r() * 16, 10 + r() * 30, (r() - 0.5) * 0.5, 0, 6.3); c.fill(); }
  grain(c, t, r, 1500, 0.08);
}, 53);

/** Toile de jute des sacs de sable : trame serrée, beige sale. */
export const toileJute = () => { const t = toile(128, (c, t, r) => {
  c.fillStyle = '#a39676'; c.fillRect(0, 0, t, t);
  for (let i = 0; i < t; i += 4) { c.fillStyle = `rgba(60,50,30,${0.12 + r() * 0.14})`; c.fillRect(i, 0, 1.5, t); c.fillStyle = `rgba(255,245,215,${0.05 + r() * 0.1})`; c.fillRect(0, i, t, 1.5); }
  grain(c, t, r, 500, 0.12);
}, 87); t.repeat.set(6, 3); return t; };

/** Papier peint de chambre de bonne : rayures passées et semis de petites fleurs, jauni. */
export const papierPeint = () => toile(256, (c, t, r) => {
  c.fillStyle = '#cfc3a2'; c.fillRect(0, 0, t, t);
  for (let x = 0; x < t; x += 32) { c.fillStyle = 'rgba(120,135,105,0.28)'; c.fillRect(x, 0, 10, t); c.fillStyle = 'rgba(255,250,230,0.25)'; c.fillRect(x + 14, 0, 2, t); }
  for (let y = 16; y < t; y += 32) for (let x = 21; x < t; x += 32) { const d = (y / 32 | 0) % 2 ? 16 : 0; c.fillStyle = 'rgba(150,80,70,0.55)'; c.beginPath(); c.arc((x + d) % t, y, 3, 0, 6.3); c.fill(); c.fillStyle = 'rgba(90,110,70,0.5)'; c.fillRect((x + d) % t - 1, y + 3, 2, 6); }
  grain(c, t, r, 900, 0.07); coulures(c, t, r, 4);
}, 61);
