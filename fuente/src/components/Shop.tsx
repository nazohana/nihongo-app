import { Daruma } from './Daruma'
import { prizeBack } from '../lib/pattern'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useBack } from '../lib/back'
import { EXPERIENCE_DETAILS } from '../data/experiences'
import { EXPERIENCES, EXPERIENCES_OPEN, FOODS, PACKS, PRICES, PROMOS, shopAvatars, type Experience, type Promo } from '../data/shop'
import { photoImg } from '../lib/photo'
import { addDays, addMonths, monthWord, PIECES, weekBadge, weekOf } from '../lib/badges'
import { Ja, toKana } from '../lib/furigana'
import {
  askBuy, avatarKey, balance, brokenStreak, boostTaken, buy, experienceKey, itemKey, pastAvatars, pieceOffers, protectors, useCart, useDone, type Boost, type ExamLevel, type Product,
} from '../lib/pearls'
import { dealsOf, withDeal } from '../lib/deals'
import { boostProduct, foodProduct, pieceProduct, protectorProduct, type Item } from '../lib/products'
import type { StartQuiz } from '../App'
import { JLPT_LENGTH } from '../lib/jlpt'
import { examLoose, useJlptTry } from './jlptTry'
import type { Story } from '../lib/stories'
import type { Song } from '../lib/types'
import { songOffers, weeklyStories } from '../lib/weekly'
import { lastDay } from '../lib/year'
import { markSeen, setPhoto, useStore } from '../lib/store'
import { timeLeft, useBoost, useBoostEnd, useToday } from '../lib/today'
import { Deadline } from './Deadline'
import { photoName, Summon } from './Badges'
import { BuyButton, useShort } from './BuyButton'
import { Sheet } from './Sheet'
import { LooseBig, LooseMedal, Medal, PicMedal } from './Medal'
import { PriceCta, DealPrice, Price } from './Pearls'
import { loadPrize, playPrize, type PrizeSound } from '../lib/sounds'
import { BoostPrize, gourdImg } from './Gourd'
import { Stone } from './Stone'
import { SpiritButtons } from './Spirit'
import { FOOD, kindName, spiritOf, useCare, useMood } from '../lib/spirits'
import { fedOf, sceneMs, sceneOf, type Fed } from '../lib/animos'
import { Screen } from './AfterTest'
import { Animo, loadScene } from './Animo'
import { SPIRIT_BG, type Mood, type SpiritKind } from '../data/spirits'
import { Face, SpiritBody } from './Face'
import { dot, dotted } from '../lib/dot'
import { showSnack } from './Snackbar'
import { HeroHeader, ImgTag, SectionHero } from './ui'
import { Unlock } from './Unlock'
import './shop.css'
import './deals.css'

/** Entrada a la tienda desde Perfil */
export function ShopBanner({ onOpen }: { onOpen: () => void }) {
  return (
    <button className="shop-banner" onClick={onOpen}>
      <img src="./shop/tienda.webp" alt="" draggable={false} />
      <span className="shop-banner-text"><b>Tienda de perlas</b><span>Comida para tu espíritu, piezas místicas, canciones, historietas, exámenes, experiencias y tu racha</span><span className="shop-banner-cta"><img src="./shop/perla.webp" alt="" draggable={false} /> ¡Ver productos!</span></span>
    </button>
  )
}

/** Un espíritu en la tienda: en su círculo, sobre su color */
const SpiritArt = ({ photo, mood }: { photo: string; mood?: Mood }) => {
  const art = spiritOf(photo)?.art
  return art ? <Medal color={SPIRIT_BG[art]}><Face photo={photo} mood={mood} /></Medal> : <PicMedal img={photoImg(photo)} />
}
export const ProductArt = ({ p }: { p: Product }) => (p.photo ? <SpiritArt photo={p.photo} /> : p.loose ? <LooseMedal id={p.loose} mark={p.sign} /> : <PicMedal img={p.img!} />)

