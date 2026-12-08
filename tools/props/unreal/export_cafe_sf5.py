# WEB - export du mobilier de SF5GASP pour le proto navigateur (Saved/ExportWeb).
# A lancer dans l'editeur SF5GASP, avec le niveau du cafe ouvert : Output Log > Python :
#   exec(open(r"C:\Users\hadri\Documents\SF5GASP - Copie\Saved\Claude\export_cafe_sf5.py", encoding="utf-8").read())
# 1. Releve, dans le niveau ouvert, chaque objet pose (StaticMesh, y compris dans les Blueprints et les instances) :
#    nom, mesh, position, rotation, echelle -> Saved/ExportWeb/placements_niveau.json
# 2. Exporte en GLB (sans cuisson de materiaux) chaque mesh d'interieur trouve, plus le mobilier OldWest
#    (tables, lits, poele...), et les textures de leurs Material Instances (meme format que export_devantures).
# Ne modifie aucun asset. Reprend ou il s'est arrete.
import unreal, os, json

SORTIE = os.path.join(unreal.Paths.project_saved_dir(), 'ExportWeb', 'glb')
os.makedirs(SORTIE, exist_ok=True)
DOSSIER_TEX = os.path.join(SORTIE, '..', 'tex'); os.makedirs(DOSSIER_TEX, exist_ok=True)
# Dossiers dont on garde les meshes (mobilier et objets d'interieur), le reste du niveau (facades, sol) est ignore
GARDER = ('/Game/Paris/Environment/Restaurant', '/Game/OldWest', '/Game/Sabotage/', '/Game/_SABOTAGE_MAIN_FOLDER',
          '/Game/Room_Assets', '/Game/1940Office', '/Game/HeroAssets', '/Game/GLB', '/Game/StreetAssets', '/Game/EF_',
          '/Game/Megascans/3D_Assets', '/Game/Fab', '/Game/MC_Seated_Pack', '/Game/LevelPrototyping', '/Game/SM_')

# 1. Releve du niveau
placements, meshes = [], set()
sub = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
for act in sub.get_all_level_actors():
    for comp in act.get_components_by_class(unreal.StaticMeshComponent):
        m = comp.get_editor_property('static_mesh')
        if not m: continue
        chemin = m.get_path_name().split('.')[0]
        transfos = []
        if isinstance(comp, unreal.InstancedStaticMeshComponent):
            for i in range(comp.get_instance_count()):
                transfos.append(comp.get_instance_transform(i, True))
        else:
            transfos.append(comp.get_world_transform())
        for t in transfos:
            r = t.rotation.rotator()
            placements.append({'acteur': act.get_actor_label(), 'mesh': chemin,
                               'pos': [round(t.translation.x, 1), round(t.translation.y, 1), round(t.translation.z, 1)],
                               'rot': [round(r.roll, 2), round(r.pitch, 2), round(r.yaw, 2)],
                               'ech': [round(t.scale3d.x, 3), round(t.scale3d.y, 3), round(t.scale3d.z, 3)]})
        if chemin.startswith(GARDER): meshes.add(chemin)
niveau = unreal.EditorLevelLibrary.get_editor_world().get_path_name()
with open(os.path.join(SORTIE, '..', 'placements_niveau.json'), 'w') as f:
    json.dump({'niveau': niveau, 'placements': placements}, f, indent=0)
print(len(placements), 'objets releves dans', niveau)

# Mobilier OldWest en plus (tables en bois, lits, poele, tapis, rideaux)
reg = unreal.AssetRegistryHelpers.get_asset_registry()
for a in reg.get_assets_by_path('/Game/OldWest', recursive=True):
    if str(a.asset_class_path.asset_name) == 'StaticMesh': meshes.add(str(a.package_name))
SELECTION = sorted(meshes)
print(len(SELECTION), 'meshes a exporter')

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

MANIFESTE = os.path.join(SORTIE, '..', 'manifeste.json')
manif = json.load(open(MANIFESTE)) if os.path.exists(MANIFESTE) else {}
textures, ok, rate = set(), 0, []
for chemin in SELECTION:
    m = unreal.load_asset(chemin)
    if not isinstance(m, unreal.StaticMesh):
        rate.append(chemin); continue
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
    tache.exporter = None
    if unreal.Exporter.run_asset_export_task(tache): nt += 1
    else: print('texture non exportee :', p)
print('FINI : %d GLB, %d textures exportees' % (ok, nt))
if rate: print('rates :', rate)
