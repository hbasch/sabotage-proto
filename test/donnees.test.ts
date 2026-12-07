import { expect, test } from 'vitest';
import { chargerDonnees } from '../src/game/donnees';
import { sources } from '../src/game/sources';
import { verifier } from '../src/game/verifier';

test('les CSV sont cohérents', () => {
  expect(verifier(chargerDonnees(sources))).toEqual([]);
});

test('chaque prop de props.csv a son GLB et ses matériaux', async () => {
  const fs: string = 'node:fs';                                   // pas de types Node dans ce projet
  const { existsSync, readFileSync } = await import(/* @vite-ignore */ fs);
  const infos = JSON.parse(readFileSync('assets-jeu/props/materiaux.json', 'utf-8'));
  for (const p of chargerDonnees(sources).props) {
    expect(existsSync(`assets-jeu/props/${p.Fichier}.glb`), p.Fichier).toBe(true);
    expect(infos.modeles[p.Fichier], p.Fichier).toBeTruthy();
  }
  for (const m of Object.values(infos.materiaux) as Record<string, string>[])
    for (const k of ['base', 'normale', 'orm', 'masque_emissif']) if (m[k]) expect(existsSync(`assets-jeu/props/tex/${m[k]}`), m[k]).toBe(true);
});
