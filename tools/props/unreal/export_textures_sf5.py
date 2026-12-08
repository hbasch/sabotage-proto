# WEB - textures que export_devantures.py n'a pas pu sortir en PNG (Megascans, "No png exporter found") : export en TGA,
# plus les textures de la cordonnerie (NewBuildings_MAT), non reliees a son mesh. Ne modifie aucun asset.
# A lancer dans l'editeur SF5GASP : Output Log > Python :
#   exec(open(r"C:\Users\hadri\Documents\SF5GASP - Copie\Saved\Claude\export_textures.py", encoding="utf-8").read())
import unreal, os, json
base = os.path.join(unreal.Paths.project_saved_dir(), 'ExportWeb')
tex = os.path.join(base, 'tex'); os.makedirs(tex, exist_ok=True)
manif = json.load(open(os.path.join(base, 'manifeste.json')))
reg = unreal.AssetRegistryHelpers.get_asset_registry()
chemins = set()
for d in ('/Game/Megascans/3D_Assets', '/Game/NewBuildings'):
    for a in reg.get_assets_by_path(d, recursive=True):
        if str(a.asset_class_path.asset_name) == 'Texture2D': chemins.add(str(a.package_name))
ok, rate = 0, []
for p in sorted(chemins):
    nom = p.split('/')[-1]
    if any(os.path.exists(os.path.join(tex, nom + e)) for e in ('.png', '.tga')): continue
    for ext in ('.tga', '.png'):
        t = unreal.AssetExportTask(); t.object = unreal.load_asset(p); t.filename = os.path.join(tex, nom + ext)
        t.automated = True; t.prompt = False; t.replace_identical = True; t.exporter = None
        if unreal.Exporter.run_asset_export_task(t): ok += 1; break
    else: rate.append(p)
print('%d textures exportees en plus' % ok)
if rate: print('rates :', rate)