/** Producto de la tienda: al tocarlo se pide confirmación. Con `off`, dice por qué no se puede comprar aún. */
function Card({ p, note, kind, tag, off, sold, wide }: { p: Product; note?: string; /** Su categoría, si no lleva otra etiqueta */ tag?: string; kind?: SpiritKind; off?: string; /** Ya comprado esta semana: vuelve el lunes */ sold?: boolean; wide?: boolean }) {
  return (
    <button className={`shop-card ${wide ? 'wide' : ''}`} disabled={!!off || sold} onClick={() => askBuy(p)}>
      <span className="shop-art"><ProductArt p={p} />{sold ? <ImgTag text="✓ Comprada" /> : p.free ? <ImgTag text={p.free} /> : p.deal ? <ImgTag text={`Ganga −${p.deal.off} %`} /> : tag && <ImgTag text={tag} />}</span>
      <span className="shop-info">
        {kind && <span className={`kind-tag kind-${kind}`}>{kindName(kind)}</span>}
        <b><Ja text={p.title} /></b>
        {(off ?? note) && <small>{dotted(off ?? note)}</small>}
        <PriceCta>{sold ? 'El lunes' : p.free ? 'Gratis' : <DealPrice n={p.price} was={p.deal?.was} />}</PriceCta>
      </span>
    </button>
  )
}

const ItemCard = ({ p, off, sold, wide }: { p: Item; off?: string; sold?: boolean; wide?: boolean }) => <Card p={p} note={p.note} kind={p.kind} off={off} sold={sold} wide={wide} />

/** Perlas con dinero real. Aún no se cobra nada: al tocar un pack solo sale un aviso, y no da perlas */
const PearlPacks = () => (
  <section className="card-section">
    <h2>Comprar perlas</h2>
    <p className="muted">Si no quieres esperar, llévate un puñado. O un cofre entero.</p>
    <div className="shop-grid four">
      {PACKS.map(({ n, eur }) => (
        <button key={n} className="shop-card" onClick={() => showSnack({ text: 'La compra de perlas aún no está disponible.' })}>
          <span className="shop-art"><LooseMedal id={`perlas-${n}`} /></span>
          <span className="shop-info">
            <b>{n} perlas</b>
            <PriceCta>{eur.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}</PriceCta>
          </span>
        </button>
      ))}
    </div>
  </section>
)

/** El X2 y el X3 mientras hay uno activo: en beige, sin poder comprarse y con el tiempo que le queda al activo */
function RestingBoost({ n }: { n: Boost }) {
  const active = useBoost(), until = useBoostEnd(), p = boostProduct(n)
  return (
    <button className="shop-card resting" disabled>
      <span className="shop-art"><ProductArt p={p} />{active === n && <ImgTag text="Activo" />}</span>
      <span className="shop-info">
        <b><Ja text={p.title} /></b>
        <small>{dotted(p.note)}</small>
        <PriceCta off>{active ? timeLeft(until - Date.now()) : 'Mañana'}</PriceCta>
      </span>
    </button>
  )
}

/** Experiencia: abre su detalle, también si aún no se vende o ya se tiene este mes */
function ExperienceCard({ e, mine, wide, onOpen }: { e: Experience; mine: boolean; wide: boolean; onOpen: () => void }) {
  return (
    <button id={`exp-${e.id}`} className={`shop-card exp-card ${wide ? 'wide' : ''}`} onClick={onOpen}>
      <span className={`shop-art ${EXPERIENCES_OPEN ? '' : 'soon'}`}>
        <PicMedal img={`./shop/exp-${e.id}.webp`} />
        {(mine || !EXPERIENCES_OPEN) && <ImgTag text={mine ? 'Tuya este mes' : 'Próximamente'} />}
      </span>
      <span className="shop-info">
        <b>{e.title}</b>
        <small>{dot(e.note)}</small>
        <PriceCta off={mine || !EXPERIENCES_OPEN}><Price n={e.price} /></PriceCta>
      </span>
    </button>
  )
}

