import { KANA } from '../data/kana'
import { speak } from '../lib/speech'
import { useView } from '../lib/usage'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useBack } from '../lib/back'
import type { StartQuiz } from '../App'
import { topicsOf, coverOf } from '../data/topics'
import { TRAVEL, TRAVEL_DESC } from '../data/topics/t00'
import type { Topic, Subtopic } from '../lib/types'
import { cutOf, patternOf } from '../lib/pattern'
import { Named, HeroHeader, Icon, Progress, Cover, PickGrid, Grade, ImgTag } from '../components/ui'
import { SUB_DESC } from '../data/subinfo'
import { ExamSection, PracticeCard } from '../components/ExamCard'
import { Markdown } from '../components/Markdown'
import { Notice } from '../components/Notice'
import { Price } from '../components/Pearls'
import { WordList } from '../components/WordList'
import { Es, Ja } from '../lib/furigana'
import { AlphabetsSection, AlphabetsView, type Script } from './Alphabets'
import { MissionsSection, MissionsView, SectionPage, WeeklySection, WeeklyView, zoneNow, ZoneSection, ZonesView, type WeeklyPlace } from './Media'
import { VocabSection, VocabView } from './Vocab'
import { LegendsSection, LegendsView } from './Legends'
import { isLegend } from '../lib/legends'
import { Bubbles, type Bubble } from '../components/Bubbles'
import { ContinueIn, ContinueLevel } from '../components/Continue'
import { FavoritesView, ReelsFinder, ReelsSection } from '../components/Reels'
import { MiniPill } from '../components/MiniPill'
import { NextStop } from '../components/NextStop'
import { WeeklyModule } from '../components/Weekly'
import { GoOn, moduleGo } from '../components/GoOn'
import { halfTest } from '../lib/reminders'
import { missionsOf } from '../lib/missions'
import { weekOf } from '../lib/badges'
import { duelKey, useLefts } from '../lib/unfinished'
import { DealsSection } from '../components/Deals'
import { DONE_PCT, dueOf, isLearned, hasContent, subTest, testName, topicTest } from '../lib/lesson'
import { askLesson, lessonPrices } from '../lib/locks'
import { lessonName, pointNow, practice, testOf } from '../lib/route'
import { testLength } from '../lib/pace'
import { AccountPromo, StreakOffer } from '../components/Account'
import { accountsEnabled } from '../lib/account'
import { levelsToNext, markN4, omamoriPair, visibleTopics } from '../lib/modules'
import { getState, level as levelOf, useStore } from '../lib/store'
import { useTotalXp } from '../lib/today'
import { claimTopicOmamori, useCart } from '../lib/pearls'
import { OmamoriArt } from '../components/LevelPath'
import { showSnack } from '../components/Snackbar'

const scroller = () => document.querySelector('.content:not([hidden])')
const ready = (t: Topic) => t.subtopics.some(hasContent)
/** El repaso de vocabulario usa la portada del tema y sus propias primeras palabras. */
const imgOf = (s: Subtopic) => (patternOf(s.id) ? cutOf(s.id) : s.words ? `./covers/${s.id.slice(0, 3)}.webp` : `./subs/${s.id}.webp`)
/** La misma imagen, en grande, para la cabecera de su página */
const headOf = (s: Subtopic) => (s.words || patternOf(s.id) ? imgOf(s) : `./heads/${s.id}.webp`)
const descOf = (s: Subtopic) => (s.words ? `${s.words.length} palabras: verbos, adjetivos, nombres y expresiones que necesitas para la ruta.` : SUB_DESC[s.id] ?? TRAVEL_DESC[s.id])

/** Cómo se llama cada sección en el dashboard de uso */
const SCREENS: Record<Section, string> = { karaoke: 'Karaoke', historietas: 'Historietas', favoritos: 'Favoritos', misiones: 'Misiones', japon: 'Conoce Japón', leyendas: 'Mitología e historia', vocabulario: 'Vocabulario', alfabetos: 'Alfabetos', hira: 'Hiragana', kata: 'Katakana', kanji: 'Kanji', N5: 'Practicar N5', N4: 'Practicar N4' }
/** Secciones que se abren desde los headers de Home */
type Section = WeeklyPlace | 'favoritos' | 'misiones' | 'japon' | 'leyendas' | 'vocabulario' | 'alfabetos' | Script | 'N5' | 'N4'

