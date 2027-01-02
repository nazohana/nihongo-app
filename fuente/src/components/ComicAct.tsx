import type { Activity } from '../lib/types'
import { usePageActive } from './Pager'
import type { ActProps } from './Quiz'
import { Ask, useAsks } from './TalkAct'
import { Panels } from './VisualActs'
import './talk.css'

/** Una historieta: se mira y el gato hace dos o tres preguntas, en forma de chat. Cuenta como una sola */
export function ComicAct({ a, result, onAnswer }: ActProps<Extract<Activity, { kind: 'comic' }>>) {
  const { picks, picked, done, choose, last } = useAsks(a, result, onAnswer, 'Debajo de cada pregunta tienes su traducción.', usePageActive()), at = picks.length
  return (
    <>
      <Panels images={a.images} focus={!done && a.images.length > 1 ? a.steps[at].focus : undefined} />
      <div className="talk">
        {a.steps.slice(0, at + 1).map((s, i) => (
          <div key={i} className="talk-part" ref={i === at || (done && i === a.steps.length - 1) ? last : undefined}>
            <Ask s={s} pick={i < at ? picks[i] : undefined} fixed={result?.fixed} picked={picked} onPick={choose} />
          </div>
        ))}
      </div>
    </>
  )
}
