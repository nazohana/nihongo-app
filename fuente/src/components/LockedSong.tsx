import type { Song } from '../lib/types'
import { Ja } from '../lib/furigana'
import { Icon } from './ui'

/** Tarjeta de una canción que aún no se ha desbloqueado. */
export function LockedSong({ song }: { song: Song }) {
  return (
    <div className="sub-card song-locked">
      <span className="sub-img"><img src={`./media/${song.id}.webp`} alt="" loading="lazy" /></span>
      <span className="song-lock"><Icon name="lock" size={28} /></span>
      <span className="sub-body">
        <span className="li-title"><Ja text={song.title} /></span>
        <span className="sub-desc">{song.es}</span>
        <span className="sub-foot"><span className="tag">1000 perlas</span></span>
      </span>
    </div>
  )
}
