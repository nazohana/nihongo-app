/** Test JLPT: monta rondas con los mismos tipos de ejercicio (もんだい) y el mismo orden que el examen. */
import type { Activity, ChoiceOption, JlptPart, SpokenLine } from './types'
import type { Dialog, JlptBank, JlptLevel, Mondai, Reading, Simple } from '../data/jlpt/types'
import { N5 } from '../data/jlpt/n5'
import { N4 } from '../data/jlpt/n4'
import { JLPT_ES } from '../data/jlpt/es'
import { JLPT_PICS, PIC_PLAN } from '../data/jlpt/pics'
import { JLPT_AUDIO } from '../data/jlpt/audio'
import { shuffle } from './random'
import { EXAM_PASS } from './store'
import { VOICE } from './talks'

type Choice = Extract<Activity, { kind: 'choice' }>

const BANKS: Record<JlptLevel, JlptBank> = { N5, N4 }

const INFO: Record<Mondai, { part: JlptPart; title: string; label: string }> = {
  kanji: { part: 'lengua', title: 'Vocabulario · 漢字読{かんじよ}み', label: '¿Cómo se lee la palabra subrayada?' },
  hyoki: { part: 'lengua', title: 'Vocabulario · 表記{ひょうき}', label: '¿Cómo se escribe la palabra subrayada?' },
  bunmyaku: { part: 'lengua', title: 'Vocabulario · 文脈規定{ぶんみゃくきてい}', label: '¿Qué palabra encaja en el hueco?' },
  iikae: { part: 'lengua', title: 'Vocabulario · 言{い}い換{か}え類義{るいぎ}', label: '¿Qué frase dice casi lo mismo?' },
  youhou: { part: 'lengua', title: 'Vocabulario · 用法{ようほう}', label: '¿En qué frase está bien usada esta palabra?' },
  bunpou: { part: 'lengua', title: 'Gramática · 文法形式{ぶんぽうけいしき}', label: '¿Qué forma encaja en el hueco?' },
  narabe: { part: 'lengua', title: 'Gramática · 文{ぶん}の 組{く}み立{た}て', label: 'Ordena la frase: ¿qué va en la ★?' },
  bunsho: { part: 'lengua', title: 'Gramática · 文章{ぶんしょう}の 文法{ぶんぽう}', label: 'Lee el texto y completa el hueco' },
  tanbun: { part: 'lengua', title: 'Lectura · 短文{たんぶん}', label: 'Lee el texto y responde' },
  chubun: { part: 'lengua', title: 'Lectura · 中文{ちゅうぶん}', label: 'Lee el texto y responde' },
  joho: { part: 'lengua', title: 'Lectura · 情報検索{じょうほうけんさく}', label: 'Busca la información y responde' },
  kadai: { part: 'escucha', title: 'Escucha · 課題理解{かだいりかい}', label: 'Escucha: ¿qué hay que hacer?' },
  pointo: { part: 'escucha', title: 'Escucha · ポイント理解{りかい}', label: 'Escucha y fíjate en lo que preguntan' },
  hatsuwa: { part: 'escucha', title: 'Escucha · 発話表現{はつわひょうげん}', label: 'Escucha la situación: ¿qué se dice?' },
  sokuji: { part: 'escucha', title: 'Escucha · 即時応答{そくじおうとう}', label: 'Escucha y elige la respuesta natural' },
}

/** Preguntas de un examen: el real tiene 67 (N5) y 85 (N4) */
export const JLPT_LENGTH = 75
/** Cuántas de cada tipo, en el orden del examen y con sus mismas proporciones (N5: 21 de vocabulario, 17 de gramática, 5 de lectura y 24 de escucha; N4: 28, 21, 8 y 28). */
const PLAN: Record<JlptLevel, [Mondai, number][]> = {
  N5: [['kanji', 8], ['hyoki', 6], ['bunmyaku', 7], ['iikae', 3], ['bunpou', 10], ['narabe', 4], ['bunsho', 5], ['tanbun', 2], ['chubun', 2], ['joho', 1], ['kadai', 8], ['pointo', 7], ['hatsuwa', 6], ['sokuji', 6]],
  N4: [['kanji', 6], ['hyoki', 4], ['bunmyaku', 7], ['iikae', 4], ['youhou', 4], ['bunpou', 11], ['narabe', 4], ['bunsho', 3], ['tanbun', 3], ['chubun', 2], ['joho', 2], ['kadai', 7], ['pointo', 6], ['hatsuwa', 5], ['sokuji', 7]],
}

