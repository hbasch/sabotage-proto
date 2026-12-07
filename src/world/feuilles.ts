// Archives : un seul traitement pour toutes les pièces d'époque, pour que le style reste uniforme.
// Quelle que soit la source (scan couleur, photo, fac-similé provisoire), la feuille passe par les mêmes étapes :
// niveaux recalés, encre sur papier (palette commune), couleur réduite selon le type, grain, usure (colonne Usure).
// La même feuille sert de texture dans la rue (archives.ts) et d'image dans le lecteur plein écran.
// Ce module ne dépend pas de three.js : la version texte du jeu l'utilise aussi.
import type { Archive } from '../game/donnees';
import { RACINE } from '../engine/racine';

const PAPIER = [236, 226, 203], ENCRE = [28, 24, 21];
/** Couleur gardée : 0 (noir et blanc) à 1 (couleurs du scan). */
const COULEUR: Record<string, number> = { affiche: 0.7, tract: 0.4, avis: 0.1, journal: 0, photo: 0, carnet: 0.6 };
/** Format de la feuille en pixels. L'image source y est posée entière, sans déformation ; le reste est du papier. */
const FORMAT: Record<string, [number, number]> = { affiche: [800, 1080], avis: [800, 1080], tract: [700, 980], journal: [1000, 1360], photo: [1100, 800], carnet: [860, 1120] };
/** Marge de papier autour de l'image, en fraction du petit côté (le bord blanc des photos). */
const MARGE: Record<string, number> = { affiche: 0.015, avis: 0.015, tract: 0.03, journal: 0.03, photo: 0.07, carnet: 0 };

export interface Feuille { canvas: HTMLCanvasElement; provisoire: boolean; changer(cb: () => void): () => void; /** Traite tout de suite (le lecteur l'attend). */ presser(): void }

/** Hasard reproductible : la même archive s'use toujours de la même façon. */
function alea(graine: string) {
  let h = 2166136261; for (const c of graine) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}

const images = new Map<string, Promise<HTMLImageElement | null>>();
function charger(fichier: string): Promise<HTMLImageElement | null> {
  let p = images.get(fichier);
  if (!p) {
    p = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { console.warn('Archive introuvable', fichier); ok(null); }; i.src = `${RACINE}archives/${fichier}`; });
    images.set(fichier, p);
  }
  return p;
}

// Le traitement d'une feuille prend quelques dizaines de millisecondes : une à la fois, pour ne pas figer l'image
// quand toute une rue d'affiches arrive d'un coup.
const file: (() => void)[] = []; let enCours = false;
function planifier(tache: () => void) {
  file.push(tache); if (enCours) return; enCours = true;
  const suivante = () => { const t = file.shift(); if (!t) { enCours = false; return; } t(); setTimeout(suivante, 0); };
  setTimeout(suivante, 0);
}
function sortirDeLaFile(tache: () => void) { const i = file.indexOf(tache); if (i >= 0) { file.splice(i, 1); tache(); } }

const feuilles = new Map<string, Feuille>();
/** La feuille d'une archive. Tout de suite un fac-similé provisoire, remplacé par le scan dès qu'il est chargé. */
export function feuille(a: Archive, texte = ''): Feuille {
  const cle = a.Type === 'carnet' ? `${a.Name}|${texte}` : a.Name;
  let f = feuilles.get(cle); if (f) return f;
  const canvas = document.createElement('canvas'); const abonnes = new Set<() => void>();
  let enAttente: (() => void) | null = null; let presse = false;
  const ff: Feuille = {
    canvas, provisoire: true, changer: cb => { abonnes.add(cb); return () => abonnes.delete(cb); },
    presser: () => { presse = true; if (enAttente) sortirDeLaFile(enAttente); },
  };
  composer(canvas, a, null, texte);
  if (a.Image) void charger(a.Image).then(img => {
    if (!img) return;
    enAttente = () => { enAttente = null; composer(canvas, a, img, texte); ff.provisoire = false; for (const cb of abonnes) cb(); };
    if (presse) enAttente(); else planifier(enAttente);
  });
  feuilles.set(cle, ff); return ff;
}

/** Copie d'une feuille, tenue à jour (pour afficher la même archive à plusieurs endroits d'une page). */
export function copie(f: Feuille): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const maj = () => { c.width = f.canvas.width; c.height = f.canvas.height; c.getContext('2d')!.drawImage(f.canvas, 0, 0); };
  maj(); f.changer(maj); return c;
}

// ---------- Fabrication de la feuille

