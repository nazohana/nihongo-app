import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useBack } from '../lib/back'
import * as wanakana from 'wanakana'
import type { Activity, ChoiceOption, ItemRef, Meaning } from '../lib/types'
import { Es, gapParts, Ja, RomajiOn, Txt, toKana } from '../lib/furigana'
import { loadPrize, playLayer, playPrize, resultMusicMs, stopPrizes } from '../lib/sounds'
import { speak, speakGap, speakLines, stopSpeaking } from '../lib/speech'
import { playParts, recordedRate, stopClip } from '../lib/songAudio'
import { JLPT_AUDIO } from '../data/jlpt/audio'
import { jlptParts, jlptScore, saveTest, type TestSave, type PartScore } from '../lib/jlpt'
import { areasOf } from '../lib/skills'
import { forgive, getSettings, missedOf, type Missed, recordAnswer, recordTest, testXp, recordExam, recordTopics, getState, level, EXAM_PASS, isAudioOff, setAudioOff, useAudioOff, totalXp, streakDays, update, type State } from '../lib/store'
import { shuffle } from '../lib/engine'
import type { ExamShare } from '../lib/shareCard'
import { PIECES, weekOf } from '../lib/badges'
import { flushReports, syncReminder } from '../lib/account'
import { addReport, type ReportKind } from '../lib/reports'
import { swapFor } from '../lib/swap'
import { playDuel } from '../lib/duels'
import { DuelBar } from './DuelBar'
import { needsSpare, placementBar, placementKnown, placementScores } from '../lib/placement'
import { placeOf, placeScores, sureOf, topicIn } from '../lib/place'
import { allDone, placesDone, pointNow, zonesPassed } from '../lib/route'
import { saveOpinion, type Rate } from '../lib/opinion'
import { openTopic } from '../lib/modules'
import { isLearned } from '../lib/lesson'
import { topicsOf } from '../data/topics'
import { giveLevelPrizes } from '../lib/levels'
import { missionNews, missionsBy, missionsOf } from '../lib/missions'
import { patternOf } from '../lib/pattern'
import { isTorii, TORII_PCT } from '../lib/torii'
import { WEEKLY_TIMES, giveDayPiece, giveGoldOmamori, giveOmamori, giveToriiOmamori, boostNow, doneOf, piecesOf } from '../lib/pearls'
import { isMissionDone, missionKey, type Theme } from '../lib/mission'
import type { Comic } from '../lib/stories'
import { AfterTest, type AfterStep } from './AfterTest'
import { Animo, loadScene } from './Animo'
import { Icon, TranslateBtn, Xp } from './ui'
import { JlptEnd, JlptParty } from './JlptEnd'
import { ShareExam } from './ShareExam'
import { Markdown } from './Markdown'
import { MatchAct, SequenceAct, Panels, Pic } from './VisualActs'
import { GameAct, GameTitle } from './GameAct'
import { OrderAct } from './OrderAct'
import { Words, ExamHelp, contextOf, hasJa, hideWordTip, markable } from './Words'
import { SongAct } from './SongAct'
import { ComicAct } from './ComicAct'
import { MangaAct } from './MangaAct'
import { TalkAct } from './TalkAct'
import { ClipPlayer } from './ClipPlayer'
import { Pager, usePageActive } from './Pager'
import { Join } from './Join'
import { dropTest, keepTest, needsAccount, pendingTest } from '../lib/pendingTest'
import { asksToSave, SaveAsk, saidSaved } from './SaveAsk'
import { useView } from '../lib/usage'
import { canKeep, dropUnfinished, keepUnfinished, keyOf } from '../lib/unfinished'
import { NoSound } from './NoSound'
import { Listen } from './Listen'
import { LatePics } from './LatePics'
import { loadNext } from '../lib/net'
import { VoiceTip, countVoiceTip } from './VoiceHelp'
import { Gambare } from './Gambare'
import { Theory } from './Theory'
import { FlagButton, ReportSheet } from './Report'
import { showSnack } from './Snackbar'
import { layerOf, pauseAnimo, reelScene, resultAnimo, sceneMs, sceneOf, streakAnimo, type Scene } from '../lib/animos'
import { pausesOf } from '../lib/pauses'
import { RUN } from '../lib/pill'
import { pick } from '../lib/random'
import { CHEER, PRAISE, SHOWN, SHOWN_GAME } from './MiniPill'
import { SunRays } from './SunRays'
import { SwipeUp } from './SwipeUp'
import { testTheory } from '../lib/theory'
import { romajiGivesAway } from '../lib/romaji'
import { readingOf, withRomaji } from '../lib/sayRomaji'
import { sameReading, typeKana } from '../lib/kanaWords'
import { sameJa, numToEs, numToJa } from '../lib/variants'
import { neutral } from '../lib/traps'
import { inPairs, quizPattern, quizSection, quizTitle } from '../lib/quizLook'
import './quiz-reel.css'

/** El dibujo solo acompaña a una frase o una palabra: en el móvil, más pequeño, para que se vean las respuestas. Las viñetas (`scene`) y las situaciones de viaje (g-…) hay que mirarlas bien */
const smallPic = (a: Extract<Activity, { kind: 'choice' | 'write' }>) => !!a.prompt && (a.refs[0]?.src === 'kana' || (['grammar', 'vocab', 'conj'].includes(a.refs[0]?.src) && !a.images?.[0].startsWith('g-')))

export interface QuizSpec {
  title: string
  scope: string
  activities: Activity[]
  /** ids que se marcan como completados al terminar */
  completes: string[]
  review?: boolean
  exam?: 'N5' | 'N4'
  /** Test JLPT: el resultado se da por pruebas, como en el examen */
  jlpt?: boolean
  /** Test dejado a medias (lib/unfinished.ts; el Test JLPT, en lib/jlpt.ts): sigue por la misma pregunta. También el que espera a que se cree la cuenta (lib/pendingTest.ts) */
  saved?: TestSave<Result | null>
  /** Duelo del que es el test (lib/duels.ts): su omamori llega con el resultado de los dos */
  duel?: string
  /** Misión semanal: primero se presenta su tema (components/Mission.tsx) */
  mission?: { /** Falta si no es la de esta semana */ week?: string; theme: Theme; stage: number }
  /** Canción o historieta: su clave de esta semana en State.completed (weekScore, en lib/weekly.ts) */
  weekly?: string
  /** Ya está todo respondido, en los Reels: se abre en su resultado */
  ended?: boolean
  /** «Repetir» algo a medias: empieza de nuevo en vez de seguir (orResume) */
  again?: boolean
  /** Prueba de nivel (lib/placement.ts): el tema de cada pregunta. Al terminar pone nota a los temas. */
  placement?: string[]
  /** La pregunta de más de cada tema de la prueba de nivel, para cuando hay dudas (needsSpare) */
  spares?: Record<string, Activity>
  /** Historieta que se lee antes del quiz (components/Comic.tsx) */
  comic?: Comic
  /** Mito o episodio de la historia que se lee antes de sus preguntas (components/Legend.tsx) */
  legend?: string
}

