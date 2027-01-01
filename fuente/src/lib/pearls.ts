/**
 * Perlas: se ganan con el omamori del final de cada test y se gastan en la tienda (Perfil).
 * No se guarda el saldo, sino un registro que solo crece (State.pearls): clave → perlas, en negativo si se gastan.
 * Dos dispositivos se fusionan uniendo sus registros, así que nada se suma ni se cobra dos veces. Claves:
 *   test/<at>                    omamori de ese test
 *   mision/<lunes>/<tema>        misión semanal de esa semana, ya hecha (lib/mission.ts); siempre 0 perlas, salvo las del omamori dorado que daba hasta la v291
 *   examen/test/mision-…         examen JLPT gratis de ese omamori; siempre 0 perlas
 *   semanal/<id>@<lunes>         de cuando la canción y la historieta de la semana daban un omamori dorado, hasta la v291: sus perlas; 0 si trajo otra cosa
 *   nivel/2026/<n>               premio por subir al nivel n (lib/levels.ts; siempre 2026, el nivel ya no vuelve a empezar cada año): omamori con perlas
 *   nivel/perlas/2026/<n>       ídem, omamori con más perlas
 *   nivel/x2/2026/<n>           ídem, un X2 en experiencia; siempre 0 perlas
 *   nivel/examen/2026/<n>       ídem, un examen JLPT gratis; siempre 0 perlas
 *   examen/test/<at>             examen JLPT gratis del omamori de ese test; siempre 0 perlas
 *   nivel/pieza/<lunes>/2026/<n>  ídem, una pieza del puzzle de esa semana, en un omamori; siempre 0 perlas
 *   nivel/avatar/<id>/2026/<n>  ídem, un avatar exclusivo (LEVEL_AVATARS); siempre 0 perlas
 *   nivel/tema/<id>/2026/<n>     ídem, el tema que se desbloquea en ese nivel (lib/modules.ts); siempre 0 perlas
 *   nivel/dorado/<qué>/2026/<n>  ídem, el omamori dorado de cada 15 niveles y lo que traía: perlas, x3, protector, pieza, examen o la foto del avatar con «~» en lugar de «/»; sus perlas, y 0 si trajo otra cosa, que va además con su propia clave
 *   aprobado/<nivel>/<at>        omamori dorado por aprobar el Test JLPT, con perlas
 *   aprobado/avatar/<id>/<at>    ídem, con un avatar exclusivo (LEVEL_AVATARS); siempre 0 perlas
 *   aprobado/pieza/<lunes>/<at>  ídem, con una pieza del puzzle de esa semana; siempre 0 perlas
 *   aprobado/avatar|pieza/…      también de cualquier otro omamori que los traiga (test, duelo, tema o semanal); sus perlas van con la clave de su origen
 *   puesto/<AAAA-MM>/<n>         puesto n en el ranking de ese mes; da el marco del mes siguiente (lib/ranking.ts); siempre 0 perlas
 *   ranking/<AAAA-MM>            omamori por acabar ese mes entre los tres primeros; 0 perlas si trajo otra cosa
 *   experiencia/<AAAA-MM>/<n>    n puntos de experiencia por ese mismo puesto (totalXp, en store.ts); siempre 0 perlas
 *   marco/<AAAA-MM>/<metal>      de cuando los marcos se ganaban por nivel; en diciembre de 2026 los niveles eran por mes (nivel/2026-12/…)
 *   duelo/<id>                   omamori por participar en ese duelo (lib/duels.ts); 0 perlas si trajo otra cosa
 *   examen/test/duelo-<id>       examen JLPT gratis del omamori de ese duelo; siempre 0 perlas
 *   tema/<id>                    omamori que hay tras ese tema en la línea de Temas (hasta la v244 había uno tras cada tema; ahora, cada dos); 0 perlas si trajo otra cosa
 *   examen/test/tema-<id>        examen JLPT gratis de ese omamori; siempre 0 perlas
 *   temas/N5/<tema>              zona de la Ruta abierta por un test de todo el N5 (lib/modules.ts); siempre 0 perlas
 *   temas/N4/<n>                 niveles que se habían subido al abrir el N4 (lib/modules.ts); siempre 0 perlas
 *   compra/pieza/<lunes>/<n>     n-ésima pieza comprada del puzzle de esa semana (1 y 2, las dos que se venden; antes, seguidas y sin tope); no cuenta como día de estudio
 *   compra/dia/<AAAA-MM-DD>      de antes de los puzzles: ese día cuenta como cumplido, y da su pieza
 *   compra/racha/<desde>~<hasta> de cuando la racha se recuperaba a mano: esos días sin estudiar ya no la cortan, pero no suman; con 0 perlas se gastó un protector gratis
 *   protegido/<AAAA-MM-DD>       día sin estudiar en el que se gastó solo un protector: no corta la racha, pero no suma; siempre 0 perlas
 *   compra/protector/<at>        protector de racha comprado; 0 perlas si salió en un omamori
 *   compra/x2/<at>               experiencia doble comprada: 24 horas desde ese momento. Hasta el 2026-12-30, <AAAA-MM-DD>: ese día entero
 *   x2/<at>                      ídem, regalada en un omamori; siempre 0 perlas
 *   compra/x3/<at>               experiencia triple comprada, igual que el X2
 *   x3/<at>                      ídem, regalada en un omamori; siempre 0 perlas
 *   salvador/<AAAA-MM>           protector de racha gratis de ese mes, que se suma solo; siempre 0 perlas
 *   compra/examen/<nivel>/<at>   intento del Test JLPT; 0 perlas si se usó uno gratis. Dura hasta que se termina un examen de ese nivel
 *   intento/N5/<at>              primer intento del Test JLPT N5, gratis; siempre 0 perlas. No gasta un examen gratis ganado
 *   compra/reserva/<nivel>/<at>  intento del Test JLPT comprado en la tienda para más adelante, sin empezar
 *   intento/<nivel>/reserva/<at> uno de esos, ya empezado; siempre 0 perlas
 *   compra/avatar/<id de foto>   avatar, también si es el dibujo de un badge que no se ganó; 0 perlas si salió en un omamori dorado
 *   compra/comida/<id>/<at>      comida para el espíritu (lib/spirits.ts)
 *   espiritu/<at>/<id de foto>   desde cuándo acompaña ese espíritu; siempre 0 perlas
 *   compra/cancion/<id>/<lunes>  canción desbloqueada y la semana en que se compró (las de antes de la v71, sin ella)
 *   compra/historieta/<id>/<lunes>  ídem, historieta
 *   compra/leccion/<id>          lección suelta de una ruta sin abrir, desde el buscador de los reels (lib/modules.ts)
 *   compra/misiones/<lunes>     otras tres misiones para esa semana (lib/missions.ts)
 *   misiones/<lunes>/<at>        cuándo se desbloquearon: solo cuenta lo hecho desde entonces; siempre 0 perlas
 *   compra/mision/<lunes>/<n>/<tipo>/<otro>  de cuando se podía cambiar una misión por otra, hasta la v499: n-ésima cambiada esa semana, y por cuál
 *   compra/experiencia/<id>/<AAAA-MM>  experiencia (EXPERIENCES, en data/shop.ts) conseguida ese mes: una vez al mes cada una
 *   parada/<id del paso>         omamori dorado de una lección de la Ruta hecha desde la tarjeta de Home, con sus perlas; 0 si trajo otra cosa
 *   regalo/<AAAA-MM-DD>          perlas gratis de ese día, en las gangas de la portada (lib/deals.ts)
 *   ganga/<lunes>/<id>           ganga de esa semana ya comprada; siempre 0 perlas: lo pagado va con la clave de su producto
 *   invitacion/yo/<id>           identificador al azar para invitar a amigos (lib/invite.ts); siempre 0 perlas
 *   invitacion/bienvenida        perlas por estrenar la app con la invitación de un amigo
 *   invitacion/de/<id>/<yo>      quién invitó, y mi identificador para él; acaba en /app si invitó desde la app instalada en un iPhone o iPad, que no puede recibir las suyas; siempre 0 perlas
 *   invitacion/amigo/<id>        perlas por un amigo que ha estrenado la app
 */
