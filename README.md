# Sabotage, prototype de slice

Prototype jouable dans le navigateur de la vertical slice de Sabotage (1939, 21 août 1941, 8 juin 1942). Il sert à tester les mécaniques et le rythme. Le jeu final se fait dans Unreal Engine.

## Lancer

```
npm install
npm run dev      # le jeu, sur http://localhost:5173
npm test         # joue la slice sans écran dans toutes les combinaisons de choix
npm run build    # site statique dans dist/
```

Chaque push sur `main` lance les tests puis publie sur GitHub Pages (`.github/workflows/deploy.yml`).

## Rangement

- `data/` : tout le contenu, en CSV. Aucun texte de jeu dans le code.
- `src/engine/` : outils sans lien avec Sabotage (lecture CSV, plus tard rendu, entrées, audio).
- `src/game/` : les règles. `jeu.ts` est le cœur, sans affichage : `vue()` dit quoi montrer, `agir()` avance.
- `src/ui/` : l'affichage. Pour l'instant une interface en texte seul.
- `test/` : tests sans écran.
- `tools/` : scripts hors jeu.
- `PARKING.md` : les idées hors périmètre.

## Format des CSV

UTF-8, virgule. La première colonne `Name` est unique : c'est la clé de ligne à l'import en DataTable Unreal.

| Fichier | Colonnes |
|---|---|
| `etapes.csv` | Name, Jour, Phase, Ordre, Type, Lieu, Cible, Objectif, Condition, Effet, DureeIndicative |
| `dialogues.csv` | Name, Scene, Noeud, Type, Locuteur, Texte, Suivant, Condition, Effet |
| `rumeurs.csv` | Name, Declencheur, Jour, TexteTable, TexteGardienne, Poids |
| `memoire.csv` | Name, Categorie, Texte, Condition |
| `flags.csv` | Name, Type, Defaut, Description |
| `lieux.csv` | Name, Type, Libelle, X, Y, Z, Etat1939, Etat1941, Etat1942 (cm, repère Unreal du relevé) |
| `personnages.csv` | Name, Libelle, Lieu1939, Lieu1941, Lieu1942, Temoin, ConeAngle, ConePortee |
| `textes.csv` | Name, Texte (interface) |

- **Étapes** : jouées dans l'ordre de `Ordre`. Une étape dont la `Condition` est fausse est sautée. `Cible` nomme la scène de `dialogues.csv` jouée quand on appuie sur E. `DureeIndicative` est en secondes.
- **Dialogues** : une scène est découpée en nœuds. Un nœud joue ses répliques dans l'ordre, puis propose ses lignes de type `choix`. `Suivant` donne le nœud suivant ; vide, la scène se termine.
- **Types de dialogue** : `replique`, `choix`, `ecoute` (table du café), `voixoff` (Suzanne âgée), `archive` (radio, journal, photo), `rumeurs` (remplacée par une réplique par rumeur active).
- **Condition** : `planque_grillee=1&rumeurs>=2`. Opérateurs `=`, `!=`, `>=`, `<=`. `etape:J41_050` est vraie quand l'étape a été jouée. `rumeurs` est la somme des poids des rumeurs actives, `jour` le jour en cours.
- **Effet** : `minot_contact=1|minot_confiance+1`.

## État

Couche 1 : la slice se joue de bout en bout en texte. Les scènes `CACHER_41`, `RECUP_42` et `CONTROLE_42` remplacent en texte des mécaniques à venir (cônes de vision, objet porté). Les dialogues sont un premier jet à réécrire.
