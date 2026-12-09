// Le monde montre ce que dit le texte : qui est où, étape par étape (personnages.csv + presences.csv).
import { expect, test } from 'vitest';
import { chargerDonnees } from '../src/game/donnees';
import { sources } from '../src/game/sources';
import { evaluer } from '../src/game/conditions';
import { lieuDuPersonnage } from '../src/game/presences';

const d = chargerDonnees(sources);
const ou = (qui: string, etape: string, flags: Record<string, number> = {}) => {
  const e = d.etapes.find(x => x.Name === etape)!; const p = d.personnages.find(x => x.Name === qui)!;
  const ctx = { valeur: (n: string) => flags[n] ?? d.flags.find(f => f.Name === n)?.Defaut ?? 0, etapeFaite: () => true, aEntendu: () => false };
  return lieuDuPersonnage(d, p, e.Jour, etape, c => evaluer(c, ctx));
};
const presentsA = (lieu: string, etape: string) => d.personnages.filter(p => ou(p.Name, etape) === lieu).length;

test('1939 : tout le quartier se rassemble pour la photo', () => {
  expect(presentsA('photo', 'J39_100')).toBeGreaterThanOrEqual(7);
});
test('1941 : des soldats entrent dans le café quand l’objectif le dit', () => {
  expect(d.personnages.filter(p => /^soldat/.test(p.Name) && ou(p.Name, 'J41_070').startsWith('bougnat')).length).toBeGreaterThanOrEqual(1);
  expect(d.personnages.filter(p => /^soldat/.test(p.Name) && ou(p.Name, 'J41_050').startsWith('bougnat')).length).toBe(0);
});
test('1942 : Monsieur Blum entre, sort après le dilemme et attend chez lui s’il n’a pas été servi', () => {
  expect(ou('blum', 'J42_070')).toBe('');
  expect(ou('blum', 'J42_110')).toBe('bougnat_table3');
  expect(ou('blum', 'J42_120', { blum_servi: 1 })).toBe('');
  expect(ou('blum', 'J42_150', { blum_servi: 0 })).toBe('blum');
});
test('Émile arrêté ne réapparaît nulle part', () => {
  expect(ou('emile', 'J42_090', { emile_arrete: 1 })).toBe('');
});
