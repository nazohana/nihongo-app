/** Preguntas ya hechas al llegar a cada pausa con ánimos: a la mitad en los tests cortos y cada 10 en los largos, nunca con menos de 5 por delante. */
export function pausesOf(total: number): number[] {
  if (total < 8) return []
  if (total < 20) return [Math.floor(total / 2)]
  const list: number[] = []
  for (let n = 10; total - n >= 5; n += 10) list.push(n)
  return list
}

const KEY = 'nihongo-gambare'
/** Las dos animaciones del gato se turnan, también de un test al siguiente. Dice si ahora toca de espaldas y lo apunta. */
export function turnBack(): boolean {
  try {
    const back = localStorage.getItem(KEY) === 'frente'
    localStorage.setItem(KEY, back ? 'espaldas' : 'frente')
    return back
  } catch { return Math.random() < .5 }
}
