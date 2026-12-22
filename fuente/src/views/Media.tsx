import type { StartQuiz } from '../App'
import { SONGS } from '../data/songs'
import { buildManga, buildSong } from '../lib/media'
import { Ja, toKana } from '../lib/furigana'
import { useStore } from '../lib/store'
import { Grade, Icon, Progress } from '../components/ui'

/** Tarjetas de «Manga y canciones» en la portada de Temas. */
export function MediaSection({ start }: { start: StartQuiz }) {
  const completed = useStore((s) => s.completed)
  return (
    <section className="card-section media-section">
      <h2><Icon name="audio" size={28} /> Manga y canciones</h2>
      <p className="muted">Averigua qué dicen los personajes de una viñeta, o escucha una canción con la letra en modo karaoke. Toca cualquier palabra para guardarla en Repaso.</p>
      <div className="sub-grid">
        <button className="sub-card" onClick={() => start({ title: '¿Qué ha dicho el personaje?', scope: 'manga', activities: buildManga(), completes: ['manga'] })}>
          <span className="sub-img"><img src="./media/manga.webp" alt="" loading="lazy" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} /></span>
          <Grade pct={completed.manga} />
          <span className="sub-body">
            <span className="li-title">¿Qué ha dicho el personaje?</span>
            <span className="sub-desc">Viñetas en japonés con 4 traducciones posibles</span>
            <span className="sub-foot">{completed.manga === undefined ? <span className="tag">Sin empezar</span> : <Progress pct={completed.manga} />}<span className="tag">Manga</span></span>
          </span>
        </button>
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
