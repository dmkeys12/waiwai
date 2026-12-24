#!/usr/bin/env python3
"""
How loud a voice's recordings are, twenty times a second (0 silent to 9), so a character's mouth can move with them.
Adds every recording of the given voices to src/languages/<lang>/mouths.ts (keeping what's there), by the same
"voice|text" as clips.ts. Needs ffmpeg.

  python3 scripts/measure-mouths.py yue cathy
  python3 scripts/measure-mouths.py ja sakura
"""
import re
import subprocess
import sys

import numpy as np

lang, voices = sys.argv[1], sys.argv[2:]
clips_ts = open(f'src/languages/{lang}/clips.ts', encoding='utf-8').read()
path = f'src/languages/{lang}/mouths.ts'
try:
    old = open(path, encoding='utf-8').read()
except FileNotFoundError:
    old = ''
entries = dict(re.findall(r"^  '((?:[^'\\]|\\.)*)': '(\d*)',$", old, re.M))

RATE, STEP = 8000, 400  # 20 a second
for key, file in re.findall(r'^  "([^"]+)": require\("\.\./\.\./\.\./([^"]+)"\),$', clips_ts, re.M):
    if key.split('|')[0] not in voices:
        continue
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', file, '-ac', '1', '-ar', str(RATE), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    s = np.frombuffer(raw, dtype='<i2').astype(float)
    if not len(s):
        continue
    n = -(-len(s) // STEP)
    s = np.pad(s, (0, n * STEP - len(s)))
    rms = np.sqrt((s.reshape(n, STEP) ** 2).mean(1))
    top = np.percentile(rms, 95) or 1
    entries[key.replace("'", "\\'")] = ''.join(str(min(9, int(9 * r / top + 0.3))) for r in rms)

head = old.split('export const')[0] if old else (
    '/**\n * How loud each recording is, twenty times a second (0 silent to 9), so a character\'s mouth can move with it.\n'
    ' * By the same "voice|text" as clips.ts. Made by scripts/measure-mouths.py.\n */\n'
)
body = ''.join(f"  '{k}': '{v}',\n" for k, v in entries.items())
open(path, 'w', encoding='utf-8').write(f'{head}export const MOUTHS: Record<string, string> = {{\n{body}}};\n')
print(f'{path}: {len(entries)} recordings')
