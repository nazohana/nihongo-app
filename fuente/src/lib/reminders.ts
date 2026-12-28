/**
 * Aviso a las 24 horas de dejar a medias un Test JLPT. Con la app cerrada solo puede avisar un servidor: aquí se deja apuntado
 * en `avisos/{uid}_{nivel}` (a qué dispositivo, cuándo y por qué pregunta iba) y `fuente/scripts/avisos.gs`, que Google Apps Script
 * ejecuta cada 10 minutos, manda los que ya tocan: a las 24 horas y, si sigue a medias, 3 y 7 días después de cada uno. sw.js enseña el aviso y, al tocarlo, abre la app en ese test.
 *
 * Hace falta una cuenta, y que la persona lo active en ese dispositivo.
 */
import { useSyncExternalStore } from 'react'
import type { FirebaseApp } from 'firebase/app'
import { deleteDoc, doc, setDoc, Timestamp, type Firestore } from 'firebase/firestore/lite'
import { getMessaging, getToken } from 'firebase/messaging'
import type { QuizSpec } from '../components/Quiz'
import { EMULATOR } from './cloudConfig'
import { loadTest } from './jlpt'
import { openTry, type ExamLevel } from './pearls'
import { skipNextSplash } from './splash'
import { getState } from './store'
import { resumeAt } from './unfinished'

/** Se ofrecen en la app. Solo con las reglas de `avisos` publicadas y el secreto de la cuenta de servicio puesto en GitHub: si no, no llegarían. */
export const REMINDERS_ON = true

export const REMIND_AFTER = 24 * 3600 * 1000
/** Mientras se hace el test, cada cuánto se retrasa la hora apuntada */
const TOUCH_MS = 5 * 60_000
const LEVELS: ExamLevel[] = ['N5', 'N4']
const KEY = 'nihongo-avisos-1'
export const PARAM = 'continuar'

interface Saved {
  on?: boolean
  /** Ya ha aceptado guardar sus tests, o ha tocado el ajuste: no se vuelve a preguntar */
  asked?: boolean
  /** Lo que este dispositivo tiene apuntado en la nube */
  sent: Partial<Record<ExamLevel, { uid: string; at: number }>>
  /** Último Test JLPT terminado del que ya se ha quitado el aviso, también si lo dejó otro dispositivo */
  cleared: Partial<Record<ExamLevel, number>>
}
const load = (): Saved => { try { return { sent: {}, cleared: {}, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return { sent: {}, cleared: {} } } }
let saved = load()
const listeners = new Set<() => void>()
function save(p: Partial<Saved>) {
  saved = { ...saved, ...p }
  try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* sin espacio */ }
  listeners.forEach((f) => f())
}

/** En iPhone y iPad solo existen en la app instalada (iOS 16.4 o posterior) */
export const remindersSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
const allowed = () => remindersSupported() && Notification.permission === 'granted'
export const remindersBlocked = () => remindersSupported() && Notification.permission === 'denied'
const active = () => REMINDERS_ON && !!saved.on && allowed()
export const useReminders = () => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f) } }, active)

/** El Test JLPT de ese nivel que está a medias, con algo respondido */
export const halfTest = (level: ExamLevel) => {
  const test = openTry(getState(), level) ? loadTest(level) : undefined
  return test?.results.some(Boolean) ? test : undefined
}
/** Al salir de un test a medias: si toca preguntar si se guarda. Donde no se puede avisar no se pregunta, y queda guardado. */
export const canAskReminder = (level: ExamLevel) => REMINDERS_ON && !saved.on && !saved.asked && remindersSupported() && !remindersBlocked() && !!halfTest(level)

/** Se llama al tocar un botón: el dispositivo solo deja pedir permiso así. Devuelve si han quedado activados. */
export async function turnReminders(on: boolean): Promise<boolean> {
  save({ asked: true })
  if (on && (await Notification.requestPermission()) !== 'granted') { save({ on: false }); return false }
  save({ on })
  return on
}

