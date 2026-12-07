// Les CSV sont embarqués tels quels dans le site (import "?raw" de Vite) : pas de serveur, pas de fetch.
import etapes from '../../data/etapes.csv?raw';
import dialogues from '../../data/dialogues.csv?raw';
import rumeurs from '../../data/rumeurs.csv?raw';
import memoire from '../../data/memoire.csv?raw';
import flags from '../../data/flags.csv?raw';
import lieux from '../../data/lieux.csv?raw';
import personnages from '../../data/personnages.csv?raw';
import portes from '../../data/portes.csv?raw';
import decor from '../../data/decor.csv?raw';
import archives from '../../data/archives.csv?raw';
import jours from '../../data/jours.csv?raw';
import devantures from '../../data/devantures.csv?raw';
import immeubles from '../../data/immeubles.csv?raw';
import immeublesModeles from '../../data/immeubles_modeles.csv?raw';
import props from '../../data/props.csv?raw';
import textes from '../../data/textes.csv?raw';
import type { Sources } from './donnees';
export const sources: Sources = { etapes, dialogues, rumeurs, memoire, flags, lieux, personnages, portes, decor, archives, jours, devantures, immeubles, immeublesModeles, props, textes };
