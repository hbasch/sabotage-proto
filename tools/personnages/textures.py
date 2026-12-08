"""Textures d'époque pour les personnages Rocketbox (licence MIT).

Lit les textures d'origine (TGA 2048) du dépôt Rocketbox, retisse les vêtements (nouvelle étoffe, nouvelle couleur, plis
d'origine conservés) et écrit tools/personnages/tex/*.jpg|png pour convertir.html.
Usage : python3 -I tools/personnages/textures.py <dossier du dépôt Rocketbox> [nom du modèle ...]

Principe : un vêtement est repéré par sa couleur (teinte, saturation, valeur) dans l'atlas, jamais la peau. On garde de
l'original le modelé (plis, coutures, ombres) et on remplace la matière : couleur cible × motif d'étoffe × modelé.
Les motifs sont isotropes (chiné, petits carreaux, pois, fleurettes) : ils restent justes sur les manches, qui sont
couchées dans certains atlas. Le grain et le relief viennent de tissus scannés pris dans Unreal (etoffes_unreal.py) :
laine, toile, tricot, tweed, et les carreaux fenêtre d'un motif de costume. Le relief sort en {code}_body_normal.jpg.
"""
import os, sys, glob
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, 'tex')
ETOFFES = os.path.join(ICI, 'etoffes')     # tissus tirés d'Unreal par etoffes_unreal.py
T = 2048
RELIEF = None                              # carte de relief du corps en cours (None : pas de relief)


def hsv(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1); d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rc = (mx == r) & m; gc = (mx == g) & m & ~rc; bc = m & ~rc & ~gc
    h[rc] = ((g - b)[rc] / d[rc]) % 6; h[gc] = (b - r)[gc] / d[gc] + 2; h[bc] = (r - g)[bc] / d[bc] + 4
    return h * 60, np.where(mx > 0, d / np.maximum(mx, 1e-6), 0), mx