/** Promoción amiga: abre su página o, si aún no la tiene, dice que no está disponible */
function PromoCard({ p }: { p: Promo }) {
  const inside = (
    <>
      <span className={`shop-art ${p.url ? '' : 'soon'}`}><PicMedal img={`./shop/promo-${p.id}.webp`} />{!p.url && <ImgTag text="Próximamente" />}</span>
      <span className="shop-info">
        <b>{p.title}</b>
        <small>{dot(p.note)}</small>
        {p.url && p.code && <small>Código: <strong>{p.code}</strong></small>}
        <PriceCta off={!p.url}>{p.offer}</PriceCta>
      </span>
    </>
  )
  return p.url
    ? <a className="shop-card" href={p.url} target="_blank" rel="noopener noreferrer">{inside}</a>
    : <button className="shop-card" aria-disabled onClick={() => showSnack({ text: 'Esta promoción no está disponible actualmente.' })}>{inside}</button>
}

const PromoSection = ({ list }: { list: Promo[] }) => list.length > 0 && (
  <section className="card-section">
    <SectionHero title="Promociones amigas" jp="お友達{ともだち}の 特典{とくてん}" img="./shop/cab-promociones.webp" />
    <p className="muted">Ventajas para disfrutar de Japón también fuera de la app.</p>
    <div className="shop-grid three promo-grid">{list.map((p) => <PromoCard key={p.id} p={p} />)}</div>
  </section>
)

/** Una experiencia, en una hoja a pantalla completa: fotos, qué se hace y el botón, fijo abajo y desactivado si no se puede conseguir */
function ExperienceView({ e, group, mine, nextMonth, today, onClose }: { e: Experience; group: string; mine: boolean; nextMonth: string; today: string; onClose: () => void }) {
  const d = EXPERIENCE_DETAILS[e.id]
  const photo = (n: number) => `./experiencias/${e.id}-${n}.webp`
  const p = experience(e, today)
  const short = useShort(e.price)
  const why = !EXPERIENCES_OPEN ? 'Esta experiencia no está disponible actualmente.' : mine ? `Ya es tuya este mes. Vuelve el 1 de ${nextMonth}.` : short
  return (
    <Sheet title={e.title} full className="buy exp" onClose={onClose} foot={<BuyButton why={why} onBuy={() => askBuy(p)}>Obtener por <Price n={e.price} /></BuyButton>}>
      <img className="exp-cover" src={photo(1)} alt="" draggable={false} />
      <p className="exp-over"><b>{group}</b> <span lang="ja"><Ja text={d.jp} /></span></p>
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
    </Sheet>
  )
}

/** Los grupos de experiencias, cada uno con su cabecera, y el detalle de la que se toca */
function Experiences({ today }: { today: string }) {
  const [open, setOpen] = useState('')
  const pearls = useStore((s) => s.pearls)
  const mine = (e: Experience) => experienceKey(e.id, today) in pearls
  const shown = EXPERIENCES.flatMap((g) => g.items.map((e) => ({ e, group: g.title }))).find(({ e }) => e.id === open)
  return (
    <>
      {EXPERIENCES.filter((g) => !EXPERIENCES_OPEN || g.items.some((e) => !mine(e))).map((g) => (
        <section key={g.id} className="card-section">
          <SectionHero title={g.title} jp={g.jp} img={`./shop/cab-${g.id}.webp`} />
          <p className="muted">{g.text} {g.items.length > 1 ? 'Cada una se puede conseguir' : 'Se puede conseguir'} una vez al mes y vuelve el día 1.</p>
          <div className={g.items.length > 1 ? 'shop-grid four' : 'shop-stack'}>
            {g.items.map((e) => <ExperienceCard key={e.id} e={e} mine={mine(e)} wide={g.items.length === 1} onOpen={() => setOpen(e.id)} />)}
          </div>
        </section>
      ))}
      {shown && <ExperienceView {...shown} mine={mine(shown.e)} nextMonth={monthWord(addMonths(today.slice(0, 7), 1))} today={today} onClose={() => setOpen('')} />}
    </>
  )
}

