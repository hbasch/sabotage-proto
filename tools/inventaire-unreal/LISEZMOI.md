# Inventaire des objets 3D des projets Unreal

Recension des meshes (StaticMesh, SkeletalMesh) des deux projets Unreal, lue dans le registre d'assets sans ouvrir les projets ni charger les meshes.
Produit par `Tools/Inventaire/inventaire_3d.py` du projet Unreal Sabotage_VS (relançable, aussi en commandlet sur un autre projet).

| Fichier | Projet | Meshes | Utilisés dans une map |
|---|---|---|---|
| `inventaire_3d_Sabotage_VS.csv` | Sabotage_VS (vertical slice, map d'Eloi) | 388 (346 statiques, 42 squelettiques) | 182 |
| `inventaire_3d_Sabotage_V2.csv` | Sabotage_V2 (archive) | 1 730 (1 581 statiques, 149 squelettiques) | 1 449 |

Colonnes : `Name` (chemin de l'asset, clé), `Projet`, `Type`, `Nom`, `Famille` (dossier parent), `Dossier`, `TailleCm` (approximative, X x Y x Z), `Triangles`, `Materiaux`, `Nanite`, `Os` et `Squelette` (personnages), `NbCartes` et `Cartes` (maps qui l'utilisent, 6 au plus), `NbReferences` (assets qui le référencent).

Pour le décor de la slice, la référence est Sabotage_VS : la map d'Eloi (`MAP_MontMartreBlockout`) et le café `LPA_LeBonClient_Cafe` y sont. Sabotage_V2 est une archive, utile pour chercher un objet qui manquerait.
