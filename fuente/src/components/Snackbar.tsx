import { useEffect, useSyncExternalStore, type ReactNode } from 'react'

interface Snack { text: ReactNode; action: string; onAction: () => void }
const MS = 6000
let snack: Snack | null = null
const listeners = new Set<() => void>()
function set(s: Snack | null) { snack = s; listeners.forEach((l) => l()) }

/** Aviso breve encima de la barra de pestañas, con un botón. Uno nuevo sustituye al anterior. */
export const showSnack = (s: Snack) => set(s)

/** Se monta una sola vez en App. */
export function Snackbar() {
  const s = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => snack)
  useEffect(() => {
    if (!s) return
    const id = setTimeout(() => set(null), MS)
    return () => clearTimeout(id)
  }, [s])
  return (
    <div className="snack-slot" role="status">
      {s && <div className="snack"><span>{s.text}</span><button onClick={() => { s.onAction(); set(null) }}>{s.action}</button></div>}
    </div>
  )
}
