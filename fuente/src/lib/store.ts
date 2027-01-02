import { useSyncExternalStore } from 'react'
import type { Duel } from './duels'
import type { Opinion } from './opinion'
import { addHit, dropMiss, NORMAL, type Tune } from './difficulty'
import { addSkill, type Area, type Skill } from './skills'
import type { ItemRef } from './types'

export interface Settings {
  speechRate: number
  showFurigana: boolean
  romajiInput: boolean
  /** Rōmaji debajo de todo el japonés (Ja, en lib/furigana.tsx). Lo activa quien empieza de cero en la bienvenida. */
  showRomaji: boolean
  autoSpeak: boolean
  /** Sonidos al acertar, subir de nivel y recibir premios (lib/sounds.ts) */
  prizeSounds: boolean
  /** Tamaño de letra: 1–8 (3 por defecto); cada paso son 4px */
  fontLevel: number
}

/** Aciertos seguidos en Repaso para que algo salga de la lista */
export const REVIEW_HITS = 3

export interface ReviewEntry {
  ref: ItemRef
  fails: number
  /** aciertos seguidos en Repaso; con REVIEW_HITS sale de la cola */
  streak: number
  last: number
  /** palabra marcada a mano desde un enunciado */
  marked?: boolean
}

export interface TestRecord {
  at: number
  scope: string
  scopeTitle: string
  correct: number
  total: number
  seconds: number
  /** Hecho con la experiencia doble o triple activa (lib/pearls.ts) */
  x2?: true
  x3?: true
  /** XP propia de este test, antes del X2 o el X3, en lugar de la que darían sus aciertos: la de lo semanal (el triple; hasta la v104, fija) o la que hace falta para llegar a XP_MIN */
  xp?: number
}

/** Tests, aciertos, preguntas, segundos y XP de un día */
export type DayLog = [tests: number, correct: number, total: number, seconds: number, xp: number]

export interface State {
  /** Nombre del perfil; sin valor o vacío = DEFAULT_NAME */
  name?: string
  /** Foto de perfil: id de un badge ganado (lib/badges.ts); sin valor o vacío = el gato */
  photo?: string
  /** Marco elegido para la foto (useMyFrame, en lib/ranking.ts): sin valor, el que toca por el ranking; `basico/<AAAA-MM>`, el básico en lugar del ganado en ese mes; `2027`, el de ese año */
  frame?: string
  /** Toda la XP ganada en tests; el nivel sale de ella y de los duelos (totalXp) */
  xp: number
  /** Los últimos 500 */
  tests: TestRecord[]
  /** Resumen por día de todos los tests, también de los que ya no están en `tests` (logTests) */
  log: Record<string, DayLog>
  /** XP de cada día ganada con las mini pills (lib/pill.ts), ya sumada en `xp`. Aparte de `log`, que se rehace con los tests */
  pills: Record<string, number>
  /** Preguntas respondidas en los reels cada día, bien o mal. Con las que tocan (reelGoal, en lib/pace.ts) o 5 aciertos seguidos el día es de estudio */
  reels: Record<string, number>
  /** Últimas respuestas de cada área, para que los reels insistan en lo que más se falla (lib/skills.ts) */
  skills: Partial<Record<Area, Skill>>
  /** Dificultad a la medida de cada persona (lib/difficulty.ts) */
  tune: Tune
  completed: Record<string, number> // id de subtema/categoría -> mejor % 
  review: Record<string, ReviewEntry>
  /** Quitadas de Repaso con «Aprendida»: cuándo. En negativo, cuándo se deshizo. Evita que vuelvan al sincronizar. */
  learned?: Record<string, number>
  /** Lecciones guardadas en Favoritos, por id de reel (lib/reels.ts): cuándo. En negativo, cuándo se quitaron, para que no vuelvan al sincronizar */
  saved: Record<string, number>
  errors: number
  answered: number
  studySeconds: number
  days: string[]
  /** Felicitaciones y presentaciones de badges ya vistas: id del badge o «semana/<lunes>» */
  seen: string[]
  /** Regalos activados con un código. El único que hubo está retirado (withoutGift) */
  gifts: string[]
  /** Cuándo se borró el progreso de la cuenta (lib/merge.ts) */
  epoch?: number
  /** Perlas ganadas y gastadas; solo se añaden entradas (lib/pearls.ts) */
  pearls: Record<string, number>
  /** Duelos con rivales del ranking, por id (lib/duels.ts). Los puntos que dan o quitan salen de aquí, no de `xp`. */
  duels: Record<string, Duel>
  /** Qué tal ve la dificultad de la app, cuando se le ha preguntado (lib/opinion.ts) */
  opinions: Opinion[]
  settings: Settings
  unlocked: { N4: boolean }
  exams: { level: string; pct: number; at: number; /** sin valor = práctica con actividades de la app */ mode?: 'jlpt'; /** Test JLPT aprobado (desde la v257) */ pass?: true }[]
}

