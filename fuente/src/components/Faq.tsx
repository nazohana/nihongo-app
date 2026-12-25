import { InstallGuide } from './Install'
import { VoiceGuide } from './VoiceHelp'
import './faq.css'

const FAQS = [
  { q: '¿Escuchas el audio robótico?', body: <VoiceGuide /> },
  { q: '¿Cómo guardo Nekongo como aplicación?', body: <InstallGuide /> },
]

/** Preguntas frecuentes, al final de Perfil. Cada una se despliega en su sitio. */
export const Faq = () => (
  <section className="card-section faq">
    <h2>Preguntas frecuentes</h2>
    {FAQS.map(({ q, body }) => (
      <details key={q}>
        <summary>{q}</summary>
        <div className="faq-body">{body}</div>
      </details>
    ))}
  </section>
)