/** Lo que aún no se puede conseguir. Al abrirse (`url` en PROMOS, EXPERIENCES_OPEN) pasa solo a la tienda; sin nada pendiente, no hay banner. */
const soonPromos = PROMOS.filter((p) => !p.url)
const hasSoon = soonPromos.length > 0 || !EXPERIENCES_OPEN

/** Final de la tienda: lleva a todo lo de «Próximamente» */
const SoonBanner = ({ onOpen }: { onOpen: () => void }) => (
  <button id={SOON_PLACE} className="soon-banner" onClick={onOpen}>
    <img src="./shop/proximamente.webp" alt="" loading="lazy" draggable={false} />
    <span className="soon-text">
      <b>¿Buscas más? ¡Mira próximamente!</b>
      <span>{dot(EXPERIENCES_OPEN ? 'Las promociones que estamos preparando' : 'Talleres, clases de japonés, cultura y promociones que estamos preparando')}</span>
      <span className="price-cta">Descubrir</span>
    </span>
  </button>
)

function SoonView({ today, onBack }: { today: string; onBack: () => void }) {
  return (
    <div className="page shop detail">
      <HeroHeader bar title="Próximamente" jp="もうすぐ" img="./shop/proximamente.webp" lead="Lo que estamos preparando para la tienda." onBack={onBack} />
      <p className="muted">Todavía no se puede conseguir, pero ya puedes ver qué habrá.</p>
      <PromoSection list={soonPromos} />
      {!EXPERIENCES_OPEN && <Experiences today={today} />}
    </div>
  )
}

/** Un intento del Test JLPT: siempre con su precio; el comprado queda guardado hasta que se empieza (jlptTry.ts) */
function ExamProduct({ level, start }: { level: ExamLevel; start: StartQuiz }) {
  const { title, open, first, gift, kept } = useJlptTry(level, start)
  const tag = kept ? (kept > 1 ? `Tienes ${kept} guardados` : 'Tienes 1 guardado') : first ? 'Primer intento gratis' : gift ? 'Tienes uno gratis' : ''
  return (
    <button className="shop-card" onClick={open}>
      <span className="shop-art"><LooseMedal id={examLoose(level)} />{tag && <ImgTag text={tag} />}</span>
      <span className="shop-info"><b>{title}</b><small>Un intento de {JLPT_LENGTH} preguntas.</small><PriceCta><Price n={PRICES.jlpt[level]} /></PriceCta></span>
    </button>
  )
}

/** Uno que ya se tiene, con el ánimo que comparten todos */
function OwnedAvatar({ photo }: { photo: string }) {
  const mood = useMood()
  const on = useStore((s) => s.photo) === photo
  return (
    <button className="shop-card" aria-pressed={on} onClick={() => setPhoto(photo)}>
      <span className="shop-art"><SpiritArt photo={photo} mood={mood} /><ImgTag text="✓ Tuyo" /></span>
      <span className="shop-info"><b>{photoName(photo)}</b><PriceCta off={on}>{on ? 'Te acompaña' : 'Hacer acompañante'}</PriceCta></span>
    </button>
  )
}

const avatar = (photo: string): Product => ({
  key: avatarKey(photo), price: PRICES.avatar, title: photoName(photo).split(',')[0], img: photoImg(photo), photo, verb: 'Te acompañará',
  text: `${spiritOf(photo)?.kind === 'yokai' ? 'Un yokai' : 'Un kami'} para acompañarte. Es tuyo para siempre.`, thanks: 'Hazlo tu acompañante o déjalo descansar hasta que lo elijas en Perfil.',
})

const songProduct = (s: Song, week: string): Product => ({
  key: itemKey('cancion', s.id, week), price: PRICES.song, title: s.title, img: `./media/${s.id}.webp`, loose: 'microfono', sign: s.id, item: { es: s.es, place: 'karaoke' },
  text: `${s.es}. Desbloquea su karaoke y sus actividades para siempre.`, thanks: 'Ábrela cuando quieras: está en la sección Karaoke de Temas.',
})
const storyProduct = (s: Story, week: string): Product => ({
  key: itemKey('historieta', s.id, week), price: PRICES.story, title: s.title, img: `./scenes/${s.pages[0].pic}.webp`, loose: 'pergamino', sign: s.id, item: { es: 'Historieta con su quiz', place: 'historietas' },
  text: `Una historieta de ${s.pages.length} páginas con su quiz de 5 preguntas, para siempre.`, thanks: 'Ábrela cuando quieras: está en la sección Historietas de Temas.',
})

