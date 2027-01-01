/**
 * Rivales inventados para que el ranking no esté vacío: están los cinco mientras quepan con las personas (FULL en ranking.ts).
 * No se guardan: salen de una semilla con el mes y el día, así que son iguales en todos los dispositivos,
 * avanzan día a día y no se pueden adelantar. Nombre, foto y
 * forma de estudiar cambian cada mes. Siguen las mismas reglas de XP que un test.
 */
import { addDays, weekOf } from './badges'
import { MAX_LENGTH } from './pace'
import { FIRST_MONTH, studyDay, testXp } from './store'

/** Número de 0 a 1 que siempre es el mismo para ese texto */
export function chance(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32
}

/** Lo que hace un rival en un día: cuántos tests y, hasta CASUAL_FROM, qué parte de las respuestas fallaba */
interface Plan { tests: number; fail: number }
/** r da el azar de ese día para ese rival; `id` sirve de semilla para lo que dura una semana */
type Role = (day: string, r: (what: string) => number, id: string) => Plan
const ROLES: Role[] = [
  // Adopter: casi todos los días, apenas falla y alguna vez hace dos tests
  (_, r) => ({ tests: r('entra') >= 0.9 ? 0 : r('doble') < 0.05 ? 2 : 1, fail: 0.05 }),
  // Medium: algún día no entra, y va fallando
  (_, r) => ({ tests: r('entra') < 0.8 ? 1 : 0, fail: 0.15 }),
  // Light: la mitad de las semanas entra a diario y las otras, uno o dos días; unos días lo hace todo bien y otros no
  (day, r, id) => {
    const week = weekOf(day)
    const loose = [0, 1].map((i) => addDays(week, Math.floor(chance(`${id}|${week}|suelto${i}`) * 7)))
    return { tests: chance(`${id}|${week}|entera`) < 0.5 || loose.includes(day) ? 1 : 0, fail: r('bien') < 0.5 ? 0 : 0.4 }
  },
]
/** Fallan un 25% más que al principio (pedido por el usuario), desde este día: los anteriores no cambian, para no mover un ranking ya empezado */
const HARDER = 1.25, HARDER_FROM = '2027-01-01'
const failOn = (fail: number, day: string) => (day >= HARDER_FROM ? fail * HARDER : fail)
/**
 * Cómo aciertan ahora (pedido por el usuario): falla cada pregunta por su cuenta, con un nivel que cambia de un test a otro (fail ± spread), y acertarlo todo es casual.
 * Medias: adopter, un 88%; medium, un 80%; light, un 75%; algo menos en los tests cortos. En el mismo orden que ROLES.
 */
const LEVELS = [{ fail: 0.085, spread: 0.06 }, { fail: 0.175, spread: 0.1 }, { fail: 0.235, spread: 0.18 }]
/** De las veces que saldría un test sin fallos, cuántas se queda así; en las demás falla una */
const ACE = 0.25
/** Los tests del ranking de antes de este día no cambian: su experiencia ya se ha visto */
const CASUAL_FROM = '2027-01-03'
/** Aciertos en un test de `n` preguntas. r da el azar de ese test */
function hitsIn(role: number, r: (what: string) => number, n: number) {
  const { fail, spread } = LEVELS[role], level = fail + spread * (2 * r('nivel') - 1)
  const hits = Array.from({ length: n }, (_, q) => r(`${q}`)).filter((x) => x >= level).length
  return hits === n && r('pleno') >= ACE ? n - 1 : hits
}
const roleOf = (r: number) => Math.floor(r * ROLES.length)
/** Cuántos hay */
const RIVALS = 5
/** De los días en los que su forma de estudiar le haría entrar, cuántos entra de verdad (pedido por el usuario: un 15% menos) */
const SHOWS_UP = 0.85
// Se reparten de cinco en cinco por meses, así que los nombres no se repiten de un mes al siguiente. La cantidad de
// elementos de las dos listas no es múltiplo de cinco, para que los grupos varíen.
/** Protagonistas de series de anime conocidas, uno por serie. Solo se usan los nombres: los dibujos son los de la app (PHOTOS). */
const NAMES = [
  'Goku', 'Anya', 'Luffy', 'Sakura Kinomoto', 'Conan', 'Tanjiro', 'Usagi Tsukino', 'Saitama', 'Frieren', 'Gon',
  'Naruto', 'Candy', 'Edward Elric', 'Lum', 'Seiya', 'Ash Ketchum', 'Violet', 'Gintoki', 'Arale', 'Ichigo',
  'Inuyasha', 'Heidi', 'Oliver Atom', 'Shinji', 'Senku', 'Shin-chan', 'Tohru Honda', 'Deku', 'Ranma', 'Lupin III',
  'Nobita', 'Maka', 'Kenshin', 'Eren', 'Haruhi', 'Spike', 'Hanamichi', 'Yugi', 'Motoko', 'Asta',
  'Itadori', 'Nana', 'Natsu', 'Vash', 'Subaru', 'Kirito', 'Astro Boy', 'Hinata Shoyo', 'Yusuke', 'Mob',
  'Lelouch', 'Marin', 'Denji', 'Ryoma', 'Koji Kabuto', 'Thorfinn', 'Madoka', 'Meliodas', 'Yona', 'Bocchi',
  'Light',
]
/** Dibujos de la app. Tienen que estar en la caché de public/sw.js, para que se vean sin conexión. */
const PHOTOS = ['tienda/onigiri', 'nivel/tanuki', 'nivel/maneki', 'tienda/kappa', 'nivel/usagi', 'tienda/taiyaki', 'nivel/kitsune']