/** Taille de la feuille : les proportions du scan (colonne Ratio), 1024 px sur le grand côté ; sinon le format du type. */
function taille(a: Archive): [number, number] {
  if (!(a.Ratio > 0)) return FORMAT[a.Type] ?? FORMAT.affiche;
  return a.Ratio >= 1 ? [1024, Math.round(1024 / a.Ratio)] : [Math.round(1024 * a.Ratio), 1024];
}

function composer(cv: HTMLCanvasElement, a: Archive, img: HTMLImageElement | null, texte: string) {
  const [W, H] = taille(a); cv.width = W; cv.height = H;
  const c = cv.getContext('2d', { willReadFrequently: true })!; const r = alea(a.Name);
  if (a.Image && !img) { c.fillStyle = `rgb(${PAPIER.join(',')})`; c.fillRect(0, 0, W, H); return; }   // le scan arrive : papier nu en attendant
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  const m = Math.round((MARGE[a.Type] ?? 0.02) * Math.min(W, H));
  if (img) {
    const s = Math.min((W - 2 * m) / img.naturalWidth, (H - 2 * m) / img.naturalHeight); const w = img.naturalWidth * s, h = img.naturalHeight * s;
    c.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  } else provisoire(c, a, W, H, m, texte);
  encrer(c, a, W, H, m);
  user(c, a, W, H, r);
}

/** Niveaux, palette encre/papier, couleur réduite, encre pâlie, grain et bords assombris : le cœur de l'uniformité. */
function encrer(c: CanvasRenderingContext2D, a: Archive, W: number, H: number, m: number) {
  const d = c.getImageData(0, 0, W, H); const p = d.data; const sat = COULEUR[a.Type] ?? 0.5; const u = a.Usure || 0;
  // Niveaux : 1 % et 99 % de la luminance, mesurés dans l'image (sans le bord blanc des photos)
  const hist = new Uint32Array(256); let tot = 0;
  for (let y = m; y < H - m; y += 2) for (let x = m; x < W - m; x += 2) { const i = (y * W + x) * 4; hist[(p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114) | 0]++; tot++; }
  let n = 0, lo = 0, hi = 255;
  for (let k = 0; k < 256; k++) { n += hist[k]; if (n <= tot * 0.01) lo = k; if (n <= tot * 0.99) hi = k; }
  hi = Math.max(hi, lo + 40); const ech = 1 / (hi - lo); const passe = 0.2 * u; const grain = 0.05 + u * 0.06;
  let s = 12345;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      let R = Math.min(1, Math.max(0, (p[i] - lo) * ech)), G = Math.min(1, Math.max(0, (p[i + 1] - lo) * ech)), B = Math.min(1, Math.max(0, (p[i + 2] - lo) * ech));
      const L = R * 0.299 + G * 0.587 + B * 0.114;
      R = L + (R - L) * sat; G = L + (G - L) * sat; B = L + (B - L) * sat;
      s = (s * 1664525 + 1013904223) >>> 0; const g = ((s >>> 8) / 16777216 - 0.5) * grain;
      const bord = Math.min(x / W, (W - 1 - x) / W, y / H, (H - 1 - y) / H); const v = 1 - Math.max(0, 0.05 - bord) * (2.5 + u * 5);
      const k = [R, G, B];
      for (let j = 0; j < 3; j++) { const t = Math.min(1, Math.max(0, k[j] + (1 - k[j]) * passe + g)); p[i + j] = (ENCRE[j] + (PAPIER[j] - ENCRE[j]) * t) * v; }
    }
  }
  c.putImageData(d, 0, 0);
}

