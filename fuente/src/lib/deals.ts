/**
 * Gangas de la tienda: tres productos rebajados cada semana, además de las perlas gratis de cada día.
 * Salen de lo que necesita cada persona, con lo que hizo antes del lunes, así que no cambian al volver a entrar y son las mismas en todos sus dispositivos.
 * Solo cambian en mitad de la semana si se corta la racha o si ya no se puede completar la piedra estudiando, o si el espíritu tiene hambre.
 * Cada ganga se compra una vez por semana (clave ganga/<lunes>/<id>); la tienda enseña el mismo precio hasta entonces y después, el normal.
 * Lo que se puede tocar (gangas a mano, descuentos) está en data/deals.ts.
 */
import { DAILY_PEARLS, DEAL_OFF, DEALS, WEEK_DEALS, type DealId } from '../data/deals'
import { addDays, longestStreak, piecesIn, weekOf } from './badges'
import { boostTaken, brokenStreak, doneOf, pieceOffers, piecesOf, type Product } from './pearls'
import { FOODS } from '../data/shop'
import { careOf } from './spirits'
import { boostProduct, foodProduct, pieceProduct, protectorProduct, type Item } from './products'
import { entryOf, ME, standings } from './ranking'
import { daysXp, getState, notifyTestRecorded, studyDay, update, type State } from './store'

/* ---------- qué necesita cada persona ---------- */
/** Constancia de los 7 días de antes del lunes: con menos días, o menos seguidos, le cuesta mantener la racha */
const STEADY = { days: 4, run: 3 }
/** Del puesto siguiente a este hacia abajo, le cuesta subir en el ranking */
const GOOD_PLACE = 5

export interface Needs { /** Poca constancia, o la racha cortada y aún se puede salvar */ streak: boolean; /** Va en la mitad de abajo del ranking */ rank: boolean; /** Ya no le quedan días para completar la piedra estudiando, o si el espíritu tiene hambre */ puzzle: boolean }

/** El progreso tal como estaba al empezar ese lunes */
function before(s: State, week: string): State {
  const log = Object.fromEntries(Object.entries(s.log).filter(([d]) => d < week))
  const pills = Object.fromEntries(Object.entries(s.pills).filter(([d]) => d < week))
  const later = daysXp(s, (d) => d >= week)
  const duels = Object.fromEntries(Object.entries(s.duels).filter(([, d]) => d.end && studyDay(new Date(d.end.at)) < week))
  return { ...s, log, pills, duels, xp: Math.max(0, s.xp - later), days: s.days.filter((d) => d < week) }
}

/** Puesto en el ranking al acabar el domingo, contra los rivales de la app: el de verdad depende de la conexión */
let lastPlace: { key: string; place: number } | undefined
function placeBefore(old: State, week: string) {
  const key = `${week}|${old.xp}|${old.days.length}|${Object.keys(old.duels).length}`
  if (lastPlace?.key !== key) {
    const sunday = addDays(week, -1), end = new Date(new Date(`${week}T00:00`).getTime() - 1000)
    lastPlace = { key, place: standings(entryOf(old, sunday.slice(0, 7)), old.duels, [], end).find((r) => r.id === ME)!.place }
  }
  return lastPlace.place
}

export function needsOf(s: State, today = studyDay()): Needs {
  const week = weekOf(today), old = before(s, week)
  const recent = old.days.filter((d) => d >= addDays(week, -7))
  // De quien ha empezado hace menos de una semana aún no se sabe si es constante
  const known = old.days.some((d) => d <= addDays(week, -7))
  const left = piecesIn(week) - piecesOf(s, week)
  const days = Math.round((Date.parse(addDays(week, 7)) - Date.parse(today)) / 864e5) - (s.days.includes(today) ? 1 : 0)
  return {
    streak: !!brokenStreak(doneOf(s), today) || (known && (recent.length < STEADY.days || longestStreak({ days: recent, saved: new Set() }) < STEADY.run)),
    rank: old.days.length > 0 && placeBefore(old, week) > GOOD_PLACE,
    puzzle: left > days,
  }
}

