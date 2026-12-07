# Immeubles héros (comme dans Unreal)

Les immeubles du proto sont ceux d'Unreal : générés par Blender (`Sources/Blender_Montmartre_Hero`, script
`montmartre_hero.py`), exportés en FBX « Complet » par zone (`Export_RueA`, `Export_PlaceSud`, `Export_CentreNO`…).

1. Copier les FBX `Export_*/FBX/Presentation/SM_HER_*_Complet.fbx` dans `tools/heros/fbx/` (dossier ignoré par git).
2. `npx vite --port 5199` puis `python tools/heros/convertir.py` : GLB dans `assets-jeu/immeubles/` (façade dans le
   plan z = 0, rue côté +z, une géométrie par matériau, couleurs de sommets gardées) et `tools/heros/mesures.json`.
3. `data/immeubles_modeles.csv` : le catalogue (largeur, profondeur, hauteur, teinte d'enduit, triangles).
   Seuls les modèles de moins de 62 000 triangles sont livrés au navigateur.
4. `npx vite-node tools/heros/implanter.ts` : pose les immeubles le long des murs de rue et écrit `data/immeubles.csv`
   (cm et lacet Unreal, comme decor.csv : on peut reprendre ces positions dans Unreal).

Matériaux (src/world/immeubles.ts) : les mêmes textures Poly Haven qu'Unreal (`Sources/.../NEU/PolyHaven`, réduites en 1k
dans `assets-jeu/textures`), et les couleurs de sommets « Col » : R crasse et suie, G humidité, B usure.
