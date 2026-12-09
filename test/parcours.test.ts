// Parcours à pied avec les murs du relevé (quartier.json). Les murs réels du jeu (immeubles Hero, mobilier, décor)
// se vérifient dans le navigateur : node tools/verifier-parcours.mjs (serveur Vite lancé).
import { expect, test } from 'vitest';
import quartier from '../src/world/quartier.json';
import { chargerDonnees } from '../src/game/donnees';
import { sources } from '../src/game/sources';
import { pannesParcours } from '../src/game/parcours';
import type { Mur } from '../src/world/collision';

const d = chargerDonnees(sources);
const PRESENCE: Record<string, string[]> = { controle41: ['1941', '1941b', '1942', 'fin'], barrage: ['1942', 'fin'] };
const murs = (jour: string, barrageOuvert: boolean) => (quartier.murs as Mur[]).filter(m => !m.g || ((PRESENCE[m.g] ?? []).includes(jour) && !(m.g === 'barrage' && barrageOuvert)));

test('chaque étape est atteignable à pied depuis la précédente, dans les deux branches de 1941 et de 1942', () => {
  expect(pannesParcours(d, murs)).toEqual([]);
});
