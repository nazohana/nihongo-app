import { useEffect, useRef, useState } from 'react'

/** Lo que se espera a los dibujos de una pregunta antes de ofrecer otra, en ms */
const LATE_MS = 4000

/** Con mala conexión, una pregunta puede quedarse sin sus dibujos y no poder responderse: se ofrece otra que no los lleve. Se quita sola si llegan. */
export function LatePics({ onSwap }: { onSwap: () => void }) {
  const here = useRef<HTMLDivElement>(null)
  const [late, setLate] = useState(false)
  useEffect(() => {
    const t0 = performance.now()
    const look = setInterval(() => {
      const left = [...here.current!.parentElement!.querySelectorAll('img')].filter((img) => !img.complete || !img.naturalWidth)
      setLate(left.length > 0 && performance.now() - t0 > LATE_MS)
      // Los que han fallado se piden otra vez
      for (const img of left) if (img.complete && img.src && navigator.onLine) img.src = img.getAttribute('src')!
    }, 1000)
    return () => clearInterval(look)
  }, [])
  return <div ref={here} className="late-pics" role="status">{late && <p className="muted">Los dibujos tardan en llegar. <button className="link" onClick={onSwap}>Cambiar de pregunta</button></p>}</div>
}
