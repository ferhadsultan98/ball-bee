"""The wall the gallery opens with: BalBee's own photos side by side (public/media/photo/wall-w.webp, wall-t.webp).
python tools/wall.py"""
from pathlib import Path
from PIL import Image
d = Path(__file__).resolve().parents[1] / 'public/media/photo'
# name: size, [(photo, share of the width, centre x, centre y of the cut)]
WALLS = {
    'wall-w': (1920, 1200, [('g7', 1, .5, .42), ('g3', 1.15, .5, .5), ('g2', 1.55, .60, .5), ('g5', 1.1, .5, .5), ('g8', 1.2, .45, .5)]),
    'wall-t': (1080, 1560, [('g5', 1, .5, .5), ('g3', 1, .52, .5)]),
}
for name, (W, H, cols) in WALLS.items():
    o = Image.new('RGB', (W, H), '#fff3d6'); gap = 12; free = W - gap * (len(cols) - 1); x = 0; total = sum(c[1] for c in cols)
    for i, (f, s, cx, cy) in enumerate(cols):
        w = W - x if i == len(cols) - 1 else round(free * s / total)
        im = Image.open(d / f'{f}.webp').convert('RGB'); k = min(im.width / w, im.height / H); cw, ch = w * k, H * k
        l = min(max(im.width * cx - cw / 2, 0), im.width - cw); t = min(max(im.height * cy - ch / 2, 0), im.height - ch)
        o.paste(im.resize((w, H), Image.LANCZOS, box=(l, t, l + cw, t + ch)), (x, 0)); x += w + gap
    o.save(d / f'{name}.webp', quality=80, method=6); print(name, (d / f'{name}.webp').stat().st_size // 1024, 'KB')
