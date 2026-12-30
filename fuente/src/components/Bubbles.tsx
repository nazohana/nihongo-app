import './bubbles.css'

export interface Bubble { id: string; label: string; /** Si no es la suya, public/burbujas/<id>.webp */ img?: string; onOpen: () => void }

/** Bajo el título de Home, los módulos en pequeño, como las historias de Instagram: una fila que se desliza de lado; cada una abre su sección */
export const Bubbles = ({ items }: { items: Bubble[] }) => (
  <nav className="bubbles" aria-label="Secciones">
    {items.map(({ id, label, img = `./burbujas/${id}.webp`, onOpen }) => (
      <button key={id} className="bubble" onClick={onOpen}><img src={img} alt="" draggable={false} /><span>{label}</span></button>
    ))}
  </nav>
)