import { useMemo, useSyncExternalStore } from 'react'
import { BADGE_WEEKS } from '../data/badges'
import { EXPERIENCES_OPEN, LEVEL_AVATARS, PRAYERS, PRICES, releasedAvatars } from '../data/shop'
import { addDays, PIECES, piecesIn, weekBadge, weekDays, weekOf } from './badges'
import type { LooseId } from '../components/Medal'
import type { MissionNews } from './missions'
import { CHANGE_DAY, getState, notifyTestRecorded, streakDays, studyDay, update, useStore, type State } from './store'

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
/** Las dos piezas que se venden cada semana, en cualquier orden y una vez cada una: el lunes vuelven, con la piedra nueva. n es cuántas se tendrán con ella. Con la piedra completa no hay nada que vender. */
export function pieceOffers(s: Progress, week = weekOf()) {
  const n = piecesOf(s, week) + 1
  return n > PIECES ? [] : [PRICES.firstPiece, PRICES.nextPiece].map((price, i) => ({ week, n, key: `${BUY}pieza/${week}/${i + 1}`, price })).map((o) => ({ ...o, sold: o.key in s.pearls }))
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
/** Suma el gratis de este mes, sin avisar. La clave es la del mes, así que con varios dispositivos sigue siendo uno. Quien estrena la app lo recibe con su primer día de estudio. */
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

/** Canciones e historietas: cada semana se venden dos de cada (lib/weekly.ts) */
export const itemKey = (kind: 'cancion' | 'historieta', id: string, week: string) => `${BUY}${kind}/${id}/${week}`
/** Las compradas: id → semana de la compra, en el orden en que se compraron */
export const boughtItems = (p: Ledger, kind: 'cancion' | 'historieta') =>
  new Map(bought(p, kind).map((k) => k.split('/')).map(([id, week = '']) => [id, week] as const).sort((a, b) => a[1].localeCompare(b[1])))

const EXPERIENCE = `${BUY}experiencia/`
/** Una experiencia en el mes de ese día: el día 1 es otra clave, así que se puede volver a conseguir */
export const experienceKey = (id: string, day = studyDay()) => `${EXPERIENCE}${id}/${day.slice(0, 7)}`

/** Compra si no se tiene ya y hay perlas suficientes. `deal`: clave de su ganga, u otra que se apunta a la vez, que solo vale una vez. */
export function buy(key: string, price: number, deal?: string): boolean {
  const { pearls } = getState()
  // Cuenta desde que se paga, no desde que se vio en la tienda
  if (BOOST.test(key)) {
    if (boostTaken(pearls)) return false
    key = key.replace(/\d+$/, `${Date.now()}`)
  }
  if (key.startsWith(EXPERIENCE) && !EXPERIENCES_OPEN) return false
  if (key in pearls || (deal && deal in pearls) || balance(pearls) < price) return false
  update((s) => { s.pearls[key] = 0 - price; if (deal) s.pearls[deal] = 0 })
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
const KEPT = 'reserva/'
export const keepKey = (level: ExamLevel, at = Date.now()) => `${BUY}${KEPT}${level}/${at}`
export const spendKeptKey = (level: ExamLevel, at = Date.now()) => `intento/${level}/${KEPT}${at}`
/** Intentos de ese nivel comprados en la tienda y sin empezar */
export const keptTries = (p: Ledger, level: ExamLevel) => Math.max(0, bought(p, `reserva/${level}`).length - Object.keys(p).filter((k) => k.startsWith(`intento/${level}/${KEPT}`)).length)
/** Si hay un intento de ese nivel sin terminar: al salir a medias o cerrar la app no se pierde. */
export function openTry({ pearls, exams }: Pick<State, 'pearls' | 'exams'>, level: ExamLevel) {
  const pre = [`${EXAM}${level}/`, `intento/${level}/`]
  const last = Math.max(0, ...Object.keys(pearls).filter((k) => pre.some((x) => k.startsWith(x))).map((k) => +k.slice(k.lastIndexOf('/') + 1)))
  return last > Math.max(0, ...exams.filter((e) => e.level === level && e.mode === 'jlpt').map((e) => e.at))
}

/* ---------- experiencia doble y triple ---------- */
export type Boost = 2 | 3
/** Empieza al conseguirla y dura 24 horas, comprada o de regalo */
const BOOST_MS = 864e5
const giftBoost = (n: Boost, at = Date.now()) => `x${n}/${at}`
export const boostKey = (n: Boost, at = Date.now()) => `${BUY}x${n}/${at}`
const BOOST = /^(?:compra\/)?x([23])\/(?:(\d{4}-\d\d-\d\d)|(\d+))$/
/** La experiencia extra de ahora y hasta cuándo dura. No se acumulan: si dos dispositivos sin conexión consiguieron una cada uno, vale la mayor. */
export function boostNow(p: Ledger, now = Date.now()): { n: Boost; until: number } | undefined {
  let best: { n: Boost; until: number } | undefined
  for (const k of Object.keys(p)) {
    const m = BOOST.exec(k)
    if (!m) continue
    // Las de antes del 2026-12-31 llevan un día: valen ese día entero
    const from = m[2] ? new Date(`${m[2]}T00:00`).getTime() : +m[3], until = m[2] ? new Date(`${addDays(m[2], 1)}T00:00`).getTime() : from + BOOST_MS
    const n = +m[1] as Boost
    if (from <= now && now < until && (!best || n > best.n || (n === best.n && until > best.until))) best = { n, until }
  }
  return best
}
/** La que impide conseguir otra: la de ahora o, de las que llevan un día, la de mañana, que empezaría antes de acabar la nueva */
export const boostTaken = (p: Ledger): Boost | undefined => boostNow(p)?.n ?? ([3, 2] as const).find((n) => [`x${n}/`, `${BUY}x${n}/`].some((k) => k + addDays(studyDay(), 1) in p))
/** Lo que se dice al conseguirla */
export const boostJoy = (n: Boost) => `¡Disfruta del ${n === 3 ? 'triple' : 'doble'} de experiencia durante las próximas 24 horas!`

/* ---------- estado de las ventanas ---------- */
export function slot<T>() {
  let value: T | null = null
  const ls = new Set<() => void>()
  return {
    set: (v: T | null) => { value = v; ls.forEach((l) => l()) },
    use: () => useSyncExternalStore((l) => { ls.add(l); return () => { ls.delete(l) } }, () => value),
  }
}

/** Compra que se está confirmando (BuyModal, en components/Shop.tsx) */
export interface Product { key: string; price: number; /** Si es una ganga (lib/deals.ts): su clave, el precio de antes y el descuento en % */ deal?: { key: string; was: number; off: number }; title: string; text: string; /** Dibujo cuadrado, o puzzle con sus piezas */ img?: string; /** Su dibujo sin fondo, para la tarjeta (components/Medal.tsx) */ loose?: LooseId; /** Historieta o canción: su elemento propio, encima */ sign?: string; puzzle?: { week: string; n: number }; /** Bebida de experiencia (components/Gourd.tsx) */ boost?: Boost; /** Al comprarlo */ thanks: string; /** Se puede poner de foto */ photo?: string; /** Al comprarlo, otro dibujo y otro título */ after?: string; done?: string; /** Canción o historieta: qué es y la sección de Temas en la que está */ item?: { es: string; place: 'karaoke' | 'historietas' }; /** Texto del botón de lo que es gratis */ free?: string; /** Lo que dice el botón antes del precio, si no es «Comprar» */ verb?: string; /** Lo que se hace con lo comprado: su botón, al dar las gracias */ go?: { label: string; run: () => void }; /** Lo que ya se tiene de esto y se puede usar sin comprar más */ mine?: { label: string; run: () => void }; /** Una lección o unas misiones bloqueadas: con su propia ventana (components/Unlock.tsx) */ unlock?: 'lección' | 'misiones'; /** Otra clave que se apunta al pagar, siempre con 0 perlas */ mark?: string }
const cart = slot<Product>()
export const askBuy = (p: Product | null) => cart.set(p)
export const useCart = cart.use

/** Omamoris sin abrir, en el orden en que salen. Sus perlas ya están guardadas, así que no se pierden si se cierra la app; el contador las suma al abrirlo. */
export interface Omamori { week: string; pearls: number; prayer: string; /** Por subir a este nivel */ level?: number; /** Por acabar el mes (AAAA-MM) en ese puesto del ranking */ month?: string; place?: number; /** Los puntos de experiencia que da, además, ese puesto */ xp?: number; /** Trae una pieza del puzzle: cuántas se tienen con ella */ piece?: number; /** La pieza de estudiar hoy; con nivel, la suya y la de hoy a la vez */ today?: boolean; /** Trae experiencia doble o triple, que ya ha empezado */ x2?: true; x3?: true; /** Trae un examen JLPT gratis */ exam?: true; /** Avatar que trae: su id de foto */ avatar?: string; /** Tema que desbloquea */ topic?: string; /** Por terminar el Test JLPT: si no se aprueba, es pequeño */ jlpt?: { level: ExamLevel; pass: boolean }; /** Por una misión semanal */ weekly?: true; /** Lo que se celebra de esa misión antes de abrirlo, si no se ha visto al acabar el test: la del duelo */ news?: MissionNews[]; /** Trae un protector de racha */ protector?: true; /** De qué color es y, si cambia al tocarlo, en cuáles se va convirtiendo. Sin él (niveles, menos cada 15), verde */ colors?: OmamoriColor[]; /** El de la línea de Temas, por completar dos temas */ pair?: true; /** Por cruzar un torii de la Ruta */ torii?: true; /** Se da sin omamori: se abre ya en el premio */ direct?: boolean }
const pending = slot<Omamori[]>()
let queue: Omamori[] = []
const setQueue = (q: Omamori[]) => { queue = inOrder(q); pending.set(queue) }
/** La pieza de estudiar hoy va siempre la última, tras los omamoris y demás regalos. Las piezas se cuentan en el orden en que se ven: la última de cada semana lleva el total. */
function inOrder(q: Omamori[]): Omamori[] {
  const total: Record<string, number> = {}
  for (const { week, piece } of q) if (piece) total[week] = Math.max(total[week] ?? 0, piece)
  return [...q.filter((o) => !(o.piece && o.today)), ...q.filter((o) => o.piece && o.today)].reverse().map((o) => {
    if (!o.piece) return o
    const piece = total[o.week]
    total[o.week] -= o.today && o.level ? 2 : 1
    return { ...o, piece }
  }).reverse()
}
export const useOmamori = () => pending.use()?.[0] ?? null
export const clearOmamori = () => setQueue(queue.slice(1))
export function usePearls() {
  const total = useStore((s) => balance(s.pearls))
  return Math.max(0, total - (pending.use() ?? []).reduce((n, o) => n + o.pearls, 0))
}

/** La experiencia extra de ahora, menos la que trae un omamori sin abrir: la barra de nivel no lo descubre antes */
export function useBoostNow() {
  const shut = pending.use()?.some((o) => o.x2 || o.x3)
  const n = useStore((s) => boostNow(s.pearls)?.n), until = useStore((s) => boostNow(s.pearls)?.until ?? 0)
  return shut ? { until: 0 } : { n, until }
}

/* ---------- premio ---------- */
export const PEARL_PCT = 70
export const between = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))

