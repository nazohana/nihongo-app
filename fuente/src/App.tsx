import { useEffect, useState } from 'react'
import { Quiz, type QuizSpec } from './components/Quiz'
import { TopicsTab } from './views/Topics'
import { ProfileTab } from './views/Profile'
import { AlphabetsTab } from './views/Alphabets'
import { VocabTab } from './views/Vocab'
import { RankingView } from './components/Ranking'
import { WordTip } from './components/Words'
import { Snackbar } from './components/Snackbar'
import { isNameRef, knownRefsOf } from './lib/words'
import { dropReview, getState, replaceReview, useStore, setName } from './lib/store'
import { redeem } from './lib/gifts'
import { Icon } from './components/ui'
import { googleReturn } from './lib/google'
import { BadgeNews } from './components/Badges'
import { PearlChip } from './components/Pearls'
import { LevelChip } from './components/XpBar'
import { StreakChip, type CalendarKind } from './components/StudyCalendar'
import { BuyModal } from './components/Shop'
import { ComicReader } from './components/Comic'
import { MissionIntro } from './components/Mission'

const TABS = [
  { id: 'temas', label: 'Temas', icon: 'temas' },
  { id: 'alfabetos', label: 'Alfabetos', icon: 'alfabetos' },
  { id: 'vocab', label: 'Vocabulario', icon: 'vocab' },
  { id: 'ranking', label: 'Ranking', icon: 'trofeo' },
  { id: 'perfil', label: 'Perfil', icon: 'perfil' },
] as const
type TabId = (typeof TABS)[number]['id']
/** Al volver de Google se abre Perfil, donde se ve si se ha entrado. */
const FIRST_TAB: TabId = googleReturn ? 'perfil' : 'temas'

export type StartQuiz = (spec: QuizSpec) => void

export default function App() {
  const [tab, setTab] = useState<TabId>(FIRST_TAB)
  const [quiz, setQuiz] = useState<QuizSpec | null>(null)
  const [badges, setBadges] = useState(false)
  const [shop, setShop] = useState(false)
  const [path, setPath] = useState(false)
  const [review, setReview] = useState(false)
  const [calendar, setCalendar] = useState<CalendarKind | null>(null)
  /** Misión o historieta ya leída: toca el quiz */
  const [read, setRead] = useState<QuizSpec | null>(null)
  const reviewCount = useStore((s) => Object.keys(s.review).length)
  const furigana = useStore((s) => s.settings.showFurigana)
  const fontLevel = useStore((s) => s.settings.fontLevel ?? 3)
  const [visited, setVisited] = useState<Set<TabId>>(() => new Set([FIRST_TAB]))
  /** El camino de niveles tiene su propio fondo, también en la barra de estado del móvil */
  const onPath = tab === 'perfil' && path && !shop
  useEffect(() => { document.querySelector('meta[name="theme-color"]')?.setAttribute('content', onPath && !quiz ? '#163154' : '#e3d7bf') }, [onPath, quiz])
  const go = (id: TabId) => { setTab(id); setVisited((v) => (v.has(id) ? v : new Set(v).add(id))) }
  /** Abre Perfil en su pantalla principal */
  const openProfile = () => { setShop(false); setBadges(false); setReview(false); setPath(false); setCalendar(null); go('perfil') }
  const openPath = () => { openProfile(); setPath(true) }
  const openStreak = () => { openProfile(); setCalendar('racha') }
  /** Tocar la pestaña en la que ya se está lleva a su pantalla principal, desde arriba. Desde otra pestaña se vuelve al mismo punto. */
  const [home, setHome] = useState<Partial<Record<TabId, number>>>({})
  const pressTab = (id: TabId) => {
    if (id !== tab) return go(id)
    if (id === 'perfil') openProfile()
    else setHome((h) => ({ ...h, [id]: (h[id] ?? 0) + 1 }))
    document.querySelector('.content:not([hidden])')?.scrollTo(0, 0)
  }
  /** Lleva a una sección de la portada de Temas (la portada puede no estar a la vista: entonces solo cambia de pestaña) */
  const openPlace = (id: string) => { go('temas'); requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' })) }
  const openShop = () => { setQuiz(null); openProfile(); setShop(true) }
  useEffect(() => {
    const refs = Object.values(getState().review).map((e) => e.ref)
    dropReview(refs.filter(isNameRef))
    replaceReview(refs.flatMap((from) => { const to = isNameRef(from) ? null : knownRefsOf(from); return to ? [{ from, to }] : [] }))
  }, [])
  // Si un código de regalo se guardó como nombre (con una versión anterior de la app), se canjea y vuelve el nombre por defecto.
  const name = useStore((s) => s.name)
  useEffect(() => { if (name) void redeem(name).then((gift) => gift && setName('')) }, [name])
  useEffect(() => { document.documentElement.style.setProperty('--fs', `${(fontLevel - 3) * 4}px`) }, [fontLevel])

  return (
    <div className={`app ${furigana ? '' : 'no-furigana'} ${onPath ? 'on-path' : ''}`}>
      <header className="topbar">{tab !== 'perfil' && <><LevelChip onClick={openPath} /><StreakChip onClick={openStreak} /></>}<PearlChip onClick={openShop} /></header>
      {/* Cada pestaña se queda montada (oculta) para volver al mismo punto: tema, subtema y scroll. */}
      {TABS.filter((t) => visited.has(t.id)).map((t) => (
        <main key={t.id} className="content" hidden={tab !== t.id}>
          {t.id === 'temas' && <TopicsTab start={setQuiz} home={home.temas} onAccount={() => { openProfile(); requestAnimationFrame(() => document.getElementById('cuenta')?.scrollIntoView()) }} />}
          {t.id === 'alfabetos' && <AlphabetsTab start={setQuiz} home={home.alfabetos} />}
          {t.id === 'vocab' && <VocabTab start={setQuiz} home={home.vocab} />}
          {t.id === 'ranking' && <RankingView />}
          {t.id === 'perfil' && <ProfileTab start={setQuiz} badges={badges} setBadges={setBadges} shop={shop} setShop={setShop} review={review} setReview={setReview} path={path} setPath={setPath} calendar={calendar} setCalendar={setCalendar} />}
        </main>
      ))}
      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => pressTab(t.id)}>
            <span className="tab-icon"><Icon name={t.icon} size={30} />{t.id === 'perfil' && reviewCount > 0 && <span className="badge" aria-label={`${reviewCount} por repasar`}>{reviewCount > 99 ? '99+' : reviewCount}</span>}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
      {quiz?.mission && quiz !== read ? <MissionIntro theme={quiz.mission.theme} stage={quiz.mission.stage} onExit={() => setQuiz(null)} onDone={() => setRead(quiz)} />
        : quiz?.comic && quiz !== read ? <ComicReader comic={quiz.comic} onExit={() => setQuiz(null)} onDone={() => setRead(quiz)} />
        : quiz && <Quiz spec={quiz} onExit={() => setQuiz(null)} onShop={openShop} />}
      <BadgeNews paused={!!quiz} onStart={() => go('temas')} onShop={openShop} />
      <BuyModal onPlace={openPlace} />
      <WordTip />
      <Snackbar />
    </div>
  )
}