/* ---------- lo apuntado en la nube ---------- */
const ref = (db: Firestore, uid: string, level: ExamLevel) => doc(db, 'avisos', `${uid}_${level}`)
const tokenOf = async (app: FirebaseApp) => (EMULATOR ? 'prueba' : getToken(getMessaging(app), { serviceWorkerRegistration: await navigator.serviceWorker.ready }))

let running = Promise.resolve()
/** Deja en la nube lo que toca según los tests guardados en este dispositivo. Si falla, se reintenta en la próxima. */
export function syncReminders(app: FirebaseApp, db: Firestore, uid: string): Promise<void> {
  if (!REMINDERS_ON) return Promise.resolve()
  return (running = running.then(() => run(app, db, uid)).catch(() => {}))
}
async function run(app: FirebaseApp, db: Firestore, uid: string) {
  for (const level of LEVELS) {
    const test = active() ? halfTest(level) : undefined
    const sent = saved.sent[level]?.uid === uid ? saved.sent[level] : undefined
    const at = test?.at ? test.at + REMIND_AFTER : 0
    if (at) {
      // Ya mandado, o apuntado para la misma hora
      if (at < Date.now() + 60_000 || (sent && Math.abs(sent.at - at) < 60_000)) continue
      await setDoc(ref(db, uid, level), { token: await tokenOf(app), at: Timestamp.fromMillis(at), q: Math.min(test!.results.filter(Boolean).length + 1, test!.activities.length) })
      save({ sent: { ...saved.sent, [level]: { uid, at } } })
      continue
    }
    const done = Math.max(0, ...getState().exams.filter((e) => e.level === level && e.mode === 'jlpt').map((e) => e.at))
    const elsewhere = done > (saved.cleared[level] ?? 0) && Date.now() - done < REMIND_AFTER
    if (!sent && !elsewhere) continue
    await deleteDoc(ref(db, uid, level))
    save({ sent: { ...saved.sent, [level]: undefined }, cleared: { ...saved.cleared, [level]: done } })
  }
}
/** Si durante un test toca volver a apuntar la hora */
export const reminderIsOld = (level: ExamLevel) => active() && Date.now() + REMIND_AFTER - (saved.sent[level]?.at ?? 0) > TOUCH_MS

/** Al salir de la cuenta o borrarla, no queda ningún aviso. `all`: también los de otros dispositivos. */
export async function clearReminders(db: Firestore, uid: string, all?: boolean) {
  if (!REMINDERS_ON) return
  await running
  for (const level of LEVELS) if (all || saved.sent[level]?.uid === uid) await deleteDoc(ref(db, uid, level))
  save({ sent: {} })
}

/* ---------- al tocar el aviso ---------- */
const asLevel = (v: unknown) => LEVELS.find((l) => l === v)
/** El test con el que se abre la app, si se ha abierto desde un aviso y sigue a medias en este dispositivo */
export function reminderTest(): QuizSpec | null {
  const url = new URL(location.href), level = asLevel(url.searchParams.get(PARAM))
  if (!url.searchParams.has(PARAM)) return null
  url.searchParams.delete(PARAM)
  history.replaceState(history.state, '', url)
  const test = level && halfTest(level)
  // Lo mismo que «Continuar por la pregunta…» (components/jlptTry.ts)
  return test ? { title: `Test JLPT ${level}`, scope: `jlpt-${level}`, activities: test.activities, completes: [], exam: level, jlpt: true, saved: { ...test, idx: resumeAt(test) } } : null
}
/** Con la app ya abierta, sw.js lo pide por mensaje. Si se está haciendo un test, no se interrumpe. */
export function listenReminders() {
  navigator.serviceWorker?.addEventListener('message', (e) => {
    const level = asLevel(e.data?.[PARAM])
    if (!level || !halfTest(level) || document.querySelector('.quiz')) return
    const url = new URL(location.href)
    url.searchParams.set(PARAM, level)
    skipNextSplash()
    location.replace(url)
  })
}
