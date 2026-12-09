# Sabotage, prototype de slice

Prototype jouable dans le navigateur de la vertical slice de Sabotage (1939, 21 août 1941, 8 juin 1942). Il sert à tester les mécaniques et le rythme. Le jeu final se fait dans Unreal Engine.

## Lancer

```
npm install
npm run dev      # le jeu, sur http://localhost:5173
npm test         # joue la slice sans écran dans toutes les combinaisons de choix
npm run build    # site statique dans dist/
```

La version compilée est enregistrée dans `jeu/` : après une modification, lancer `npm run build` puis enregistrer `jeu/` avec le reste. GitHub Pages la sert à `https://hbasch.github.io/sabotage-proto/` (la page `index.html` de la racine ne fait que renvoyer vers `jeu/`). La page source du jeu est `web/index.html`.

## Rangement

- `data/` : tout le contenu, en CSV. Aucun texte de jeu dans le code.
- `src/engine/` : outils sans lien avec Sabotage (lecture CSV, plus tard rendu, entrées, audio).
- `src/game/` : les règles. `jeu.ts` est le cœur, sans affichage : `vue()` dit quoi montrer, `agir()` avance.
- `src/world/` : le quartier en volumes (`quartier.json`, produit par `tools/convertir-releve.mjs` à partir du relevé Unreal), la collision et la carte d'accès.
- `src/ui/` : l'affichage par-dessus la 3D, et la version en texte seul (ajoute `#texte` à l'adresse).
- `test/` : tests sans écran.
- `tools/` : scripts hors jeu. `node tools/convertir-releve.mjs` régénère le quartier depuis `tools/releve/montmartre_layout.json`.
- `PARKING.md` : les idées hors périmètre.
- `references/paris/` : photos d'époque, base de tout travail visuel. `captures/` : planches photo / avant / après. La méthode est dans `CLAUDE.md`.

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
| `personnages.csv` | Name, Libelle, Lieu1939, Lieu1941, Lieu1942, Temoin, ConeAngle, ConePortee, Condition, Silhouette, Modele |
| `portes.csv` | Name, LieuA, LieuB, LibelleAversB, LibelleBversA (passage entre deux lieux, par exemple la chambre et la cour) |
| `decor.csv` | Name, Objet, X, Y, Z (cm), Lacet (degrés, sens Unreal), Echelle, Annees (`1939|1941`, vide = toujours), Texte, Largeur, Hauteur (m) |
| `textes.csv` | Name, Texte (interface) |

- **Étapes** : jouées dans l'ordre de `Ordre`. Une étape dont la `Condition` est fausse est sautée. `Cible` nomme la scène de `dialogues.csv` jouée quand on appuie sur E. `DureeIndicative` est en secondes.
- **Dialogues** : une scène est découpée en nœuds. Un nœud joue ses répliques dans l'ordre, puis propose ses lignes de type `choix`. `Suivant` donne le nœud suivant ; vide, la scène se termine.
- **Types de dialogue** : `replique`, `choix`, `ecoute` (table du café), `voixoff` (Suzanne âgée), `archive` (radio, journal, photo), `rumeurs` (remplacée par une réplique par rumeur active).
- **Condition** : `planque_grillee=1&rumeurs>=2`. Opérateurs `=`, `!=`, `>=`, `<=`. `etape:J41_050` est vraie quand l'étape a été jouée. `rumeurs` est la somme des poids des rumeurs actives, `jour` le jour en cours.
- **Effet** : `minot_contact=1|minot_confiance+1`.

## État

