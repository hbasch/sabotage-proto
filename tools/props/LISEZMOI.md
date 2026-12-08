# Props venus d'Unreal

Le pack « Paris » d'Unreal (le même dans Sabotage_VS et Sabotage_V2, voir `tools/inventaire-unreal/`) fournit des objets
réalistes : candélabres, lanterne murale, bornes, colonne Morris, guéridons, chaises en rotin, suspension, caisse.
`data/props.csv` dit quel objet de `decor.csv` (ou de `cafe.ts`) prend quel modèle. Un objet absent de props.csv, ou dont
le fichier manque, garde sa version procédurale (`src/world/props.ts`).

## Chaîne

1. **Export Unreal** (`unreal/export_gltf.py`, copié dans `Tools/Web/` du projet Unreal, un seul appel MCP) : GLB sans
   cuisson de matériaux (la cuisson fait planter l'éditeur), textures des Material Instances en PNG, `manifeste.json`
   (paramètres de chaque Material Instance). Sortie : `Saved/ExportWeb/`.
2. **Réduction** (`unreal/reduire_textures.py`, sur le PC) : PNG 4k en JPEG 1024 dans `Saved/ExportWeb/tex_web/`.
3. **Préparation** : `python3 -I tools/props/preparer.py <ExportWeb>` copie les modèles cités dans props.csv vers
   `assets-jeu/props/` et traduit les matériaux dans `materiaux.json` (`--tous` : tout le manifeste, pour trier).
4. **Planche** : `npx vite --port 5199` puis `/outils/props.html` montre tous les props éclairés comme dans le jeu.

## Conventions

- Repère : mètres, y en haut, l'avant d'Unreal (+X) tourné vers -z comme decor.csv. `Rotation` (degrés) et `Echelle`
  recalent le modèle sur l'objet procédural qu'il remplace ; `DecalageY` le monte (m) ; `Centrer` = 1 recentre un modèle
  dont le pivot est dans un coin ; `Masquer` retire des matériaux (`|` entre deux noms).
- Masques des matériaux : pack Paris en RMA (R rugosité, G métal, B occlusion), réordonnés en ORM pour three.js.
  Les autres packs sont déjà en ORM.
- Colonne Morris : le fût (matériau « motion », affichage lumineux d'origine) devient du papier passé ; les affiches du
  jeu (lieux.csv, ligne « affiches ») s'enroulent dessus.

## Tri fait le 7 décembre 2026

Gardés : candélabre simple, lanterne murale, borne, guéridon rond, chaise en rotin, suspension en opaline, caisse,
colonne Morris. Écartés : tout le pack ParisStreet (style dessin animé, pas raccord), le pack post-apo (transpalette,
caisse à outils plastique), la machine à expresso à leviers et la tireuse (après-guerre), la caisse enregistreuse
(moderne), le chevalet « Happy Hour », le fût de bière inox, l'étagère type Ikea, l'escabeau alu.
Vélo : le cadre seul est exporté, les roues et la selle sont des maillages à part ; il faut exporter le niveau
`Li_Bike_01_01` en entier (`unreal/export_velos.py`). Pas de fontaine Wallace dans les deux inventaires.

## Ajouts du 8 décembre 2026 (ambiance de la rue)

Pris dans l'export déjà fait de Sabotage_V2 (`Saved/ExportWeb/web_props.zip`, sans ouvrir l'éditeur) : cagette, corbeille à
pain sur pied, panier d'osier, lambrequin « Boulangerie », plaque d'égout, candélabre à deux lanternes. Ils garnissent les
boutiques selon les colonnes `Store` et `Etalage` de `data/devantures.csv` (code : `garnir` dans `src/world/decor.ts`).
Écartés : transpalette, borne à incendie américaine, caisses à outils, carton moderne, fût inox, échelle alu, porte-vélos,
lampes modernes, chevalet « Happy Hour », desserte victorienne. Les modèles déjà livrés gardent leur export de Sabotage_VS.

## Rue de la map d'Eloi (8 décembre 2026)

`unreal/selection_rue.py` : les 95 meshes de la rue (`objets_slice.csv`) présents dans Sabotage_V2, exportés depuis V2.
`tools/convertir-releve.mjs` écrit maintenant dans `src/world/quartier.json` le nom de chaque mesh (`n`) et sa
transformation exacte (`modeles`). Tout mesh du relevé cité dans `data/props.csv` (Name = nom du mesh) est posé avec son
vrai modèle à la place de sa boîte ; les collisions restent celles du relevé. Exclus pour l'instant : `sm_Roof_01_02_Main_02`
et `sm_Gutter_01_04` (posés inclinés, inclinaison à vérifier), `sm_WindowUmbrella_01_01` (bras sans toile).
Les enseignes du pack Paris (« Café Nuage », « Glacier traditionnel »…) sont modernes : non utilisées.

## SF5GASP (8 décembre 2026)

- `unreal/export_devantures_sf5.py` puis `unreal/export_textures_sf5.py` dans l'éditeur SF5GASP : GLB + textures dans
  `SF5GASP - Copie/Saved/ExportWeb`. Les textures Megascans (virtuelles) ne s'exportent pas.
- Kit Montmartre (`SM_MTM_*`) : matériaux `M_MTM_Simple` / `M_MTM_Mur` traduits en teinte unie par `preparer.py`.
- Cordonnerie, épicerie, huilerie : textures branchées dans le graphe Unreal, données à la main dans `materiaux_manuels.json`.
  L'épicerie est le maillage de la cordonnerie avec un matériau renommé (`epicerie_mat`).
- Immeubles de `Buildings_Import` (pbh_*, Combined) : textures 4k intégrées à chaque GLB. `alleger_glb.py` (à lancer sur le
  PC) sort les images en JPEG 1024 dédoublonnés et ne garde que la géométrie ; `integrer_alleges.py` les ajoute au jeu.
- `preparer.py` complète `materiaux.json` au lieu de l'écraser.


## Café (8 décembre 2026, soir)

Exporté de Sabotage_V2 (pack Paris, dossier Restaurant) : modules de comptoir bois et marbre, barre de pied en laiton,
lambris, applique, banquettes en rotin, bordures et dalles de trottoir. Le comptoir du Bougnat est fait de modules
`comptoir_module` (81 cm) côte à côte ; sans le GLB, `cafe.ts` repasse au comptoir dessiné.
Mobilier propre à SF5GASP (niveau du café, OldWest : tables en bois, lits, poêle) : `unreal/export_cafe_sf5.py`, à lancer
dans l'éditeur SF5GASP, relève aussi les positions de chaque objet du niveau ouvert (`placements_niveau.json`).