export function TopicsTab({ start, seen = true, onReels, home, open, place, kanji, onRoute, onRouteNow, onRanking, onShop, onAccount }: { start: StartQuiz; /** Es la pestaña que se ve */ seen?: boolean; /** Abre la pestaña Reels */ onReels: () => void; home?: number; /** Tema que se abre desde fuera */ open?: { id: string; n: number }; /** Sección que se abre desde fuera */ place?: { id: WeeklyPlace; n: number }; /** Al cambiar, abre los kanji */ kanji?: number; onShop: () => void; /** Abre la pestaña Ruta, donde están los temas del N5 */ onRoute: () => void; /** Lo mismo, en la carta que toca */ onRouteNow: () => void; /** Desde la misión del duelo */ onRanking: () => void; onAccount: () => void }) {
  const [topic, setTopic] = useState<Topic | null>(null)
  const [sub, setSub] = useState<Subtopic | null>(null)
  const [section, setSection] = useState<Section | null>(null)
  /** El buscador está abierto. Al ir a otra pestaña se cierra, porque la taparía */
  const [finding, setFinding] = useState(false)
  useEffect(() => { if (!seen) setFinding(false) }, [seen])
  /** Por dónde iba Home y, dentro, la sección desde la que se abre un tema */
  const spot = useRef(0), inner = useRef(0)
  // Al tocar otra vez su pestaña se cierran las pantallas interiores
  useEffect(() => { spot.current = 0; setTopic(null); setSub(null); setSection(null) }, [home])
  useEffect(() => { if (place) { setTopic(null); setSub(null); setSection(place.id) } }, [place])
  useEffect(() => { if (kanji) { inner.current = 0; setTopic(null); setSub(null); setSection('kanji') } }, [kanji])
  useEffect(() => { if (open) { inner.current = 0; setSection('N4'); setTopic(topicsOf('N4').find((t) => t.id === open.id) ?? null); setSub(null) } }, [open])
  // Al volver de una sección o de un tema, Home sigue donde estaba
  const inside = !!(topic || section)
  useLayoutEffect(() => { if (!inside) scroller()?.scrollTo(0, spot.current) }, [inside])
  // Tras la subida al principio que hace su cabecera
  useEffect(() => { if (section && !topic) scroller()?.scrollTo(0, inner.current) }, [section, topic])
  const openTopic = (t: Topic) => { (section ? inner : spot).current = scroller()?.scrollTop ?? 0; setTopic(t) }
  const openSection = (s: Section) => () => { spot.current = scroller()?.scrollTop ?? 0; inner.current = 0; setSection(s) }
  useView(!!section, 'Home', section ? SCREENS[section] : '')
  useView(!!topic, 'Home', topic?.id === TRAVEL ? 'Viajes' : 'Tema N4')
  useView(!!sub, 'Home', topic?.id === TRAVEL ? 'Viajes: frases' : 'Lección N4')
  useView(finding, 'Home', 'Buscador')
  useBack(!!section, () => setSection(null))
  useBack(!!topic, () => setTopic(null))
  useBack(!!sub, () => setSub(null))
  const unlocked = useStore((s) => s.unlocked)
  useEffect(markN4, [unlocked.N4])
  const zone = useStore(zoneNow), { last } = useLefts(start)

  const page = topic ? (
    sub ? <SubtopicView topic={topic} sub={sub} start={start} onBack={() => setSub(null)} /> : <TopicView topic={topic} start={start} onBack={() => setTopic(null)} onSub={setSub} />
  ) : section && sectionPage(section)
  function sectionPage(section: Section) {
    const props = { start, onBack: () => setSection(null) }
    return section === 'favoritos' ? <FavoritesView onFind={() => { setSection(null); setFinding(true) }} {...props} /> : section === 'misiones' ? <MissionsView onRoute={onRouteNow} onRanking={onRanking} {...props} /> : section === 'vocabulario' ? <VocabView {...props} /> : section === 'japon' ? <ZonesView {...props} /> : section === 'leyendas' ? <LegendsView {...props} />
      : section === 'alfabetos' || section === 'hira' || section === 'kata' || section === 'kanji' ? <AlphabetsView key={section} only={section === 'alfabetos' ? undefined : section} {...props} />
      : section === 'N5' || section === 'N4' ? <PracticeView level={section} onTopic={openTopic} {...props} /> : <WeeklyView place={section} {...props} />
  }

  const weekly = (place: WeeklyPlace) => <WeeklySection place={place} start={start} onOpen={openSection(place)} />
  if (page) return page
  /** Las de un nivel: su práctica, su Test JLPT y, en el N4, sus lecciones; las del N5 están en la Ruta */
  const lastIn = (level: 'N5' | 'N4') => Math.max(last((key) => key === `exam-${level}` || key === `nivel-${level}` || (level === 'N4' && topicsOf('N4').some((t) => key.startsWith(t.id)))) ?? 0, halfTest(level)?.at ?? 0) || undefined
  const missions = missionsOf(getState(), weekOf()).map((m) => m.kind === 'duelo' ? duelKey('yo-') : m.id)
  /** Cuándo se dejó algo a medias en cada sección: su burbuja lleva el badge */
  const at: Record<string, number | undefined> = {
    ruta: last((key) => /^(torii-|k\d)/.test(key) || topicsOf('N5').some((t) => key.startsWith(t.id))),
    alfabetos: last((key) => /^(hira|kata|kanji)/.test(key)),
    misiones: last((key) => !/^[tk]\d/.test(key) && missions.some((id) => key === id || (id === duelKey('yo-') && key.startsWith(id)))),
    japon: last((key) => key.startsWith('mision-') || key.endsWith('@ruta')),
    leyendas: last(isLegend),
    vocabulario: last((key) => key.startsWith('voc')),
    karaoke: last((key) => /^song-[^@]*$/.test(key)),
    historietas: last((key) => /^story-[^@]*$/.test(key)),
    guerrilla: last((key) => key.startsWith(TRAVEL)),
    n5: lastIn('N5'), n4: lastIn('N4'),
  }
  /** El buscador, siempre la primera; las demás, en el orden de sus módulos. Van a su sección */
  const bubbles: Bubble[] = [
    { id: 'buscar', label: 'Buscar', first: true, onOpen: () => setFinding(true) },
    { id: 'favoritos', label: 'Favoritos', onOpen: openSection('favoritos') },
    { id: 'ruta', label: 'Ruta', onOpen: onRoute },
    { id: 'alfabetos', label: 'Alfabetos', onOpen: openSection('alfabetos') },
    { id: 'misiones', label: 'Misiones', onOpen: openSection('misiones') },
    { id: 'japon', label: 'Japón', img: `./cards/zona-${zone.id}.webp`, onOpen: openSection('japon') },
    { id: 'leyendas', label: 'Mitos', onOpen: openSection('leyendas') },
    { id: 'vocabulario', label: 'Vocabulario', onOpen: openSection('vocabulario') },
    { id: 'reels', label: 'Reels', onOpen: onReels },
    { id: 'karaoke', label: 'Karaoke', onOpen: openSection('karaoke') },
    { id: 'historietas', label: 'Historietas', onOpen: openSection('historietas') },
    { id: 'gangas', label: 'Tienda', onOpen: onShop },
    { id: 'guerrilla', label: 'Viajes', onOpen: () => openTopic(topicsOf('viaje')[0]) },
    { id: 'n5', label: 'N5', onOpen: openSection('N5') },
    ...(unlocked.N4 ? [{ id: 'n4', label: 'N4', onOpen: openSection('N4') }] : []),
  ]
  return (
    <div className="page">
      <section className="hero">
        <div className="hero-text">
          <h1>Aprende japonés, <span className="accent">consigue premios y sube de nivel</span></h1>
        </div>
      </section>

      <Bubbles items={bubbles.map((b) => ({ ...b, at: at[b.id] }))} />
      <NextStop start={start} onOpen={onRoute} />
      {accountsEnabled && <AccountPromo onOpen={onAccount} />}
      {accountsEnabled && <StreakOffer />}
      <MiniPill place="historia" />
      {/* Los headers a todo el ancho (misiones, reels y gangas) nunca van seguidos: siempre hay tarjetas entre ellos */}
      <AlphabetsSection onScript={(id) => openSection(id)()} onOpen={openSection('alfabetos')} />
      <MissionsSection onOpen={openSection('misiones')} start={start} onRoute={onRouteNow} onRanking={onRanking} />
      <ZoneSection start={start} onOpen={openSection('japon')} />
      <LegendsSection start={start} onOpen={openSection('leyendas')} />
      <VocabSection start={start} onOpen={openSection('vocabulario')} />
      {/* Por la mitad de la página */}
      <ReelsSection start={start} />
      {weekly('karaoke')}
      {weekly('historietas')}
      <DealsSection onShop={onShop} />
      <TravelCard start={start} onOpen={openTopic} />
      {/* Los niveles van penúltimos: cierra la Ruta */}
      <PracticeCard start={start} level="N5" onOpen={openSection('N5')} />
      {unlocked.N4 && <PracticeCard start={start} level="N4" onOpen={openSection('N4')} />}
      <RouteCard start={start} onOpen={onRoute} />
      {finding && <ReelsFinder start={start} onClose={() => setFinding(false)} />}
    </div>
  )
}