/** Los colores dicen lo que puede traer: azul, el sencillo (menos de PEARL_PCT y el de cada dos temas); verde, el bueno (PEARL_PCT o más, duelos y niveles), y dorado, el especial. Los tres primeros del ranking del mes reciben uno de cada. */
export type OmamoriColor = 'azul' | 'verde' | 'oro'
type Kind = 'perlas' | 'mensaje' | 'x2' | 'x3' | 'protector' | 'pieza' | 'avatar' | 'examen' | 'sube'
/** Qué trae cada uno, de cada 100 veces, y cuántas perlas. «sube»: al tocarlo pasa al color siguiente, y se sortea con la tabla de ese. */
export const OMAMORI: Record<OmamoriColor, { share: Partial<Record<Kind, number>>; pearls: readonly [number, number]; next?: OmamoriColor }> = {
  azul: { share: { perlas: 40, mensaje: 23, x2: 23, sube: 14 }, pearls: [5, 15], next: 'verde' },
  verde: { share: { perlas: 50, x2: 17, x3: 12, protector: 7, pieza: 7, sube: 7 }, pearls: [15, 50], next: 'oro' },
  oro: { share: { perlas: 55, avatar: 7, examen: 7, pieza: 7, protector: 12, x3: 12 }, pearls: [50, 100] },
}