/** Usure : rousseurs, plis du journal, colle et pluie sur les affiches, coin arraché. */
function user(c: CanvasRenderingContext2D, a: Archive, W: number, H: number, r: () => number) {
  const u = a.Usure || 0;
  for (let k = 0; k < u * 45; k++) {
    const R = 2 + r() * 12 * u; c.fillStyle = `rgba(125,85,45,${0.05 + r() * 0.12})`;
    c.beginPath(); c.ellipse(r() * W, r() * H, R, R * (0.5 + r() * 0.7), r() * 3, 0, Math.PI * 2); c.fill();
  }
  if (a.Type === 'journal') {
    c.fillStyle = 'rgba(40,30,20,0.09)'; c.fillRect(W / 2 - 1, 0, 2, H); c.fillRect(0, H / 2 - 1, W, 2);
    c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(W / 2 + 1, 0, 3, H); c.fillRect(0, H / 2 + 1, W, 3);
  }
  if (a.Type === 'photo') { c.strokeStyle = 'rgba(60,50,40,0.35)'; c.lineWidth = 2; c.strokeRect(1, 1, W - 2, H - 2); }
  if (a.Type === 'affiche' || a.Type === 'avis' || a.Type === 'tract') {
    for (let k = 0; k < 6; k++) {                                        // traînées de colle
      c.strokeStyle = `rgba(95,75,45,${0.03 + u * 0.05})`; c.lineWidth = 10 + r() * 30;
      c.beginPath(); const x = r() * W; c.moveTo(x, -20); c.lineTo(x + (r() - 0.5) * W * 0.6, H + 20); c.stroke();
    }
    const gr = c.createLinearGradient(0, H * 0.55, 0, H); gr.addColorStop(0, 'rgba(60,50,40,0)'); gr.addColorStop(1, `rgba(60,50,40,${0.3 * u})`);
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (u > 0.3) {                                                         // coin arraché : transparent, le mur passe dessous
      const coin = Math.floor(r() * 4); const cx = coin % 2 ? W : 0, cy = coin > 1 ? H : 0, sx = coin % 2 ? -1 : 1, sy = coin > 1 ? -1 : 1;
      const t = (0.12 + r() * 0.2 * u) * W;
      c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + sx * t, cy);
      for (let k = 1; k < 9; k++) { const f = k / 9; c.lineTo(cx + sx * t * (1 - f) + (r() - 0.5) * 14, cy + sy * t * 0.8 * f + (r() - 0.5) * 14); }
      c.lineTo(cx, cy + sy * t * 0.8); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over';
    }
  }
}

// ---------- Fac-similés provisoires (en attendant les scans), dessinés en noir sur blanc puis traités comme les vrais

function ecrire(c: CanvasRenderingContext2D, texte: string, x: number, y: number, largeur: number, interligne: number): number {
  let ligne = '';
  for (const mot of texte.split(' ')) {
    if (ligne && c.measureText(ligne + mot).width > largeur) { c.fillText(ligne.trim(), x, y); y += interligne; ligne = ''; }
    ligne += mot + ' ';
  }
  if (ligne.trim()) { c.fillText(ligne.trim(), x, y); y += interligne; }
  return y;
}
/** Lignes grises qui figurent un texte trop petit pour être lu. */
function petitTexte(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, pas: number, r: () => number) {
  c.fillStyle = 'rgba(0,0,0,0.55)';
  for (let yy = y; yy < y + h; yy += pas) { const fin = r() < 0.12 ? 0.3 + r() * 0.5 : 0.92 + r() * 0.08; c.fillRect(x, yy, w * fin, pas * 0.42); }
}

