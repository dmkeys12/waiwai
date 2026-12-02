"""Installs chosen pictures: trims each to its drawing, pads it square, and saves it as WebP.
Called by scripts/build-art-map.js --install picks.json
  picks.json: { "icons": { "<lesson or section id>": <version>, ... }, "words": { "<word id>": <version>, ... } }
Sources: art-test/icons-character/<id>-<version>.png and art-test/words-character/<id>-<version>.png
"""
import json
import os
import sys

from PIL import Image

picks_file, root = sys.argv[1], sys.argv[2]
picks = json.load(open(picks_file, encoding='utf8'))
SETS = {'icons': ('icons-character', 'icons', 192), 'words': ('words-character', 'words', 224)}

count = 0
for kind, chosen in picks.items():
    src_dir, dst_dir, size = SETS[kind]
    for key, version in chosen.items():
        src = os.path.join(root, 'art-test', src_dir, f'{key}-{version}.png')
        im = Image.open(src).convert('RGBA')
        box = im.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox()
        im = im.crop(box)
        side = max(im.size)
        pad = int(side * 0.04)
        square = Image.new('RGBA', (side + 2 * pad, side + 2 * pad), (0, 0, 0, 0))
        square.paste(im, ((square.width - im.width) // 2, (square.height - im.height) // 2))
        square.resize((size, size), Image.LANCZOS).save(os.path.join(root, 'assets', dst_dir, f'{key}.webp'), 'WEBP', quality=88, method=6)
        count += 1
print(f'installed {count} pictures')