def flou(x, r):
    return np.asarray(Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255


def flou_masque(x, m, r):
    """Flou qui ne mélange que l'intérieur du masque."""
    return flou(x * m, r) / np.maximum(flou(m, r), 1e-3)


def bruit(graine, echelle):
    rng = np.random.default_rng(graine); n = max(4, T // echelle)
    return np.asarray(Image.fromarray((rng.random((n, n)) * 255).astype(np.uint8)).resize((T, T), Image.BICUBIC)).astype(np.float32) / 255


# ---------- Étoffes : facteur de clarté autour de 1 (et teinte d'appoint éventuelle), isotropes
def uni(g=0):
    return 1 + (bruit(g, 2) - 0.5) * 0.10, None

def chine(g=0, force=0.3):                                   # laine chinée, tweed : mouchetis fin
    return 1 + (bruit(g, 1) - 0.5) * force + (bruit(g + 1, 3) - 0.5) * force * 0.6, None

def carreaux(pas=44, force=0.16):                            # petits carreaux (prince-de-galles simplifié)
    y, x = np.mgrid[0:T, 0:T]
    l = ((x % pas) < 3) | ((y % pas) < 3); l2 = (((x + pas // 2) % pas) < 1) | (((y + pas // 2) % pas) < 1)
    return 1 + l * force + l2 * force * 0.5 + (bruit(5, 1) - 0.5) * 0.12, None

def pois(pas=26, rayon=3.2, clair=(0.93, 0.9, 0.82)):         # pois clairs
    y, x = np.mgrid[0:T, 0:T]; d = (y // pas) % 2 * (pas // 2)
    m = (((x + d) % pas - pas / 2) ** 2 + (y % pas - pas / 2) ** 2) < rayon ** 2
    return 1 + (bruit(7, 1) - 0.5) * 0.08, (flou(m.astype(np.float32), 0.7), clair)

def fleurettes(pas=46, clair=(0.92, 0.88, 0.8), coeur=(0.72, 0.36, 0.3)):   # semis de fleurettes (blouse d'intérieur)
    rng = np.random.default_rng(11); y, x = np.mgrid[0:T, 0:T]
    petales = np.zeros((T, T), np.float32); centre = np.zeros((T, T), np.float32)
    for gy in range(0, T, pas):
        for gx in range(0, T, pas):
            cx, cy = gx + rng.integers(6, pas - 6), gy + rng.integers(6, pas - 6); a0 = rng.random() * 6.28
            ys, xs = slice(max(0, cy - 9), min(T, cy + 10)), slice(max(0, cx - 9), min(T, cx + 10))
            dy, dx = y[ys, xs] - cy, x[ys, xs] - cx; r = np.hypot(dx, dy); a = np.arctan2(dy, dx)
            petales[ys, xs] = np.maximum(petales[ys, xs], (r < 4.2 + 2.6 * np.cos(5 * a + a0)).astype(np.float32))
            centre[ys, xs] = np.maximum(centre[ys, xs], (r < 1.9).astype(np.float32))
    return 1 + (bruit(9, 1) - 0.5) * 0.08, [(flou(petales, 0.6), clair), (flou(centre, 0.5), coeur)]

def rayures(pas=18, force=0.14):                             # fines rayures verticales (corps et manches debout seulement)
    x = np.mgrid[0:T, 0:T][1]
    return 1 - ((x % pas) < 2) * force + (bruit(3, 1) - 0.5) * 0.05, None


# ---------- Étoffes scannées (Unreal, CitySampleCrowd) : grain réel du tissu et relief, répétés en tuiles
def _tuile(nom, tuile, graine, mode='L'):
    im = Image.open(os.path.join(ETOFFES, nom + '.png')).convert(mode).resize((tuile, tuile), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255; n = -(-T // tuile)
    a = np.tile(a, (n + 1, n + 1) + ((1,) if a.ndim == 3 else ()))
    dy, dx = np.random.default_rng(graine).integers(0, tuile, 2)
    return a[dy:dy + T, dx:dx + T]

def scan(nom, tuile=384, force=0.12, relief=1.0, graine=0):
    """Tissu scanné `nom` (laine, toile, tricot, tweed) : clarté autour de 1 (écart type `force`) et relief (normales)."""
    l = _tuile(nom + '_couleur', tuile, graine); l = (l - float(l.mean())) / max(float(l.std()), 1e-3)
    n = _tuile(nom + '_normale', tuile, graine, 'RGB') * 2 - 1
    # Le relief scanné (fils) est plus fin qu'un texel : on y ajoute celui du duvet, tiré de la clarté du tissu.
    # Dérivé dans l'espace UV, il reste juste quelle que soit l'orientation des pièces dans l'atlas.
    h = gaussian_filter(l, 1.3); gy, gx = np.gradient(h)
    n = n.copy(); n[..., 0] += -gx * 0.5; n[..., 1] += gy * 0.5; n[..., :2] *= relief
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return np.clip(1 + l * force, 0.4, 1.8), None, n

def releve(etoffe, nom, tuile=384, force=0.06, relief=1.0, graine=0):
    """Garde le dessin d'une étoffe (pois, fleurettes, rayures) et lui donne le grain et le relief d'un tissu scanné."""
    s = scan(nom, tuile, force, relief, graine)
    return etoffe[0] * s[0], etoffe[1], s[2]

def motif(etoffe, nom, tuile, force, graine=0):
    """Ajoute un motif de costume (fenetre, ecossais) : ses lignes éclaircissent l'étoffe."""
    m = _tuile(nom, tuile, graine)
    return (etoffe[0] * (1 + (m - float(m.mean())) * force),) + tuple(etoffe[1:])


def retisser(img, masque, couleur, etoffe, modele=1.0, plancher=0.0):
    """Remplace la matière sous `masque` (0..1). `modele` : part du modelé d'origine conservée."""
    global RELIEF
    lum = img @ np.array([0.299, 0.587, 0.114], np.float32)
    dur = (masque > 0.5).astype(np.float32)
    if dur.sum() < 50: return img
    grand = flou_masque(lum, dur, 60); med = float(np.median(lum[dur > 0.5])) + 1e-4
    ombre = np.clip(grand / med, 0.45, 1.6) ** (0.75 * modele)           # grandes ombres
    detail = np.clip(lum / np.maximum(flou_masque(lum, dur, 7), 0.02), 0.55, 1.6) ** modele   # plis et coutures
    clarte, dessin = etoffe[:2]
    c = np.array(couleur, np.float32) ** 2.2
    neuf = (c[None, None] * (clarte * ombre * detail)[..., None]) ** (1 / 2.2)
    if len(etoffe) > 2:                                                   # relief du tissu, seulement sous le vêtement
        if RELIEF is None: RELIEF = np.zeros((T, T, 3), np.float32) + np.array([0, 0, 1], np.float32)
        b = flou(masque, 1.2)[..., None]; RELIEF = RELIEF * (1 - b) + etoffe[2] * b
    for m, teinte in (dessin if isinstance(dessin, list) else [dessin] if dessin else []):
        neuf = neuf * (1 - m[..., None]) + (np.array(teinte, np.float32)[None, None] * (ombre * detail)[..., None] ** 0.45) * m[..., None]
    neuf = np.maximum(neuf, plancher)
    bord = flou(masque, 1.2)[..., None]
    return img * (1 - bord) + np.clip(neuf, 0, 1) * bord


def nettoyer(m, ouvre=2, ferme=4):
    """Bouche les trous et retire les miettes d'un masque booléen."""
    im = Image.fromarray((m * 255).astype(np.uint8))
    im = im.filter(ImageFilter.MaxFilter(2 * ferme + 1)).filter(ImageFilter.MinFilter(2 * ferme + 1))
    im = im.filter(ImageFilter.MinFilter(2 * ouvre + 1)).filter(ImageFilter.MaxFilter(2 * ouvre + 1))
    return np.asarray(im).astype(np.float32) / 255


def boite(x0, y0, x1, y1):
    """Rectangle en fractions de l'atlas."""
    m = np.zeros((T, T), bool); m[int(y0 * T):int(y1 * T), int(x0 * T):int(x1 * T)] = True; return m


def inpaint(img, trou, autour, r=14):
    """Efface `trou` (inscriptions, galons) en y étalant la couleur du vêtement voisin."""
    t = flou(nettoyer(trou, 0, 3), 1.5) > 0.05
    ok = (autour & ~t).astype(np.float32); out = img.copy()
    for _ in range(3):
        rempl = np.stack([flou_masque(out[..., k], ok, r) for k in range(3)], -1)
        out = np.where(t[..., None], rempl, out); r *= 2
    return out


def colorer_peau(img, masque):
    lum = img @ np.array([0.299, 0.587, 0.114], np.float32); m = float(np.median(lum[masque])) + 1e-4
    l = np.clip(lum / m, 0.3, 1.5)[..., None]
    peau = np.clip(np.array([0.80, 0.60, 0.50], np.float32) * l ** np.array([0.8, 1.0, 1.1], np.float32), 0, 1)
    b = flou(masque.astype(np.float32), 1.5)[..., None]
    return img * (1 - b) + peau * b


# ---------- Recettes : (code, dossier, fonction)
def gardienne(a, h, s, v):
    peau = (h < 40) & (s > 0.22) & (v > 0.45)
    tricot = nettoyer((s < 0.2) & (v > 0.5) & ~((h > 180) & (h < 260) & (s > 0.06) & (v > 0.75)) & ~peau & ~boite(0.3, 0.72, 0.72, 0.9) & ~boite(0.43, 0.36, 0.57, 0.56))
    jupe = nettoyer((h > 170) & (h < 250) & (v < 0.6) & (v > 0.06) & (s > 0.12))
    a = retisser(a, tricot, (0.40, 0.44, 0.50), releve(uni(1), 'tricot', 512, 0.05, 0.6, 1), 1.0)   # gilet de laine gris-bleu, mailles d'origine
    return retisser(a, jupe, (0.17, 0.15, 0.15), scan('laine', 384, 0.14, 1.0, 2), 0.6)   # jupe de lainage noir, sans délavé de jean

def voisine(a, h, s, v):
    peau = (h < 40) & (s > 0.3) & (v > 0.55)
    bottes = boite(0, 0.84, 0.3, 1) | boite(0.7, 0.84, 1, 1) | boite(0.1, 0, 0.32, 0.25) | boite(0.68, 0, 0.9, 0.25)
    ceinture = boite(0.0, 0.26, 0.32, 0.4) | boite(0.68, 0.26, 1, 0.4)
    robe = nettoyer((v > 0.05) & (v < 0.5) & ~peau & ~bottes & ~ceinture)
    a = retisser(a, robe, (0.36, 0.43, 0.54), releve(fleurettes(), 'toile', 320, 0.05, 0.8, 3), 0.75)   # blouse d'intérieur bleue à fleurettes
    return retisser(a, nettoyer(ceinture & (v > 0.03)), (0.14, 0.16, 0.24), uni(3), 0.25)   # ceinture de tissu marine, sans clous

def cliente(a, h, s, v):
    chemisier = nettoyer((h > 200) & (h < 260) & (s > 0.2) & (v > 0.12))
    jupe = nettoyer((v < 0.13) & (v > 0.015) & boite(0, 0.5, 1, 0.74) & ~chemisier.astype(bool))
    a = retisser(a, chemisier, (0.80, 0.75, 0.64), releve(pois(26, 3.0, (0.2, 0.22, 0.35)), 'toile', 256, 0.04, 0.6, 4), 1.0)   # chemisier crème à pois marine
    return retisser(a, jupe, (0.16, 0.17, 0.24), scan('laine', 384, 0.14, 1.0, 4), 1.0, 0.02)   # jupe de lainage marine

def mme_minot(a, h, s, v):
    peau = (h < 30) & (s > 0.3) & (v > 0.6)
    tailleur = nettoyer((h < 50) & (s > 0.08) & (s < 0.45) & (v > 0.18) & (v < 0.7) & ~peau & ~boite(0, 0.74, 1, 1) & ~boite(0, 0, 0.3, 0.22) & ~boite(0.7, 0, 1, 0.22))
    return retisser(a, tailleur, (0.36, 0.27, 0.29), scan('tweed', 384, 0.16, 1.0, 6), 1.0)   # tailleur de tweed prune

def marcel(a, h, s, v):
    chemise = nettoyer((s < 0.12) & (v > 0.45))
    pantalon = nettoyer((v < 0.2) & (v > 0.012) & boite(0, 0, 1, 0.46) & ~chemise.astype(bool))
    a = retisser(a, chemise, (0.86, 0.85, 0.80), releve(rayures(20, 0.2), 'toile', 256, 0.04, 0.6, 7), 1.0)   # chemise blanche à fines rayures grises
    return retisser(a, pantalon, (0.13, 0.13, 0.14), scan('laine', 384, 0.14, 1.0, 8), 1.0, 0.015)   # pantalon de drap noir

def emile(a, h, s, v):
    pantalon = nettoyer((v < 0.3) & (v > 0.02) & boite(0, 0, 1, 0.42) & ~boite(0.4, 0.04, 0.9, 0.42).__and__((s > 0.2) & (v > 0.4)))
    return retisser(a, pantalon, (0.27, 0.21, 0.15), scan('tweed', 448, 0.16, 1.2, 10), 1.0, 0.02)   # pantalon de gros drap brun ; le chandail reste

def eduardo(a, h, s, v):
    jean = nettoyer((h > 170) & (h < 250) & (s > 0.1) & (v > 0.05) & boite(0, 0, 1, 0.46), 1, 10)
    chemise = nettoyer((h < 30) & (s > 0.35) & (v > 0.15) & (v < 0.75) & boite(0.2, 0.0, 0.8, 0.86))
    veste = nettoyer((s < 0.14) & (v > 0.12) & (v < 0.6) & boite(0, 0.02, 1, 0.84))
    a = retisser(a, jean, (0.19, 0.18, 0.17), scan('toile', 448, 0.14, 1.0, 12), 0.5, 0.02)   # pantalon de travail gris, plus de jean
    hh, ss, vv = hsv(a); reste = (boite(0, 0, 0.3, 0.46) | boite(0.7, 0, 1, 0.46)) & (hh > 170) & (hh < 260) & (ss > 0.12)
    a = np.where(reste[..., None], (a @ np.array([0.3, 0.59, 0.11], np.float32))[..., None] * np.array([1.0, 0.96, 0.92], np.float32), a)   # dernières traces de bleu
    a = retisser(a, chemise, (0.62, 0.64, 0.62), scan('toile', 256, 0.06, 0.7, 13), 1.0)   # chemise grise sans col
    return retisser(a, veste, (0.17, 0.25, 0.38), scan('toile', 448, 0.14, 1.2, 14), 1.0)   # bleu de travail

def blum(a, h, s, v):
    chemise = nettoyer((flou(v, 14) > 0.3) & (s < 0.22) & ~((h < 30) & (s > 0.2)) & ~boite(0, 0.86, 1, 1) & ~boite(0.26, 0, 0.74, 0.47), 3, 8)   # sans le dos satiné du gilet
    a = retisser(a, chemise, (0.80, 0.78, 0.72), scan('toile', 256, 0.04, 0.6, 15), 1.0)   # chemise blanc cassé ; gilet et pantalon d'origine
    return a

def m_minot(a, h, s, v):
    cravate = nettoyer((a[..., 1] > a[..., 0] + 0.05) & (a[..., 2] > a[..., 0] + 0.03) & (v > 0.25) & boite(0.3, 0.84, 0.65, 1), 0, 6)
    a = retisser(a, cravate, (0.40, 0.12, 0.15), uni(16), 0.5)                    # cravate bordeaux unie
    costume = nettoyer((v < 0.24) & (v > 0.012) & (s < 0.3) & ~boite(0, 0.86, 1, 1))
    return retisser(a, costume, (0.16, 0.16, 0.18), motif(scan('laine', 384, 0.12, 1.0, 16), 'fenetre', 160, 0.22, 16), 1.0, 0.015)   # costume gris fer à carreaux fenêtre

def habitue_1(a, h, s, v):
    jaune = nettoyer((h > 35) & (h < 60) & (s > 0.5) & (v > 0.4))
    gants = (h > 55) & (h < 120) & (s > 0.08) & (v > 0.3) & boite(0, 0.78, 1, 1)
    a = retisser(a, jaune, (0.22, 0.15, 0.10), uni(17), 1.0)                      # bottes et revers de cuir brun (plus de caoutchouc jaune)
    return colorer_peau(a, nettoyer(gants) > 0.5)                                 # mains nues

def habitue_2(a, h, s, v):
    chemise = nettoyer((h > 250) & (h < 320) & (s > 0.15) & (v > 0.25))
    costume = nettoyer((v < 0.3) & (v > 0.012) & ~((h < 30) & (s > 0.3) & (v > 0.4)) & ~boite(0, 0.84, 1, 1))
    a = retisser(a, chemise, (0.82, 0.80, 0.74), scan('toile', 256, 0.04, 0.6, 18), 1.0)   # chemise blanche
    return retisser(a, costume, (0.24, 0.19, 0.14), scan('tweed', 384, 0.18, 1.2, 19), 0.9, 0.015)   # costume de tweed brun

def soldat(a, h, s, v):
    peau = (h < 40) & (s > 0.25) & (v > 0.4)
    blanc = (v > 0.55) & (s < 0.12) & ~boite(0.4, 0.36, 0.6, 0.5)                 # inscriptions POLICE, galons, bandes
    gris = (v > 0.25) & (s < 0.12) & boite(0, 0.38, 1, 0.52)                      # col et bas de chemise gris
    tenue = (v < 0.3) & ~peau
    a = inpaint(a, blanc | boite(0.8, 0.52, 0.9, 0.6) & (v > 0.3), tenue & ~blanc)
    hh, ss, vv = hsv(a)
    drap = nettoyer(((vv < 0.33) & ~((hh < 40) & (ss > 0.25) & (vv > 0.4))) & ~boite(0, 0.86, 1, 1), 2, 5)
    a = retisser(a, drap, (0.33, 0.35, 0.30), scan('laine', 384, 0.12, 1.0, 20), 1.0, 0.03)   # drap feldgrau (gris vert, pas vert)
    return retisser(a, nettoyer(gris & ~blanc), (0.16, 0.21, 0.18), scan('laine', 384, 0.10, 1.0, 21), 1.0)   # col vert bouteille


def tete_m_minot(a, h, s, v):
    return retisser(a, nettoyer((h > 140) & (h < 200) & (s > 0.12) & (v > 0.2), 1, 5), (0.40, 0.12, 0.15), uni(16), 1.0)   # cravate bordeaux

TETES = {}
CARTES = {}

RECETTES = {
    'Female_Adult_02': ('f002', 'Adults', gardienne), 'Female_Adult_11': ('f011', 'Adults', voisine), 'Female_Adult_15': ('f018', 'Adults', cliente),
    'Business_Female_03': ('f016', 'Professions', mme_minot), 'Business_Male_06': ('m025', 'Professions', marcel), 'Male_Adult_02': ('m003', 'Adults', emile),
    'Male_Adult_07': ('m013', 'Adults', eduardo), 'Business_Male_04': ('m015', 'Professions', blum), 'Business_Male_03': ('m020', 'Professions', m_minot),
    'Gardener_Male_01': ('m106', 'Professions', habitue_1), 'Business_Male_05': ('m016', 'Professions', habitue_2), 'Police_Male_03': ('m172', 'Professions', soldat),
}


def main():
    global RELIEF
    depot = sys.argv[1]; voulus = sys.argv[2:] or list(RECETTES)
    os.makedirs(SORTIE, exist_ok=True)
    for nom in voulus:
        code, dossier, recette = RECETTES[nom]; RELIEF = None
        tx = os.path.join(depot, 'Assets', 'Avatars', dossier, nom, 'Textures')
        a = np.asarray(Image.open(os.path.join(tx, f'{code}_body_color.tga')).convert('RGB').resize((T, T), Image.LANCZOS)).astype(np.float32) / 255
        Image.fromarray((a * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(os.path.join(SORTIE, f'_avant_{nom}.jpg'), quality=85)
        b = np.clip(recette(a, *hsv(a)), 0, 1)
        Image.fromarray((b * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS).save(os.path.join(SORTIE, f'{code}_body_color_epoque.jpg'), quality=90)
        rel = os.path.join(SORTIE, f'{code}_body_normal.jpg')
        if RELIEF is not None:
            r = RELIEF / np.linalg.norm(RELIEF, axis=-1, keepdims=True)
            Image.fromarray(((r * 0.5 + 0.5) * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS).save(rel, quality=92)
        elif os.path.exists(rel): os.remove(rel)
        for f in glob.glob(os.path.join(tx, f'{code}_*_color.tga')):
            partie = os.path.basename(f).split('_')[1]
            if partie == 'body': continue
            im = Image.open(f)
            if partie == 'opacity':
                im = im.convert('RGBA')
                if nom in CARTES:
                    t = np.asarray(im.resize((T, T), Image.LANCZOS)).astype(np.float32) / 255; rgb = np.clip(CARTES[nom](t[..., :3].copy(), *hsv(t[..., :3])), 0, 1)
                    im = Image.fromarray((np.dstack([rgb, t[..., 3:]]) * 255).astype(np.uint8), 'RGBA')
                im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(SORTIE, f'{code}_opacity_color.png'), optimize=True)
            elif partie == 'head' and nom in TETES:
                t = np.asarray(im.convert('RGB').resize((T, T), Image.LANCZOS)).astype(np.float32) / 255
                Image.fromarray((np.clip(TETES[nom](t, *hsv(t)), 0, 1) * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS).save(os.path.join(SORTIE, f'{code}_head_color.jpg'), quality=90)
            else: im.convert('RGB').resize((1024 if partie == 'head' else 512,) * 2, Image.LANCZOS).save(os.path.join(SORTIE, f'{code}_{partie}_color.jpg'), quality=90)
        print(nom, 'fait')


main()
