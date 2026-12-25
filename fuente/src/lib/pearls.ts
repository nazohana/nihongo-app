/**
 * Perlas: se ganan con el omamori del final de cada test y se gastan en la tienda (Perfil).
 * No se guarda el saldo, sino un registro que solo crece (State.pearls): clave → perlas, en negativo si se gastan.
 * Dos dispositivos se fusionan uniendo sus registros, así que nada se suma ni se cobra dos veces. Claves:
 *   test/<at>                    omamori de ese test
 *   mision/<lunes>/<tema>        misión semanal de esa semana, ya hecha (lib/mission.ts), con las perlas de su omamori; 0 si trajo otra cosa
 *   examen/test/mision-…         examen JLPT gratis de ese omamori; siempre 0 perlas
 *   semanal/<id>@<lunes>         omamori dorado de la canción o historieta de esa semana (lib/weekly.ts), con sus perlas; 0 si trajo otra cosa
 *   nivel/2026/<n>               premio por subir al nivel n (lib/levels.ts; siempre 2026, el nivel ya no vuelve a empezar cada año): omamori con perlas
 *   nivel/perlas/2026/<n>       ídem, omamori con más perlas
 *   nivel/x2/2026/<n>           ídem, un X2 en experiencia; siempre 0 perlas
 *   nivel/examen/2026/<n>       ídem, un examen JLPT gratis; siempre 0 perlas
 *   examen/test/<at>             examen JLPT gratis del omamori de ese test; siempre 0 perlas
 *   nivel/pieza/<lunes>/2026/<n>  ídem, una pieza del puzzle de esa semana, en un omamori; siempre 0 perlas
 *   nivel/avatar/<id>/2026/<n>  ídem, un avatar exclusivo (LEVEL_AVATARS); siempre 0 perlas
 *   nivel/tema/<id>/2026/<n>     ídem, el tema que se desbloquea en ese nivel (lib/modules.ts); siempre 0 perlas
 *   aprobado/<nivel>/<at>        omamori dorado por aprobar el Test JLPT, con perlas (los de lo semanal, con su clave)
 *   aprobado/avatar/<id>/<at>    ídem, con un avatar exclusivo (LEVEL_AVATARS); siempre 0 perlas
 *   aprobado/pieza/<lunes>/<at>  ídem, con una pieza del puzzle de esa semana; siempre 0 perlas
 *   aprobado/avatar|pieza/…      también de un omamori de test o de duelo que se volvió dorado; sus perlas van con la clave del test o del duelo
 *   puesto/<AAAA-MM>/<n>         omamori por acabar ese mes en el puesto n del ranking; da el marco del mes siguiente
 *   marco/<AAAA-MM>/<metal>      de cuando los marcos se ganaban por nivel; en diciembre de 2026 los niveles eran por mes (nivel/2026-12/…)
 *   duelo/<id>                   omamori por participar en ese duelo (lib/duels.ts); 0 perlas si trajo otra cosa
 *   examen/test/duelo-<id>       examen JLPT gratis del omamori de ese duelo; siempre 0 perlas
 *   tema/<id>                    omamori que hay tras ese tema en la línea de Temas (hasta la v244 había uno tras cada tema; ahora, cada dos); 0 perlas si trajo otra cosa
 *   examen/test/tema-<id>        examen JLPT gratis de ese omamori; siempre 0 perlas
 *   temas/N4/<n>                 niveles que se habían subido al abrir el N4 (lib/modules.ts); siempre 0 perlas
 *   compra/pieza/<lunes>/<n>     n-ésima pieza comprada del puzzle de esa semana; no cuenta como día de estudio
 *   compra/dia/<AAAA-MM-DD>      de antes de los puzzles: ese día cuenta como cumplido, y da su pieza
 *   compra/racha/<desde>~<hasta> de cuando la racha se recuperaba a mano: esos días sin estudiar ya no la cortan, pero no suman; con 0 perlas se gastó un protector gratis
 *   protegido/<AAAA-MM-DD>       día sin estudiar en el que se gastó solo un protector: no corta la racha, pero no suma; siempre 0 perlas
 *   compra/protector/<at>        protector de racha comprado
 *   compra/x2/<AAAA-MM-DD>       experiencia doble comprada para ese día
 *   x2/<AAAA-MM-DD>              ídem, regalada en un omamori; siempre 0 perlas
 *   compra/x3/<AAAA-MM-DD>       experiencia triple comprada para ese día
 *   x3/<AAAA-MM-DD>              ídem, regalada en un omamori dorado; siempre 0 perlas
 *   salvador/<AAAA-MM>           protector de racha gratis de ese mes, que se suma solo; siempre 0 perlas
 *   compra/examen/<nivel>/<at>   intento del Test JLPT; 0 perlas si se usó uno gratis. Dura hasta que se termina un examen de ese nivel
 *   intento/N5/<at>              primer intento del Test JLPT N5, gratis; siempre 0 perlas. No gasta un examen gratis ganado
 *   compra/avatar/<id de foto>   avatar, también si es el dibujo de un badge que no se ganó; 0 perlas si salió en un omamori dorado
 *   compra/cancion/<id>/<lunes>  canción desbloqueada y la semana en que se compró (las de antes de la v71, sin ella)
 *   compra/historieta/<id>/<lunes>  ídem, historieta
 *   compra/experiencia/<id>/<AAAA-MM>  experiencia (EXPERIENCES, en data/shop.ts) conseguida ese mes: una vez al mes cada una
 *   invitacion/yo/<id>           identificador al azar para invitar a amigos (lib/invite.ts); siempre 0 perlas
 *   invitacion/bienvenida        perlas por estrenar la app con la invitación de un amigo
 *   invitacion/de/<id>/<yo>      quién invitó, y mi identificador para él; acaba en /app si invitó desde la app instalada en un iPhone o iPad, que no puede recibir las suyas; siempre 0 perlas
 *   invitacion/amigo/<id>        perlas por un amigo que ha estrenado la app
 */