/* ---------- los productos ---------- */
interface Kind {
  /** Si está entre los de siempre; los demás solo salen cuando hacen falta, en el lugar de otro */
  usual?: true
  need: (n: Needs, s: State) => boolean
  /** Lo que se vende ahora, a su precio normal; null si no se puede vender */
  item: (s: State, today: string) => Item | null
  /** Por qué no se puede comprar todavía, en 14 letras como mucho: va sobre el dibujo */
  off?: (s: State, today: string) => string | undefined
}
const boosted = (s: State) => { const n = boostTaken(s.pearls); return n && `Ya tienes X${n}` }
/** Van en este orden. Uno nuevo se añade aquí, en DealId y en DEAL_OFF; si `need` se cumple, entra solo en el lugar del que menos falta hace. */
const PRODUCTS: Record<DealId, Kind> = {
  // Comida para quien te acompaña, solo cuando tiene hambre de verdad: el día de hoy, aún sin practicar, no basta, o la ganga iría y vendría cada día
  comida: { need: (_, s) => { const c = careOf(s); return !!c && c.hunger > (c.studied ? 0 : 1) }, item: (s, today) => (careOf(s, today) ? foodProduct(FOODS[0], s, today) : null) },
  x2: { usual: true, need: (n) => n.rank, item: () => boostProduct(2), off: boosted },
  x3: { need: (n) => n.rank, item: () => boostProduct(3), off: boosted },
  pieza: { usual: true, need: (n) => n.puzzle, item: (s, today) => { const first = pieceOffers(s, weekOf(today)).find((o) => !o.sold); return first ? pieceProduct(first) : null } },
  protector: { usual: true, need: (n) => n.streak, item: () => protectorProduct() },
}
const IDS = Object.keys(PRODUCTS) as DealId[]
/** Para dejar sitio a otro, el primero que no haga falta y, si hacen falta todos, el primero */
const GIVE_WAY: DealId[] = ['pieza', 'protector', 'x2', 'x3', 'comida']

export interface Deal { id: DealId; /** En % */ off: number; /** Ya comprada esta semana */ used: boolean; /** Ya rebajado; null si se compró y no queda otro que vender */ item: Item | null; /** Por qué no se puede comprar todavía */ wait?: string }

const dealKey = (week: string, id: DealId) => `ganga/${week}/${id}`
/** Precios redondos: de cinco en cinco */
const cut = (price: number, off: number) => Math.max(5, Math.round((price * (1 - off / 100)) / 5) * 5)

export function dealsOf(s: State, today = studyDay()): Deal[] {
  const week = weekOf(today), needs = needsOf(s, today)
  const used = (id: DealId) => dealKey(week, id) in s.pearls
  const needed = (id: DealId) => PRODUCTS[id].need(needs, s)
  const make = (id: DealId, off: number): Deal => {
    const kind = PRODUCTS[id], item = kind.item(s, today)
    return { id, off, used: used(id), wait: kind.off?.(s, today), item: item && { ...item, price: cut(item.price, off), deal: { key: dealKey(week, id), was: item.price, off } } }
  }
  const fixed = WEEK_DEALS[week]
  if (fixed) return fixed.map(({ id, off }) => make(id, off ?? DEAL_OFF[id].normal)).filter((d) => d.used || d.item)

  // Lo comprado se queda a la vista toda la semana
  const can = IDS.filter((id) => used(id) || PRODUCTS[id].item(s, today))
  const list = can.filter((id) => PRODUCTS[id].usual || used(id))
  for (const id of can) if (!list.includes(id) && (needed(id) || (list.length < DEALS && id !== 'comida'))) list.push(id)
  while (list.length > DEALS) {
    const free = GIVE_WAY.filter((id) => list.includes(id) && !used(id))
    const out = free.find((id) => !needed(id)) ?? free[0]
    if (!out) break
    list.splice(list.indexOf(out), 1)
  }
  return IDS.filter((id) => list.includes(id)).map((id) => make(id, DEAL_OFF[id][needed(id) ? 'need' : 'normal']))
}

/** El producto con el precio de su ganga, si esta semana la hay y no se ha comprado: así la tienda y la portada piden lo mismo */
export function withDeal<T extends Product>(p: T, id: DealId, deals: Deal[]): T {
  const deal = deals.find((d) => d.id === id && !d.used)?.item
  // La clave de lo que se puede comprar varias veces acaba en la hora
  const same = (k: string) => k.replace(/\/\d{13}$/, '')
  return deal && same(deal.key) === same(p.key) ? { ...p, price: deal.price, deal: deal.deal } : p
}

/* ---------- perlas de cada día ---------- */
const dailyKey = (day: string) => `regalo/${day}`
export const dailyTaken = (p: State['pearls'], today = studyDay()) => dailyKey(today) in p
/** Una vez al día. Con la clave del día, tampoco se suman dos veces al sincronizar dos dispositivos. */
export function takeDaily(): boolean {
  const key = dailyKey(studyDay())
  if (key in getState().pearls) return false
  update((s) => { s.pearls[key] = DAILY_PEARLS })
  queueMicrotask(notifyTestRecorded)
  return true
}
