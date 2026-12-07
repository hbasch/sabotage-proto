# WEB - exporte les velos assembles (niveaux Li_Bike_01_0X du pack Paris) en GLB, sans cuisson de materiaux.
# Charge chaque petit niveau, exporte, puis recharge la carte de depart. Ne sauve rien.
import unreal, os
SORTIE = os.path.join(unreal.Paths.project_saved_dir(), 'ExportWeb', 'glb')
les = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
eas = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
depart = unreal.EditorLevelLibrary.get_editor_world().get_path_name().split('.')[0]
o = unreal.GLTFExportOptions()
o.set_editor_property('bake_material_inputs', unreal.GLTFMaterialBakeMode.DISABLED)
o.set_editor_property('export_vertex_colors', False)
o.set_editor_property('include_copyright_notice', False)
for n in ('01', '02', '03', '04'):
    niveau = '/Game/Paris/Environment/Bike_01/PackedActors/Li_Bike_01_' + n
    if not les.load_level(niveau): print('pas charge', niveau); continue
    acteurs = [a for a in eas.get_all_level_actors() if isinstance(a, unreal.StaticMeshActor)]
    print(n, sorted(a.static_mesh_component.static_mesh.get_name() for a in acteurs if a.static_mesh_component.static_mesh))
    monde = unreal.EditorLevelLibrary.get_editor_world()
    unreal.GLTFExporter.export_to_gltf(monde, os.path.join(SORTIE, 'Li_Bike_01_%s.glb' % n), o, set(acteurs))
les.load_level(depart)
print('retour', depart)
