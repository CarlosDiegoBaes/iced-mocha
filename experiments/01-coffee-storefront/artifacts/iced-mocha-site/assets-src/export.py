# Fades shadow edges, resizes and writes WebP into public/img. Usage: export.py <renders> <public/img>
import sys, os, json
from PIL import Image, ImageChops
src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True); here = os.path.dirname(os.path.abspath(__file__))
def fade(im, px, sides='lrtb'):
    w, h = im.size; m = Image.new('L', (w, h), 255); p = m.load()
    for y in range(h):
        for x in range(w):
            d = min([v for k, v in (('l', x), ('r', w-1-x), ('t', y), ('b', h-1-y)) if k in sides])
            if d < px: t = d/px; p[x, y] = int(255*t*t*(3-2*t))
    a = ImageChops.multiply(im.getchannel('A'), m); im.putalpha(a); return im
def save(im, name, w, q=82):
    if w: im = im.resize((w, round(im.height*w/im.width)), Image.LANCZOS)
    im.save(f'{dst}/{name}.webp', quality=q, method=6, alpha_quality=80)
for c in json.load(open(here+'/coffees.json')):
    s = c['slug']; b = fade(Image.open(f'{src}/bowl-{s}.png').convert('RGBA'), 34); save(b, f'bowl-{s}', 440); save(b, f'bowl-{s}-s', 260)
    t = fade(Image.open(f'{src}/tin-{s}.png').convert('RGBA'), 130); save(t, f'tin-{s}', 1000); save(t, f'tin-{s}-s', 480)
save(fade(Image.open(src+'/spoon.png').convert('RGBA'), 22), 'spoon', None)
b = fade(Image.open(src+'/beans.png').convert('RGBA'), 40); save(b, 'beans', 1800); save(b, 'beans-s', 900)
p = fade(Image.open(src+'/pile.png').convert('RGBA'), 24, 'tb'); save(p, 'pile', 1800, 74); save(p, 'pile-s', 900, 72)
