import { useEffect, useSyncExternalStore, type ReactNode } from 'react'

interface Snack { text: ReactNode; /** Sin botón, el aviso solo informa */ action?: string; onAction?: () => void; /** Tocar cualquier parte del aviso hace lo mismo que su botón */ whole?: boolean; ms?: number }
const MS = 6000
let snack: Snack | null = null
const listeners = new Set<() => void>()
function set(s: Snack | null) { snack = s; listeners.forEach((l) => l()) }

/** Aviso breve encima de la barra de pestañas, con un botón o sin él. Uno nuevo sustituye al anterior. */
export const showSnack = (s: Snack) => set(s)

/** Se monta una sola vez en App. */
export function Snackbar() {
  const s = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => snack)
  useEffect(() => {
    if (!s) return
    const id = setTimeout(() => set(null), s.ms ?? MS)
    return () => clearTimeout(id)
  }, [s])
  const run = () => { s!.onAction?.(); set(null) }
  return (
    <div className="snack-slot" role="status">
      {s && <div className={`snack ${s.whole ? 'whole' : ''}`} onClick={s.whole ? run : undefined}><span>{s.text}</span>{s.action && <button onClick={s.whole ? undefined : run}>{s.action}</button>}</div>}
    </div>
  )
}