function provisoire(c: CanvasRenderingContext2D, a: Archive, W: number, H: number, m: number, texte: string) {
  const r = alea(a.Name + '/fac'); const lignes = a.Texte ? a.Texte.split(' / ') : []; const serif = 'Georgia, "Times New Roman", serif';
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#000';
  if (a.Type === 'affiche' || a.Type === 'tract') {
    c.fillStyle = '#f3e1b0'; c.fillRect(m, m, W - 2 * m, H - 2 * m);
    c.fillStyle = '#9a2418'; c.fillRect(m + 28, m + 28, W - 2 * m - 56, 16); c.fillRect(m + 28, H - m - 44, W - 2 * m - 56, 16);
    let y = H * 0.22;
    lignes.forEach((l, i) => {
      const taille = i === 0 ? 92 : 46; c.font = `bold ${taille}px ${serif}`; c.fillStyle = i === 0 ? '#9a2418' : '#1a1a1a';
      y = ecrire(c, l, W / 2, y, W - 2 * m - 110, taille * 1.15) + taille * 0.45;
    });
  } else if (a.Type === 'avis') {
    c.strokeStyle = '#000'; c.lineWidth = 14; c.strokeRect(m + 22, m + 22, W - 2 * m - 44, H - 2 * m - 44); c.lineWidth = 3; c.strokeRect(m + 44, m + 44, W - 2 * m - 88, H - 2 * m - 88);
    let y = m + 170;
    lignes.forEach((l, i) => {
      const titre = i === 0, allemand = /^[A-ZÄÖÜ]+$/.test(l) && i === 1; const taille = titre ? 120 : allemand ? 58 : 40;
      c.font = `${titre || allemand ? 'bold ' : ''}${taille}px ${serif}`; c.fillStyle = '#000';
      y = ecrire(c, l, W / 2, y, W - 2 * m - 150, taille * 1.2) + (titre ? 20 : 26);
      if (!titre && !allemand && i < lignes.length - 1) { petitTexte(c, m + 90, y - 10, W - 2 * m - 180, 90, 15, r); y += 110; }
    });
    petitTexte(c, m + 90, y, W - 2 * m - 180, Math.max(0, H - m - 140 - y), 15, r);
  } else if (a.Type === 'journal') {
    c.font = `bold 92px ${serif}`; c.fillText(a.Titre.toUpperCase(), W / 2, m + 110, W - 2 * m - 40);
    c.fillRect(m + 20, m + 134, W - 2 * m - 40, 6); c.fillRect(m + 20, m + 146, W - 2 * m - 40, 2);
    c.font = `22px ${serif}`; c.textAlign = 'left'; c.fillText(a.Date, m + 24, m + 176); c.textAlign = 'center';
    c.fillRect(m + 20, m + 188, W - 2 * m - 40, 2);
    const avis = lignes.indexOf('AVIS'); const titres = avis >= 0 ? lignes.slice(0, avis) : lignes; const encadre = avis >= 0 ? lignes.slice(avis) : [];
    let y = m + 270; c.font = `bold 64px ${serif}`; if (titres[0]) y = ecrire(c, titres[0].toUpperCase(), W / 2, y, W - 2 * m - 60, 70);
    c.font = `italic 34px ${serif}`; for (const l of titres.slice(1)) y = ecrire(c, l, W / 2, y + 6, W - 2 * m - 120, 40);
    const haut = y + 10, col = (W - 2 * m - 70) / 4;
    for (let k = 0; k < 4; k++) {
      const x = m + 20 + k * (col + 10);
      if (k === 3 && encadre.length) {
        c.strokeStyle = '#000'; c.lineWidth = 4; c.strokeRect(x, haut + 10, col, 420); c.font = `bold 40px ${serif}`; c.fillText(encadre[0], x + col / 2, haut + 64);
        c.font = `bold 21px ${serif}`; let yy = haut + 100; for (const l of encadre.slice(1)) yy = ecrire(c, l, x + col / 2, yy, col - 24, 26);
        petitTexte(c, x + 12, yy + 6, col - 24, haut + 410 - yy, 13, r); petitTexte(c, x, haut + 450, col, H - m - 20 - haut - 450, 13, r);
      } else petitTexte(c, x, haut + 10, col, H - m - 30 - haut, 13, r);
    }
  } else if (a.Type === 'photo') {
    const x0 = m, y0 = m, w = W - 2 * m, h = H - 2 * m; c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.filter = 'blur(2.5px)';
    const ciel = c.createLinearGradient(0, y0, 0, y0 + h); ciel.addColorStop(0, '#d8d8d8'); ciel.addColorStop(1, '#9a9a9a'); c.fillStyle = ciel; c.fillRect(x0, y0, w, h);
    c.fillStyle = '#7d7d7d'; c.fillRect(x0, y0, w, h * 0.62);                         // façade
    c.fillStyle = '#3a3a3a'; c.fillRect(x0 + w * 0.08, y0 + h * 0.12, w * 0.84, h * 0.1);   // enseigne
    c.fillStyle = '#585858'; c.fillRect(x0 + w * 0.1, y0 + h * 0.26, w * 0.8, h * 0.36);   // vitrine
    c.fillStyle = '#b4b4b4'; c.fillRect(x0, y0 + h * 0.62, w, h * 0.38);                  // trottoir
    const n = 7; for (let k = 0; k < n; k++) {
      const x = x0 + w * (0.14 + k * 0.72 / (n - 1)) + (r() - 0.5) * 20, haut = h * (0.38 + r() * 0.08), pied = y0 + h * 0.9;
      c.fillStyle = `rgb(${30 + r() * 40},${30 + r() * 40},${30 + r() * 40})`;
      c.beginPath(); c.roundRect(x - 34, pied - haut, 68, haut, 22); c.fill();
      c.fillStyle = '#c8c0b4'; c.beginPath(); c.arc(x, pied - haut - 22, 22, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  } else if (a.Type === 'carnet') {
    c.fillStyle = '#fbf7ec'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(70,110,170,0.35)'; for (let y = 120; y < H - 40; y += 44) c.fillRect(0, y, W, 2);
    c.fillStyle = 'rgba(190,60,50,0.5)'; c.fillRect(104, 0, 2, H);
    c.font = '34px "Segoe Print","Bradley Hand","Comic Sans MS",cursive'; c.fillStyle = '#22305c'; c.textAlign = 'left';
    ecrire(c, texte.replace(/[«»]/g, '').trim(), 130, 112, W - 190, 44);
  }
}
