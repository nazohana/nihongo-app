import { useEffect, useState, type RefObject } from 'react'

/** Parado este tiempo sin tocar nada, sale el aviso de cómo seguir */
const IDLE_MS = 5000

/** Quien se queda parado ve cómo seguir, en los Reels y en los tests. Deslizar, tocar o una tecla lo quitan y vuelven a contar; también cambiar de `at`. La función lo saca ya */
export function useIdle(box: RefObject<HTMLElement | null>, on: boolean, at?: number): [boolean, () => void] {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    if (!on) return
    const el = box.current!
    let t = 0
    const again = () => { clearTimeout(t); setIdle(false); t = window.setTimeout(() => setIdle(true), IDLE_MS) }
    again()
    el.addEventListener('scroll', again, { passive: true, capture: true })
    // Las piezas de los minijuegos no dejan pasar el toque: se escucha antes que ellas
    addEventListener('pointerdown', again, true)
    addEventListener('keydown', again)
    return () => { clearTimeout(t); setIdle(false); el.removeEventListener('scroll', again, true); removeEventListener('pointerdown', again, true); removeEventListener('keydown', again) }
  }, [on, at])
  return [idle, () => setIdle(true)]
}
