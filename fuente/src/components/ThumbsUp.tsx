/** Destellos alrededor del gato: x, y y tamaño, en % de su ancho */
const CAT_SPARKS = [[4, 4, 20], [97, 12, 15], [-6, 48, 13], [106, 46, 19], [30, -6, 12], [92, 84, 13]]

/** El gato de la app, con el pulgar arriba: se balancea a botes unos segundos y se queda quieto */
export function ThumbsUp() {
  return (
    <div className="cat-up" aria-hidden>
      <img src="./covers/gato-pulgar.webp" alt="" draggable={false} />
      {CAT_SPARKS.map(([x, y, w], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, animationDelay: `${.7 + i * .22}s` }} />)}
    </div>
  )
}
