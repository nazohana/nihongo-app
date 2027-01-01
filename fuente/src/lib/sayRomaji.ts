/** Al corregir, lo japonés lleva siempre al lado cómo se lee en rōmaji, aunque el ajuste esté quitado. Con él puesto ya sale debajo de cada palabra (Ja, en furigana.tsx) */
import { KANJI } from '../data/kanji'
import { readable } from './furigana'
import { toPlain } from './reading'
import { kanaLine, romajiOf } from './romaji'
import { tokenize } from './words'
import type { Activity } from './types'

const JA = /[\u3041-\u30fa\u3400-\u9fff]/
const MARKS: Record<string, string> = { '、': ',', '。': '.', '？': '?', '！': '!', '　': ' ', '＿': '_', '・': ' ' }

/** Lectura de una frase entera, palabra a palabra; vacía si hay algún kanji sin lectura */
export function sayRomaji(text: string): string {
  let out = ''
  for (const t of readable(tokenize(text.replace(/<<|>>|[[\]\u2060]/g, '')))) {
    const said = t.word || JA.test(t.text) ? romajiOf(t.text) : ''
    if (said) out += `${/[(¿¡~〜]$/.test(out) || !out ? '' : ' '}${said}`
    else if (/[\u3400-\u9fff]/.test(t.text)) return ''
    else out += t.text.replace(/[^\w\s.,:;?!()~〜-]/g, (c) => MARKS[c] ?? '')
  }
  return out.replace(/\s+([.,?!])/g, '$1').replace(/\s+/g, ' ').replace(/[.,\s]+$/, '').trim()
}

/** Un kanji suelto va sin lectura: la japonesa o, si no tiene, la china */
const alone = (jp: string) => { const k = jp.length === 1 && KANJI.find((x) => x.k === jp); return k ? kanaLine((k.kun || k.on).split(/[、・,\s]/)[0].replace(/[()（）-]/g, '')) : '' }
const say = (jp: string) => alone(jp) || sayRomaji(jp)

const RUN = '[〜～]?[\\u3041-\\u30fe\\u3005\\u3400-\\u9fff](?:[\\u3041-\\u30fe\\u3005\\u3400-\\u9fff]|\\{[^}]*\\}|[ 、](?=[\\u3041-\\u30fe\\u3400-\\u9fff]))*'
/** La ficha de un kanji (on: ホン; kun: もと), lo que va entre «» y lo japonés suelto */
const PARTS = new RegExp(`\\b(on|kun): ([\\u3041-\\u30fa].*?)(?=; kun|\\)(?:[.\\s]|$))|«([^»]*)»|${RUN}`, 'g')
/** Sin vocales largas, para comparar: «Ōnin» y «oonin» */
const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/([aeiou])\1|ou/g, (x) => x[0])
/** «本{ほん}» significa «libro» → «本{ほん}» (hon) significa «libro». Lo que ya dice cómo se lee no lo repite */
export function withRomaji(text: string): string {
  const seen = new Set<string>()
  const add = (part: string): string => part.replace(PARTS, (all, kind: string, kana: string, quoted: string | undefined, at: number, whole: string) => {
    if (kind) return `${kind}: ${kana}, ${kanaLine(kana)}`
    const rest = whole.slice(at + all.length), jp = quoted ?? all
    if (!JA.test(jp) || /^,? se lee «|^ \(on: /.test(rest)) return all
    if (quoted !== undefined && /[a-záéíóúñ]/i.test(jp)) return `«${add(jp)}»`
    if (seen.has(jp)) return all
    seen.add(jp)
    // «狂言{きょうげん}» se lee «きょうげん»: con los kanji se separan mejor las palabras
    const said = say(/«([^»]*{[^»]*)» se lee $/.exec(whole.slice(0, at))?.[1] ?? '') || say(jp)
    // La misma palabra, en kana y en kanji: una vez basta
    if (!said || seen.has(said) || plain(rest).startsWith(` (${plain(said)}`)) return all
    seen.add(said)
    return `${all} (${said})`
  })
  return add(text)
}

/** Más largo que esto es un texto para leer, no una respuesta */
const LONG = 80
/** En rōmaji de verdad: los kanji sueltos también llevan ese idioma, para que salgan sin furigana */
const latin = (text: string, lang: string) => lang === 'romaji' && !JA.test(text)
/** Lo japonés de la respuesta, para cuando la corrección no lo dice */
function answerJa(a: Activity): string[] {
  switch (a.kind) {
    case 'choice': {
      const ok = a.options.find((o) => o.correct)
      // Si se ve o se escribe su lectura, no hay nada que añadir
      if (!ok || a.options.some((o) => latin(o.text, o.lang)) || latin(a.prompt, a.promptLang)) return []
      if (/\[[^\]]*\]/.test(a.prompt)) return [a.prompt]
      if (/（[\s　]*）/.test(a.prompt)) return [a.prompt.replace(/（[\s　]*）/, ` ${ok.text} `)]
      // Un cartel o una palabra en kanji, sin su lectura: la tiene el enunciado o el audio
      return [ok.text, ...(a.passage || a.lines ? [] : [a.prompt]), a.speak ?? ''].filter((x) => JA.test(x) && say(x)).slice(0, 1)
    }
    case 'write': return a.answerLang === 'ja' ? [a.shown] : a.answerLang === 'es' && a.promptLang === 'ja' ? [a.prompt] : []
    case 'order': return [a.chunks.join(' ')]
    case 'sequence': return a.list ?? [a.prompt]
    case 'match': return a.items.map((i) => i.answer)
    case 'pairs': return a.pairs.some((p) => latin(p.left, p.leftLang) || latin(p.right, p.rightLang)) ? [] : a.pairs.map((p) => (JA.test(p.left) ? p.left : p.right))
    case 'game': return a.list ?? [a.prompt]
    default: return []
  }
}
/** Cómo se lee la respuesta, si lo que se va a decir (`said`) no lo lleva ya */
export function readingOf(a: Activity | undefined, said: string): string | undefined {
  if (!a) return
  const done = withRomaji(said).toLowerCase()
  const list = [...new Set(answerJa(a))].filter((jp) => JA.test(jp) && toPlain(jp).length <= LONG).map((jp) => [jp.replace(/<<|>>|[[\]]/g, '').replace(/。$/, ''), say(jp)]).filter(([, r]) => r && !` ${done.replace(/[^a-z']+/g, ' ')} `.includes(` ${r.toLowerCase().replace(/[^a-z']+/g, ' ').trim()} `))
  if (!list.length) return
  // Una frase larga ya está escrita arriba: solo su lectura
  if (list.length === 1 && toPlain(list[0][0]).length > 30) return `Se lee: «${list[0][1]}».`
  return list.length > 1 ? list.map(([jp, r]) => `«${jp}» (${r})`).join(' · ') : `«${list[0][0]}» se lee «${list[0][1]}».`
}
