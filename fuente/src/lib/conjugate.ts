/**
 * Conjugador de verbos (en forma ます), adjetivos い y です. Trabaja con el texto de la app,
 * con lecturas entre llaves: 行{い}きます → 行{い}って.
 */
export type WordKind = 'verb' | 'adjI' | 'copula'

export interface FormInfo { id: string; name: string; es: string }

/** Formas que se pueden repasar en gramática (la forma ます es la del vocabulario). */
export const FORMS: FormInfo[] = [
  { id: 'masen', name: 'ません', es: 'negativo formal' },
  { id: 'mashita', name: 'ました', es: 'pasado formal' },
  { id: 'masendeshita', name: 'ませんでした', es: 'pasado negativo formal' },
  { id: 'mashou', name: 'ましょう', es: 'invitación: «vamos a…»' },
  { id: 'tai', name: 'たい', es: 'querer hacer' },
  { id: 'nagara', name: 'ながら', es: 'mientras' },
  { id: 'te', name: 'て', es: 'unir acciones, pedir' },
  { id: 'teimasu', name: 'て います', es: 'acción en curso o estado' },
  { id: 'dic', name: 'de diccionario', es: 'presente informal' },
  { id: 'nai', name: 'ない', es: 'negativo informal' },
  { id: 'nakatta', name: 'なかった', es: 'pasado negativo informal' },
  { id: 'naide', name: 'ないで', es: 'sin hacer; no hagas' },
  { id: 'nakute', name: 'なくて', es: 'unir en negativo' },
  { id: 'nakereba', name: 'なければ', es: 'obligación: «hay que…»' },
  { id: 'ta', name: 'た', es: 'pasado informal' },
  { id: 'tari', name: 'たり', es: 'acciones de ejemplo' },
  { id: 'tara', name: 'たら', es: 'condicional: si, cuando' },
  { id: 'ba', name: 'ば', es: 'condicional: si' },
  { id: 'vol', name: 'volitiva', es: 'intención informal' },
  { id: 'imp', name: 'imperativa', es: 'orden' },
  { id: 'pot', name: 'potencial', es: 'poder hacer' },
  { id: 'pas', name: 'pasiva', es: 'recibir la acción' },
  { id: 'cau', name: 'causativa', es: 'hacer o dejar hacer' },
  { id: 'stem', name: 'raíz (sin ます)', es: 'va delante de 〜に 行きます, 〜すぎます…' },
  { id: 'nasai', name: 'なさい', es: 'orden suave' },
  { id: 'sou', name: 'そう', es: 'parece que' },
  { id: 'ku', name: 'く', es: 'adverbio' },
  { id: 'kute', name: 'くて', es: 'unir adjetivos' },
  { id: 'kunai', name: 'くない', es: 'negativo' },
  { id: 'katta', name: 'かった', es: 'pasado' },
  { id: 'kunakatta', name: 'くなかった', es: 'pasado negativo' },
  { id: 'kereba', name: 'ければ', es: 'condicional: si' },
  { id: 'deshita', name: 'でした', es: 'pasado' },
  { id: 'janai', name: 'じゃ ありません', es: 'negativo' },
  { id: 'janakatta', name: 'じゃ ありませんでした', es: 'pasado negativo' },
  { id: 'da', name: 'だ', es: 'presente informal' },
  { id: 'datta', name: 'だった', es: 'pasado informal' },
]
export const FORM_BY_ID = new Map(FORMS.map((f) => [f.id, f]))
export const formTitle = (id: string) => {
  const f = FORM_BY_ID.get(id)
  if (!f) return id
  if (id === 'stem') return f.name
  return /^[ぁ-ん ]+$/.test(f.name) ? `forma 〜${f.name}` : `forma ${f.name}`
}

/** id: forma; jp: cómo se escribe. La primera de cada id es la que se enseña como modelo. */
export interface Form { id: string; jp: string }

const ROWS: Record<string, string> = {
  い: 'わいうえお', き: 'かきくけこ', ぎ: 'がぎぐげご', し: 'さしすせそ', ち: 'たちつてと',
  に: 'なにぬねの', び: 'ばびぶべぼ', み: 'まみむめも', り: 'らりるれろ',
}
const TE: Record<string, string> = { い: 'って', ち: 'って', り: 'って', み: 'んで', び: 'んで', に: 'んで', き: 'いて', ぎ: 'いで', し: 'して' }