const randomPrayer = () => PRAYERS[between(0, PRAYERS.length - 1)]

/** De cada omamori de nivel; el resto de las veces trae su premio normal */
export const X2_CHANCE = 0.23, EXAM_CHANCE = 0.08
/** Un X2, si no hay ya un X2 o X3: solo puede haber uno a la vez */
function giftX2() {
  if (boostTaken(getState().pearls)) return null
  update((s) => { s.pearls[giftBoost(2)] = 0 })
  return 'x2' as const
}
/** Si el omamori de un nivel trae uno de los premios especiales en lugar del normal. Solo hay un X2 o X3 a la vez: si ya hay uno, sale el normal. */
export function specialPrize(): 'x2' | 'examen' | null {
  const r = Math.random()
  if (r < EXAM_CHANCE) return 'examen'
  return r < EXAM_CHANCE + X2_CHANCE ? giftX2() : null
}

/** Prepara el omamori de un test recién guardado, después de darse la pieza del día. jlpt: es el del Test JLPT sin aprobar, que trae lo mismo pero es pequeño y se abre el primero. */
export function giveOmamori(pct: number, jlpt?: ExamLevel) {
  const { tests } = getState()
  const gift = draw(pct < PEARL_PCT ? 'azul' : 'verde', `test/${tests[tests.length - 1].at}`)
  if (jlpt) setFirst({ ...gift, jlpt: { level: jlpt, pass: false } })
  else setQueue([...queue, gift])
}

