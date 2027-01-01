import * as wanakana from 'wanakana'
import { toKana } from './reading'
import type { Activity } from './types'

const PARTICLE: Record<string, string> = { は: 'wa', へ: 'e', を: 'o' }
/** Palabras en las que la partícula va pegada */
const FIXED: Record<string, string> = { こんにちは: 'konnichiwa', こんばんは: 'konbanwa', どこへも: 'dokoemo' }
/** Sílabas de palabras extranjeras que wanakana separa (パーティー saldría «paateii») */
const LOAN: Record<string, string> = { ティ: 'ti', ディ: 'di', トゥ: 'tu', ドゥ: 'du', ファ: 'fa', フィ: 'fi', フェ: 'fe', フォ: 'fo', ウィ: 'wi', ウェ: 'we', ウォ: 'wo', シェ: 'she', ジェ: 'je', チェ: 'che' }
const loans = (kana: string) => kana.replace(/[ァ-ヴ][ィゥァェォ]/g, (s) => LOAN[s] ?? s).replace(/ッ([a-z])/g, '$1$1').replace(/([aiueo])ー/g, '$1$1')
const latin = (text: string, kana = loans(text)) => FIXED[kana] ?? wanakana.toRomaji(kana.replace(/を/g, ' を ')).replace(/ wo /g, ' o ').replace(/^deha/, 'dewa ').replace(/ +/g, ' ').trim()

/**
 * Lectura en romaji; は, へ y を sueltas son partículas y suenan wa, e, o. Vacía si hay kanji sin lectura o no hay nada que leer.
 * next: la palabra que sigue, por si esta acaba en っ (散っ|て).
 */
export function romajiOf(text: string, next = ''): string {
  if (PARTICLE[text]) return PARTICLE[text]
  // En las expresiones con espacios, la partícula también va aparte: 雨{あめ}が 降{ふ}ります
  const kana = toKana(text.replace(/\}([がにのでは])(?= )/g, (_, p) => `} ${PARTICLE[p] ?? p}`))
  if (/[\u3400-\u9fff々]/.test(kana) || !/[\u3041-\u3096\u30a1-\u30fa]/.test(kana)) return ''
  const follow = /[っッ]$/.test(kana) ? toKana(next) : ''
  if (!/^[\u3041-\u30fa]/.test(follow)) return latin(kana)
  const all = wanakana.toRomaji(kana + follow), end = wanakana.toRomaji(follow)
  return all.endsWith(end) ? all.slice(0, -end.length) : latin(kana)
}
/** Igual, para un fragmento con su partícula pegada: 空は (de 空) se lee «sora wa». */
export function romajiPhrase(text: string, base: string) {
  const kana = toKana(text).trim(), end = kana.slice(-1)
  return kana.length > 1 && PARTICLE[end] && !toKana(base).trim().endsWith(end) ? `${wanakana.toRomaji(kana.slice(0, -1))} ${PARTICLE[end]}` : romajiOf(text.trim())
}

/** Un nombre con las palabras separadas por espacios, cada una con su partícula pegada: «太鼓{たいこ}の 神{かみ}さま» se lee «Taiko no kamisama» */
export function romajiName(text: string) {
  const all = text.split(' ').map((w) => { const [, base, end] = /^(.+)([のを])$/.exec(w) ?? [, w]; return romajiOf(base!) + (end ? ` ${romajiOf(end)}` : '') }).join(' ')
  return all[0].toUpperCase() + all.slice(1)
}

/** Lecturas sueltas de un kanji («ひと、-り»): aquí は no es partícula. */
export const kanaLine = (s: string) => wanakana.toRomaji(s)

/**
 * Actividades en las que el rōmaji daría la respuesta: 'always' en las de leer y escribir kana (su explicación ya lleva la lectura),
 * 'asking' solo hasta que se responde. En los exámenes tampoco se da ninguna lectura antes de responder.
 */
export function romajiGivesAway(a: Activity, exam: boolean): 'always' | 'asking' | null {
  if (a.refs[0]?.src === 'kana') return 'always'
  return exam || (a.kind === 'choice' && a.promptLang === 'romaji') ? 'asking' : null
}
