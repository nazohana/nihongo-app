/**
 * Los dos avisos de la app. Con ella cerrada solo puede avisar un servidor: aquí se dejan apuntados en `avisos/{uid}_{nivel o dia}` (a qué dispositivo y
 * cuándo) y `fuente/scripts/avisos.gs`, que Google Apps Script ejecuta cada 10 minutos, manda los que ya tocan. sw.js los enseña.
 * - Test JLPT a medias: a las 24 horas y, si sigue a medias, 3 y 7 días después de cada uno. Al tocarlo, abre la app en ese test. Si se termina o se cancela, se borra.
 * - Racha: a las 20:00 de cada día en que no se ha practicado, con la voz del espíritu que se lleva (data/reminderVoices.ts). Al practicar, pasa al día siguiente. Si la app no se abre en dos semanas, se para.
 * Lo que dicen y si aún tocan lo sabe sw.js por una nota que se le deja en el dispositivo (leaveNote): así tampoco sale un aviso que ya no toca si la nube no se ha enterado a tiempo.
 *
 * Hace falta una cuenta, y que la persona lo active en ese dispositivo.
 */
import { appIcon } from './appIcon'
import { useSyncExternalStore } from 'react'
import type { FirebaseApp } from 'firebase/app'
import { deleteDoc, doc, setDoc, Timestamp, updateDoc, type Firestore } from 'firebase/firestore/lite'
import { getMessaging, getToken } from 'firebase/messaging'
import type { QuizSpec } from '../components/Quiz'
import { reminderLines } from '../data/reminderVoices'
import { moodImg } from '../data/spirits'
import { addDays } from './badges'
import { EMULATOR } from './cloudConfig'
import { loadTest } from './jlpt'
import { doneOf, openTry, protectors, type ExamLevel } from './pearls'
import { skipNextSplash } from './splash'
import { spiritOf } from './spirits'
import { getState, streakDays, streakRun, studyDay, subscribe } from './store'
import { resumeAt } from './unfinished'

/** Se ofrecen en la app. Solo con las reglas de `avisos` publicadas y scripts/avisos.gs en marcha: si no, no llegarían. */
export const REMINDERS_ON = true

export const REMIND_AFTER = 24 * 3600 * 1000
/** Mientras se hace el test, cada cuánto se retrasa la hora apuntada */
const TOUCH_MS = 5 * 60_000
const LEVELS: ExamLevel[] = ['N5', 'N4']
/** Hora del aviso de la racha, en la del dispositivo */
export const STREAK_HOUR = 20
type Id = ExamLevel | 'dia'
const KEY = 'nihongo-avisos-1'
export const PARAM = 'continuar'

interface Saved {
  on?: boolean
  /** Ya ha aceptado guardar sus tests, o ha tocado el ajuste: no se vuelve a preguntar */
  asked?: boolean
  /** Ya ha contestado si quiere el aviso de la racha */
  offered?: boolean
  /** Lo que este dispositivo tiene apuntado en la nube */
  sent: Partial<Record<Id, { uid: string; at: number }>>
  /** Último Test JLPT terminado del que ya se ha quitado el aviso, también si lo dejó otro dispositivo */
  cleared: Partial<Record<ExamLevel, number>>
  /** Cuenta y último día practicado aquí del que ya se ha retrasado el aviso de la racha, si lo recibe otro dispositivo */
  moved?: string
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
  save({ asked: true, offered: true })
  if (on && (await Notification.requestPermission()) !== 'granted') { save({ on: false }); return false }
  save({ on })
  return on
}
/** Si toca ofrecer el aviso de la racha en Home: una vez, y solo donde se puede recibir */
export const useStreakOffer = () => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f) } }, () => REMINDERS_ON && !active() && !saved.offered && remindersSupported() && !remindersBlocked())
export const refuseStreakOffer = () => save({ offered: true })

