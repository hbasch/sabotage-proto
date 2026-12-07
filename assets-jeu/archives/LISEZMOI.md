# Archives

Les documents d'époque du jeu : affiches, avis, journaux, photos, sons de radio. La liste est `data/archives.csv`.

## Ajouter une archive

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
- `decor.csv`, objet `document` : une archive posée à plat (le journal sur le comptoir).
- `lieux.csv`, ligne `affiches` : la colonne Morris, une archive par année.
