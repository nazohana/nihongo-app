/** Mini pills: una pregunta suelta de alfabetos, de vocabulario o de historia con cuatro opciones (components/MiniPill.tsx) */
import { ALIKE, EXPRESSIONS, GAPS, type Expression } from '../data/expressions'
import { HISTORY } from '../data/history'
import { KANA, KANA_GROUPS } from '../data/kana'
import { KANJI, KANJI_GROUPS } from '../data/kanji'
import { VOCAB, VOCAB_CATS } from '../data/vocab'
import { CASUAL } from '../data/casual'
import { Asked, drawOne, grammarUnits, ITEM_BY_ID, kanjiUnits, trapPool } from './engine'
import { known, knownLessons, lessonSection, sectionName, TESTS } from './pillTests'
import { blankOf, fillBlank } from './reading'
import { giveLevelPrizes } from './levels'
import { toPlain } from './furigana'
import { slot } from './pearls'
import { pick, pickFresh, shuffle } from './random'
import { isWordFilter, wordKinds, type ReelFilter } from './reelFilters'
import { areasOf, nextArea, type Area } from './skills'
import type { Step } from './route'
import { addPillXp, getState, isAudioOff, level, recordAnswer, totalXp } from './store'
import type { Activity, ItemRef, Subtopic, VocabWord } from './types'
import { shortEs } from './visual'

/** Lo que da acertar una. Fija: no se multiplica con el X2 ni el X3, que son de los tests */
export const PILL_XP = 10
/** En los Reels, menos, porque salen sin fin; y un extra por cada tantos aciertos seguidos */
export const REEL_XP = 5, RUN = 5, RUN_XP = 10
/** Aciertos seguidos en los Reels. En este dispositivo: siguen al cerrar la app o al cambiar de día, y un fallo los pone a cero */
const RUN_KEY = 'nihongo-reels-run'
/** ¿Cierra esta respuesta otras RUN seguidas? Se mira antes de apuntarla (answerPill) */
export const closesRun = (ok: boolean) => { try { return ok && ((+localStorage.getItem(RUN_KEY)! || 0) + 1) % RUN === 0 } catch { return false } }
const hits = (ok: boolean) => {
  let n = 0
  try { n = ok ? (+localStorage.getItem(RUN_KEY)! || 0) + 1 : 0; localStorage.setItem(RUN_KEY, `${n}`) } catch { /* sin almacenamiento, no hay racha */ }
  return n
}

const NAMES = { hira: 'Hiragana', kata: 'Katakana', kanji: 'Kanji' }
type Script = keyof typeof NAMES
export interface Pill { /** La actividad de la que sale una que aquí se pregunta a su manera: para apuntarla en su carta si es de la que toca (cardFor) */ from?: Activity; /** Un manga o una historieta con sus preguntas, en forma de chat (components/ReelChat.tsx) */ chat?: Extract<Activity, { kind: 'manga' | 'comic' }>; /** La carta de la Ruta que se prueba con ella en «Libre» (trialStep, en lib/routeReels.ts) */ trial?: Step; /** La actividad del test de la que sale, para apuntarla en «En ruta» (lib/routeReels.ts) */ act?: Activity; /** De qué área cuenta (lib/skills.ts) */ area?: Area; /** De una lección: se completa o se traduce una frase suya, y después ofrece su test entero */ lesson?: Subtopic; /** Su sección, encima del título (sectionName) */ script: string; /** El título es la pregunta en japonés */ titleJa?: true; /** De vocabulario */ words?: true; /** De historia: la pregunta es el título, y lo grande, de qué va */ history?: true; title: string; prompt: string; ja: boolean; options: { text: string; ja: boolean; correct: boolean; /** Ilustración en vez del texto (public/scenes) */ img?: string; caption?: string }[]; /** Una expresión habitual: se lee y se escucha a la vez */ phrase?: true; /** De los tests (lib/pillTests.ts) */ test?: true; /** Un minijuego en vez de opciones (components/GameAct.tsx) */ game?: Extract<Activity, { kind: 'game' }>; /** Debajo de lo grande: la traducción o una pista */ context?: string; /** Se escucha en vez de leerse */ speak?: string; /** Viñetas, con la de `focus` marcada */ images?: string[]; focus?: number; /** Opciones largas: una debajo de otra */ stack?: boolean; /** La frase con la respuesta entre corchetes, para partir bien sus palabras (Words) */ gap?: string; /** La solución, para decirla al responder: el carácter y lo que es. Sin carácter, `note` lo dice todo */ jp: string; note: string; refs: ItemRef[] }

