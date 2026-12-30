import { startSkeletons } from './lib/skeleton'
import './components/skeleton.css'
import { useEffect, useState } from 'react'
import { Quiz, type QuizSpec } from './components/Quiz'
import { TopicsTab } from './views/Topics'
import { RouteTab } from './views/Route'
import { topicsOf } from './data/topics'
import { ProfileTab } from './views/Profile'
import type { PartId } from './views/ProfileParts'
import { ReviewChip } from './views/Review'
import { AlphabetsTab } from './views/Alphabets'
import type { WeeklyPlace } from './views/Media'
import { RankingView } from './components/Ranking'
import { RomajiOn } from './lib/furigana'
import { WordTip } from './components/Words'
import { showSnack, Snackbar } from './components/Snackbar'
import { isNameRef, knownRefsOf } from './lib/words'
import { dropReview, getState, markSeen, ROUTE_SEEN, replaceReview, useStore, setName } from './lib/store'
import { deadline, duelWaits } from './lib/duels'
import { timeLeft } from './lib/today'
import { redeem } from './lib/gifts'
import { Icon } from './components/ui'
import { BackPlace, startBack, useBack } from './lib/back'
import { googleReturn } from './lib/google'
import { pendingTest } from './lib/pendingTest'
import { BadgeNews } from './components/Badges'
import { SaveAsk } from './components/SaveAsk'
import { hasAccount, syncReminder } from './lib/account'
import { halfTest, reminderTest } from './lib/reminders'
import { unfinishedOf } from './lib/unfinished'
import { Welcome } from './components/Welcome'
import { PearlChip } from './components/Pearls'
import { LevelPathView } from './components/LevelPath'
import { LevelChip } from './components/XpBar'
import { StreakChip } from './components/StudyCalendar'
import { BuyModal } from './components/Shop'
import { ComicReader } from './components/Comic'
import { InviteModal } from './components/Invite'
import { arrival } from './lib/invite'
import type { Reel } from './lib/reels'
import { MissionIntro } from './components/Mission'

const TABS = [
  { id: 'temas', label: 'Home', icon: 'home' },
  { id: 'reels', label: 'Reels', icon: 'reels' },
  { id: 'alfabetos', label: 'Alfabetos', icon: 'alfabetos' },
  { id: 'ruta', label: 'Ruta', icon: 'ruta' },
  { id: 'ranking', label: 'Ranking', icon: 'trofeo' },
  { id: 'perfil', label: 'Perfil', icon: 'perfil' },
] as const
type TabId = (typeof TABS)[number]['id']
/** La app se ha abierto tocando el aviso de un test a medias */
const REMINDED = pendingTest ? null : reminderTest()
/** La app se abre en Home hasta que se entra en la Ruta; desde la siguiente vez, en la Ruta. Al volver de Google se abre Perfil, donde se ve si se ha entrado; si se entró para ver el resultado de un test, sale ese test. */
const FIRST_TAB: TabId = googleReturn && !pendingTest ? 'perfil' : getState().seen.includes(ROUTE_SEEN) ? 'ruta' : 'temas'

export type StartQuiz = (spec: QuizSpec) => void

