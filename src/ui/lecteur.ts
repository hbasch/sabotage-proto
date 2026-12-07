// Lecteur plein écran : une archive (affiche, journal, photo, page du carnet), son cartel et la réplique en légende.
import type { Archive } from '../game/donnees';
import { feuille } from '../world/feuilles';

export function creerLecteur(parent: HTMLElement, t: (cle: string) => string) {
  const div = (cls: string) => { const e = document.createElement('div'); e.className = cls; return e; };
  const fond = div('lecteur'), cadre = div('cadre'), cartel = div('cartel'), legende = div('legende'), aide = div('aide');
  fond.append(cadre, cartel, legende, aide); fond.style.display = 'none'; parent.append(fond);
  let cle = ''; let desabonner = () => {};
  return {
    get ouvert() { return fond.style.display !== 'none'; },
    /** Montre l'archive (null pour fermer). La légende est le texte de la réplique ; pour le carnet, elle est écrite sur la page. */
    montrer(a: Archive | null, texte = '', texteAide = '') {
      const k = a ? `${a.Name}|${texte}|${texteAide}` : ''; if (k === cle) return; cle = k; desabonner();
      if (!a) { fond.style.display = 'none'; cadre.replaceChildren(); return; }
      const f = feuille(a, a.Type === 'carnet' ? texte : ''); f.presser();
      cadre.replaceChildren(f.canvas); fond.style.display = '';
      const cartelTexte = () => { cartel.textContent = [a.Titre, a.Date, f.provisoire ? t('lecteur_provisoire') : a.Source].filter(Boolean).join(' · '); };
      cartelTexte(); desabonner = f.changer(cartelTexte);
      cartel.style.display = a.Type === 'carnet' ? 'none' : '';
      legende.textContent = a.Type === 'carnet' ? '' : texte; aide.textContent = texteAide;
    },
  };
}
