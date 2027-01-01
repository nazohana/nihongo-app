import { ContinueIn } from '../components/Continue'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { StartQuiz } from '../App'
import { Badge, Header, Icon } from '../components/ui'
import { SwipeRow } from '../components/SwipeRow'
import { showSnack } from '../components/Snackbar'
import { clearReviewAdded, markLearned, REVIEW_HITS, reviewAdded, subscribe, refKey, toggleMark, useStore, type ReviewEntry } from '../lib/store'
import { testLength } from '../lib/pace'
import { buildReviewTest, ITEM_BY_ID, VOCAB_BY_ID, KANA_BY_ID, KANJI_BY_ID } from '../lib/engine'
import { describeJlpt, jlptSkill } from '../lib/jlpt'
import { Ja, fillBlank, blankOf, toPlain } from '../lib/furigana'
import { formTitle } from '../lib/conjugate'
import { modelOf } from '../lib/words'
import { describeScene } from '../lib/visual'
import { describeText } from '../lib/comprehension'
import type { ItemRef } from '../lib/types'
import './review.css'

function describe(r: ItemRef): { jp: string; es: string; kind: string } {
  if (r.src === 'grammar') { const it = ITEM_BY_ID.get(r.id); return { jp: it ? fillBlank(it.jp, blankOf(it.jp) ?? '') : r.id, es: it?.es ?? '', kind: 'Gramática' } }
  if (r.src === 'conj') return { jp: modelOf(r), es: `${formTitle(r.form)} de ${toPlain(r.base)} (${r.es})`, kind: 'Conjugación' }
  if (r.src === 'vocab') { const v = VOCAB_BY_ID.get(r.id); return { jp: v?.jp ?? r.id, es: v?.es ?? '', kind: 'Vocabulario' } }
  if (r.src === 'word') return { jp: r.jp, es: r.es || (r.ctx ? `En: ${toPlain(r.ctx.jp)}` : ''), kind: 'Vocabulario' }
  if (r.src === 'kana') { const k = KANA_BY_ID.get(r.id); return { jp: r.id, es: k?.r.split('/')[0] ?? '', kind: 'Kana' } }
  if (r.src === 'jlpt') return describeJlpt(r.id)
  if (r.src === 'text') return describeText(r.id)
  if (r.src === 'scene') return { ...describeScene(r.id), kind: 'Ilustración' }
  const k = KANJI_BY_ID.get(r.id); return { jp: r.id, es: k?.es ?? '', kind: 'Kanji' }
}

/** Aviso al marcar como aprendida, con el nombre y el género de cada tipo. */
const LEARNED: Record<string, [string, string]> = {
  Vocabulario: ['La palabra', 'aprendida'], Conjugación: ['La forma', 'aprendida'], Gramática: ['La frase', 'aprendida'], Kana: ['El kana', 'aprendido'], Kanji: ['El kanji', 'aprendido'],
}

type Group = 'vocabulario' | 'gramatica' | 'alfabeto'
/** Las viñetas, las preguntas sobre un texto y la lectura y escucha del JLPT van con la gramática. */
const groupOf = (r: ItemRef): Group => (r.src === 'kana' || r.src === 'kanji' ? 'alfabeto' : r.src === 'grammar' || (r.src === 'jlpt' && jlptSkill(r.id) !== 'vocab') || r.src === 'conj' || r.src === 'scene' || r.src === 'text' ? 'gramatica' : 'vocabulario')
const GROUPS: { id: Group; label: string }[] = [
  { id: 'vocabulario', label: 'Vocabulario' },
  { id: 'gramatica', label: 'Gramática' },
  { id: 'alfabeto', label: 'Alfabeto' },
]

/** Por qué está en Repaso. Algo guardado a mano que también se ha fallado sale en los dos. */
type Origin = 'errores' | 'guardadas'
const ORIGINS: { id: Origin; label: string; has: (e: ReviewEntry) => boolean }[] = [
  { id: 'errores', label: 'Errores', has: (e) => e.fails > 0 || !e.marked },
  { id: 'guardadas', label: 'Guardadas', has: (e) => !!e.marked },
]

/** Mitad lo más fallado y mitad lo más reciente, para que lo recién marcado también salga. */
function pickForReview(entries: ReviewEntry[], n = 30): ReviewEntry[] {
  const worst = entries.slice(0, n / 2)
  const recent = entries.filter((e) => !worst.includes(e)).sort((a, b) => b.last - a.last)
  return [...worst, ...recent].slice(0, n)
}

