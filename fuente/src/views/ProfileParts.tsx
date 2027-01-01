import { useRef, useState } from 'react'
import { AccountSection } from '../components/Account'
import { Faq } from '../components/Faq'
import { LevelSlider } from '../components/LevelSlider'
import { NoSound } from '../components/NoSound'
import { Header, Switch } from '../components/ui'
import { accountsEnabled, resetProgress, syncReminder, useAccount } from '../lib/account'
import { mustInstall } from '../lib/install'
import { REMINDERS_ON, remindersBlocked, remindersSupported, turnReminders, useReminders } from '../lib/reminders'
import { USAGE_ON } from '../lib/cloudConfig'
import { setUsage, useUsage } from '../lib/usage'
import { playPrize } from '../lib/sounds'
import { RATES, rateLevel, speak } from '../lib/speech'
import { getState, importState, update, useStore } from '../lib/store'
import { connect, disconnect, syncNow, useSync } from '../lib/sync'

export type PartId = 'ajustes' | 'cuenta' | 'faqs'
/** Apartados del final de Perfil, cada uno con su página. En «Mi cuenta» van también los datos, tenga cuenta o no; sin ella, se puede entrar ahí o en la tarjeta de Perfil, debajo del nivel. */
export const PARTS: { id: PartId; title: string; jp: string; icon: string }[] = [
  { id: 'ajustes', title: 'Ajustes', jp: '設定{せってい}', icon: 'ajustes' },
  { id: 'cuenta', title: 'Mi cuenta', jp: 'アカウント', icon: 'perfil' },
  { id: 'faqs', title: 'Preguntas frecuentes', jp: 'よくある質問{しつもん}', icon: 'entender' },
]

export function ProfilePart({ id, onBack }: { id: PartId; onBack: () => void }) {
  const { title, jp } = PARTS.find((p) => p.id === id)!
  return (
    <div className="page detail">
      <Header title={title} jp={jp} pinned onBack={onBack} />
      {id === 'ajustes' ? <Settings /> : id === 'cuenta' ? <>{accountsEnabled && <AccountSection />}<Data /><SyncSection /></> : <Faq />}
    </div>
  )
}

const FONT_LEVELS = 8

function Settings() {
  const s = useStore((x) => x)
  const account = useAccount().uid
  const reminders = useReminders()
  const usage = useUsage()
  const [refused, setRefused] = useState(false)
  const reminderHelp = mustInstall() ? 'Para recibir notificaciones, guarda antes Nekongo como aplicación: tienes los pasos en las preguntas frecuentes'
    : refused || remindersBlocked() ? 'Este dispositivo no da permiso a Nekongo. Cámbialo en sus ajustes de notificaciones y vuelve a probar'
      : 'En este dispositivo: a las 20:00 si aún no has practicado, y cuando dejas a medias un Test JLPT'
  const remind = async (v: boolean) => {
    if (!remindersSupported()) return
    const ok = await turnReminders(v)
    setRefused(v && !ok)
    syncReminder()
  }
  const set = (k: keyof typeof s.settings, v: any) => update((st) => { (st.settings as any)[k] = v })
  return (
    <section className="card-section">
      <Switch on={s.settings.showFurigana} onChange={(v) => set('showFurigana', v)} label="Mostrar furigana" sub="Lectura en hiragana encima de los kanji" />
      <Switch on={s.settings.showRomaji} onChange={(v) => set('showRomaji', v)} label="Mostrar rōmaji" sub="Lectura con letras latinas debajo del japonés, menos donde daría la respuesta" />
      <Switch on={s.settings.romajiInput} onChange={(v) => set('romajiInput', v)} label="Escribir en rōmaji" sub="Convierte lo que escribes a kana (ka → か)" />
      <Switch on={s.settings.autoSpeak} onChange={(v) => set('autoSpeak', v)} label="Reproducir audio automáticamente" sub="En las actividades de listening" />
      <Switch on={s.settings.prizeSounds} onChange={(v) => { set('prizeSounds', v); if (v) playPrize('acierto') }} label="Sonidos de la app" sub="Al acertar una actividad, subir de nivel y conseguir premios" />
      {account && REMINDERS_ON && (remindersSupported() || mustInstall()) && <Switch on={reminders} onChange={remind} label="Notificaciones de tu espíritu" sub={reminderHelp} />}
      <div className="switch-row font-row">
        <span className="switch-label">Tamaño de letra<small>Nivel {s.settings.fontLevel} de {FONT_LEVELS} · cambia todos los textos, furigana incluido.</small></span>
        <LevelSlider count={FONT_LEVELS} value={s.settings.fontLevel} onChange={(n) => set('fontLevel', n)} label="Tamaño de letra" markLabel="Tamaño" ends={['A', 'A']} />
      </div>
      <div className="switch-row font-row voice-row">
        <span className="switch-label">Velocidad de la voz</span>
        <button className="btn small" onClick={() => speak('こんにちは。にほんごを べんきょうしましょう。')}>Probar</button>
        <LevelSlider count={RATES.length} value={rateLevel(s.settings.speechRate)} onChange={(n) => set('speechRate', RATES[n - 1])} label="Velocidad de la voz" markLabel="Velocidad" marks={RATES.map((r) => `${r.toLocaleString('es')}×`)} ends={['−', '+']} />
      </div>
      {USAGE_ON && <Switch on={!!usage} onChange={setUsage} label="Ayudar a mejorar Nekongo" sub="Medir qué pantallas y botones usas y cuánto tiempo. Al quitarlo se borra lo que hubiera" />}
      <NoSound />
    </section>
  )
}

function Data() {
  const account = useAccount().uid
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [msg, setMsg] = useState('')
  const exportData = () => {
    const blob = new Blob([JSON.stringify(getState())], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `nihongo-progreso-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }
  return (
    <section className="card-section">
      <h2>Mis datos</h2>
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
  )
}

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
