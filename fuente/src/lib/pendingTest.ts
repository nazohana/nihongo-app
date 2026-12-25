/**
 * Quien estrena la app ve el resultado de su primer test al crear una cuenta o entrar en la suya (components/Join.tsx).
 * Mientras tanto el test terminado espera aquí sin contar: entrar con Google recarga la página, y al volver sigue ahí.
 */
import type { QuizSpec } from '../components/Quiz'
import { accountsEnabled, hasAccount } from './account'
import { getState } from './store'

const KEY = 'nihongo-test-pendiente'
const MAX_AGE = 24 * 3600 * 1000

/** Sin conexión no se puede crear la cuenta: se enseña el resultado como siempre */
export const needsAccount = () => accountsEnabled && !hasAccount() && navigator.onLine !== false && !getState().days.length && !getState().xp

export const keepTest = (spec: QuizSpec) => { try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), spec })) } catch { /* sin espacio: con el correo sigue funcionando */ } }
export const dropTest = () => localStorage.removeItem(KEY)

/** El test que esperaba al abrir la app, con sus respuestas en `saved` */
export const pendingTest: QuizSpec | null = (() => {
  try {
    const p: { at: number; spec: QuizSpec } | null = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (p && Date.now() - p.at < MAX_AGE && p.spec.saved) return p.spec
  } catch { /* no se entiende: como si no estuviera */ }
  dropTest()
  return null
})()