/** Entrada a Repaso desde Perfil. */
export function ReviewBanner({ onOpen }: { onOpen: () => void }) {
  const n = useStore((s) => Object.keys(s.review).length)
  return (
    <button className="review-banner" onClick={onOpen}>
      <Icon name="repaso" size={64} />
      <span className="review-banner-text"><b>{n ? '¡Repasa tus errores!' : 'Repaso al día'}</b><span>{n ? `Tienes ${n} ${n === 1 ? 'actividad' : 'actividades'} por repasar` : 'No tienes nada pendiente'}</span></span>
      <span className="review-banner-go" aria-hidden>›</span>
    </button>
  )
}

/** Lo que dura la animación de `.review-chip.is-new` (review.css) */
const ADDED_MS = 1300
/** Verdadero un momento cuando se añade algo a Repaso. Si algo tapa el icono (un test, una ventana), espera a que se vea. */
function useAdded(chip: { current: HTMLElement | null }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (on) { const t = setTimeout(() => setOn(false), ADDED_MS); return () => clearTimeout(t) }
    let timer: ReturnType<typeof setInterval> | undefined
    const stop = () => { clearInterval(timer); timer = undefined }
    const look = () => {
      if (!reviewAdded()) return stop()
      const r = chip.current?.getBoundingClientRect()
      if (document.hidden || !r || !chip.current!.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) return
      stop(); clearReviewAdded(); setOn(true)
    }
    const wait = () => { if (!timer && reviewAdded()) timer = setInterval(look, 300) }
    wait()
    const off = subscribe(wait)
    return () => { off(); stop() }
  }, [on])
  return on
}

/** Repaso en la barra superior, junto a la llama, con el total pendiente en un globo rojo. Al añadir algo, las flechas dan una vuelta alrededor del libro y el globo bota. */
export function ReviewChip({ onClick }: { onClick: () => void }) {
  const n = useStore((s) => Object.keys(s.review).length)
  const chip = useRef<HTMLButtonElement>(null), added = useAdded(chip)
  return (
    <button ref={chip} className={`review-chip ${added ? 'is-new' : ''}`} onClick={onClick} aria-label={`Repaso: ${n ? `${n} por repasar` : 'nada pendiente'}. Abrir`}>
      <span className="review-ico"><Icon name="repaso-flechas" size={34} /><Icon name="repaso-libro" size={34} />{n > 0 && <Badge n={n} />}</span>
    </button>
  )
}

/** Ya se ha enseñado en este dispositivo que las filas se deslizan */
const SWIPE_SEEN = 'nihongo-repaso-deslizar'
const swipeSeen = () => { try { return !!localStorage.getItem(SWIPE_SEEN) } catch { return true } }

