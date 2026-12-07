# WEB - exporte une selection de StaticMesh en GLB pour le proto navigateur (Saved/ExportWeb/glb).
# Ne modifie aucun asset. Cuisson des materiaux desactivee (elle plante l'editeur) :
# geometrie en GLB + textures des Material Instances en PNG + manifeste.json, le proto recolle le tout.
import unreal, os
SORTIE = os.path.join(unreal.Paths.project_saved_dir(), 'ExportWeb', 'glb')
P, R, S = '/Game/Paris/Environment/', '/Game/Paris/Environment/Restaurant/', '/Game/ParisStreet/Meshes/'
SELECTION = [
    P + 'Bike_01/sm_Bike_01_01', P + 'StreetLamp_02/sm_StreetLamp_02_01', P + 'StreetLamp_02/sm_StreetLamp_02_02',
    P + 'StreetLamp_03/sm_StreetLamp_03_01', P + 'ColumnAdvertising_01/sm_ColumnAdvertising_01_01',
    P + 'Bollard_01/sm_Bollard_01_01', P + 'Manhole_01/sm_Manhole_01_01', P + 'TreeGrate_01/sm_TreeGrate_01_01',
    P + 'WindowUmbrella_01/sm_WindowUmbrella_01_01', P + 'WindowUmbrella_01/sm_WindowUmbrella_01_02',
    P + 'WindowUmbrella_02/sm_WindowUmbrella_02_01', P + 'Stand_01/sm_Stand_01_01',
    P + 'Baguette_01/sm_Baguette_01_01', P + 'BakeryBasket_01/sm_BakeryBasket_01_01',
    R + 'WickerChair_01/sm_WickerChair_01_01', R + 'Table_01/sm_Table_01_01', R + 'Table_01/sm_Table_01_02',
    R + 'SteelBarrel_01/sm_SteelBarrel_01_01', R + 'WoodenBox_01/sm_WoodenBox_01_01', R + 'Caisse_01/sm_Caisse_01_01',
    R + 'CoffeeMachine_01/sm_CoffeeMachine_01_01', R + 'LampHanging_01/sm_LampHanging_01_01',
    R + 'Bottle_01/sm_Bottle_01_02', R + 'DishGlass_01/sm_DishGlass_01_01', R + 'BeverageTap_01/sm_BeverageTap_01_01',
    R + 'Counter_01/sm_Counter_01_01', R + 'Chest_01/sm_Chest_01_01', R + 'Trolley_01/sm_Trolley_01_01',
    S + 'SM_Bench', S + 'SM_Lamp', S + 'SM_Lanterna', S + 'SM_LanternaDaMuro', S + 'SM_ChalkBoard', S + 'SM_Basket',
    S + 'SM_Saracinesca', S + 'SM_TendaBoulangerie', S + 'SM_CycleRack', S + 'SM_Hydrant', S + 'SM_Pole',
    S + 'SM_Chair', S + 'SM_CoffeTable', S + 'SM_Bread',
    '/Game/PA_UrbanCity/StaticMeshes/SM_Cart_01', '/Game/PA_UrbanCity/StaticMeshes/SM_Cart_02',
    '/Game/PA_UrbanCity/StaticMeshes/SM_PaperBox_01', '/Game/PA_UrbanCity/StaticMeshes/SM_ToolBox_Pos01',
    '/Game/PA_UrbanCity/StaticMeshes/SM_Wrench_01', '/Game/PA_UrbanCity/StaticMeshes/SM_OldDesk',
    '/Game/LAgent/Props/SM_Caisse', '/Game/LAgent/Props/SM_ChaiseCuisine',
    '/Game/LAgent/Props/PH/wooden_bookshelf_worn/SM_wooden_bookshelf_worn',
    '/Game/LAgent/Props/PH/ladder_sectioned_01/SM_ladder_sectioned_01',
    '/Game/LAgent/Props/PH/wooden_display_shelves_01/SM_wooden_display_shelves_01',
]
SELECTION = globals().get('SELECTION_WEB', SELECTION)


import json

def options():
    o = unreal.GLTFExportOptions()
    o.set_editor_property('bake_material_inputs', unreal.GLTFMaterialBakeMode.DISABLED)
    o.set_editor_property('export_vertex_colors', False)
    o.set_editor_property('include_copyright_notice', False)
    o.set_editor_property('export_proxy_materials', False)
    return o

def parent_racine(mi):
    while isinstance(mi, unreal.MaterialInstance):
        mi = mi.get_editor_property('parent')
    return mi.get_name() if mi else ''

def params(mi):
    t, v, s = {}, {}, {}
    while isinstance(mi, unreal.MaterialInstance):
        for p in mi.get_editor_property('texture_parameter_values'):
            n = str(p.parameter_info.name)
            if n not in t and p.parameter_value: t[n] = p.parameter_value.get_path_name().split('.')[0]
        for p in mi.get_editor_property('vector_parameter_values'):
            n = str(p.parameter_info.name); c = p.parameter_value
            if n not in v: v[n] = [round(c.r, 4), round(c.g, 4), round(c.b, 4), round(c.a, 4)]
        for p in mi.get_editor_property('scalar_parameter_values'):
            n = str(p.parameter_info.name)
            if n not in s: s[n] = round(p.parameter_value, 4)
        mi = mi.get_editor_property('parent')
    return t, v, s

DOSSIER_TEX = os.path.join(SORTIE, '..', 'tex')
os.makedirs(SORTIE, exist_ok=True); os.makedirs(DOSSIER_TEX, exist_ok=True)
MANIFESTE = os.path.join(SORTIE, '..', 'manifeste.json')
manif = json.load(open(MANIFESTE)) if os.path.exists(MANIFESTE) else {}
textures, ok, rate = set(), 0, []
for chemin in SELECTION:
    m = unreal.load_asset(chemin)
    if not m:
        rate.append(chemin + ' (introuvable)'); continue
    nom = chemin.split('/')[-1]
    f = os.path.join(SORTIE, nom + '.glb')
    if not os.path.exists(f):
        unreal.GLTFExporter.export_to_gltf(m, f, options(), set())
    if os.path.exists(f): ok += 1
    else: rate.append(chemin)
    slots = []
    for s in m.static_materials:
        mi = s.material_interface
        t, v, sc = params(mi) if mi else ({}, {}, {})
        textures.update(t.values())
        slots.append({'slot': str(s.material_slot_name), 'mi': mi.get_name() if mi else '', 'parent': parent_racine(mi) if mi else '',
                      'tex': {k: p.split('/')[-1] for k, p in t.items()}, 'vec': v, 'scal': sc})
    b = m.get_bounding_box()
    manif[nom] = {'chemin': chemin, 'slots': slots, 'min': [b.min.x, b.min.y, b.min.z], 'max': [b.max.x, b.max.y, b.max.z]}
with open(MANIFESTE, 'w') as fm: json.dump(manif, fm, indent=1)
nt = 0
for p in sorted(textures):
    dest = os.path.join(DOSSIER_TEX, p.split('/')[-1] + '.png')
    if os.path.exists(dest): continue
    tache = unreal.AssetExportTask()
    tache.object = unreal.load_asset(p); tache.filename = dest
    tache.automated = True; tache.prompt = False; tache.replace_identical = True
    # exporter laisse vide : Unreal choisit celui qui accepte la texture (le PNG force plante sur les formats flottants)
    tache.exporter = None
    if unreal.Exporter.run_asset_export_task(tache): nt += 1
    else: print('texture non exportee :', p)
print('%d GLB, %d textures exportees' % (ok, nt))
if rate: print('rates :', rate)