/** De «ir; marcharse» basta lo primero */
const short = (es: string) => es.split(/[;,]/)[0]

/** Dónde está: `historia`, en Home; en los reels, de todo al azar */
export type PillPlace = 'historia' | 'reels'

/** Palabras cortas, que caben en la tarjeta. Las del N4, solo con el N4 abierto */
const fits = (w: VocabWord) => !/[〜~…]/.test(w.jp) && toPlain(w.jp).length <= 7 && shortEs(w.es).length > 0 && shortEs(w.es).length <= 16 && (w.src !== 'N4' || getState().unlocked.N4)
let made: { n4: boolean; words: VocabWord[] } | undefined
const fitting = () => { const n4 = getState().unlocked.N4; if (made?.n4 !== n4) made = { n4, words: VOCAB.filter(fits) }; return made.words }
/** Una palabra de las categorías ya practicadas o, si no hay, de la primera */
function wordPill(only?: VocabWord[]): Pill {
  const cats = known(VOCAB_CATS.map((c) => 'voc-' + c.id)), words = fitting()
  const w = only ? pickFresh('pill-coloquial', [only.filter(fits)], (x) => x.jp, 20)! : pickFresh('pill-palabra', [words.filter((x) => cats.includes('voc-' + x.cat)), words], (x) => x.jp, 20)!
  // Ninguna opción puede significar lo mismo que otra, tampoco al quitar los matices: 父 y お父さん son «padre»
  const used = new Set([shortEs(w.es).toLowerCase()]), mates = (list: VocabWord[]) => shuffle(list).filter((x) => { const es = shortEs(x.es).toLowerCase(); return !used.has(es) && !!used.add(es) })
  const pool = mates(trapPool(w, words.filter((x) => x.cat === w.cat), words))
  if (pool.length < 3) pool.push(...mates(words))
  const a = drawOne([{ src: 'vocab', item: w, pool, fixed: true }], new Asked(), () => ['jpToEs', 'esToJp'])
  if (a?.kind !== 'choice') throw new Error('Mini pill sin pregunta')
  const ja = a.promptLang === 'ja', es = shortEs(w.es)
  // «Países» daría la respuesta de 国, «país»: entonces, sin la categoría
  const named = sectionName('Vocabulario', VOCAB_CATS.find((c) => c.id === w.cat)?.title), section = named.toLowerCase().includes(es.toLowerCase().slice(0, 5)) ? 'Vocabulario' : named
  return { from: a, script: section, words: true, title: ja ? '¿Qué significa?' : '¿Cómo se dice?', prompt: ja ? w.jp : es, ja, options: a.options.map((o) => ({ text: ja ? shortEs(o.text) : o.text, ja: !ja, correct: o.correct })), jp: w.jp, note: `significa «${es}».`, refs: a.refs }
}

/** Una pregunta nueva para ese sitio */
export const newPill = (place: PillPlace) => (place === 'reels' ? pick([() => scriptPill(), () => wordPill(), historyPill]) : historyPill)()

