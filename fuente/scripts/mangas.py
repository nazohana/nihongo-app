"""Pone los bocadillos y las onomatopeyas a las páginas de content/mangas.txt y las guarda en public/manga/h-<id>.webp; las viñetas, en src/data/mangaCells.ts.
Uso: python3 scripts/mangas.py [id…]   (con Playwright y las letras de /mnt/project-files/nihongo-app/letreros/letras)
Las páginas sin texto las dibuja la IA de Figma (generate_image, gpt-image-2.5-sunburst, 1536x2048); el encargo está en el README, «Mangas»."""
import html, json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
FILES = Path('/mnt/project-files/nihongo-app')
W, H, ZOOM = 960, 1280, 1.25  # medidas del dibujo y cuánto se amplía al guardarlo, para que el texto se lea nítido

def runs(a):
    out, s = [], None
    for i, v in enumerate([*a, False]):
        if v and s is None: s = i
        if not v and s is not None:
            if i - s > 60: out.append((s, i))
            s = None
    return out

def cells(d, x0, y0, x1, y1):
    """Viñetas, separadas por pasillos blancos, en orden de lectura: de arriba abajo y de derecha a izquierda"""
    sub = d[y0:y1, x0:x1]
    r, c = runs(sub.mean(1) > .004), runs(sub.mean(0) > .004)
    if len(r) > 1: return [b for s in r for b in cells(d, x0, y0 + s[0], x1, y0 + s[1])]
    if len(c) > 1: return [b for s in reversed(c) for b in cells(d, x0 + s[0], y0, x0 + s[1], y1)]
    a = (x0 + c[0][0], y0 + r[0][0], x0 + c[0][1], y0 + r[0][1])
    return [a] if a == (x0, y0, x1, y1) else cells(d, *a)

def ruby(jp):
    cols = [re.sub(r'([\u3400-\u9fff々]+)\{([^}]*)\}', r'<ruby>\1<rt>\2</rt></ruby>', html.escape(c)).replace(' ', '') for c in re.split('[/~]', jp.strip())]
    return ''.join(f'<p>{c}</p>' for c in cols)

def parse():
    out = {}
    for b in re.split(r'^@', (ROOT / 'content/mangas.txt').read_text(), flags=re.M)[1:]:
        lines = b.strip().split('\n')
        says, sfx = [], []
        for l in lines[1:]:
            if m := re.match(r'\*([\d,.v-]+) (\S+) \|', l):
                x, y, size, turn, *v = m[1].split(',')
                sfx.append(dict(x=+float(x), y=float(y), size=float(size), turn=float(turn), v=bool(v), text=m[2]))
            elif m := re.match(r'[^#?=!*-][^@|]*@(\d+),(\d+)(?:,(\d+))?(?:>(\d+),(\d+))?: (.*?) \|', l):
                says.append(dict(x=int(m[1]), y=int(m[2]), size=int(m[3] or 33), to=[int(m[4]), int(m[5])] if m[4] else None, html=ruby(m[6]), loud='！' in m[6]))
        out[lines[0].split('|')[0]] = dict(says=says, sfx=sfx)
    return out

PAGE = '''<meta charset=utf8><style>
@font-face{font-family:M;src:url("LETRAS/ShipporiAntique-Regular.ttf")} @font-face{font-family:S;src:url("LETRAS/ReggaeOne-Regular.ttf")}
body{margin:0;width:960px;height:1280px;position:relative;overflow:hidden;font-family:M;color:#000} img,svg{position:absolute;left:0;top:0;width:960px;height:1280px}
.b{position:absolute;writing-mode:vertical-rl;padding:20px 17px 20px 11px;text-orientation:mixed;-webkit-text-stroke:.5px #000;line-height:1.52}
.b p{margin:0;white-space:nowrap} rt{font-size:.47em;-webkit-text-stroke:.2px #000}
.s{position:absolute;font-family:S;line-height:1;white-space:nowrap;letter-spacing:-.06em;color:#000;-webkit-text-stroke:.17em #fff;paint-order:stroke fill}
</style><img id=i><svg id=v viewBox="0 0 960 1280"></svg><div id=t></div>'''

