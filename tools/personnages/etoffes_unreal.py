"""Étoffes tirées du projet Unreal Sabotage_V2 (CitySampleCrowd : scans Quixel de tissus et motifs de costume).

Les .uasset d'éditeur gardent l'image source compressée en PNG (TSCF_PNG) : on la recopie telle quelle, sans ouvrir
Unreal, puis on la réduit en tuiles 1024 dans tools/personnages/etoffes/ (dossier ignoré par git, comme tex/).
textures.py s'en sert pour retisser les vêtements (couleur × grain du tissu) et écrire une carte de relief par corps.
Usage : python3 -I tools/personnages/etoffes_unreal.py <dossier Content de Sabotage_V2>
Licence : contenu Epic (City Sample, scans Quixel), à vérifier avant diffusion publique.
"""
import os, sys, struct
import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, 'etoffes')
TISSUS = 'CitySampleCrowd/Character/Shared/Materials/Clothing/Textures'
Image.MAX_IMAGE_PIXELS = None

# nom : (fichier .uasset, rôle) ; rôle couleur = clarté en niveaux de gris, normale = relief (stocké BGRA dans Unreal)
ETOFFES = {
    'laine_couleur': ('QuixelFabric/Fabric_Plain_rbeskmp0/rbeskmp_4K_Albedo_Grey', 'couleur'),     # drap de laine fin
    'laine_normale': ('QuixelFabric/Fabric_Plain_rbeskmp0/rbeskmp_4K_Normal', 'normale'),
    'toile_couleur': ('QuixelFabric/Fabric_Plain_scklsip0/scklsip_4K_Albedo_grey_VT', 'couleur'),  # toile de coton
    'toile_normale': ('QuixelFabric/Fabric_Plain_scklsip0/scklsip_4K_Normal_VT', 'normale'),
    'tricot_couleur': ('QuixelFabric/Fabric_GreyFabric_sbkjm1p/sbkjm1p_4K_Albedo_Grey', 'couleur'), # lainage tricoté
    'tricot_normale': ('QuixelFabric/Fabric_GreyFabric_sbkjm1p/sbkjm1p_4K_Normal', 'normale'),
    'tweed_couleur': ('QuixelFabric/Fabric_Furniturefabric_sjfvcgnc/sjfvcgnc_4K_Albedo_Grey_VT', 'couleur'),   # tissage serré, flammé
    'tweed_normale': ('QuixelFabric/Fabric_Furniturefabric_sjfvcgnc/sjfvcgnc_4K_Normal_VT', 'normale'),
    'fenetre': ('Patterns/Array/T_SuitPattern_04', 'motif'),          # carreaux fenêtre de costume
    'ecossais': ('Patterns/Array/T_ShirtPattern_11', 'motif'),        # écossais
    'craie': ('Patterns/Array/T_ShirtPattern_03', 'motif'),           # rayure craie
}


def png_source(chemin):
    """Image source d'un .uasset de texture dont la source est en PNG."""
    b = open(chemin, 'rb').read(); i = 0
    while True:
        i = b.find(b'\x89PNG\r\n\x1a\n', i)
        if i < 0: raise ValueError(f'pas de source PNG : {chemin}')
        if b[i + 12:i + 16] == b'IHDR': break
        i += 8
    j = b.find(b'IEND', i) + 8
    return Image.open(__import__('io').BytesIO(b[i:j]))


def main():
    content = sys.argv[1]; os.makedirs(SORTIE, exist_ok=True)
    for nom, (rel, role) in ETOFFES.items():
        im = png_source(os.path.join(content, TISSUS, rel + '.uasset'))
        a = np.asarray(im).astype(np.float32); a = a / 257 if a.max() > 255 else a
        if role == 'normale': a = a[..., [2, 1, 0]]; a[..., 1] = 255 - a[..., 1]   # BGRA -> RGB, vert DirectX -> OpenGL
        elif a.ndim == 3: a = a[..., :3] @ np.array([0.299, 0.587, 0.114], np.float32)
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        if im.width > 1024: im = im.resize((1024, 1024), Image.LANCZOS)
        im.save(os.path.join(SORTIE, nom + '.png'), optimize=True); print(nom, im.size)


main()