/** De qué puede ser un reel, por áreas: las preguntas sueltas de aquí y las de los ejercicios de los tests (TESTS, en lib/pillTests.ts) */
const KINDS: Record<Area, Record<string, () => Pill | undefined>> = {
  hira: { letra: () => scriptPill('hira'), letrero: TESTS.letreroHira, portada: TESTS.portadaHira, juego: TESTS.juegoHira },
  kata: { letra: () => scriptPill('kata'), letrero: TESTS.letreroKata, sitio: TESTS.sitio, portada: TESTS.portadaKata, juego: TESTS.juegoKata },
  kanji: { letra: () => scriptPill('kanji'), lectura: TESTS.lectura, portada: TESTS.portadaKanji, juego: TESTS.juegoKanji },
  palabra: { palabra: () => wordPill(), letrero: TESTS.letrero, dibujo: TESTS.dibujo, juego: TESTS.juegoPalabra },
  gramatica: { leccion: lessonPill, frase: TESTS.frase, verbo: TESTS.verbo, vineta: TESTS.vineta, manga: TESTS.manga, juego: TESTS.juego },
  escucha: { oido: TESTS.escucha },
  expresion: { expresion: phrasePill, coloquial: casualPill, viaje: TESTS.viaje, juego: TESTS.juegoViaje },
  historia: { historia: historyPill },
}
/** Un minijuego cada cuántos reels: nunca antes de los primeros ni después de los segundos, si el área tiene. `since`: los que han pasado desde el último */
const GAME_MIN = 3, GAME_MAX = 5
let since = GAME_MIN - 1
/** Una para la pestaña Reels: el área, según lo que se falla y lo que se ha pedido (lib/skills.ts); dentro de ella, sus ejercicios se turnan. Con filtros, solo de lo elegido, por turnos */
export function feedPill(picked: ReelFilter[] = []): Pill {
  for (let i = 0; i < 24; i++) {
    const filter = picked.length ? pickFresh('pill-filtro', [picked], (x) => x, picked.length - 1)! : nextArea(getState())
    if (isWordFilter(filter)) {
      const kinds = wordKinds(filter), kind = pickFresh('pill-' + filter, [Object.keys(kinds)], (x) => x, Object.keys(kinds).length - 2)!, pill = kinds[kind]()
      if (pill) return { ...pill, area: kind === 'conjuga' || kind === 'frase' ? 'gramatica' : 'palabra' }
      continue
    }
    const area = filter, all = Object.keys(KINDS[area]), kinds = since >= GAME_MIN - 1 ? all : all.filter((x) => x !== 'juego')
    const due = since >= GAME_MAX - 1 && all.includes('juego')
    const pill = KINDS[area][due ? 'juego' : pickFresh('pill-' + area, [kinds], (x) => x, kinds.length - 1)!]()
    if (!pill) continue
    since = pill.game ? 0 : since + 1
    return { ...pill, area }
  }
  return { ...wordPill(), area: 'palabra' }
}

const plainOf = (jp: string) => toPlain(jp).replace(/\s/g, '')
/** Una frase de gramática de una lección ya practicada o, si no hay, de la primera abierta. Solo frases y opciones cortas; undefined si no hay ninguna */
function lessonPill(): Pill | undefined {
  const subs = shuffle(knownLessons())
  for (const sub of subs) {
    const a = drawOne(grammarUnits([sub]).filter((u) => u.src === 'grammar' && !u.item.hide && plainOf(u.item.jp).length <= 18 && u.item.es.length <= 44), new Asked(), () => ['blank'])
    const item = a && ITEM_BY_ID.get((a.refs[0] as { id: string }).id)
    if (a?.kind !== 'choice' || !item || a.options.length < 3 || a.options.some((o) => toPlain(o.text).length > 9)) continue
    const es = item.es.replace(/\.$/, '')
    return { from: a, script: lessonSection(sub), lesson: sub, title: `Completa: «${es}»`, prompt: fillBlank(item.jp, '＿＿'), gap: item.jp, ja: true, options: a.options.map((o) => ({ text: o.text, ja: true, correct: o.correct })), jp: fillBlank(item.jp, blankOf(item.jp)!), note: `significa «${es}».`, refs: a.refs }
  }
}

