import { toPlain } from './furigana'

/**
 * Orden de palabras: dentro de una oración, los grupos con partícula (公園で, 友だちと…) pueden
 * cambiar de sitio; el predicado va al final y cada の / adjetivo va pegado a su sustantivo.
 */
const FLOAT = new Set(['今', '今日', '明日', '昨日', 'おととい', '毎日', '毎朝', '毎晩', '今朝', '今晩', '来週', '先週', '今週', '来月', '先月', '来年', '去年', '今年', 'よく', 'ときどき', '時々', 'いつも', 'あまり', 'ぜんぜん', 'もう', 'まだ', 'もうすぐ', 'ちょっと', '少し', 'たくさん', 'だんだん'])
const bare = (c: string) => toPlain(c).replace(/[、。？！]/g, '')
/** Verbo (o similar) que cierra una oración dentro de la frase. */
const closes = (c: string) => {
  const p = bare(c)
  if (/、$/.test(c)) return true
  if (FLOAT.has(p)) return false
  return /(て|んで|いで|てから|でから|ても|でも|ては|た|だ|たら|だら|たり|だり|れば|ければ|ない|なくて)$|[うくぐすつぬぶむる]$|[うくぐすつぬぶむるただい]と$|ながら$/.test(p)
}
const endsPhrase = (c: string) => FLOAT.has(bare(c)) || /(は|が|を|に|で|と|へ|から|まで|までに|も|より|や)$/.test(bare(c))

/** Divide la frase en oraciones y estas en grupos de piezas. */
function parse(chunks: string[]): string[][] {
  const out: string[][] = []
  let seg: string[] = [], phrase: string[] = [], glue = false
  const flush = () => { if (phrase.length) { seg.push(phrase.join(' ')); phrase = [] } }
  chunks.forEach((c, i) => {
    phrase.push(c)
    if (i === chunks.length - 1) return
    if (closes(c)) {
      flush(); out.push(seg); seg = []
      glue = !/、$/.test(c)
    } else if (endsPhrase(c)) {
      // まえに, ことが… van pegados al verbo que los precede
      if (glue && !seg.length) { flush(); out.push(seg); seg = [] } else flush()
      glue = false
    }
  })
  flush(); out.push(seg)
  return out
}

/** ¿Es un orden válido de la frase? Acepta cambiar de sitio los grupos con partícula. */
export function validOrder(user: string[], right: string[]): boolean {
  if (user.join(' ') === right.join(' ')) return true
  if (user.length !== right.length) return false
  const text = user.join(' ')
  let rest = text
  for (const seg of parse(right)) {
    const last = seg[seg.length - 1]
    const todo = seg.slice(0, -1)
    while (todo.length) {
      const k = todo.findIndex((p) => rest === p || rest.startsWith(p + ' '))
      if (k < 0) return false
      rest = rest.slice(todo[k].length + 1)
      todo.splice(k, 1)
    }
    if (rest !== last && !rest.startsWith(last + ' ')) return false
    rest = rest.slice(last.length + 1)
  }
  return rest === ''
}

/** Piezas de una frase, o null si no sirve para ordenar (diálogos, citas, muy corta o muy larga). */
export function chunksOf(jp: string): string[] | null {
  const s = jp.replace(/\[|\]/g, '').replace(/[。？！]$/, '')
  if (/[「」：→。…？！]/.test(s)) return null
  const c = s.trim().replace(/、/g, '、 ').split(/\s+/)
  return c.length >= 3 && c.length <= 8 && new Set(c).size === c.length ? c : null
}
