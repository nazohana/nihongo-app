import type { StartQuiz } from '../App'
import { SONGS } from '../data/songs'
import { buildSong } from '../lib/media'
import { Ja, toKana } from '../lib/furigana'
import { useStore } from '../lib/store'
import { Grade, Icon, Progress } from '../components/ui'

/** Tarjetas de «Canciones» en la portada de Temas. */
export function MediaSection({ start }: { start: StartQuiz }) {
  const completed = useStore((s) => s.completed)
  return (
    <section className="card-section media-section">
      <h2><Icon name="audio" size={28} /> Canciones</h2>
      <p className="muted">Escucha un fragmento con la letra en modo karaoke, toca las palabras que quieras estudiar y búscalas después en la letra.</p>
      <div className="sub-grid">
        {SONGS.map((s) => {
          const id = 'song-' + s.id
          return (
            <button key={id} className="sub-card" onClick={() => start({ title: toKana(s.title), scope: id, activities: buildSong(s), completes: [id] })}>
              <span className="sub-img"><img src={`./media/${s.id}.webp`} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} /></span>
              <Grade pct={completed[id]} />
              <span className="sub-body">
                <span className="li-title"><Ja text={s.title} /></span>
                <span className="sub-desc">{s.es}</span>
                <span className="sub-foot">{completed[id] === undefined ? <span className="tag">Sin empezar</span> : <Progress pct={completed[id]} />}<span className="tag">{Math.round(s.dur)} s</span></span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
