# Recensement des maillages des packs (Paris, ParisStreet, PA_UrbanCity, MC_Danger_Pack, Restaurant) pour le proto web.
# Ecrit Saved/ExportWeb/recensement.csv : chemin, triangles, taille (cm), materiaux. Lecture seule, rien n'est modifie.
import unreal, os, csv
RACINES = ['/Game/Paris/Environment', '/Game/ParisStreet/Meshes', '/Game/PA_UrbanCity', '/Game/MC_Danger_Pack']
sortie = os.path.join(unreal.Paths.project_saved_dir(), 'ExportWeb'); os.makedirs(sortie, exist_ok=True)
reg = unreal.AssetRegistryHelpers.get_asset_registry()
lignes = []
for r in RACINES:
    f = unreal.ARFilter(package_paths=[r], recursive_paths=True, class_paths=[unreal.TopLevelAssetPath('/Script/Engine', 'StaticMesh')])
    for a in reg.get_assets(f):
        chemin = str(a.package_name)
        tris = a.get_tag_value('Triangles') or ''
        taille = a.get_tag_value('ApproxSize') or ''
        lignes.append([chemin, tris, taille])
with open(os.path.join(sortie, 'recensement.csv'), 'w', newline='', encoding='utf-8') as fh:
    w = csv.writer(fh); w.writerow(['Chemin', 'Triangles', 'Taille']); w.writerows(lignes)
print(len(lignes), 'maillages')