/** `ready`: la portada ya ha desaparecido. Antes, la pantalla se monta oculta detrás de ella, sin ventanas ni avisos. */
export default function App({ ready }: { ready: boolean }) {
  const [tab, setTab] = useState<TabId>(FIRST_TAB)
  const [quiz, setQuiz] = useState<QuizSpec | null>(pendingTest ?? REMINDED)
  /** Se está saliendo de un Test JLPT a medias: se pregunta si guardarlo */
  const [asking, setAsking] = useState(false)
  /** Prueba de nivel cerrada sin crear la cuenta: vuelve la pantalla que la ofrecía */
  const [placementAgain, setPlacementAgain] = useState(false)
  /** Se ha abierto con el enlace de un amigo */
  const [invited, setInvited] = useState(arrival)
  const [badges, setBadges] = useState(false)
  /** Con texto, la sección en la que se abre */
  const [shop, setShop] = useState<boolean | string>(false)
  const [path, setPath] = useState(false)
  const [review, setReview] = useState(false)
  const [calendar, setCalendar] = useState(false)
  /** Apartado de Perfil abierto en su página */
  const [part, setPart] = useState<PartId | null>(null)
  /** Al subir, Alfabetos se abre en Kanji */
  const [kanji, setKanji] = useState(0)
  /** Al subir, Ranking enseña dónde se reta */
  const [dare, setDare] = useState(0)
  /** Misión o historieta ya leída: toca el quiz */
  const [read, setRead] = useState<QuizSpec | null>(pendingTest)
  const duel = useStore((s) => duelWaits(s.duels))
  const furigana = useStore((s) => s.settings.showFurigana)
  const romaji = useStore((s) => s.settings.showRomaji)
  const fontLevel = useStore((s) => s.settings.fontLevel ?? 3)
  const [visited, setVisited] = useState<Set<TabId>>(() => new Set([FIRST_TAB]))
  /** El camino de niveles tiene su propio fondo, también en la barra de estado del móvil */
  useEffect(() => { document.querySelector('meta[name="theme-color"]')?.setAttribute('content', path ? '#163154' : '#ebe2d0') }, [path])
  const openPath = () => setPath(true)
  const closePath = () => setPath(false)
  useEffect(startBack, [])
  useEffect(() => { if (ready) return startSkeletons() }, [ready])
  const go = (id: TabId) => { setTab(id); setVisited((v) => (v.has(id) ? v : new Set(v).add(id))) }
  useEffect(() => { if (tab === 'ruta') markSeen(ROUTE_SEEN) }, [tab])
  // Desde la portada de otra pestaña, atrás lleva a Home
  useBack(tab !== 'temas', () => go('temas'), 'pestaña')
  /** Abre Perfil en su pantalla principal */
  const openProfile = () => { setShop(false); setBadges(false); setReview(false); setCalendar(false); setPart(null); go('perfil') }
  const openAccount = () => { openProfile(); requestAnimationFrame(() => document.getElementById('cuenta')?.scrollIntoView()) }
  const openSettings = () => { openProfile(); setPart('ajustes') }
  const openKanji = () => { go('alfabetos'); setKanji((n) => n + 1) }
  const openStreak = () => { openProfile(); setCalendar(true) }
  const openReview = () => { openProfile(); setReview(true) }
  /** Tocar la pestaña en la que ya se está lleva a su pantalla principal, desde arriba. Desde otra pestaña se vuelve al mismo punto. */
  const [home, setHome] = useState<Partial<Record<TabId, number>>>({})
  const pressTab = (id: TabId) => {
    if (id !== tab) return go(id)
    if (id === 'perfil') openProfile()
    else setHome((h) => ({ ...h, [id]: (h[id] ?? 0) + 1 }))
    document.querySelector('.content:not([hidden])')?.scrollTo(0, 0)
  }
  /** Lecciones con las que se entra en Reels desde la fila de Home. `n` cambia cada vez */
  const [reels, setReels] = useState<{ reels: Reel[]; n: number }>()
  const openReels = (list: Reel[]) => { go('reels'); setReels((r) => ({ reels: list, n: (r?.n ?? 0) + 1 })) }
  /** La Ruta, en la carta que toca */
  const openRoute = () => { go('ruta'); setHome((h) => ({ ...h, ruta: (h.ruta ?? 0) + 1 })) }
  /** Sección de Home en la que está lo que se acaba de comprar. `n` cambia cada vez */
  const [place, setPlace] = useState<{ id: WeeklyPlace; n: number }>()
  const openPlace = (id: WeeklyPlace) => { go('temas'); setPlace((p) => ({ id, n: (p?.n ?? 0) + 1 })) }
  /** Al salir de un test; si es el de un duelo y queda por hacer, dice dónde encontrarlo y hasta cuándo */
  const closeQuiz = () => {
    const duel = quiz?.duel && getState().duels[quiz.duel]
    setQuiz(null)
    setAsking(false)
    if (quiz?.jlpt) syncReminder()
    else if (quiz && unfinishedOf(quiz.scope)) showSnack({ text: 'Test guardado. Lo tienes en Home para continuar.', ms: 3000 })
    if (duel && !duel.mine && !duel.end) showSnack({ text: `Encontrarás el test del duelo en Perfil. ${timeLeft(deadline(duel) - Date.now())} para hacerlo.`, action: 'Ir a Perfil', onAction: openProfile })
  }
  /** Tema abierto desde el camino de niveles, en su pestaña: los del N5 están en Ruta. `n` cambia cada vez */
  const [topic, setTopic] = useState<{ tab: TabId; id: string; n: number }>()
  const openTopic = (id: string) => {
    const tab = topicsOf('N5').some((t) => t.id === id) ? 'ruta' : 'temas'
    closePath(); go(tab); setTopic((t) => ({ tab, id, n: (t?.n ?? 0) + 1 }))
  }
  const topicFor = (id: TabId) => (topic?.tab === id ? topic : undefined)
  const openShop = () => { closePath(); setQuiz(null); openProfile(); setShop(true) }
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
    <RomajiOn value={romaji}>
    <div className={`app ${furigana ? '' : 'no-furigana'}`}>
      <header className="topbar"><LevelChip onClick={openPath} place={tab} /><StreakChip onClick={openStreak} /><ReviewChip onClick={openReview} /><PearlChip onClick={() => openShop()} /></header>
      {/* Cada pestaña se queda montada (oculta) para volver al mismo punto: tema, subtema y scroll. */}
      {TABS.filter((t) => visited.has(t.id)).map((t) => (
        <BackPlace key={t.id} value={t.id === 'temas' ? 'temas' : tab === t.id ? 'pagina' : 'oculta'}>
        <main className="content" hidden={tab !== t.id}>
          {t.id === 'temas' && <TopicsTab start={setQuiz} onReels={openReels} home={home.temas} open={topicFor('temas')} place={place} onShop={() => openShop()} onRoute={() => go('ruta')} onRouteNow={openRoute} onRanking={() => { go('ranking'); setDare((n) => n + 1) }} onAccount={openAccount} />}
          {t.id === 'reels' && <TopicsTab reels from={reels} start={setQuiz} home={home.reels} onShop={() => openShop()} onRoute={() => go('ruta')} onRouteNow={openRoute} onRanking={() => go('ranking')} onAccount={openAccount} />}
          {t.id === 'ruta' && <RouteTab start={setQuiz} home={home.ruta} open={topicFor('ruta')} paused={!!quiz || tab !== 'ruta'} />}
          {t.id === 'alfabetos' && <AlphabetsTab start={setQuiz} home={home.alfabetos} kanji={kanji} />}
          {t.id === 'ranking' && <RankingView start={setQuiz} dare={dare} onProfile={openProfile} onAccount={openAccount} />}
          {t.id === 'perfil' && <ProfileTab start={setQuiz} badges={badges} setBadges={setBadges} shop={shop} setShop={setShop} review={review} setReview={setReview} openPath={openPath} calendar={calendar} setCalendar={setCalendar} part={part} setPart={setPart} />}
        </main>
        </BackPlace>
      ))}
      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => pressTab(t.id)}>
            <span className="tab-icon"><Icon name={t.icon} size={30} />{t.id === 'perfil' && duel && <span className="badge" aria-label="un duelo por hacer">1</span>}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
      {ready && <>
      {quiz?.mission && !quiz.saved && quiz !== read ? <MissionIntro theme={quiz.mission.theme} stage={quiz.mission.stage} onExit={() => setQuiz(null)} onDone={() => setRead(quiz)} />
        : quiz?.comic && !quiz.saved && quiz !== read ? <ComicReader comic={quiz.comic} onExit={() => setQuiz(null)} onDone={() => setRead(quiz)} />
        : quiz && <Quiz spec={quiz} onExit={() => (quiz.jlpt && quiz.exam && halfTest(quiz.exam) ? setAsking(true) : closeQuiz())} onRoute={() => { closeQuiz(); openRoute() }} onCancel={() => { setPlacementAgain(!!quiz.placement); closeQuiz() }} />}
      {path && <LevelPathView onClose={closePath} onTopic={openTopic} />}
      <BadgeNews start={setQuiz} onTopic={openTopic} paused={!!quiz || !!invited || placementAgain} place={`${tab}${path ? '/niveles' : ''}`} onStreak={() => { closePath(); openStreak() }} onStart={() => { closePath(); go(getState().unlocked.N4 ? 'temas' : 'ruta') }} onShop={() => openShop()} onAccount={openAccount} onSettings={openSettings} onKanji={openKanji} />
      {asking && quiz?.exam && <SaveAsk spec={quiz} level={quiz.exam} onCancel={() => setAsking(false)} onExit={closeQuiz} />}
      {placementAgain && <Welcome first="prueba" start={setQuiz} onClose={() => setPlacementAgain(false)} onAccount={openAccount} onKanji={openKanji} />}
      {invited && <InviteModal from={invited} onClose={() => setInvited(null)} />}
      <BuyModal onPlace={openPlace} />
      <WordTip />
      <Snackbar />
      </>}
    </div>
    </RomajiOn>
  )
}