const experience = (e: Experience, today: string): Product => ({
  key: experienceKey(e.id, today), price: e.price, title: e.title, img: `./shop/exp-${e.id}.webp`,
  text: dot(e.note), thanks: 'Ya es tuya este mes.',
})

const FEW = 6

/** Secciones a las que se puede llegar directamente: su id en la página */
export const SAVER_PLACE = 'salvador', FOOD_PLACE = 'comida'
const SOON_PLACE = 'proximamente'

/** `at`: sección en la que se abre, en lugar de arriba */
export function ShopView({ start, at, onBack }: { start: StartQuiz; at?: string; onBack: () => void }) {
  const today = useToday()
  const done = useDone()
  const days = useStore((s) => s.days)
  const pearls = useStore((s) => s.pearls)
  const [all, setAll] = useState(false)
  /** Se está viendo lo que aún no se puede conseguir */
  const [soon, setSoon] = useState(false)
  useBack(soon, () => setSoon(false))
  /** Al volver de ahí se ve su banner, no el principio de la tienda */
  const toBanner = useRef(false)
  useEffect(() => {
    if (soon) toBanner.current = true
    else if (toBanner.current) { toBanner.current = false; document.getElementById(SOON_PLACE)?.scrollIntoView({ block: 'center' }) }
  }, [soon])
  // Después de que la cabecera ponga la pantalla arriba
  useEffect(() => { if (at) document.getElementById(at)?.scrollIntoView({ block: 'start' }) }, [at])
  const care = useCare()
  const state = useStore((s) => s)
  // Lo de comer, desde que se entra: con mala conexión no da tiempo a bajarlo al comprar
  useEffect(() => { loadScene(sceneOf('comiendo')) }, [state.photo])
  const deals = useMemo(() => dealsOf(state, today), [state, today])
  const pieces = pieceOffers({ days, pearls }), selling = pieces.some((o) => !o.sold)
  const broken = brokenStreak(done)
  const shields = protectors({ days, pearls })
  const need = (broken?.gap.length ?? 0) - shields
  const month = monthWord(today.slice(0, 7))
  const nextMonth = monthWord(addMonths(today.slice(0, 7), 1))
  useBoost() // al acabarse, el X2 y el X3 vuelven a venderse sin salir de aquí
  const boosted = boostTaken(pearls)
  const week = weekOf(today)
  const completed = useStore((s) => s.completed)
  const review = useStore((s) => s.review)
  const unlocked = useStore((s) => s.unlocked)
  const songs = songOffers(pearls, week)
  const tales = useMemo(() => weeklyStories({ pearls, completed, review, unlocked }, week).offers, [pearls, completed, review, unlocked, week])
  const mine = 'Ya es tuya: está en su sección de Temas. El lunes llegan otras.'
  const kamis = shopAvatars(today.slice(0, 7)).map(({ id }) => `tienda/${id}`)
  const past = pastAvatars({ days, pearls }).filter((id) => !(avatarKey(id) in pearls))
  // Las promociones van segundas, tras el primer apartado que haya: su cabecera no puede tocar la de la tienda ni la de otro apartado
  const promosAfter = selling ? 'piezas' : 'x'
  if (soon) return <SoonView today={today} onBack={() => setSoon(false)} />
  return (
    <div className="page shop">
      <HeroHeader title="Tienda" jp="おみせ" img="./shop/tienda.webp" lead="Consigue perlas con las misiones y haciendo actividades cada día." onBack={onBack} />

      {/* Un apartado sin nada disponible no se enseña. Lo de «Próximamente» va aparte, tras el banner del final (SoonView) */}
      {selling && (
        <section className="card-section">
          <h2>Piezas místicas</h2>
          <p className="muted">Completa antes la piedra de esta semana e invoca a su espíritu. Una pieza comprada no cuenta como día de estudio ni para tu racha. Cada lunes llegan otras dos, con la piedra nueva.</p>
          <div className="shop-grid">
            {pieces.map((o) => <ItemCard key={o.key} p={withDeal(pieceProduct(o), 'pieza', deals)} sold={o.sold} />)}
          </div>
        </section>
      )}
      {promosAfter === 'piezas' && <PromoSection list={PROMOS.filter((p) => p.url)} />}

      <section className="card-section">
        <h2>Más experiencia</h2>
        <p className="muted">Empieza al comprarlo y dura 24 horas. Solo puede haber uno a la vez.</p>
        <div className="shop-grid">
          {([2, 3] as const).map((n) => (boosted ? <RestingBoost key={n} n={n} /> : <ItemCard key={n} p={withDeal(boostProduct(n), `x${n}`, deals)} />))}
        </div>
      </section>
      {promosAfter === 'x' && <PromoSection list={PROMOS.filter((p) => p.url)} />}

      <section className="card-section">
        <h2>Examen JLPT</h2>
        <p className="muted">También está al final de las rutas de cada nivel. A veces sale uno gratis en un omamori.</p>
        <div className="shop-grid"><ExamProduct level="N5" start={start} /><ExamProduct level="N4" start={start} /></div>
      </section>

      <section className="card-section" id={SAVER_PLACE}>
        <h2>Protector de racha</h2>
        <p className="muted">Mantiene tu racha un día que no estudies. Se gasta solo y no caduca. Cada mes recibes uno gratis. {shields ? <b>Tienes {shields}.</b> : 'Ahora no tienes ninguno.'}</p>
        {broken && <p className="muted">Tu racha de {broken.lost} días se ha cortado. Con {need} {need === 1 ? 'protector' : 'protectores'} más la recuperas y se queda en {broken.total}.</p>}
        <div className="shop-stack">
          <ItemCard wide p={withDeal(protectorProduct(), 'protector', deals)} />
        </div>
      </section>

      {songs.some((o) => !o.bought) && (
        <section className="card-section">
          <h2>Canciones de la semana</h2>
          <Deadline weekly last={addDays(week, 6)} />
          <p className="muted">El lunes llegan otras. Las que compras se quedan en Temas para siempre.</p>
          <div className="shop-grid">
            {songs.map(({ item, bought }) => <Card key={item.id} p={songProduct(item, week)} note={item.es} tag="Canción" off={bought ? mine : undefined} />)}
          </div>
        </section>
      )}

      {tales.some((o) => !o.bought) && (
        <section className="card-section">
          <h2>Historietas de la semana</h2>
          <Deadline weekly last={addDays(week, 6)} />
          <p className="muted">El lunes llegan otras. Las que compras se quedan en Temas para siempre.</p>
          <div className="shop-grid">
            {tales.map(({ item, bought }) => <Card key={item.id} p={storyProduct(item, week)} note="Historieta con su quiz" tag="Historieta" off={bought ? mine : undefined} />)}
          </div>
        </section>
      )}

      {(past.length > 0 || kamis.some((photo) => !(avatarKey(photo) in pearls))) && (
        <section className="card-section">
          <SectionHero title={`Acompañantes de ${month}`} jp="なかまたち" img="./shop/cab-avatares.webp">
            <span className="hero-head-sub">Kamis y yokais exclusivos de este mes</span>
          </SectionHero>
          <Deadline last={lastDay(today.slice(0, 7))} />
          <p className="muted">El 1 de {nextMonth} llegan otros. Los que compras son tuyos para siempre.{past.length > 0 && ' También puedes despertar a los que se quedaron dormidos porque no completaste su piedra.'}</p>
          <div className={`shop-grid ${['', 'three'][kamis.length + past.length - 2] ?? 'four'}`}>
            {kamis.map((photo) => (avatarKey(photo) in pearls ? <OwnedAvatar key={photo} photo={photo} /> : <Card key={photo} p={avatar(photo)} />))}
            {(all ? past : past.slice(0, FEW)).map((id) => <Card key={id} p={avatar(id)} note="De otra semana" />)}
          </div>
          {past.length > FEW && !all && <button className="btn badge-more" onClick={() => setAll(true)}>Ver los {past.length} de otras semanas</button>}
        </section>
      )}

      {care && (
        <section className="card-section" id={FOOD_PLACE}>
          <SectionHero title="Alimentos para tu espíritu" img="./shop/cab-alimentos.webp" />
          <p className="muted">Cada alimento hará un poco más feliz a tu espíritu si no has hecho las actividades de hoy.</p>
          <div className="shop-grid">{FOODS.map((f) => <ItemCard key={f.id} p={withDeal(foodProduct(f, state, today), 'comida', deals)} />)}</div>
        </section>
      )}

      <PearlPacks />
      {EXPERIENCES_OPEN && <Experiences today={today} />}
      {hasSoon && <SoonBanner onOpen={() => setSoon(true)} />}
    </div>
  )
}