/** Lo que falta en cada expresión que se puede completar */
const gapOf = (jp: string) => GAPS.find(([word]) => jp.includes(word) && EXPRESSIONS.find((x) => x.jp.includes(word))?.jp === jp)
/** Ejercicios con las expresiones habituales: del japonés al español y al revés. Se turnan */
const PHRASES = {
  significa: () => true,
  dice: ({ jp }: Expression) => toPlain(jp).length <= 18,
  escucha: () => !isAudioOff(),
  responde: ({ reply }: Expression) => !!reply,
  completa: ({ jp }: Expression) => !!gapOf(jp),
}
/** Las coloquiales: la palabra suelta o su frase, también en los dos sentidos. A diferencia de las otras, sus fallos van a Repaso, porque son de Vocabulario */
function casualPill(): Pill {
  const kind = pickFresh('pill-coloquial-tipo', [['palabra', 'significa', 'dice', 'escucha', 'completa'].filter((k) => k !== 'escucha' || !isAudioOff())], (k) => k, 3)!
  if (kind === 'palabra') return { ...wordPill(CASUAL.map((x) => x.word)), script: 'Expresiones coloquiales', test: true, phrase: true }
  const x = pickFresh('pill-coloquial', [CASUAL], (y) => y.word.jp, 20)!, { word, phrase: { jp, es, where, wrong } } = x
  // Ni parecidas ni que puedan valer en su sitio: las que comparten un significado, fuera
  const means = (w: VocabWord) => w.es.toLowerCase().split('; '), others = shuffle(CASUAL.filter((y) => !means(y.word).some((m) => means(word).includes(m)))).slice(0, 3)
  const ja = kind === 'dice' || kind === 'completa', said = es.replace(/([^.])\.$/, '$1')
  const texts = kind === 'dice' ? [jp, ...others.map((y) => y.phrase.jp)] : kind === 'completa' ? [word.jp, ...others.map((y) => y.word.jp)] : [es, ...wrong]
  return {
    script: 'Expresiones coloquiales', test: true, phrase: true, ja: true, stack: texts.some((t) => (ja ? toPlain(t).length > 10 : t.length > 32)),
    ...(kind === 'dice' ? { title: `¿Cómo se dice «${said}»?`, prompt: '' } : kind === 'completa' ? { title: `Completa: «${said}»`, prompt: jp.replace(word.jp, '＿＿'), gap: jp.replace(word.jp, `[${word.jp}]`) } : kind === 'escucha' ? { title: `Escucha. ¿Qué ${where}?`, prompt: '', speak: jp } : { title: `¿Qué ${where}?`, prompt: jp, speak: jp }),
    options: shuffle(texts.map((text, i) => ({ text, ja, correct: !i }))), jp, refs: [{ src: 'vocab', id: word.id }],
    note: `es «${said}». «${word.jp}»${word.src ? ', informal,' : ''} es «${short(word.es)}».`,
  }
}
function phrasePill(): Pill {
  const kind = pickFresh('pill-expresion-tipo', [(Object.keys(PHRASES) as (keyof typeof PHRASES)[]).filter((k) => EXPRESSIONS.some(PHRASES[k]))], (k) => k, 3)!
  const x = pickFresh('pill-expresion', [EXPRESSIONS.filter(PHRASES[kind])], (y) => y.jp, 40)!, { jp, es, where, wrong, reply } = x
  const said = `«${es.replace(/([^.])\.$/, '$1')}»`, note = `es ${said}.${kind === 'responde' ? ` Se responde «${reply![0]}»` : x.note ? ' ' + x.note : ''}`
  const make = (title: string, texts: string[], more: Partial<Pill>): Pill => {
    const ja = kind !== 'significa' && kind !== 'escucha'
    return {
      script: 'Expresiones habituales', test: true, phrase: true, title, prompt: '', ja: true, stack: texts.some((t) => (ja ? toPlain(t).length > 10 : t.length > 32)),
      options: shuffle(texts.map((text, i) => ({ text, ja, correct: !i }))), jp, note, refs: [], ...more,
    }
  }
  if (kind === 'escucha') return make(`Escucha. ¿Qué ${where}?`, [es, ...wrong], { speak: jp })
  if (kind === 'responde') return make(`¿Qué ${where.replace(/^te dicen? /, 'respondes ').replace('respondes alguien', 'respondes a alguien')}?`, reply!, { prompt: jp, speak: jp })
  if (kind === 'completa') { const gap = gapOf(jp)!; return make(`Completa: ${said}`, gap, { prompt: jp.replace(gap[0], '＿＿'), gap: jp.replace(gap[0], `[${gap[0]}]`) }) }
  if (kind === 'dice') {
    // Mejor las que se oyen en el mismo sitio: así no basta con reconocer una palabra
    const others = EXPRESSIONS.filter((y) => y !== x && PHRASES.dice(y) && y.es !== es && !ALIKE.some((two) => two.includes(jp) && two.includes(y.jp)))
    const near = shuffle(others.filter((y) => y.where === where)), rest = shuffle(others.filter((y) => y.where !== where && /[?¿]/.test(y.es) === /[?¿]/.test(es)))
    return make(`¿Cómo se dice ${said}?`, [jp, ...[...near, ...rest].slice(0, 3).map((y) => y.jp)], {})
  }
  return make(`¿Qué ${where}?`, [es, ...wrong], { prompt: jp, speak: jp })
}