import { useMemo, useSyncExternalStore } from 'react'
import { BADGE_WEEKS } from '../data/badges'
import { EXPERIENCES_OPEN, LEVEL_AVATARS, PRAYERS, PRICES, releasedAvatars } from '../data/shop'
import { addDays, PIECES, piecesIn, weekBadge, weekDays, weekOf, type Tier } from './badges'
import { CHANGE_DAY, getState, markSeen, notifyTestRecorded, streakDays, studyDay, update, useStore, type State } from './store'

type Ledger = State['pearls']
const BUY = 'compra/'
const bought = (p: Ledger, kind: string) => { const pre = `${BUY}${kind}/`; return Object.keys(p).filter((k) => k.startsWith(pre)).map((k) => k.slice(pre.length)) }
/** Nunca negativo: podría serlo si se gastan las mismas perlas en dos dispositivos sin conexión. */
export const balance = (p: Ledger) => Math.max(0, Object.values(p).reduce((a, b) => a + b, 0))

/* ---------- días cumplidos ---------- */
const SHIELD = 'protegido/'
export interface Done { /** Días estudiados y comprados, en orden */ days: string[]; /** Días sin estudiar que ya no cortan la racha */ saved: Set<string> }
export function doneOf({ days, pearls }: Pick<State, 'days' | 'pearls'>): Done {
  // El día en que cambió la hora nadie pierde la racha: quien estudia de madrugada pasó del 24 al 26
  const saved = new Set([CHANGE_DAY, ...Object.keys(pearls).filter((k) => k.startsWith(SHIELD)).map((k) => k.slice(SHIELD.length))])
  for (const gap of bought(pearls, 'racha')) {
    const [from, to] = gap.split('~')
    for (let d = from; d <= to; d = addDays(d, 1)) saved.add(d)
  }
  return { days: [...new Set([...days, ...bought(pearls, 'dia')])].sort(), saved }
}
/** Lo que cuenta para la racha. Los días de estudio de verdad son solo State.days. */
export function useDone(): Done {
  const days = useStore((s) => s.days)
  const pearls = useStore((s) => s.pearls)
  return useMemo(() => doneOf({ days, pearls }), [days, pearls])
}

