"""Splits the logo picture into one black-and-white mask per part, eight times larger.   python tools/logo-masks.py"""
from pathlib import Path
import cv2, numpy as np
root = Path(__file__).resolve().parents[1]
out = root / 'tools/out/logo'; out.mkdir(parents=True, exist_ok=True)
for f in out.glob('*.png'): f.unlink()
im = cv2.imread(str(root / 'tools/src-img/logo.png'), cv2.IMREAD_UNCHANGED).astype(np.float32)
K = 8
a = im[..., 3:4] / 255
big = cv2.resize(np.dstack([im[..., :3] * a, a]), None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC)
al = np.clip(big[..., 3], 0, 1)
rgb = big[..., :3][..., ::-1] / np.maximum(al, .02)[..., None]
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
on = al > .5
lum = r * .3 + g * .59 + b * .11
H, W = on.shape
yy, xx = np.mgrid[0:H, 0:W] / K
def save(name, m, blur=3.0):
    m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), blur) > .5
    cv2.imwrite(str(out / f'{name}.png'), np.where(m, 0, 255).astype(np.uint8))
# The scalloped rim is the largest piece; the stitches are the many thin pieces just inside it.
n, lab, st, ce = cv2.connectedComponentsWithStats(on.astype(np.uint8))
rim = 1 + int(np.argmax(st[1:, 2]))
save('badge', lab == rim, 5)
box = (xx > 62) & (xx < 452) & (yy > 98) & (yy < 392)
near = np.zeros_like(on)
for i in range(1, n):
    if i == rim or st[i, 4] < 60: continue
    cx, cy = ce[i] / K
    d = np.hypot(cx - 250, cy - 250)
    if d > 186 and st[i, 4] < 9000: near |= lab == i
save('stitch', near, 1.5)
rest = on & ~near & (lab != rim)
letters = rest & (xx > 262) & (yy > 145) & (yy < 265)
n2, l2, s2, c2 = cv2.connectedComponentsWithStats(letters.astype(np.uint8))
ids = [i for i in range(1, n2) if s2[i, 4] > 9000]
top = sorted([i for i in ids if c2[i][1] / K < 200], key=lambda i: c2[i][0])
low = sorted([i for i in ids if c2[i][1] / K >= 200], key=lambda i: c2[i][0])
for k, i in enumerate(top): save(f'l{k}', l2 == i, 2)
for k, i in enumerate(low): save(f'm{k}', l2 == i, 2)
print('letters', len(top), len(low))
word = np.isin(l2, ids)
bee = rest & ~word & (yy < 285)
ink = bee & (lum < 105)
save('ink', ink, 1.6)
gold = bee & ~ink & (b < 110) & (r > 190) & (xx > 140)
gold &= ~((xx < 193) & (yy > 236)) & ~((xx < 150) & (yy > 180)) & ~((xx < 160) & (yy > 192))
save('gold', gold, 2)