/** Todo lo pendiente, con dos filtros que se combinan: por grupo y por origen. Al entrar están todos marcados. */
export function ReviewView({ start, onBack }: { start: StartQuiz; onBack: () => void }) {
  const review = useStore((s) => s.review)
  const [groups, setGroups] = useState<Group[]>(() => GROUPS.map((g) => g.id))
  const toggle = (id: Group) => { setOpen(null); setGroups((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])) }
  const [origins, setOrigins] = useState<Origin[]>(() => ORIGINS.map((o) => o.id))
  const toggleOrigin = (id: Origin) => { setOpen(null); setOrigins((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])) }
  const [open, setOpen] = useState<{ key: string; side: 'left' | 'right' } | null>(null)
  const setOpenRow = useCallback((key: string, side: 'left' | 'right' | null) => setOpen((o) => (side ? { key, side } : o?.key === key ? null : o)), [])
  const [demo, setDemo] = useState(() => !swipeSeen())
  const endDemo = useCallback(() => { setDemo(false); try { localStorage.setItem(SWIPE_SEEN, '1') } catch { /* se verá otra vez */ } }, [])
  // La pantalla de la que se viene no siempre tiene cabecera que la devuelva arriba
  useEffect(() => () => document.querySelector('.content:not([hidden])')?.scrollTo(0, 0), [])
  const learn = (e: ReviewEntry) => {
    const d = describe(e.ref), [name, done] = LEARNED[d.kind] ?? ['La actividad', 'aprendida']
    setOpen(null)
    const undo = markLearned(e.ref)
    showSnack({ text: <>{name} «<Ja text={d.jp} />» ha sido {done}</>, action: 'Deshacer', onAction: undo })
  }
  const all = Object.values(review).sort((a, b) => b.fails - a.fails || b.last - a.last)
  const from = ORIGINS.filter((o) => origins.includes(o.id))
  const entries = all.filter((e) => groups.includes(groupOf(e.ref)) && from.some((o) => o.has(e)))
  const on = GROUPS.filter((g) => groups.includes(g.id))
  const allGroups = on.length === GROUPS.length, allOrigins = from.length === ORIGINS.length
  const every = allGroups && allOrigins
  /** «vocabulario y alfabeto», «errores» o «guardadas de gramática» */
  const names = [...(allOrigins ? [] : [from.map((o) => o.label.toLowerCase()).join(' y ')]), ...(allGroups ? [] : [on.map((g) => g.label.toLowerCase()).join(' y ')])].join(' de ')
  const scope = ['repaso', ...(allGroups ? [] : on.map((g) => g.id)), ...(allOrigins ? [] : from.map((o) => o.id))].join('-')
  const begin = () =>
    start({ title: every ? 'Repaso' : `Repaso de ${names}`, scope, activities: buildReviewTest(pickForReview(entries).map((e) => e.ref), testLength()), completes: [], review: true })
  return (
    <div className="page">
      <Header title="Repaso" jp="ふくしゅう" onBack={onBack} />
      <ContinueIn start={start} has={(key) => key.startsWith('repaso')} img="./covers/gato-libreta.webp" />
      {all.length === 0 ? (
        <div className="empty">
          <div className="big-emoji"><Icon name="trofeo" size={96} /></div>
          <p>No tienes nada pendiente. Aquí aparecerán las actividades que falles y las palabras que marques al tocarlas en un enunciado.</p>
        </div>
      ) : (
        <>
          <div className="review-filters" role="group" aria-label="Qué repasar">
            {GROUPS.map((g) => (
              <button key={g.id} className="review-filter" aria-pressed={groups.includes(g.id)} onClick={() => toggle(g.id)}>
                <span>{g.label}</span> <small>{all.filter((e) => groupOf(e.ref) === g.id).length}</small>
              </button>
            ))}
          </div>
          <div className="review-filters by-origin" role="group" aria-label="Errores o guardadas">
            {ORIGINS.map((o) => (
              <button key={o.id} className="review-filter" aria-pressed={origins.includes(o.id)} onClick={() => toggleOrigin(o.id)}>
                <span>{o.label}</span> <small>{all.filter(o.has).length}</small>
              </button>
            ))}
          </div>
          {entries.length === 0 ? (
            <p className="muted review-none">{on.length && from.length ? 'No tienes nada pendiente con estos filtros.' : 'Elige arriba qué quieres repasar.'}</p>
          ) : (
            <>
              <p className="muted">Cada elemento sale de la lista cuando lo aciertas {REVIEW_HITS} veces seguidas en Repaso. Si ya te lo sabes, desliza su fila hacia un lado y márcalo como aprendido.</p>
              <button className="btn primary wide" onClick={begin}>{every ? 'Repasar todo' : `Repasar ${names}`} (hasta {testLength()} actividades)</button>
              <div className="list review-list">
                {entries.map((e, i) => {
                  const d = describe(e.ref)
                  const key = refKey(e.ref)
                  return (
                    <SwipeRow key={key} open={open?.key === key ? open.side : null} onOpen={(s) => setOpenRow(key, s)} onAction={() => learn(e)} demo={demo && i === 0 ? endDemo : undefined} action={<><span aria-hidden>✓</span>Aprendida</>}>
                    <div className="list-item static">
                      <span className="li-main">
                        <span className="li-title"><Ja text={d.jp} reading={e.ref.src === 'kana' ? null : undefined} /></span>
                        <span className="li-sub">{d.es}</span>
                        <span className="review-tags">
                          <span className="tag">{d.kind}</span>
                          {e.marked && <button className="link" onClick={() => toggleMark([e.ref], false)}>Quitar marca</button>}
                        </span>
                      </span>
                      <span className="review-count">
                        {e.fails > 0 && <span className="fails" title="Veces fallado">✕{e.fails}</span>}
                        <span className="review-hits">{e.streak} de {REVIEW_HITS} aciertos</span>
                      </span>
                    </div>
                    </SwipeRow>
                  )
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
