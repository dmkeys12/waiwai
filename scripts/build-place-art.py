"""Turns painted art (from scripts/make-art.js, in art-test/<place>/) into scene-ready assets.
Usage: python scripts/build-place-art.py taxi cinema ...
For each place:
  - cuts each expression off its white background (scripts/cutout-character.py), and clears white
    left trapped beside the face (e.g. between a raised hand and the head)
  - scales/shifts the other expressions so the head and hands line up with the happy one
  - saves assets/world/<place>/<place>-{calm,happy,puzzled,wave}.webp and assets/world/<place>.webp
  - finds the counter edge in the background and works out the scene numbers
  - writes art-test/<place>/composite.jpg to check, and prints the scene config for scenes.ts
"""
import json, os, sys
from collections import deque
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'art-test')
WORLD = os.path.join(ROOT, 'assets', 'world')
FACES = ['happy', 'calm', 'puzzled', 'wave']
TARGET = 410  # head-top to counter, in background pixels (matches Grandma and Ah Yan)
# where the automatic measuring gets it wrong (the hiker's wooden railing looks like skin to it)
OVERRIDES = {'hiking': {'hands': 1150, 'counterTop': 652}}


def neighbours(mask, r=1):
    """Pixels within r steps of the mask (no scipy needed)."""
    out = mask.copy()
    for _ in range(r):
        grown = out.copy()
        grown[1:] |= out[:-1]; grown[:-1] |= out[1:]; grown[:, 1:] |= out[:, :-1]; grown[:, :-1] |= out[:, 1:]
        out = grown
    return out


