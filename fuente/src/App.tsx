import { startSkeletons } from './lib/skeleton'
import './components/skeleton.css'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Quiz, type QuizSpec } from './components/Quiz'
import { TopicsTab } from './views/Topics'
import { RouteTab } from './views/Route'
import { topicsOf } from './data/topics'
import { ProfileTab } from './views/Profile'
import type { PartId } from './views/ProfileParts'
import { ReviewChip } from './views/Review'
import type { WeeklyPlace } from './views/Media'
import { useFriendsWaiting } from './lib/friends'
import { RankingView } from './components/Ranking'
import { RomajiOn } from './lib/furigana'
import { WordTip } from './components/Words'
import { showSnack, Snackbar } from './components/Snackbar'
import { isNameRef, knownRefsOf } from './lib/words'
import { dropReview, getState, markSeen, ROUTE_SEEN, replaceReview, useStore, setName } from './lib/store'
import { deadline, duelsWaiting } from './lib/duels'
import { timeLeft } from './lib/today'
import { isGiftCode } from './lib/gifts'
import { Badge, Icon } from './components/ui'
import { BackPlace, startBack, useBack } from './lib/back'
import { googleReturn } from './lib/google'
import { pendingTest } from './lib/pendingTest'
import { BadgeNews } from './components/Badges'
import { hasAccount, syncReminder } from './lib/account'
import { reminderTest } from './lib/reminders'
import { orResume } from './lib/unfinished'
import { Welcome } from './components/Welcome'
import { PearlChip } from './components/Pearls'
import { LevelPathView } from './components/LevelPath'
import { LevelChip } from './components/XpBar'
import { StreakChip } from './components/StudyCalendar'
import { BuyModal } from './components/Shop'
import { ComicReader } from './components/Comic'
import { InviteModal } from './components/Invite'
import { arrival } from './lib/invite'
import { ReelsFeed } from './components/ReelsFeed'
import { endNews, shown } from './lib/windows'
import { MissionIntro } from './components/Mission'
import { LegendReader } from './components/Legend'
import { firstTap, hopTab } from './lib/tabHop'
import { setUsageTab, useView } from './lib/usage'
import { lastTab, PASSING_MS, saveTab } from './lib/lastTab'

const TABS = [
  { id: 'temas', label: 'Temas', icon: 'home' },
  { id: 'ruta', label: 'Ruta', icon: 'ruta' },
  { id: 'reels', label: 'Reels', icon: 'reels' },
  { id: 'ranking', label: 'Ranking', icon: 'trofeo' },
  { id: 'perfil', label: 'Perfil', icon: 'perfil' },
] as const
type TabId = (typeof TABS)[number]['id']
/** Cómo se llama cada pestaña en el dashboard de uso */
const USAGE = { temas: 'Home', ruta: 'Ruta', reels: 'Reels', ranking: 'Ranking', perfil: 'Perfil' } as const
const testKind = (q: QuizSpec) => (q.jlpt ? 'Test JLPT' : q.placement ? 'Prueba de nivel' : q.duel ? 'Duelo' : q.mission ? 'Conoce Japón' : q.legend ? 'Mitología e historia' : q.comic ? 'Historieta' : q.scope.startsWith('song-') ? 'Karaoke' : q.review ? 'Repaso' : 'Test de lección')
/** La app se ha abierto tocando el aviso de un test a medias */
const REMINDED = pendingTest ? null : reminderTest()
/** La app se abre en la última sección que se visitó; la primera vez, en Temas. Al volver de Google se abre Perfil, donde se ve si se ha entrado; si se entró para ver el resultado de un test, sale ese test. */
export const FIRST_TAB: TabId = googleReturn && !pendingTest ? 'perfil' : TABS.find((t) => t.id === lastTab())?.id ?? 'temas'

export type StartQuiz = (spec: QuizSpec) => void

