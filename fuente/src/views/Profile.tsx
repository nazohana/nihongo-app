import { NoSound } from '../components/NoSound'
import { playPrize } from '../lib/sounds'
import { useEffect, useRef, useState } from 'react'
import { useBack } from '../lib/back'
import { Switch, Icon, LevelNum, Xp } from '../components/ui'
import { LevelSlider } from '../components/LevelSlider'
import { Under } from '../lib/furigana'
import { Fit } from '../components/Name'
import { clipName, DEFAULT_NAME, getState, importState, level, MARU, markSeen, NAME_TIP, nameTipWaits, setRanking, streakDays, update, useStore } from '../lib/store'
import { Avatar, BadgesModule, BadgesView, ProfileModal } from '../components/Badges'
import { DuelBanner } from '../components/Duels'
import { LevelBar } from '../components/XpBar'
import { ProtectorBadge, StudyCalendar } from '../components/StudyCalendar'
import { InviteSection } from '../components/Invite'
import { Faq } from '../components/Faq'
import { Terms } from '../components/Terms'
import { SAVER_PLACE, ShopBanner, ShopView } from '../components/Shop'
import type { StartQuiz } from '../App'
import { ReviewBanner, ReviewView } from './Review'
import { WrappedBanner } from '../components/Wrapped'
import { useBoost, useToday, useTotalXp } from '../lib/today'
import { useDone } from '../lib/pearls'
import { TOPICS } from '../data/topics'
import { RATES, rateLevel, speak } from '../lib/speech'
import { AccountSection } from '../components/Account'
import { accountsEnabled, resetProgress, syncReminder, useAccount } from '../lib/account'
import { REMINDERS_ON, remindersBlocked, remindersSupported, turnReminders, useReminders } from '../lib/reminders'
import { mustInstall } from '../lib/install'
import { useSync, connect, disconnect, syncNow } from '../lib/sync'

