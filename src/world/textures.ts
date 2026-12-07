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
export const facade = (calfeutre: boolean) => toile(512, (c, t, r) => {
  c.fillStyle = '#d9d4c8'; c.fillRect(0, 0, t, t); grain(c, t, r, 4000, 0.06); coulures(c, t, r, 8);
  const m = t / 3;                                   // pixels par mètre (en largeur)
  const fx = 0.95 * m, fw = 1.1 * m, fy = 0.45 * m * (t / (3.1 * m)), fh = 1.85 * m * (t / (3.1 * m));
  c.fillStyle = '#bdb7aa'; c.fillRect(fx - 10, fy - 10, fw + 20, fh + 22);                       // encadrement
  c.fillStyle = calfeutre ? '#1c2230' : '#3a4650'; c.fillRect(fx, fy, fw, fh);                   // vitre
  if (!calfeutre) { const g = c.createLinearGradient(fx, fy, fx + fw, fy + fh); g.addColorStop(0, 'rgba(255,255,255,0.20)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(fx, fy, fw, fh); c.fillStyle = 'rgba(235,228,205,0.55)'; c.fillRect(fx, fy, fw, fh * 0.42); }
  c.strokeStyle = '#e8e3d6'; c.lineWidth = 5; c.strokeRect(fx, fy, fw, fh); c.beginPath(); c.moveTo(fx + fw / 2, fy); c.lineTo(fx + fw / 2, fy + fh); c.moveTo(fx, fy + fh * 0.36); c.lineTo(fx + fw, fy + fh * 0.36); c.stroke();
  const volet = (x: number, w: number) => { c.fillStyle = '#7d8a86'; c.fillRect(x, fy - 4, w, fh + 8); c.fillStyle = 'rgba(0,0,0,0.22)'; for (let y = fy; y < fy + fh; y += 9) c.fillRect(x + 4, y, w - 8, 3); };
  if (calfeutre && r() < 2) { volet(fx, fw / 2 - 1); volet(fx + fw / 2 + 1, fw / 2 - 1); }       // volets tirés
  else { volet(fx - fw / 2 - 8, fw / 2); volet(fx + fw + 8, fw / 2); }                           // volets ouverts
  c.fillStyle = '#aaa497'; c.fillRect(fx - 16, fy + fh + 10, fw + 32, 9);                        // appui
  c.fillStyle = 'rgba(0,0,0,0.10)'; c.fillRect(0, t - 10, t, 10);                                // bandeau d'étage
}, calfeutre ? 23 : 22);

/** Rez-de-chaussée : soubassement et refends. */
export const rezDeChaussee = () => toile(512, (c, t, r) => {
  c.fillStyle = '#cfc9bb'; c.fillRect(0, 0, t, t); grain(c, t, r, 5000, 0.07);
  c.fillStyle = 'rgba(0,0,0,0.10)'; for (let y = 60; y < t * 0.74; y += 62) c.fillRect(0, y, t, 4);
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