/** `ready`: la portada ya ha desaparecido. Antes, la pantalla se monta oculta detrás de ella, sin ventanas ni avisos. */
export default function App({ ready }: { ready: boolean }) {
  const [tab, setTab] = useState<TabId>(FIRST_TAB)
  const [quiz, setQuiz] = useState<QuizSpec | null>(pendingTest ?? REMINDED)
  /** Prueba de nivel cerrada sin crear la cuenta: vuelve la pantalla que la ofrecía */
  const [placementAgain, setPlacementAgain] = useState(false)
  /** Se ha abierto con el enlace de un amigo */
  const [invited, setInvited] = useState(arrival)
  const [badges, setBadges] = useState(false)
  /** Página de Perfil con todos los amigos */
  const [friends, setFriends] = useState(false)
  /** Con texto, la sección en la que se abre */
  const [shop, setShop] = useState<boolean | string>(false)
  const [path, setPath] = useState(false)
  const [review, setReview] = useState(false)
  const [calendar, setCalendar] = useState(false)
  /** Apartado de Perfil abierto en su página */
  const [part, setPart] = useState<PartId | null>(null)
  /** Al subir, Home se abre en los kanji */
  const [kanji, setKanji] = useState(0)
  /** Al subir, Ranking enseña dónde se reta */
  const [dare, setDare] = useState(0)
  /** Misión o historieta ya leída: toca el quiz */
  const [read, setRead] = useState<QuizSpec | null>(pendingTest)
  const duels = useStore((s) => duelsWaiting(s.duels)), social = useFriendsWaiting()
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
  useEffect(() => setUsageTab(USAGE[tab]), [tab])
  useView(!!quiz, 'Tests', quiz ? testKind(quiz) : '')
  useView(path, USAGE[tab], 'Camino de niveles')
  const backed = useRef(false)
  useEffect(() => {
    if (!backed.current) return saveTab(tab)
    backed.current = false
    const t = setTimeout(() => { if (!document.hidden) saveTab(tab) }, PASSING_MS)
    return () => clearTimeout(t)
  }, [tab])
  // Su icono salta la primera vez que se toca cada vez que se abre la app, no al abrir la app ni al llegar desde otro sitio
  const tabbar = useRef<HTMLElement>(null), tapped = useRef<TabId>(undefined)
  useLayoutEffect(() => { hopTab(tapped.current === tab && firstTap(tab) ? tabbar.current!.querySelector('.active .tab-art') : null); tapped.current = undefined }, [tab])
  // Desde la portada de otra pestaña, atrás lleva a Home
  useBack(tab !== 'temas', () => { backed.current = true; go('temas') }, 'pestaña')
  /** Abre Perfil en su pantalla principal */
  const openProfile = () => { setShop(false); setBadges(false); setFriends(false); setReview(false); setCalendar(false); setPart(null); go('perfil') }
  const openAccount = () => { openProfile(); requestAnimationFrame(() => document.getElementById('cuenta')?.scrollIntoView()) }
  const openSettings = () => { openProfile(); setPart('ajustes') }
  const openKanji = () => { go('temas'); setKanji((n) => n + 1) }
  const openStreak = () => { openProfile(); setCalendar(true) }
  const openReview = () => { openProfile(); setReview(true) }
  /** Tocar la pestaña en la que ya se está lleva a su pantalla principal, desde arriba. Desde otra pestaña se vuelve al mismo punto. */
  const [home, setHome] = useState<Partial<Record<TabId, number>>>({})
  const pressTab = (id: TabId) => {
    if (id !== tab) { tapped.current = id; return go(id) }
    if (id === 'perfil') openProfile()
    else setHome((h) => ({ ...h, [id]: (h[id] ?? 0) + 1 }))
    document.querySelector('.content:not([hidden])')?.scrollTo(0, 0)
  }
  /** La Ruta, en la carta que toca */
  const openRoute = () => { go('ruta'); setHome((h) => ({ ...h, ruta: (h.ruta ?? 0) + 1 })) }
  /** Sección de Home en la que está lo que se acaba de comprar. `n` cambia cada vez */
  const [place, setPlace] = useState<{ id: WeeklyPlace; n: number }>()
  const openPlace = (id: WeeklyPlace) => { go('temas'); setPlace((p) => ({ id, n: (p?.n ?? 0) + 1 })) }
  /** Se está celebrando el día en los reels: los premios esperan */
  const [party, setParty] = useState(false)
  // Antes de pintar, para que al cerrar el test ya cuente
  useLayoutEffect(() => { if (quiz) endNews() }, [!!quiz])
  useLayoutEffect(() => { if (ready && invited) shown('invitacion') }, [ready, !!invited])
  const begin: StartQuiz = (spec) => setQuiz(orResume(spec))
  /** Al salir de un test; si es el de un duelo y queda por hacer, dice dónde encontrarlo y hasta cuándo */
  const closeQuiz = () => {
    const duel = quiz?.duel && getState().duels[quiz.duel]
    setQuiz(null)
    if (quiz?.jlpt) syncReminder()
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
  // Si un código de regalo se guardó como nombre, vuelve el nombre por defecto.
  const name = useStore((s) => s.name)
  useEffect(() => { if (name) void isGiftCode(name).then((gift) => gift && setName('')) }, [name])
  useEffect(() => { document.documentElement.style.setProperty('--fs', `${(fontLevel - 3) * 4}px`) }, [fontLevel])

  return (
    <RomajiOn value={romaji}>
    <div className={`app ${furigana ? '' : 'no-furigana'}`}>
      {/* En los Reels no sale */}
      <header className="topbar" hidden={tab === 'reels'}><LevelChip onClick={openPath} /><StreakChip onClick={openStreak} /><ReviewChip onClick={openReview} /><PearlChip onClick={() => openShop()} /></header>
      {/* Cada pestaña se queda montada (oculta) para volver al mismo punto: tema, subtema y scroll. */}
      {TABS.filter((t) => visited.has(t.id)).map((t) => (
        <BackPlace key={t.id} value={t.id === 'temas' ? 'temas' : tab === t.id ? 'pagina' : 'oculta'}>
        <main className="content" hidden={tab !== t.id}>
          {t.id === 'temas' && <TopicsTab start={begin} seen={tab === 'temas'} onReels={() => go('reels')} home={home.temas} open={topicFor('temas')} place={place} kanji={kanji} onShop={() => openShop()} onRoute={() => go('ruta')} onRouteNow={openRoute} onRanking={() => { go('ranking'); setDare((n) => n + 1) }} onAccount={openAccount} />}
          {t.id === 'reels' && <ReelsFeed start={begin} onRoute={openRoute} onLevel={openPath} home={home.reels} seen={ready && tab === 'reels' && !quiz} onParty={setParty} />}
          {t.id === 'ruta' && <RouteTab start={begin} home={home.ruta} open={topicFor('ruta')} paused={!!quiz || tab !== 'ruta'} />}
          {t.id === 'ranking' && <RankingView start={begin} dare={dare} onProfile={openProfile} onAccount={openAccount} />}
          {t.id === 'perfil' && <ProfileTab start={begin} badges={badges} setBadges={setBadges} friends={friends} setFriends={setFriends} onRanking={() => go('ranking')} shop={shop} setShop={setShop} review={review} setReview={setReview} openPath={openPath} calendar={calendar} setCalendar={setCalendar} part={part} setPart={setPart} />}
        </main>
        </BackPlace>
      ))}
      <nav className="tabbar" ref={tabbar}>
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => pressTab(t.id)}>
            <span className="tab-icon"><span className="tab-art"><Icon name={t.icon} size={30} />{t.id === 'perfil' && duels + social > 0 && <Badge n={duels + social} label={social ? 'novedades por ver' : duels > 1 ? 'duelos por hacer' : 'un duelo por hacer'} />}</span></span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
      {ready && <>
      {quiz?.mission && !quiz.saved && quiz !== read ? <MissionIntro scope={quiz.scope} theme={quiz.mission.theme} stage={quiz.mission.stage} onExit={() => setQuiz(null)} onDone={() => setRead(quiz)} />
        : quiz?.comic && !quiz.saved && quiz !== read ? <ComicReader scope={quiz.scope} comic={quiz.comic} onExit={() => setQuiz(null)} onDone={() => setRead(quiz)} />
        : quiz?.legend && !quiz.saved && quiz !== read ? <LegendReader scope={quiz.scope} onExit={() => setQuiz(null)} onDone={() => setRead(quiz)} />
        : quiz && <Quiz spec={quiz} onExit={closeQuiz} onRoute={() => { closeQuiz(); openRoute() }} onCancel={() => { setPlacementAgain(!!quiz.placement); closeQuiz() }} />}
      {path && <LevelPathView onClose={closePath} onTopic={openTopic} />}
      <BadgeNews start={begin} onTopic={openTopic} paused={!!quiz || !!invited || placementAgain || party} place={`${tab}${path ? '/niveles' : ''}`} onStreak={() => { closePath(); openStreak() }} onStart={() => { closePath(); go(getState().unlocked.N4 ? 'temas' : 'ruta') }} onShop={() => openShop()} onAccount={openAccount} onSettings={openSettings} onKanji={openKanji} />
      {placementAgain && <Welcome first="prueba" start={begin} onClose={() => setPlacementAgain(false)} onAccount={openAccount} onKanji={openKanji} />}
      {invited && <InviteModal from={invited} onClose={() => setInvited(null)} />}
      <BuyModal onPlace={openPlace} />
      <WordTip />
      <Snackbar />
      </>}
    </div>
    </RomajiOn>
  )
}