/* ---------- lo que sw.js tiene que saber ---------- */
/** También en sw.js, que la lee y no la borra al cambiar de versión */
const NOTES = 'nekongo-avisos'
const doneToday = (today = studyDay()) => { const { days, saved: safe } = doneOf(getState()); return days.includes(today) || safe.has(today) }
let left = ''
/** Deja escrito en el dispositivo qué diría hoy el espíritu, hasta qué día vive la racha y qué tests siguen a medias. Quita los avisos a la vista que ya no tocan. */
async function leaveNote() {
  if (!active()) return
  const s = getState(), today = studyDay(), done = doneOf(s), me = spiritOf(s.photo), art = me?.art ?? 'neko'
  const run = streakRun(done.days, done.saved)
  const note = JSON.stringify({
    hecho: doneToday(today) ? today : '',
    racha: streakDays(done.days, done.saved),
    // El primer día sin practicar aún se puede salvar; los demás, si quedan protectores
    viva: run.length ? addDays(run[0], 1 + protectors(s)) : '',
    tests: LEVELS.filter(halfTest),
    icono: `${appIcon()}.webp`,
    voces: reminderLines(art, me?.kind ?? 'kami').map(({ face, says }) => ({ cara: moodImg(art, face), says })),
  })
  if (note === left) return
  await (await caches.open(NOTES)).put('./nota', new Response(note))
  left = note
  const stale = [...(doneToday(today) ? ['racha'] : []), ...LEVELS.filter((l) => !halfTest(l)).map((l) => `continuar-${l}`)]
  for (const n of await (await navigator.serviceWorker.ready).getNotifications()) if (stale.includes(n.tag)) n.close()
}

/* ---------- lo apuntado en la nube ---------- */
const ref = (db: Firestore, uid: string, id: Id) => doc(db, 'avisos', `${uid}_${id}`)
const tokenOf = async (app: FirebaseApp) => (EMULATOR ? 'prueba' : getToken(getMessaging(app), { serviceWorkerRegistration: await navigator.serviceWorker.ready }))

let running = Promise.resolve()
/** Deja en la nube lo que toca según los tests guardados en este dispositivo. Si falla, se reintenta en la próxima. */
export function syncReminders(app: FirebaseApp, db: Firestore, uid: string): Promise<void> {
  if (!REMINDERS_ON) return Promise.resolve()
  return (running = running.then(() => run(app, db, uid)).catch(() => {}))
}
async function run(app: FirebaseApp, db: Firestore, uid: string) {
  await leaveNote().catch(() => {})
  // Cada uno por su lado: que falle uno no deja sin poner al día el otro
  await Promise.allSettled([runTests(app, db, uid), runStreak(app, db, uid)])
}
/** Las próximas 20:00 en que haría falta avisar */
function nextStreakAt() {
  const d = new Date()
  d.setHours(STREAK_HOUR, 0, 0, 0)
  if (doneToday() || d.getTime() < Date.now() + 60_000) d.setDate(d.getDate() + 1)
  return d.getTime()
}
async function runStreak(app: FirebaseApp, db: Firestore, uid: string) {
  const sent = saved.sent.dia?.uid === uid ? saved.sent.dia : undefined, at = nextStreakAt()
  if (active()) {
    if (sent?.at === at) return
    await setDoc(ref(db, uid, 'dia'), { token: await tokenOf(app), at: Timestamp.fromMillis(at), n: 0 })
    save({ sent: { ...saved.sent, dia: { uid, at } } })
  } else if (sent) {
    await deleteDoc(ref(db, uid, 'dia'))
    save({ sent: { ...saved.sent, dia: undefined } })
  } else {
    // Aquí no se reciben, pero se ha practicado: que hoy no avise a su otro dispositivo
    const moved = `${uid}/${studyDay()}`
    if (!doneToday() || saved.moved === moved) return
    await updateDoc(ref(db, uid, 'dia'), { at: Timestamp.fromMillis(at), n: 0 }).catch((e) => { if (e?.code !== 'not-found' && e?.code !== 'permission-denied') throw e })
    save({ moved })
  }
}
async function runTests(app: FirebaseApp, db: Firestore, uid: string) {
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
  for (const id of [...LEVELS, 'dia'] as const) if (all || saved.sent[id]?.uid === uid) await deleteDoc(ref(db, uid, id))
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
  let wait = 0
  const note = () => { clearTimeout(wait); wait = window.setTimeout(() => void leaveNote().catch(() => {}), 500) }
  subscribe(note)
  note()
  navigator.serviceWorker?.addEventListener('message', (e) => {
    const level = asLevel(e.data?.[PARAM])
    if (!level || !halfTest(level) || document.querySelector('.quiz')) return
    const url = new URL(location.href)
    url.searchParams.set(PARAM, level)
    skipNextSplash()
    location.replace(url)
  })
}
