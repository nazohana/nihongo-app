import sys
from PIL import Image, ImageDraw
src, outdir, names = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
im = Image.open(src).convert('RGB'); W, H = im.size; n = 4
for i, name in enumerate(names):
    r, c = divmod(i, n)
    cell = im.crop((c*W//n, r*H//n, (c+1)*W//n, (r+1)*H//n)).copy()
    w, h = cell.size
    # flood fill near-white from borders with magenta marker
    for x, y in [(0,0),(w-1,0),(0,h-1),(w-1,h-1)] + [(x,0) for x in range(0,w,8)] + [(x,h-1) for x in range(0,w,8)] + [(0,y) for y in range(0,h,8)] + [(w-1,y) for y in range(0,h,8)]:
        if sum(cell.getpixel((x,y))) > 690 and cell.getpixel((x,y)) != (255,0,255):
            ImageDraw.floodfill(cell, (x,y), (255,0,255), thresh=40)
    rgba = cell.convert('RGBA'); px = rgba.load()
    for y in range(h):
        for x in range(w):
            if px[x,y][:3] == (255,0,255): px[x,y] = (0,0,0,0)
    bbox = rgba.getbbox(); rgba = rgba.crop(bbox)
    s = max(rgba.size) + 8; canvas = Image.new('RGBA', (s, s), (0,0,0,0))
    canvas.paste(rgba, ((s-rgba.width)//2, (s-rgba.height)//2))
    canvas.resize((128,128), Image.LANCZOS).save(f'{outdir}/{name}.png', optimize=False)
    print(name, bbox)