const KEY = 'nihongo-n5-state-v1'
const DEFAULT: State = {
  xp: 0,
  tests: [],
  log: {},
  pills: {},
  reels: {},
  skills: {},
  tune: NORMAL,
  completed: {},
  review: {},
  saved: {},
  errors: 0,
  answered: 0,
  studySeconds: 0,
  days: [],
  seen: [],
  gifts: [],
  pearls: {},
  duels: {},
  opinions: [],
  unlocked: { N4: false },
  exams: [],
  settings: { speechRate: 0.85, showFurigana: true, romajiInput: true, showRomaji: false, autoSpeak: true, prizeSounds: true, fontLevel: 3 },
}

// Lo que usa load() va antes que ella: se ejecuta al cargar el módulo.
/**
 * El día de estudio va de 0:00 a 24:00 (hora del dispositivo). Hasta el 25 de diciembre de 2026 empezaba a las 4:00:
 * lo de antes se sigue contando así, para que ningún test cambie de día, de mes ni de semana.
 */
export const CHANGE_DAY = '2026-12-25'
const OLD_START_HOUR = 4
const CHANGE = new Date(`${CHANGE_DAY}T0${OLD_START_HOUR}:00`)

const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Fecha del día de estudio, al mediodía para que no falle con el cambio de hora. */
function studyDate(now: Date) {
  const back = now < CHANGE && now.getHours() < OLD_START_HOUR ? 1 : 0
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - back, 12)
}

export const studyDay = (now = new Date()) => dateKey(studyDate(now))

/** XP de cada acierto y extra por no fallar ninguna */
export const XP_HIT = 10, XP_PERFECT = 30
/** Lo mínimo que da terminar un test, ya con todo multiplicado */
export const XP_MIN = 20
const boostOf = (t: Pick<TestRecord, 'x2' | 'x3'>) => (t.x3 ? 3 : t.x2 ? 2 : 1)
export const testXp = (t: Pick<TestRecord, 'correct' | 'total' | 'x2' | 'x3' | 'xp'>) => Math.round((t.xp ?? t.correct * XP_HIT + (t.correct === t.total ? XP_PERFECT : 0)) * boostOf(t))

/** Aciertos (en %) para aprobar el Test JLPT N5, que es lo que desbloquea el N4 */
export const EXAM_PASS = 75
/** Quien ya tenía el N4 abierto lo conserva; los demás lo abren con el Test JLPT N5 */
const openN4 = (s: Pick<State, 'unlocked' | 'exams'>) => ({ N4: !!s.unlocked?.N4 || (s.exams ?? []).some((e) => e.level === 'N5' && e.mode === 'jlpt' && e.pct >= EXAM_PASS) })

