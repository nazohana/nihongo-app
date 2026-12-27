/** Preguntas ya hechas al llegar a cada pausa con ánimos: ninguna en los tests de menos de 20, 2 en los de 20, 3 en los de 30 y 6 en los de 75, repartidas por igual. */
export function pausesOf(total: number): number[] {
  const count = total < 20 ? 0 : Math.min(6, Math.round(total / 10))
  return Array.from({ length: count }, (_, i) => Math.floor((total * (i + 1)) / (count + 1)))
}

/** Título y texto de la ventana, y de qué son los ánimos */
export type Cheer = { title: string; text: string; kind: 'racha' | 'final' | 'animo' }
type Text = readonly [title: string, text: string]

const CHEERS: Text[] = [
  ['¡¡Gambareow!!', 'Paso a paso, ¡tú puedes!'],
  ['¡Ánimo!', 'Cada pregunta cuenta.'],
  ['¡Faito!', 'Así se anima en Japón: ¡a por ello!'],
  ['¡Miaúpa!', 'Respira hondo y a por la siguiente.'],
  ['¡Pausa gatuna!', 'Estira las patas y seguimos.'],
  ['¡No te rindas!', 'Lo que hoy cuesta, mañana sale solo.'],
]
/** En la última pausa del test */
const LAST: Text[] = [
  ['¡Ya queda poco!', '¡Ánimo!'],
  ['¡Recta final!', 'Ya queda poco, ¡tú puedes!'],
  ['¡Ya falta menos!', 'Un empujoncito más y listo.'],
  ['¡Miaúltimo esfuerzo!', '¡Ánimo, que ya casi está!'],
]
/** Con una buena racha de aciertos */
const STREAK: Text[] = [
  ['¡Qué meoooow cuentas!', '¡Vaya puntuación!'],
  ['¡Meowncanta!', '¡Sigue así!'],
  ['¡Miaugnífico!', '¡Menuda racha llevas!'],
  ['¡Purrfecto!', '¡No se te escapa ni una!'],
  ['¡Miauravilloso!', '¡Estás que te sales!'],
  ['¡Sugoineow!', 'Sugoi es «increíble» en japonés. ¡Como tú!'],
]
/** Aciertos seguidos, hasta la pausa, que cuentan como buena racha */
const STREAK_MIN = 4

/** Uno al azar. done: pausas que ya ha tenido el test. No repite los de esas pausas (mientras queden) ni el último que salió; lo recuerda en el dispositivo. */
export function draw<T>(key: string, list: readonly T[], name: (x: T) => string, done: number): T {
  if (list.length < 2) return list[0]
  let shown: string[] = []
  try { shown = JSON.parse(localStorage.getItem(key) ?? '[]') } catch { /* sin memoria: al azar */ }
  if (!Array.isArray(shown)) shown = []
  const recent = shown.slice(-Math.min(list.length - 1, Math.max(1, done)))
  const free = list.filter((x) => !recent.includes(name(x)))
  const one = free[Math.floor(Math.random() * free.length)]
  try { localStorage.setItem(key, JSON.stringify([...shown, name(one)].slice(1 - list.length))) } catch { /* sin espacio */ }
  return one
}

/** hits: si se acertó cada pregunta hecha hasta la pausa */
export function pickCheer(hits: boolean[], done: number, last: boolean): Cheer {
  const streak = hits.length >= STREAK_MIN && hits.slice(-STREAK_MIN).every(Boolean)
  const [kind, list] = streak ? ['racha', STREAK] as const : last ? ['final', LAST] as const : ['animo', CHEERS] as const
  const [title, text] = draw(`nihongo-gambare-${kind}`, list, (c) => c[0], done)
  return { title, text, kind }
}