/** Enseña la pieza del primer test del día, que ya está guardada, después de los demás premios (inOrder). Si un nivel trae otra, salen juntas: solo hay una ventana de pieza por test. */
export function giveDayPiece(piece: number) {
  const other = queue.find((o) => o.piece && o.level)
  if (other) setQueue(queue.map((o) => (o === other ? { ...o, today: true } : o)))
  else setQueue([...queue, { week: weekOf(), pearls: 0, prayer: '', piece, today: true, direct: true }])
}

/** Lo que da el omamori de un nivel */
export const LEVEL_PEARLS = [5, 30] as const
export const PIECE_CHANCE = 0.3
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

/** El dorado de cada 15 niveles. La clave dice también lo que traía, para enseñarlo en el camino. */
export function giveLevelGold(level: number, key: (what: string) => string) {
  const o = draw('oro', key('perlas'))
  const what = o.avatar?.replace('/', '~') ?? (o.x3 ? 'x3' : o.protector ? 'protector' : o.piece ? 'pieza' : o.exam ? 'examen' : null)
  if (what) update((s) => { s.pearls[key(what)] = 0 })
  enqueue({ ...o, level })
}

/** Por participar en un duelo, sea cual sea el resultado */
export const giveDuelOmamori = (id: string) => enqueue(once(`duelo/${id}`, 'verde'))
/** El de cruzar un torii de la Ruta por primera vez: verde. Devuelve si lo ha dado. */
export function giveToriiOmamori(id: string) {
  const o = once(id.replace('-', '/'), 'verde', { torii: true })
  enqueue(o)
  return !!o
}
/** El que hay en la línea de Temas cada dos temas, con el id del segundo: se recoge una vez, con los dos completados */
export function claimTopicOmamori(id: string) {
  enqueue(once(`tema/${id}`, 'azul', { pair: true }))
  queueMicrotask(notifyTestRecorded)
}