/* ---------- puzzle de la semana ---------- */
type Progress = Pick<State, 'days' | 'pearls'>
const boughtPieces = (p: Ledger, week: string) => bought(p, `pieza/${week}`).length
const GIFT = /^(?:nivel|aprobado)\/pieza\/([^/]+)\//
/** Semanas de las piezas que han dado los niveles y los omamoris dorados, una entrada por pieza */
const giftWeeks = (p: Ledger) => Object.keys(p).flatMap((k) => GIFT.exec(k)?.[1] ?? [])
/** Piezas que se tienen del puzzle de una semana: una por día cumplido más las compradas y las regaladas, hasta completarlo */
export const piecesOf = (s: Progress, week = weekOf()) => Math.min(piecesIn(week), weekDays(doneOf(s).days, week).length + boughtPieces(s.pearls, week) + giftWeeks(s.pearls).filter((w) => w === week).length)
export function usePieces(week = weekOf()) {
  const days = useStore((s) => s.days)
  const pearls = useStore((s) => s.pearls)
  return useMemo(() => piecesOf({ days, pearls }, week), [days, pearls, week])
}

/** Badges de las semanas con el puzzle completo, por orden de fecha. day: cuándo se completó (con piezas compradas o regaladas, el último día estudiado de esa semana). */
export function weekBadges(s: Progress): { id: string; week: string; day: string }[] {
  const { days } = doneOf(s)
  return [...new Set([...days.map(weekOf), ...bought(s.pearls, 'pieza').map((k) => k.split('/')[0]), ...giftWeeks(s.pearls)])].sort()
    .filter((w) => piecesOf(s, w) === piecesIn(w))
    .map((week) => { const d = weekDays(days, week); return { id: weekBadge(week), week, day: d[piecesIn(week) - 1] ?? d[d.length - 1] ?? week } })
}
export function useWeekBadges() {
  const days = useStore((s) => s.days)
  const pearls = useStore((s) => s.pearls)
  return useMemo(() => weekBadges({ days, pearls }), [days, pearls])
}

/* ---------- lo que se puede comprar ---------- */
/** Las dos piezas siguientes del puzzle de la semana: n es cuántas se tendrán con ella */
export function pieceOffers(s: Progress, week = weekOf()) {
  const have = piecesOf(s, week), mine = boughtPieces(s.pearls, week)
  const first = mine || bought(s.pearls, 'dia').some((d) => weekOf(d) === week) ? PRICES.nextPiece : PRICES.firstPiece
  return [1, 2].filter((i) => have + i <= PIECES).map((i) => ({ week, n: have + i, key: `${BUY}pieza/${week}/${mine + i}`, price: i > 1 ? PRICES.nextPiece : first }))
}

/** Días que hay para salvar una racha desde el último sin estudiar */
export const SAVE_DAYS = 7
/** La última racha, de dos días o más, si se ha cortado hace poco: cuántos días tenía, con cuántos se queda al salvarla y qué días faltan. */
export function brokenStreak({ days, saved }: Done, today = studyDay()) {
  const ok = (d: string) => days.includes(d) || saved.has(d)
  let to = ok(today) ? today : addDays(today, -1)
  while (ok(to)) to = addDays(to, -1)
  const prev = days.filter((d) => d < to).pop()
  if (!prev || to < addDays(today, -SAVE_DAYS)) return null
  const lost = streakDays(days, saved, new Date(prev + 'T12:00'))
  if (lost < 2) return null
  const gap: string[] = []
  for (let d = addDays(prev, 1); d <= to; d = addDays(d, 1)) if (!saved.has(d)) gap.push(d)
  return { gap, lost, total: lost + streakDays(days, saved) }
}