const streakOf = (s: Pick<State, 'days' | 'pearls'>) => { const { days, saved } = doneOf(s); return streakDays(days, saved) }
/** Lo que se ha tardado en el test: «45 s», «3 min 20 s», «1 h 5 min» */
const testTime = (s: number) => (s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}` : `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`)

/** Actividades que no se pueden responder sin oírlas */
const needsEars = (a: Activity): a is Extract<Activity, { kind: 'choice' | 'order' | 'talk' }> => (a.kind === 'talk' && !a.read) || (a.kind === 'choice' && !!(a.speak || a.clip)) || (a.kind === 'order' && !!a.clip)

export type Extra = { pick?: number; val?: string; note?: string; order?: string[] }
export type Result = { /** Experiencia que ya dio al responderla en los Reels: al terminar se descuenta */ paid?: number; ok: boolean; explanation?: string; picked?: string; remind?: string[]; /** Lo que el fallo ha apuntado en Repaso */ missed?: Missed; /** Se ha avisado de que la respuesta era correcta: vale como acierto */ fixed?: true } & Extra

/** onRoute: sale del test y abre la Ruta en la carta que toca. onCancel: se ha cerrado la ventana de crear la cuenta, sin que el test cuente */
export function Quiz({ spec, onExit, onRoute, onCancel }: { spec: QuizSpec; onExit: () => void; onRoute: () => void; onCancel: () => void }) {
  /** Pantallas que salen tras el resultado (progreso del nivel y racha) y cuál se ve; -1, aún el resultado */
  const [after, setAfter] = useState<{ steps: AfterStep[]; at: number }>({ steps: [], at: -1 })
  /** Del resultado a esas pantallas y, tras la última, fuera del test: entonces salen los premios */
  const leave = () => { if (after.at + 1 < after.steps.length) setAfter({ ...after, at: after.at + 1 }); else onExit() }
  const noAlt = (list: Activity[]) => list.map((x) => (needsEars(x) && x.alt ? x.alt : x))
  const [acts, setActs] = useState<Activity[]>(() => (isAudioOff() ? spec.activities.map((x, i) => (spec.saved?.results[i] ? x : noAlt([x])[0])) : spec.activities))
  const audioOff = useAudioOff()
  const romaji = useContext(RomajiOn)
  const saved = spec.saved
  const [idx, setIdx] = useState(saved?.idx ?? 0)
  /** Resultado de cada pregunta ya respondida (para poder volver a verlas con swipe). */
  const [results, setResults] = useState<(Result | null)[]>(saved?.results ?? [])
  const [view, setView] = useState(saved?.idx ?? 0)
  const reviewing = view < idx
  const [score, setScore] = useState(saved?.score ?? 0)
  const start = useRef(Date.now() - (saved?.seconds ?? 0) * 1000)
  const parts = useRef<PartScore>(saved ? structuredClone(saved.parts) : { lengua: { ok: 0, total: 0 }, escucha: { ok: 0, total: 0 } })
  /** Experiencia antes y después del test; fija, aunque luego llegue una sincronización */
  const [gained, setGained] = useState<{ from: number; to: number; boost?: 2 | 3; prized?: true; seconds: number }>({ from: 0, to: 0, seconds: 0 })
  /** Las preguntas con su audio y el tema de cada una en la prueba de nivel. Cambian si alguna se sustituye por otra. */
  const [plan, setPlan] = useState({ acts: spec.activities, topics: spec.placement })
  /** Pregunta de la que se está avisando */
  const [flag, setFlag] = useState<number | null>(null)
  /** Sube al sustituir una pregunta, para montar la nueva desde cero */
  const [swaps, setSwaps] = useState(0)
  const a = acts[view]
  const total = acts.length
  /** Los de la Ruta pasan de una pregunta a otra en vertical, como los Reels: la página entera, con su trama y por detrás de la barra de arriba */
  const tall = !!patternOf(spec.scope) || isTorii(spec.scope)
  const head = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = head.current
    if (!el) return
    const watch = new ResizeObserver(() => el.parentElement!.style.setProperty('--quiz-head', `${el.offsetHeight}px`))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  /** El test ya está guardado y la pantalla de resultado está entrando */
  const [ending, setEnding] = useState(false)
  /** Gato del resultado, al azar */
  const [scene, setScene] = useState<Scene | null>(null)
  /** Terminado, a falta de crear la cuenta para ver el resultado: lo que se ha tardado, en segundos */
  const [waiting, setWaiting] = useState<number | null>(spec === pendingTest ? spec.saved!.seconds : null)
  const [sharing, setSharing] = useState(false)
  useView(ending, 'Tests', 'Resultado')
  /** Pausa abierta, con el espíritu. La pregunta siguiente ya es la actual, así que al salir y volver no se repite. */
  const [pause, setPause] = useState<{ scene: Scene; at: number } | null>(null)
  const pauses = useMemo(() => pausesOf(spec.placement ? spec.activities.length : total), [total])
  /** Párrafos que solo se leen, entre dos preguntas: ni se responden ni cuentan para nada. `at`: la pregunta que va detrás */
  const [notes] = useState(() => testTheory(spec))
  /** El que se está leyendo; null, ninguno. Mientras, `view` ya es la pregunta que va detrás */
  const [note, setNote] = useState<number | null>(notes[0]?.at === 0 && !spec.saved?.results.some(Boolean) ? 0 : null)
  useEffect(() => {
    if (note === null) return
    const from = Date.now()
    return () => { start.current += Date.now() - from } // leer no cuenta en el tiempo del test
  }, [note])
  /** Las páginas: las preguntas, con esos párrafos en medio */
  const pageOf = (i: number) => i + notes.filter((n) => n.at <= i).length, noteAt = (p: number) => notes.findIndex((n, k) => n.at + k === p)
  const here = note === null ? pageOf(view) : notes[note].at + note
  const turn = (i: number) => { setView(i); const k = notes.findIndex((n) => n.at === i); if (k >= 0) setNote(k) }
  const prev = () => { const k = note === null ? noteAt(here - 1) : -1; if (k >= 0) setNote(k); else { setNote(null); setView(view - 1) } }
  /** Última pausa que ya ha salido */
  const paused = useRef(-1)
  const resume = () => {
    start.current += Date.now() - pause!.at // la pausa no cuenta en el tiempo del test
    setPause(null)
  }
  /** Cuenta para la dificultad de cada persona, y sus preguntas cambian con ella (lib/difficulty.ts) */
  const tuned = !spec.jlpt && !spec.exam && !spec.placement && !spec.duel
  const swap = (a: Activity, more: Parameters<typeof swapFor>[2]) => (tuned ? swapFor(a, acts, more) : neutral(() => swapFor(a, acts, more)))
  const jlptLevel = spec.jlpt ? spec.exam : undefined
  /** Se está cerrando un test o una práctica con algo respondido: se pregunta si guardarlo. Lo demás ya está guardado y se cierra sin preguntar */
  const [leaving, setLeaving] = useState(false)
  const exit = () => { if (!ending && waiting === null && results.some(Boolean)) { if (asksToSave(spec)) setLeaving(true); else { onExit(); saidSaved(spec) } } else leave() }
  useBack(true, exit)
  useEffect(() => {
    const keep = canKeep(spec) && results.some(Boolean)
    if (ending || waiting !== null || !(jlptLevel ? !spec.again || results.some(Boolean) : keep)) return
    // Lo ya respondido se guarda como se preguntó, con audio o sin él
    const save = { activities: plan.acts.map((x, i) => (results[i] ? acts[i] : x)), results, idx, score, parts: parts.current, seconds: Math.round((Date.now() - start.current) / 1000) }
    if (jlptLevel) { saveTest(jlptLevel, save); syncReminder(jlptLevel) }
    else keepUnfinished({ ...spec, placement: plan.topics, saved: save })
  }, [jlptLevel, ending, waiting, results, idx, score, spec])
  const cantHear = () => { setAudioOff(true); stopSpeaking(); setActs((l) => [...l.slice(0, idx), ...noAlt(l.slice(idx))]) }
  /** Al volver el audio, con «Reactivar» o al volver a la app, las preguntas de este test que quedan por responder lo recuperan. */
  const wasOff = useRef(audioOff)
  useEffect(() => {
    if (wasOff.current && !audioOff) { const from = results[idx] ? idx + 1 : idx; setActs((l) => [...l.slice(0, from), ...plan.acts.slice(from)]) }
    wasOff.current = audioOff
  }, [audioOff])

  const closeFlag = useCallback(() => setFlag(null), [])
  // Taiko al salir el espíritu en el resultado, se suba o no de nivel, y encima la capa de lo que esté haciendo (layerOf). El Test JLPT tiene el suyo. Se corta al seguir, para no pisar la barra ni los premios.
  const drum = ending && !jlptLevel && after.at < 0
  useEffect(() => {
    if (!drum) return
    playPrize('taiko', .1, 1)
    const layer = scene && layerOf(scene)
    if (layer) playLayer(layer)
    return stopPrizes
  }, [drum, scene])
  // Con la última pregunta a la vista, la grabación se va preparando
  useEffect(() => { if (idx === total - 1 && !jlptLevel) loadPrize('taiko') }, [idx, total, jlptLevel])

  const closeShare = useCallback(() => setSharing(false), [])

  const answer = (ok: boolean, refs: ItemRef[], explanation?: string, picked?: string, remind?: string[], extra?: Extra) => {
    if (results[idx] || view !== idx) return
    const missed = ok ? undefined : missedOf(refs)
    recordAnswer(refs, ok, !!spec.review, areasOf(refs, a.kind === 'choice' && !!(a.speak || a.lines) && !!a.hidePrompt), undefined, tuned)
    if (ok) { setScore((s) => s + 1); playPrize('acierto') }
    if (a.kind === 'choice' && a.section) {
      const p = parts.current[a.section.part]
      p.total++
      if (ok) p.ok++
    }
    setResults((r) => { const c = [...r]; c[idx] = { ok, explanation, picked, remind, missed, ...extra }; return c })
  }
  /** Avisa de un fallo que no debía contar: la respuesta pasa a valer o la pregunta se cambia por otra */
  const report = (i: number, kind: ReportKind) => {
    const a = acts[i], r = results[i]
    setFlag(null)
    if (!r || r.ok) return
    // El título de un duelo lleva el nombre del rival: no se manda
    addReport(kind, a, r, spec.duel ? 'Duelo' : spec.title)
    flushReports()
    const part = a.kind === 'choice' && a.section ? parts.current[a.section.part] : undefined
    const missed = r.missed ?? (r.remind ? [] : missedOf(a.refs)) // sin él, en los tests guardados con una versión anterior
    const other = kind === 'correcta' ? null : swap(a, { scope: spec.scope, review: spec.review, topic: plan.topics?.[i] })
    // Si no quedara ninguna otra que poner, se da por buena: tampoco cuenta como fallo
    forgive(missed, !other, !!spec.review, tuned)
    if (!other) {
      setScore((s) => s + 1)
      if (part) part.ok++
      playPrize('acierto')
      setResults((l) => l.map((x, k) => (k === i ? { ...r, ok: true, fixed: true, explanation: undefined, picked: undefined, remind: undefined, missed: undefined, note: 'Gracias por avisar. Tu respuesta cuenta como correcta.' } : x)))
      return
    }
    if (part) part.total--
    // La que se está haciendo se cambia en su sitio. Una anterior se quita, y la nueva va justo después de la actual.
    const at = i < idx ? idx : i
    const put = <T,>(list: T[], x: T) => { const l = [...list]; l.splice(i, 1); l.splice(at, 0, x); return l }
    const left = put(acts.map((_, k) => results[k] ?? null), null)
    setActs(put(acts, isAudioOff() ? noAlt([other])[0] : other))
    setPlan({ acts: put(plan.acts, other), topics: plan.topics && put(plan.topics, plan.topics[i]) })
    setResults(left)
    if (i < idx) { setIdx(idx - 1); setView(idx - 1) }
    setSwaps((n) => n + 1)
    if (canKeep(spec) && !left.some(Boolean)) dropUnfinished(keyOf(spec))
    showSnack({ text: i < idx ? 'Gracias por avisar. La hemos cambiado por otra, que va después de esta.' : 'Gracias por avisar. Aquí tienes otra pregunta.', ms: 4000 })
  }
  /** Sus dibujos no llegan: se cambia por una que no los lleve. No cuenta ni como acierto ni como fallo */
  const skipPics = () => {
    const other = swap(acts[idx], { scope: spec.scope, review: spec.review, topic: plan.topics?.[idx], plain: true })
    if (!other) return showSnack({ text: 'No hay otra pregunta para cambiarla. Espera un poco a que llegue el dibujo.', ms: 4000 })
    const put = (l: Activity[], x: Activity) => l.map((y, i) => (i === idx ? x : y))
    setActs(put(acts, isAudioOff() ? noAlt([other])[0] : other))
    setPlan({ ...plan, acts: put(plan.acts, other) })
    setSwaps((n) => n + 1)
  }
  // Mientras se responde una, llegan los dibujos y audios de las dos siguientes
  useEffect(() => { if (!ending) void loadNext(acts.slice(idx, idx + 3)) }, [idx, swaps, ending])
  /** La pregunta de más del tema que se acaba, si hace falta en la prueba de nivel */
  const spare = (() => {
    const topic = plan.topics?.[idx]
    return topic && results[idx] && plan.topics![idx + 1] !== topic && needsSpare(topic, plan.topics!, results.map((r) => r?.ok)) ? spec.spares?.[topic] : undefined
  })()
  const next = () => {
    if (note !== null) { setNote(notes[note + 1]?.at === notes[note].at ? note + 1 : null); return }
    if (reviewing) { turn(view + 1); return }
    if (!results[idx] || ending) return
    if (spare) {
      const add = <T,>(list: T[], x: T) => [...list.slice(0, idx + 1), x, ...list.slice(idx + 1)]
      setActs(add(acts, isAudioOff() ? noAlt([spare])[0] : spare))
      setPlan({ acts: add(plan.acts, spare), topics: add(plan.topics!, plan.topics![idx]) })
    }
    if (spare || idx + 1 < total) {
      setIdx(idx + 1); turn(idx + 1)
      const done = pauses.indexOf(idx + 1)
      // En la Ruta ya sale el espíritu en cada respuesta: sin pausas
      if (!tall && done > paused.current) {
        paused.current = done
        setPause({ scene: sceneOf(pauseAnimo(results.slice(0, idx + 1).map((r) => !!r?.ok), total, !!spec.placement), done), at: Date.now() })
      }
      return
    }
    const seconds = Math.round((Date.now() - start.current) / 1000)
    if (needsAccount()) {
      keepTest({ ...spec, placement: plan.topics, saved: { activities: plan.acts, results, idx, score, parts: parts.current, seconds } })
      dropUnfinished(keyOf(spec))
      setWaiting(seconds)
    } else finish(seconds)
  }
  const closed = useRef(false)
  useEffect(() => { if (spec.ended && waiting === null && !closed.current) { closed.current = true; next() } }, [])
  /** «Practicar N5»: no coloca en la Ruta salvo que se diga, con buena nota, que ha sido fácil */
  const practiceN5 = spec.exam === 'N5' && !jlptLevel
  /** Un test de todo el N5 coloca en la Ruta. Solo hace avanzar: nunca echa atrás. */
  const place = () => {
    const s = getState(), before = placesDone(s)
    if (allDone(s)) return
    const hits = results.map((r) => !!r?.ok), asked = acts.map((a, i) => ({ topic: plan.topics?.[i] ?? topicIn(a), ok: hits[i], choice: a.kind === 'choice' }))
    const known = plan.topics ? placementKnown(plan.topics, hits) : practiceN5 ? sureOf(asked, (id) => topicsOf('N5').findIndex((t) => t.id === id) < zonesPassed(s)) : placeOf(asked)
    recordTopics(placeScores(known, plan.topics && placementScores(plan.topics, hits), zonesPassed(s)))
    const next = topicsOf('N5')[known]
    if (next && placesDone(getState()) > before) openTopic(next)
  }
  /** Lo que ha parecido la práctica. Si ha sido fácil, avanza en la Ruta y lo cuenta en la pantalla siguiente */
  const rate = (answer?: Rate) => {
    saveOpinion([Math.round((score / total) * 100)], answer, 'practica')
    if (answer !== 'facil') { leave(); return }
    const before = placesDone(getState())
    place()
    setAfter({ steps: [...after.steps, { kind: 'avance', n: placesDone(getState()) - before, first: false }], at: after.at + 1 })
  }
  /** Guarda el test con sus premios y pasa al resultado */
  const finish = (seconds: number) => {
    const week = weekOf()
    const before = piecesOf(getState(), week), missions = missionsOf(getState(), week)
    const from = totalXp(getState()), streak = streakOf(getState())
    const last = getState().tests.at(-1), earlier = last && (last.correct / last.total) * 100
    const boost = boostNow(getState().pearls)?.n, places = placesDone(getState())
    const here = spec.ended ? pointNow(getState()) : undefined
    const { week: mWeek, theme } = spec.mission ?? {}
    const mission = mWeek && theme && !isMissionDone(getState().pearls, mWeek) ? missionKey(mWeek, theme) : undefined
    // Si completa una misión semanal: el triple de XP y un omamori dorado; repetirla da el premio de un test
    const { keys: prizes, boost: prize } = missionsBy(spec, (score / total) * 100)
    const paid = results.reduce((n, r) => n + (r?.paid ?? 0), 0)
    recordTest({ at: Date.now(), scope: spec.scope, scopeTitle: spec.title, correct: score, total, seconds, ...(boost && { [`x${boost}`]: true }), ...((prize || paid > 0) && { xp: (testXp({ correct: score, total }) - paid) * (prize ? WEEKLY_TIMES : 1) }) }, spec.completes)
    // Aprobada probando en los Reels lo que venía después: su zona se abre aunque le falte nivel
    const ahead = spec.ended && isLearned(getState().completed, spec.scope) && topicsOf('N5').find((t) => spec.scope.startsWith(t.id))
    if (ahead) openTopic(ahead)
    // La misión de esta semana queda apuntada con su tema
    if (mission) update((s) => { s.pearls[mission] = 0 })
    if (jlptLevel) saveTest(jlptLevel, null)
    else if (canKeep(spec)) dropUnfinished(keyOf(spec))
    if (spec.duel) playDuel(spec.duel, score, total)
    if (spec.exam) recordExam(spec.exam, Math.round((score / total) * 100), jlptLevel && jlptScore(jlptLevel, parts.current))
    if (spec.placement || jlptLevel === 'N5') place()
    const moved = placesDone(getState()) - places
    // Todo está ya guardado: la pantalla final es solo un resumen y se puede cerrar la app en ella. Al aceptarla salen los premios, uno tras otro (BadgeNews).
    setGained({ prized: prize ? true : undefined, boost, from, to: totalXp(getState()), seconds })
    const there = here?.id === spec.scope ? pointNow(getState()) : undefined
    const to = totalXp(getState()), days = streakOf(getState())
    // En la prueba de nivel es normal no saber mucho: ahí nadie se entristece
    setScene(sceneOf(spec.placement ? 'animado' : resultAnimo((score / total) * 100, { exam: !!spec.exam, before: earlier }), pauses.length))
    // Subir de nivel siempre es una fiesta; si falta algo, el espíritu espera contento
    const up = level(to).lv > level(from).lv, goal = sceneOf(up ? 'euforico' : 'contento', pauses.length + 1)
    if (to > from) loadScene(goal)
    if (up) loadPrize('nivel')
    const steps: AfterStep[] = [
      ...(to > from ? [{ kind: 'nivel' as const, from, to, scene: goal }] : []),
      ...(days > streak ? [{ kind: 'racha' as const, from: streak, to: days, scene: sceneOf(streakAnimo(days)) }] : []),
      ...(practiceN5 && score / total >= EXAM_PASS / 100 ? [{ kind: 'opinion' as const }] : []),
      ...(spec.placement || (jlptLevel === 'N5' && moved > 0) ? [{ kind: 'avance' as const, n: moved, first: !places }] : []),
      ...(here && there && there.id !== here.id ? [{ kind: 'camino' as const, from: here, to: there }] : []),
    ]
    const count = piecesOf(getState(), week)
    giveLevelPrizes(level(from).lv, level(totalXp(getState())).lv)
    if (count > before) giveDayPiece(count)
    for (const weekly of prizes) giveGoldOmamori({ weekly })
    if (!prizes.length && !jlptLevel && !spec.duel) {
      const pct = (score / total) * 100, torii = isTorii(spec.scope)
      // Sin cruzar el torii, el azul: el verde es el de cruzarlo
      if (!torii || pct < TORII_PCT || !giveToriiOmamori(spec.scope)) giveOmamori(torii && pct < TORII_PCT ? 0 : pct)
    }
    if (jlptLevel) {
      if (jlptScore(jlptLevel, parts.current).pass) giveGoldOmamori({ level: jlptLevel })
      else giveOmamori((score / total) * 100, jlptLevel)
    }
    // Con los premios ya dados: la misión completada no cambia. Van las últimas, justo antes del omamori
    const news = missionNews(missions, week)
    setAfter({ at: -1, steps: [...steps, ...news.map((x, i) => ({ kind: 'mision' as const, news: x, last: i === news.length - 1 }))] })
    setEnding(true)
    setView(total)
  }
  if (!total) return (
    <div className="quiz"><div className="quiz-body"><p>No hay actividades para esta selección.</p><button className="btn primary" onClick={onExit}>Volver</button></div></div>
  )

  // Se conservan montadas las vecinas (asoman al arrastrar) y la pregunta en curso, para no perder lo que hubiera a medias.
  const last = results[idx] ? idx + 1 : idx
  const pages = [...new Set([here - 1, here, here + 1, pageOf(idx)])].filter((p) => p >= 0 && p <= pageOf(last)).sort((x, y) => x - y)

  const back = quizPattern(spec.scope)
  const shareOf = (level: 'N5' | 'N4'): ExamShare => {
    const pct = Math.round((score / total) * 100), pts = jlptLevel && jlptScore(jlptLevel, parts.current)
    // El Test JLPT N5 se aprueba por aciertos; el N4, por puntos
    return { title: spec.title, level, practice: !pts, ok: score, total, pass: pts ? pts.pass : pct >= EXAM_PASS, mark: pts && level === 'N4' ? `${pts.total}/180` : `${pct}%` }
  }

  const summary = () => {
    if (jlptLevel) return <JlptEnd level={jlptLevel} parts={parts.current} gained={gained} onExit={leave} onShare={() => setSharing(true)} />
    const pct = Math.round((score / total) * 100)
    return (
      <>
        <SunRays />
        <div className="quiz-body result">
          {scene && <Animo scene={scene} mute until={resultMusicMs(layerOf(scene))} />}
          <div className="result-card">
          {scene && <p className="result-line">{scene.line}</p>}
          <h2>{score} / {total} correctas</h2>
          <div className="result-kpis">
            <div><b>{testTime(gained.seconds)}</b><small>Tiempo de estudio</small></div>
            <div><b className="xp-gain"><Xp n={gained.to - gained.from} sign="+" />{gained.prized && <span className="x2-tag">X{WEEKLY_TIMES}</span>}{gained.boost && <span className="x2-tag">X{gained.boost}</span>}</b><small>Experiencia ganada</small></div>
          </div>
          {spec.exam && (pct >= EXAM_PASS
            ? <div className="exam-banner pass">¡Un {pct}%, muy bien! Ya puedes ir a por el Test JLPT {spec.exam}{spec.exam === 'N5' && !getState().unlocked.N4 && ', el que desbloquea el N4'}.</div>
            : <div className="exam-banner fail">Has sacado un {pct}%. Repasa y practica hasta llegar al {EXAM_PASS}% antes de hacer el Test JLPT {spec.exam}.</div>)}
          {isTorii(spec.scope) && (score / total >= TORII_PCT / 100
            ? <div className="exam-banner pass">¡Un {pct}%! Has cruzado el torii.</div>
            : <div className="exam-banner fail">Has sacado un {pct}%. Para cruzar el torii necesitas un {TORII_PCT}%: repasa y vuelve a intentarlo.</div>)}
          </div>
          <div className="result-cta">{spec.exam && <button className="btn" onClick={() => setSharing(true)}>Compartir</button>}<button className="btn primary" onClick={leave}>{spec.duel || after.steps.length ? 'Continuar' : '¡A por mi premio!'}</button></div>
        </div>
      </>
    )
  }

  const page = (p: number) => {
    const k = noteAt(p), i = p - notes.filter((n, j) => n.at + j < p).length
    if (k >= 0) return <RomajiOn value={romaji}><Theory note={notes[k].note} on={note === k} onNext={next} /></RomajiOn>
    // Después de la última pregunta va el resultado; mientras solo asoma, aún no hay nada guardado que enseñar.
    if (i >= total) return ending ? summary() : <div className="quiz-body result">{!spare && <h2>Resultado</h2>}</div>
    const a = acts[i], result = results[i] ?? null, past = i < idx, away = romajiGivesAway(a, !!spec.exam)
    const mute = needsEars(a) && !result && <button className="link cant-hear" onClick={cantHear}>No puedo escuchar</button>
    return (
      <RomajiOn key={swaps} value={romaji && !(away === 'always' || (away && !result))}>
        {past && !tall && <p className="reviewing">Revisando la pregunta {i + 1} · desliza o pulsa «Seguir» para volver</p>}
        <ActBody past={past} fit={!result}>
          <ActHead a={a} scope={spec.scope} result={result} />
          {a.kind === 'choice' && <ChoiceAct key={a.label + a.prompt} a={a} result={result} mute={mute} onAnswer={answer} />}
          {audioOff && <p className="muted audio-off">Audio desactivado hasta que salgas de la app. <button className="link" onClick={() => setAudioOff(false)}>Reactivar</button></p>}
          {a.kind === 'pairs' && <PairsAct a={a} result={result} onAnswer={answer} />}
          {a.kind === 'song' && <SongAct a={a} result={result} onAnswer={answer} />}
          {a.kind === 'talk' && <TalkAct a={a} result={result} onAnswer={answer} />}
          {a.kind === 'manga' && <MangaAct a={a} result={result} onAnswer={answer} />}
          {a.kind === 'comic' && <ComicAct a={a} result={result} onAnswer={answer} />}
          {a.kind === 'match' && <MatchAct a={a} result={result} onAnswer={answer} />}
          {a.kind === 'sequence' && <SequenceAct a={a} result={result} onAnswer={answer} />}
          {a.kind === 'game' && <GameAct a={a} bare result={result} onAnswer={answer} />}
          {a.kind === 'write' && <WriteAct a={a} result={result} onAnswer={answer} />}
          {a.kind === 'order' && a.images && <Panels images={a.images} small />}
          {a.kind === 'order' && <OrderAct a={a} done={!!result} value={result?.val} mute={mute} onAnswer={answer} />}
          {!result && !past && <LatePics onSwap={skipPics} />}
          {a.kind === 'talk' && mute}
        </ActBody>
        {result && tall && <Cheer key={`${result.fixed}`} a={a} result={result} means={meaningOf(a)} past={past} run={i - results.slice(0, i + 1).findLastIndex((r) => !r?.ok)} onNext={next} onFlag={() => setFlag(i)} />}
        {result && !tall && <Feedback fresh={!past} a={a} result={result} means={meaningOf(a)} label={past ? (i + 1 === idx ? 'Seguir' : 'Siguiente') : i + 1 >= total && !spare ? 'Ver resultado' : 'Siguiente'} onNext={next} onFlag={() => setFlag(i)} />}
      </RomajiOn>
    )
  }

  return (
    <div className={`quiz ${ending ? '' : 'as-reel'} ${tall ? 'tall' : ''} ${ending && !jlptLevel ? 'sunny' : ''}`} style={ending ? undefined : tall ? { ...back, '--trama': back.backgroundImage } as CSSProperties : back}>
      <header ref={head} className={`quiz-head ${ending ? 'ending' : ''}`}>
        <button className="icon-btn" onClick={ending ? onExit : exit} aria-label="Salir">✕</button>
        <div className="bar"><div style={{ width: `${(plan.topics ? placementBar(plan.topics, ending ? total : idx) : idx / total) * 100}%` }} /></div>
        <span className="muted">{note === null ? view + 1 : view}{!spec.placement && `/${total}`}</span>
      </header>
      {spec.duel && !ending && <DuelBar id={spec.duel} hits={score} answered={results.filter(Boolean).length} total={total} />}
      <ExamHelp value={!!spec.exam}>
        <Pager tall={tall} view={here} pages={pages} paused={!!pause || flag !== null} canPrev={here > 0 && !ending} canNext={(note !== null || !!results[view]) && !ending} onMove={(dir) => (dir > 0 ? next() : prev())} render={page} />
      </ExamHelp>
      {flag !== null && <ReportSheet onPick={(kind) => report(flag, kind)} onClose={closeFlag} />}
      {leaving && <SaveAsk spec={spec} done={results.filter(Boolean).length} total={total} onCancel={() => setLeaving(false)} onExit={onExit} />}
      {pause && <Gambare tall={tall} scene={pause.scene} onClose={resume} />}
      {after.at >= 0 && <AfterTest key={after.at} step={after.steps[after.at]} onClose={leave} onRate={rate} onRoute={onRoute} />}
      {waiting !== null && <Join onDone={() => { dropTest(); setWaiting(null); finish(waiting) }} onCancel={() => { dropTest(); onCancel() }} />}
      {ending && jlptLevel && jlptScore(jlptLevel, parts.current).pass && <JlptParty />}
      {sharing && spec.exam && <ShareExam result={shareOf(spec.exam)} onClose={closeShare} />}
    </div>
  )
}

/** Lo que significa la pregunta: su traducción o la que se podía pedir con el botón de traducir */
const meaningOf = (a: Activity): Meaning[] => a.means ?? (a.kind === 'choice' && a.hint ? [{ es: a.hint }] : [])

/** Lo más pequeño que puede ser el titular, en px, y hasta dónde baja antes de encoger los dibujos */
const ASK_MIN = 22, ASK_GOOD = 28
/** El hueco de una actividad. Como en los Reels, el titular va lo más grande que quepa sin deslizar; si no basta, encogen los dibujos (--sq) */
function ActBody({ past, fit, children }: { past: boolean; /** Aún sin responder: después ya no cambia de tamaño */ fit: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), on = useRef(fit)
  on.current = fit
  useLayoutEffect(() => {
    const el = box.current!
    const run = () => {
      const h2 = el.querySelector<HTMLElement>('.act-label')
      if (!on.current || !el.clientHeight || !h2) return
      el.style.removeProperty('--ask'); el.style.removeProperty('--sq'); el.style.removeProperty('--gap')
      const over = () => el.scrollHeight > el.clientHeight + 1 || h2.scrollWidth > h2.clientWidth + 1
      let size = parseFloat(getComputedStyle(h2).fontSize)
      const shrink = (min: number) => { while (over() && size > min) el.style.setProperty('--ask', `${size = Math.max(min, size - 2)}px`) }
      // Lo primero que cede es el hueco entre la pregunta y las respuestas
      for (let g = 56; over() && g >= 24; g -= 8) el.style.setProperty('--gap', `min(var(--gap-max), ${g}px)`)
      shrink(ASK_GOOD)
      for (let q = .92; over() && q > .6; q -= .08) el.style.setProperty('--sq', q.toFixed(2))
      shrink(ASK_MIN)
    }
    const watch = new ResizeObserver(run)
    watch.observe(el)
    // Un dibujo que llega tarde cambia lo que ocupa
    el.addEventListener('load', run, true)
    let live = true
    document.fonts?.ready.then(() => live && run())
    return () => { live = false; watch.disconnect(); el.removeEventListener('load', run, true) }
  }, [])
  return <div ref={box} className={`quiz-body ${past ? 'is-reviewing' : ''}`}>{children}</div>
}

/** Sección y titular, centrados. En un minijuego el titular es su instrucción en japonés, y debajo queda lo que hay que hacer */
function ActHead({ a, scope, result }: { a: Activity; scope: string; result: Result | null }) {
  const over = a.kind === 'choice' && a.section ? <Ja text={a.section.title} /> : quizSection(a, scope)
  return (
    <>
      {over && <p className="quiz-over">{over}</p>}
      {a.kind === 'game' && !a.list ? <>
        <h2 className="act-label" lang="ja"><Words text={a.prompt} revealed={!!result} ctx={{ jp: a.prompt, es: a.means?.[0].es ?? '' }} />{a.refs[0]?.src !== 'kana' && <button className="mini-play" onClick={() => speak(a.prompt)} aria-label="Escuchar"><Icon name="audio" size={20} /></button>}</h2>
        <p className="context">{a.label}</p>
      </> : <h2 className="act-label">{a.kind === 'game' ? <GameTitle a={a} /> : <Es text={quizTitle(a).title} />}</h2>}
    </>
  )
}

/** Lo que significa la pregunta y cómo se lee. `said`: lo que ya dice la explicación, que suele llevar la traducción: no se repite */
function useMeaning(a: Activity, means: Meaning[], said: string) {
  const rest = means.filter((m) => ![`«${m.es}`, `(${m.es}`, ...(m.es.length > 20 ? [m.es] : [])].some((x) => said.includes(x)))
  const sense = !rest.length ? '' : rest.length > 1
    ? rest.map((m) => (m.jp ? `«${m.jp}» = «${m.es}»` : `«${m.es}»`)).join(' · ')
    : rest[0].jp ? `«${rest[0].jp}» significa «${rest[0].es}»` : `Significa: «${rest[0].es}»`
  // Cómo se lee, siempre: sin rōmaji debajo de las palabras, al lado de lo japonés
  const under = useContext(RomajiOn), ro = (text: string) => (under ? text : withRomaji(text)), reading = !under && readingOf(a, `${said} ${sense}`)
  const meaning = (sense || reading) && <>{sense && <p className="meaning"><Ja text={ro(sense)} /></p>}{reading && <p className="meaning"><Ja text={reading} /></p>}</>
  return { ro, meaning }
}

/**
 * En la Ruta, al responder, lo mismo que en los Reels (MiniPill.tsx): se ve un momento la corrección y el espíritu ocupa el sitio de la pregunta, con la explicación y, si se ha fallado, la banderita. Al acabar su animación pasa solo a la siguiente.
 * `past`: se está volviendo a ver. `big`: cierra otras RUN seguidas, con otra música.
 */
function Cheer({ a, result, means, past, run, onNext, onFlag }: { a: Activity; result: Result; means: Meaning[]; past: boolean; /** Aciertos seguidos en este test, contando este */ run: number; onNext: () => void; onFlag: () => void }) {
  const active = usePageActive(), big = result.ok && run > 0 && run % RUN === 0
  const [{ scene, title }] = useState(() => ({ scene: reelScene(result.ok, big), title: pick(result.ok ? PRAISE : CHEER) }))
  const [done, setDone] = useState(past)
  const box = useRef<HTMLElement>(null), go = useRef(onNext)
  go.current = onNext
  useEffect(() => {
    void loadScene(scene)
    if (done) return
    // Lo corregido tiene que verse, aunque al responder aparezca algo más en la pregunta
    const body = box.current!.parentElement!.querySelector<HTMLElement>('.quiz-body')
    const marks = body?.querySelectorAll('.options .correct, .options .wrong'), low = marks?.length ? Math.max(...[...marks].map((x) => x.getBoundingClientRect().bottom)) - body!.getBoundingClientRect().bottom + 16 : 0
    if (low > 0) body!.scrollBy({ top: low, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    // Donde hay que mirar cómo era, más tiempo
    const long = a.kind !== 'choice' && a.kind !== 'talk' && a.kind !== 'manga' && a.kind !== 'comic'
    const t = setTimeout(() => { hideWordTip(); setDone(true) }, (long ? SHOWN_GAME : SHOWN)[result.ok ? 'ok' : 'bad'])
    return () => clearTimeout(t)
  }, [])
  const why = result.note ?? a.explanation?.replace(/ Repasa: .*$/, '') ?? '', said = result.remind?.join(' ') ?? `${result.picked ?? ''} ${why}`
  const { ro, meaning } = useMeaning(a, means, said)
  // Con una explicación larga espera algo más, para que dé tiempo a leerla
  const ms = Math.max(sceneMs(scene), Math.min(14000, said.length * 45))
  useEffect(() => {
    if (!done || !active || past) return
    let t = 0
    // Con una ventana o la ayuda de una palabra delante, o el dedo puesto, espera
    const next = () => { if (touching || document.querySelector('[aria-modal=true], .modal, .word-tip')) t = window.setTimeout(next, 700); else go.current() }
    let touching = false
    const down = () => { touching = true }, up = (e: TouchEvent) => { touching = e.touches.length > 0 }
    addEventListener('touchstart', down, { passive: true }); addEventListener('touchend', up); addEventListener('touchcancel', up)
    t = window.setTimeout(next, ms)
    return () => { clearTimeout(t); removeEventListener('touchstart', down); removeEventListener('touchend', up); removeEventListener('touchcancel', up) }
  }, [done, active, past])
  return (
    <section ref={box} className={`cheer mini-pill full ${done ? 'done' : ''}`} aria-label="Resultado de la pregunta">
      <div className="pill-end" role="status">
        {done && <>
          <Animo scene={scene} loops={3} score={!past} mute={past} big={big} quiet={!active} />
          <div className="pill-says">
            <h2>{result.fixed ? '¡Correcto!' : title}</h2>
            {result.remind ? <ul className="remind-list">{result.remind.map((r, i) => <li key={i}><Ja text={ro(r)} /></li>)}</ul> : <>
              {!result.ok && result.picked && <p><Ja text={ro(result.picked)} /></p>}
              {why && <p><Ja text={ro(why)} />{!result.ok && !!result.missed && ' Lo tienes en Repaso.'}</p>}
            </>}
            {meaning}
            {!result.ok && <FlagButton onClick={onFlag} />}
          </div>
        </>}
      </div>
      {done && <SwipeUp />}
    </section>
  )
}

function Feedback({ a, result, means, label, fresh, onNext, onFlag }: { /** Es la pregunta en curso, no una ya pasada */ fresh: boolean; a: Activity; result: Result; means: Meaning[]; label: string; onNext: () => void; onFlag: () => void }) {
  const active = usePageActive()
  const btn = useRef<HTMLButtonElement>(null), box = useRef<HTMLElement>(null)
  // La pregunta se aparta justo lo que ocupa el mensaje (quiz-reel.css)
  useLayoutEffect(() => {
    const el = box.current!, pane = el.parentElement!
    const watch = new ResizeObserver(() => pane.style.setProperty('--said', `${el.offsetHeight}px`))
    watch.observe(el)
    // Recién respondida, lo corregido no puede quedar debajo del mensaje. La conversación y la canción se colocan solas
    const t = fresh ? setTimeout(() => {
      const body = pane.querySelector<HTMLElement>('.quiz-body')!, seen = body.querySelector('.options:not(.match-cards), .match-pics') ?? body.lastElementChild!
      const low = seen.getBoundingClientRect().bottom - (body.getBoundingClientRect().bottom - el.offsetHeight - 16)
      if (low > 0 && !body.querySelector('.talk, .lyrics')) body.scrollBy({ top: low, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }, 280) : 0
    return () => { clearTimeout(t); watch.disconnect(); pane.style.removeProperty('--said') }
  }, [])
  useEffect(() => { if (active) btn.current?.focus({ preventScroll: true }) }, [active])
  const said = result.remind?.join(' ') ?? (result.ok ? result.note ?? '' : `${result.picked ?? ''} ${result.explanation ?? ''}`)
  const { ro, meaning } = useMeaning(a, means, said)
  const flag = !result.ok && <FlagButton onClick={onFlag} />
  return (
    <footer ref={box} className={`feedback ${result.remind ? 'remind' : result.ok ? 'ok' : 'bad'}`}>
      {result.remind ? (
        <div>
          <strong>¡Recuerda!</strong>
          <ul className="remind-list">{result.remind.map((r, i) => <li key={i}><Ja text={ro(r)} /></li>)}</ul>
          {meaning}
          {flag}
        </div>
      ) : <div>
        <strong>{result.ok ? '¡Correcto!' : 'No es correcto'}</strong>
        {!result.ok && result.picked && <p className="why"><Ja text={ro(result.picked)} /></p>}
        {!result.ok && result.explanation && <p><Ja text={ro(result.explanation)} /></p>}
        {result.ok && result.note && <p className="note"><Ja text={ro(result.note)} /></p>}
        {meaning}
        {flag}
      </div>}
      <button ref={btn} className="btn primary" onClick={onNext}>{label}</button>
    </footer>
  )
}

export type ActProps<K> = { a: K; result: Result | null; onAnswer: (ok: boolean, refs: ItemRef[], explanation?: string, picked?: string, remind?: string[], extra?: Extra) => void }

/** Sello que «cae» sobre la opción validada. */
export const Stamp = ({ ok }: { ok: boolean }) => <span className={`stamp ${ok ? 'stamp-ok' : 'stamp-bad'}`} aria-hidden><span>{ok ? '✓' : '✗'}</span></span>

/** Lo que se ve la card seleccionada antes de comprobar la respuesta */
export const SELECT_MS = 300
function ChoiceAct({ a, result, mute, onAnswer }: ActProps<Extract<Activity, { kind: 'choice' }>> & { /** «No puedo escuchar», bajo los botones */ mute?: ReactNode }) {
  const active = usePageActive()
  const auto = active && !result
  const [picked, setPicked] = useState<number | null>(result?.pick ?? null)
  const rec = a.rec && JLPT_AUDIO[a.rec.id] ? a.rec : undefined
  const here = useRef(false)
  useEffect(() => { here.current = active; return () => { here.current = false } }, [active])
  const play = (slow = false) => {
    const read = () => (a.lines ? speakLines(a.lines, slow ? .55 : undefined) : speak(a.speak!, slow ? .55 : undefined))
    if (!rec) { read(); return }
    // Sin la grabación, lo lee la voz del dispositivo. Si es que el navegador no deja sonar sin un toque, o se ha parado, no.
    playParts(`jlpt/${rec.id}`, jlptParts(rec), recordedRate(slow)).catch((e) => { if (here.current && !['NotAllowedError', 'AbortError'].includes(e?.name)) read() })
  }
  useEffect(() => {
    if (!auto || !a.speak || !getSettings().autoSpeak) return
    const t = setTimeout(() => play(), 250)
    return () => clearTimeout(t)
  }, [a, auto])
  // Un diálogo es largo: que no siga sonando al pasar de pregunta o salir.
  useEffect(() => (a.lines && active ? () => { stopSpeaking(); stopClip() } : undefined), [a, active])
  const [showHint, setShowHint] = useState(false)
  const canMark = markable(a.refs, a.prompt, a.promptLang)
  const ctx = contextOf(a)
  /** Palabra arriba y cuatro cards con ilustración y nombre en español */
  const named = !!a.options[0].caption, { whole: titled } = quizTitle(a)
  const whole = !!a.clip || a.refs[0]?.src === 'conj' || a.prompt.includes('[')
  /** Frase con hueco: hasta responder, la voz se salta la palabra que falta */
  const gapped = a.prompt.includes('[')
  const checking = useRef(false)
  const choose = (o: ChoiceOption, i: number) => {
    if (result || checking.current) return
    setPicked(i)
    checking.current = true
    setTimeout(() => {
      checking.current = false
      if (a.speak && !rec) countVoiceTip()
      onAnswer(o.correct, a.refs, a.explanation, o.correct ? undefined : o.why, undefined, { pick: i })
    }, SELECT_MS)
  }
  return (
    <>
      {a.speak && (
        <Listen of={[a.lines ?? a.speak, rec && `jlpt/${rec.id}`]} onPlay={() => play()} onSlow={() => play(true)}>{!result && <>{mute}<NoSound /></>}</Listen>
      )}
      {a.clip && <ClipPlayer clip={a.clip} done={!!result}>{mute}</ClipPlayer>}
      {a.speak && !result && !rec && <VoiceTip />}
      {a.panel && <figure className="panel-fig"><img src={a.panel.src} alt={a.panel.alt} /></figure>}
      {a.passage && !a.speak && <div className="passage"><Markdown text={a.passage} tappable={result ? 'revealed' : 'hidden'} /></div>}
      {a.images && <Panels images={a.images} focus={a.focus} small={smallPic(a)} />}
      {named ? (
        <div className="word-line">
          <button className="play" onClick={() => speak(a.prompt)} aria-label="Escuchar"><Icon name="audio" size={28} /></button>
          <span>{canMark ? <Words text={a.prompt} revealed={!!result} ctx={ctx} /> : <Ja text={a.prompt} />}</span>
        </div>
      ) : a.prompt && !titled && (!a.hidePrompt || result) && (
        <div className={`prompt ${a.promptLang === 'ja' ? 'prompt-ja' : ''} ${a.prompt.length <= 2 ? 'prompt-big' : ''}`}>
          {canMark ? <Words text={a.prompt} blank={result ? undefined : ''} revealed={!!result} ctx={ctx} /> : a.promptLang === 'ja' ? <Ja text={a.prompt} blank={result ? undefined : ''} /> : a.prompt}
          {a.promptLang === 'ja' && !a.speak && !a.clip && !a.muted && (!!result || !gapped || gapParts(a.prompt).length > 0) && <button className="mini-play" onClick={() => (gapped && !result ? speakGap : speak)(a.prompt)} aria-label="Escuchar"><Icon name="audio" size={22} /></button>}
        </div>
      )}
      {a.context && <p className="context">{a.context}</p>}
      {a.hint && !result && <TranslateBtn on={showHint} onToggle={() => setShowHint(!showHint)} />}
      {a.hint && showHint && <p className="context">{a.hint}</p>}
      {!named && <p className="answers-label">Elige la respuesta</p>}
      <div className={`options ${named ? `named ${result ? 'done ' : ''}` : ''}${a.hideOptions && !result ? 'grid4 grid3' : a.options[0].img ? 'pics' : a.options.every((o) => o.text.length <= 3) ? 'grid4' : inPairs(a) ? 'two' : ''}`}>
        {a.options.map((o, i) => {
          const good = o.correct || (!!result?.fixed && picked === i)
          const cls = result ? (good ? 'correct' : picked === i ? 'wrong' : 'dim') : picked === i ? 'selected' : ''
          return (
            <button key={i} className={`card ${cls}`} onClick={() => choose(o, i)}>
              {a.hideOptions && !result ? i + 1 : o.img ? <Pic id={o.img} /> : result && markable(a.refs, o.text, o.lang) ? <Words text={o.text} revealed knownOnly={!o.correct} ctx={o.correct ? ctx : undefined} /> : <Txt text={o.text} lang={o.lang} whole={whole} />}
              {o.caption && <span className="pic-name">{o.caption}</span>}
              {o.img && result && <span className={`pic-name ${o.caption ? 'pic-ja' : ''}`}><Txt text={o.text} lang={o.lang} /></span>}
              {result && (picked === i || (o.correct && !result.ok)) && <Stamp ok={good} />}
            </button>
          )
        })}
      </div>
      {/* La transcripción del diálogo sale al responder, debajo de las opciones */}
      {a.passage && a.speak && result && <div className="passage transcript"><Markdown text={a.passage} tappable="revealed" /></div>}
    </>
  )
}

function PairsAct({ a, result, onAnswer }: ActProps<Extract<Activity, { kind: 'pairs' }>>) {
  const left = useMemo(() => shuffle(a.pairs.map((p, i) => ({ ...p, i }))), [a])
  const right = useMemo(() => shuffle(a.pairs.map((p, i) => ({ ...p, i }))), [a])
  const [selL, setSelL] = useState<number | null>(null)
  const [selR, setSelR] = useState<number | null>(null)
  const [matched, setMatched] = useState<Set<number>>(() => (result ? new Set(a.pairs.map((_, i) => i)) : new Set()))
  const [wrong, setWrong] = useState<{ l: number; r: number } | null>(null)
  const failed = useRef<Set<number>>(new Set())

  useEffect(() => {
    if (selL === null || selR === null) return
    if (selL === selR) {
      const m = new Set(matched).add(selL)
      setMatched(m)
      if (a.pairs[selL].leftLang === 'ja') speak(a.pairs[selL].left)
      else if (a.pairs[selL].rightLang === 'ja') speak(a.pairs[selL].right)
      setSelL(null); setSelR(null)
      if (m.size === a.pairs.length) {
        const f = [...failed.current]
        const ok = f.length === 0
        // Las parejas se terminan siempre bien: si hubo fallos, tono de «¡Recuerda!» (pero cuentan para Repaso).
        onAnswer(ok, ok ? [] : f.map((i) => a.pairs[i].ref), undefined, undefined, ok ? undefined : f.map((i) => a.pairs[i].note))
      }
    } else {
      failed.current.add(selL); failed.current.add(selR)
      setWrong({ l: selL, r: selR })
      setTimeout(() => { setWrong(null); setSelL(null); setSelR(null) }, 600)
    }
  }, [selL, selR])

  const cell = (side: 'l' | 'r', p: (typeof left)[number]) => {
    const sel = side === 'l' ? selL : selR
    const isMatched = matched.has(p.i)
    const isWrong = wrong && (side === 'l' ? wrong.l : wrong.r) === p.i
    const text = side === 'l' ? p.left : p.right
    const lang = side === 'l' ? p.leftLang : p.rightLang
    return (
      <button key={side + p.i} disabled={isMatched && !result}
        className={`card pair ${sel === p.i ? 'selected' : ''} ${isMatched ? 'matched' : ''} ${isWrong ? 'wrong shake' : ''}`}
        aria-pressed={sel === p.i}
        onClick={() => { if (!result && !wrong) (side === 'l' ? setSelL : setSelR)(sel === p.i ? null : p.i) }}>
        {result && markable(a.refs, text, lang) ? <Words text={text} revealed ctx={lang === 'ja' ? { jp: text, es: side === 'l' ? p.right : p.left } : undefined} /> : <Txt text={text} lang={lang} />}
      </button>
    )
  }
  return (
    <div className="pairs">
      <div className="col">{left.map((p) => cell('l', p))}</div>
      <div className="col">{right.map((p) => cell('r', p))}</div>
    </div>
  )
}

const stripAccents = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const normEs = (s: string) =>
  stripAccents(s.toLowerCase()).replace(/\(.*?\)/g, '').replace(/[¿?¡!.,;:«»"']/g, '').replace(/^(el|la|los|las|un|una|unos|unas)\s+/, '').replace(/\s+/g, ' ').trim()
const normJa = (s: string) => wanakana.toHiragana(toKana(s).replace(/[\s。、！？!?.,〜~]/g, ''), { passRomaji: false })

function WriteAct({ a, result, onAnswer }: ActProps<Extract<Activity, { kind: 'write' }>>) {
  const active = usePageActive()
  const [val, setVal] = useState(result?.val ?? '')
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || result || !active) return
    el.focus({ preventScroll: true })
  }, [a, active])
  const canMark = markable(a.refs, a.prompt, a.promptLang)
  const convert = a.answerLang === 'ja' && getSettings().romajiInput
  const check = () => {
    if (result || !val.trim()) return
    let ok: boolean
    let note: string | undefined
    if (a.answerLang === 'es') {
      const v = normEs(val)
      ok = a.answers.some((x) => normEs(x) === v || (normEs(x).length > 4 && v.length > 3 && normEs(x).includes(v)))
      if (!ok && /^\d+$/.test(val.trim())) ok = a.answers.some((x) => normEs(x) === normEs(numToEs(+val.trim())))
    } else if (a.answerLang === 'romaji') {
      const hit = a.reads ? sameReading(val, a.reads) : null
      if (hit?.short.length) note = `Se lee «${a.shown}»: la ${hit.short.map((x) => `«${x}»`).join(' y la ')} ${hit.short.length > 1 ? 'son largas' : 'es larga'}. En japonés, alargar una vocal puede cambiar el significado.`
      ok = a.reads ? !!hit : a.answers.some((x) => x.toLowerCase() === val.trim().toLowerCase())
    } else if (a.script) {
      const bare = (x: string) => x.replace(/[\s。、？]/g, '')
      ok = a.answers.some((x) => bare(x) === bare(convert ? typeKana(val, a.script) : val))
    } else {
      const v = normJa(convert ? wanakana.toKana(val) : val)
      const hit = (list: string[]) => list.some((x) => sameJa(v, normJa(x)) || x.replace(/\s/g, '') === val.replace(/\s/g, ''))
      ok = hit(a.answers)
      if (!ok && /^\d+$/.test(val.trim())) ok = a.answers.some((x) => numToJa(+val.trim()).includes(normJa(x)))
      // Otra palabra que también es correcta (p. ej. «noche»: 晩 ばん / 夜 よる)
      if (!ok) { const alt = a.alts?.find((x) => hit(x.answers)); if (alt) { ok = true; note = alt.note } }
    }
    onAnswer(ok, a.refs, a.explanation, ok ? undefined : `Has escrito «${val}». La respuesta correcta es «${a.shown}».`, undefined, { val, note })
  }
  return (
    <>
      {a.images && <Panels images={a.images} focus={a.focus} small={smallPic(a)} />}
      {a.prompt && <div className={`prompt ${a.promptLang === 'ja' ? 'prompt-ja' : ''} ${a.prompt.length <= 2 ? 'prompt-big' : ''}`}>
        {canMark ? <Words text={a.prompt} blank={result ? undefined : ''} revealed={!!result} ctx={contextOf(a)} /> : a.promptLang === 'ja' ? <Ja text={a.prompt} blank="" /> : a.prompt}
      </div>}
      {a.base && <p className="context base-word"><Ja text={a.base} /> → ?</p>}
      {a.context && <p className="context">{a.context.includes('{') ? <Ja text={a.context} /> : a.context}</p>}
      <p className="answers-label">Tu respuesta</p>
      <form className="write" onSubmit={(e) => { e.preventDefault(); check() }}>
        <input ref={ref} value={val} onChange={(e) => setVal(convert ? typeKana(e.target.value, a.script, true) : e.target.value)} disabled={!!result}
          lang={a.answerLang === 'ja' ? 'ja' : 'es'} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
          placeholder={a.answerLang === 'ja' ? (getSettings().romajiInput ? 'Escribe en rōmaji o kana…' : 'Escribe en kana…') : a.answerLang === 'romaji' ? 'Escribe en rōmaji…' : 'Escribe en español…'} />
        {result && <Stamp ok={result.ok} />}
        {!result && <div className="quiz-action"><button className="btn primary" type="submit" disabled={!val.trim()}>Comprobar</button></div>}
      </form>
      {result && <p className="answer-shown">Respuesta: {markable(a.refs, a.shown, a.answerLang) ? <Words text={a.shown} revealed /> : <Ja text={a.shown} />}</p>}
    </>
  )
}
