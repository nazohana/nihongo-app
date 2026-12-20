import json, sys
from PIL import Image
sheets = json.load(open(sys.argv[1])); sdir, out = sys.argv[2], sys.argv[3]
for k, sh in enumerate(sheets):
    im = Image.open(f'{sdir}/s{k}.png').convert('RGB'); W, H = im.size
    g = im.convert('L')
    for j, sid in enumerate(sh['ids']):
        r, c = divmod(j, 2)
        box = (c*W//2, r*H//2, (c+1)*W//2, (r+1)*H//2)
        q = g.crop(box)
        # dark pixel mask -> projection to find border lines
        m = q.point(lambda v: 255 if v < 90 else 0)
        w, h = q.size
        cols = [sum(1 for y in range(0, h, 2) if m.getpixel((x, y))) for x in range(w)]
        rows = [sum(1 for x in range(0, w, 2) if m.getpixel((x, y))) for y in range(h)]
        thr_c, thr_r = 0.5*h/2, 0.5*w/2
        xs = [x for x, v in enumerate(cols) if v > thr_c]; ys = [y for y, v in enumerate(rows) if v > thr_r]
        x0, x1 = (min(xs), max(xs)) if xs else (20, w-20); y0, y1 = (min(ys), max(ys)) if ys else (20, h-20)
        ins = 12
        crop = im.crop((box[0]+x0+ins, box[1]+y0+ins, box[0]+x1-ins, box[1]+y1-ins))
        s = min(crop.size); crop = crop.crop(((crop.width-s)//2, (crop.height-s)//2, (crop.width-s)//2+s, (crop.height-s)//2+s))
        crop.resize((360, 360), Image.LANCZOS).save(f'{out}/{sid}.webp', quality=72)
        print(sid, x0, y0, x1, y1)