/* ---------- protectores de racha: se gastan solos, uno por día sin estudiar ---------- */
const SAVER = 'salvador/'
const PROTECTOR = `${BUY}protector/`
export const protectorKey = (at = Date.now()) => `${PROTECTOR}${at}`
/** El gratis de este mes */
const saverKey = (day = studyDay()) => `${SAVER}${day.slice(0, 7)}`
/** Suma el gratis de este mes, sin avisar: lo cuenta el globo rojo. La clave es la del mes, así que con varios dispositivos sigue siendo uno. Quien estrena la app lo recibe con su primer día de estudio. */
export function giveMonthProtector() {
  const s = getState(), key = saverKey()
  if (!s.days.length || key in s.pearls) return
  update((x) => { x.pearls[key] = 0 })
  queueMicrotask(notifyTestRecorded)
}
const got = (p: Ledger) => Object.keys(p).filter((k) => k.startsWith(SAVER) || k.startsWith(PROTECTOR))
/** Los que quedan sin gastar: no caducan. Si un día protegido resulta que se estudió en otro dispositivo, su protector vuelve. */
export function protectors({ days, pearls: p }: Progress) {
  const used = Object.keys(p).filter((k) => (k.startsWith(SHIELD) ? !days.includes(k.slice(SHIELD.length)) : k.startsWith(`${BUY}racha/`) && !p[k]))
  return Math.max(0, got(p).length - used.length)
}
/** Los conseguidos desde la última vez que se abrió la sección de la racha y que siguen sin gastar: los avisa un globo rojo */
export const newProtectors = (s: Progress & Pick<State, 'seen'>) => Math.min(protectors(s), got(s.pearls).filter((k) => !s.seen.includes(k)).length)
export const seeProtectors = () => { const s = getState(); got(s.pearls).filter((k) => !s.seen.includes(k)).forEach(markSeen) }

/** Si la racha se ha cortado y hay protectores para todos los días que faltan, los gasta y dice cuántos y con qué racha se queda. Si no llegan, no gasta ninguno. */
export function protectStreak(): { used: number; streak: number } | null {
  let used = 0, streak = 0
  for (;;) {
    const s = getState(), b = brokenStreak(doneOf(s))
    if (!b || b.gap.length > protectors(s)) break
    used += b.gap.length
    streak = b.total
    update((x) => { for (const d of b.gap) x.pearls[`${SHIELD}${d}`] = 0 })
  }
  if (used) queueMicrotask(notifyTestRecorded)
  return used ? { used, streak } : null
}

export const avatarKey = (photo: string) => `${BUY}avatar/${photo}`
export const boughtAvatars = (p: Ledger) => bought(p, 'avatar')
/** Dibujos de las semanas pasadas sin completar, de la más nueva a la más antigua */
export function pastAvatars(s: Progress, week = weekOf()) {
  const won = new Set(weekBadges(s).map((b) => b.week))
  return BADGE_WEEKS.filter((w) => w.id < week && !won.has(w.id)).reverse().map((w) => weekBadge(w.id))
}

/** Canciones e historietas: cada semana se vende una de cada (lib/weekly.ts) */
export const itemKey = (kind: 'cancion' | 'historieta', id: string, week: string) => `${BUY}${kind}/${id}/${week}`
/** Las compradas: id → semana de la compra, en el orden en que se compraron */
export const boughtItems = (p: Ledger, kind: 'cancion' | 'historieta') =>
  new Map(bought(p, kind).map((k) => k.split('/')).map(([id, week = '']) => [id, week] as const).sort((a, b) => a[1].localeCompare(b[1])))

const EXPERIENCE = `${BUY}experiencia/`
/** Una experiencia en el mes de ese día: el día 1 es otra clave, así que se puede volver a conseguir */
export const experienceKey = (id: string, day = studyDay()) => `${EXPERIENCE}${id}/${day.slice(0, 7)}`

/** Compra si no se tiene ya y hay perlas suficientes. */
export function buy(key: string, price: number): boolean {
  const { pearls } = getState()
  if (key.startsWith(EXPERIENCE) && !EXPERIENCES_OPEN) return false
  if (key in pearls || balance(pearls) < price) return false
  update((s) => { s.pearls[key] = 0 - price })
  queueMicrotask(notifyTestRecorded)
  return true
}

/* ---------- examen JLPT ---------- */
export type ExamLevel = 'N5' | 'N4'
const EXAM = `${BUY}examen/`
export const examKey = (level: ExamLevel, at = Date.now()) => `${EXAM}${level}/${at}`
const FIRST_TRY = 'intento/N5/'
export const firstTryKey = (at = Date.now()) => `${FIRST_TRY}${at}`
/** El primer intento del Test JLPT N5 es gratis, porque es lo que abre el N4 */
export const firstTryFree = ({ pearls, exams }: Pick<State, 'pearls' | 'exams'>) =>
  !Object.keys(pearls).some((k) => k.startsWith(`${EXAM}N5/`) || k.startsWith(FIRST_TRY)) && !exams.some((e) => e.level === 'N5' && e.mode === 'jlpt')