const fmtTime = (s: number) => (s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min`)

const FONT_LEVELS = 8

export function ProfileTab({ start, badges, setBadges, shop, setShop, review, setReview, openPath, calendar, setCalendar }: { start: StartQuiz; badges: boolean; setBadges: (v: boolean) => void; shop: boolean | string; setShop: (v: boolean | string) => void; review: boolean; setReview: (v: boolean) => void; openPath: () => void; calendar: boolean; setCalendar: (v: boolean) => void }) {
  const { days, saved } = useDone()
  const today = useToday()
  const s = useStore((x) => x)
  const topicsDone = TOPICS.filter((t) => (s.completed[t.id] ?? 0) >= 80).length
  const acc = s.answered ? Math.round(((s.answered - s.errors) / s.answered) * 100) : 0
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [msg, setMsg] = useState('')
  const account = useAccount().uid
  const [terms, setTerms] = useState(false)
  const reminders = useReminders()
  const [refused, setRefused] = useState(false)
  const reminderHelp = mustInstall() ? 'Para recibir notificaciones, guarda antes Nekongo como aplicación: tienes los pasos en las preguntas frecuentes'
    : refused || remindersBlocked() ? 'Este dispositivo no da permiso a Nekongo. Cámbialo en sus ajustes de notificaciones y vuelve a probar'
      : 'Notificaciones en este dispositivo: a las 24 horas y, si sigue sin terminar, dos más otros días'
  const remind = async (v: boolean) => {
    if (!remindersSupported()) return
    const ok = await turnReminders(v)
    setRefused(v && !ok)
    syncReminder()
  }
  const set = (k: keyof typeof s.settings, v: any) => update((st) => { (st.settings as any)[k] = v })

  useBack(review, () => setReview(false))
  useBack(badges, () => setBadges(false))
  useBack(calendar, () => setCalendar(false))
  useBack(!!shop, () => setShop(false))

  const exportData = () => {
    const blob = new Blob([JSON.stringify(getState())], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `nihongo-progreso-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }

  if (shop) return <ShopView start={start} at={typeof shop === 'string' ? shop : undefined} onBack={() => setShop(false)} />
  if (calendar) return <StudyCalendar start={start} onShop={() => setShop(SAVER_PLACE)} onBack={() => setCalendar(false)} />
  if (badges) return <BadgesView onBack={() => setBadges(false)} />

  if (review) return <ReviewView start={start} onBack={() => setReview(false)} />

  return (
    <div className="page profile">
      <ProfileCard />
      <button className="level-card days-card" onClick={() => setCalendar(true)}>
        <span className="days-kpis">
          <DaysKpi v={streakDays(days, saved)} l="Días seguidos" i={days.includes(today) ? 'racha' : 'racha-triste'} />
          <DaysKpi v={s.days.length} l="Días de estudio" i="temas" />
        </span>
        <ProtectorBadge />
      </button>
      <LevelCard onOpen={openPath} />
      {accountsEnabled && <AccountSection top />}
      <DuelBanner start={start} />
      <ReviewBanner onOpen={() => setReview(true)} />
      <WrappedBanner />

      <section className="card-section study-card">
        <img src="./perfil/estudio.webp" alt="" draggable={false} />
        <div className="study-body">
          <h2>Sigue con tu estudio</h2>
          <div className="study-kpis">
            <Kpi v={`${topicsDone}/${TOPICS.length}`} l="Temas completados" i="trofeo" />
            <Kpi v={s.tests.length} l="Tests hechos" i="examen" />
            <Kpi v={`${acc}%`} l="Aciertos" i="xp" />
          </div>
          {s.tests.length > 0 && (
            <>
              <h3>Últimos tests</h3>
              <div className="list">
                {s.tests.slice(-3).reverse().map((t, i) => (
                  <div key={i} className="list-item static">
                    <span className="li-main"><span className="li-title">{t.scopeTitle.replace('Test Real JLPT', 'Test JLPT') /* nombre anterior, en los tests ya guardados */}</span><span className="li-sub">{new Date(t.at).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })} · {fmtTime(t.seconds)}</span></span>
                    <span className={`pct ${t.correct / t.total >= 0.8 ? 'good' : ''}`}>{t.correct}/{t.total}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <BadgesModule onMore={() => setBadges(true)} />

      <ShopBanner onOpen={() => setShop(true)} />

      <InviteSection />

      <section className="card-section" id="ajustes">
        <h2>Ajustes</h2>
        <Switch on={s.settings.showFurigana} onChange={(v) => set('showFurigana', v)} label="Mostrar furigana" sub="Lectura en hiragana encima de los kanji" />
        <Switch on={s.settings.showRomaji} onChange={(v) => set('showRomaji', v)} label="Mostrar rōmaji" sub="Lectura con letras latinas debajo del japonés, menos donde daría la respuesta" />
        <Switch on={s.settings.romajiInput} onChange={(v) => set('romajiInput', v)} label="Escribir en rōmaji" sub="Convierte lo que escribes a kana (ka → か)" />
        <Switch on={s.settings.autoSpeak} onChange={(v) => set('autoSpeak', v)} label="Reproducir audio automáticamente" sub="En las actividades de listening" />
        <Switch on={s.settings.prizeSounds} onChange={(v) => { set('prizeSounds', v); if (v) playPrize('acierto') }} label="Sonidos de la app" sub="Al acertar una actividad, subir de nivel y conseguir premios" />
        {account && <Switch on={s.ranking !== false} onChange={setRanking} label="Aparecer en el ranking" sub="Las demás personas con cuenta ven tu nombre, tu foto, tu nivel, tu experiencia y tu racha. Si lo quitas, tu entrada se borra." />}
        {account && REMINDERS_ON && (remindersSupported() || mustInstall()) && <Switch on={reminders} onChange={remind} label="Avisarme de un Test JLPT a medias" sub={reminderHelp} />}
        <div className="switch-row font-row">
          <span className="switch-label">Tamaño de letra<small>Nivel {s.settings.fontLevel} de {FONT_LEVELS} · cambia todos los textos, furigana incluido</small></span>
          <LevelSlider count={FONT_LEVELS} value={s.settings.fontLevel} onChange={(n) => set('fontLevel', n)} label="Tamaño de letra" markLabel="Tamaño" ends={['A', 'A']} />
        </div>
        <div className="switch-row font-row voice-row">
          <span className="switch-label">Velocidad de la voz</span>
          <button className="btn small" onClick={() => speak('こんにちは。にほんごを べんきょうしましょう。')}>Probar</button>
          <LevelSlider count={RATES.length} value={rateLevel(s.settings.speechRate)} onChange={(n) => set('speechRate', RATES[n - 1])} label="Velocidad de la voz" markLabel="Velocidad" marks={RATES.map((r) => `${r.toLocaleString('es')}×`)} ends={['−', '+']} />
        </div>
        <NoSound />
      </section>

      {accountsEnabled && <AccountSection />}

      <SyncSection />

      <section className="card-section">
        <h2>Datos</h2>
        <p className="muted">Tu progreso se guarda en este dispositivo{account ? ' y en tu cuenta. «Borrar progreso» lo borra en los dos sitios' : ''}. Puedes exportarlo como copia de seguridad.</p>
        <div className="btn-row">
          <button className="btn" onClick={exportData}>Exportar progreso</button>
          <button className="btn" onClick={() => fileRef.current?.click()}>Importar</button>
          {confirmReset
            ? <button className="btn danger" onClick={() => { resetProgress(); setConfirmReset(false); setMsg('Progreso borrado.') }}>Pulsa otra vez para borrar todo</button>
            : <button className="btn danger" onClick={() => setConfirmReset(true)}>Borrar progreso</button>}
        </div>
        {msg && <p className="muted">{msg}</p>}
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={async (e) => {
          const f = e.target.files?.[0]
          if (f) { try { importState(await f.text()); setMsg('Progreso importado.') } catch { setMsg('El archivo no es válido.') } }
        }} />
      </section>

      <Faq />

      <div className="terms-link">
        <button className="link" onClick={() => setTerms(true)}>Términos y condiciones legales</button>
      </div>
      {terms && <Terms onClose={() => setTerms(false)} />}
    </div>
  )
}

const NAME_TIP_MS = 3000
/** La primera vez que se entra en Perfil señala dónde se pone el nombre. Espera a que el botón esté a la vista, sin ventanas encima. */
function NameTip() {
  const waits = useStore(nameTipWaits)
  const [on, setOn] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!waits || on) return
    const t = setInterval(() => {
      const r = ref.current!.parentElement!.getBoundingClientRect()
      if (!r.height || r.top < 0 || r.bottom > innerHeight || document.querySelector('.modal, .quiz, .level-path')) return
      setOn(true)
      markSeen(NAME_TIP)
    }, 500)
    return () => clearInterval(t)
  }, [waits, on])
  useEffect(() => {
    if (!on) return
    const t = setTimeout(() => setOn(false), NAME_TIP_MS)
    return () => clearTimeout(t)
  }, [on])
  return <div ref={ref} role="status">{on && <p className="name-tip">Añade tu nombre</p>}</div>
}

