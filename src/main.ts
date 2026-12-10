import { chargerDonnees } from './game/donnees';
import { sources } from './game/sources';
import { Jeu } from './game/jeu';

const jeu = new Jeu(chargerDonnees(sources));
const app = document.getElementById('app')!;
// Pratique pour fouiller depuis la console du navigateur en attendant le menu debug.
const w = window as unknown as Record<string, unknown>; w.jeu = jeu;

// « #texte » dans l'adresse : version en texte seul. Sinon, la 3D.
async function demarrer() {
  if (location.hash === '#texte') { const { monterInterfaceTexte } = await import('./ui/texte'); monterInterfaceTexte(app, jeu); }
  else {
    jeu.mode = '3d'; const { ecranChargement } = await import('./ui/chargement'); const ecran = ecranChargement(document.body, jeu);
    const { lancerPartie3d } = await import('./game/partie3d'); w.partie = await lancerPartie3d(app, jeu); ecran.partieMontee();
  }
}
window.addEventListener('hashchange', () => location.reload());
demarrer();
