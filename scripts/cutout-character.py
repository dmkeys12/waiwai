"""Cut a character off a plain white background.
Usage: python cutout.py src.webp out.webp preview.jpg
Removes the white connected to the edges, plus enclosed pockets of pure white
outside the face (gaps trapped by loose hair or a raised arm). Off-white areas
like a white shirt are kept, and so is anything inside the face (teeth, eye highlights)."""
import sys
import numpy as np
from PIL import Image, ImageFilter
from collections import deque
src, out, preview = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(np.int16)
h, w, _ = a.shape
light = (a.min(axis=2) >= 232) & ((a.max(axis=2) - a.min(axis=2)) <= 22)

def components(mask):
    lab = np.zeros(mask.shape, np.int32); n = 0; info = []
    for sy, sx in zip(*np.nonzero(mask)):
        if lab[sy, sx]: continue
        n += 1; lab[sy, sx] = n; q = deque([(sy, sx)]); pts = []
        while q:
            y, x = q.popleft(); pts.append((y, x))
            for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
                ny, nx = y+dy, x+dx
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not lab[ny, nx]:
                    lab[ny, nx] = n; q.append((ny, nx))
        ys = np.array([p[0] for p in pts]); xs = np.array([p[1] for p in pts])
        info.append((n, len(pts), ys.min(), ys.max(), xs.min(), xs.max(), ys.mean(), xs.mean()))
    return lab, info

lab, info = components(light)
bg = np.zeros((h, w), bool)
# face box (fraction of the picture): keep whites inside it (teeth, eye highlights)
fx0, fx1, fy0, fy1 = 0.37 * w, 0.66 * w, 0.22 * h, 0.38 * h
for n, size, y0, y1, x0, x1, cy, cx in info:
    touches_edge = y0 == 0 or x0 == 0 or y1 == h - 1 or x1 == w - 1
    in_face = fx0 < cx < fx1 and fy0 < cy < fy1
    comp = a[lab == n]
    pure_white = comp.min(axis=1).mean() >= 242 and (comp.max(axis=1) - comp.min(axis=1)).mean() <= 10
    pocket = size >= 6 and pure_white and not in_face
    if touches_edge or pocket:
        bg[lab == n] = True
        if not touches_edge: print('pocket', size, int(cx), int(cy))
alpha = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8))
alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
rgba = im.copy(); rgba.putalpha(alpha)
rgba.save(out, 'WEBP', quality=92)
pv = Image.new('RGBA', im.size, (40, 60, 80, 255)); pv.alpha_composite(rgba); pv.convert('RGB').save(preview, quality=85)
print(w, h)
