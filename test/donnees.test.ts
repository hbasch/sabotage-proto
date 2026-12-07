import { expect, test } from 'vitest';
import { chargerDonnees } from '../src/game/donnees';
import { sources } from '../src/game/sources';
import { verifier } from '../src/game/verifier';

test('les CSV sont cohérents', () => {
  expect(verifier(chargerDonnees(sources))).toEqual([]);
});
