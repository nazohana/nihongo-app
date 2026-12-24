import { useEffect, useMemo, useState } from 'react'
import { PRICES, SHOP_AVATARS } from '../data/shop'
import { photoImg } from '../lib/photo'
import { addDays, PIECES, weekOf } from '../lib/badges'
import { Ja, toKana } from '../lib/furigana'
import {
  askBuy, avatarKey, balance, brokenStreak, buy, isX2, itemKey, pastAvatars, pieceOffers, SAVE_DAYS, useCart, useDone, usePearls, x2Key, x2Start, type ExamLevel, type Product,
} from '../lib/pearls'
import type { StartQuiz } from '../App'
import { JLPT_LENGTH } from '../lib/jlpt'
import { examCover, useJlptTry } from './jlptTry'
import type { Story } from '../lib/stories'
import type { Song } from '../lib/types'
import { songOffer, weeklyStories } from '../lib/weekly'
import { setPhoto, streakDays, useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { photoName } from './Badges'
import { PEARL, Price } from './Pearls'
import { playPrize, type PrizeSound } from '../lib/sounds'
import { Puzzle } from './Puzzle'
import { Header } from './ui'
import './shop.css'

/** Entrada a la tienda desde Perfil */
export function ShopBanner({ onOpen }: { onOpen: () => void }) {
  return (
    <button className="shop-banner" onClick={onOpen}>
      <img src="./shop/tienda.webp" alt="" draggable={false} />
      <span className="shop-banner-text"><b>Tienda de perlas</b><span>Piezas del puzzle, avatares, canciones, historietas, exámenes y tu racha</span><span className="shop-banner-cta"><img src="./shop/perla.webp" alt="" draggable={false} /> ¡Ver productos!</span></span>
    </button>
  )
}

/** Producto de la tienda: al tocarlo se pide confirmación. Con `off`, dice por qué no se puede comprar aún. */
function Card({ p, note, off, wide }: { p: Product; note?: string; off?: string; wide?: boolean }) {
  return (
    <button className={`shop-card ${wide ? 'wide' : ''}`} disabled={!!off} onClick={() => askBuy(p)}>
      <span className="shop-art">{p.puzzle ? <Puzzle week={p.puzzle.week} count={p.puzzle.n} /> : <img src={p.img} alt="" loading="lazy" draggable={false} />}</span>
      <span className="shop-info">
        <b><Ja text={p.title} /></b>
        {(off ?? note) && <small>{off ?? note}</small>}
        <Price n={p.price} />
      </span>
    </button>
  )
}

/** Un intento del Test Real JLPT: al pagarlo empieza */
function ExamProduct({ level, start }: { level: ExamLevel; start: StartQuiz }) {
  const { title, open, label } = useJlptTry(level, start)
  return (
    <button className="shop-card" onClick={open}>
      <span className="shop-art"><img src={`./covers/${examCover(level)}.webp`} alt="" draggable={false} /></span>
      <span className="shop-info"><b>{title}</b><small>Un intento de {JLPT_LENGTH} preguntas</small>{label ? <span className="tag">{label}</span> : <Price n={PRICES.jlpt} />}</span>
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

const songProduct = (s: Song, week: string): Product => ({
  key: itemKey('cancion', s.id, week), price: PRICES.song, title: s.title, img: `./media/${s.id}.webp`, item: { es: s.es, place: 'karaoke' },
  text: `${s.es}. Desbloquea su karaoke y sus actividades para siempre.`, thanks: 'Ábrela cuando quieras en Temas: tiene su propia tarjeta dentro del header del karaoke.',
})
const storyProduct = (s: Story, week: string): Product => ({
  key: itemKey('historieta', s.id, week), price: PRICES.story, title: s.title, img: `./scenes/${s.pages[0].pic}.webp`, item: { es: 'Historieta con su quiz', place: 'historietas' },
  text: `Una historieta de ${s.pages.length} páginas con su quiz de 5 preguntas, para siempre.`, thanks: 'Ábrela cuando quieras en Temas: tiene su propia tarjeta dentro del header de las historietas.',
})

const FEW = 6

export function ShopView({ start, onBack }: { start: StartQuiz; onBack: () => void }) {
  const today = useToday()
  const done = useDone()
  const days = useStore((s) => s.days)
  const pearls = useStore((s) => s.pearls)
  const [all, setAll] = useState(false)
  const pieces = pieceOffers({ days, pearls })
  const broken = brokenStreak(done)
  const streak = streakDays(done.days, done.saved)
  const week = weekOf(today)
  const completed = useStore((s) => s.completed)
  const review = useStore((s) => s.review)
  const unlocked = useStore((s) => s.unlocked)
  const song = songOffer(pearls, week)
  const story = useMemo(() => weeklyStories({ pearls, completed, review, unlocked }, week).offer, [pearls, completed, review, unlocked, week])
  const mine = 'Ya es tuya: está en Temas. El lunes llega otra.'
  const past = pastAvatars({ days, pearls }).filter((id) => !(avatarKey(id) in pearls))
  return (
    <div className="page shop">
      <Header title="Tienda" jp="おみせ" onBack={onBack} />
      <img className="shop-hero" src="./shop/tienda.webp" alt="" draggable={false} />
      <p className="shop-how">Consigue perlas con las misiones y haciendo actividades cada día.</p>

      <section className="card-section">
        <h2>Piezas del puzzle</h2>
        {pieces.length ? (
          <>
            <p className="muted">Completa antes el puzzle de esta semana. Una pieza comprada no cuenta como día de estudio ni para tu racha.</p>
            <div className="shop-grid">
              {pieces.map(({ week, n, key, price }, i) => (
                <Card key={key} note={n === PIECES ? 'Completa el puzzle' : `Te quedas con ${n} de ${PIECES}`} off={i ? 'Primero consigue la anterior' : undefined} p={{
                  key, price, puzzle: { week, n }, title: `Pieza ${n} de ${PIECES}`,
                  text: n === PIECES ? 'La última pieza del puzzle de esta semana. Con ella te llevas también el avatar.' : 'La siguiente pieza del puzzle de esta semana. No cuenta como día de estudio.',
                  thanks: n === PIECES ? '¡Puzzle completo! El avatar de la semana ya es tuyo.' : `Ya tienes ${n} de las ${PIECES} piezas.`,
                }} />
              ))}
            </div>
          </>
        ) : <p className="muted">Ya has completado el puzzle de esta semana. El lunes empieza otro.</p>}
      </section>

      <section className="card-section">
        <h2>Experiencia doble</h2>
        {isX2(pearls, today) && <p className="x2-now"><span className="x2-tag">X2</span> Ahora está activa: cada test da el doble de experiencia hasta las 4:00.</p>}
        <Card wide note={`Se activa ${x2Start()}, no al comprarla.`} off={isX2(pearls, addDays(today, 1)) ? `Ya la tienes: se activa ${x2Start()} y dura 24 horas.` : undefined} p={{
          key: x2Key(addDays(today, 1)), price: PRICES.x2, img: './shop/x2.webp', title: 'X2 en experiencia durante 24 h',
          text: `Todos los tests te darán el doble de experiencia durante 24 horas. No empieza ahora: se activa ${x2Start()}.`,
          thanks: `Se activa ${x2Start()} y dura 24 horas.`,
        }} />
      </section>

      <section className="card-section">
        <h2>Examen JLPT</h2>
        <p className="muted">También está al final de los temas de cada nivel. A veces sale uno gratis en un omamori.</p>
        <div className="shop-grid"><ExamProduct level="N5" start={start} /><ExamProduct level="N4" start={start} /></div>
      </section>

      <section className="card-section">
        <h2>Salvador de racha</h2>
        {broken ? (
          <Card wide note={`Tenías ${broken.lost} días seguidos. Vuelves a ${broken.total}.`} p={{
            key: broken.key, price: PRICES.streak, img: './shop/racha.webp', title: 'Recupera tu última racha',
            text: `Une tu racha de ${broken.lost} días con la de ahora: te quedas con ${broken.total} días seguidos. Los días sin estudiar no suman ni dan piezas.`,
            thanks: `Tu racha vuelve a ser de ${broken.total} días.`,
          }} />
        ) : (
          <Card wide off={streak ? `Tu racha de ${streak} ${streak === 1 ? 'día' : 'días'} está a salvo. Si se corta, tienes ${SAVE_DAYS} días para recuperarla.` : `Cuando se corte una racha, tendrás ${SAVE_DAYS} días para recuperarla.`}
            p={{ key: '', price: PRICES.streak, img: './shop/racha.webp', title: 'Recupera tu última racha', text: '', thanks: '' }} />
        )}
      </section>

      {(song || story) && (
        <section className="card-section">
          <h2>Canción e historieta de la semana</h2>
          <p className="muted">Solo hasta el lunes, que llegan otras. Lo que compras se queda en Temas para siempre.</p>
          <div className="shop-grid">
            {song && <Card p={songProduct(song.item, week)} note={song.item.es} off={song.bought ? mine : undefined} />}
            {story && <Card p={storyProduct(story.item, week)} note="Historieta con su quiz" off={story.bought ? mine : undefined} />}
          </div>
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
          <p className="muted">Las ilustraciones de los puzzles que no completaste, para tu foto de perfil. No completan el puzzle de su semana.</p>
          <div className="shop-grid three">{(all ? past : past.slice(0, FEW)).map((id) => <Card key={id} p={avatar(id)} />)}</div>
          {past.length > FEW && !all && <button className="btn badge-more" onClick={() => setAll(true)}>Ver los {past.length}</button>}
        </section>
      )}
    </div>
  )
}

/** Confirmación de compra. `onPlace` lleva a la sección de Temas en la que está lo comprado. */
export function BuyModal({ onPlace }: { onPlace: (id: string) => void }) {
  const p = useCart()
  return p ? <Buy key={p.key} p={p} onPlace={onPlace} /> : null
}

/** Sonido de cada clase de compra, por su clave (lib/pearls.ts). La pieza del puzzle pone el suyo. */
const BUY_SOUND: Record<string, PrizeSound | undefined> = { avatar: 'avatar', cancion: 'cancion', historieta: 'historieta', racha: 'racha', x2: 'x2' }

function Buy({ p, onPlace }: { p: Product; onPlace: (id: string) => void }) {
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
    <div className={`modal buy ${bought ? 'party' : ''}`} onClick={close}>
      <div className="modal-card party-card" role="dialog" aria-modal="true" aria-label={toKana(p.title)} onClick={(e) => e.stopPropagation()}>
        <div className="party-body">
          {bought && <p className="party-jp" lang="ja">ありがとう！</p>}
          {bought && p.item ? (
            <span className="sub-card buy-card medal-pop">
              <span className="sub-img"><img src={p.img} alt="" draggable={false} /></span>
              <span className="sub-body"><span className="tag">Tuya</span><span className="li-title"><Ja text={p.title} /></span><span className="sub-desc">{p.item.es}</span></span>
            </span>
          ) : <span key={String(bought)} className={`shop-art big ${bought && !p.puzzle ? 'medal-pop' : ''}`}>{p.puzzle ? <Puzzle week={p.puzzle.week} count={p.puzzle.n} fresh={bought} /> : <img src={p.img} alt="" draggable={false} />}</span>}
          <h2>{bought ? (p.item ? '¡Es tuya!' : '¡Es tuyo!') : <Ja text={p.title} />}</h2>
          <p className="party-text">{bought ? p.thanks : p.text}</p>
          {!bought && p.price > 0 && <p className="buy-have">Tienes <img src={PEARL} alt="" /> <b>{have}</b>{left > 0 && <> · te faltan <b>{left}</b></>}</p>}
        </div>
        {bought ? (
          <>
            {p.photo && photo !== p.photo && <button className="btn wide" onClick={() => { setPhoto(p.photo!); close() }}>Poner de foto de perfil</button>}
            {p.item ? (
              <>
                <button className="btn primary wide" autoFocus onClick={() => { close(); onPlace(p.item!.place) }}>Ir a Temas</button>
                <button className="link promo-later" onClick={close}>Seguir en la tienda</button>
              </>
            ) : <button className="btn primary wide" autoFocus onClick={close}>Listo</button>}
          </>
        ) : (
          <>
            <button className="btn primary wide buy-btn" disabled={left > 0} onClick={() => {
              if (!buy(p.key, p.price)) return
              if (p.go) { close(); p.go.run(); return }
              setBought(true)
              const sound = BUY_SOUND[p.key.split('/')[1]]
              if (sound) playPrize(sound)
            }}>{p.price ? <>{p.go?.label ?? 'Comprar'} por <Price n={p.price} /></> : p.go?.label}</button>
            <button className="link promo-later" onClick={close}>Ahora no</button>
          </>
        )}
      </div>
    </div>
  )
}
