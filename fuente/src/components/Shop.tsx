import { useEffect, useState } from 'react'
import { PRICES, SHOP_AVATARS } from '../data/shop'
import { SONGS } from '../data/songs'
import { photoImg } from '../lib/appIcon'
import { badgeInfo, dayName, weekOf } from '../lib/badges'
import { Ja, toKana } from '../lib/furigana'
import {
  askBuy, avatarKey, badgeOffers, balance, brokenStreak, buy, pastAvatars, SAVE_DAYS, songKey, useCart, useDone, usePearls, type Product,
} from '../lib/pearls'
import { isSongOpen } from '../lib/songLock'
import type { Song } from '../lib/types'
import { setPhoto, streakDays, useStore } from '../lib/store'
import { Badge, photoName } from './Badges'
import { PEARL, Price } from './Pearls'
import { Header } from './ui'
import './shop.css'

/** Entrada a la tienda desde Perfil */
export function ShopBanner({ onOpen }: { onOpen: () => void }) {
  return (
    <button className="shop-banner" onClick={onOpen}>
      <img src="./shop/tienda.webp" alt="" draggable={false} />
      <span className="shop-banner-text"><b>Tienda de perlas</b><span>Badges, avatares, canciones y tu racha</span></span>
    </button>
  )
}

/** Producto de la tienda: al tocarlo se pide confirmación. Con `off`, dice por qué no se puede comprar aún. */
function Card({ p, note, off, wide }: { p: Product; note?: string; off?: string; wide?: boolean }) {
  return (
    <button className={`shop-card ${wide ? 'wide' : ''}`} disabled={!!off} onClick={() => askBuy(p)}>
      <span className="shop-art">{p.badge ? <Badge id={p.badge} /> : <img src={p.img} alt="" loading="lazy" draggable={false} />}</span>
      <span className="shop-info">
        <b><Ja text={p.title} /></b>
        {(off ?? note) && <small>{off ?? note}</small>}
        <Price n={p.price} />
      </span>
    </button>
  )
}

function OwnedAvatar({ photo }: { photo: string }) {
  const on = useStore((s) => s.photo) === photo
  return (
    <button className="shop-card" aria-pressed={on} onClick={() => setPhoto(photo)}>
      <span className="shop-art"><img src={photoImg(photo)} alt="" draggable={false} /></span>
      <span className="shop-info"><b>{photoName(photo)}</b><span className="tag">{on ? '✓ Es tu foto' : 'Poner de foto'}</span></span>
    </button>
  )
}

const avatar = (photo: string): Product => ({
  key: avatarKey(photo), price: PRICES.avatar, title: photoName(photo).split(',')[0], img: photoImg(photo), photo,
  text: 'Un avatar para tu foto de perfil. Es tuyo para siempre.', thanks: 'Ya lo tienes entre tus fotos de perfil.',
})

export const songProduct = (s: Song): Product => ({
  key: songKey(s.id), price: PRICES.song, title: s.title, img: `./media/${s.id}.webp`,
  text: `${s.es}. Desbloquea su karaoke y sus actividades para siempre.`, thanks: 'Ya puedes cantarla en Temas, en la sección del karaoke.',
})

const FEW = 6