/** Exámenes gratis sin usar; valen para cualquier nivel */
export function freeExams(p: Ledger) {
  const keys = Object.keys(p)
  return Math.max(0, keys.filter((k) => k.startsWith('examen/test/') || k.startsWith('nivel/examen/')).length - keys.filter((k) => k.startsWith(EXAM) && !p[k]).length)
}
/** Si hay un intento de ese nivel sin terminar: al salir a medias o cerrar la app no se pierde. */
export function openTry({ pearls, exams }: Pick<State, 'pearls' | 'exams'>, level: ExamLevel) {
  const pre = [`${EXAM}${level}/`, `intento/${level}/`]
  const last = Math.max(0, ...Object.keys(pearls).filter((k) => pre.some((x) => k.startsWith(x))).map((k) => +k.slice(k.lastIndexOf('/') + 1)))
  return last > Math.max(0, ...exams.filter((e) => e.level === level && e.mode === 'jlpt').map((e) => e.at))
}

/* ---------- experiencia doble y triple ---------- */
export type Boost = 2 | 3
const giftBoost = (n: Boost, day: string) => `x${n}/${day}`
export const boostKey = (n: Boost, day: string) => `${BUY}x${n}/${day}`
/** Por cuánto se multiplica la experiencia ese día. No se acumulan: si dos dispositivos sin conexión consiguieron uno cada uno, vale el mayor. */
export const boostOn = (p: Ledger, day = studyDay()): Boost | undefined =>
  ([3, 2] as const).find((n) => giftBoost(n, day) in p || boostKey(n, day) in p)
  // Los del día del cambio de hora se dieron hasta las 4:00
  ?? (day === addDays(CHANGE_DAY, 1) && new Date().getHours() < 4 ? boostOn(p, CHANGE_DAY) : undefined)
/** El día para el que se consigue ahora: siempre el siguiente */
export const nextBoost = () => addDays(studyDay(), 1)
/** Cuándo empieza la de ese día */
export function boostStart(day = nextBoost(), now = new Date()) {
  const at = new Date(day + 'T12:00')
  const left = Math.round((at.getTime() - new Date(now).setHours(12, 0, 0, 0)) / 864e5)
  return `${left <= 1 ? 'mañana' : `el ${at.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' })}`} a las 0:00`
}

/* ---------- estado de las ventanas ---------- */
function slot<T>() {
  let value: T | null = null
  const ls = new Set<() => void>()
  return {
    set: (v: T | null) => { value = v; ls.forEach((l) => l()) },
    use: () => useSyncExternalStore((l) => { ls.add(l); return () => { ls.delete(l) } }, () => value),
  }
}

/** Compra que se está confirmando (BuyModal, en components/Shop.tsx) */
export interface Product { key: string; price: number; title: string; text: string; /** Dibujo cuadrado, o puzzle con sus piezas */ img?: string; puzzle?: { week: string; n: number }; /** Al comprarlo */ thanks: string; /** Se puede poner de foto */ photo?: string; /** Canción o historieta: qué es y la sección de Temas en la que está */ item?: { es: string; place: 'karaoke' | 'historietas' }; /** Texto del botón de lo que es gratis */ free?: string; /** En lugar de dar las gracias, empieza lo comprado */ go?: { label: string; run: () => void } }
const cart = slot<Product>()
export const askBuy = (p: Product | null) => cart.set(p)
export const useCart = cart.use

/** Omamoris sin abrir, en el orden en que salen. Sus perlas ya están guardadas, así que no se pierden si se cierra la app; el contador las suma al abrirlo. */
export interface Omamori { week: string; pearls: number; prayer: string; /** Por subir a este nivel */ level?: number; /** Por acabar el mes (AAAA-MM) en ese puesto del ranking, con este marco de premio: es el de metal */ frame?: Tier; month?: string; place?: number; /** Trae una pieza del puzzle: cuántas se tienen con ella */ piece?: number; /** La pieza de estudiar hoy; con nivel, la suya y la de hoy a la vez */ today?: boolean; /** Trae experiencia doble para el día siguiente */ x2?: true; /** Trae experiencia triple para ese día */ x3?: string; /** Trae un examen JLPT gratis */ exam?: true; /** Avatar que trae: su id de foto */ avatar?: string; /** Tema que desbloquea */ topic?: string; /** Por terminar el Test JLPT: dorado si se aprueba y, si no, pequeño */ jlpt?: { level: ExamLevel; pass: boolean }; /** Por una misión semanal: es dorado */ weekly?: true; /** Parece normal, pero al tocarlo se vuelve dorado: trae un premio de GOLD_SHARE */ turns?: true; /** Se da sin omamori: se abre ya en el premio */ direct?: boolean }
const pending = slot<Omamori[]>()
let queue: Omamori[] = []
const setQueue = (q: Omamori[]) => { queue = q; pending.set(q) }
export const useOmamori = () => pending.use()?.[0] ?? null
export const clearOmamori = () => setQueue(queue.slice(1))
export function usePearls() {
  const total = useStore((s) => balance(s.pearls))
  return Math.max(0, total - (pending.use() ?? []).reduce((n, o) => n + o.pearls, 0))
}

/* ---------- premio ---------- */
export const PEARL_PCT = 70
/** Por debajo de PEARL_PCT: de 5 a 15 perlas el 35% de las veces, un X2 (X2_CHANCE), un omamori que se vuelve dorado (FEW_GOLD) o solo el mensaje de suerte. Nunca un examen gratis. */
export const FEW = [5, 15] as const, FEW_CHANCE = 0.35, FEW_GOLD = 0.02
/** Perlas de un test aprobado, según los ratos de estudio de ese día (1, 2, 3 o más), y con el puzzle completo */
export const TEST_PEARLS: (readonly [number, number])[] = [[10, 16], [17, 23], [24, 30]], COMPLETE_PEARLS = 50
const REST_MS = 60 * 60 * 1000
export const between = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))