# El bocadillo es un óvalo algo cuadrado que se ajusta a su texto, con el pico hacia quien habla
SHOOT = r'''
const { chromium } = require('playwright'), fs = require('fs'), dir = process.argv[1], zoom = +process.argv[2]
;(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 960, height: 1280 }, deviceScaleFactor: zoom })
  await pg.goto('file://' + dir + '/base.html')
  for (const [id, job] of Object.entries(JSON.parse(fs.readFileSync(dir + '/jobs.json')))) {
    const bad = await pg.evaluate(async ([id, job]) => {
      const i = document.getElementById('i'), t = document.getElementById('t'), v = document.getElementById('v'), bad = []
      i.src = id + '.png'; await i.decode(); t.innerHTML = ''; v.innerHTML = ''
      await Promise.all([document.fonts.load('20px M', 'あ'), document.fonts.load('20px S', 'ア')])
      for (const s of job.sfx) {
        const e = document.createElement('div'); e.className = 's'; e.textContent = s.text
        e.style.cssText = `left:${s.x}px;top:${s.y}px;font-size:${s.size}px;transform:translate(-50%,-50%) rotate(${s.turn}deg) ${s.v ? '' : 'skewX(-8deg)'};${s.v ? 'writing-mode:vertical-rl' : ''}`
        t.append(e)
        // Ninguna pasa a la viñeta de al lado: se enseñan de una en una
        const c = job.cells.find((c) => s.x > c[0] && s.x < c[2] && s.y > c[1] && s.y < c[3]), q = e.getBoundingClientRect()
        if (!c || q.left < c[0] || q.right > c[2] || q.top < c[1] || q.bottom > c[3]) bad.push(`${s.text} ${[q.left, q.top, q.right, q.bottom].map(Math.round)} en ${c}`)
      }
      for (const b of job.says) {
        const e = document.createElement('div'); e.className = 'b'; e.innerHTML = b.html; e.style.cssText = `right:${960 - b.x}px;top:${b.y}px;font-size:${b.size}px`; t.append(e)
        const r = e.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2, rx = r.width / 2, ry = r.height / 2, n = 3.4
        const cell = job.cells.find((c) => b.x - 5 > c[0] && b.x - 5 < c[2] && b.y + 5 > c[1] && b.y + 5 < c[3])
        if (!cell || r.left < cell[0] - 1 || r.right > cell[2] + 1 || r.top < cell[1] - 1 || r.bottom > cell[3] + 1) bad.push([e.textContent, r.left, r.top, r.right, r.bottom, cell].join(' '))
        const at = (a) => { const c = Math.cos(a), s = Math.sin(a); return [cx + Math.sign(c) * Math.abs(c) ** (2 / n) * rx, cy + Math.sign(s) * Math.abs(s) ** (2 / n) * ry] }
        const pts = Array.from({ length: 120 }, (_, k) => at(k / 120 * 2 * Math.PI))
        if (b.to) {
          // El pico sale del punto más cercano y no llega hasta la boca
          const near = pts.map((p, k) => [Math.hypot(p[0] - b.to[0], p[1] - b.to[1]), k]).sort((p, q) => p[0] - q[0])[0][1], far = Math.hypot(pts[near][0] - b.to[0], pts[near][1] - b.to[1])
          const part = Math.min(.62, 62 / far), tip = [pts[near][0] + (b.to[0] - pts[near][0]) * part, pts[near][1] + (b.to[1] - pts[near][1]) * part]
          const base = (d) => { let k = near, sum = 0; while (sum < 12) { const q = (k + d + 120) % 120; sum += Math.hypot(pts[q][0] - pts[k][0], pts[q][1] - pts[k][1]); k = q } return k }
          const from = base(-1), to = base(1), out = []
          for (let k = to; k !== from; k = (k + 1) % 120) out.push(pts[k])
          pts.splice(0, 120, ...out, pts[from] ?? out[0], tip)
        }
        v.insertAdjacentHTML('beforeend', `<path d="M${pts.map((p) => p.map((x) => x.toFixed(1)).join(' ')).join('L')}Z" fill="#fff" stroke="#000" stroke-width="${b.loud ? 4.5 : 3}" stroke-linejoin="round"/>`)
      }
      return bad
    }, [id, job])
    for (const b of bad) console.log('se sale de la viñeta:', id, b)
    await pg.screenshot({ path: `${dir}/out-${id}.png` })
  }
  await br.close()
})().catch((e) => { console.error(e); process.exit(1) })'''

def main():
    todo = parse()
    only = sys.argv[1:] or list(todo)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        (tmp / 'base.html').write_text(PAGE.replace('LETRAS', (FILES / 'letreros/letras').as_uri()))
        data = {}
        for id, job in todo.items():
            im = Image.open(FILES / f'manga-historias/{id}.png').convert('L')
            assert im.size == (W, H), id
            d = np.array(im)
            data[id] = job['cells'] = [[int(v) for v in c] for c in cells(d < 200, 0, 0, W, H)]
            assert len(job['cells']) == 4, f'{id}: {len(job["cells"])} viñetas'
            # El papel, blanco del todo
            out = np.full_like(d, 255)
            for x0, y0, x1, y1 in job['cells']: out[y0:y1, x0:x1] = d[y0:y1, x0:x1]
            if id in only: Image.fromarray(out).save(tmp / f'{id}.png')
        (tmp / 'jobs.json').write_text(json.dumps({k: todo[k] for k in only}))
        subprocess.run(['node', '-e', SHOOT, str(tmp), str(ZOOM)], check=True)
        for id in only: Image.open(tmp / f'out-{id}.png').convert('L').save(ROOT / f'public/manga/h-{id}.webp', quality=70, method=6)
    body = '\n'.join(f"  {k}: {json.dumps(v)}," for k, v in data.items())
    (ROOT / 'src/data/mangaCells.ts').write_text(f'/** Dónde está cada viñeta, en orden de lectura: izquierda, arriba, derecha y abajo en una página de {W}x{H}. Lo escribe scripts/mangas.py: no editar a mano. */\nexport const MANGA_CELLS: Record<string, number[][]> = {{\n{body}\n}}\n')

if __name__ == '__main__':
    main()
