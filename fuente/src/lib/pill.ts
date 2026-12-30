/** Mini pills: una pregunta suelta de hiragana, katakana o kanji con cuatro opciones (components/MiniPill.tsx) */
import { KANA, KANA_GROUPS } from '../data/kana'
import { KANJI, KANJI_GROUPS } from '../data/kanji'
import { Asked, drawOne, kanjiUnits } from './engine'
import { giveLevelPrizes } from './levels'
import { slot } from './pearls'
import { pickFresh } from './random'
import { addPillXp, getState, level, recordAnswer, totalXp } from './store'
import type { ItemRef } from './types'

/** Lo que da acertar una. Fija: no se multiplica con el X2 ni el X3, que son de los tests */
export const PILL_XP = 10

const NAMES = { hira: 'Hiragana', kata: 'Katakana', kanji: 'Kanji' }
type Script = keyof typeof NAMES
export interface Pill { script: string; title: string; prompt: string; ja: boolean; options: { text: string; ja: boolean; correct: boolean }[]; /** La solución, para decirla al responder: el carácter y lo que es */ jp: string; note: string; refs: ItemRef[] }

/** Los grupos que ya se han practicado o, si no hay ninguno, el primero: nadie recibe algo que aún no ha visto si puede ser otra cosa */
const known = (ids: string[]) => { const { completed } = getState(), done = ids.filter((id) => id in completed); return done.length ? done : ids.slice(0, 1) }
/** De «ir; marcharse» basta lo primero */
const short = (es: string) => es.split(/[;,]/)[0]

/** Una pregunta nueva. Los alfabetos se turnan y no se repiten los últimos caracteres. */
export function newPill(): Pill {
  const script = pickFresh<Script>('pill', [['hira', 'kata', 'kanji']], (x) => x, 2)!
  if (script === 'kanji') {
    const groups = known(KANJI_GROUPS.map((g) => 'kanji-' + g.id)), k = pickFresh('pill-kanji', [KANJI.filter((x) => groups.includes('kanji-' + x.group))], (x) => x.k, 10)!
    const a = drawOne(kanjiUnits([k]), new Asked(), () => ['meaning'])
    if (a?.kind !== 'choice') throw new Error('Mini pill sin pregunta')
    // Con su furigana: la del ejemplo en el que sale solo o, si no hay, su primera lectura
    const alone = k.ex.find((e) => e.jp[0] === k.k && /^.\{[^{}]+\}$/.test(e.jp))?.jp
    const read = (k.on || k.kun).split(/[・(]/)[0].replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))
    return { script: NAMES.kanji, title: '¿Qué significa?', prompt: k.k, ja: true, options: a.options.map((o) => ({ text: short(o.text), ja: false, correct: o.correct })), jp: alone ?? `${k.k}{${read}}`, note: `significa «${short(k.es)}».`, refs: a.refs }
  }
  const groups = known(KANA_GROUPS.map((g) => g.id).filter((id) => id.startsWith(script))), k = pickFresh('pill-' + script, [KANA.filter((x) => groups.includes(x.group))], (x) => x.k, 20)!
  // Las otras opciones, de su mismo grupo: junto a «ja», «kyo» se descartaría sin leer
  const a = drawOne([{ src: 'kana', item: k, pool: KANA.filter((x) => x.group === k.group) }], new Asked(), () => ['read', 'find'])
  if (a?.kind !== 'choice') throw new Error('Mini pill sin pregunta')
  const ja = a.promptLang === 'ja'
  return { script: NAMES[script], title: ja ? '¿Cómo se lee?' : '¿Cómo se escribe?', prompt: a.prompt, ja, options: a.options.map((o) => ({ text: o.text, ja: !ja, correct: o.correct })), jp: k.k, note: `se lee «${k.r.split('/')[0]}».`, refs: a.refs }
}

/** Experiencia ya guardada que aún va por el aire hacia la barra de nivel: hasta que llega, la barra no la enseña */
const air = slot<number>()
let flying = 0
export const useXpInAir = () => air.use() ?? 0
const setAir = (n: number) => { flying += n; air.set(flying) }

/** Apunta la respuesta: un fallo va a Repaso, como en los tests, y un acierto da su experiencia en ese momento. Devuelve cómo hacerla llegar a la barra de nivel, una sola vez: volando desde un sitio de la pantalla o, sin él, ya. */
export function answerPill({ refs }: Pill, ok: boolean): (from?: Element) => void {
  const before = level(totalXp(getState())).lv
  recordAnswer(refs, ok, false)
  if (ok) setAir(PILL_XP)
  addPillXp(ok ? PILL_XP : 0)
  const after = level(totalXp(getState())).lv
  let left = ok
  // Los premios de nivel salen al llegar, para que su ventana no tape la felicitación
  const land = () => { setAir(-PILL_XP); giveLevelPrizes(before, after) }
  return (from) => {
    if (!left) return
    left = false
    if (from) flyXp(from, PILL_XP, land)
    else land()
  }
}

/** «+10» que aparece encima de `from`, y encoge y se desvanece hasta la barra de nivel de arriba */
function flyXp(from: Element, n: number, land: () => void) {
  const chip = document.querySelector('.topbar .level-chip'), a = from.getBoundingClientRect(), b = chip?.querySelector('.spark-bar')?.getBoundingClientRect()
  if (!a.width || !b?.width || matchMedia('(prefers-reduced-motion: reduce)').matches) return land()
  const el = document.createElement('div')
  el.className = 'xp-fly'
  el.setAttribute('aria-hidden', 'true')
  el.innerHTML = `+${n}<img src="./icons/experiencia.webp" alt="">`
  document.body.append(el)
  const at = (r: DOMRect, y = .5) => `translate(${r.x + r.width / 2}px, ${Math.max(60, r.y + r.height * y)}px) translate(-50%, -50%)`
  const start = at(a, .12), end = `translate(${b.x + b.width / 2}px, ${b.y + b.height / 2}px) translate(-50%, -50%)`
  const run = el.animate([
    { offset: 0, transform: `${start} scale(.2)`, opacity: 0, easing: 'ease-out' },
    { offset: .14, transform: `${start} scale(1.25)`, opacity: 1, easing: 'ease-in-out' },
    { offset: .24, transform: `${start} scale(1)`, opacity: 1 },
    { offset: .5, transform: `${start} scale(1)`, opacity: 1, easing: 'cubic-bezier(.5, 0, .7, .6)' },
    { offset: .9, opacity: .8 },
    { offset: 1, transform: `${end} scale(.22)`, opacity: 0 },
  ], { duration: 1700, fill: 'both' })
  run.onfinish = run.oncancel = () => {
    run.onfinish = run.oncancel = null
    el.remove()
    chip!.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' })
    land()
  }
}
