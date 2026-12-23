/**
 * Rivales inventados para que el ranking no esté vacío: lo rellenan hasta que hay tres personas más.
 * No se guardan: salen de una semilla con el mes y el día, así que son iguales en todos los dispositivos,
 * avanzan día a día y no se pueden adelantar. Nombre, foto y
 * forma de estudiar cambian cada mes. Siguen las mismas reglas de XP que un test.
 */
import { addDays, bestStreak, weekOf } from './badges'
import { TEST_LENGTH } from './mix'
import { level, studyDay, testXp } from './store'

/** Número de 0 a 1 que siempre es el mismo para ese texto */
function chance(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32
}

/** Lo que hace un rival en un día: cuántos tests y qué parte de las respuestas falla */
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
/** Cuántos hay */
const RIVALS = 3
// Se reparten de tres en tres por meses, así que no se repiten de un mes al siguiente. Las dos listas tienen un número
// de elementos que no es múltiplo de tres, para que los tríos varíen.
const NAMES = [
  'Naruto', 'Tsunade', 'Rock Lee', 'Sakura', 'Itachi', 'Shikamaru', 'Hinata', 'Gaara', 'Kakashi', 'Ino', 'Jiraiya', 'Kiba', 'Sasuke',
  'Temari', 'Choji', 'Konan', 'Neji', 'Iruka', 'Tenten', 'Minato', 'Kankuro', 'Kushina', 'Shino', 'Obito', 'Might Guy',
]
/** Dibujos de la app. Tienen que estar en la caché de public/sw.js, para que se vean sin conexión. */
const PHOTOS = ['tienda/onigiri', '2026-12-21/5', '2026-12-21/3', 'tienda/kappa', '2026-12-21/6', 'tienda/taiyaki', '2026-12-21/7']

export interface BotStats { id: string; name: string; photo: string; level: number; streak: number }
/** Cómo van los rivales en el mes en curso */
export function botsNow(now = new Date()): BotStats[] {
  const today = studyDay(now), month = today.slice(0, 7)
  const turn = (+month.slice(0, 4) * 12 + +month.slice(5)) * RIVALS
  return Array.from({ length: RIVALS }, (_, i) => {
    const id = `rival-${month}-${i}`
    const role = ROLES[Math.floor(chance(`${id}|rol`) * ROLES.length)]
    const days: string[] = []
    let xp = 0
    for (let day = `${month}-01`; day <= today; day = addDays(day, 1)) {
      const r = (what: string) => chance(`${id}|${day}|${what}`)
      const { tests, fail } = role(day, r, id)
      for (let t = 0; t < tests; t++) {
        // El test de hoy aparece a una hora entre las 8:00 y las 23:00
        const at = new Date(`${day}T00:00`)
        at.setMinutes(480 + Math.floor(r(`hora${t}`) * 900))
        if (at > now) continue
        let correct = 0
        for (let q = 0; q < TEST_LENGTH; q++) if (r(`${t}/${q}`) >= fail) correct++
        xp += testXp({ correct, total: TEST_LENGTH })
        if (!days.includes(day)) days.push(day)
      }
    }
    return { id, name: NAMES[(turn + i) % NAMES.length], photo: PHOTOS[(turn + i) % PHOTOS.length], level: level(xp).lv, streak: bestStreak({ days, saved: new Set() }, month).n }
  })
}