const isReading = (m: Mondai) => m === 'bunsho' || m === 'tanbun' || m === 'chubun' || m === 'joho'
const options = (list: string[], pics?: string[]): ChoiceOption[] => shuffle(list.map((text, i) => ({ text, lang: 'ja' as const, correct: i === 0, ...(pics && { img: pics[i] }) })))
const toLine = (l: string): SpokenLine => ({ v: l[0] as 'f' | 'm', t: l.slice(2) })
const WHO = { n: '', f: '女{おんな}：', m: '男{おとこ}：' }

/** Voces grabadas de cada pregunta de escucha: quien narra, la mujer y el hombre. Se turnan, igual que en scripts/voces_jlpt.py */
export const JLPT_CASTS = [{ n: 'm2', f: 'f2', m: 'm1' }, { n: 'f2', f: 'f1', m: 'm2' }]
export const jlptParts = (rec: { id: string; parts: number[] }) => rec.parts.map((i) => JLPT_AUDIO[rec.id].t[i])
/** Crédito obligatorio de las voces */
export function jlptCredit(id: string) {
  const [, mondai, i] = id.split('-'), c = JLPT_CASTS[+i % 2]
  return (mondai === 'hatsuwa' ? [c.m, c.n] : [c.f, c.m, c.n]).map((v) => `VOICEVOX:${VOICE[v]}`).join(', ').replace(/, (?=[^,]*$)/, ' y ')
}

/** Pregunta a partir de su id: «N5-kanji-3», o «N5-tanbun-1-0» en los textos (texto 1, pregunta 0). */
export function jlptActivity(id: string): Choice | null {
  const [lv, mondai, i, j] = id.split('-') as [JlptLevel, Mondai, string, string?]
  const info = INFO[mondai]
  const entry = BANKS[lv]?.[mondai]?.[+i]
  if (!info || !entry) return null
  const art = JLPT_PICS[lv][`${mondai}-${i}`]
  const es = mondai === 'narabe' ? (entry as JlptBank['narabe'][number])[3] : [JLPT_ES[lv][mondai]?.[+i]].flat()[+(j ?? 0)]
  const base = { kind: 'choice' as const, label: info.label, ...(es && { means: [{ es }] }), ...(typeof art === 'string' && { images: [art] }), promptLang: 'ja' as const, section: { part: info.part, title: info.title }, refs: [{ src: 'jlpt' as const, id }] }

  if (mondai === 'narabe') {
    const [before, parts, after, es] = entry as JlptBank['narabe'][number]
    return {
      ...base, muted: true, prompt: `${before.trim()}　＿＿　＿＿　★　＿＿　${after.trim()}`,
      options: shuffle(parts.map((text, k) => ({ text, lang: 'ja' as const, correct: k === 2 }))),
      explanation: `El orden es «${before}${parts.join(' ')}${after}» (${es}) La ★ es la tercera pieza: «${parts[2]}».`,
    }
  }
  if (isReading(mondai)) {
    const r = entry as Reading
    const q = r.qs[+(j ?? -1)]
    return q ? { ...base, passage: r.text, prompt: q[0], options: options(q[1]), explanation: q[2] } : null
  }
  if (mondai === 'kadai' || mondai === 'pointo') {
    const d = entry as Dialog
    const said = d.lines.map(toLine)
    const written = { ...base, passage: `${d.scene}\n\n${said.map((l) => WHO[l.v] + l.t).join('\n\n')}`, prompt: d.q, options: options(d.options, Array.isArray(art) ? art : undefined), explanation: d.explain }
    return {
      ...written, hidePrompt: true, speak: d.q,
      lines: [{ v: 'n', t: d.scene }, ...said, { v: 'n', t: d.q }],
      rec: { id, parts: [...Array(said.length + 2).keys()] },
      alt: { ...written, label: 'Lee el diálogo y responde' },
    }
  }
  const [q, opts, explanation] = entry as Simple
  if (mondai === 'hatsuwa' || mondai === 'sokuji') {
    const o = options(opts)
    const written = { ...base, prompt: q, options: o, explanation }
    return {
      ...written, speak: q, hideOptions: true, hidePrompt: mondai === 'sokuji',
      lines: [{ v: mondai === 'sokuji' ? 'f' : 'n', t: q }, ...o.flatMap((x, k): SpokenLine[] => [{ v: 'n', t: `${k + 1}。` }, { v: 'm', t: x.text }])],
      // En la grabación: el enunciado, las opciones en el orden del banco y los números
      rec: { id, parts: [0, ...o.flatMap((x, k) => [1 + opts.length + k, 1 + opts.indexOf(x.text)])] },
      alt: { ...written, label: mondai === 'sokuji' ? 'Lee y elige la respuesta natural' : 'Lee la situación: ¿qué se dice?' },
    }
  }
  // En lectura y escritura de kanji, oír el enunciado daría la respuesta.
  return { ...base, prompt: q, muted: mondai === 'kanji' || mondai === 'hyoki', options: options(opts), explanation }
}