/** Verbos ichidan cuya raíz acaba en い: con kanji + kana, como 起{お}き. */
const ICHIDAN_I = /(^|[ をにがで])(い|でき)$|(起\{お\}き|借\{か\}り|降\{お\}り|浴\{あ\}び|足\{た\}り|落\{お\}ち|過\{す\}ぎ|閉\{と\}じ|生\{い\}き|信\{しん\}じ|感\{かん\}じ|出来\{でき\})$/

/** Clase del verbo a partir de su raíz (sin ます). */
export function verbClass(stem: string): 'suru' | 'kuru' | 'ichidan' | 'godan' {
  if (/来\{き\}$|^き$/.test(stem)) return 'kuru'
  if (/(^|[ をァ-ヶー])し$|(引\{ひ\}っ越\{こ\}し|買\{か\}い物\{もの\}|びっくり|がっかり)し$|[\u3400-\u9fff々]{2,}\{[^}]+\}し$/.test(stem)) return 'suru'
  if (ICHIDAN_I.test(stem)) return 'ichidan'
  return ROWS[stem.slice(-1)] ? 'godan' : 'ichidan'
}

export const kindOf = (base: string): WordKind | null =>
  base === 'です' ? 'copula' : /ます$/.test(base) ? 'verb' : /い$/.test(base) && !/(きれい|嫌\{(だい)?きら\}い|きらい|祝\{いわ\}い|払\{(し)?はら\}い|支払\{しはら\}い|願\{ねが\}い)$/.test(base) ? 'adjI' : null

const naiSet = (nai: string): Form[] => {
  const r = nai.slice(0, -1) // …な
  return [
    { id: 'nai', jp: nai }, { id: 'nakatta', jp: r + 'かった' }, { id: 'naide', jp: r + 'いで' },
    { id: 'nakute', jp: r + 'くて' }, { id: 'nakereba', jp: r + 'ければ' }, { id: 'nakereba', jp: r + 'きゃ' },
    ...['ければ なりません', 'ければなりません', 'ければ いけません', 'ければいけません', 'ければ ならない', 'ければならない'].map((e) => ({ id: 'nakereba', jp: r + e })),
  ]
}
/** Conjugaciones de un verbo derivado (potencial, pasiva, causativa), que siempre es ichidan. */
const derived = (id: string, stem: string): Form[] =>
  ['ます', 'る', 'ません', 'ました', 'ませんでした', 'て', 'た', 'ない', 'なかった', 'なければ', 'たら', 'れば', 'たい', 'て います', 'て いました', 'て いる'].map((e) => ({ id, jp: stem + e }))

