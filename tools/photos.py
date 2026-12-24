"""The brand's own photos (from balbee.az, kept in .footage/brand) as webp in two widths, plus icons and share pictures."""
from pathlib import Path
from PIL import Image, ImageOps
root = Path(__file__).resolve().parents[1]
src, out = root / '.footage/brand', root / 'public/media/photo'
G = ['dab0zcgbuucmqqp3tuuj', 'g8bpzrfxikafbdpq4nfx', 'ltyj0ahqhq3ivlrwmput', 'nyylzc5qnowactbzwtpl', 'fwp3xgf0rnllqskfgqly', 'w6qlxnt8q61bmnjzsexi', 'ssczbdj3ycpuq0o55msg', 'eoqkehporwsmnphtufhs', 'sxjy9geamyfutbfoivuz']
P = {'jar-forest': 'n14bwnvydysziuepbgx7', 'pollen': 'kudrtbjkf06kfaxzmbph', 'comb': 'eauh1khv6rd6cm52bskp', 'zabrus': 'sznfat5qyz3hxegyhzyw', 'perqa': 'sv4sgcdmckaswarhxl6f', 'post': 'paywznq0ui8eegatnoxh'}
def get(n):
    im = Image.open(next(src.glob(f'cl-{n}.*'))); return ImageOps.exif_transpose(im)
sizes = {}
for i, n in enumerate(G, 1):
    im = get(n).convert('RGB')
    im.thumbnail((1600, 1600), Image.LANCZOS); im.save(out / f'g{i}.webp', quality=80, method=6)
    s = im.copy(); s.thumbnail((720, 960), Image.LANCZOS); s.save(out / f'g{i}-s.webp', quality=76, method=6)
    sizes[f'g{i}'] = im.size
for k, n in P.items():
    im = get(n)
    if im.mode == 'RGBA': im = im.crop(im.getbbox())
    im.thumbnail((1000, 1000), Image.LANCZOS); im.save(out / f'{k}.webp', quality=82, method=6); sizes[k] = im.size
Image.open(out / 'jar-forest.webp').save(out / 'jar-mountain.webp', quality=82); sizes['jar-mountain'] = sizes['jar-forest']
import json; (root / 'src/data/photos.json').write_text(json.dumps(sizes))
# icons
logo = Image.open(root / 'tools/src-img/logo.png').convert('RGBA'); logo = logo.crop(logo.getbbox())
for name, s, bg in (('icon-192.png', 192, None), ('icon-512.png', 512, None), ('apple-touch-icon.png', 180, '#fff8e1')):
    c = Image.new('RGBA', (s, s), bg or (0, 0, 0, 0)); l = logo.copy(); l.thumbnail((int(s * .94),) * 2, Image.LANCZOS)
    c.alpha_composite(l, ((s - l.width) // 2, (s - l.height) // 2)); c.save(root / 'public' / name)
# share picture: the brand's own jars
(root / 'public/og').mkdir(exist_ok=True)
im = ImageOps.fit(get(G[0]).convert('RGB'), (1200, 630), Image.LANCZOS, centering=(.5, .45)); im.save(root / 'public/og/home.jpg', quality=86)
print(sizes)

# Soft grounds behind the two honeys: a frame of the forest film, and the hills behind our own hives (g2).
from PIL import ImageFilter, ImageOps
from pathlib import Path
_out = Path(__file__).resolve().parent.parent / 'public/media'
for _name, _src in (('bg-forest', 'film/forest-w.webp'), ('bg-hills', 'photo/g2.webp')):
    if not (_out / f'photo/{_name}.webp').exists():
        _im = ImageOps.fit(Image.open(_out / _src).convert('RGB'), (1200, 1000))
        _im.filter(ImageFilter.GaussianBlur(9)).save(_out / f'photo/{_name}.webp', quality=78)