/** Quita las leyendas, que ya no existen: las regaladas con un código y la de la foto. Se hace con todo lo que entra (dispositivo, nube y copias), para que otro dispositivo sin actualizar no las devuelva. */
function withoutGift<T extends { gifts?: string[]; photo?: string }>(s: T): T {
  const photo = s.photo?.startsWith('leyenda/')
  return photo || s.gifts?.includes('leyendas') ? { ...s, gifts: (s.gifts ?? []).filter((g) => g !== 'leyendas'), ...(photo && { photo: '' }) } : s
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw)
      return { ...DEFAULT, ...withoutGift(s), unlocked: openN4(s), log: logTests(s.log, s.tests ?? []), settings: { ...DEFAULT.settings, ...s.settings } }
    }
  } catch {}
  return structuredClone(DEFAULT)
}

let state: State = load()
const listeners = new Set<() => void>()
export const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch {}
  listeners.forEach((l) => l())
}

export function update(fn: (s: State) => void) {
  const next = structuredClone(state)
  fn(next)
  state = next
  save()
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => sel(state),
  )
}

export const getState = () => state
export const getSettings = () => state.settings

export const refKey = (r: ItemRef) => `${r.src}:${r.id}`

/** Lo recién añadido a Repaso (fallado o marcado; no lo que llega al sincronizar), hasta que el icono de arriba lo celebra */
const justAdded = new Set<string>()
export const reviewAdded = () => { for (const k of justAdded) if (!state.review[k]) justAdded.delete(k); return justAdded.size > 0 }
export const clearReviewAdded = () => justAdded.clear()

/** `areas`: de qué áreas era la pregunta (lib/skills.ts); `reel`, el área del reel en el que ha salido; `tuned`, si cuenta para la dificultad (lib/difficulty.ts) */
export function recordAnswer(refs: ItemRef[], ok: boolean, inReview: boolean, areas: readonly Area[], reel?: Area, tuned = true) {
  update((s) => {
    if (tuned) s.tune = addHit(s, ok)
    s.skills = addSkill(s.skills, areas, ok, reel)
    s.answered++
    if (!ok) s.errors++
    for (const r of refs) {
      const k = refKey(r)
      const e = s.review[k]
      if (!ok) {
        if (!e) justAdded.add(k)
        s.review[k] = { ref: r, fails: (e?.fails ?? 0) + 1, streak: 0, last: Date.now(), ...(e?.marked ? { marked: true } : {}) }
      } else if (e && inReview) {
        e.streak++
        e.last = Date.now()
        if (e.streak >= REVIEW_HITS) delete s.review[k]
      }
    }
  })
}

/** Lo que un fallo ha apuntado en Repaso, con los aciertos seguidos que tenía antes, para poder deshacerlo */
export type Missed = [key: string, streak: number][]
export const missedOf = (refs: ItemRef[]): Missed => refs.map((r) => [refKey(r), state.review[refKey(r)]?.streak ?? 0])
/** Un fallo que no debía contar (components/Report.tsx): sale de Repaso, salvo lo que ya estaba por otros fallos o se marcó a mano. `ok`: además cuenta como acierto. `tuned`: contaba para la dificultad. */
export function forgive(missed: Missed, ok: boolean, inReview: boolean, tuned = true) {
  update((s) => {
    if (tuned) s.tune = dropMiss(s, ok)
    s.errors = Math.max(0, s.errors - 1)
    if (!ok) s.answered = Math.max(0, s.answered - 1)
    for (const [k, streak] of missed) {
      const e = s.review[k]
      if (!e) continue
      const fails = e.fails - 1, now = streak + (ok && inReview ? 1 : 0)
      if ((fails <= 0 && !e.marked) || now >= REVIEW_HITS) delete s.review[k]
      else s.review[k] = { ...e, fails: Math.max(0, fails), streak: now, last: Date.now() }
    }
  })
}

