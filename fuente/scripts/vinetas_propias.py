"""Recorta las láminas propias, les pone el bocadillo y las guarda en public/manga/p-<id>.webp.
Uso: python3 vinetas_propias.py <carpeta con p1.png…p9.png> <carpeta con @fontsource/m-plus-rounded-1c>
Los textos salen de content/vinetas_propias.txt; el orden de cada lámina, de laminas_propias.py."""
import html, json, re, subprocess, sys
from pathlib import Path
from PIL import Image
from cut_scenes import panel
from laminas_propias import SHEETS

ROOT = Path(__file__).resolve().parents[1]
S, UP = 640, 150  # lado de la viñeta y lo que se alarga por arriba para el bocadillo

def ruby(jp):
    t = re.sub(r'([\u3400-\u9fff々0-9０-９]+)\{([^}]*)\}', r'<ruby>\1<rt>\2</rt></ruby>', html.escape(jp))
    return ' '.join(f'<span>{w}</span>' for w in t.split(' '))

PAGE = f'''<meta charset=utf8><link rel=stylesheet href="FONT"><style>
body{{margin:0;width:{S}px;height:{S + UP}px;position:relative;font:800 33px/1.75 'M PLUS Rounded 1c';color:#111}}
img{{position:absolute;inset:0}} span{{white-space:nowrap;display:inline-block}} rt{{font-size:15px;font-weight:800}}
#b{{position:absolute;top:18px;left:50%;transform:translateX(-50%);width:max-content;max-width:520px;padding:12px 34px 14px;background:#fff;border:4px solid #111;border-radius:60px;text-align:center;text-wrap:balance;box-sizing:border-box}}
svg{{position:absolute;overflow:visible;left:0;top:0}}</style><img id=i><div id=b></div><svg width=1 height=1><path id=t fill=#fff stroke=#111 stroke-width=4 stroke-linejoin=round /></svg>'''

# El bocadillo lo maqueta el navegador, que sabe poner el furigana.
SHOOT = r'''
const { chromium } = require('playwright'), fs = require('fs'), dir = process.argv[1]
;(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 640, height: 790 } })
  await pg.goto('file://' + dir + '/base.html')
  for (const [id, jp, x] of JSON.parse(fs.readFileSync(dir + '/jobs.json'))) {
    const low = await pg.evaluate(async ([id, jp, x]) => {
      const i = document.getElementById('i'); i.src = 'x-' + id + '.png'; await i.decode()
      const b = document.getElementById('b'); b.innerHTML = jp
      await document.fonts.load("800 33px 'M PLUS Rounded 1c'", b.textContent)
      const r = b.getBoundingClientRect(), y = r.bottom - 5, to = x * 6.4
      const at = Math.max(r.left + 60, Math.min(r.right - 60, to))
      const t = document.getElementById('t')
      t.setAttribute('d', `M${at - 14} ${y} L${at + (to - at) * .5 + 4} ${y + 34} L${at + 14} ${y}`)
      return r.bottom
    }, [id, jp, x])
    if (low > 270) console.log('bocadillo alto', id, low)
    await pg.screenshot({ path: dir + '/y-' + id + '.png' })
  }
  await br.close()
})().catch((e) => { console.error(e); process.exit(1) })'''

def main():
    src, font = map(Path, sys.argv[1:3])
    text = {}
    blocks = re.split(r'^# ', (ROOT / 'content/vinetas_propias.txt').read_text(), flags=re.M)[1:]
    for b in blocks:
        head, jp = b.split('\n')[:2]
        pid, _, x, _ = head.split('|')
        text[pid] = (jp, int(x))
    (src / 'base.html').write_text(PAGE.replace('FONT', (font / '800.css').resolve().as_uri()))
    jobs = []
    for sheet, cells in SHEETS.items():
        im = Image.open(src / f'{sheet}.png').convert('L')
        W, H = im.size
        for j, (pid, _) in enumerate(cells):
            r, c = divmod(j, 3)
            b = panel(im, (c * W // 3, r * H // 3, (c + 1) * W // 3, (r + 1) * H // 3))
            art = im.crop((b[0] + 6, b[1] + 6, b[2] - 7, b[3] - 7)).resize((S, S), Image.LANCZOS)
            full = Image.new('L', (S, S + UP))
            full.paste(art.crop((0, 2, S, 4)).resize((S, UP + 4)), (0, 0))
            full.paste(art, (0, UP))
            full.save(src / f'x-{pid}.png')
            jobs.append([pid, ruby(text[pid][0]), text[pid][1]])
    (src / 'jobs.json').write_text(json.dumps(jobs))
    subprocess.run(['node', '-e', SHOOT, str(src.resolve())], check=True)
    for pid, *_ in jobs:
        Image.open(src / f'y-{pid}.png').convert('L').save(ROOT / f'public/manga/p-{pid}.webp', quality=72, method=6)

if __name__ == '__main__':
    main()