/** En qué examen salió por última vez cada pregunta o texto en este dispositivo: así un intento nuevo empieza por las que no se han visto */
const SEEN = 'nihongo-jlpt-vistas'
const readSeen = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(SEEN) ?? '{}') } catch { return {} } }

/** Examen de JLPT_LENGTH preguntas. Las de un mismo texto van seguidas y en orden, con su ilustración solo en la primera. Como poco un tercio lleva ilustración (PIC_PLAN). */
export function buildJlpt(level: JlptLevel): Activity[] {
  const ids: string[] = []
  const seen = readSeen(), now = Date.now()
  for (const [m, n] of PLAN[level]) {
    const bank = BANKS[level][m]
    const key = (i: number) => `${level}-${m}-${i}`
    const age = (i: number) => seen[key(i)] ?? 0
    const all = shuffle(bank.map((_, i) => i)).sort((a, b) => age(a) - age(b))
    // Primero las ilustradas que tocan; el resto, mejor sin ilustración, para que queden para el intento siguiente
    const pic = (i: number) => `${m}-${i}` in JLPT_PICS[level]
    const lead = isReading(m) ? [] : all.filter(pic).slice(0, PIC_PLAN[level][m] ?? 0)
    const rest = all.filter((i) => !lead.includes(i)).sort((a, b) => age(a) - age(b) || (isReading(m) ? 0 : +pic(a) - +pic(b)))
    const order = isReading(m) ? all : shuffle([...lead, ...rest.slice(0, n - lead.length)])
    let left = n
    for (const i of order) {
      if (left <= 0) break
      seen[key(i)] = now
      if (isReading(m)) {
        const qs = shuffle((bank as Reading[])[i].qs.map((_, k) => k)).slice(0, left).sort()
        ids.push(...qs.map((k) => `${key(i)}-${k}`))
        left -= qs.length
      } else { ids.push(key(i)); left-- }
    }
  }
  try { localStorage.setItem(SEEN, JSON.stringify(seen)) } catch { /* sin espacio: solo se pierde el orden */ }
  const texts = new Set<string>()
  return ids.map(jlptActivity).filter((a): a is Choice => !!a).map((a) => {
    if (!a.passage || a.speak) return a
    const again = texts.has(a.passage)
    texts.add(a.passage)
    return again ? { ...a, images: undefined } : a
  })
}