function historyPill(): Pill {
  const x = pickFresh('pill-historia', [HISTORY], (y) => y.q, 50)!
  return { script: 'Historia de Japón', history: true, title: x.q, prompt: x.sign, ja: true, options: shuffle(x.options.map((text, i) => ({ text, ja: false, correct: !i }))), jp: x.jp, note: x.note, refs: [] }
}

/** Unas veces, primero lo que está en Repaso, que es lo que se ha fallado */
const again = <T extends { k: string }>(list: T[], src: 'kana' | 'kanji') => (Math.random() < .4 ? [list.filter((x) => getState().review[`${src}:${x.k}`]), list] : [list])
/** Los alfabetos se turnan y no se repiten los últimos caracteres. */
function scriptPill(only?: Script): Pill {
  const script = only ?? pickFresh<Script>('pill', [['hira', 'kata', 'kanji']], (x) => x, 2)!
  if (script === 'kanji') {
    const groups = known(KANJI_GROUPS.map((g) => 'kanji-' + g.id)), k = pickFresh('pill-kanji', again(KANJI.filter((x) => groups.includes('kanji-' + x.group)), 'kanji'), (x) => x.k, 10)!
    const a = drawOne(kanjiUnits([k]), new Asked(), () => ['meaning'])
    if (a?.kind !== 'choice') throw new Error('Mini pill sin pregunta')
    // Con su furigana: la del ejemplo en el que sale solo o, si no hay, su primera lectura
    const alone = k.ex.find((e) => e.jp[0] === k.k && /^.\{[^{}]+\}$/.test(e.jp))?.jp
    const read = (k.on || k.kun).split(/[・(]/)[0].replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))
    return { from: a, script: NAMES.kanji, title: '¿Qué significa?', prompt: k.k, ja: true, options: a.options.map((o) => ({ text: short(o.text), ja: false, correct: o.correct })), jp: alone ?? `${k.k}{${read}}`, note: `significa «${short(k.es)}».`, refs: a.refs }
  }
  const groups = known(KANA_GROUPS.map((g) => g.id).filter((id) => id.startsWith(script))), k = pickFresh('pill-' + script, again(KANA.filter((x) => groups.includes(x.group)), 'kana'), (x) => x.k, 20)!
  // Las otras opciones, de su mismo grupo: junto a «ja», «kyo» se descartaría sin leer
  const a = drawOne([{ src: 'kana', item: k, pool: KANA.filter((x) => x.group === k.group) }], new Asked(), () => ['read', 'find'])
  if (a?.kind !== 'choice') throw new Error('Mini pill sin pregunta')
  const ja = a.promptLang === 'ja'
  return { from: a, script: NAMES[script], title: ja ? '¿Cómo se lee?' : '¿Cómo se escribe?', prompt: a.prompt, ja, options: a.options.map((o) => ({ text: o.text, ja: !ja, correct: o.correct })), jp: k.k, note: `se lee «${k.r.split('/')[0]}».`, refs: a.refs }
}