/** Ratos de estudio de hoy: cuentan por separado si hubo al menos una hora de descanso entre un test y el siguiente. */
export function sessionsToday(tests: State['tests'], today = studyDay()) {
  let n = 0, end = -Infinity
  for (const t of tests.filter((x) => studyDay(new Date(x.at)) === today).sort((a, b) => a.at - b.at)) {
    if (t.at - t.seconds * 1000 - end >= REST_MS) n++
    end = t.at
  }
  return n
}

/** Con el puzzle completo son siempre 50. Mientras falten piezas, de 10 a 30: más cuantos más ratos distintos se haya estudiado hoy. */
export const prize = (sessions: number, complete: boolean) =>
  complete ? COMPLETE_PEARLS : between(...TEST_PEARLS[Math.min(3, Math.max(1, sessions)) - 1])

const randomPrayer = () => PRAYERS[between(0, PRAYERS.length - 1)]

/** De cada omamori de test (con PEARL_PCT o más), de duelo o de nivel; el resto de las veces trae su premio normal */
export const X2_CHANCE = 0.2, EXAM_CHANCE = 0.05
/** Un X2 para el próximo día, si no hay ya un X2 o X3: solo puede haber uno por día */
function giftX2() {
  const day = nextBoost()
  if (boostOn(getState().pearls, day)) return null
  update((s) => { s.pearls[giftBoost(2, day)] = 0 })
  return 'x2' as const
}
/** Si el omamori de un nivel trae uno de los premios especiales en lugar del normal. Solo hay un X2 o X3 por día: si el de mañana ya está, sale el normal. */
export function specialPrize(): 'x2' | 'examen' | null {
  const r = Math.random()
  if (r < EXAM_CHANCE) return 'examen'
  return r < EXAM_CHANCE + X2_CHANCE ? giftX2() : null
}

