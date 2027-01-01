/**
 * Tope de ventanas que se abren solas (BadgeNews, en components/Badges.tsx), para no saturar: MAX noticias cada vez que se abre la app, y las demás esperan a otra.
 * Una visita acaba cuando la app lleva REST_MS sin verse: recargarla o cerrarla y abrirla enseguida no enseña más.
 * Se guarda solo en este dispositivo. Lo que queda por enseñar no se apunta: cada ventana sigue pendiente hasta que se cierra (State.seen).
 */
export const MAX = 2
const REST_MS = 30 * 60_000
const KEY = 'nihongo-ventanas'

interface Visit { /** Última vez que se vio la app */ at: number; /** Las que ya han salido */ shown: string[]; /** No caben más noticias */ full?: boolean; /** Pestañas de la barra de abajo cuyo icono ya ha saltado */ hops?: string[] }

export function visit(now = Date.now()): Visit {
  try {
    const v: Visit | null = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    // Si el reloj ha ido hacia atrás, también es otra visita
    if (v && Math.abs(now - v.at) < REST_MS) return v
  } catch { /* se empieza de cero */ }
  return { at: now, shown: [] }
}
function save(v: Visit) { try { localStorage.setItem(KEY, JSON.stringify({ ...v, at: Date.now() })) } catch { /* sin sitio: solo se pierde el tope */ } }

/** La app está a la vista */
export const stay = () => { if (document.visibilityState === 'visible') save(visit()) }
/** Ha salido una. Con `last`, es la última de esta visita */
export function shown(id: string, last = false) {
  const v = visit()
  save({ ...v, shown: v.shown.includes(id) ? v.shown : [...v.shown, id], full: v.full || last })
}
/** Si ya se ha visto en esta visita, sin apuntar nada */
export const hopped = (id: string) => !!visit().hops?.includes(id)
/** Si es la primera vez en esta visita que se toca esa pestaña de la barra de abajo, o que se ve otra animación de una sola vez; lo apunta */
export function firstHop(tab: string) {
  const v = visit(), hops = v.hops ?? []
  if (hops.includes(tab)) return false
  save({ ...v, hops: [...hops, tab] })
  return true
}
/** Al empezar un test ya no salen más noticias: después solo van sus premios */
export const endNews = () => save({ ...visit(), full: true })

/** Un premio que se abre, que no gasta sitio de lo que sale tras un test */
export const PRIZE = 'premio/'
/** Si cabe una noticia. `alone`: trae otras detrás (puesto, marco y omamori del ranking), así que necesita la visita para ella. Una que ya había salido y no se llegó a cerrar vuelve a salir. */
export const fits = (v: Visit, id: string, alone = false) => v.shown.includes(id) || (!v.full && v.shown.length < (alone ? 1 : MAX))
/** Si cabe algo que solo puede salir tras un test, aunque ya no quepan noticias */
export const fitsAfterTest = (v: Visit) => v.shown.filter((id) => !id.startsWith(PRIZE)).length < MAX
