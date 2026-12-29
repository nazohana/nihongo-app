import { useState } from 'react'
import type { Animo as Mood } from '../data/animos'
import { sceneOf } from '../lib/animos'
import { Animo } from './Animo'

/** El espíritu de la foto con ese estado de ánimo, para las ventanas; la misma animación mientras estén abiertas */
export function Acting({ animo }: { animo: Mood }) {
  const [scene] = useState(() => sceneOf(animo))
  return <Animo scene={scene} />
}