- La slice se joue de bout en bout, en 3D à la première personne (E pour tout, ZQSD ou WASD pour marcher) et en texte seul (`#texte`).
- Première passe graphique : soleil et ombres, ciel, brume, occlusion ambiante, façades à fenêtres, pavés, intérieur du Bougnat. Ambiance par année (1939 franche, 1941 désaturée, 1942 entre les deux) et par moment (matin, journée, soir). Vitres calfeutrées, sacs de sable, ardoise et affiches changent selon l'année.
- Écoute au Bougnat : une étape `servir` ou `balayer` dont la scène est de type `ecoute` se joue en temps réel. Près de la table (3,2 m), un geste (E) donne 4,5 s de prétexte, et balayer en marchant l'entretient ; les répliques défilent seules. Sans prétexte, les clients se tournent vers Suzanne, puis la table se tait au bout de 4 s : le reste est perdu, `surprises_ecoute` monte et la rumeur `rumeur_ecoute` naît. Les souvenirs de type bribe ne se débloquent que si la réplique a été entendue (`entendu:NOM`).
- Personnages Microsoft Rocketbox (`assets-jeu/personnages/`, choisis dans la colonne `Modele` de `personnages.csv`) : debout, assis aux tables, gestes quand ils parlent, tête tournée vers Suzanne quand elle écoute plantée là. Voir `tools/personnages/LISEZMOI.md`.
- Décor : objets fabriqués par le code (`src/world/props.ts` : chaises bistrot, tables, bouteilles, percolateur, lampadaires, fontaine Wallace, bancs, tonneaux, charrette, vélo, balcons, cheminées…), posés depuis `decor.csv`. `Objet` vaut un nom de `props.ts`, ou `enseigne`, `plaque`, `vitre` (lettres peintes sur la vitrine), `store` (Texte = deux couleurs), `affiche` (Texte = trois variantes 1939 ;; 1941 ;; 1942). Balcons, jardinières, lanternes murales et cheminées sont ajoutés automatiquement sur les façades qui donnent sur la rue. L'intérieur du Bougnat est dans `src/world/cafe.ts`. Paris s'étend en contrebas de la butte.
- Personnages : vêtements recolorés dans des teintes d'époque, chapeaux et tabliers (`personnages.csv` : `Chapeau` = casquette, feutre, beret, cloche, fichu, calot, casque ; `Tablier` = couleur).
- Les textures du décor sont dessinées par le code (`src/world/textures.ts`). Reste à brancher : scans Poly Haven.
- Planque et témoins : les personnages marqués `Temoin` dans `personnages.csv` regardent selon leur colonne `Regard` (`balaye` : tourne la tête autour de `RegardCible` ; `intermittent` : à la fenêtre 4 s sur 8 ; `ronde` : va et vient jusqu'à `RegardCible` et s'arrête pour regarder le mur ; `fixe`). Leur cône est dessiné au sol, rouge quand il voit Suzanne ; les murs coupent la vue. Appuyer sur E au mur pendant qu'on est vue (`vu_maintenant=1`) grille la planque en 1941 (`vue_planque`, `planque_grillee`) et crée une rumeur en 1942 (`vue_recup`). La version texte garde ses choix (`mode=texte`).
- Voix : un fichier par réplique dans `assets-jeu/voix/`, voir le `LISEZMOI.md` de ce dossier.
- Objet porté : avec l'arme ou l'enveloppe sur elle, l'image se resserre (vignettage), se désature et le cœur bat. La tension monte près des soldats, quand un témoin voit Suzanne, et au maximum pendant le contrôle (`CONTROLE_42`, plus long s'il y a des rumeurs).
- Mémoire de Suzanne : Échap (qui libère la souris) ou Tab ouvre le menu pause : enjeu du jour, objectif, adresses et bribes entendues (`memoire.csv`, catégories `enjeu`, `adresse`, `bribe`). Le jeu est arrêté tant qu'il est ouvert.
- Debug : F2 ouvre un panneau pour sauter à n'importe quelle étape (Suzanne est posée au lieu de l'étape), cocher ou modifier les flags et voir les rumeurs actives.
- Pendant une scène, le regard se tourne vers celui qui parle.
- Les lieux sans intérieur (Minot, Blum, librairie) se jouent à leur porte.
- Les dialogues sont un premier jet à réécrire.
