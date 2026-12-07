// Menu pause « Mémoire de Suzanne » : enjeu du jour, objectif, adresses, bribes entendues (memoire.csv).
import type { Jeu } from '../game/jeu';
import { evaluer } from '../game/conditions';

export function contenuMemoire(jeu: Jeu) {
  const vus = jeu.d.memoire.filter(m => { try { return evaluer(m.Condition, jeu); } catch { return false; } });
  return {
    enjeu: vus.filter(m => m.Categorie === 'enjeu').map(m => m.Texte),
    objectif: jeu.etape?.Objectif ?? '',
    adresses: vus.filter(m => m.Categorie === 'adresse').map(m => m.Texte),
    bribes: vus.filter(m => m.Categorie === 'bribe').map(m => m.Texte),
  };
}

export function creerMemoire(parent: HTMLElement, jeu: Jeu) {
  const t = (cle: string) => jeu.d.textes[cle] ?? `[${cle}]`;
  const boite = document.createElement('div'); boite.className = 'memoire'; boite.style.display = 'none'; parent.append(boite);
  const bloc = (titre: string, lignes: string[]) => { const s = document.createElement('section'); const h = document.createElement('h3'); h.textContent = titre; s.append(h); for (const l of lignes.length ? lignes : [t('memoire_rien')]) { const p = document.createElement('p'); p.textContent = l; if (!lignes.length) p.className = 'vide'; s.append(p); } return s; };
  return {
    get ouverte() { return boite.style.display !== 'none'; },
    montrer(oui: boolean) {
      if (oui) {
        const c = contenuMemoire(jeu); boite.replaceChildren();
        const h = document.createElement('h2'); h.textContent = t('memoire_titre');
        const e = jeu.etape; const date = document.createElement('div'); date.className = 'date'; date.textContent = e ? `${t('jour_' + e.Jour)} · ${t('phase_' + e.Phase)}` : '';
        const pied = document.createElement('div'); pied.className = 'pied'; pied.textContent = t('memoire_reprendre');
        boite.append(date, h, bloc(t('memoire_enjeu'), c.enjeu), bloc(t('memoire_maintenant'), c.objectif ? [c.objectif] : []), bloc(t('memoire_adresses'), c.adresses), bloc(t('memoire_bribes'), c.bribes), pied);
      }
      boite.style.display = oui ? '' : 'none';
    },
  };
}
