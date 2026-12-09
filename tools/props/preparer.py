"""Prépare les props exportés d'Unreal (tools/props/LISEZMOI.md) pour le proto.

Entrée : le dossier ExportWeb d'Unreal (manifeste.json, glb/, tex_web/).
Sortie : assets-jeu/props/ (GLB + tex/ + materiaux.json).
Usage : python3 -I tools/props/preparer.py <ExportWeb> [--tous]
Sans --tous, seuls les modèles cités dans data/props.csv sont copiés.
"""
import csv, json, os, shutil, sys
import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.normpath(os.path.join(ICI, '..', '..'))
SORTIE = os.path.join(RACINE, 'assets-jeu', 'props')


def lin_srgb(c):
    c = np.clip(np.asarray(c, float), 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def lire(src, nom):
    for ext in ('.png', '.jpg'):
        p = os.path.join(src, 'tex_web', nom + ext)
        if os.path.exists(p):
            return Image.open(p)
    return None


def ecrire(im, nom, cote):
    os.makedirs(os.path.join(SORTIE, 'tex'), exist_ok=True)
    if max(im.size) > cote:
        k = cote / max(im.size)
        im = im.resize((round(im.size[0] * k), round(im.size[1] * k)), Image.LANCZOS)
    if im.mode == 'RGBA':
        im.save(os.path.join(SORTIE, 'tex', nom + '.png'), optimize=True)
        return nom + '.png'
    im.convert('RGB').save(os.path.join(SORTIE, 'tex', nom + '.jpg'), quality=85, optimize=True)
    return nom + '.jpg'


def materiau(src, s, cote):
    """Traduit une Material Instance d'Unreal en paramètres MeshStandardMaterial."""
    p, t, v, sc = s['parent'], {k.strip(): x for k, x in s['tex'].items()}, s['vec'], s['scal']   # noms de paramètres parfois suivis d'une espace (« Albedo  »)
    m = {'rugosite': 0.7, 'metal': 0.0}
    base = t.get('Albedo') or t.get('albedo') or t.get('Diffuse') or t.get('DiffuseColorMap')
    normale = t.get('NormalMap') or t.get('normal') or t.get('Normal')
    orm = t.get('MRA') or t.get('SRMH')
    clair = sc.get('AlbedoBrightness', sc.get('brightness', 1.0))
    if 'Interiors' in p:                                        # faux intérieur derrière la vitre (pack Paris) : vitre sombre
        return {'couleur': '#2a3036', 'rugosite': 0.12, 'metal': 0.3}
    if 'Glass' in p or 'Translucent' in p:
        m.update(transparent=True, opacite=0.35 if 'Glass' in p else 0.55, rugosite=0.08, role='verre')
        if p.endswith('Translucent') and base:
            m['base'] = ecrire(lire(src, base).convert('RGB'), base, 512)
        else:
            m['couleur'] = '#9aa3a0'
        return m
    if p in ('M_MTM_Simple', 'M_MTM_Mur', 'M_HER_Peint'):       # kit Montmartre et éléments « Hero » (SF5GASP) : teinte unie en paramètre
        c = v.get('Teinte', [0.8, 0.8, 0.8])[:3]
        r = {'couleur': '#%02x%02x%02x' % tuple(int(x * 255) for x in lin_srgb(c)),
             'rugosite': float(sc.get('Rugosite', 0.9)), 'metal': float(sc.get('Metal', 0.0))}
        alb = t.get('Albedo')
        if alb and alb != 'WhiteSquareTexture' and 'Recadrage' not in v and lire(src, alb) is not None:   # Recadrage : bout de texture, on garde la teinte
            r['base'] = ecrire(lire(src, alb).convert('RGB'), alb, 512); r['couleur'] = '#ffffff'
        return r
    if p == 'M_HER_Masque':                                     # dentelle des brise-bise, affiche peinte : texture à transparence
        tc = t.get('Tex_Couleur'); r = {'rugosite': float(sc.get('Rugosite', 0.9)), 'metal': 0.0, 'decoupe': True}
        if tc and lire(src, tc) is not None: r['base'] = ecrire(lire(src, tc), tc, 512)
        return r
    if p.startswith('mi_ColumnAdvertising') or s['mi'].endswith('_motion'):
        return {'role': 'affiche', 'rugosite': 0.9, 'metal': 0, 'couleur': '#9d937c'}  # papier passé entre les affiches
    if not t and p.startswith('FBXLegacy'):
        c = v.get('DiffuseColor', [0.5, 0.5, 0.5])[:3]
        m['couleur'] = '#%02x%02x%02x' % tuple(int(x * 255) for x in lin_srgb(c))
        m['rugosite'] = 0.35 if sc.get('Shininess', 0) > 40 else 0.6
        m['metal'] = 0.8 if s['mi'] == 'M_Acier' else 0.0
        return m
    if not t:
        return {'garder': True}
    if base:
        im = lire(src, base)
        if im is not None:
            a = np.asarray(im.convert('RGB')).astype(float) / 255
            masque = t.get('AlbedoColorMaskTexture')
            if masque and 'AlbedoColor' in v:
                k = np.asarray(lire(src, masque).convert('L').resize(im.size)).astype(float)[..., None] / 255
                a = a * (1 - k + k * lin_srgb(v['AlbedoColor'][:3]) * 1.6)
            if 'Desaturation' in sc:
                g = a.mean(-1, keepdims=True); a = a + (g - a) * sc['Desaturation']
            a = np.clip(a * clair, 0, 1)
            sortie = Image.fromarray((a * 255).astype(np.uint8))
            if im.mode == 'RGBA' and 'Opacity' not in ''.join(t) and np.asarray(im)[..., 3].min() < 128 and p.endswith('RMA'):
                sortie = Image.merge('RGBA', (*sortie.split(), im.getchannel('A').resize(sortie.size)))
                m['decoupe'] = True
            if t.get('OpacityMask') and im.mode == 'RGBA':
                sortie = Image.merge('RGBA', (*sortie.split(), im.getchannel('A').resize(sortie.size)))
                m['decoupe'] = True
            m['base'] = ecrire(sortie, base + ('' if clair == 1 and 'AlbedoColor' not in v else '_t'), cote)
    if normale and lire(src, normale) is not None:
        m['normale'] = ecrire(lire(src, normale).convert('RGB'), normale, cote)
    if p.endswith('RMA') and t.get('MasksRMA'):
        r, g, b = lire(src, t['MasksRMA']).convert('RGB').split()  # R rugosité, G métal, B occlusion
        m['orm'] = ecrire(Image.merge('RGB', (b, r, g)), t['MasksRMA'] + '_orm', 512)
        m['rugosite'], m['metal'] = 1.0, 1.0
    elif orm and lire(src, orm) is not None:
        m['orm'] = ecrire(lire(src, orm).convert('RGB'), orm, 512)
        m['rugosite'] = float(min(1.0, max(0.35, sc.get('roughness', sc.get('Roughness', 1.0)) * (2 if 'Roughness' in sc else 1))))
        m['metal'] = float(min(1.0, sc.get('metallic', 1.0)))
    elif t.get('ShininessMap') and lire(src, t['ShininessMap']) is not None:
        r = lire(src, t['ShininessMap']).convert('L')
        m['orm'] = ecrire(Image.merge('RGB', (Image.new('L', r.size, 255), r, Image.new('L', r.size, 0))), t['ShininessMap'] + '_orm', 512)
        m['rugosite'], m['metal'] = 1.0, 0.0
    else:
        lo, hi = sc.get('RoughnessMin', 0.45), sc.get('RoughnessMax', 0.85)
        m['rugosite'] = round(float(np.clip((lo + hi) / 2 * (0.6 + 0.5 * sc.get('RoughnessBrightness', 1)), 0.25, 1)), 2)
    if 'Emissive' in p or s['mi'].startswith('MI_Emissive'):
        c = v.get('Emissive Color', v.get('ColorEmissive', [1, 0.7, 0.35]))[:3]
        c = np.asarray(c) / max(c)
        m['emissif'] = '#%02x%02x%02x' % tuple(int(x * 255) for x in lin_srgb(c))
        if t.get('EmissiveMask'):
            m['masque_emissif'] = ecrire(lire(src, t['EmissiveMask']).convert('RGB'), t['EmissiveMask'] + '_e', 256)
    return m


def main():
    src = sys.argv[1]
    tous = '--tous' in sys.argv
    manif = json.load(open(os.path.join(src, 'manifeste.json')))
    voulus = set(manif) if tous else {l['Fichier'] for l in csv.DictReader(open(os.path.join(RACINE, 'data', 'props.csv'), encoding='utf-8'))}
    os.makedirs(SORTIE, exist_ok=True)
    # On complète materiaux.json (plusieurs exports : Sabotage_VS, Sabotage_V2, SF5GASP) au lieu de l'écraser.
    f = os.path.join(SORTIE, 'materiaux.json')
    ancien = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {'materiaux': {}, 'modeles': {}}
    mats, modeles = ancien['materiaux'], ancien['modeles']
    for nom, info in sorted(manif.items()):
        if nom not in voulus:
            continue
        b = np.subtract(info['max'], info['min']) / 100
        cote = 1024 if max(b) > 0.9 else 512
        for s in info['slots']:                                  # recalculé à chaque passage (les règles de traduction évoluent)
            mats[s['mi']] = materiau(src, s, cote)
        shutil.copy(os.path.join(src, 'glb', nom + '.glb'), os.path.join(SORTIE, nom + '.glb'))
        modeles[nom] = {'chemin': info['chemin'], 'taille_m': [round(x, 2) for x in b]}
    # Matériaux donnés à la main (textures dans le graphe Unreal, pas en paramètres) : tools/props/materiaux_manuels.json
    manuels = json.load(open(os.path.join(ICI, 'materiaux_manuels.json'), encoding='utf-8'))
    for mi, t in manuels.items():
        if 'teinte' in t and not mi.startswith('_'):           # textures d'Unreal gardées, multipliées par une teinte
            if mi in mats: mats[mi]['couleur'] = t['teinte']
            continue
        if 'couleur' in t and not mi.startswith('_'):          # simple peinture unie
            mats[mi] = {'couleur': t['couleur'], 'rugosite': t.get('rugosite', 0.7), 'metal': 0.0}; continue
        if mi.startswith('_') or lire(src, t['base']) is None:
            continue
        m = {'base': ecrire(lire(src, t['base']).convert('RGB'), t['base'], 1024), 'rugosite': 1.0, 'metal': 1.0}
        if t.get('normale') and lire(src, t['normale']) is not None:
            m['normale'] = ecrire(lire(src, t['normale']).convert('RGB'), t['normale'], 1024)
        g = lambda k, d: lire(src, t[k]).convert('L').resize((512, 512)) if t.get(k) and lire(src, t[k]) is not None else Image.new('L', (512, 512), d)
        m['orm'] = ecrire(Image.merge('RGB', (g('ao', 255), g('rugosite', 200), g('metal', 0))), mi + '_orm', 512)
        mats[mi] = m
    json.dump({'materiaux': mats, 'modeles': modeles}, open(os.path.join(SORTIE, 'materiaux.json'), 'w'), indent=1, ensure_ascii=False)
    print(len(modeles), 'modèles,', len(mats), 'matériaux')


main()