/** Marca (o desmarca) palabras para repasar. Las refs salen de refsOf() en words.ts. */
export function toggleMark(refs: ItemRef[], on: boolean) {
  update((s) => {
    const conj = refs.find((r) => r.src === 'conj')
    for (const r of refs) {
      const k = refKey(r)
      const e = s.review[k]
      if (on && !e) justAdded.add(k)
      if (on) s.review[k] = { ref: r, fails: e?.fails ?? 0, streak: 0, last: Date.now(), marked: true }
      else if (e) {
        // El verbo se queda si hay otra forma suya marcada.
        if (conj && r !== conj && Object.values(s.review).some((x) => x.marked && x.ref.src === 'conj' && x.ref.id !== conj.id && x.ref.base === conj.base)) continue
        if (e.fails > 0) s.review[k] = { ...e, marked: false, last: Date.now() }
        else delete s.review[k]
      }
    }
  })
  syncSoon() // cuando se deja de marcar
}
/** «Aprendida»: sale de Repaso hasta que se falle o se marque otra vez. Devuelve la función que lo deshace. */
export function markLearned(ref: ItemRef): () => void {
  const k = refKey(ref)
  const entry = state.review[k]
  update((s) => { delete s.review[k]; s.learned = { ...s.learned, [k]: Date.now() } })
  syncSoon(8000) // cuando ya no se puede deshacer
  return () => {
    update((s) => { s.learned = { ...s.learned, [k]: -Date.now() }; if (entry) s.review[k] ??= entry })
    syncSoon()
  }
}
/** Guarda una lección en Favoritos o la quita */
export function setSaved(id: string, on: boolean) {
  update((s) => { s.saved = { ...s.saved, [id]: on ? Date.now() : -Date.now() } })
  syncSoon()
}
/** Vuelve a dejarla donde estaba: con la fecha de antes */
export function restoreSaved(id: string, at: number) {
  update((s) => { s.saved = { ...s.saved, [id]: at } })
  syncSoon()
}
/** Borra del todo entradas de Repaso (también las falladas). */
export function dropReview(refs: ItemRef[]) {
  if (refs.length) update((s) => { for (const r of refs) delete s.review[refKey(r)] })
}
/** Cambia entradas de Repaso por otras (palabras que ahora sí tienen significado) sin perder sus fallos. */
export function replaceReview(changes: { from: ItemRef; to: ItemRef[] }[]) {
  if (changes.length) update((s) => {
    for (const { from, to } of changes) {
      const e = s.review[refKey(from)]
      if (!e) continue
      delete s.review[refKey(from)]
      for (const r of to) s.review[refKey(r)] ??= { ...e, ref: r }
    }
  })
}
let syncTimer: ReturnType<typeof setTimeout> | undefined
function syncSoon(ms = 5000) { clearTimeout(syncTimer); syncTimer = setTimeout(notifyTestRecorded, ms) }

/** Los tests que se guardan, los últimos: salen todos en el histórico de Perfil. Unos 130 bytes cada uno, y todo el progreso tiene que caber en un documento de Firestore (1 MB). */
export const MAX_TESTS = 2000

export function recordTest(test: TestRecord, completeIds: string[]) {
  // El mínimo se guarda en el propio test y no en testXp, para no cambiar la XP de los ya hechos
  const t = testXp(test) < XP_MIN ? { ...test, xp: XP_MIN / boostOf(test) } : test
  update((s) => {
    s.tests.push(t)
    s.log = logTests(s.log, s.tests)
    if (s.tests.length > MAX_TESTS) s.tests = s.tests.slice(-MAX_TESTS)
    const pct = Math.round((t.correct / t.total) * 100)
    s.xp += testXp(t)
    s.studySeconds += t.seconds
    for (const id of completeIds) s.completed[id] = Math.max(s.completed[id] ?? 0, pct)
    const day = studyDay()
    if (!s.days.includes(day)) s.days.push(day)
  })
  queueMicrotask(notifyTestRecorded)
}

/** Una pregunta de los reels respondida. Con la que hace `goal` (reelGoal, en lib/pace.ts) o con `run`, la que cierra 5 aciertos seguidos, el día cuenta para la racha, da su pieza y da de comer al espíritu, como con un test */
export function countReel(goal: number, run: boolean) {
  update((s) => {
    const day = studyDay(), n = (s.reels[day] ?? 0) + 1
    s.reels = { ...s.reels, [day]: n }
    if ((run || n >= goal) && !s.days.includes(day)) s.days = [...s.days, day]
  })
  queueMicrotask(notifyTestRecorded)
}

