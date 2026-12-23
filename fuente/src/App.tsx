import { useEffect, useState } from 'react'
import { Quiz, type QuizSpec } from './components/Quiz'
import { TopicsTab } from './views/Topics'
import { ReviewTab } from './views/Review'
import { ProfileTab } from './views/Profile'
import { AlphabetsTab } from './views/Alphabets'
import { VocabTab } from './views/Vocab'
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
import { BuyModal } from './components/Shop'

const TABS = [
  { id: 'temas', label: 'Temas', icon: 'temas' },
  { id: 'repaso', label: 'Repaso', icon: 'repaso' },
  { id: 'alfabetos', label: 'Alfabetos', icon: 'alfabetos' },
  { id: 'vocab', label: 'Vocabulario', icon: 'vocab' },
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
  /** Test cuyo resumen ya se ha visto un momento: se pueden abrir encima las felicitaciones */
  const [done, setDone] = useState<QuizSpec | null>(null)
  const reviewCount = useStore((s) => Object.keys(s.review).length)
  const furigana = useStore((s) => s.settings.showFurigana)
  const fontLevel = useStore((s) => s.settings.fontLevel ?? 3)
  const [visited, setVisited] = useState<Set<TabId>>(() => new Set([FIRST_TAB]))
  const go = (id: TabId) => { setTab(id); setVisited((v) => (v.has(id) ? v : new Set(v).add(id))) }
  const openShop = () => { setQuiz(null); setBadges(false); setShop(true); go('perfil') }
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
    <div className={`app ${furigana ? '' : 'no-furigana'}`}>
      <header className="topbar"><LevelChip onClick={() => { setShop(false); setBadges(false); go('perfil') }} /><PearlChip onClick={openShop} /></header>
      {/* Cada pestaña se queda montada (oculta) para volver al mismo punto: tema, subtema y scroll. */}
      {TABS.filter((t) => visited.has(t.id)).map((t) => (
        <main key={t.id} className="content" hidden={tab !== t.id}>
          {t.id === 'temas' && <TopicsTab start={setQuiz} onAccount={() => { setBadges(false); setShop(false); go('perfil'); requestAnimationFrame(() => document.getElementById('cuenta')?.scrollIntoView()) }} />}
          {t.id === 'repaso' && <ReviewTab start={setQuiz} />}
          {t.id === 'alfabetos' && <AlphabetsTab start={setQuiz} />}
          {t.id === 'vocab' && <VocabTab start={setQuiz} />}
          {t.id === 'perfil' && <ProfileTab badges={badges} setBadges={setBadges} shop={shop} setShop={setShop} />}
        </main>
      ))}
      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => go(t.id)}>
            <span className="tab-icon"><Icon name={t.icon} size={30} />{t.id === 'repaso' && reviewCount > 0 && <span className="badge" aria-label={`${reviewCount} pendientes`}>{reviewCount > 99 ? '99+' : reviewCount}</span>}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
      {quiz && <Quiz spec={quiz} onExit={() => setQuiz(null)} onSummary={() => setTimeout(() => setDone(quiz), 2800)} onShop={openShop} onBadges={() => { setQuiz(null); setShop(false); setBadges(true); go('perfil') }} />}
      <BadgeNews when={!quiz ? 'todo' : quiz === done ? 'premios' : 'no'} onStart={() => go('temas')} onShop={openShop} />
      <BuyModal />
      <WordTip />
      <Snackbar />
    </div>
  )
}
