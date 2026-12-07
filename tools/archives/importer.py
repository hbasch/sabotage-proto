# Importe les affiches choisies dans tools/archives/selection.csv depuis le dossier Sources
# (Selection_VS/ready pour les textures prêtes, Affiches_1939-1944 pour les originaux), les recadre
# (sans les mires de couleur des scans), les réduit pour le web, et met à jour data/archives.csv.
# Le style (encre, papier, usure) n'est PAS appliqué ici : le jeu le fait, pareil pour toutes les archives.
#
#   python tools/archives/importer.py "C:/Users/.../SF5GASP - Copie/Sources"
#
# Recadrage : « auto » (cherche le bloc de l'affiche sur le fond du scanner) ou « g h d b » en fractions.
import csv, glob, os, re, sys
import numpy as np
from PIL import Image

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
COTE = 1280                     # plus grand côté des images livrées au jeu
COLONNES = ['Name', 'Type', 'Titre', 'Date', 'Source', 'Image', 'Son', 'Usure', 'Ratio', 'Rue', 'Depuis', 'Texte', 'Note', 'Lien']


def plus_longue_suite(on):
    best, i, n = (0, 0), 0, len(on)
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]: j += 1
            if j - i > best[1] - best[0]: best = (i, j)
            i = j
        else: i += 1
    return best


def recadrage_auto(im):
    a = np.asarray(im.convert('RGB')).astype(np.int16); h, w, _ = a.shape
    bord = np.concatenate([a[:3].reshape(-1, 3), a[-3:].reshape(-1, 3), a[:, :3].reshape(-1, 3), a[:, -3:].reshape(-1, 3)])
    fond = np.abs(a - np.median(bord, axis=0)).sum(axis=2) < 36
    lisse = lambda p: np.convolve(p, np.ones(7) / 7, mode='same')
    r0, r1 = plus_longue_suite(lisse((~fond).mean(axis=1)) > 0.55)
    if r1 - r0 < 0.4 * h: r0, r1 = 0, h
    c0, c1 = plus_longue_suite(lisse((~fond[r0:r1]).mean(axis=0)) > 0.55)
    if c1 - c0 < 0.4 * w: c0, c1 = 0, w
    return (c0 + 4, r0 + 4, c1 - 4, r1 - 4)


def main(sources):
    manifeste = {r['fichier'][8:11]: r for r in csv.DictReader(open(os.path.join(sources, 'Affiches_1939-1944', 'manifest_affiches.csv'), encoding='utf-8-sig'), delimiter=';')}
    selection = list(csv.DictReader(open(os.path.join(RACINE, 'tools', 'archives', 'selection.csv'), encoding='utf-8')))
    sortie = os.path.join(RACINE, 'assets-jeu', 'archives'); os.makedirs(sortie, exist_ok=True)
    chemin_csv = os.path.join(RACINE, 'data', 'archives.csv')
    anciennes = list(csv.DictReader(open(chemin_csv, encoding='utf-8')))
    importees = {s['Name'] for s in selection}
    lignes = [{c: l.get(c, '') for c in COLONNES} for l in anciennes if l['Name'] not in importees and not re.fullmatch(r'ARC_A\d{3}', l['Name'])]
    for s in selection:
        n = s['Id']; m = manifeste.get(n, {})
        if s['Original']: fichier = glob.glob(os.path.join(sources, 'Affiches_1939-1944', f'SAB_AFF_{n}_*'))[0]
        else: fichier = glob.glob(os.path.join(sources, 'Selection_VS', 'ready', '*', f'T_Aff_{n}.jpg'))[0]
        im = Image.open(fichier).convert('RGB'); w, h = im.size
        if s['Recadrage'] == 'auto': boite = recadrage_auto(im)
        else: g, t, d, b = map(float, s['Recadrage'].split()); boite = (round(g * w), round(t * h), round(d * w), round(b * h))
        im = im.crop(boite); im.thumbnail((COTE, COTE), Image.LANCZOS)
        nom = s['Name'] + '.jpg'; im.save(os.path.join(sortie, nom), quality=82, optimize=True, progressive=True)
        auteur = m.get('auteur', '').strip()
        source = ' · '.join(x for x in ['Wikimedia Commons', m.get('licence', ''), auteur if 0 < len(auteur) < 60 and 'nknown' not in auteur else ''] if x)
        lignes.append({'Name': s['Name'], 'Type': s['Type'], 'Titre': s['Titre'], 'Date': s['Date'], 'Source': source, 'Image': nom, 'Son': '',
                       'Usure': s['Usure'], 'Ratio': f'{im.width / im.height:.3f}', 'Rue': s['Rue'], 'Depuis': s['Depuis'], 'Texte': '', 'Note': '',
                       'Lien': m.get('page_source', '')})
        print(f"{s['Name']}  {im.width}x{im.height}  {os.path.getsize(os.path.join(sortie, nom)) // 1024} Ko")
    with open(chemin_csv, 'w', encoding='utf-8', newline='') as f:
        e = csv.DictWriter(f, COLONNES, lineterminator='\n'); e.writeheader(); e.writerows(lignes)


if __name__ == '__main__':
    main(sys.argv[1])
