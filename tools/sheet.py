"""python tools/sheet.py out.png cols width file ...   puts stills of tools/out side by side"""
import sys
from PIL import Image
out, cols, w, *fs = sys.argv[1:]; cols, w = int(cols), int(w)
ims = []
for f in fs:
    im = Image.open(f'tools/out/{f}.png').convert('RGB'); im = im.resize((w, im.height * w // im.width)); ims.append(im)
rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]
o = Image.new('RGB', (cols * (w + 8), sum(max(i.height for i in r) + 8 for r in rows)), 'white'); y = 0
for r in rows:
    for i, im in enumerate(r): o.paste(im, (i * (w + 8), y))
    y += max(i.height for i in r) + 8
o.save(f'tools/out/{out}.png')
