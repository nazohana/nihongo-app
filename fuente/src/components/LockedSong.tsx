import { Ja } from '../lib/furigana'
import { askBuy } from '../lib/pearls'
import type { Song } from '../lib/types'
import { Price } from './Pearls'
import { songProduct } from './Shop'
import { Icon } from './ui'
import './shop.css'

/** Banner sepia de una canción bloqueada; al tocarlo se compra con perlas. */
export function LockedSong({ song }: { song: Song }) {
  const p = songProduct(song)
  return (
    <button className="song-banner" onClick={() => askBuy(p)}>
      <img className="song-banner-art" src={p.img} alt="" loading="lazy" draggable={false} />
      <span className="song-banner-text">
        <b><Ja text={song.title} /></b>
        <span>{song.es}</span>
      </span>
      <span className="song-banner-lock"><Icon name="lock" size={34} /><Price n={p.price} /><span className="sr-only">Canción bloqueada</span></span>
    </button>
  )
}