/** Otra pregunta del mismo ejercicio que no esté ya en el examen, mejor de las que hace más que no salen. Nulo si no queda ninguna. */
export function jlptSwap(id: string, acts: Activity[]): Activity | null {
  const [lv, m] = id.split('-') as [JlptLevel, Mondai], bank = BANKS[lv]?.[m]
  if (!bank) return null
  const used = new Set<string>(acts.flatMap((a) => a.refs.map((r) => r.id))), seen = readSeen()
  const key = (i: number) => `${lv}-${m}-${i}`
  const left = shuffle(bank.map((_, i) => i)).sort((a, b) => (seen[key(a)] ?? 0) - (seen[key(b)] ?? 0))
    .flatMap((i) => (isReading(m) ? (bank as Reading[])[i].qs.map((_, k) => `${key(i)}-${k}`) : [key(i)]))
    .filter((x) => !used.has(x))
  // De un texto que ya está en el examen, solo si no hay otro
  const text = (x: string) => x.split('-').slice(0, 3).join('-')
  const next = left.find((x) => !isReading(m) || ![...used].some((u) => text(u) === text(x))) ?? left[0]
  if (!next) return null
  try { localStorage.setItem(SEEN, JSON.stringify({ ...seen, [text(next)]: Date.now() })) } catch { /* sin espacio */ }
  return jlptActivity(next)
}

/** Test a medias, guardado en este dispositivo para seguir por la misma pregunta: el Test JLPT (id = nivel) y los duelos (id = duelo-<id>) */
export interface TestSave<R> { activities: Activity[]; results: R[]; idx: number; score: number; parts: PartScore; seconds: number; /** Cuándo se guardó (lib/reminders.ts) */ at?: number }
const saveKey = (id: string) => `nihongo-jlpt-${id}`
export const loadTest = (id: string): TestSave<never> | undefined => { try { return JSON.parse(localStorage.getItem(saveKey(id)) ?? 'null') ?? undefined } catch { return undefined } }
export const saveTest = (id: string, s: TestSave<unknown> | null) => { try { if (s) localStorage.setItem(saveKey(id), JSON.stringify({ ...s, at: Date.now() })); else localStorage.removeItem(saveKey(id)) } catch { /* sin espacio: habría que empezar de nuevo */ } }

export const jlptSkill = (id: string): 'vocab' | 'grammar' | 'reading' | 'listening' => {
  const m = id.split('-')[1] as Mondai
  if (['kanji', 'hyoki', 'bunmyaku', 'iikae', 'youhou'].includes(m)) return 'vocab'
  if (['bunpou', 'narabe', 'bunsho'].includes(m)) return 'grammar'
  return isReading(m) ? 'reading' : 'listening'
}
const SKILL_NAME = { vocab: 'Vocabulario', grammar: 'Gramática', reading: 'Lectura', listening: 'Escucha' }

/** Texto para la lista de Repaso. */
export function describeJlpt(id: string): { jp: string; es: string; kind: string } {
  const a = jlptActivity(id)
  return { jp: a?.prompt ?? id, es: a ? `Test JLPT ${id.slice(0, 2)}: ${a.label}` : '', kind: SKILL_NAME[jlptSkill(id)] }
}

/** Mínimos del N4, los del examen oficial: total sobre 180, lengua y lectura sobre 120, escucha sobre 60. El N5 se aprueba con EXAM_PASS % de aciertos, más que en el oficial, porque abre el N4. */
export const JLPT_MIN = { total: 90, lengua: 38, escucha: 19 }

export type PartScore = Record<JlptPart, { ok: number; total: number }>

/** Puntuación orientativa: proporción de aciertos de cada prueba (la oficial usa una escala propia). */
export function jlptScore(level: JlptLevel, s: PartScore) {
  const pts = (p: JlptPart, max: number) => (s[p].total ? Math.round((s[p].ok / s[p].total) * max) : 0)
  const lengua = pts('lengua', 120), escucha = pts('escucha', 60)
  const all = s.lengua.total + s.escucha.total, total = lengua + escucha
  // Redondeado, igual que se enseña y se guarda (recordExam)
  const pct = all ? Math.round(((s.lengua.ok + s.escucha.ok) / all) * 100) : 0
  const pass = level === 'N5' ? pct >= EXAM_PASS : total >= JLPT_MIN.total && lengua >= JLPT_MIN.lengua && escucha >= JLPT_MIN.escucha
  return { lengua, escucha, total, pct, pass }
}
