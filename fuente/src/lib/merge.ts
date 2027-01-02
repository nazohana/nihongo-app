/** Fusión a tres bandas del progreso: remoto + (local − base), donde base es lo último que se sincronizó. */
import { mergeDuels } from './duels'
import { logTests, MAX_TESTS, mergeLog, type ReviewEntry, type State } from './store'

const num = (r: number, l: number, b: number) => Math.max(0, r + (l - b))
function mergeReview(R: State['review'], L: State['review'], B: State['review']) {
  const out: Record<string, ReviewEntry> = {}
  for (const k of new Set([...Object.keys(R), ...Object.keys(L)])) {
    const r = R[k], l = L[k], b = B[k]
    if (r && l) {
      out[k] = { ...(r.last >= l.last ? r : l) }
      // Marcada en un dispositivo y fallada en el otro: se conservan las dos cosas.
      const marked = !!r.marked !== !!b?.marked ? r.marked : l.marked
      if (marked) out[k].marked = true
      else delete out[k].marked
    }
    else if (l) { if (!(b && !r && b.last >= l.last)) out[k] = l } // borrado en el otro dispositivo
    else if (r) { if (!(b && r.last <= b.last)) out[k] = r } // borrado aquí
  }
  return out
}
/** De cada elemento cuenta lo último que se hizo: marcarlo como aprendido o guardarlo en Favoritos (+) o deshacerlo (−). */
function mergeMarks(R?: Record<string, number>, L?: Record<string, number>) {
  const out: Record<string, number> = { ...R }
  for (const [k, t] of Object.entries(L ?? {})) if (Math.abs(t) >= Math.abs(out[k] ?? 0)) out[k] = t
  return out
}
/** Lo aprendido solo sigue en Repaso si se ha fallado o marcado después. */
const dropLearned = (review: State['review'], learned: Record<string, number>) =>
  Object.fromEntries(Object.entries(review).filter(([k, e]) => !(learned[k] > 0 && e.last <= learned[k])))
const uniqBy = <T,>(a: T[], key: (x: T) => string) => { const m = new Map<string, T>(); a.forEach((x) => m.set(key(x), x)); return [...m.values()] }

/** Cada entrada es única: ni se duplican ni se pierden. Si no coinciden, vale el mayor: los regalos de invitación, que bajaron de 50 a 25, y el omamori del ranking, si se abrió en dos dispositivos sin conexión. */
function mergePearls(R: State['pearls'], L: State['pearls']) {
  const out = { ...R, ...L }
  for (const k in out) if (/^(invitacion|ranking)\//.test(k)) out[k] = Math.max(R[k] ?? 0, L[k] ?? 0)
  return out
}

/** Cada día (XP de las mini pills, preguntas de los reels), como la XP total: lo de allí más lo ganado aquí desde la última vez */
function mergePills(R: State['pills'] = {}, L: State['pills'] = {}, B: State['pills'] = {}) {
  const out = { ...R }
  for (const day in L) out[day] = num(R[day] ?? 0, L[day], B[day] ?? 0)
  return out
}

/** De cada área, las respuestas del dispositivo en el que se practicó por última vez, y lo último que se contestó sobre si se quieren más */
function mergeSkills(R: State['skills'] = {}, L: State['skills'] = {}) {
  const out = { ...R }
  for (const a of Object.keys(L) as (keyof typeof L)[]) {
    const l = L[a]!, r = R[a]
    const { asked, taste } = (l.asked ?? 0) >= (r?.asked ?? 0) ? l : r!
    out[a] = { ...(l.at >= (r?.at ?? 0) ? l : r!), asked, taste }
  }
  return out
}

export function merge(R: State, L: State, B: State | null | undefined): State {
  // Borrar el progreso cambia `epoch`: gana entero el borrado más reciente. Sin base, lo de aquí aún no es de la cuenta.
  const re = R.epoch ?? 0, le = L.epoch ?? 0
  if (B && re !== le) return re > le ? { ...R, settings: L.settings } : L
  // Sin base (primera vez en este dispositivo) se suman los contadores de ambos.
  const b = B ?? { ...L, xp: 0, errors: 0, answered: 0, studySeconds: 0, review: {} }
  const completed = { ...R.completed }
  for (const [k, v] of Object.entries(L.completed)) completed[k] = Math.max(completed[k] ?? 0, v)
  const learned = mergeMarks(R.learned, L.learned)
  const tests = uniqBy([...R.tests, ...L.tests], (t) => `${t.at}|${t.scope}`).sort((x, y) => x.at - y.at)
  return {
    ...L,
    epoch: R.epoch,
    // Nombre, foto y marco: si se cambiaron aquí, gana lo de aquí
    name: L.name !== B?.name ? L.name : (R.name ?? L.name),
    photo: L.photo !== B?.photo ? L.photo : (R.photo ?? L.photo),
    frame: L.frame !== B?.frame ? L.frame : (R.frame ?? L.frame),
    // Al entrar por primera vez en un dispositivo, basta con que en uno se haya pedido no salir
    xp: num(R.xp, L.xp, b.xp),
    errors: num(R.errors, L.errors, b.errors),
    answered: num(R.answered, L.answered, b.answered),
    studySeconds: num(R.studySeconds, L.studySeconds, b.studySeconds),
    tests: tests.slice(-MAX_TESTS),
    pills: mergePills(R.pills, L.pills, B?.pills),
    reels: mergePills(R.reels, L.reels, B?.reels),
    skills: mergeSkills(R.skills, L.skills),
    // La del dispositivo en el que se respondió por última vez
    tune: (R.tune?.at ?? -1) > (L.tune?.at ?? 0) ? R.tune : L.tune,
    log: logTests(mergeLog(R.log, L.log), tests),
    exams: uniqBy([...(R.exams || []), ...(L.exams || [])], (e) => `${e.at}|${e.level}`).sort((x, y) => x.at - y.at),
    completed,
    review: dropLearned(mergeReview(R.review, L.review, B?.review ?? {}), learned),
    learned,
    saved: mergeMarks(R.saved, L.saved),
    days: [...new Set([...R.days, ...L.days])].sort(),
    seen: [...new Set([...R.seen, ...L.seen])],
    gifts: [...new Set([...R.gifts, ...L.gifts])],
    duels: mergeDuels(R.duels, L.duels),
    opinions: uniqBy([...R.opinions, ...L.opinions], (o) => `${o.at}`).sort((x, y) => x.at - y.at),
    pearls: mergePearls(R.pearls, L.pearls),
    unlocked: { N4: !!(R.unlocked?.N4 || L.unlocked?.N4) },
    settings: L.settings, // los ajustes son de cada dispositivo
  }
}