/** Experiencia de una mini pill. No es un test */
export function addPillXp(n: number) {
  if (n) update((s) => { s.xp += n; const day = studyDay(); s.pills[day] = (s.pills[day] ?? 0) + n })
  queueMicrotask(notifyTestRecorded)
}

export const DEFAULT_NAME = 'ねこまる'
/** Lo que mide un nombre como mucho; de ahí en adelante se corta con puntos suspensivos */
export const NAME_MAX = 40
export function clipName(name: string, max = NAME_MAX) {
  const all = [...name]
  return all.length > max ? all.slice(0, max - 1).join('').trimEnd() + '…' : name
}
/** Con lo que acaba el nombre que se saca de Google */
export const MARU = ' まる'
const firstName = (given?: string | null) => given?.trim().split(/\s+/)[0]
/** Nombre inicial de quien entra con Google: su nombre de pila, sin apellidos porque se ve en el ranking, y «まる» */
export function maruName(given?: string | null) {
  const first = firstName(given)
  return first ? clipName(first, NAME_MAX - MARU.length) + MARU : undefined
}
/** El mismo nombre como se ponía hasta la v216: «Anamaru» */
export function oldMaruName(given?: string | null) {
  const first = firstName(given)
  return first ? [...first].slice(0, 20).join('') + 'maru' : undefined
}
/** «Añade tu nombre» ya ha salido en Perfil */
export const NAME_TIP = 'perfil/nombre'
/** Aún no ha visto ese aviso ni parece haber puesto un nombre suyo */
export const nameTipWaits = (s: Pick<State, 'name' | 'seen'>) => !s.seen.includes(NAME_TIP) && (!s.name || s.name.endsWith(MARU))
export function setName(name: string) {
  const v = name.trim()
  update((s) => { s.name = v === DEFAULT_NAME ? '' : v })
  queueMicrotask(notifyTestRecorded) // sincroniza el cambio
}

/** Desde cuándo acompaña un espíritu (lib/spirits.ts) */
export const SPIRIT_KEY = 'espiritu/'
export const spiritKey = (photo?: string, at = Date.now()) => `${SPIRIT_KEY}${at}/${photo || 'gato'}`
export function setPhoto(photo: string) {
  if ((state.photo || '') === photo) return
  update((s) => { s.photo = photo; s.pearls[spiritKey(photo)] = 0 })
  queueMicrotask(notifyTestRecorded)
}

export function setFrame(frame: string) {
  if ((state.frame || '') === frame) return
  update((s) => { s.frame = frame })
  queueMicrotask(notifyTestRecorded)
}

/** Ya se ha entrado en la Ruta (State.seen): la app se abre en ella */
export const ROUTE_SEEN = 'pestaña/ruta'
export function markSeen(id: string) {
  if (state.seen.includes(id)) return
  update((s) => { if (!s.seen.includes(id)) s.seen.push(id) })
  queueMicrotask(notifyTestRecorded)
}

/** Notas aproximadas de los temas, de la prueba de nivel; nunca bajan la que ya hubiera */
export function recordTopics(scores: Record<string, number>) {
  update((s) => { for (const [id, pct] of Object.entries(scores)) s.completed[id] = Math.max(s.completed[id] ?? 0, pct) })
  queueMicrotask(notifyTestRecorded)
}
/** Quien dice al empezar que ya tiene un N3 no necesita aprobar el Test JLPT N5 para ver el N4 */
export function unlockN4() {
  update((s) => { s.unlocked.N4 = true })
  queueMicrotask(notifyTestRecorded)
}

/** Rōmaji en toda la app: activado para quien empieza de cero */
export const setShowRomaji = (on: boolean) => update((s) => { s.settings.showRomaji = on })

export const blankState = (): State => structuredClone(DEFAULT)
export function resetAll(epoch?: number) {
  state = { ...blankState(), ...(epoch ? { epoch } : {}) }
  save()
}

