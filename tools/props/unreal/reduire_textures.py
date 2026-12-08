# WEB - reduit les PNG exportes (Saved/ExportWeb/tex) en JPEG 1024 pour le proto (Saved/ExportWeb/tex_web).
# Reprend ou il s'est arrete. Normales BC5 : recalcule le bleu. Alpha utile : garde un PNG a cote.
import os, sys, time, numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
base = os.path.join(os.path.dirname(__file__), '..', '..', 'Saved', 'ExportWeb')
src, dst = os.path.join(base, 'tex'), os.path.join(base, 'tex_web')
os.makedirs(dst, exist_ok=True)
fin = time.time() + float(sys.argv[1] if len(sys.argv) > 1 else 150)
reste = 0
for f in sorted(os.listdir(src)):
    if not f.endswith(('.png', '.tga')): continue
    out = os.path.join(dst, f[:-4] + '.jpg')
    if os.path.exists(out): continue
    if time.time() > fin: reste += 1; continue
    im = Image.open(os.path.join(src, f)); mode, size = im.mode, im.size
    if im.mode not in ('RGB', 'RGBA', 'L'): im = im.convert('RGBA')
    k = min(1.0, 1024 / max(size))
    if k < 1: im = im.resize((max(4, round(size[0] * k)), max(4, round(size[1] * k))), Image.LANCZOS)
    a = np.asarray(im); note = ''
    if a.ndim == 3 and a.shape[2] == 4:
        if a[..., 3].min() < 250:
            Image.fromarray(a).save(os.path.join(dst, f), optimize=True); note += ' alpha'
        a = a[..., :3]
    low = f.lower()
    if a.ndim == 3 and (low.endswith('_n.png') or 'normal' in low or '_nor' in low) and a[..., 2].mean() < 30:
        x = a[..., 0] / 127.5 - 1; y = a[..., 1] / 127.5 - 1
        z = np.sqrt(np.clip(1 - x * x - y * y, 0, 1))
        a = np.stack([a[..., 0], a[..., 1], ((z + 1) * 127.5).astype(np.uint8)], -1); note += ' bc5'
    Image.fromarray(a).convert('RGB').save(out, quality=86, optimize=True)
    print(f, mode, size, note)
print('reste', reste)