/** Página de un nivel: todos sus módulos seguidos, unidos por la línea de puntos, y al final su examen. En el N4, con un omamori cada dos; los del N5 se abren en la Ruta */
function PracticeView({ level: name, start, onBack, onTopic }: { level: 'N5' | 'N4'; start: StartQuiz; onBack: () => void; onTopic: (t: Topic) => void }) {
  const state = useStore((s) => s), { completed } = state
  const lv = levelOf(useTotalXp()).lv, next = levelsToNext(state, name), list = visibleTopics(state, name)
  const low = name.toLowerCase(), { last } = useLefts(start)
  const progress = (t: Topic) => ({
    done: t.subtopics.filter((s) => isLearned(completed, s.id)).length,
    // Aprobar el test del tema lo completa aunque no se hayan hecho los subtemas por separado.
    complete: (completed[t.id] ?? 0) >= DONE_PCT,
  })
  /** Número de cada tema, aunque entre medias haya alguno que aún no se ve */
  const all = [...topicsOf('N5'), ...topicsOf('N4')]
  const numOf = (t: Topic) => all.indexOf(t) + 1
  /** El omamori que hay tras un tema del N4, si le toca: uno cada dos temas. Se abre con los dos temas de antes completados. */
  const omamoriOf = (t: Topic) => {
    const pair = name === 'N4' && omamoriPair(t)
    return pair ? { pair, status: `tema/${t.id}` in state.pearls ? 'open' as const : pair.every((x) => progress(x).complete) ? 'ready' as const : 'locked' as const } : null
  }
  return (
    <SectionPage title={`Practicar ${name}`} jp={`${name}の練習{れんしゅう}`} img={`practica-${low}`} lead="Toca una ruta para ver su teoría y practicarla. Al final te espera el examen." onBack={onBack}>
      <ContinueLevel start={start} level={name} />
      <ol className="topic-grid">
        {list.map((t, i) => {
          const { done, complete } = progress(t), omamori = omamoriOf(t)
          return (
            <li key={t.id} value={numOf(t)} className={`topic-step ${complete ? 'done' : ''}`}>
              <span className="tc-num" aria-hidden>{numOf(t)}</span>
              <button className={`topic-card ${complete ? 'done' : ''}`} onClick={() => ready(t) && onTopic(t)}>
                <Cover id={t.id} tag={last((key) => key.startsWith(t.id)) ? 'A medias' : complete ? '✓ Completada' : undefined} />
                <Grade pct={completed[t.id]} />
                <span className="tc-body">
                  <span className="tc-title"><Named title={t.title} jp={t.jp} /></span>
                  <span className="tc-bar"><span style={{ width: `${complete ? 100 : (done / t.subtopics.length) * 100}%` }} /></span>
                  {!complete && <span className="tc-meta">{done}/{t.subtopics.length} subtemas</span>}
                </span>
              </button>
              {omamori && i < list.length - 1 && <TopicOmamori {...omamori} />}
            </li>
          )
        })}
        {next !== null && (
          <li className="topic-step topic-next">
            <span className="tc-num" aria-hidden><Icon name="lock" size={20} /></span>
            <p>La siguiente ruta se abre en el <b>nivel {lv + next}</b>{name === 'N5' ? ', al aprobar el Test JLPT N5 o superando una prueba de nivel' : ' o al aprobar el Test JLPT N4'}.</p>
          </li>
        )}
      </ol>
      <ExamSection start={start} level={name} />
    </SectionPage>
  )
}

