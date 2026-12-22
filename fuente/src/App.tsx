import { useState } from 'react'
import { Quiz, type QuizSpec } from './components/Quiz'
import { TopicsTab } from './views/Topics'
import { ReviewTab } from './views/Review'
import { ProfileTab } from './views/Profile'
import { AlphabetsTab } from './views/Alphabets'
import { VocabTab } from './views/Vocab'
import { MarkToast } from './components/Words'
import { useStore } from './lib/store'
import { Icon } from './components/ui'

const TABS = [
  { id: 'temas', label: 'Temas', icon: 'temas' },
  { id: 'repaso', label: 'Repaso', icon: 'repaso' },
  { id: 'alfabetos', label: 'Alfabetos', icon: 'alfabetos' },
  { id: 'vocab', label: 'Vocabulario', icon: 'vocab' },
  { id: 'perfil', label: 'Perfil', icon: 'perfil' },
] as const
type TabId = (typeof TABS)[number]['id']

export type StartQuiz = (spec: QuizSpec) => void

export default function App() {
  const [tab, setTab] = useState<TabId>('temas')
  const [quiz, setQuiz] = useState<QuizSpec | null>(null)
  const reviewCount = useStore((s) => Object.keys(s.review).length)
  const furigana = useStore((s) => s.settings.showFurigana)

  return (
    <div className={`app ${furigana ? '' : 'no-furigana'}`}>
      <main className="content">
        {tab === 'temas' && <TopicsTab start={setQuiz} />}
        {tab === 'repaso' && <ReviewTab start={setQuiz} />}
        {tab === 'alfabetos' && <AlphabetsTab start={setQuiz} />}
        {tab === 'vocab' && <VocabTab start={setQuiz} />}
        {tab === 'perfil' && <ProfileTab />}
      </main>
      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
            <span className="tab-icon"><Icon name={t.icon} size={30} />{t.id === 'repaso' && reviewCount > 0 && <span className="badge" aria-label={`${reviewCount} pendientes`}>{reviewCount > 99 ? '99+' : reviewCount}</span>}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
      {quiz && <Quiz spec={quiz} onExit={() => setQuiz(null)} />}
      <MarkToast />
    </div>
  )
}