/** Con PEARL_PCT o más, y en los duelos: cuántas veces el omamori se vuelve dorado al tocarlo */
export const GOLD_CHANCE = 0.05
/** Lo que trae un omamori con PEARL_PCT o más: uno de los especiales, un premio dorado o, si no, sus perlas */
function testPrize() {
  const r = Math.random()
  if (r < EXAM_CHANCE) return 'examen'
  if (r < EXAM_CHANCE + GOLD_CHANCE) return 'dorado'
  return r < EXAM_CHANCE + GOLD_CHANCE + X2_CHANCE ? giftX2() : null
}
const specialGift = (kind: 'x2' | 'examen') => (kind === 'x2' ? { x2: true } as const : { exam: true } as const)

/** Prepara el omamori de un test recién guardado, después de darse la pieza del día. complete: si el puzzle ya estaba completo antes de hacerlo. jlpt: es el del Test JLPT sin aprobar, que trae lo mismo pero es pequeño y se abre el primero. */
export function giveOmamori(pct: number, complete: boolean, jlpt?: ExamLevel) {
  const { tests } = getState()
  const at = tests[tests.length - 1].at
  const low = pct < PEARL_PCT, r = Math.random()
  const special = !low ? testPrize() : r < X2_CHANCE ? giftX2() : r >= 1 - FEW_GOLD ? 'dorado' as const : null
  const small = jlpt && { jlpt: { level: jlpt, pass: false } }
  if (special === 'dorado') {
    const o: Omamori = { prayer: randomPrayer(), turns: true, ...goldGift(`test/${at}`), ...small }
    return small ? setFirst(o) : setQueue([...queue, o])
  }
  const pearls = special ? 0 : !low ? prize(sessionsToday(tests), complete) : r >= X2_CHANCE && r < X2_CHANCE + FEW_CHANCE ? between(...FEW) : 0
  if (pearls) update((s) => { s.pearls[`test/${at}`] = pearls })
  if (special === 'examen') update((s) => { s.pearls[`examen/test/${at}`] = 0 })
  const o: Omamori = { week: weekOf(), pearls, prayer: randomPrayer(), ...(special && specialGift(special)), ...small }
  setQueue(jlpt ? [o, ...queue] : [...queue, o])
}

/** Enseña la pieza del primer test del día, que ya está guardada, antes que los demás premios. Si un nivel trae otra, salen juntas: solo hay una ventana de pieza por test. */
export function giveDayPiece(piece: number) {
  const other = queue.find((o) => o.piece && !o.turns)
  if (other) setQueue(queue.map((o) => (o === other ? { ...o, today: true } : o)))
  else setQueue([{ week: weekOf(), pearls: 0, prayer: '', piece, today: true, direct: true }, ...queue])
}

/** Lo que da el omamori de un nivel */
export const LEVEL_PEARLS = [5, 30] as const
export const PIECE_CHANCE = 0.1
/** Da premios sin abrir su ventana: `give` los guarda y no queda ninguno en la cola */
export function quietly(give: () => void) {
  const before = queue
  give()
  setQueue(before)
}

/** Guarda su premio y lo pone en la cola */
export function addOmamori(key: string, o: Omit<Omamori, 'week' | 'prayer'>) {
  update((s) => { s.pearls[key] = o.pearls })
  setQueue([...queue, { week: weekOf(), prayer: randomPrayer(), ...o }])
}

export const DUEL_PEARLS = [10, 30] as const
/** Por participar en un duelo, sea cual sea el resultado: trae lo mismo que el de un test, con esas perlas */
export const giveDuelOmamori = (id: string) => giveOnce(`duelo/${id}`)
/** El que hay en la línea de Temas cada dos temas, con el id del segundo: se recoge una vez, con los dos completados, y trae lo mismo que el de un duelo */
export function claimTopicOmamori(id: string) {
  giveOnce(`tema/${id}`)
  queueMicrotask(notifyTestRecorded)
}

/** Un omamori como los de los tests, una sola vez por clave (<tipo>/<id>) */
function giveOnce(key: string) {
  if (key in getState().pearls) return
  const special = testPrize()
  if (special === 'dorado') {
    update((s) => { s.pearls[key] = 0 })
    return setQueue([...queue, { prayer: randomPrayer(), turns: true, ...goldGift(key) }])
  }
  if (special === 'examen') update((s) => { s.pearls[`examen/test/${key.replace('/', '-')}`] = 0 })
  addOmamori(key, { pearls: special ? 0 : between(...DUEL_PEARLS), ...(special && specialGift(special)) })
}

