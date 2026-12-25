import './cat-reading.css'

/** El gato de la app sentado en el suelo con una hachimaki, concentrado en un libro: sigue los renglones con la mirada */
export function CatReading() {
  return (
    <div className="reading" aria-hidden>
      <img className="reading-body" src="./leer/cuerpo.webp" alt="" draggable={false} />
      <div className="reading-head">
        <img src="./leer/cabeza.webp" alt="" draggable={false} />
        <span className="reading-eye"><i /></span>
        <span className="reading-eye"><i /></span>
        <img className="reading-blink" src="./leer/parpadea.webp" alt="" draggable={false} />
      </div>
    </div>
  )
}
