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
# 'size' scales the character ('width' sets it exactly, in background pixels) (a small counter needs a smaller person); 'waistUp' raises the cut-off line,
# hiding a counter painted into the character's own picture
OVERRIDES = {
    # counterTop: the back edge of the counter's top surface (where hands rest), measured with a ruler
    'hiking': {'hands': 1150, 'counterTop': 790},  # in front of the fence, behind the bench
    'bikes': {'width': 184, 'counterTop': 607},
    'pier': {'size': 0.85, 'counterTop': 662},
    'beach': {'width': 294, 'counterTop': 678, 'waistUp': 35},
    'cinema': {'waistUp': 150, 'counterTop': 612, 'width': 245},  # her painted counter hidden; on the front counter
    'taxi': {'width': 414},
    'electronics': {'counterTop': 595},
    'salon': {'counterTop': 615},
}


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
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    skin = (r > 185) & (g > 130) & (g < 220) & (b > 95) & (b < 200) & (r - b > 35)
    lum = (r * 299 + g * 587 + b * 114) // 1000
    # the face: the skin blob in the top half nearest the middle; eyes and teeth inside it are kept
    # head height: from the top of the head to about a third of the way down to the hands
    rows_in = np.nonzero((~bg).sum(axis=1) > 20)[0]
    top_row = int(rows_in.min()) if len(rows_in) else 0
    hand_rows = np.nonzero(skin[int(h * 0.5):, int(w * 0.25):int(w * 0.75)].sum(axis=1) >= 25)[0]
    hands = int(h * 0.5 + hand_rows.max()) if len(hand_rows) else int(h * 0.85)
    chin = top_row + 0.34 * (hands - top_row)
    fy0, fy1, fx0, fx1 = face_box(skin, top_row, chin, w)
    # gaps can be a touch off-white (soft shading in the picture)
    pocketish = (mn >= 243) & (mx - mn <= 8)
    # enclosed gaps of pure background white (between strands of hair, beside a raised hand)
    seen = bg.copy()
    for sy in range(0, int(h * 0.62), 2):
        for sx in range(0, w, 2):
            if not pocketish[sy, sx] or seen[sy, sx] or mn[sy, sx] < 246:
                continue
            q = deque([(sy, sx)]); seen[sy, sx] = True; pts = []
            while q:
                y, x = q.popleft(); pts.append((y, x))
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < h and 0 <= nx < w and pocketish[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True; q.append((ny, nx))
            if len(pts) < 25:
                continue
            ys = np.array([p[0] for p in pts]); xs = np.array([p[1] for p in pts])
            cy, cx = ys.mean(), xs.mean()
            if fy0 < cy < fy1 and fx0 < cx < fx1:
                continue  # eyes and teeth
            y0, y1 = max(0, ys.min() - 5), min(h, ys.max() + 6)
            x0, x1 = max(0, xs.min() - 5), min(w, xs.max() + 6)
            region = np.zeros((y1 - y0, x1 - x0), bool); region[ys - y0, xs - x0] = True
            ring = neighbours(region, 4) & ~region
            ring_lum = lum[y0:y1, x0:x1][ring]
            ring_skin = skin[y0:y1, x0:x1][ring]
            # only at head height (white clothes below stay solid); hair or skin around it means
            # the background is showing through
            if cy < chin and (ring_lum.mean() < 232 or ring_skin.mean() > 0.2):
                bg[ys, xs] = True
            elif cy >= chin:
                # long hair hanging past the shoulders: a gap mostly framed by brown hair (not a grey apron)
                rr, gg, bb = (rgb[y0:y1, x0:x1, i][ring] for i in range(3))
                hair = ((rr * 299 + gg * 587 + bb * 114) // 1000 < 120) & (rr - bb > 12)
                if hair.mean() > 0.35:
                    bg[ys, xs] = True
    alpha = np.where(bg, 0, 255).astype(float)
    # edges: pixels next to the background are a mix of the character and white. Work out how much
    # is character (alpha) and take the white back out of the colour, so no white halo is left.
    edge = neighbours(bg, 3) & ~bg
    soft = np.clip((252 - mn) / 70.0, 0, 1)
    alpha[edge] = np.minimum(alpha[edge], soft[edge] * 255)
    a_ = np.clip(alpha / 255.0, 1e-3, 1)[..., None]
    clean = np.clip((rgb - (1 - a_) * 254) / a_, 0, 255)
    rgb = np.where(edge[..., None], clean, rgb).astype(int)
    return np.dstack([rgb, alpha]).astype(np.uint8)


def face_box(skin, top, chin, w):
    """Box around the face (skin between the top of the head and the chin, near the middle).
    Eyes and teeth inside it are never removed."""
    band = skin[int(top):int(chin), int(w * 0.25):int(w * 0.75)]
    rows = np.nonzero(band.sum(axis=1) > w * 0.03)[0]
    if not len(rows):
        return (top, chin, w * 0.3, w * 0.7)
    y0, y1 = top + rows.min(), top + rows.max()
    cols = np.nonzero(skin[int(y0):int(y1) + 1].sum(axis=0) > (y1 - y0) * 0.25)[0]
    cols = cols[(cols > w * 0.2) & (cols < w * 0.8)]
    x0, x1 = (cols.min(), cols.max()) if len(cols) else (w * 0.3, w * 0.7)
    return (y0, y1 + 20, x0, x1)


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


def save_webp(img, path, quality=90):
    """Save, retrying briefly if the file is locked (e.g. the dev server is reading it)."""
    import time
    for attempt in range(10):
        try:
            img.save(path, 'WEBP', quality=quality)
            return
        except OSError:
            time.sleep(1)
    img.save(path, 'WEBP', quality=quality)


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
        save_webp(img, os.path.join(out_dir, f'{place}-{f}.webp'))

    bg = Image.open(os.path.join(src, 'bg.png')).convert('RGB')
    bg.save(os.path.join(WORLD, f'{place}.webp'), 'WEBP', quality=88)
    W, H = bg.size
    ch_w, ch_h = cut['happy'].shape[1], cut['happy'].shape[0]
    waist = ref_hands - OVERRIDES.get(place, {}).get('waistUp', 85) * ch_h // 1536
    ctop = OVERRIDES.get(place, {}).get('counterTop') or counter_top(bg)
    width = OVERRIDES.get(place, {}).get('width') or int(min(560, max(120, OVERRIDES.get(place, {}).get('size', 1) * TARGET * ch_w / max(1, waist - ref_top))))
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