def cut_out(path):
    """Remove the flat white background (about 254,254,254) but keep near-white clothes,
    plus pure-white gaps beside the head (e.g. between a raised hand and the face). Edges are softened."""
    rgb = np.asarray(Image.open(path).convert('RGB')).astype(int)
    h, w = rgb.shape[:2]
    mn, mx = rgb.min(axis=2), rgb.max(axis=2)
    bgish = (mn >= 249) & (mx - mn <= 6)
    bg = np.zeros((h, w), bool)
    q = deque()
    for y in range(h):
        for x in (0, w - 1):
            if bgish[y, x] and not bg[y, x]: bg[y, x] = True; q.append((y, x))
    for x in range(w):
        for y in (0, h - 1):
            if bgish[y, x] and not bg[y, x]: bg[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and bgish[ny, nx] and not bg[ny, nx]:
                bg[ny, nx] = True; q.append((ny, nx))
    # enclosed gaps: very pure white, upper half, away from the middle (teeth and eyes stay)
    seen = bg.copy()
    for sy in range(0, h // 2, 3):
        for sx in range(0, w, 3):
            if not bgish[sy, sx] or seen[sy, sx] or mn[sy, sx] < 252:
                continue
            q = deque([(sy, sx)]); seen[sy, sx] = True; pts = []
            while q:
                y, x = q.popleft(); pts.append((y, x))
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < h and 0 <= nx < w and bgish[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True; q.append((ny, nx))
            ys = np.array([p[0] for p in pts]); xs = np.array([p[1] for p in pts])
            if len(pts) >= 400 and ys.mean() < h * 0.5 and not (0.42 * w < xs.mean() < 0.58 * w):
                # a real gap is next to a hand or face; a bright patch of white clothing isn't
                region = np.zeros((h, w), bool); region[ys, xs] = True
                ring = neighbours(region, 4) & ~region
                r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
                skin = (r > 185) & (g > 130) & (g < 220) & (b > 95) & (b < 200) & (r - b > 35)
                if skin[ring].mean() > 0.2:
                    bg[ys, xs] = True
    alpha = np.where(bg, 0, 255).astype(float)
    edge = neighbours(bg, 2) & ~bg
    soft = np.clip((254 - mn) / 40.0, 0, 1) * 255
    alpha[edge] = np.minimum(alpha[edge], soft[edge])
    return np.dstack([rgb, alpha]).astype(np.uint8)


def measure(a):
    """Top of the head, and the bottom of the hands (lowest skin in the middle of the picture)."""
    h, w = a.shape[:2]
    alpha = a[..., 3] > 20
    top = int(np.nonzero(alpha.any(axis=1))[0].min())
    r, g, b = (a[..., i].astype(int) for i in range(3))
    skin = alpha & (r > 185) & (g > 130) & (g < 220) & (b > 95) & (b < 200) & (r - b > 35)
    band = skin[:, int(w * 0.25):int(w * 0.75)].sum(axis=1)
    rows = np.nonzero(band[int(h * 0.5):] >= 25)[0]
    hands = int(h * 0.5 + rows.max()) if len(rows) else int(h * 0.85)
    return top, hands


def align(img, top, hands, ref_top, ref_hands):
    s = (ref_hands - ref_top) / max(1, hands - top)
    big = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    out = Image.new('RGBA', img.size, (0, 0, 0, 0))
    out.paste(big, (round(img.width / 2 - img.width / 2 * s), round(ref_top - top * s)), big)
    return out


def counter_top(bg):
    """The strongest level edge across the middle of the picture, between 35% and 85% of the height."""
    g = np.asarray(bg.convert('L')).astype(float)
    h, w = g.shape
    band = g[:, int(w * 0.38):int(w * 0.62)]
    diff = np.abs(np.diff(band, axis=0)).mean(axis=1)
    lo, hi = int(h * 0.35), int(h * 0.85)
    return lo + int(np.argmax(diff[lo:hi]))


def build(place):
    src = os.path.join(ART, place)
    out_dir = os.path.join(WORLD, place)
    os.makedirs(out_dir, exist_ok=True)
    cut = {}
    for f in FACES:
        cut[f] = cut_out(os.path.join(src, f'{f}.png'))
    ref_top, ref_hands = measure(cut['happy'])
    ref_hands = OVERRIDES.get(place, {}).get('hands', ref_hands)
    for f in FACES:
        img = Image.fromarray(cut[f])
        if f != 'happy' and 'hands' not in OVERRIDES.get(place, {}):
            t, hb = measure(cut[f])
            img = align(img, t, hb, ref_top, ref_hands)
        img.save(os.path.join(out_dir, f'{place}-{f}.webp'), 'WEBP', quality=90)

    bg = Image.open(os.path.join(src, 'bg.png')).convert('RGB')
    bg.save(os.path.join(WORLD, f'{place}.webp'), 'WEBP', quality=88)
    W, H = bg.size
    ch_w, ch_h = cut['happy'].shape[1], cut['happy'].shape[0]
    waist = ref_hands - 85 * ch_h // 1536
    ctop = OVERRIDES.get(place, {}).get('counterTop') or counter_top(bg)
    width = int(min(560, max(280, TARGET * ch_w / max(1, waist - ref_top))))
    scale = width / ch_w
    head = round(ctop - (waist - ref_top) * scale)
    crop_h, crop_w = 733, 1100
    crop_y = max(0, min(H - crop_h, head - 70))
    if ctop + 110 > crop_y + crop_h:
        crop_y = min(H - crop_h, ctop + 110 - crop_h)
    cfg = {
        'place': place, 'imageSize': [W, H], 'crop': [218, crop_y, crop_w, crop_h], 'counterTop': ctop,
        'source': [ch_w, ch_h, waist], 'centerX': 768, 'width': width, 'reactionAt': [768 + 112, max(20, head + 10)],
    }
    # composite check
    comp = bg.convert('RGBA')
    happy = Image.open(os.path.join(out_dir, f'{place}-happy.webp')).convert('RGBA')
    happy = happy.resize((width, round(ch_h * scale)), Image.LANCZOS)
    layer = Image.new('RGBA', comp.size, (0, 0, 0, 0))
    layer.paste(happy, (768 - width // 2, round(ctop - waist * scale)), happy)
    mask = Image.new('L', comp.size, 0); mask.paste(255, (0, ctop, W, H))
    layer.putalpha(Image.composite(Image.new('L', comp.size, 0), layer.getchannel('A'), mask))
    comp.alpha_composite(layer)
    comp.crop((218, crop_y, 218 + crop_w, crop_y + crop_h)).convert('RGB').resize((550, 366)).save(os.path.join(src, 'composite.jpg'), quality=85)
    return cfg


if __name__ == '__main__':
    configs = [build(p) for p in sys.argv[1:]]
    with open(os.path.join(ART, 'scenes.json'), 'w') as fh:
        json.dump(configs, fh, indent=1)
    for c in configs:
        print(json.dumps(c))
