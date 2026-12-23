import * as wanakana from 'wanakana'
import { toKana } from './furigana'

const PARTICLE: Record<string, string> = { は: 'wa', へ: 'e', を: 'o' }
/** Lectura en romaji; は, へ y を sueltas son partículas y suenan wa, e, o. */
export const romajiOf = (text: string) => PARTICLE[toKana(text)] ?? wanakana.toRomaji(toKana(text))
/** Igual, para un fragmento con su partícula pegada: 空は (de 空) se lee «sora wa». */
export function romajiPhrase(text: string, base: string) {
  const kana = toKana(text).trim(), end = kana.slice(-1)
  return kana.length > 1 && PARTICLE[end] && !toKana(base).trim().endsWith(end) ? `${wanakana.toRomaji(kana.slice(0, -1))} ${PARTICLE[end]}` : romajiOf(kana)
}
