// Affichage par-dessus la 3D : objectif, invite du bouton E, sous-titres, choix, fondus, étiquettes de nom.
import './hud.css';
import type { Jeu, Vue } from '../game/jeu';
import type { Archive } from '../game/donnees';
import { creerLecteur } from './lecteur';

export interface Etiquette { texte: string; genre: 'perso' | 'lieu'; x: number; y: number; visible: boolean }

export function creerHud(parent: HTMLElement, jeu: Jeu, moteur: string) {
  const t = (cle: string) => jeu.d.textes[cle] ?? `[${cle}]`;
  const nom = (id: string) => jeu.d.personnages.find(p => p.Name === id)?.Libelle ?? '';
  const el = (cls: string, txt = '') => { const e = document.createElement('div'); e.className = cls; e.textContent = txt; return e; };
  const hud = el('hud');
  const haut = el('haut'), date = el('date'), objectif = el('objectif'), porte = el('porte'); haut.append(date, objectif, porte);
  const alerte = el('alerte'); const vignette = el('vignette'); const invite = el('invite'), bas = el('bas'), fondu = el('fondu'), viseur = el('viseur'), etiquettes = el('etiquettes');
  const lien = document.createElement('a'); lien.className = 'lien'; lien.href = '#texte'; lien.textContent = t('mode_texte');
  // Bouton pour couper le son (aussi touche M)
  const son = document.createElement('button'); son.className = 'son'; son.type = 'button';
  hud.append(vignette, etiquettes, viseur, haut, el('moteur', `${t('proto_court')} · ${moteur}`), invite, alerte, bas, fondu, lien, son); parent.append(hud);
  const lecteur = creerLecteur(hud, t); let afficheLue: Archive | null = null;
  const archive = (n: string) => jeu.d.archives.find(a => a.Name === n);
  let cle = '';
  const pool: HTMLElement[] = [];

  const api = {
    onSon: () => {},
    /** Affiche l'état du son sur le bouton. */
    son(coupe: boolean) { son.textContent = coupe ? '🔇' : '🔊'; son.title = son.ariaLabel = t(coupe ? 'son_remettre' : 'son_couper'); },
    onChoix: (_i: number) => {},
    /** Met à jour le texte. `inviteTexte` : verbe à afficher près du viseur, ou '' ; `selection` : choix surligné. */
    rendre(v: Vue, inviteTexte: string, selection: number, souris: boolean) {
      const k = JSON.stringify([v.genre, v.genre !== 'fin' ? v.etape.Name : '', v.genre === 'replique' ? v.replique.Name : '', inviteTexte, selection, souris, jeu.flags.arme_en_main, jeu.flags.papiers_en_main, afficheLue?.Name]);
      if (k === cle) return; cle = k;
      invite.style.display = inviteTexte ? '' : 'none';
      invite.replaceChildren(Object.assign(document.createElement('kbd'), { textContent: t('touche') }), inviteTexte);
      bas.replaceChildren();
      // Archive à lire : une affiche ouverte dans la rue, ou le document d'une réplique (sauf la radio, qui s'écoute)
      const doc = v.genre === 'replique' && v.replique.Archive ? archive(v.replique.Archive) : undefined;
      const continuer = `${t('touche')} : ${t('continuer')}`;
      if (afficheLue) lecteur.montrer(afficheLue, '', `${t('touche')} : ${t('lecteur_fermer')}`);
      else if (v.genre === 'replique' && doc && doc.Type !== 'radio') { lecteur.montrer(doc, v.texte, continuer); invite.style.display = 'none'; return; }
      else lecteur.montrer(null);
      if (afficheLue) { invite.style.display = 'none'; return; }
      if (v.genre === 'fin') { fondu.classList.add('on'); fondu.replaceChildren(t('fin'), Object.assign(document.createElement('small'), { textContent: `${t('touche')} : ${t('recommencer')}` })); date.textContent = objectif.textContent = porte.textContent = ''; return; }
      const e = v.etape; const estFondu = v.genre === 'etape' && e.Type === 'fondu';
      fondu.classList.toggle('on', estFondu);
      if (estFondu) fondu.replaceChildren(e.Objectif, Object.assign(document.createElement('small'), { textContent: `${t('touche')} : ${t('continuer')}` }));
      date.textContent = `${t('jour_' + e.Jour)} · ${t('phase_' + e.Phase)}`;
      objectif.textContent = estFondu ? '' : e.Objectif;
      const portes = [jeu.flags.arme_en_main ? t('porte_arme') : '', jeu.flags.papiers_en_main ? t('porte_papiers') : ''].filter(Boolean);
      porte.textContent = portes.length ? `${t('porte')} : ${portes.join(', ')}` : '';
      if (v.genre === 'replique') {
        const r = v.replique; const s = el(`sous-titre ${r.Type}`); const qui = nom(r.Locuteur);
        if (qui && r.Type !== 'archive') s.append(Object.assign(document.createElement('span'), { className: 'qui', textContent: qui }));
        s.append(v.texte); bas.append(s); if (r.Type !== 'ecoute') bas.append(el('aide', `${t('touche')} : ${t('continuer')}`));
      } else if (v.genre === 'choix') {
        const liste = el('choix');
        v.choix.forEach((c, i) => { const d = el(i === selection ? 'sel' : '', c.Texte); d.onclick = () => this.onChoix(i); liste.append(d); });
        bas.append(liste, el('aide', `${t('aide_choix')}, ${t('touche')}`));
      } else if (!souris && !estFondu) bas.append(el('aide', t('aide_souris')));
    },
    /** Ouvre (ou ferme, avec null) une affiche lue dans la rue. */
    lire(a: Archive | null) { afficheLue = a; cle = ''; },
    get lecture() { return afficheLue; },
    /** Netteté des sous-titres (0 à 1) et message d'alerte ou d'aide au centre. */
    ambiance(clarte: number, message: string) {
      bas.style.opacity = String(Math.max(0, Math.min(1, clarte)));
      if (alerte.textContent !== message) alerte.textContent = message;
      alerte.style.display = message ? '' : 'none';
    },
    /** Vignettage : 0 (rien) à 1 (l'image se resserre). */
    tension(t: number) { vignette.style.setProperty('--t', t.toFixed(3)); },
    etiqueter(liste: Etiquette[]) {
      while (pool.length < liste.length) { const e = el('etiquette'); etiquettes.append(e); pool.push(e); }
      pool.forEach((e, i) => {
        const l = liste[i];
        if (!l || !l.visible) { e.style.display = 'none'; return; }
        e.style.display = ''; e.className = `etiquette ${l.genre}`; if (e.textContent !== l.texte) e.textContent = l.texte;
        e.style.left = `${l.x}px`; e.style.top = `${l.y}px`;
      });
    },
  };
  son.addEventListener('click', e => { e.stopPropagation(); api.onSon(); son.blur(); });
  return api;
}