function verbForms(base: string): Form[] {
  const s = base.slice(0, -2)
  const cls = verbClass(s)
  const cut = s.slice(0, -1)
  let dic: string, nai: string, te: string, ba: string, vol: string, imp: string, pot: string, pas: string, cau: string
  if (cls === 'suru') {
    ;[dic, nai, te, ba, vol, imp, pot, pas, cau] = ['する', 'しない', 'して', 'すれば', 'しよう', 'しろ', 'でき', 'され', 'させ'].map((e) => cut + e)
    if (cut.endsWith('を ')) pot = cut.slice(0, -2) + 'が でき'
  } else if (cls === 'kuru') {
    const kanji = s.endsWith('}')
    const p = kanji ? s.slice(0, s.lastIndexOf('来')) : cut
    const k = (r: string) => (kanji ? `${p}来{${r}}` : p + r)
    ;[dic, nai, te, ba, vol, imp, pot, pas, cau] = [k('く') + 'る', k('こ') + 'ない', k('き') + 'て', k('く') + 'れば', k('こ') + 'よう', k('こ') + 'い', k('こ') + 'られ', k('こ') + 'られ', k('こ') + 'させ']
  } else if (cls === 'ichidan') {
    ;[dic, nai, te, ba, vol, imp, pot, pas, cau] = ['る', 'ない', 'て', 'れば', 'よう', 'ろ', 'られ', 'られ', 'させ'].map((e) => s + e)
  } else {
    const last = s.slice(-1)
    const [a, , u, e, o] = ROWS[last]
    dic = cut + u; ba = cut + e + 'ば'; vol = cut + o + 'う'; imp = cut + e; pot = cut + e; pas = cut + a + 'れ'; cau = cut + a + 'せ'
    nai = /(^|[ がはも])あり$/.test(s) ? cut.slice(0, -1) + 'ない' : cut + a + 'ない'
    te = /行\{い\}き$|(^|[ にへ])いき$/.test(s) ? cut + 'って' : cut + TE[last]
  }
  const ta = te.slice(0, -1) + (te.endsWith('で') ? 'だ' : 'た')
  const only = /(^|[ がはも])(あり|でき|わかり)$/.test(s) // no se usan en potencial, pasiva ni causativa
  return [
    { id: 'masen', jp: s + 'ません' }, { id: 'mashita', jp: s + 'ました' }, { id: 'masendeshita', jp: s + 'ませんでした' },
    { id: 'mashou', jp: s + 'ましょう' }, { id: 'nagara', jp: s + 'ながら' },
    ...['たい', 'たくない', 'たかった', 'たくなかった', 'たくて'].map((e) => ({ id: 'tai', jp: s + e })),
    { id: 'te', jp: te },
    ...['います', 'いません', 'いました', 'いませんでした', 'いる', 'いない', 'いた', 'いなかった', 'いて'].flatMap((e) => [{ id: 'teimasu', jp: `${te} ${e}` }, { id: 'teimasu', jp: te + e }]),
    { id: 'dic', jp: dic }, ...naiSet(nai),
    { id: 'ta', jp: ta }, { id: 'tari', jp: ta + 'り' }, { id: 'tara', jp: ta + 'ら' },
    { id: 'nasai', jp: s + 'なさい' }, { id: 'sou', jp: s + 'そう' },
    // La raíz sola solo se reconoce si lleva kanji: en kana (い, し, き) se confunde con todo.
    ...(s.includes('{') ? [{ id: 'stem', jp: s }] : []),
    { id: 'ba', jp: ba }, { id: 'vol', jp: vol }, { id: 'imp', jp: imp },
    ...(only ? [] : [...(s === 'し' ? [] : derived('pot', pot)), ...derived('pas', pas), ...derived('cau', cau)]),
  ]
}

function adjForms(base: string): Form[] {
  const s = base === 'いい' ? 'よ' : base.replace(/いい$/, 'よい').slice(0, -1)
  return [
    ['kunai', 'くない'], ['kunai', 'くないです'], ['kunai', 'くありません'], ['katta', 'かった'], ['kunakatta', 'くなかった'], ['kunakatta', 'くありませんでした'],
    ['kute', 'くて'], ['ku', 'く'], ['kereba', 'ければ'], ['sou', base === 'いい' || base === 'ない' ? 'さそう' : 'そう'],
  ].map(([id, e]) => ({ id, jp: s + e }))
}

const COPULA: Form[] = [
  { id: 'deshita', jp: 'でした' },
  { id: 'janai', jp: 'じゃ ありません' }, { id: 'janai', jp: 'では ありません' }, { id: 'janai', jp: 'じゃありません' }, { id: 'janai', jp: 'ではありません' },
  { id: 'janai', jp: 'じゃ ない' }, { id: 'janai', jp: 'じゃない' }, { id: 'janai', jp: 'では ない' }, { id: 'janai', jp: 'ではない' },
  { id: 'janakatta', jp: 'じゃ ありませんでした' }, { id: 'janakatta', jp: 'では ありませんでした' }, { id: 'janakatta', jp: 'じゃありませんでした' }, { id: 'janakatta', jp: 'ではありませんでした' },
  { id: 'janakatta', jp: 'じゃ なかった' }, { id: 'janakatta', jp: 'じゃなかった' },
  { id: 'da', jp: 'だ' }, { id: 'datta', jp: 'だった' },
]

/** Todas las formas de una palabra. Lista vacía si no se conjuga. */
export function conjugate(base: string, kind: WordKind | null = kindOf(base)): Form[] {
  if (kind === 'verb') return verbForms(base)
  if (kind === 'adjI') return adjForms(base)
  if (kind === 'copula') return COPULA
  return []
}

/** La forma modelo: conjugateTo('行{い}きます', 'te') → 行{い}って */
export const conjugateTo = (base: string, form: string): string | null => conjugate(base).find((f) => f.id === form)?.jp ?? null
