#!/usr/bin/env python3
"""Cross-check transcribed colors against the ORIGINAL post images (not stored in this repo).
Usage: python3 -I tools/verify-swatches.py <images_dir>   (files named <handle>_<n>.jpg, as downloaded from the posts)
 - abu_uiuxdesign_N.jpg : 5 stops must appear along the vertical gradient (top/bottom exact within tolerance)
 - YassineZaanouni_N.jpg / UxDamini__N.jpg : the 10 equal-height ramp bands at the bottom of each card, sampled at their centers (x=4)
Tolerance is 8/255 for gradients (smooth + JPEG) and 5/255 for flat rows."""
import sys, json, os
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def hx(h): return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def dist(a, b): return max(abs(x - y) for x, y in zip(a, b))
def runs(im, x=4, minlen=25, tol=3):
    w, h = im.size; out = []; cur = None; start = 0
    for y in range(h):
        p = im.getpixel((x, y))
        if cur is None or dist(p, cur) > tol:
            if cur is not None and y - start >= minlen: out.append(cur)
            cur = p; start = y
    if cur is not None and h - start >= minlen: out.append(cur)
    return out
def main(img_dir):
    bad = n = 0
    abu = json.load(open(f'{ROOT}/colors/abu-gradients.json'))['gradients']
    for i, g in enumerate(abu, 1):
        im = Image.open(f'{img_dir}/abu_uiuxdesign_{i}.jpg').convert('RGB'); w, h = im.size
        col = [im.getpixel((int(w * .85), y)) for y in range(int(h * .01), int(h * .985))]
        for k, s in enumerate(g['stops']):
            n += 1; d = min(dist(c, hx(s)) for c in col)
            if d > 8: bad += 1; print('MISMATCH gradient', g['name'], s, 'nearest diff', d)
    for fname, pre in (('yassine-gradient-palettes', 'YassineZaanouni'), ('damini-font-color-pairs', 'UxDamini_')):
        data = json.load(open(f'{ROOT}/colors/{fname}.json'))
        # Damini images are ordered 1..9 = cards 10,04,06,03,02,09,01,07,05 -> match by ramp content instead of order
        files = sorted(os.listdir(img_dir)); files = [f for f in files if f.startswith(pre + '_')]
        pool = {}
        ROWH = {'YassineZaanouni': 104.6, 'UxDamini_': 70.0}[pre]   # 10 equal bands at the bottom of each card
        for f in files:
            im = Image.open(f'{img_dir}/{f}').convert('RGB'); w, h = im.size
            pool[f] = [im.getpixel((4, int(h - 10 * ROWH + ROWH * (i + .5)))) for i in range(10)]
        for ramp in data['ramps']:
            best = min(((sum(dist(a, hx(b)) for a, b in zip(r, ramp['hex'])), f) for f, r in pool.items()))
            n += 10; tot, f = best
            if any(dist(a, hx(b)) > 5 for a, b in zip(pool[f], ramp['hex'])):
                bad += 1; print('MISMATCH ramp', ramp['name'], f, [(a, b) for a, b in zip(pool[f], ramp['hex']) if dist(a, hx(b)) > 5][:3])
    print(f'checked {n} swatch values; mismatching items: {bad}'); return bad
if __name__ == '__main__': sys.exit(1 if main(sys.argv[1]) else 0)
