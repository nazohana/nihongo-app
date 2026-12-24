import { NoSound } from '../components/NoSound'
import { playPrize } from '../lib/sounds'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Switch, Icon } from '../components/ui'
import { DEFAULT_NAME, getState, importState, level, resetAll, setName, streakDays, update, useStore } from '../lib/store'
import { Avatar, BadgesModule, BadgesView, PhotoModal } from '../components/Badges'
import { LevelBar } from '../components/XpBar'
import { LevelPathView } from '../components/LevelPath'
import { StudyCalendar, type CalendarKind } from '../components/StudyCalendar'
import { Rules } from '../components/Rules'
import { ShopBanner, ShopView } from '../components/Shop'
import type { StartQuiz } from '../App'
import { ReviewBanner, ReviewView } from './Review'
import { WrappedBanner } from '../components/Wrapped'
import { useToday, useYearXp } from '../lib/today'
import { isX2, useDone } from '../lib/pearls'
import { TOPICS } from '../data/topics'
import { askedPhoto, iconImg, iconLink, isInstalled, isIOS } from '../lib/appIcon'
import { hasJapaneseVoice, speak } from '../lib/speech'
import { redeem } from '../lib/gifts'
import { useSync, connect, disconnect, syncNow } from '../lib/sync'

const fmtTime = (s: number) => (s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min`)

const FONT_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8]

export function ProfileTab({ start, badges, setBadges, shop, setShop, review, setReview, path, setPath, calendar, setCalendar }: { start: StartQuiz; badges: boolean; setBadges: (v: boolean) => void; shop: boolean; setShop: (v: boolean) => void; review: boolean; setReview: (v: boolean) => void; path: boolean; setPath: (v: boolean) => void; calendar: CalendarKind | null; setCalendar: (v: CalendarKind | null) => void }) {
  const { days, saved } = useDone()
  const today = useToday()
  const s = useStore((x) => x)
  const topicsDone = TOPICS.filter((t) => (s.completed[t.id] ?? 0) >= 80).length
  const acc = s.answered ? Math.round(((s.answered - s.errors) / s.answered) * 100) : 0
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [msg, setMsg] = useState('')
  const [rules, setRules] = useState(false)
  const set = (k: keyof typeof s.settings, v: any) => update((st) => { (st.settings as any)[k] = v })

  const exportData = () => {
    const blob = new Blob([JSON.stringify(getState())], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `nihongo-progreso-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }

  if (shop) return <ShopView onBack={() => setShop(false)} />
  if (path) return <LevelPathView onBack={() => setPath(false)} />
  if (calendar) return <StudyCalendar kind={calendar} onBack={() => setCalendar(null)} />
  if (badges) return <BadgesView onBack={() => setBadges(false)} />

  if (review) return <ReviewView start={start} onBack={() => setReview(false)} />

  return (
    <div className="page">
      <ProfileCard />
      <div className="kpis kpis-main">
        <Kpi v={streakDays(days, saved)} l="Días seguidos" i={days.includes(today) ? 'racha' : 'racha-triste'} onOpen={() => setCalendar('racha')} />
        <Kpi v={s.days.length} l="Días de estudio" i="temas" onOpen={() => setCalendar('estudio')} />
      </div>
      <LevelCard onOpen={() => setPath(true)} />
      <WrappedBanner />

      <ReviewBanner group="todo" onOpen={() => setReview(true)} />

      <BadgesModule onMore={() => setBadges(true)} />

      <ShopBanner onOpen={() => setShop(true)} />

      <div className="kpis kpis-sec">
        <Kpi v={`${topicsDone}/${TOPICS.length}`} l="Temas completados" i="trofeo" />
        <Kpi v={s.tests.length} l="Tests hechos" i="examen" />
        <Kpi v={`${acc}%`} l="Aciertos" i="xp" />
      </div>

      {s.tests.length > 0 && (
        <section className="card-section">
          <h2>Últimos tests</h2>
          <div className="list">
            {s.tests.slice(-8).reverse().map((t, i) => (
              <div key={i} className="list-item static">
                <span className="li-main"><span className="li-title">{t.scopeTitle}</span><span className="li-sub">{new Date(t.at).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })} · {fmtTime(t.seconds)}</span></span>
                <span className={`pct ${t.correct / t.total >= 0.8 ? 'good' : ''}`}>{t.correct}/{t.total}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="card-section">
        <h2><Icon name="ajustes" size={28} /> Ajustes</h2>
        <Switch on={s.settings.showFurigana} onChange={(v) => set('showFurigana', v)} label="Mostrar furigana" sub="Lectura en hiragana encima de los kanji" />
        <Switch on={s.settings.romajiInput} onChange={(v) => set('romajiInput', v)} label="Escribir en rōmaji" sub="Convierte lo que escribes a kana (ka → か)" />
        <Switch on={s.settings.autoSpeak} onChange={(v) => set('autoSpeak', v)} label="Reproducir audio automáticamente" sub="En las actividades de listening" />
        <Switch on={s.settings.prizeSounds} onChange={(v) => { set('prizeSounds', v); if (v) playPrize('perlas') }} label="Sonidos de los premios" sub="Al conseguir perlas, omamoris, piezas del puzzle y demás" />
        <div className="switch-row font-row">
          <span className="switch-label">Tamaño de letra<small>Nivel {s.settings.fontLevel} de {FONT_LEVELS.length} · cambia todos los textos, furigana incluido</small></span>
          <div className="font-scale"><small aria-hidden>A</small>
            <div className="font-track">
              <input type="range" min={1} max={FONT_LEVELS.length} step={1} value={s.settings.fontLevel} onChange={(e) => set('fontLevel', +e.target.value)} aria-label="Tamaño de letra" />
              <div className="font-marks" role="group" aria-label="Elegir tamaño de letra">
                {FONT_LEVELS.map((n, i) => (
                  <button key={n} type="button" className={n === s.settings.fontLevel ? 'on' : ''} aria-pressed={n === s.settings.fontLevel} aria-label={`Tamaño ${n}`}
                    style={{ '--p': i / (FONT_LEVELS.length - 1) } as CSSProperties} onClick={() => set('fontLevel', n)}>{n}</button>
                ))}
              </div>
            </div>
            <b aria-hidden>A</b></div>
        </div>
        <label className="switch-row">
          <span className="switch-label">Velocidad de la voz<small>{s.settings.speechRate.toFixed(2)}×{hasJapaneseVoice() ? '' : ' · no se ha encontrado voz japonesa en este dispositivo'}</small></span>
          <input type="range" min={0.5} max={1.2} step={0.05} value={s.settings.speechRate} onChange={(e) => set('speechRate', +e.target.value)} />
          <button className="btn small" onClick={() => speak('こんにちは。にほんごを べんきょうしましょう。')}>Probar</button>
        </label>
        <NoSound />
      </section>

      <IconSection />

      <SyncSection />

      <section className="card-section">
        <h2>Datos</h2>
        <p className="muted">Tu progreso se guarda en este dispositivo. Puedes exportarlo como copia de seguridad.</p>
        <div className="btn-row">
          <button className="btn" onClick={exportData}>Exportar progreso</button>
          <button className="btn" onClick={() => fileRef.current?.click()}>Importar</button>
          {confirmReset
            ? <button className="btn danger" onClick={() => { resetAll(); setConfirmReset(false); setMsg('Progreso borrado.') }}>Pulsa otra vez para borrar todo</button>
            : <button className="btn danger" onClick={() => setConfirmReset(true)}>Borrar progreso</button>}
        </div>
        {msg && <p className="muted">{msg}</p>}
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={async (e) => {
          const f = e.target.files?.[0]
          if (f) { try { importState(await f.text()); setMsg('Progreso importado.') } catch { setMsg('El archivo no es válido.') } }
        }} />
      </section>

      <p className="rules-link"><button className="link" onClick={() => setRules(true)}>Reglas y premios</button></p>
      {rules && <Rules onClose={() => setRules(false)} />}
    </div>
  )
}

function ProfileCard() {
  const name = useStore((s) => s.name) || DEFAULT_NAME
  const [draft, setDraft] = useState<string | null>(null)
  // Al volver de la tienda, los badges, etc., la pantalla empieza por arriba
  useEffect(() => { document.querySelector('.content:not([hidden])')?.scrollTo(0, 0) }, [])
  const [photo, setPhoto] = useState(false)
  return (
    <section className="profile-card">
      <button className="avatar-btn" onClick={() => setPhoto(true)} aria-label="Cambiar foto de perfil">
        <Avatar />
        <span className="avatar-edit" aria-hidden><svg viewBox="0 0 24 24"><path d="M4 20l1.2-4.6L16.4 4.2a1.7 1.7 0 0 1 2.4 0l1 1a1.7 1.7 0 0 1 0 2.4L8.6 18.8 4 20z" /></svg></span>
      </button>
      {photo && <PhotoModal onClose={() => setPhoto(false)} />}
      <div className="profile-main">
        <h1 className="profile-hello">Hola{draft === null && ` ${name}`}</h1>
        {draft !== null && (
          <form className="name-form" onSubmit={(e) => { e.preventDefault(); void redeem(draft).then((gift) => gift || setName(draft)); setDraft(null) }}
            onKeyDown={(e) => e.key === 'Escape' && !e.nativeEvent.isComposing && setDraft(null)}>
            <input autoFocus value={draft} maxLength={24} placeholder={DEFAULT_NAME} aria-label="Tu nombre" autoComplete="off" enterKeyHint="done"
              onFocus={(e) => e.target.select()} onChange={(e) => setDraft(e.target.value)} />
            <button type="submit" className="btn primary">Guardar</button>
            <button type="button" className="btn" onClick={() => setDraft(null)}>Cancelar</button>
          </form>
        )}
        {draft === null && <button className="link" onClick={() => setDraft(name)} aria-label="Editar nombre">Editar</button>}
      </div>
    </section>
  )
}

/** Progreso hacia el siguiente nivel; abre el camino de premios. */
function LevelCard({ onOpen }: { onOpen: () => void }) {
  const today = useToday()
  const x2 = useStore((s) => isX2(s.pearls, today))
  const lv = level(useYearXp())
  return (
    <button className="level-card" onClick={onOpen}>
      <span className="lv-main">
        <b>Sube de nivel{x2 && <span className="x2-tag" title="Experiencia doble hasta las 4:00">X2</span>}</b>
        <span className="level-join"><span className="lv-num"><span className="sr-only">Nivel </span>{lv.lv}</span><LevelBar lv={lv.lv} progress={lv.progress} /></span>
        <small className="muted">{lv.toNext} XP para el nivel {lv.lv + 1} · Ver premios</small>
      </span>
      <span className="level-card-go" aria-hidden>›</span>
    </button>
  )
}

/** Con onOpen es un botón que abre su calendario. */
function Kpi({ v, l, i, onOpen }: { v: string | number; l: string; i: string; onOpen?: () => void }) {
  const inner = <><Icon name={i} size={40} className="kpi-ico" /><b>{v}</b><span>{l}</span></>
  return onOpen ? <button className="kpi kpi-btn" onClick={onOpen}>{inner}</button> : <div className="kpi">{inner}</div>
}

/** El icono sigue a la foto. iOS lo guarda al añadir la app y ya no lo cambia, así que allí hay que añadirla otra vez. */
function IconSection() {
  const own = useStore((s) => s.photo)
  const photo = askedPhoto ?? own
  const synced = !!useSync().token
  const [copied, setCopied] = useState('')
  const link = iconLink(photo)
  const copy = () => navigator.clipboard.writeText(link).then(() => setCopied('Enlace copiado.'), () => setCopied(link))
  return (
    <section className="card-section">
      <h2>Icono de la app</h2>
      <div className="app-icon-row">
        <img className="app-icon" src={iconImg(photo)} alt="Icono actual de la app" draggable={false} />
        <p className="muted">{isIOS && !isInstalled
          ? 'Pulsa Compartir y «Añadir a pantalla de inicio» y la app se añadirá con este icono. Empieza vacía: si ya la tenías, sigue los pasos que salen en el Perfil de la app antigua y no la borres hasta ver tu progreso en la nueva.'
          : isIOS
          ? 'Es tu foto de perfil. El iPad y el iPhone solo ponen el icono al añadir la app, así que para cambiarlo hay que añadirla de nuevo:'
          : 'Es tu foto de perfil y cambia con ella. Si ya tienes la app instalada, puede tardar un poco o pedirte que aceptes la actualización en el menú del navegador.'}</p>
      </div>
      {isIOS && isInstalled && (
        <>
          <ol className="icon-steps">
            {!synced && <li>Pulsa «Exportar progreso», más abajo, y guarda el archivo.</li>}
            <li>Copia el enlace y ábrelo en Safari.</li>
            <li>Pulsa Compartir y «Añadir a pantalla de inicio».</li>
            <li>{synced
              ? 'Abre la app nueva y, en Sincronizar dispositivos, pega tu token de GitHub (si no lo guardaste, crea otro). No importes además una copia, porque se sumaría dos veces.'
              : 'Abre la app nueva y, en Perfil, importa el archivo.'}</li>
            <li>Cuando veas ahí tu progreso, borra la app antigua.</li>
          </ol>
          <p><b>No borres la antigua antes:</b> <span className="muted">la app nueva empieza vacía y al borrar la antigua se pierde lo que tenga guardado.</span></p>
          <div className="btn-row"><button className="btn" onClick={copy}>Copiar enlace</button></div>
          {copied && <p className="muted icon-link" role="status">{copied}</p>}
        </>
      )}
    </section>
  )
}

function SyncSection() {
  const c = useSync()
  const [tok, setTok] = useState('')
  const when = c.lastSync ? new Date(c.lastSync).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' }) : null
  return (
    <section className="card-section">
      <h2><Icon name="repaso" size={28} /> Sincronizar dispositivos</h2>
      {c.token ? (
        <>
          <p className="muted">
            {c.busy ? 'Sincronizando…' : when ? <>Última sincronización: <b>{when}</b>.</> : 'Conectado, aún sin sincronizar.'}{' '}
            Se sincroniza sola al abrir la app, al volver a tener conexión y al terminar cada test.
          </p>
          {c.lastError && <p className="sync-error">{c.lastError}</p>}
          <div className="btn-row">
            <button className="btn" disabled={c.busy} onClick={() => syncNow()}>Sincronizar ahora</button>
            <button className="btn danger" onClick={disconnect}>Desconectar este dispositivo</button>
          </div>
        </>
      ) : (
        <>
          <p className="muted">Guarda tu progreso en un Gist privado de tu cuenta de GitHub para tenerlo igual en el iPad y en el móvil. Crea un token con permiso <b>Gists: lectura y escritura</b> y pégalo aquí en cada dispositivo.</p>
          <div className="sync-form">
            <input type="password" autoComplete="off" placeholder="github_pat_…" value={tok} onChange={(e) => setTok(e.target.value)} />
            <button className="btn primary" disabled={!tok.trim()} onClick={() => { connect(tok); setTok('') }}>Conectar</button>
          </div>
          <a className="link" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">Crear el token en GitHub</a>
        </>
      )}
    </section>
  )
}