/** Desde dónde se empieza a repartir cada lista en FIRST_MONTH */
const FIRST_NAME = 0, FIRST_PHOTO = 4
const monthIndex = (month: string) => +month.slice(0, 4) * 12 + +month.slice(5)

export interface BotStats { id: string; name: string; photo: string; /** La del mes */ xp: number; /** Días del mes con test; los de sus duelos se añaden en standings (ranking.ts) */ days: string[]; /** La de los últimos doce meses, de la que sale su nivel */ totalXp: number }
let last: { minute: number; bots: BotStats[] } | undefined
/** Cómo van los rivales en el mes de esa fecha */
export function botsNow(now = new Date()): BotStats[] {
  const minute = Math.floor(now.getTime() / 60000)
  if (last?.minute === minute) return last.bots
  const today = studyDay(now), month = today.slice(0, 7), year = today.slice(0, 4)
  const turn = Math.max(0, monthIndex(month) - monthIndex(FIRST_MONTH)) * RIVALS
  const back = `${+year - 1}${month.slice(4)}`
  const start = `${back > FIRST_MONTH ? back : FIRST_MONTH}-01`
  const bots = Array.from({ length: RIVALS }, (_, i) => {
    const id = `rival-${month}-${i}`
    const role = roleOf(chance(`${id}|rol`))
    const days: string[] = []
    let xp = 0, totalXp = 0
    for (let day = start; day <= today; day = addDays(day, 1)) {
      const r = (what: string) => chance(`${id}|${day}|${what}`)
      const { tests, fail } = ROLES[role](day, r, id)
      if (r('aparece') >= SHOWS_UP) continue
      for (let t = 0; t < tests; t++) {
        // El test de hoy aparece a una hora entre las 8:00 y las 23:00
        const at = new Date(`${day}T00:00`)
        at.setMinutes(480 + Math.floor(r(`hora${t}`) * 900))
        if (at > now) continue
        let correct = 0
        if (day >= CASUAL_FROM) correct = hitsIn(role, (what) => r(`${t}/${what}`), MAX_LENGTH)
        else for (let q = 0; q < MAX_LENGTH; q++) if (r(`${t}/${q}`) >= failOn(fail, day)) correct++
        const won = testXp({ correct, total: MAX_LENGTH })
        totalXp += won
        if (!day.startsWith(month)) continue
        xp += won
        if (!days.includes(day)) days.push(day)
      }
    }
    return { id, name: NAMES[(FIRST_NAME + turn + i) % NAMES.length], photo: PHOTOS[(FIRST_PHOTO + turn + i) % PHOTOS.length], xp, days, totalXp }
  })
  last = { minute, bots }
  return bots
}

/** Aciertos de un rival en el test de un duelo: acierta como en los suyos */
export const botScore = (id: string, duel: string, total: number) => hitsIn(roleOf(chance(`${id}|rol`)), (what) => chance(`${id}|${duel}|duelo/${what}`), total)

/** Partidas simuladas para calcular aceRate */
const TRIES = 50
/** Qué porcentaje acierta todo en una misión de `n` preguntas: el resultado de 50 rivales simulados, que fallan como los del ranking. Sale siempre igual para esa misión y esa semana. */
export function aceRate(id: string, week: string, n: number): number {
  const aces = Array.from({ length: TRIES }, (_, i) => {
    const bot = `mision|${week}|${id}|${i}`, r = (what: string) => chance(`${bot}|${what}`)
    const role = roleOf(r('rol'))
    if (week >= CASUAL_FROM) return hitsIn(role, r, n) === n
    const { fail } = ROLES[role](week, r, bot)
    return Array.from({ length: n }, (_, q) => r(`${q}`)).every((x) => x >= fail * HARDER)
  }).filter(Boolean).length
  // Nunca «el 0%»: alguien lo consigue
  return Math.round((Math.max(1, aces) / TRIES) * 100)
}
/** Acierto medio, en %, en una actividad de `n` preguntas, con las mismas partidas simuladas. Siempre igual para esa actividad. */
export function hitRate(id: string, n: number): number {
  let hits = 0
  for (let i = 0; i < TRIES; i++) {
    const bot = `reel|${id}|${i}`, r = (what: string) => chance(`${bot}|${what}`)
    hits += hitsIn(roleOf(r('rol')), r, n)
  }
  return Math.round((hits / (TRIES * n)) * 100)
}
