import { useEffect, useMemo, useRef, useState } from 'react'
import { useBack } from '../lib/back'
import { EXPERIENCE_DETAILS } from '../data/experiences'
import { EXPERIENCES, EXPERIENCES_OPEN, PRICES, shopAvatars, type Experience, type Food } from '../data/shop'
import { photoImg } from '../lib/photo'
import { addDays, addMonths, monthWord, PIECES, weekOf } from '../lib/badges'
import { Ja, toKana } from '../lib/furigana'
import {
  askBuy, avatarKey, balance, brokenStreak, boostKey, boostOn, boostStart, buy, experienceKey, itemKey, pastAvatars, pieceOffers, protectorKey, protectors, useCart, useDone, usePearls, type Boost, type ExamLevel, type Product,
} from '../lib/pearls'
import type { StartQuiz } from '../App'
import { JLPT_LENGTH } from '../lib/jlpt'
import { examCover, useJlptTry } from './jlptTry'
import type { Story } from '../lib/stories'
import type { Song } from '../lib/types'
import { songOffer, weeklyStories } from '../lib/weekly'
import { lastDay } from '../lib/year'
import { setPhoto, useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { Deadline } from './Deadline'
import { photoName } from './Badges'
import { PEARL, Price } from './Pearls'
import { playPrize, type PrizeSound } from '../lib/sounds'
import { Stone } from './Stone'
import { foodImg, SpiritNow, spiritName } from './Spirit'
import { careAfter, spiritOf, FEAST_DAYS, foodKey, foodsFor, kindName, useCare, type Care } from '../lib/spirits'
import { moodImg } from '../data/spirits'
import { HeroHeader, ImgTag, SectionHero } from './ui'
import './shop.css'

/** Entrada a la tienda desde Perfil */
export function ShopBanner({ onOpen }: { onOpen: () => void }) {
  return (
    <button className="shop-banner" onClick={onOpen}>
      <img src="./shop/tienda.webp" alt="" draggable={false} />
      <span className="shop-banner-text"><b>Tienda de perlas</b><span>Comida para tu espíritu, piezas místicas, canciones, historietas, exámenes, experiencias y tu racha</span><span className="shop-banner-cta"><img src="./shop/perla.webp" alt="" draggable={false} /> ¡Ver productos!</span></span>
    </button>
  )
}

/** Producto de la tienda: al tocarlo se pide confirmación. Con `off`, dice por qué no se puede comprar aún. */
function Card({ p, note, off, wide }: { p: Product; note?: string; off?: string; wide?: boolean }) {
  return (
    <button className={`shop-card ${wide ? 'wide' : ''}`} disabled={!!off} onClick={() => askBuy(p)}>
      <span className="shop-art">{p.puzzle ? <Stone week={p.puzzle.week} count={p.puzzle.n} /> : <img src={p.img} alt="" loading="lazy" draggable={false} />}{p.free && <ImgTag text={p.free} />}</span>
      <span className="shop-info">
        <b><Ja text={p.title} /></b>
        {(off ?? note) && <small>{off ?? note}</small>}
        {!p.free && <Price n={p.price} />}
      </span>
    </button>
  )
}

/** Experiencia: abre su detalle, también si aún no se vende o ya se tiene este mes */
function ExperienceCard({ e, mine, wide, onOpen }: { e: Experience; mine: boolean; wide: boolean; onOpen: () => void }) {
  return (
    <button id={`exp-${e.id}`} className={`shop-card exp-card ${wide ? 'wide' : ''}`} onClick={onOpen}>
      <span className="shop-art">
        <img src={`./shop/exp-${e.id}.webp`} alt="" loading="lazy" draggable={false} />
        {(mine || !EXPERIENCES_OPEN) && <ImgTag text={mine ? 'Tuya este mes' : 'Próximamente'} />}
      </span>
      <span className="shop-info">
        <b>{e.title}</b>
        <small>{e.note}</small>
        {/* Parece un botón, pero toda la carta es el botón que abre el detalle: ahí se consigue */}
        <span className={`exp-price ${mine || !EXPERIENCES_OPEN ? 'off' : ''}`}><Price n={e.price} /></span>
      </span>
    </button>
  )
}

/** Página de una experiencia: fotos, qué se hace y el botón, desactivado mientras no se venda */
function ExperienceView({ e, group, mine, nextMonth, today, onBack }: { e: Experience; group: string; mine: boolean; nextMonth: string; today: string; onBack: () => void }) {
  const d = EXPERIENCE_DETAILS[e.id]
  const photo = (n: number) => `./experiencias/${e.id}-${n}.webp`
  return (
    <div className="page exp">
      <HeroHeader over={group} title={e.title} jp={d.jp} img={photo(1)} onBack={onBack} />
      <p className="exp-intro">{d.intro}</p>
      <div className="exp-photos">{d.photos.map((alt, i) => <img key={alt} src={photo(i + 2)} alt={alt} draggable={false} />)}</div>
      <small className="exp-ai">Fotos orientativas, hechas con IA.</small>
      <section className="card-section">
        <h2>Qué harás</h2>
        <ol className="exp-steps">
          {d.steps.map((s, i) => <li key={s.title}><span className="exp-num" aria-hidden>{i + 1}</span><div><b>{s.title}</b><p>{s.text}</p></div></li>)}
        </ol>
      </section>
      <section className="card-section">
        <h2>Antes de apuntarte</h2>
        <ul className="exp-steps">
          {[...d.notes, `Se puede conseguir una vez al mes y vuelve el día 1.${EXPERIENCES_OPEN ? '' : ' La estamos preparando, así que algún detalle puede cambiar.'}`].map((n) => <li key={n}><p>{n}</p></li>)}
        </ul>
      </section>
      <div className="exp-buy">
        <Price n={e.price} />
        <button className="btn primary" disabled={!EXPERIENCES_OPEN || mine} onClick={() => askBuy(experience(e, today))}>{!EXPERIENCES_OPEN ? 'Próximamente' : mine ? `Vuelve el 1 de ${nextMonth}` : 'Obtener'}</button>
      </div>
    </div>
  )
}

/** Un intento del Test JLPT: al pagarlo empieza */
function ExamProduct({ level, start }: { level: ExamLevel; start: StartQuiz }) {
  const { title, open, label, first } = useJlptTry(level, start)
  return (
    <button className="shop-card" onClick={open}>
      <span className="shop-art"><img src={`./covers/${examCover(level)}.webp`} alt="" draggable={false} />{label && <ImgTag text={first ? 'Primer intento gratis' : label} />}</span>
      <span className="shop-info"><b>{title}</b><small>Un intento de {JLPT_LENGTH} preguntas</small>{!label && <Price n={PRICES.jlpt[level]} />}</span>
    </button>
  )
}

function OwnedAvatar({ photo }: { photo: string }) {
  const on = useStore((s) => s.photo) === photo
  return (
    <button className="shop-card" aria-pressed={on} onClick={() => setPhoto(photo)}>
      <span className="shop-art"><img src={photoImg(photo)} alt="" draggable={false} /><ImgTag text={on ? '✓ Te acompaña' : 'Que me acompañe'} /></span>
      <span className="shop-info"><b>{photoName(photo)}</b></span>
    </button>
  )
}

const avatar = (photo: string): Product => ({
  key: avatarKey(photo), price: PRICES.avatar, title: photoName(photo).split(',')[0], img: photoImg(photo), photo,
  text: `${spiritOf(photo)?.kind === 'yokai' ? 'Un yokai' : 'Un kami'} para acompañarte. Es tuyo para siempre.`, thanks: 'Ya es tuyo. Descansa hasta que lo elijas en Perfil.',
})

const songProduct = (s: Song, week: string): Product => ({
  key: itemKey('cancion', s.id, week), price: PRICES.song, title: s.title, img: `./media/${s.id}.webp`, item: { es: s.es, place: 'karaoke' },
  text: `${s.es}. Desbloquea su karaoke y sus actividades para siempre.`, thanks: 'Ábrela cuando quieras en Home: tiene su propia tarjeta dentro del header del karaoke.',
})
const storyProduct = (s: Story, week: string): Product => ({
  key: itemKey('historieta', s.id, week), price: PRICES.story, title: s.title, img: `./scenes/${s.pages[0].pic}.webp`, item: { es: 'Historieta con su quiz', place: 'historietas' },
  text: `Una historieta de ${s.pages.length} páginas con su quiz de 5 preguntas, para siempre.`, thanks: 'Ábrela cuando quieras en Home: tiene su propia tarjeta dentro del header de las historietas.',
})

/** Qué hace una comida, según quién la come */
const foodNote = (f: Food) => (f.kind ? `Lo alimenta ${f.days === 1 ? '1 día' : `${f.days} días`}` : 'Lo cura del todo')
/** Comida para el espíritu que acompaña. Al comprarla se la come él solo; si no tiene hambre, la guarda. `price`: por si está rebajada. */
export function foodProduct(f: Food, care: Care, photo: string | undefined, price = f.price): Product {
  const after = careAfter(f.id), name = spiritName(photo), saved = (after?.stock ?? 0) - care.stock
  return {
    key: foodKey(f.id), price, title: f.name, img: foodImg(f.id), after: after?.art && moodImg(after.art, after.mood), done: '¡Ñam, ñam!',
    text: f.kind ? `${foodNote(f)} aunque no practiques. Se la come solo cuando tiene hambre; mientras tanto se guarda y no caduca.` : `Le quita toda el hambre y la tristeza, y lo deja muy contento ${FEAST_DAYS} días aunque no practiques.`,
    thanks: !f.kind ? `${name} está muy contento.` : !after?.hunger && saved < f.days ? `${name} ya no tiene hambre.` : saved > 0 ? `${name} no tiene hambre ahora: se guarda para el día que no practiques.` : `${name} se lo ha comido, pero aún tiene hambre de ${after?.hunger === 1 ? '1 día' : `${after?.hunger} días`}.`,
  }
}

const experience = (e: Experience, today: string): Product => ({
  key: experienceKey(e.id, today), price: e.price, title: e.title, img: `./shop/exp-${e.id}.webp`,
  text: `${e.note}. Puedes conseguirla una vez al mes.`, thanks: 'Ya es tuya este mes.',
})

const FEW = 6
const TIMES: Record<Boost, string> = { 2: 'doble', 3: 'triple' }

/** Secciones a las que se puede llegar directamente: su id en la página */
export const SAVER_PLACE = 'salvador', FOOD_PLACE = 'comida'

const protector = { text: 'Mantiene tu racha un día que no estudies. Se gasta solo y no caduca.', thanks: 'Se usará solo el día que no estudies. Lo verás en tu calendario de racha.' }

/** `at`: sección en la que se abre, en lugar de arriba */
export function ShopView({ start, at, onBack }: { start: StartQuiz; at?: string; onBack: () => void }) {
  const today = useToday()
  const done = useDone()
  const days = useStore((s) => s.days)
  const pearls = useStore((s) => s.pearls)
  const [all, setAll] = useState(false)
  /** Experiencia abierta; al volver, la tienda queda en su tarjeta */
  const [open, setOpen] = useState('')
  const last = useRef('')
  useBack(!!open, () => setOpen(''))
  useEffect(() => {
    if (!open && last.current) document.getElementById(`exp-${last.current}`)?.scrollIntoView({ block: 'center' })
    last.current = open
  }, [open])
  // Después de que la cabecera ponga la pantalla arriba
  useEffect(() => { if (at) document.getElementById(at)?.scrollIntoView({ block: 'start' }) }, [at])
  const care = useCare()
  const photo = useStore((s) => s.photo)
  const pieces = pieceOffers({ days, pearls })
  const broken = brokenStreak(done)
  const shields = protectors({ days, pearls })
  const need = (broken?.gap.length ?? 0) - shields
  const month = monthWord(today.slice(0, 7))
  const nextMonth = monthWord(addMonths(today.slice(0, 7), 1))
  const tomorrow = addDays(today, 1)
  const active = boostOn(pearls, today), coming = boostOn(pearls, tomorrow)
  const week = weekOf(today)
  const completed = useStore((s) => s.completed)
  const review = useStore((s) => s.review)
  const unlocked = useStore((s) => s.unlocked)
  const song = songOffer(pearls, week)
  const story = useMemo(() => weeklyStories({ pearls, completed, review, unlocked }, week).offer, [pearls, completed, review, unlocked, week])
  const mine = 'Ya es tuya: está en Home. El lunes llega otra.'
  const kamis = shopAvatars(today.slice(0, 7)).map(({ id }) => `tienda/${id}`)
  const past = pastAvatars({ days, pearls }).filter((id) => !(avatarKey(id) in pearls))
  for (const g of EXPERIENCES) for (const e of g.items)
    if (e.id === open) return <ExperienceView e={e} group={g.title} mine={experienceKey(e.id, today) in pearls} nextMonth={nextMonth} today={today} onBack={() => setOpen('')} />
  return (
    <div className="page shop">
      <HeroHeader title="Tienda" jp="おみせ" img="./shop/tienda.webp" onBack={onBack} />
      <p className="hero-lead">Consigue perlas con las misiones y haciendo actividades cada día.</p>

      {care && (
        <section className="card-section" id={FOOD_PLACE}>
          <h2>Comida para tu espíritu</h2>
          <SpiritNow />
          <p className="muted">Practicar también lo alimenta. Lo que ves es comida de {kindName(care.kind).toLowerCase()}, porque es quien te acompaña ahora.</p>
          <div className="shop-grid three">{foodsFor(care.kind).map((f) => <Card key={f.id} note={foodNote(f)} p={foodProduct(f, care, photo)} />)}</div>
        </section>
      )}

      {/* Un apartado sin nada disponible ni «Próximamente» no se enseña */}
      {pieces.length > 0 && (
        <section className="card-section">
          <h2>Piezas místicas</h2>
          <p className="muted">Completa antes la piedra de esta semana e invoca a su espíritu. Una pieza comprada no cuenta como día de estudio ni para tu racha.</p>
          <div className="shop-grid">
            {pieces.map(({ week, n, key, price }, i) => (
              <Card key={key} note={n === PIECES ? 'Completa la piedra' : `Te quedas con ${n} de ${PIECES}`} off={i ? 'Primero consigue la anterior' : undefined} p={{
                key, price, puzzle: { week, n }, title: `Pieza mística ${n} de ${PIECES}`,
                text: n === PIECES ? 'La última pieza mística de esta semana. Con ella invocas a tu espíritu.' : 'La siguiente pieza mística de esta semana. No cuenta como día de estudio.',
                thanks: n === PIECES ? '¡La piedra está completa! Algo se mueve dentro…' : `Ya tienes ${n} de las ${PIECES} piezas místicas.`,
              }} />
            ))}
          </div>
        </section>
      )}

      {!coming && (
        <section className="card-section">
          <h2>Más experiencia</h2>
          {active && <p className="x2-now"><span className="x2-tag">X{active}</span> Ahora está activo: cada test da el {TIMES[active]} de experiencia hasta las 24:00.</p>}
          <p className="muted">Dura 24 horas y se activa {boostStart(tomorrow)}, no al comprarlo. Solo puede haber uno por día.</p>
          <div className="shop-grid">
            {([2, 3] as const).map((n) => (
              <Card key={n} note={`El ${TIMES[n]} en todos los tests`} p={{
                key: boostKey(n, tomorrow), price: PRICES[`x${n}`], img: `./shop/x${n}.webp`, title: `X${n} en experiencia durante 24 h`,
                text: `Todos los tests te darán el ${TIMES[n]} de experiencia durante 24 horas. No empieza ahora: se activa ${boostStart(tomorrow)}.`,
                thanks: `Se activa ${boostStart(tomorrow)} y dura 24 horas.`,
              }} />
            ))}
          </div>
        </section>
      )}

      <section className="card-section">
        <h2>Examen JLPT</h2>
        <p className="muted">También está al final de los temas de cada nivel. A veces sale uno gratis en un omamori.</p>
        <div className="shop-grid"><ExamProduct level="N5" start={start} /><ExamProduct level="N4" start={start} /></div>
      </section>

      <section className="card-section" id={SAVER_PLACE}>
        <h2>Protector de racha</h2>
        <p className="muted">Mantiene tu racha un día que no estudies. Se gasta solo y no caduca. Cada mes recibes uno gratis. {shields ? <b>Tienes {shields}.</b> : 'Ahora no tienes ninguno.'}</p>
        {broken && <p className="muted">Tu racha de {broken.lost} días se ha cortado. Con {need} {need === 1 ? 'protector' : 'protectores'} más la recuperas y se queda en {broken.total}.</p>}
        <div className="shop-stack">
          <Card wide note="Puedes guardar varios" p={{ key: protectorKey(), price: PRICES.streak, img: './shop/protector.webp', title: 'Protector de racha', ...protector }} />
        </div>
      </section>

      {((song && !song.bought) || (story && !story.bought)) && (
        <section className="card-section">
          <h2>Canción e historieta de la semana</h2>
          <Deadline weekly last={addDays(week, 6)} />
          <p className="muted">El lunes llegan otras. Lo que compras se queda en Home para siempre.</p>
          <div className="shop-grid">
            {song && <Card p={songProduct(song.item, week)} note={song.item.es} off={song.bought ? mine : undefined} />}
            {story && <Card p={storyProduct(story.item, week)} note="Historieta con su quiz" off={story.bought ? mine : undefined} />}
          </div>
        </section>
      )}

      {kamis.some((photo) => !(avatarKey(photo) in pearls)) && (
        <section className="card-section">
          <SectionHero title="Espíritus únicos" jp="せいれいたち" img="./shop/cab-avatares.webp">
            <span className="hero-head-sub">Kamis y yokais exclusivos de este mes</span>
          </SectionHero>
          <Deadline last={lastDay(today.slice(0, 7))} />
          <p className="muted">El 1 de {nextMonth} llegan otros. Los que compras son tuyos para siempre.</p>
          <div className={`shop-grid ${kamis.length === 4 ? 'four' : 'three'}`}>
            {kamis.map((photo) => (avatarKey(photo) in pearls ? <OwnedAvatar key={photo} photo={photo} /> : <Card key={photo} p={avatar(photo)} />))}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section className="card-section">
          <h2>Espíritus de otras semanas</h2>
          <p className="muted">Los que se quedaron dormidos porque no completaste su piedra.</p>
          <div className="shop-grid three">{(all ? past : past.slice(0, FEW)).map((id) => <Card key={id} p={avatar(id)} />)}</div>
          {past.length > FEW && !all && <button className="btn badge-more" onClick={() => setAll(true)}>Ver los {past.length}</button>}
        </section>
      )}

      {EXPERIENCES.filter((g) => !EXPERIENCES_OPEN || g.items.some((e) => !(experienceKey(e.id, today) in pearls))).map((g) => (
        <section key={g.id} className="card-section">
          <SectionHero title={g.title} jp={g.jp} img={`./shop/cab-${g.id}.webp`} />
          <p className="muted">{g.text} {g.items.length > 1 ? 'Cada una se puede conseguir' : 'Se puede conseguir'} una vez al mes y vuelve el día 1.</p>
          <div className={g.items.length > 1 ? 'shop-grid four' : 'shop-stack'}>
            {g.items.map((e) => <ExperienceCard key={e.id} e={e} mine={experienceKey(e.id, today) in pearls} wide={g.items.length === 1} onOpen={() => setOpen(e.id)} />)}
          </div>
        </section>
      ))}
    </div>
  )
}

/** Confirmación de compra. `onPlace` lleva a la sección de Temas en la que está lo comprado. */
export function BuyModal({ onPlace }: { onPlace: (id: string) => void }) {
  const p = useCart()
  return p ? <Buy key={p.key} p={p} onPlace={onPlace} /> : null
}

/** Sonido de cada clase de compra, por su clave (lib/pearls.ts). La pieza mística pone el suyo. */
const BUY_SOUND: Record<string, PrizeSound | undefined> = { avatar: 'avatar', cancion: 'cancion', historieta: 'historieta', comida: 'comida', protector: 'racha', x2: 'x2', x3: 'x3' }

function Buy({ p, onPlace }: { p: Product; onPlace: (id: string) => void }) {
  const [bought, setBought] = useState(false)
  const have = usePearls()
  const total = useStore((s) => balance(s.pearls))
  const photo = useStore((s) => s.photo)
  const close = () => askBuy(null)
  useBack(true, close)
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
          {bought && <p className="party-jp" lang="ja"><Ja text="ありがとう！" /></p>}
          {bought && p.item ? (
            <span className="sub-card buy-card medal-pop">
              <span className="sub-img"><img src={p.img} alt="" draggable={false} /><ImgTag text="Tuya" /></span>
              <span className="sub-body"><span className="li-title"><Ja text={p.title} /></span><span className="sub-desc">{p.item.es}</span></span>
            </span>
          ) : <span key={String(bought)} className={`shop-art big ${bought && !p.puzzle ? 'medal-pop' : ''}`}>{p.puzzle ? <Stone week={p.puzzle.week} count={p.puzzle.n} fresh={bought} /> : <img src={bought && p.after ? p.after : p.img} alt="" draggable={false} />}</span>}
          <h2>{bought ? p.done ?? (p.item ? '¡Es tuya!' : '¡Es tuyo!') : <Ja text={p.title} />}</h2>
          <p className="party-text">{bought ? p.thanks : p.text}</p>
          {!bought && p.price > 0 && <p className="buy-have">Tienes <img src={PEARL} alt="" /> <b>{have}</b>{left > 0 && <> · te faltan <b>{left}</b></>}</p>}
        </div>
        {bought ? (
          <>
            {p.photo && photo !== p.photo && <button className="btn wide" onClick={() => { setPhoto(p.photo!); close() }}>Que me acompañe</button>}
            {p.item ? (
              <>
                <button className="btn primary wide" autoFocus onClick={() => { close(); onPlace(p.item!.place) }}>Ir a Home</button>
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
            }}>{p.price ? <>{p.go?.label ?? 'Comprar'} por <Price n={p.price} /></> : p.go?.label ?? p.free}</button>
            <button className="link promo-later" onClick={close}>Ahora no</button>
          </>
        )}
      </div>
    </div>
  )
}