/** Entrada a la pestaña Ruta, con los temas del N5 */
function RouteCard({ start, onOpen }: { start: StartQuiz; onOpen: () => void }) {
  const step = pointNow(useStore((s) => s)), gift = step?.kind === 'gift' && step, left = useLefts(start).of(step?.id ?? 'exam-N5')
  return (
    <WeeklyModule all="Ver toda la Ruta" place="ruta" img="japon" title="¿A qué esperas? Aprende ya japonés" text={gift ? `Tienes un omamori por abrir en la ruta «${gift.topic.title}». Ábrelo para seguir el camino.` : step ? `Paso a paso, como recomiendan. Tu próxima lección es «${lessonName(step)}», de la ruta «${step.topic.title}».` : 'Has hecho todas las lecciones abiertas. ¡Repásalas para no olvidarlas!'} onOpen={onOpen}
      {...moduleGo(gift ? undefined : left, gift ? { label: 'Abrir el omamori', onClick: () => claimTopicOmamori(gift.topic.id) } : { label: step ? 'Hacer la lección' : 'Repasar el N5', onClick: () => start(step ? testOf(step) : practice()) })} />
  )
}

/** El omamori que hay en la línea cada dos temas: cerrado hasta completar los dos (`pair`). Se abre una sola vez */
function TopicOmamori({ pair: [first, last], status }: { pair: [Topic, Topic]; status: 'locked' | 'ready' | 'open' }) {
  const label = status === 'open' ? 'Omamori ya abierto' : status === 'ready' ? `Abrir el omamori de «${first.title}» y «${last.title}»` : `Omamori cerrado: completa «${first.title}» y «${last.title}»`
  const tap = () => status === 'ready' ? claimTopicOmamori(last.id)
    : showSnack({ text: status === 'open' ? 'Ya has abierto este omamori.' : <>Completa <b>«{first.title}»</b> y <b>«{last.title}»</b> con un {DONE_PCT}% o más para abrir este omamori.</> })
  return (
    <button className={`topic-omamori is-${status}`} aria-label={label} onClick={tap}>
      <OmamoriArt className="weekly-omamori" color="azul" />
      {status !== 'ready' && <span className="topic-omamori-mark" aria-hidden>{status === 'open' ? '✓' : <Icon name="lock" size={14} />}</span>}
    </button>
  )
}

