# the lamp posts, cut out of each street's day picture (where they're dark against the street) and the same shapes
# taken from its night picture: one see-through picture each, the size of the street, holding only the posts
import sys, cv2, numpy as np
from PIL import Image
import os
A = os.path.join(os.path.dirname(__file__), '..', 'assets', 'world') + '/'
STREETS = {
    'neighbourhood': ('street-neighbourhood-front', 'night/neighbourhood-front', 485, [146, 438, 718, 1002, 1323, 1621]),
    'town': ('street-town-front', 'night/town-front', 396, [120, 365, 652, 974, 1257]),
    'mongkok': ('street-mongkok-front', 'night/mongkok-front', 419, [404, 670, 946, 1229, 1510]),
    'island': ('street-island-front', 'night/island-front', 419, [43, 403, 765, 1071, 1327, 1541]),
    'tokyo-neighbourhood': ('street-tokyo-front', 'night/tokyo-street-front', 480, [140, 437, 716, 1002, 1322, 1622]),
    'tokyo-station': ('street-tokyo-station-front', 'night/tokyo-station-front', 408, [117, 364, 652, 986, 1267]),
    'tokyo-downtown': ('street-tokyo-downtown-front', 'night/tokyo-downtown-front', 412, [404, 670, 946, 1229, 1512]),
    'tokyo-seaside': ('street-tokyo-seaside-front', 'night/tokyo-seaside-front', 385, [44, 403, 765, 1071, 1328, 1548]),
}
HALF = 30
for name in sys.argv[1:] or STREETS:
    dayf, nightf, head, xs = STREETS[name]
    day = np.array(Image.open(A + dayf + '.webp').convert('RGBA'))
    night = np.array(Image.open(A + nightf + '.webp').convert('RGBA'))
    H, W = day.shape[:2]
    rgb = day[..., :3].astype(np.int32)
    hsv = cv2.cvtColor(day[..., :3], cv2.COLOR_RGB2HSV).astype(np.int32)
    sat, val = hsv[..., 1], hsv[..., 2]
    core = (sat < 90) & (val < 150)
    mask = np.zeros((H, W), np.uint8)
    info = []
    posts = []
    for x in xs:
        # the post's middle, under the lantern: the darkest column near x
        y0 = head + 70
        # down a long stretch of the pole, the middle of the dark band nearest x
        mids = []
        for y in range(y0 - 20, y0 + 60, 2):
            cols = np.where(core[y, max(0, x - 14):x + 15])[0] + max(0, x - 14)
            if not len(cols): continue
            # the run of dark columns closest to x
            runs = np.split(cols, np.where(np.diff(cols) > 1)[0] + 1)
            run = min(runs, key=lambda r: min(abs(r - x)))
            if len(run) <= 12: mids.append((run[0] + run[-1]) / 2)
        c = int(round(np.median(mids))) if mids else x
        # down to its foot: past a few rows with nothing dark at its middle
        misses, bottom = 0, y0
        for y in range(y0, H):
            if core[y, max(0, c - 3):c + 4].any():
                misses, bottom = 0, y
            else:
                misses += 1
                if misses > 6: break
        top = y0 - 40
        x0, x1 = max(0, c - HALF), min(W, c + HALF + 1)
        crop = np.ascontiguousarray(day[top:bottom + 3, x0:x1, :3][..., ::-1])
        g = np.full(crop.shape[:2], cv2.GC_PR_BGD, np.uint8)
        cc = c - x0
        g[:, max(0, cc - 8):cc + 9] = cv2.GC_PR_FGD
        dark = core[top:bottom + 3, x0:x1]
        g[:, cc - 1:cc + 2][dark[:, cc - 1:cc + 2]] = cv2.GC_FGD
        g[:, :4] = cv2.GC_BGD
        g[:, -4:] = cv2.GC_BGD
        bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
        try:
            cv2.grabCut(crop, g, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
        except cv2.error:
            info.append((x, 'grabcut failed')); continue
        got = (g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD)
        # it's round: each row as wide either side of the middle, the narrower side (the other ran off into the street)
        ws = []
        for row in got:
            l = 0
            while cc - l - 1 >= 0 and row[cc - l - 1]: l += 1
            r = 0
            while cc + r + 1 < len(row) and row[cc + r + 1]: r += 1
            ws.append(min(l, r) if row[cc] else -1)
        ws = np.array(ws, float)
        # and smooth down its length, so a stray row doesn't stick out
        sm = ws.copy()
        for i in range(len(ws)):
            sm[i] = np.median(ws[max(0, i - 3):i + 4])
        # kept as widths measured up from its foot
        posts.append((c, bottom, sm[::-1][2:]))
        info.append((x, c, bottom))
    # every post on a street is the same drawing: each one gets the street's usual shape, row by row up from the foot,
    # so a post that ran into a dark doorway or lost its edge in a gleam comes out like the rest
    n = max(len(p[2]) for p in posts)
    table = np.full((len(posts), n), np.nan)
    for i, (_, _, ws) in enumerate(posts):
        table[i, :len(ws)] = np.where(ws >= 0, ws, np.nan)
    usual = np.nanmedian(table, axis=0)
    darkish = (sat < 90) & (val < 165)
    for c, bottom, _ in posts:
        # on the beach everyone walks in front of the posts: those aren't needed
        if name in ('island', 'tokyo-seaside') and c > 1200: continue
        # slide the shape a few pixels either way, to where it covers the most of the post and the least around it
        def fit(dc):
            score = 0
            for i, w in enumerate(usual):
                if np.isnan(w) or w < 0: continue
                y, w = bottom - i, int(round(w))
                inside = darkish[y, max(0, c + dc - w):c + dc + w + 1]
                edge = darkish[y, max(0, c + dc - w - 3):max(0, c + dc - w)].sum() + darkish[y, c + dc + w + 1:c + dc + w + 4].sum()
                score += inside.sum() - edge
            return score
        c = c + max(range(-5, 6), key=fit)
        for i, w in enumerate(usual):
            if np.isnan(w) or w < 0: continue
            y = bottom - i
            mask[y, max(0, c - int(round(w))):c + int(round(w)) + 1] = 1
    # close little gaps, then soften the edge a touch
    mask = cv2.morphologyEx(mask * 255, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    mask = cv2.GaussianBlur(mask, (0, 0), 0.6)
    for pic, tag in ((day, 'day'), (night, 'night')):
        out = pic.copy()
        out[..., 3] = np.minimum(out[..., 3], mask)
        Image.fromarray(out).save(f'{A}lamps/{name}-{tag}.webp', lossless=False, quality=90, method=6)
    # a check picture: the posts in red over the day street
    chk = day[..., :3].copy()
    chk[mask > 128] = (chk[mask > 128] * 0.3 + np.array([255, 0, 0]) * 0.7).astype(np.uint8)
    # Image.fromarray(chk).save(f'chk-{name}.png')  # to check them
    print(name, info)
    print('FOOT', name, int(np.median([p[1] for p in posts])))