/** Un omamori de ese color, una sola vez por clave (<tipo>/<id>) */
function once(key: string, color: OmamoriColor, extra?: Partial<Omamori>): Omamori | null {
  if (key in getState().pearls) return null
  update((s) => { s.pearls[key] = 0 })
  return { ...draw(color, key), ...extra }
}
const enqueue = (o: Omamori | null) => { if (o) setQueue([...queue, o]) }

export const rankingKey = (month: string) => `ranking/${month}`
/** El de los tres primeros del ranking de un mes, tras la ventana de su marco: se abre el primero */
export function giveRankingOmamori(month: string, place: number, color: OmamoriColor, xp: number) {
  const o = once(rankingKey(month), color, { month, place, xp })
  if (o) setFirst(o)
  queueMicrotask(notifyTestRecorded)
}

/* ---------- qué trae cada omamori ---------- */
const LEVEL_AVATAR = /^(?:nivel|aprobado)\/avatar\/([^/]+)\//
/** Avatares del camino de niveles que ya se tienen, también los de un omamori dorado */
export const levelAvatars = (p: Ledger) => Object.keys(p).flatMap((k) => LEVEL_AVATAR.exec(k)?.[1] ?? [])

type Gift = Pick<Omamori, 'pearls' | 'x2' | 'x3' | 'protector' | 'piece' | 'exam' | 'avatar'>
/** Un premio que no sean perlas, con su clave; null si no se puede dar */
function special(kind: Kind, color: OmamoriColor, from: string): { key: string; gift: Omit<Gift, 'pearls'> } | null {
  const { pearls: p } = getState(), at = Date.now(), week = weekOf()
  if (kind === 'x2' || kind === 'x3') {
    if (boostTaken(p)) return null
    return kind === 'x2' ? { key: giftBoost(2, at), gift: { x2: true } } : { key: giftBoost(3, at), gift: { x3: true } }
  }
  if (kind === 'protector') return { key: protectorKey(at), gift: { protector: true } }
  if (kind === 'examen') return { key: `examen/test/${from.replace(/^test\//, '').replace(/\//g, '-')}`, gift: { exam: true } }
  if (kind === 'pieza') {
    const have = piecesOf(getState(), week)
    return have < piecesIn(week) ? { key: `aprobado/pieza/${week}/${at}`, gift: { piece: have + 1 } } : null
  }
  if (kind === 'avatar') {
    // Uno que falte: primero los del camino de niveles y después los que ya han salido en la tienda
    const mine = levelAvatars(p), own = LEVEL_AVATARS.find((a) => !mine.includes(a.id))
    if (own) return { key: `aprobado/avatar/${own.id}/${at}`, gift: { avatar: `nivel/${own.id}` } }
    const shop = releasedAvatars(studyDay().slice(0, 7)).find((a) => !(avatarKey(`tienda/${a.id}`) in p))
    return shop ? { key: avatarKey(`tienda/${shop.id}`), gift: { avatar: `tienda/${shop.id}` } } : null
  }
  return null
}

