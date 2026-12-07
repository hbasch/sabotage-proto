// Types et chargement des tables de /data. Les colonnes sont celles des CSV, sans transformation.
import { lireCsv, type Ligne } from '../engine/csv';

export interface Etape { Name: string; Jour: string; Phase: string; Ordre: number; Type: string; Lieu: string; Cible: string; Objectif: string; Condition: string; Effet: string; DureeIndicative: number }
export interface Replique { Name: string; Scene: string; Noeud: string; Type: string; Locuteur: string; Texte: string; Suivant: string; Condition: string; Effet: string; Archive: string }
export interface Rumeur { Name: string; Declencheur: string; Jour: string; TexteTable: string; TexteGardienne: string; Poids: number }
export interface Souvenir { Name: string; Categorie: string; Texte: string; Condition: string }
export interface Flag { Name: string; Type: string; Defaut: number; Description: string }
export interface Lieu { Name: string; Type: string; Libelle: string; X: number; Y: number; Z: number; Etat1939: string; Etat1941: string; Etat1942: string }
export interface Personnage { Name: string; Libelle: string; Lieu1939: string; Lieu1941: string; Lieu1942: string; Temoin: number; ConeAngle: number; ConePortee: number; Condition: string; Silhouette: string; Modele: string; Regard: string; RegardCible: string; Chapeau: string; Tablier: string }
export interface Decor { Name: string; Objet: string; X: number; Y: number; Z: number; Lacet: number; Echelle: number; Annees: string; Texte: string; Largeur: number; Hauteur: number }
/** Document d'époque : affiche, avis, journal, photo, son de radio, ou page du carnet. Fichiers dans assets-jeu/archives/. */
export interface Archive { Name: string; Type: string; Titre: string; Date: string; Source: string; Image: string; Son: string; Usure: number; Texte: string; Note: string }
export interface Porte { Name: string; LieuA: string; LieuB: string; LibelleAversB: string; LibelleBversA: string }

export interface Donnees {
  etapes: Etape[]; dialogues: Replique[]; rumeurs: Rumeur[]; memoire: Souvenir[]; flags: Flag[];
  lieux: Lieu[]; personnages: Personnage[]; portes: Porte[]; decor: Decor[]; archives: Archive[]; textes: Record<string, string>;
}
export type Sources = Record<'etapes' | 'dialogues' | 'rumeurs' | 'memoire' | 'flags' | 'lieux' | 'personnages' | 'portes' | 'decor' | 'archives' | 'textes', string>;

const nombres = (l: Ligne, cles: string[]) => { const o: Record<string, unknown> = { ...l }; for (const c of cles) o[c] = Number(l[c] || 0); return o; };

export function chargerDonnees(s: Sources): Donnees {
  return {
    etapes: lireCsv(s.etapes).map(l => nombres(l, ['Ordre', 'DureeIndicative']) as unknown as Etape).sort((a, b) => a.Ordre - b.Ordre),
    dialogues: lireCsv(s.dialogues) as unknown as Replique[],
    rumeurs: lireCsv(s.rumeurs).map(l => nombres(l, ['Poids']) as unknown as Rumeur),
    memoire: lireCsv(s.memoire) as unknown as Souvenir[],
    flags: lireCsv(s.flags).map(l => nombres(l, ['Defaut']) as unknown as Flag),
    lieux: lireCsv(s.lieux).map(l => nombres(l, ['X', 'Y', 'Z']) as unknown as Lieu),
    personnages: lireCsv(s.personnages).map(l => nombres(l, ['Temoin', 'ConeAngle', 'ConePortee']) as unknown as Personnage),
    portes: lireCsv(s.portes) as unknown as Porte[],
    decor: lireCsv(s.decor).map(l => nombres(l, ['X', 'Y', 'Z', 'Lacet', 'Echelle', 'Largeur', 'Hauteur']) as unknown as Decor),
    archives: lireCsv(s.archives).map(l => nombres(l, ['Usure']) as unknown as Archive),
    textes: Object.fromEntries(lireCsv(s.textes).map(l => [l.Name, l.Texte])),
  };
}
