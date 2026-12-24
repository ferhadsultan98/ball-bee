"""Two light cuts of Commissioner (SIL OFL 1.1): a flared one for headings, a plain one for text.
Letters: English, Azerbaijani and Russian.   python tools/fonts.py   (needs fonttools and brotli)"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.subset import Subsetter, Options
from fontTools.merge import Merger
import tempfile
root = Path(__file__).resolve().parents[1]
src = root / 'node_modules/@fontsource-variable/commissioner/files'
out = root / 'public/fonts'
LAT = ''.join(map(chr, range(0x20, 0x7f))) + 'ƏəĞğİıŞşÇçÖöÜü«»“”‘’–—…©°½₼·№×→↗ \u00a0'
CYR = ''.join(map(chr, range(0x410, 0x450))) + 'Ёё'
CUTS = {'head': dict(FLAR=100, VOLM=100, slnt=0, wght=(600, 800)), 'text': dict(FLAR=0, VOLM=0, slnt=0, wght=(400, 700))}
def cover(f): return set(f.getBestCmap())
for cut, axes in CUTS.items():
    for part, chars, files in (('latin', LAT, ('latin', 'latin-ext')), ('cyrillic', CYR, ('cyrillic', 'cyrillic-ext'))):
        for sub in files:
            f = TTFont(src / f'commissioner-{sub}-full-normal.woff2')
            have = [c for c in chars if ord(c) in cover(f)]
            if not have: continue
            names = {a.axisTag for a in f['fvar'].axes}
            f = instancer.instantiateVariableFont(f, {k: v for k, v in axes.items() if k in names})
            o = Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'ccmp', 'locl', 'mark', 'tnum', 'lnum']; o.name_IDs = ['*']
            s = Subsetter(o); s.populate(unicodes=[ord(c) for c in have]); s.subset(f)
            f.flavor = 'woff2'; p = out / f'commissioner-{cut}-{sub}.woff2'; f.save(p)
            print(p.name, p.stat().st_size, 'U+' + ',U+'.join(f'{ord(c):X}' for c in have) if sub not in ('latin', 'cyrillic') else '')
