/** Preguntas sobre un texto entero (misión, canción, historieta, conversación o manga) para volver a hacerlas en Repaso, ya con el texto delante. */
import { SONGS } from '../data/songs'
import { mangaAct, mangaById } from './mangas'
import { aboutSong } from './media'
import { missionAsk, themes } from './mission'
import { buildComic, comicAsk, comicOrder, slotWords, stories } from './stories'
import { talkAct, talkById } from './talks'
import type { Activity } from './types'

/** `id`: «mision:<tema>:<dificultad>:<pregunta>», «cancion:<id>», «charla:<id>», «manga:<id>» o «historieta:<id>:<palabra>:<quiz u orden>». Nulo si ya no existe. */
function find(id: string): { from: string; a: Activity } | null {
  const [kind, key, x, y] = id.split(':')
  if (kind === 'mision') {
    const t = themes().find((t) => t.id === key)
    return t?.tales[+x] && t.asks[+y] ? { from: `Misión «${t.title}»`, a: missionAsk(t, +x, +y) } : null
  }
  if (kind === 'cancion') {
    const s = SONGS.find((s) => s.id === key)
    return s ? { from: 'Karaoke', a: aboutSong(s, true) } : null
  }
  if (kind === 'charla') {
    const t = talkById(key)
    return t ? { from: `Conversación «${t.title}»`, a: talkAct(t) } : null
  }
  if (kind === 'manga') {
    const m = mangaById(key)
    return m ? { from: `Manga «${m.title}»`, a: mangaAct(m) } : null
  }
  const st = stories().find((s) => s.id === key)
  if (!st || !slotWords(st, false).includes(x)) return null
  const comic = buildComic(st, x)
  return { from: `Historieta «${st.title}»`, a: y === 'orden' ? comicOrder(st, x, comic) : comicAsk(st, x, comic, true) }
}
export const textActivity = (id: string) => find(id)?.a ?? null

/** Texto para la lista de Repaso. */
export function describeText(id: string): { jp: string; es: string; kind: string } {
  const hit = find(id)
  if (!hit) return { jp: '', es: 'Pregunta de una versión anterior', kind: 'Comprensión' }
  // De una historia que hay que ordenar, solo la primera frase
  return { jp: hit.a.kind === 'sequence' ? hit.a.prompt.replace(/(?<=[。！？]).*/s, '') + '…' : hit.a.kind === 'choice' ? hit.a.prompt : hit.a.kind === 'talk' ? talkById(hit.a.talk)!.lines[0].jp : hit.a.kind === 'manga' ? mangaById(hit.a.manga)!.cells[0].lines[0].jp : '', es: `${hit.from}: ${hit.a.label}`, kind: 'Comprensión' }
}
