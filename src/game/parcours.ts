// Parcours à pied : pour chaque enchaînement d'étapes, le lieu suivant doit être atteignable depuis le précédent,
// avec les murs du jour et en passant par la porte de l'immeuble. Sert au test (murs du relevé) et à
// tools/verifier-parcours.mjs (murs réels du jeu, habillage compris).
import { carteAcces } from '../world/acces';
import type { Mur } from '../world/collision';
import type { Donnees, Lieu } from './donnees';

export type MursDuJour = (jour: string, barrageOuvert: boolean) => Mur[];

export function pannesParcours(d: Donnees, murs: MursDuJour): string[] {
  const L = (n: string) => d.lieux.find(l => l.Name === n)!;
  const xz = (l: Lieu): [number, number] => [l.Y / 100, -l.X / 100];
  const haut = (l: Lieu) => l.Z > 100;
  const porte = d.portes[0];
  const cache = new Map<string, Mur[]>();
  const mursDe = (jour: string, ouvert: boolean) => { const k = jour + ouvert; if (!cache.has(k)) cache.set(k, murs(jour, ouvert)); return cache.get(k)!; };

  const atteignable = (de: Lieu, vers: Lieu, jour: string, ouvert: boolean) => {
    const m = mursDe(jour, ouvert);
    const surPlace = (a: Lieu, b: Lieu, y: number) => carteAcces(m, xz(a), 0.25, 80, y).atteint(...xz(b), 2);
    if (haut(de) === haut(vers)) return surPlace(de, vers, haut(de) ? de.Z / 100 : 0);
    const [hautL, basL] = haut(de) ? [L(porte.LieuA), L(porte.LieuB)] : [L(porte.LieuB), L(porte.LieuA)];
    return haut(de) ? surPlace(de, hautL, de.Z / 100) && surPlace(basL, vers, 0) : surPlace(de, hautL, 0) && surPlace(basL, vers, vers.Z / 100);
  };

  const pannes: string[] = [];
  for (const branche of [0, 1]) {   // on croise les deux branches de 1941 avec celles de 1942
    let precedent: Lieu | null = null, ouvert = false;
    for (const e of d.etapes) {
      if (e.Condition.includes('blum_servi=') && !e.Condition.includes(`blum_servi=${branche}`)) continue;
      if (e.Condition.includes('arme_acceptee=') && !e.Condition.includes(`arme_acceptee=${branche}`)) continue;
      const ici = L(e.Lieu);
      if (e.Type === 'fondu') { precedent = ici; ouvert = false; continue; }
      if (precedent && precedent.Name !== ici.Name && !atteignable(precedent, ici, e.Jour, ouvert)) pannes.push(`${e.Name} (${precedent.Name} → ${ici.Name}, branche ${branche})`);
      if (e.Type === 'controle') ouvert = true;
      precedent = ici;
    }
  }
  return pannes;
}
