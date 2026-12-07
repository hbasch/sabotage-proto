// Interface en texte seul : affiche ce que dit le cœur du jeu, et lui transmet E et les choix.
// Aucun texte de jeu ici : tout vient de textes.csv, etapes.csv, dialogues.csv, personnages.csv.
import './texte.css';
import type { Jeu } from '../game/jeu';
import { copie, feuille } from '../world/feuilles';

export function monterInterfaceTexte(racine: HTMLElement, jeu: Jeu): void {
  const t = (cle: string) => jeu.d.textes[cle] ?? `[${cle}]`;
  const nom = (id: string) => jeu.d.personnages.find(p => p.Name === id)?.Libelle ?? '';
  const lieu = (id: string) => jeu.d.lieux.find(l => l.Name === id)?.Libelle ?? id;
  const el = (tag: string, cls = '', txt = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };

  let demarre = false, selection = 0, etapeAffichee = '', dernierDoc = '';
  racine.innerHTML = '';
  const entete = el('div', 'entete'), objectif = el('div', 'objectif'), porte = el('div', 'porte'), fil = el('div', 'fil');
  const bas = el('div', 'bas'), zone = el('div'); bas.append(zone);
  const haut = el('div', 'haut'); haut.append(entete, objectif, porte);
  racine.append(haut, fil, bas);

  const boutonE = (verbe: string, action: () => void) => { const b = el('button', 'e'); const k = el('kbd', '', t('touche')); b.append(k, verbe); b.onclick = action; return b; };
  const ajouter = (n: HTMLElement) => { fil.querySelectorAll('.ligne').forEach(l => l.classList.add('passee')); fil.append(n); n.scrollIntoView({ block: 'center' }); };

  function agir(i?: number) { jeu.agir(i); selection = 0; rendre(); }

  function rendre() {
    zone.innerHTML = '';
    if (!demarre) {
      entete.textContent = ''; objectif.textContent = ''; porte.textContent = '';
      const titre = el('div', 'titre'); titre.append(el('h1', '', t('titre')), el('p', '', t('sous_titre'))); fil.replaceChildren(titre);
      zone.append(boutonE(t('commencer'), () => { demarre = true; fil.innerHTML = ''; rendre(); }));
      return;
    }
    const v = jeu.vue();
    if (v.genre === 'fin') {
      objectif.textContent = ''; ajouter(el('div', 'ligne voixoff', t('fin')));
      zone.append(boutonE(t('recommencer'), () => { jeu.recommencer(); demarre = false; etapeAffichee = ''; rendre(); }));
      return;
    }
    const e = v.etape;
    entete.replaceChildren(el('span', '', `${t('jour_' + e.Jour)} · ${t('phase_' + e.Phase)}`), el('span', '', lieu(e.Lieu)));
    objectif.replaceChildren(el('b', '', e.Type === 'fondu' ? '' : e.Objectif));
    const portes = [jeu.flags.arme_en_main ? t('porte_arme') : '', jeu.flags.papiers_en_main ? t('porte_papiers') : ''].filter(Boolean);
    porte.textContent = portes.length ? `${t('porte')} : ${portes.join(', ')}` : '';

    if (v.genre === 'etape') {
      if (e.Type === 'fondu' && etapeAffichee !== e.Name) { fil.innerHTML = ''; fil.append(el('div', 'fondu', e.Objectif)); }
      etapeAffichee = e.Name;
      zone.append(boutonE(t('verbe_' + e.Type), () => agir()));
    } else if (v.genre === 'replique') {
      const r = v.replique; const genre = r.Locuteur === 'note' ? 'note' : r.Type;
      const l = el('div', `ligne ${genre}`); const qui = nom(r.Locuteur);
      if (qui && r.Type !== 'archive') l.append(el('span', 'qui', qui));
      // Le document d'époque au-dessus de la ligne (une fois par document ; la radio s'écoute, le carnet se lit déjà)
      const doc = r.Archive ? jeu.d.archives.find(a => a.Name === r.Archive) : undefined;
      if (doc && doc.Type !== 'radio' && doc.Type !== 'carnet' && doc.Name !== dernierDoc) { const c = copie(feuille(doc)); c.className = 'document'; l.append(c); }
      if (doc) dernierDoc = doc.Name;
      l.append(document.createTextNode(v.texte)); ajouter(l);
      zone.append(boutonE(t('continuer'), () => agir()));
    } else {
      const liste = el('div', 'choix');
      v.choix.forEach((c, i) => { const b = el('button', i === selection ? 'sel' : '', c.Texte); b.onclick = () => agir(i); liste.append(b); });
      zone.append(liste, el('div', 'aide', `${t('aide_choix')}, ${t('touche')}`));
    }
  }

  window.addEventListener('keydown', ev => {
    const v = demarre ? jeu.vue() : null;
    if (ev.key === 'e' || ev.key === 'E' || ev.key === 'Enter') {
      ev.preventDefault();
      if (v && v.genre === 'choix') agir(selection); else (zone.querySelector('button') as HTMLButtonElement | null)?.click();
    } else if (v && v.genre === 'choix' && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) {
      ev.preventDefault();
      selection = (selection + (ev.key === 'ArrowDown' ? 1 : v.choix.length - 1)) % v.choix.length; rendre();
    }
  });
  rendre();
}