/** Experiencia ya guardada que aún va por el aire hacia la barra de nivel: hasta que llega, la barra no la enseña */
const air = slot<number>()
let flying = 0
export const useXpInAir = () => air.use() ?? 0
const setAir = (n: number) => { flying += n; air.set(flying) }

/** Apunta la respuesta: un fallo va a Repaso, como en los tests (los de historia no, que no es temario), y un acierto da su experiencia en ese momento. Devuelve cómo hacerla llegar a la barra de nivel, una sola vez: volando desde un sitio de la pantalla o, sin él, ya. */
export function answerPill({ refs, area, history }: Pill, ok: boolean, place: PillPlace): { /** Aciertos seguidos en los Reels, contando este */ run: number; send: (from?: Element) => void } {
  const before = level(totalXp(getState())).lv
  recordAnswer(refs, ok, false, [...new Set([...(area ? [area] : []), ...areasOf(refs)])], area, !history)
  const run = place === 'reels' ? hits(ok) : 0, xp = !ok ? 0 : place === 'reels' ? REEL_XP + (run && run % RUN === 0 ? RUN_XP : 0) : PILL_XP
  if (ok) setAir(xp)
  addPillXp(xp)
  const after = level(totalXp(getState())).lv
  let left = ok
  // Los premios de nivel salen al llegar, para que su ventana no tape la felicitación
  const land = () => { setAir(-xp); giveLevelPrizes(before, after) }
  return { run, send: (from) => {
    if (!left) return
    left = false
    if (from) flyXp(from, xp, land)
    else land()
  } }
}

/** «+10» que aparece encima de `from`, y encoge y se desvanece hasta la barra de nivel de arriba. En la pestaña Reels, la barra va en su fila de arriba. Donde no se ve, en los reels de Home o con esa fila deslizada, sube y se desvanece */
function flyXp(from: Element, n: number, land: () => void) {
  const bar = from.closest('.reels') ? null : document.querySelector(from.closest('.reels-feed') ? '.feed-top .level-chip' : '.topbar:not([hidden]) .level-chip'), chip = bar && bar.getBoundingClientRect().right > 20 ? bar : null, a = from.getBoundingClientRect(), b = chip?.querySelector('.spark-bar')?.getBoundingClientRect()
  if (!a.width || (chip && !b?.width) || matchMedia('(prefers-reduced-motion: reduce)').matches) return land()
  const el = document.createElement('div')
  el.className = 'xp-fly'
  el.setAttribute('aria-hidden', 'true')
  el.innerHTML = `+${n}<img src="./icons/experiencia.webp" alt="">`
  document.body.append(el)
  const at = (r: DOMRect, y = .5) => `translate(${r.x + r.width / 2}px, ${Math.max(60, r.y + r.height * y)}px) translate(-50%, -50%)`
  const start = at(a, .12), end = b ? `translate(${b.x + b.width / 2}px, ${b.y + b.height / 2}px) translate(-50%, -50%)` : `translate(${a.x + a.width / 2}px, 40px) translate(-50%, -50%)`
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
    chip?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' })
    chip?.querySelector('.bar')?.animate([{ boxShadow: '0 0 0 4px #ffd84d, 0 0 18px 8px #ffd84d' }, { boxShadow: '0 0 0 0 #ffd84d00, 0 0 0 0 #ffd84d00' }], { duration: 1100, easing: 'ease-in' })
    land()
  }
}
