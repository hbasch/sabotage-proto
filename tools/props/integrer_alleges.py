"""Intègre des GLB allégés (alleger_glb.py, côté PC) : copie les GLB et leurs textures dans assets-jeu/props et ajoute
leurs matériaux à materiaux.json. glTF range rugosité et métal dans G et B : on met l'occlusion (R) à blanc.
Usage : python3 -I tools/props/integrer_alleges.py <dossier allégé>"""
import json, os, shutil, sys
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(ICI, '..', '..', 'assets-jeu', 'props')
src = sys.argv[1]; os.makedirs(os.path.join(SORTIE, 'tex'), exist_ok=True)
carte = json.load(open(os.path.join(src, 'materiaux_glb.json')))
f = os.path.join(SORTIE, 'materiaux.json'); d = json.load(open(f, encoding='utf-8'))
for mi, e in carte.items():
    m = {'rugosite': 0.9, 'metal': 0.0}
    for cle, champ in (('base', 'base'), ('normale', 'normale')):
        if e.get(cle):
            shutil.copy(os.path.join(src, 'tex_web', e[cle] + '.jpg'), os.path.join(SORTIE, 'tex')); m[champ] = e[cle] + '.jpg'
    if e.get('mr'):
        r, g, b = Image.open(os.path.join(src, 'tex_web', e['mr'] + '.jpg')).convert('RGB').resize((512, 512)).split()
        Image.merge('RGB', (Image.new('L', r.size, 255), g, b)).save(os.path.join(SORTIE, 'tex', e['mr'] + '_orm.jpg'), quality=85)
        m.update(orm=e['mr'] + '_orm.jpg', rugosite=1.0, metal=1.0)
    if mi == 'glass': m.update(transparent=True, opacite=0.6, rugosite=0.1, role='verre')
    d['materiaux'][mi] = m
for g in os.listdir(os.path.join(src, 'glb')):
    shutil.copy(os.path.join(src, 'glb', g), SORTIE); d['modeles'][g[:-4]] = {'chemin': 'allégé (SF5GASP)', 'taille_m': []}
json.dump(d, open(f, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print(len(carte), 'matériaux,', len(os.listdir(os.path.join(src, 'glb'))), 'modèles')
