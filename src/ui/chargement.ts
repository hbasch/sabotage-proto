// Écran de chargement du début : titre, avertissement « prototype en cours de création », barre de progression
// des modèles 3D (gestionnaire de chargement par défaut de three, utilisé par les chargeurs glTF du jeu).
// Il reste affiché jusqu'à ce que la partie soit montée et que plus aucun modèle ne charge depuis une seconde,
// puis attend un clic (qui sert aussi au son et à la souris).
import * as THREE from 'three';
import type { Jeu } from '../game/jeu';
import './chargement.css';

export function ecranChargement(parent: HTMLElement, jeu: Jeu) {
  const t = (cle: string) => jeu.d.textes[cle] ?? `[${cle}]`;
  const el = (tag: string, cls: string, txt = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = txt; return e; };
  const ecran = el('div', 'chargement'), barre = el('div', 'barre'), plein = el('div', 'plein'), etat = el('p', 'etat', t('chargement'));
  barre.append(plein);
  ecran.append(el('h1', 'titre', t('titre')), el('p', 'sous', t('sous_titre')), el('p', 'proto', t('proto_avertissement')), barre, etat);
  parent.append(ecran);

  const m = THREE.DefaultLoadingManager; let charges = 0, total = 0, maxi = 0, dernier = performance.now(), monte = false, pret = false;
  m.onProgress = (_u, c, n) => { charges = c; total = n; dernier = performance.now(); };
  m.onStart = (_u, c, n) => { charges = c; total = n; dernier = performance.now(); };
  const tic = setInterval(() => {
    const part = total ? charges / total : 0; maxi = Math.max(maxi, Math.round((monte ? 15 : 0) + part * 80)); plein.style.width = `${maxi}%`;   // ne recule jamais quand de nouveaux modèles s'ajoutent
    if (!pret && monte && charges === total && performance.now() - dernier > 1000) {
      pret = true; clearInterval(tic); plein.style.width = '100%'; etat.textContent = t('chargement_pret'); ecran.classList.add('pret');
      ecran.addEventListener('click', () => {
        ecran.classList.add('part'); setTimeout(() => ecran.remove(), 600);
        parent.querySelector('canvas')?.requestPointerLock?.()?.catch?.(() => {});
      }, { once: true });
    }
  }, 150);
  setTimeout(() => { monte = true; }, 90000);   // garde-fou : ne jamais rester bloqué sur l'écran
  return { partieMontee() { monte = true; } };
}
