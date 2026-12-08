# Inventaire des objets 3D des projets Unreal

Recension des meshes (StaticMesh, SkeletalMesh) des deux projets Unreal, lue dans le registre d'assets sans ouvrir les projets ni charger les meshes.
Produit par `Tools/Inventaire/inventaire_3d.py` du projet Unreal Sabotage_VS (relançable, aussi en commandlet sur un autre projet).

| Fichier | Projet | Meshes | Utilisés dans une map |
|---|---|---|---|
| `inventaire_3d_Sabotage_VS.csv` | Sabotage_VS (vertical slice, map d'Eloi) | 388 (346 statiques, 42 squelettiques) | 182 |
| `inventaire_3d_Sabotage_V2.csv` | Sabotage_V2 (archive) | 1 730 (1 581 statiques, 149 squelettiques) | 1 449 |

Colonnes : `Name` (chemin de l'asset, clé), `Projet`, `Type`, `Nom`, `Famille` (dossier parent), `Dossier`, `TailleCm` (approximative, X x Y x Z), `Triangles`, `Materiaux`, `Nanite`, `Os` et `Squelette` (personnages), `NbCartes` et `Cartes` (maps qui l'utilisent, 6 au plus), `NbReferences` (assets qui le référencent).

Pour le décor de la slice, la référence est Sabotage_VS : la map d'Eloi (`MAP_MontMartreBlockout`) et le café `LPA_LeBonClient_Cafe` y sont. Sabotage_V2 est une archive, utile pour chercher un objet qui manquerait.

## Objets présents dans la slice

`objets_slice.csv` (et `objets_slice.json`, même contenu) : les 1 523 objets visibles de la map de la slice, une ligne par mesh posé.
Il complète `tools/releve/montmartre_layout.json`, qui ne contient pas l'intérieur du café (Level Instance `LPA_LeBonClient_Cafe`) ni les objets de jeu ajoutés depuis :

- **Bougnat** (599 objets) : comptoir, tables, chaises en osier, banquettes, vaisselle, couverts, plateaux, bouteilles, plantes, lambris, carrelage, cadres Dubonnet et Byrrh, clients MetaHumans.
- **Objets de jeu Unreal** : 6 emplacements d'affiches (`affiche`, image selon l'année dans `Data/affiches.csv` du projet Unreal), l'ardoise du Bougnat (`ardoise`), le trou du mur et les poussières à balayer (`interaction`), voisine, gardienne, patrouille et soldat du barrage (`pnj`).
- **Années** : colonne `Annees` = journées où l'objet est visible (règles du décor par année d'Unreal) : sacs de sable en 1942 seulement, soldats assis au café en 1941 et 1942, pancarte « interdit aux Juifs » et Affiche rouge jamais. Vide = toujours visible.

Colonnes : `Name` (clé), `Acteur`, `Classe`, `Categorie` (tirée du nom du mesh : counter, wickerchair, window, roof…), `Lieu` (`bougnat` ou `rue`), `Source` (`map` ou le Level Instance), `Mesh`, `Chemin` (asset, à croiser avec les inventaires ci-dessus), `X`, `Y`, `Z` (cm), `Lacet`, `Tangage`, `Roulis` (degrés), `EchelleX/Y/Z`, `TailleCm` (boîte englobante posée), `Annees`, `Materiaux`.
Repère : celui du relevé (Unreal, cm). Produit par `Tools/Inventaire/objets_slice.py` du projet Unreal.

Les fichiers 3D eux-mêmes ne sont pas fournis : les meshes viennent de packs du Marketplace / Fab (kit Paris, Western Town, MetaHumans…) dont la licence peut interdire l'usage hors Unreal et la diffusion sur un site public. À vérifier avant tout export glTF.
