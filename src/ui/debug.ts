// Menu debug (F2) : sauter à n'importe quelle étape, forcer les flags, voir les rumeurs actives.
import type { Jeu } from '../game/jeu';

export function creerDebug(parent: HTMLElement, jeu: Jeu, auSaut: (etape: string) => void) {
  const t = (cle: string) => jeu.d.textes[cle] ?? `[${cle}]`;
  const boite = document.createElement('div'); boite.className = 'debug'; boite.style.display = 'none'; parent.append(boite);
  const rendre = () => {
    boite.replaceChildren();
    const h = document.createElement('h2'); h.textContent = t('debug_titre'); boite.append(h);
    const sel = document.createElement('select'); sel.size = 12;
    let jour = '';
    let groupe: HTMLOptGroupElement | null = null;
    for (const e of jeu.d.etapes) {
      if (e.Jour !== jour) { jour = e.Jour; groupe = document.createElement('optgroup'); groupe.label = t('jour_' + e.Jour); sel.append(groupe); }
      const o = document.createElement('option'); o.value = e.Name; o.textContent = `${e.Name} · ${e.Type} · ${e.Objectif || e.Cible}`; if (e.Name === jeu.etape?.Name) o.selected = true; groupe!.append(o);
    }
    sel.ondblclick = sel.onchange = () => { jeu.allerA(sel.value); auSaut(sel.value); rendre(); };
    const h3 = (s: string) => { const x = document.createElement('h3'); x.textContent = s; return x; };
    boite.append(h3(t('debug_etapes')), sel, h3(t('debug_flags')));
    const grille = document.createElement('div'); grille.className = 'grille';
    for (const f of jeu.d.flags) {
      const l = document.createElement('label'); l.title = f.Description;
      const i = document.createElement('input');
      if (f.Type === 'bool') { i.type = 'checkbox'; i.checked = !!jeu.flags[f.Name]; i.onchange = () => { jeu.flags[f.Name] = i.checked ? 1 : 0; rendre(); }; }
      else { i.type = 'number'; i.value = String(jeu.flags[f.Name]); i.style.width = '3.5em'; i.onchange = () => { jeu.flags[f.Name] = Number(i.value) || 0; rendre(); }; }
      l.append(i, ' ', f.Name); grille.append(l);
    }
    boite.append(grille, h3(`${t('debug_rumeurs')} (${jeu.valeur('rumeurs')})`));
    for (const r of jeu.rumeursActives()) { const p = document.createElement('p'); p.textContent = `${r.Name} : ${r.TexteTable}`; boite.append(p); }
    const b = document.createElement('button'); b.textContent = t('debug_recommencer'); b.onclick = () => { jeu.recommencer(); auSaut(''); rendre(); }; boite.append(b);
  };
  window.addEventListener('keydown', e => { if (e.code === 'F2') { e.preventDefault(); const o = boite.style.display === 'none'; if (o) { rendre(); document.exitPointerLock?.(); } boite.style.display = o ? '' : 'none'; } });
  return { get ouvert() { return boite.style.display !== 'none'; } };
}
