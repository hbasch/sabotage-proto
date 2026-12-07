// Le quartier converti est praticable : chaque lieu au sol est atteignable à pied depuis la place.
import { expect, test } from 'vitest';
import quartier from '../src/world/quartier.json';
import { chargerDonnees } from '../src/game/donnees';
import { sources } from '../src/game/sources';
import { carteAcces } from '../src/world/acces';
import type { Mur } from '../src/world/collision';

const d = chargerDonnees(sources);
const pos = (n: string) => { const l = d.lieux.find(x => x.Name === n)!; return [l.Y / 100, -l.X / 100] as [number, number]; };

test('tous les lieux au sol sont atteignables (barrage ouvert)', () => {
  const murs = (quartier.murs as Mur[]).filter(m => m.g !== 'barrage');
  const carte = carteAcces(murs, pos('place'), 0.25, 75);
  const bloques = d.lieux.filter(l => l.Type !== 'decor' && l.Z < 100 && !carte.atteint(l.Y / 100, -l.X / 100, 1.5)).map(l => l.Name);
  expect(bloques).toEqual([]);
});

test('en 1942 le barrage ferme la ruelle des Blum', () => {
  const carte = carteAcces(quartier.murs as Mur[], pos('place'), 0.25, 75);
  expect(carte.atteint(...pos('blum'), 1.5)).toBe(false);
});

test('toutes les étapes pointent vers un lieu placé', () => {
  for (const e of d.etapes) expect(d.lieux.some(l => l.Name === e.Lieu), e.Name).toBe(true);
});
