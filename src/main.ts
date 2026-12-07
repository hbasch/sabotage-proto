import { chargerDonnees } from './game/donnees';
import { sources } from './game/sources';
import { Jeu } from './game/jeu';
import { monterInterfaceTexte } from './ui/texte';

const jeu = new Jeu(chargerDonnees(sources));
monterInterfaceTexte(document.getElementById('app')!, jeu);
// Pratique pour fouiller depuis la console du navigateur en attendant le menu debug.
(window as unknown as { jeu: Jeu }).jeu = jeu;