/** Japonés de guerrilla: el grupo de frases que toca; «Ver todas las frases» abre el tema entero. */
function TravelCard({ start, onOpen }: { start: StartQuiz; onOpen: (t: Topic) => void }) {
  const [topic] = topicsOf('viaje'), sub = useStore((s) => dueOf(topic.subtopics, s.completed))
  const left = useLefts(start).of(sub.id)
  return <WeeklyModule all="Ver todas las frases" place="guerrilla" title={topic.title} text={`Lo básico para viajar a Japón. Te toca «${sub.title}»: ${TRAVEL_DESC[sub.id][0].toLowerCase()}${TRAVEL_DESC[sub.id].slice(1)}`} onOpen={() => onOpen(topic)} {...moduleGo(left, { label: 'Practicar estas frases', onClick: () => start(subTest(sub)) })} />
}

export function TopicView({ topic, start, onBack, onSub }: { topic: Topic; start: StartQuiz; onBack: () => void; onSub: (s: Subtopic) => void }) {
  const avail = topic.subtopics.filter(hasContent)
  const state = useStore((s) => s), { completed } = state, prices = useMemo(() => lessonPrices(state), [state])
  const [sel, setSel] = useState(() => new Set(avail.map((s) => s.id).filter((id) => !prices.has(id))))
  const { of } = useLefts(start)
  const begin = () => start(topicTest(topic, avail.filter((s) => sel.has(s.id))))
  const grid = (
    <PickGrid unit={topic.level === 'kana' ? ['lección', 'lecciones'] : ['subtema', 'subtemas']} selected={sel} setSelected={setSel} onStart={begin}
      items={topic.subtopics.map((s) => ({ id: s.id, title: <Ja text={s.title.replace(/^[\d.]+\s*/, '')} />, desc: descOf(s), img: imgOf(s), art: patternOf(s.id), pct: completed[s.id], learned: isLearned(completed, s.id) && (completed[s.id] ?? 0) < DONE_PCT, disabled: !hasContent(s), price: prices.get(s.id), left: of(s.id) }))}
      onOpen={(id) => onSub(topic.subtopics.find((x) => x.id === id)!)} />
  )
  /** El test de toda la ruta, o de varias de sus lecciones */
  const mixed = <ContinueIn start={start} has={(key) => key === topic.id || key === topic.id + '+'} img={patternOf(topic.id) ? cutOf(topic.id) : coverOf(topic.id)} art={patternOf(topic.id)} />
  // La de guerrilla va al grano: bajo la cabecera, una frase y las tarjetas
  if (topic.id === TRAVEL) return (
    <div className="page detail">
      <HeroHeader title={topic.title} jp={topic.jp} img="./heads/t00.webp" lead={topic.intro} bar onBack={onBack} />
      {mixed}
      {grid}
    </div>
  )
  return (
    <div className="page detail">
      <HeroHeader title={topic.title} jp={topic.jp} img={patternOf(topic.id) ? cutOf(topic.id) : coverOf(topic.id)} art={patternOf(topic.id)} bar onBack={onBack} />
      {mixed}
      <section className="card-section">
        <h2>Introducción</h2>
        <Markdown text={topic.intro} />
      </section>
      <section className="card-section">
        <h2>{topic.level === 'kana' ? 'Lecciones' : 'Subtemas'}</h2>
        <p className="muted">{topic.level === 'kana' ? 'Toca una lección para ver sus letras y practicarla' : 'Toca un subtema para ver la teoría y practicarlo'}, o marca {topic.level === 'kana' ? 'varias' : 'varios'} y practica todo mezclado.</p>
        {grid}
      </section>
    </div>
  )
}