/** Compra de un producto: una hoja desde abajo con lo justo para decidir y, al pagar, su ventana de premio. `onPlace` lleva a la sección de Home en la que está lo comprado. */
export function BuyModal({ onPlace }: { onPlace: (id: 'karaoke' | 'historietas') => void }) {
  const p = useCart()
  if (p?.unlock) return <Unlock key={p.key} p={p} />
  return p ? <Buy key={p.key} p={p} onPlace={onPlace} /> : null
}

/** Sonido de cada clase de compra, por su clave (lib/pearls.ts). La pieza mística y las bebidas de experiencia ponen el suyo. */
const BUY_SOUND: Record<string, PrizeSound | undefined> = { avatar: 'avatar', cancion: 'cancion', historieta: 'historieta', comida: 'comida' }

/** Lo que tarda en leerse el titular de la comida, como poco */
const FED_MS = 6500

/** Se lo come y, si toca, después se ve cómo se ha quedado */
function Eating({ fed }: { fed: Fed }) {
  const [ate, setAte] = useState(false)
  useEffect(() => {
    const { then } = fed
    // Si la segunda no ha llegado, sigue relamiéndose
    const t = then && setTimeout(() => { loadScene(then).then(setAte) }, fed.eatMs)
    return () => clearTimeout(t)
  }, [fed])
  return <div className="eating"><Animo scene={ate && fed.then ? fed.then : fed.scene} stay={ate} /></div>
}