export function ShopView({ onBack }: { onBack: () => void }) {
  const done = useDone()
  const studied = useStore((s) => s.days)
  const pearls = useStore((s) => s.pearls)
  const [all, setAll] = useState(false)
  const badges = badgeOffers(done, pearls)
  const broken = brokenStreak(done)
  const streak = streakDays(done.days, done.saved)
  const songs = SONGS.filter((s) => !isSongOpen(s))
  const past = pastAvatars(studied, done).filter((id) => !(avatarKey(id) in pearls))
  return (
    <div className="page shop">
      <Header title="Tienda" jp="おみせ" onBack={onBack} />
      <img className="shop-hero" src="./shop/tienda.webp" alt="" draggable={false} />
      <p className="shop-how">Consigue perlas en el omamori que sale al acabar cada test. Con un 70% o más de aciertos ganas de 30 a 50, y más si repartes el estudio en varios ratos del día.</p>

      <section className="card-section">
        <h2>Badges de la semana</h2>
        {badges.length ? (
          <>
            <p className="muted">Cada badge cumple un día de la semana, aunque no estudies. También cuenta para el diamante, el platino, la leyenda y tu racha.</p>
            <div className="shop-grid">
              {badges.map((b, i) => (
                <Card key={b.key} note={`Cumple el ${dayName(b.day)}`} off={i ? 'Primero consigue el anterior' : undefined} p={{
                  key: b.key, price: b.price, badge: b.id, title: badgeInfo(b.id)!.es,
                  text: `Llena el siguiente hueco de la semana y cumple el ${dayName(b.day)} sin tener que estudiar ese día.${b.last ? ' Con él completas la semana y te llevas también el diamante.' : ''}`,
                  thanks: `El ${dayName(b.day)} ya está cumplido.`,
                }} />
              ))}
            </div>
          </>
        ) : <p className="muted">Ya tienes todos los de esta semana. El lunes llegan otros.</p>}
      </section>

      <section className="card-section">
        <h2>Salvador de racha</h2>
        {broken ? (
          <Card wide note={`Tenías ${broken.lost} días seguidos. Vuelves a ${broken.total}.`} p={{
            key: broken.key, price: PRICES.streak, img: './shop/racha.webp', title: 'Recupera tu última racha',
            text: `Une tu racha de ${broken.lost} días con la de ahora: te quedas con ${broken.total} días seguidos. Los días sin estudiar no suman ni dan badges.`,
            thanks: `Tu racha vuelve a ser de ${broken.total} días.`,
          }} />
        ) : (
          <Card wide off={streak ? `Tu racha de ${streak} ${streak === 1 ? 'día' : 'días'} está a salvo. Si se corta, tienes ${SAVE_DAYS} días para recuperarla.` : `Cuando se corte una racha, tendrás ${SAVE_DAYS} días para recuperarla.`}
            p={{ key: '', price: PRICES.streak, img: './shop/racha.webp', title: 'Recupera tu última racha', text: '', thanks: '' }} />
        )}
      </section>

      {songs.length > 0 && (
        <section className="card-section">
          <h2>Canciones nuevas</h2>
          <p className="muted">Canciones tradicionales japonesas con karaoke y actividades.</p>
          <div className="shop-grid three">{songs.map((s) => <Card key={s.id} p={songProduct(s)} note={s.es} />)}</div>
        </section>
      )}

      <section className="card-section">
        <h2>Avatares exclusivos</h2>
        <p className="muted">Solo se consiguen aquí.</p>
        <div className="shop-grid three">
          {SHOP_AVATARS.map(({ id }) => {
            const photo = `tienda/${id}`
            return avatarKey(photo) in pearls ? <OwnedAvatar key={id} photo={photo} /> : <Card key={id} p={avatar(photo)} />
          })}
        </div>
      </section>

      {past.length > 0 && (
        <section className="card-section">
          <h2>Avatares de otras semanas</h2>
          <p className="muted">Los dibujos de los badges que se te escaparon, para tu foto de perfil.</p>
          <div className="shop-grid three">{(all ? past : past.slice(0, FEW)).map((id) => <Card key={id} p={avatar(id)} />)}</div>
          {past.length > FEW && !all && <button className="btn badge-more" onClick={() => setAll(true)}>Ver los {past.length}</button>}
        </section>
      )}
    </div>
  )
}

/** Confirmación de compra. Está en App porque también se compra desde Temas. */
export function BuyModal() {
  const p = useCart()
  return p ? <Buy key={p.key} p={p} /> : null
}

function Buy({ p }: { p: Product }) {
  const [bought, setBought] = useState(false)
  const have = usePearls()
  const total = useStore((s) => balance(s.pearls))
  const photo = useStore((s) => s.photo)
  const close = () => askBuy(null)
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  const left = p.price - total
  return (
    <div className="modal buy" onClick={close}>
      <div className="modal-card party-card" role="dialog" aria-modal="true" aria-label={toKana(p.title)} onClick={(e) => e.stopPropagation()}>
        <div className="party-body">
          {bought && <p className="party-jp" lang="ja">ありがとう！</p>}
          <span key={String(bought)} className={`shop-art big ${bought ? 'medal-pop' : ''}`}>{p.badge ? <Badge id={p.badge} loop /> : <img src={p.img} alt="" draggable={false} />}</span>
          <h2>{bought ? '¡Es tuyo!' : <Ja text={p.title} />}</h2>
          <p className="party-text">{bought ? p.thanks : p.text}</p>
          {!bought && <p className="buy-have">Tienes <img src={PEARL} alt="" /> <b>{have}</b>{left > 0 && <> · te faltan <b>{left}</b></>}</p>}
        </div>
        {bought ? (
          <>
            {p.photo && photo !== p.photo && <button className="btn wide" onClick={() => { setPhoto(p.photo!); close() }}>Poner de foto de perfil</button>}
            <button className="btn primary wide" autoFocus onClick={close}>Listo</button>
          </>
        ) : (
          <>
            <button className="btn primary wide buy-btn" disabled={left > 0} onClick={() => buy(p.key, p.price) && setBought(true)}>Comprar por <Price n={p.price} /></button>
            <button className="link promo-later" onClick={close}>Ahora no</button>
          </>
        )}
      </div>
    </div>
  )
}
