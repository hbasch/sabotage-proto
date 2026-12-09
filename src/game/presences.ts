// Où est chaque personnage : la colonne de l'année (personnages.csv), sauf si une ligne de presences.csv couvre
// l'étape en cours (De et A inclus, dans l'ordre des étapes). Lieu vide dans presences.csv = absent.
import type { Donnees, Personnage } from './donnees';

const colonne = (jour: string) => (jour === '1939' ? 'Lieu1939' : jour.startsWith('1941') ? 'Lieu1941' : 'Lieu1942') as 'Lieu1939' | 'Lieu1941' | 'Lieu1942';

export function lieuDuPersonnage(d: Donnees, p: Personnage, jour: string, etape: string | undefined, vrai: (condition: string) => boolean): string {
  if (!vrai(p.Condition)) return '';   // la condition du personnage (Émile arrêté…) prime sur tout
  const i = etape ? d.etapes.findIndex(e => e.Name === etape) : -1;
  if (i >= 0) for (const r of d.presences) {
    if (r.Personnage !== p.Name) continue;
    const de = d.etapes.findIndex(e => e.Name === r.De), a = d.etapes.findIndex(e => e.Name === r.A);
    if (i >= de && i <= a && vrai(r.Condition)) return r.Lieu;
  }
  return p[colonne(jour)];
}