/* ---------- omamori dorado: Test JLPT aprobado, misiones semanales y los normales que se vuelven dorados ---------- */
/** Qué trae, de cada 100 veces: [premio, veces]. Sin avatares por ganar o con el puzzle completo, esas veces son de las 100 perlas. */
export const GOLD_SHARE = { perlas: 40, cien: 20, avatar: 10, x3: 20, pieza: 10 }
export const GOLD_SOME = [50, 75] as const, GOLD_PEARLS = 100
const LEVEL_AVATAR = /^(?:nivel|aprobado)\/avatar\/([^/]+)\//
/** Avatares del camino de niveles que ya se tienen, también los de un omamori dorado */
export const levelAvatars = (p: Ledger) => Object.keys(p).flatMap((k) => LEVEL_AVATAR.exec(k)?.[1] ?? [])

/** Sortea un premio de GOLD_SHARE y lo guarda. `pearlKey`: la clave de sus perlas; lo demás tiene la suya. El avatar es uno que falte: primero los del camino de niveles y después los de la tienda. */
function goldGift(pearlKey: string): Pick<Omamori, 'week' | 'pearls' | 'avatar' | 'x3' | 'piece'> {
  const { pearls: p } = getState(), at = Date.now(), week = weekOf()
  let left = Math.random() * 100
  const kind = (Object.keys(GOLD_SHARE) as (keyof typeof GOLD_SHARE)[]).find((k) => (left -= GOLD_SHARE[k]) < 0) ?? 'cien'
  let key = '', pearls = 0
  const gift: Pick<Omamori, 'avatar' | 'x3' | 'piece'> = {}
  if (kind === 'avatar') {
    const mine = levelAvatars(p)
    const own = LEVEL_AVATARS.find((a) => !mine.includes(a.id)), shop = releasedAvatars(studyDay().slice(0, 7)).find((a) => !(avatarKey(`tienda/${a.id}`) in p))
    if (own) { gift.avatar = `nivel/${own.id}`; key = `aprobado/avatar/${own.id}/${at}` }
    else if (shop) { gift.avatar = `tienda/${shop.id}`; key = avatarKey(gift.avatar) }
  } else if (kind === 'x3') {
    // Si el día siguiente ya tiene X2 o X3, vale para el primero que esté libre: así no se pierde ninguno
    let day = nextBoost()
    while (boostOn(p, day)) day = addDays(day, 1)
    gift.x3 = day
    key = giftBoost(3, day)
  } else if (kind === 'pieza') {
    const have = piecesOf(getState(), week)
    if (have < piecesIn(week)) { gift.piece = have + 1; key = `aprobado/pieza/${week}/${at}` }
  }
  if (!key) { pearls = kind === 'perlas' ? between(...GOLD_SOME) : GOLD_PEARLS; key = pearlKey }
  update((s) => { s.pearls[key] = pearls })
  return { week, pearls, ...gift }
}

/** Lo pone el primero o, si trae una pieza, tras las otras que haya: así salen en orden */
function setFirst(o: Omamori) {
  const first = o.piece ? queue.reduce((n, q, i) => (q.piece ? i + 1 : n), 0) : 0
  setQueue([...queue.slice(0, first), o, ...queue.slice(first)])
}

/** Premio por aprobar el Test JLPT o por la misión, la canción o la historieta de la semana, en lugar del omamori de un test. El del Test JLPT se abre el primero, o tras la pieza del día si trae otra; el semanal, el último. Hay que darlo después de la pieza del día. `weekly`: la clave con la que se guarda. */
export function giveGoldOmamori({ level, weekly }: { level: ExamLevel; weekly?: undefined } | { level?: undefined; weekly: string }) {
  if (weekly) update((s) => { s.pearls[weekly] = 0 })
  const o: Omamori = { prayer: randomPrayer(), ...goldGift(weekly ?? `aprobado/${level}/${Date.now()}`), ...(level ? { jlpt: { level, pass: true } } : { weekly: true }) }
  if (weekly) setQueue([...queue, o])
  else setFirst(o)
}
