# Convertit les FBX « Complet » de tools/heros/fbx (copiés depuis Sources/Blender_Montmartre_Hero/Export_*/FBX/Presentation)
# en GLB dans assets-jeu/immeubles, via la page web/outils/heros.html dans un navigateur sans écran (serveur vite lancé
# sur le port 5199). Écrit aussi tools/heros/mesures.json (largeur, profondeur, hauteur, triangles).
import base64, glob, json, os, sys
from playwright.sync_api import sync_playwright
RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sortie = os.path.join(RACINE, 'assets-jeu', 'immeubles'); os.makedirs(sortie, exist_ok=True)
mesures = {}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    pg.goto('http://127.0.0.1:5199/outils/heros.html'); pg.wait_for_function('window.pret', timeout=60000)
    for f in sorted(glob.glob(os.path.join(RACINE, 'tools', 'heros', 'fbx', 'SM_HER_*_Complet.fbx'))):
        nom = os.path.basename(f).replace('SM_HER_', '').replace('_Complet.fbx', '')
        r = pg.evaluate('(u) => window.convertir(u)', '/@fs' + f)
        open(os.path.join(sortie, nom + '.glb'), 'wb').write(base64.b64decode(r['b64']))
        mesures[nom] = {k: r[k] for k in ('tris', 'resume', 'min', 'max', 'facadeMin', 'facadeMax')}
        print(nom, int(r['tris']), [round(v, 2) for v in r['min']], [round(v, 2) for v in r['max']], os.path.getsize(os.path.join(sortie, nom + '.glb')) // 1024, 'Ko')
    b.close()
json.dump(mesures, open(os.path.join(RACINE, 'tools', 'heros', 'mesures.json'), 'w'), indent=1)