export function SubtopicView({ topic, sub, start, onBack }: { topic: Topic; sub: Subtopic; start: StartQuiz; onBack: () => void }) {
  const state = useStore((s) => s), pct = state.completed[sub.id], now = useMemo(() => lessonPrices(state).get(sub.id), [state, sub])
  // Recién pagada sigue en sepia hasta que se cierra su ventana, que es la que enseña cómo se abre
  const paying = useCart()?.unlock, held = useRef(now)
  if (!paying) held.current = now
  const price = held.current, left = useLefts(start).of(sub.id)
  return (
    <div className="page detail">
      <HeroHeader over={topic.title} title={<Ja text={sub.title} />} img={headOf(sub)} art={patternOf(sub.id)} lead={descOf(sub) && <Es text={descOf(sub)} />} shut={!!price} bar onBack={onBack} />
      {!!price && <Notice icon="lock" title="No has alcanzado este punto de tu ruta aún"><p>¡Avanza en la ruta, supera el {testName(topic)} o utiliza tus perlas para desbloquearlo!</p></Notice>}
      <div className={price ? 'lesson-shut' : undefined} inert={!!price}>
        {sub.kana ? (
          <section className="card-section">
            <h2>Sus letras</h2>
            <p className="muted">Toca cada letra para escucharla y repítela en voz alta.</p>
            <div className={`kana-grid ${sub.id.endsWith('6') ? 'by-3' : 'by-5'}`}>{KANA.filter((k) => sub.kana!.includes(k.k)).map((k) => <button key={k.k} className="kana-cell" onClick={() => speak(k.k)}><span lang="ja">{k.k}</span><small>{k.r.split('/')[0]}</small></button>)}</div>
          </section>
        ) : sub.words ? <WordList words={sub.words} /> : (
          <section className="card-section">
            <h2>Teoría</h2>
            <Markdown text={sub.theory} />
          </section>
        )}
      </div>
      <div className="sticky-cta">
        {price ? <button className="btn primary wide" onClick={() => askLesson({ id: sub.id, title: sub.title.replace(/^[\d.]+\s*/, ''), img: imgOf(sub), price }, () => {})}><span className="buy-label">Desbloquear por <Price n={price} /></span></button> : left ? <GoOn wide left={left} /> : <button className="btn primary wide" onClick={() => start(subTest(sub))}>
          Practica {sub.kana ? 'estas letras' : 'este subtema'} ({testLength()} actividades) {pct !== undefined && <small>· mejor: {pct}%</small>}
        </button>}
      </div>
    </div>
  )
}