/** Sortea lo que trae un omamori de ese color y lo guarda ya, aunque no se haya abierto. `key`: la clave de sus perlas; lo demás tiene la suya. Si toca algo que no se puede dar, trae perlas de su color; en lugar de un avatar, de una pieza o del X3 de uno dorado, el máximo. */
function draw(color: OmamoriColor, key: string): Omamori {
  const { share, pearls: range, next } = OMAMORI[color]
  let left = Math.random() * 100
  const kind = (Object.keys(share) as Kind[]).find((k) => (left -= share[k]!) < 0) ?? 'perlas'
  if (kind === 'sube') { const o = draw(next!, key); return { ...o, colors: [color, ...o.colors!] } }
  const o = { week: weekOf(), prayer: randomPrayer(), colors: [color], pearls: 0 }
  if (kind === 'mensaje') return o
  const prize = special(kind, color, key)
  if (prize) { update((s) => { s.pearls[prize.key] = 0 }); return { ...o, ...prize.gift } }
  const pearls = kind === 'avatar' || kind === 'pieza' || (kind === 'x3' && color === 'oro') ? range[1] : between(...range)
  update((s) => { s.pearls[key] = pearls })
  return { ...o, pearls }
}

const setFirst = (o: Omamori) => setQueue([o, ...queue])

/** Por cuánto se multiplica la XP de los aciertos en las misiones semanales */
export const WEEKLY_TIMES = 3
/** Clave del premio de una misión de la semana, por la de su nota */
export const weeklyPrize = (score: string) => `semanal/${score}`

/** Premio por aprobar el Test JLPT o por una misión semanal, en lugar del omamori de un test. El del Test JLPT se abre el primero; el de la misión, el último, antes de la pieza del día. Hay que darlo después de la pieza del día. `weekly`: la clave con la que se guarda. */
export function giveGoldOmamori({ level, weekly, news }: { level?: ExamLevel; weekly?: string; news?: MissionNews[] }) {
  if (weekly) update((s) => { s.pearls[weekly] = 0 })
  const o: Omamori = { ...draw('oro', weekly ?? `aprobado/${level}/${Date.now()}`), ...(level ? { jlpt: { level, pass: true } } : { weekly: true, news }) }
  if (weekly) setQueue([...queue, o])
  else setFirst(o)
}
