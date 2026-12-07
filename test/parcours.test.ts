// Parcours à pied : pour chaque enchaînement d'étapes de la slice, le lieu suivant doit être atteignable
// depuis le précédent, avec les murs du jour (sacs de sable, barrage fermé jusqu'au contrôle) et en passant par les portes.
import { expect, test } from 'vitest';
import quartier from '../src/world/quartier.json';
import { chargerDonnees, type Lieu } from '../src/game/donnees';
import { sources } from '../src/game/sources';
import { carteAcces } from '../src/world/acces';
import type { Mur } from '../src/world/collision';

const d = chargerDonnees(sources);
const L = (n: string) => d.lieux.find(l => l.Name === n)!;
const xz = (l: Lieu): [number, number] => [l.Y / 100, -l.X / 100];
const haut = (l: Lieu) => l.Z > 100;
const PRESENCE: Record<string, string[]> = { controle41: ['1941', '1941b', '1942', 'fin'], barrage: ['1942', 'fin'] };
const murs = (jour: string, barrageOuvert: boolean) => (quartier.murs as Mur[]).filter(m => !m.g || ((PRESENCE[m.g] ?? []).includes(jour) && !(m.g === 'barrage' && barrageOuvert)));
const porte = d.portes[0];

function atteignable(de: Lieu, vers: Lieu, jour: string, barrageOuvert: boolean): boolean {
  const m = murs(jour, barrageOuvert);
  const surPlace = (a: Lieu, b: Lieu, y: number) => carteAcces(m, xz(a), 0.25, 80, y).atteint(...xz(b), 2);
  if (haut(de) === haut(vers)) return surPlace(de, vers, haut(de) ? de.Z / 100 : 0);
  const [hautL, basL] = haut(de) ? [L(porte.LieuA), L(porte.LieuB)] : [L(porte.LieuB), L(porte.LieuA)];
  return haut(de) ? surPlace(de, hautL, de.Z / 100) && surPlace(basL, vers, 0) : surPlace(de, hautL, 0) && surPlace(basL, vers, vers.Z / 100);
}

test('chaque étape est atteignable à pied depuis la précédente, dans les deux branches de 1941 et de 1942', () => {
  const pannes: string[] = [];
  for (const blumServi of [0, 1]) {
    let precedent: Lieu | null = null, ouvert = false;
    for (const e of d.etapes) {
      if (e.Condition.includes('blum_servi=') && !e.Condition.includes(`blum_servi=${blumServi}`)) continue;
      if (e.Condition.includes('arme_acceptee=') && !e.Condition.includes(`arme_acceptee=${blumServi}`)) continue;   // on croise les deux branches de 1941 avec celles de 1942
      const ici = L(e.Lieu);
      if (e.Type === 'fondu') { precedent = ici; ouvert = false; continue; }
      if (precedent && precedent.Name !== ici.Name && !atteignable(precedent, ici, e.Jour, ouvert)) pannes.push(`${e.Name} (${precedent.Name} → ${ici.Name}, blum_servi=${blumServi})`);
      if (e.Type === 'controle') ouvert = true;
      precedent = ici;
    }
  }
  expect(pannes).toEqual([]);
});
