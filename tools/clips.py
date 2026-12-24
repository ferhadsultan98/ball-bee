"""Cuts the silent loops of the site out of the downloaded footage (.footage/, sources and licences in SOURCES.md).
python tools/clips.py [name ...]"""
import sys
from pathlib import Path
import av, numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
out = root / 'public/media/film'
out.mkdir(parents=True, exist_ok=True)
FADE = 12
# name: file, start (s), length (s), frames per second, [(suffix, width, height, zoom, centre x, centre y, size limit KB)]
WIDE = lambda kb=1500, z=1, x=.5, y=.5: ('w', 1280, 720, z, x, y, kb)
TALL = lambda kb=900, z=1, x=.5, y=.5: ('t', 540, 960, z, x, y, kb)
CLIPS = {
    'bee': ('16590274', .2, 6.4, 24, [('w', 1600, 900, 1, .5, .5, 1700), ('t', 720, 900, 1, .36, .5, 900)]),
    'hive': ('8190877', 1, 7, 24, [WIDE(1500), TALL(900)]),
    'bees': ('37371521', .1, 6.2, 24, [WIDE(1900), TALL(1100)]),
    'plate': ('5607590', 1, 8, 24, [WIDE(1100, 1, .5, .6), TALL(700)]),
    'sieve': ('9491522', .3, 7.5, 24, [WIDE(1300), TALL(800, 1, .55, .5)]),
    'jar': ('31185864', 10.5, 6, 24, [WIDE(1200), TALL(700)]),
    'gold': ('31656449', 13.5, 6.5, 24, [WIDE(1500), TALL(900)]),
    'uncap': ('6792650', .5, 7, 24, [('w', 1280, 720, 1.5, .74, .5, 1500), TALL(800, 1.25, .66, .55)]),
    'forest': ('5552590', 1, 7, 24, [WIDE(1700), TALL(900, 1, .62, .5)]),
    'river': ('31742397', 2, 9, 24, [WIDE(1900), TALL(1000)]),
}

# The honey in this one was shot olive green; it gets the colour of our honey.
GOLDEN = {'gold'}
_l = np.linspace(0, 1, 256) ** .62
LUT = np.stack([np.interp(_l, [0, .45, .75, 1], c) for c in ((.20, .72, .96, 1), (.09, .40, .68, .95), (.01, .04, .14, .78))], 1).astype('float32') * 204
def golden(a): return np.clip(LUT[a.max(axis=2)] + a * .26, 0, 255).astype(np.uint8)

def cut(name):
    src, start, length, fps, sizes = CLIPS[name]
    n = round(length * fps)
    want = [start + i / fps for i in range(n + FADE)]
    got = {s[0]: [] for s in sizes}
    with av.open(str(root / f'.footage/{src}.mp4')) as inp:
        v = inp.streams.video[0]
        v.thread_type = 'AUTO'
        inp.seek(int(max(0, start - 1) / v.time_base), stream=v)
        i = 0
        half = .5 / float(v.average_rate)
        for fr in inp.decode(v):
            if fr.time < want[i] - half: continue
            im = fr.to_image()
            w, h = im.size
            pics = {}
            for s, W, H, zoom, cx, cy, _ in sizes:
                ch = min(h, w * H / W) / zoom
                cw = ch * W / H
                x = min(max(w * cx - cw / 2, 0), w - cw); y = min(max(h * cy - ch / 2, 0), h - ch)
                pics[s] = np.asarray(im.resize((W, H), Image.LANCZOS, box=(x, y, x + cw, y + ch)))
            while i < len(want) and want[i] <= fr.time + half:
                for s in pics: got[s].append(pics[s])
                i += 1
            if i >= len(want): break
    for s, W, H, *_, kb in sizes:
        g = [golden(x) for x in got[s]] if name in GOLDEN else got[s]
        n = len(g) - FADE
        # The end melts into the beginning, so the loop has no jump.
        frames = [(g[n + i] * (1 - i / FADE) + g[i] * (i / FADE)).round().astype(np.uint8) if i < FADE else g[i] for i in range(n)]
        Image.fromarray(frames[0]).save(out / f'{name}-{s}.webp', quality=78, method=6)
        f = out / f'{name}-{s}.mp4'
        for crf in (27, 30, 33, 36):
            with av.open(str(f), 'w', options={'movflags': '+faststart'}) as o:
                st = o.add_stream('libx264', rate=fps, options={'crf': str(crf), 'preset': 'medium', 'profile': 'high'})
                st.width, st.height, st.pix_fmt = W, H, 'yuv420p'
                for x in frames: o.mux(st.encode(av.VideoFrame.from_ndarray(x, format='rgb24')))
                o.mux(st.encode())
            if f.stat().st_size < kb * 1024: break
        print(f'{name}-{s}', W, H, n, 'crf', crf, f.stat().st_size // 1024, 'KB', (out / f'{name}-{s}.webp').stat().st_size // 1024, 'KB', flush=True)

for name in sys.argv[1:] or CLIPS: cut(name)
