# Archives

Les documents d'époque du jeu : affiches, avis, journaux, photos, sons de radio. La liste est `data/archives.csv`.

## Les affiches de Sources

`tools/archives/importer.py` lit `tools/archives/selection.csv` (le choix d'affiches, leur recadrage pour enlever les mires des scans,
les années où elles sont dans la rue, le jour où elles apparaissent) et le manifeste de `Sources/Affiches_1939-1944`,
puis écrit les images ici et les lignes `ARC_A…` de `data/archives.csv` :

    python tools/archives/importer.py "C:/Users/hadri/Documents/SF5GASP - Copie/Sources"

Le choix suit `Selection_VS/curation_rue.json`, resserré à la date des jours du jeu (`data/jours.csv`) : rien de postérieur
au 24 août 1939, au 21 août 1941 ou au 8 juin 1942 (numéros d'imprimeur Chaix pour dater les avis de la Préfecture).

## Ajouter une archive à la main

1. Déposer le fichier ici : image en `.jpg`, `.png` ou `.webp` (2000 px de haut suffisent), son en `.mp3`.
2. Dans `data/archives.csv`, sur la ligne de l'archive, écrire le nom du fichier dans `Image` ou `Son`, et la provenance dans `Source` (fonds, cote, droits).
3. C'est tout : le jeu remplace le fac-similé provisoire par le scan.

## Style uniforme

Aucune retouche à faire à la main. Chaque image passe par le même traitement dans le jeu :
niveaux recalés, encre et papier de la même palette, couleur réduite selon le type (affiche 70 %, avis et journal en noir et blanc),
grain, et usure réglée par la colonne `Usure` (0 neuf, 1 très abîmé : rousseurs, colle, pluie, coin arraché).
Les sons passent tous par le même poste de TSF (bande étroite, saturation douce, souffle et craquements).

## Où les archives apparaissent

- `dialogues.csv`, colonne `Archive` : le document s'ouvre en plein écran pendant la réplique (la radio s'écoute).
- `decor.csv`, objet `affiche` : le `Texte` contient le Name de l'archive, une variante par année séparée par ` ;; `. On peut la lire de près avec E.
  `A > B` : si A n'est pas encore collée ce jour-là (colonne `Depuis`), on montre B.
- Les murs de la rue : le jeu pioche dans les archives dont la colonne `Rue` contient l'année.
- `decor.csv`, objet `document` : une archive posée à plat (le journal sur le comptoir).
- `lieux.csv`, ligne `affiches` : la colonne Morris, trois faces séparées par ` | `, une colonne par année.
