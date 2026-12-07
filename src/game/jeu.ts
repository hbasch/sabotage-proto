// Cœur du jeu, sans affichage. Il avance d'étape en étape (etapes.csv) et joue les scènes (dialogues.csv).
// L'interface texte, la future 3D et les tests pilotent tous ce même objet : vue() pour lire, agir() pour avancer.
import type { Donnees, Etape, Replique, Rumeur } from './donnees';
import { appliquer, evaluer, type Contexte } from './conditions';

export type Vue =
  | { genre: 'etape'; etape: Etape }                                   // attendre l'appui sur E
  | { genre: 'replique'; etape: Etape; replique: Replique; texte: string }
  | { genre: 'choix'; etape: Etape; choix: Replique[] }
  | { genre: 'fin' };

interface EtatScene { scene: string; file: { replique: Replique; texte: string }[]; choix: Replique[]; suivant: string }

export class Jeu implements Contexte {
  flags: Record<string, number> = {};
  /** 'texte' ou '3d' : certaines répliques n'existent que dans une version (conditions mode=...). */
  mode = 'texte';
  faites = new Set<string>();
  entendu: string[] = [];            // Name des répliques d'écoute déjà entendues (pour la mémoire)
  private index = -1;
  private scene: EtatScene | null = null;
  private enCours = false;           // l'étape courante a été déclenchée par E

  constructor(readonly d: Donnees) { this.recommencer(); }

  recommencer(): void {
    this.flags = Object.fromEntries(this.d.flags.map(f => [f.Name, f.Defaut]));
    this.faites.clear(); this.entendu = []; this.index = -1; this.scene = null; this.enCours = false;
    this.etapeSuivante();
  }

  // ----- Contexte des conditions
  valeur(nom: string): number | string {
    if (nom === 'rumeurs') return this.rumeursActives().reduce((s, r) => s + r.Poids, 0);
    if (nom === 'jour') return this.etape?.Jour ?? 'fin';
    if (nom === 'mode') return this.mode;
    if (nom in this.flags) return this.flags[nom];
    throw new Error(`Variable inconnue dans une condition : "${nom}"`);
  }
  etapeFaite(nom: string): boolean { return this.faites.has(nom); }
  aEntendu(nom: string): boolean { return this.entendu.includes(nom); }

  /** Rumeurs qui courent : déclencheur vrai, et pas avant le jour indiqué dans rumeurs.csv. */
  rumeursActives(): Rumeur[] {
    const ordre = ['1939', '1941', '1941b', '1942', 'fin']; const maintenant = ordre.indexOf(this.etape?.Jour ?? 'fin');
    return this.d.rumeurs.filter(r => ordre.indexOf(r.Jour) <= maintenant && evaluer(r.Declencheur, this));
  }
  get etape(): Etape | undefined { return this.d.etapes[this.index]; }

  // ----- Lecture
  vue(): Vue {
    const etape = this.etape;
    if (!etape) return { genre: 'fin' };
    if (!this.enCours) return { genre: 'etape', etape };
    const s = this.scene!;
    if (s.file.length) return { genre: 'replique', etape, ...s.file[0] };
    return { genre: 'choix', etape, choix: s.choix };
  }

  // ----- Action : E (sans argument) ou choix numéro i
  agir(i?: number): void {
    const etape = this.etape;
    if (!etape) return;
    if (!this.enCours) {
      this.enCours = true;
      this.scene = this.aUneScene(etape.Cible) ? this.ouvrirNoeud(etape.Cible, this.premierNoeud(etape.Cible)) : null;
      if (!this.scene) return this.terminerEtape();
      return this.avancerSiVide();
    }
    const s = this.scene!;
    if (s.file.length) {
      const { replique } = s.file.shift()!;
      appliquer(replique.Effet, this.flags);
      if (replique.Type === 'ecoute') this.entendu.push(replique.Name);
      return this.avancerSiVide();
    }
    const choisi = s.choix[i ?? -1];
    if (!choisi) return;                       // E sans choix sélectionné : on ne fait rien
    appliquer(choisi.Effet, this.flags);
    this.allerAuNoeud(s.scene, choisi.Suivant);
  }

  /** La table a surpris Suzanne plantée là : elle se tait. Le reste de la conversation est perdu et le quartier le saura. */
  interrompreEcoute(): void {
    const s = this.scene;
    if (!this.enCours || !s || !s.file.length || s.file[0].replique.Type !== 'ecoute') return;
    s.file = s.file.filter(l => l.replique.Type !== 'ecoute');
    if ('surprises_ecoute' in this.flags) this.flags.surprises_ecoute++;
    this.avancerSiVide();
  }

  /** Saute à une étape (menu debug et tests). */
  allerA(nom: string): void {
    const i = this.d.etapes.findIndex(e => e.Name === nom);
    if (i < 0) throw new Error(`Étape inconnue : ${nom}`);
    this.faites = new Set(this.d.etapes.slice(0, i).map(e => e.Name));
    this.index = i; this.scene = null; this.enCours = false;
  }

  // ----- Interne
  private aUneScene(nom: string): boolean { return !!nom && this.d.dialogues.some(r => r.Scene === nom); }
  private premierNoeud(scene: string): string { return this.d.dialogues.find(r => r.Scene === scene)!.Noeud; }

  private ouvrirNoeud(scene: string, noeud: string): EtatScene {
    const lignes = this.d.dialogues.filter(r => r.Scene === scene && r.Noeud === noeud && evaluer(r.Condition, this));
    const file: EtatScene['file'] = []; let suivant = '';
    for (const r of lignes) {
      if (r.Type === 'choix') continue;
      if (r.Type === 'rumeurs') {            // ligne spéciale : une réplique par rumeur active
        for (const ru of this.rumeursActives())
          file.push({ replique: { ...r, Type: 'replique', Name: `${r.Name}:${ru.Name}` }, texte: r.Locuteur === 'gardienne' ? ru.TexteGardienne : ru.TexteTable });
        continue;
      }
      file.push({ replique: r, texte: r.Texte });
      suivant = r.Suivant;
    }
    return { scene, file, choix: lignes.filter(r => r.Type === 'choix'), suivant };
  }

  private allerAuNoeud(scene: string, noeud: string): void {
    if (!noeud) return this.terminerEtape();
    this.scene = this.ouvrirNoeud(scene, noeud);
    this.avancerSiVide();
  }

  private avancerSiVide(): void {
    const s = this.scene!;
    if (s.file.length) return;
    // Les choix sont réévalués ici : une réplique du nœud a pu changer un flag.
    s.choix = s.choix.filter(c => evaluer(c.Condition, this));
    if (s.choix.length) return;
    this.allerAuNoeud(s.scene, s.suivant);
  }

  private terminerEtape(): void {
    const e = this.etape!;
    appliquer(e.Effet, this.flags);
    this.faites.add(e.Name);
    this.scene = null; this.enCours = false;
    this.etapeSuivante();
  }

  private etapeSuivante(): void {
    do { this.index++; } while (this.etape && !evaluer(this.etape.Condition, this));
    // Une étape sans objectif (voix off) se déclenche seule.
    if (this.etape && !this.etape.Objectif) this.agir();
  }
}
