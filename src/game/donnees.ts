// Types et chargement des tables de /data. Les colonnes sont celles des CSV, sans transformation.
import { lireCsv, type Ligne } from '../engine/csv';

/** Prop venu d'Unreal (data/props.csv) : remplace l'objet procédural du même nom. */
export interface PropModele { Name: string; Fichier: string; Echelle: string; Rotation: string; DecalageY: string; Centrer: string; Masquer: string; Note?: string }
export interface Etape { Name: string; Jour: string; Phase: string; Ordre: number; Type: string; Lieu: string; Cible: string; Objectif: string; Condition: string; Effet: string; DureeIndicative: number }
export interface Replique { Name: string; Scene: string; Noeud: string; Type: string; Locuteur: string; Texte: string; Suivant: string; Condition: string; Effet: string; Archive: string }
export interface Rumeur { Name: string; Declencheur: string; Jour: string; TexteTable: string; TexteGardienne: string; Poids: number }
export interface Souvenir { Name: string; Categorie: string; Texte: string; Condition: string }
export interface Flag { Name: string; Type: string; Defaut: number; Description: string }
export interface Lieu { Name: string; Type: string; Libelle: string; X: number; Y: number; Z: number; Etat1939: string; Etat1941: string; Etat1942: string; Groupe: string }
export interface Presence { Name: string; Personnage: string; Lieu: string; De: string; A: string; Condition: string; Note: string }
export interface Personnage { Name: string; Libelle: string; Lieu1939: string; Lieu1941: string; Lieu1942: string; Temoin: number; ConeAngle: number; ConePortee: number; Condition: string; Silhouette: string; Modele: string; Regard: string; RegardCible: string; Chapeau: string; Tablier: string; Accessoires: string; Salut: string }
export interface Decor { Name: string; Objet: string; X: number; Y: number; Z: number; Lacet: number; Echelle: number; Annees: string; Texte: string; Largeur: number; Hauteur: number }
/** Document d'époque : affiche, avis, journal, photo, son de radio, ou page du carnet. Fichiers dans assets-jeu/archives/. */
export interface Archive {
  Name: string; Type: string; Titre: string; Date: string; Source: string; Image: string; Son: string; Usure: number;
  /** Largeur / hauteur de l'image (0 : format du type). */ Ratio: number;
  /** Années où l'affiche fait partie des affiches de la rue (façades), « 1941|1942 ». */ Rue: string;
  /** Premier jour où le document existe (AAAA-MM-JJ), vide si toujours. */ Depuis: string;
  Texte: string; Note: string; Lien: string;
}
/** Rez-de-chaussée des rues : boutique (enseigne, peinture, années où le rideau est baissé, étalage en vitrine), porte d'immeuble
 *  ou portillon (porte de jardin dans un mur bas). Store : modèle de store du pack Paris (store_banne, store_banne_rouge) ou « lambrequin » ;
 *  Etalage : livres (en vitrine), primeur, pain, cremerie, charbon, paniers, journaux, plantes (sur le trottoir). Une devanture citée par decor.csv (Objet « devanture ») est posée là et nulle part ailleurs. */
export interface Devanture { Name: string; Genre: string; Enseigne: string; Couleur: string; Fermee: string; Etalage?: string; Store?: string; Modele?: string; ModeleFerme?: string; Image?: string }
/** Immeuble héros (Blender, comme dans Unreal) : modèle GLB et dimensions en mètres. */
export interface ModeleImmeuble { Name: string; Fichier: string; Largeur: number; Profondeur: number; Hauteur: number; Teinte: string; Triangles: number }
/** Immeuble posé : coin gauche de la façade (vu de la rue) en cm Unreal, lacet Unreal, comme decor.csv. */
export interface Immeuble { Name: string; Modele: string; X: number; Y: number; Z: number; Lacet: number }
/** Un jour de la slice : sa date réelle et l'année du décor. */
export interface Jour { Name: string; Date: string; Annee: string }
export interface Porte { Name: string; LieuA: string; LieuB: string; LibelleAversB: string; LibelleBversA: string }

export interface Donnees {
  etapes: Etape[]; dialogues: Replique[]; rumeurs: Rumeur[]; memoire: Souvenir[]; flags: Flag[];
  lieux: Lieu[]; personnages: Personnage[]; presences: Presence[]; portes: Porte[]; decor: Decor[]; archives: Archive[]; jours: Jour[]; devantures: Devanture[]; immeubles: Immeuble[]; immeublesModeles: ModeleImmeuble[]; props: PropModele[]; textes: Record<string, string>;
}
export type Sources = Record<'etapes' | 'dialogues' | 'rumeurs' | 'memoire' | 'flags' | 'lieux' | 'personnages' | 'presences' | 'portes' | 'decor' | 'archives' | 'jours' | 'devantures' | 'immeubles' | 'immeublesModeles' | 'props' | 'textes', string>;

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
    presences: lireCsv(s.presences) as unknown as Presence[],
    portes: lireCsv(s.portes) as unknown as Porte[],
    decor: lireCsv(s.decor).map(l => nombres(l, ['X', 'Y', 'Z', 'Lacet', 'Echelle', 'Largeur', 'Hauteur']) as unknown as Decor),
    archives: lireCsv(s.archives).map(l => nombres(l, ['Usure', 'Ratio']) as unknown as Archive),
    jours: lireCsv(s.jours) as unknown as Jour[],
    devantures: lireCsv(s.devantures) as unknown as Devanture[],
    immeubles: lireCsv(s.immeubles).map(l => nombres(l, ['X', 'Y', 'Z', 'Lacet']) as unknown as Immeuble),
    props: lireCsv(s.props) as unknown as PropModele[],
    immeublesModeles: lireCsv(s.immeublesModeles).map(l => nombres(l, ['Largeur', 'Profondeur', 'Hauteur', 'Triangles']) as unknown as ModeleImmeuble),
    textes: Object.fromEntries(lireCsv(s.textes).map(l => [l.Name, l.Texte])),
  };
}
