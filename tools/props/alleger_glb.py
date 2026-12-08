# Allège des GLB exportés d'Unreal : sort les images intégrées (JPEG 1024, dédoublonnées), garde la géométrie.
# Usage : python3 alleger_glb.py <ExportWeb> <sortie> nom1 nom2 ...
import sys, os, json, struct, io, hashlib
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
src, out, noms = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(out + '/glb', exist_ok=True); os.makedirs(out + '/tex_web', exist_ok=True)
carte = json.load(open(out + '/materiaux_glb.json')) if os.path.exists(out + '/materiaux_glb.json') else {}
vus = {}
for n in noms:
  try:
      b = open(f'{src}/glb/{n}.glb', 'rb').read()
      L = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + L]); bl = struct.unpack('<I', b[20 + L:24 + L])[0]; bin_ = b[28 + L:28 + L + bl]
      imgs = {}
      for k, im in enumerate(j.get('images', [])):
          bv = j['bufferViews'][im['bufferView']]; data = bin_[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
          h = hashlib.md5(data).hexdigest()[:10]
          if h not in vus:
              I = Image.open(io.BytesIO(data)); I.load()
              if max(I.size) > 1024: I = I.resize((max(4, I.size[0] * 1024 // max(I.size)), max(4, I.size[1] * 1024 // max(I.size))), Image.LANCZOS)
              nom = 'bi_' + h; I.convert('RGB').save(f'{out}/tex_web/{nom}.jpg', quality=85); vus[h] = nom
          imgs[k] = vus[h]
      tex = {k: imgs.get(t['source']) for k, t in enumerate(j.get('textures', []))}
      for m in j.get('materials', []):
          pbr = m.get('pbrMetallicRoughness', {}); e = {}
          if 'baseColorTexture' in pbr: e['base'] = tex[pbr['baseColorTexture']['index']]
          if 'normalTexture' in m: e['normale'] = tex[m['normalTexture']['index']]
          if 'metallicRoughnessTexture' in pbr: e['mr'] = tex[pbr['metallicRoughnessTexture']['index']]
          if 'baseColorFactor' in pbr: e['facteur'] = pbr['baseColorFactor']
          carte[m.get('name', '')] = e
          for k in ('baseColorTexture', 'metallicRoughnessTexture'): pbr.pop(k, None)
          m.pop('normalTexture', None); m.pop('occlusionTexture', None); m.pop('emissiveTexture', None)
      # Retire images, textures et leurs bufferViews ; recompose le binaire
      morts = {im['bufferView'] for im in j.get('images', [])}
      j.pop('images', None); j.pop('textures', None); j.pop('samplers', None)
      nv, neuf, nb = {}, [], bytearray()
      for k, bv in enumerate(j['bufferViews']):
          if k in morts: continue
          d = bin_[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
          while len(nb) % 4: nb.append(0)
          bv = dict(bv); bv['byteOffset'] = len(nb); nb += d; nv[k] = len(neuf); neuf.append(bv)
      j['bufferViews'] = neuf
      for a in j.get('accessors', []):
          if 'bufferView' in a: a['bufferView'] = nv[a['bufferView']]
      while len(nb) % 4: nb.append(0)
      j['buffers'] = [{'byteLength': len(nb)}]
      js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
      open(f'{out}/glb/{n}.glb', 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(nb)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(nb)) + b'BIN\x00' + bytes(nb))
      print(n, len(b) // 1000, '->', (28 + len(js) + len(nb)) // 1000, 'Ko')
  except Exception as e: print('X', n, e)
json.dump(carte, open(out + '/materiaux_glb.json', 'w'), indent=1)