function ProfileCard() {
  const name = clipName(useStore((s) => s.name) || DEFAULT_NAME)
  // Al volver de la tienda, los badges, etc., la pantalla empieza por arriba
  useEffect(() => { document.querySelector('.content:not([hidden])')?.scrollTo(0, 0) }, [])
  const [edit, setEdit] = useState(false)
  return (
    <section className="profile-card">
      <div className="avatar-wrap">
        <button className="avatar-btn" onClick={() => setEdit(true)} aria-label="Cambiar tu nombre y tu foto">
          <Avatar />
          <span className="avatar-edit" aria-hidden><svg viewBox="0 0 24 24"><path d="M4 20l1.2-4.6L16.4 4.2a1.7 1.7 0 0 1 2.4 0l1 1a1.7 1.7 0 0 1 0 2.4L8.6 18.8 4 20z" /></svg></span>
        </button>
        <NameTip />
      </div>
      {edit && <ProfileModal onClose={() => setEdit(false)} />}
      <div className="profile-main">
        <Fit as="h1" className="profile-hello">Hola {name === DEFAULT_NAME ? <Under romaji="Nekomaru">{name}</Under> : name.endsWith(MARU) ? <>{name.slice(0, -MARU.length)} <Under romaji="maru">{MARU.trim()}</Under></> : name}</Fit>
      </div>
    </section>
  )
}

/** Progreso hacia el siguiente nivel; abre el camino de premios. */
function LevelCard({ onOpen }: { onOpen: () => void }) {
  const boost = useBoost()
  const lv = level(useTotalXp())
  return (
    <button className="level-card" onClick={onOpen}>
      <span className="lv-main">
        <b className="level-card-title">Sube de nivel</b>
        {boost && <span>Hoy tienes {boost === 3 ? 'el triple' : 'el doble'} de experiencia.</span>}
        <span className="level-join"><span className="lv-num"><LevelNum n={lv.lv} /></span><LevelBar lv={lv.lv} progress={lv.progress} place="nivel" /></span>
        <small className="muted"><Xp n={lv.toNext} /> para el nivel {lv.lv + 1} · Ver premios</small>
      </span>
    </button>
  )
}

/** La racha y los días de estudio comparten tarjeta: abren el mismo calendario */
const DaysKpi = ({ v, l, i }: { v: number; l: string; i: string }) => <span className="days-kpi"><Icon name={i} size={52} /><span><b>{v}</b> <small>{l}</small></span></span>

const Kpi = ({ v, l, i }: { v: string | number; l: string; i: string }) => <div><Icon name={i} size={52} /><b>{v}</b><small>{l}</small></div>

function SyncSection() {
  const c = useSync()
  const account = useAccount().uid
  const [tok, setTok] = useState('')
  const when = c.lastSync ? new Date(c.lastSync).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' }) : null
  // Con las cuentas, el token solo se enseña a quien ya lo usaba y aún no ha entrado en la suya.
  if (accountsEnabled && (account || !c.token)) return null
  return (
    <section className="card-section">
      <h2>Sincronizar dispositivos</h2>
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