function Buy({ p, onPlace }: { p: Product; onPlace: (id: 'karaoke' | 'historietas') => void }) {
  const [bought, setBought] = useState(false)
  /** Comida: lo que hará quien va en la foto al dársela */
  const [fed] = useState(() => (p.key.startsWith(FOOD) ? fedOf(p.key) : undefined))
  const eating = bought && !!fed
  /** Comprada la comida, a falta de que llegue su animación: no se puede cerrar */
  const paid = useRef(false)
  /** Era la última pieza de la piedra: encaja y sale el espíritu, todo seguido */
  const last = p.puzzle?.n === PIECES ? weekBadge(p.puzzle.week) : null
  const summoned = useRef(false)
  const close = () => { if (summoned.current && last) markSeen(last); if (!paid.current || bought) askBuy(null) }
  useBack(bought && !eating, close)
  // Las dos, ya: al comprar, han de salir desde el primer instante
  useEffect(() => { if (fed) { loadScene(fed.scene); if (fed.then) loadScene(fed.then) } }, [fed])
  useEffect(() => {
    if (!bought) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [bought])
  // La bebida se destapa nada más comprarla: su dibujo y su música, ya
  useEffect(() => { if (p.boost) { loadPrize(`x${p.boost}`); new Image().src = gourdImg(p.boost, '-destape') } }, [])
  const short = useShort(p.price)
  if (bought && last) return <Summon id={last} last onClose={close} />
  // A pantalla completa. Al cerrarla, su foto ya tiene la cara de su nuevo ánimo
  if (eating) return (
    <Screen label={fed.title} sound="comiendo" auto={{ scene: fed.scene, ms: fed.then ? fed.eatMs + sceneMs(fed.then) : FED_MS }} onClose={close}>
      <Eating fed={fed} />
      <h2 className="fed-title">{fed.title}</h2>
    </Screen>
  )
  if (!bought) return (
    <Sheet title={p.title} className="buy" onClose={close} foot={
      <>
        <BuyButton why={short} onBuy={() => {
          if (paid.current || !buy(p.key, p.price, p.deal?.key)) return
          if (fed) {
            // Lo pone su pantalla. Si el dibujo aún está bajando, se le da un momento
            paid.current = true
            Promise.race([loadScene(fed.scene), new Promise((r) => setTimeout(r, 1200))]).then(() => setBought(true))
            return
          }
          summoned.current = !!last
          setBought(true)
          const sound = BUY_SOUND[p.key.split('/')[1]]
          if (sound) playPrize(sound)
        }}>{p.price ? <>{p.verb ?? 'Comprar'} por {p.photo ? `${p.price} perlas` : <Price n={p.price} />}</> : p.free}</BuyButton>
        {p.mine && <button className="btn secondary wide" onClick={() => { close(); p.mine!.run() }}>{p.mine.label}</button>}
        <button className="link promo-later" onClick={close}>Ahora no</button>
      </>
    }>
      <div className="buy-sheet">
        <span className="shop-art big">{p.photo ? <span className="spirit-big"><Face photo={p.photo} /></span> : p.loose ? <LooseBig id={p.loose} mark={p.sign} /> : <img src={p.img} alt="" draggable={false} />}</span>
        <p>{p.text}</p>
      </div>
    </Sheet>
  )
  return (
    <div className={`modal buy party ${p.loose === 'protector' ? 'prize-back' : ''}`} style={p.loose === 'protector' ? prizeBack('protector') : undefined} onClick={close}>
      <div className="modal-card party-card" role="dialog" aria-modal="true" aria-label={toKana(p.title)} onClick={(e) => e.stopPropagation()}>
        <div className="party-body">
          {!p.boost && <p className="party-jp" lang="ja"><Ja text="ありがとう！" /></p>}
          {p.item ? (
            <span className="sub-card buy-card medal-pop">
              <span className="sub-img"><img src={p.img} alt="" draggable={false} /><ImgTag text="Tuya" /></span>
              <span className="sub-body"><span className="li-title"><Ja text={p.title} /></span><span className="sub-desc">{dot(p.item.es)}</span></span>
            </span>
          ) : p.boost ? <BoostPrize n={p.boost} /> : p.loose === 'protector' ? <Daruma /> : <span className={`shop-art big ${p.puzzle ? '' : 'medal-pop'}`}>{p.puzzle ? <Stone week={p.puzzle.week} count={p.puzzle.n} fresh still /> : p.photo ? <SpiritBody photo={p.photo} /> : p.loose && !p.after ? <LooseBig id={p.loose} mark={p.sign} /> : <img src={p.after ?? p.img} alt="" draggable={false} />}</span>}
          {!p.boost && <h2>{p.done ?? (p.item ? '¡Es tuya!' : '¡Es tuyo!')}</h2>}
          <p className="party-text">{p.thanks}</p>
        </div>
        {p.photo ? <SpiritButtons photo={p.photo} onDone={close} /> : p.item ? (
          <>
            <button className="btn primary wide" autoFocus onClick={() => { close(); onPlace(p.item!.place) }}>{p.item!.place === 'karaoke' ? 'Ir al karaoke' : 'Ir a las historietas'}</button>
            <button className="link promo-later" onClick={close}>Seguir en la tienda</button>
          </>
        ) : p.go ? (
          <>
            <button className="btn primary wide" autoFocus onClick={() => { close(); p.go!.run() }}>{p.go.label}</button>
            <button className="link promo-later" onClick={close}>Guardar para después</button>
          </>
        ) : <button className="btn primary wide" autoFocus onClick={close}>Listo</button>}
      </div>
    </div>
  )
}