export function importState(json: string) {
  const s = JSON.parse(json)
  state = { ...DEFAULT, ...withoutGift(s), epoch: state.epoch, log: logTests(s.log, s.tests ?? []), settings: { ...DEFAULT.settings, ...s.settings } }
  save()
}

/** Mes en que empezó la app */
export const FIRST_MONTH = '2026-12'
type XpSource = Pick<State, 'xp' | 'log' | 'pills' | 'duels' | 'pearls'>
/** XP de los tests y las mini pills de los días que cumplen `when` */
export const daysXp = (s: Pick<State, 'log' | 'pills'>, when: (day: string) => boolean) =>
  Object.entries(s.log).reduce((sum, [day, v]) => sum + (when(day) ? v[4] : 0), 0) + Object.entries(s.pills).reduce((sum, [day, n]) => sum + (when(day) ? n : 0), 0)
/** Puntos de los duelos que terminaron en los días que cumplen `when` */
const duelXp = (s: XpSource, when: (day: string) => boolean) => Object.values(s.duels).reduce((sum, { end }) => sum + (end && when(studyDay(new Date(end.at))) ? end.xp : 0), 0)
/** Experiencia ganada por el puesto en el ranking de un mes: experiencia/<AAAA-MM>/<n>, en State.pearls. Sube el nivel, pero no cuenta para ningún ranking ni se multiplica. */
export const PRIZE_XP = 'experiencia/'
/** La de los rankings de los meses que cumplen `when`, que recibe el mes en que se entrega: el siguiente. Una por mes, la mejor. */
function prizeXp(s: XpSource, when: (month: string) => boolean) {
  const best: Record<string, number> = {}
  for (const k in s.pearls) if (k.startsWith(PRIZE_XP)) {
    const [, month, n] = k.split('/'), [y, m] = month.split('-').map(Number)
    const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`
    if (when(next)) best[month] = Math.max(best[month] ?? 0, +n)
  }
  return Object.values(best).reduce((sum, n) => sum + n, 0)
}
/** Toda la XP, con lo ganado y perdido en duelos y los premios del ranking: con ella sale el nivel. `until`: solo hasta el final de ese mes («AAAA-MM») o año («AAAA»). */
export function totalXp(s: XpSource, until = '9999') {
  const later = (day: string) => day.slice(0, until.length) > until
  const after = daysXp(s, later)
  return Math.max(0, Math.max(0, s.xp - after) + duelXp(s, (day) => !later(day))) + prizeXp(s, (month) => !later(month))
}
/** XP de un mes («AAAA-MM») o de un año («AAAA»). La del primero es el total hasta entonces, porque sus primeros días no tienen resumen. */
function periodXp(s: XpSource, period: string) {
  if (FIRST_MONTH.startsWith(period)) return totalXp(s, period)
  const inside = (day: string) => day.startsWith(period)
  return Math.max(0, daysXp(s, inside) + duelXp(s, inside))
}
export const thisMonth = () => studyDay().slice(0, 7)
/** XP de un mes: la que cuenta para el ranking (lib/ranking.ts) */
export const monthXp = (s: XpSource, month = thisMonth()) => periodXp(s, month)
/** XP de un año, para su resumen (lib/year.ts), con los premios del ranking. En el primero ya van en el total. */
export const yearXp = (s: XpSource, year = studyDay().slice(0, 4)) => periodXp(s, year) + (FIRST_MONTH.startsWith(year) ? 0 : prizeXp(s, (month) => month.startsWith(year)))

/** XP que hace falta para llegar a un nivel */
export const levelXp = (lv: number) => 50 * (lv - 1) ** 2

/** Nivel para una cantidad de XP: hay que pasarle toda (totalXp). No se reinicia nunca. */
export function level(xp: number) {
  const lv = Math.floor(Math.sqrt(xp / 50)) + 1
  const cur = levelXp(lv), next = levelXp(lv + 1)
  return { lv, progress: (xp - cur) / (next - cur), toNext: next - xp }
}

/** Une dos resúmenes: de cada día, el más completo. Se puede repetir sin sumar nada dos veces. */
export function mergeLog(a: State['log'] = {}, b: State['log'] = {}): State['log'] {
  const out = { ...a }
  for (const [day, v] of Object.entries(b)) out[day] = out[day] ? (out[day].map((x, i) => Math.max(x, v[i])) as DayLog) : v
  return out
}
/** Pone el resumen al día con esos tests. Hay que hacerlo antes de recortar la lista. */
export function logTests(log: State['log'] | undefined, tests: TestRecord[]): State['log'] {
  const days: State['log'] = {}
  for (const t of tests) {
    const d = (days[studyDay(new Date(t.at))] ??= [0, 0, 0, 0, 0])
    d[0]++; d[1] += t.correct; d[2] += t.total; d[3] += t.seconds; d[4] += testXp(t)
  }
  return mergeLog(log, days)
}

/** Los días de la racha actual, del último al primero, también los de `saved` (protector de racha) que la mantienen. */
export function streakRun(days: string[], saved: ReadonlySet<string> = new Set(), now = new Date()) {
  const set = new Set(days)
  const run: string[] = []
  const d = studyDate(now)
  if (!set.has(dateKey(d))) d.setDate(d.getDate() - 1)
  for (let k = dateKey(d); set.has(k) || saved.has(k); k = dateKey(d)) {
    run.push(k)
    d.setDate(d.getDate() - 1)
  }
  // Los protegidos sin ningún día de racha antes no son de esta
  while (run.length && !set.has(run[run.length - 1])) run.pop()
  return run
}
/** Días seguidos hasta hoy. Los de `saved` no suman, pero tampoco la cortan. */
export function streakDays(days: string[], saved?: ReadonlySet<string>, now?: Date) {
  const set = new Set(days)
  return streakRun(days, saved, now).filter((k) => set.has(k)).length
}

/** `jlpt`: solo en el Test JLPT, si se ha aprobado */
export function recordExam(level: 'N5' | 'N4', pct: number, jlpt?: { pass: boolean }) {
  update((s) => {
    s.exams.push({ level, pct, at: Date.now(), ...(jlpt && { mode: 'jlpt' as const }), ...(jlpt?.pass && { pass: true as const }) })
    s.unlocked = openN4(s)
  })
}

/** «No puedo escuchar»: desactiva el audio hasta que se cierre la app o se vuelva a ella desde otra. */
let audioOff = false
const audioListeners = new Set<() => void>()
export const isAudioOff = () => audioOff
export function setAudioOff(v: boolean) { audioOff = v; audioListeners.forEach((l) => l()) }
document.addEventListener('visibilitychange', () => { if (!document.hidden && audioOff) setAudioOff(false) })
export function useAudioOff() {
  return useSyncExternalStore((l) => { audioListeners.add(l); return () => audioListeners.delete(l) }, () => audioOff)
}

/** Sustituye el estado entero (lo usa la sincronización). */
export function replaceState(s: State) {
  state = { ...DEFAULT, ...withoutGift(s), unlocked: openN4(s), log: logTests(s.log, s.tests ?? []), settings: { ...DEFAULT.settings, ...s.settings } }
  save()
}

/** Vuelve a leer lo guardado, por si otra ventana de la app lo ha cambiado. */
export function reloadState() { state = load(); listeners.forEach((l) => l()) }
export function reloadOnStorage() { window.addEventListener('storage', (e) => { if (e.key === KEY) reloadState() }) }

/** Avisa cuando termina un test, para sincronizar. */
const testListeners = new Set<() => void>()
export const onTestRecorded = (l: () => void) => { testListeners.add(l); return () => testListeners.delete(l) }
export const notifyTestRecorded = () => testListeners.forEach((l) => l())
export const normalizeState = (s: Partial<State>): State => ({ ...structuredClone(DEFAULT), ...withoutGift(s), log: logTests(s.log, s.tests ?? []), settings: { ...DEFAULT.settings, ...(s.settings || {}) } })
