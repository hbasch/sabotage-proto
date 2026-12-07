// Joue la slice sans écran, dans toutes les combinaisons de choix, et vérifie les conséquences.
import { expect, test } from 'vitest';
import { chargerDonnees } from '../src/game/donnees';
import { sources } from '../src/game/sources';
import { Jeu } from '../src/game/jeu';

const d = chargerDonnees(sources);
interface Partie { choix: number[]; flags: Record<string, number>; etapes: string[]; duree: number }

function jouer(choix: number[]): Partie | { bifurque: number } {
  const jeu = new Jeu(d); const reste = [...choix]; const etapes: string[] = []; let duree = 0;
  for (let garde = 0; garde < 2000; garde++) {
    const v = jeu.vue();
    if (v.genre === 'fin') return { choix, flags: { ...jeu.flags }, etapes: [...jeu.faites], duree };
    if (v.genre === 'etape') { etapes.push(v.etape.Name); duree += v.etape.DureeIndicative; jeu.agir(); }
    else if (v.genre === 'replique') jeu.agir();
    else { if (!reste.length) return { bifurque: v.choix.length }; jeu.agir(reste.shift()); }
  }
  throw new Error('La partie ne se termine pas : ' + choix.join(','));
}
function toutes(): Partie[] {
  const finies: Partie[] = []; const pile: number[][] = [[]];
  while (pile.length) {
    const c = pile.pop()!; const r = jouer(c);
    if ('bifurque' in r) for (let i = 0; i < r.bifurque; i++) pile.push([...c, i]); else finies.push(r);
  }
  return finies;
}
const parties = toutes();

test('toutes les parties vont jusqu’à la fin', () => {
  expect(parties.length).toBeGreaterThan(8);
  for (const p of parties) expect(p.etapes.at(-1)).toBe('FIN_010');
});

test('dans tous les cas les papiers arrivent, et Suzanne ne porte plus rien', () => {
  for (const p of parties) expect([p.flags.papiers_livres, p.flags.papiers_en_main, p.flags.arme_en_main]).toEqual([1, 0, 0]);
});

test('les choix de 1941 changent 1942', () => {
  for (const p of parties) {
    const a = (n: string) => p.etapes.includes(n);
    expect(a('J42_040')).toBe(!p.flags.planque_grillee);          // planque intacte : on récupère dans le mur
    expect(a('J42_060')).toBe(!!p.flags.planque_grillee);         // planque grillée : Eduardo remet l'enveloppe
    expect(a('J42_090')).toBe(!p.flags.emile_arrete);             // Émile présent ou arrêté
    expect(a('J41_140')).toBe(!!p.flags.arme_acceptee);           // on ne cache que si on a accepté
    expect(a('J42_140')).toBe(!p.flags.blum_servi);               // contrôle seulement si on a obéi à Marcel
    expect(p.flags.minot_contact && p.flags.minot_fermee).toBeFalsy();
  }
});

test('les trois états de 1942 existent', () => {
  const etats = new Set(parties.map(p => `${p.flags.arme_acceptee}${p.flags.planque_grillee}${p.flags.emile_arrete}`));
  expect([...etats].sort()).toEqual(['001', '100', '110']);
});

test('rythme : durée indicative entre 12 et 20 minutes', () => {
  const durees = parties.map(p => p.duree / 60);
  console.log(`Parties : ${parties.length}. Durée indicative : ${Math.min(...durees).toFixed(1)} à ${Math.max(...durees).toFixed(1)} min.`);
  expect(Math.min(...durees)).toBeGreaterThan(12); expect(Math.max(...durees)).toBeLessThan(20);
});

test('écoute : une table qui surprend Suzanne se tait, et une rumeur naît', () => {
  const jeu = new Jeu(d); jeu.allerA('J41_050'); jeu.agir();                 // E : commencer à servir la table
  const v = jeu.vue(); expect(v.genre === 'replique' && v.replique.Type).toBe('ecoute');
  jeu.agir();                                                                 // première réplique entendue
  jeu.interrompreEcoute();                                                    // plantée là : la table se tait
  expect(jeu.etape?.Name).toBe('J41_060');
  expect(jeu.flags.surprises_ecoute).toBe(1);
  expect(jeu.aEntendu('ECOUTE_41_A_01')).toBe(true); expect(jeu.aEntendu('ECOUTE_41_A_03')).toBe(false);
  expect(jeu.rumeursActives().map(r => r.Name)).toContain('rumeur_ecoute');
});
