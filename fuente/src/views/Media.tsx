import type { StartQuiz } from '../App'
import { SONGS } from '../data/songs'
import { buildSong } from '../lib/media'
import { Ja, toKana } from '../lib/furigana'
import { useStore } from '../lib/store'
import { isSongOpen } from '../lib/songLock'
import { LockedSong } from '../components/LockedSong'
import { Grade, Progress } from '../components/ui'
import './media.css'

/** Tarjetas de «Canciones» en la portada de Temas. */
export function MediaSection({ start }: { start: StartQuiz }) {
  const completed = useStore((s) => s.completed)
  useStore((s) => s.pearls) // al comprar una canción, su tarjeta se abre
  return (
    <section className="media-section">
      <div className="karaoke-banner">
        <img src="./media/karaoke.webp" alt="" />
        <div className="karaoke-text">
          <h2>¡Empieza el karaoke!</h2>
          <p>Canciones japonesas para cantar y aprender</p>
        </div>
      </div>
      <div className="sub-grid">
        {SONGS.filter(isSongOpen).map((s) => {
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
      <div className="song-banners">{SONGS.filter((s) => !isSongOpen(s)).map((s) => <LockedSong key={s.id} song={s} />)}</div>
    </section>
  )
}
