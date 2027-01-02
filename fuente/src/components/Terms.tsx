import { useEffect } from 'react'
import { MANGA } from '../data/manga'
import { MANGA2 } from '../data/manga2'
import { SONGS } from '../data/songs'
import { useBack } from '../lib/back'
import { OWNER, OWNER_EMAIL } from '../lib/owner'
import { toPlain } from '../lib/reading'
import { USAGE_ON } from '../lib/cloudConfig'
import { REMINDERS_ON } from '../lib/reminders'
import { Rules } from './Rules'
import './terms.css'

/** Créditos de las viñetas de otros autores, sin repetir. Su licencia obliga a citarlos, y en los ejercicios no salen */
const PANELS = [...new Set([...MANGA, ...MANGA2].flatMap((m) => m.credit?.replace(/ Viñeta recortada\.$/, '') ?? []))]
const license = (id: string, name: string) => <a className="link" href={`https://creativecommons.org/licenses/${id}/4.0/deed.es`} target="_blank" rel="noopener noreferrer">{name}</a>

/** Al cambiar el texto, cambia también la fecha */
const UPDATED = '2 de enero de 2027'

/** Términos y condiciones, desde el enlace del final de Perfil. Lo que dice de los datos tiene que coincidir con lo que hacen store.ts, sync.ts y account.ts, y con el aviso de privacidad (Account.tsx). */
export function Terms({ onClose }: { onClose: () => void }) {
  useBack(true, onClose)
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-card terms" role="dialog" aria-modal="true" aria-labelledby="terms-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="terms-title">Términos y condiciones legales</h2>
        <div className="terms-body" tabIndex={0}>
          <p className="terms-date">Última actualización: {UPDATED}</p>
          <p>Estos términos y condiciones regulan el uso de Nekongo (en adelante, «la aplicación»). Léelos antes de utilizarla.</p>

          <h3>1. Titular y contacto</h3>
          <p>El titular de la aplicación, y responsable del tratamiento de los datos, es {OWNER}, en España. En estos términos, «Nekongo» se refiere tanto a la aplicación como a su titular. Para cualquier consulta, escribe a <a className="link" href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.</p>

          <h3>2. Aceptación de los términos</h3>
          <p>Al acceder a la aplicación o utilizarla, aceptas estos términos y condiciones. Si no estás de acuerdo con ellos, no la utilices.</p>

          <h3>3. Descripción del servicio</h3>
          <p>Nekongo es una aplicación gratuita para estudiar japonés, con contenidos orientados a los niveles N5 y N4 del JLPT. Es una herramienta de apoyo al estudio: no expide títulos ni garantiza que apruebes ningún examen.</p>
          <p>Nekongo no está afiliada a los organizadores del JLPT ni cuenta con su respaldo. Las preguntas de sus tests se han creado para la aplicación y no son oficiales.</p>

          <h3>4. Uso permitido</h3>
          <p>Puedes utilizar la aplicación para tu estudio personal y sin fines comerciales. Te comprometes a no:</p>
          <ul>
            <li>copiar, vender o distribuir sus contenidos sin autorización, salvo lo que permitan sus licencias;</li>
            <li>utilizarla con fines ilícitos o que perjudiquen a otras personas;</li>
            <li>interferir en su funcionamiento o alterar los resultados, los premios o el ranking.</li>
          </ul>

          <h3>5. Propiedad intelectual</h3>
          <p>El nombre Nekongo, el diseño, los textos y las ilustraciones propias de la aplicación están reservados. Las viñetas, voces y demás materiales de terceros pertenecen a sus autores y se utilizan según sus licencias; sus créditos están justo debajo.</p>
          <h4>Créditos</h4>
          <p>Voces de las conversaciones y de la escucha del Test JLPT: VOICEVOX:四国めたん, VOICEVOX:波音リツ, VOICEVOX:玄野武宏 y VOICEVOX:青山龍星. Voces del sonido de subir de nivel: VOICEVOX:玄野武宏, VOICEVOX:剣崎雌雄, VOICEVOX:雀松朱司 y VOICEVOX:波音リツ. Voces de los espíritus al comer: VOICEVOX:猫使ビィ, VOICEVOX:猫使アル, VOICEVOX:麒ヶ島宗麟, VOICEVOX:玄野武宏, VOICEVOX:雀松朱司, VOICEVOX:小夜/SAYO, VOICEVOX:櫻歌ミコ, VOICEVOX:九州そら, VOICEVOX:ちび式じい, VOICEVOX:琴詠ニア, VOICEVOX:満別花丸, VOICEVOX:ずんだもん, VOICEVOX:波音リツ, VOICEVOX:中国うさぎ, VOICEVOX:白上虎太郎, VOICEVOX:雨晴はう, VOICEVOX:四国めたん, VOICEVOX:春日部つむぎ y VOICEVOX:剣崎雌雄. Voces de las pantallas de acierto: VOICEVOX:ずんだもん, VOICEVOX:春日部つむぎ, VOICEVOX:白上虎太郎, VOICEVOX:波音リツ y VOICEVOX:玄野武宏. Voz del sonido de fallar: VOICEVOX:玄野武宏 y VOICEVOX:雀松朱司.</p>
          <p>Viñetas de manga de otros autores, recortadas para los ejercicios, con licencia {license('by', 'CC BY 4.0')} o {license('by-nc', 'CC BY-NC 4.0')}, según se indica. Las demás viñetas son propias y están dibujadas con IA.</p>
          <ul>{PANELS.map((c) => <li key={c}>{c}</li>)}</ul>
          <p>Canciones, en grabaciones propias:</p>
          <ul>{SONGS.map((s) => <li key={s.id}>«{toPlain(s.title)}». {s.credit} Voz: {s.voice}.</li>)}</ul>

          <h3>6. Tratamiento de datos</h3>
          <h4>Qué datos se guardan</h4>
          <p>El nombre y la foto que elijas para tu perfil, tus ajustes y tu progreso: tests, aciertos, días y tiempo de estudio, repaso, duelos, perlas y premios, y lo que respondas si la aplicación te pregunta por su dificultad, con la fecha y tus últimos aciertos. Todo se guarda en tu dispositivo. Para ver el resultado de tu primer test hace falta una cuenta gratuita. Si la creas, se guardan también en ella, junto con tu correo y un número al azar por cada dispositivo, para no contar dos veces lo mismo; sin cuenta, Nekongo no recibe estos datos. La aplicación no lleva publicidad ni herramientas de seguimiento.</p>
          {USAGE_ON && <p>Nekongo cuenta también cómo se usa la aplicación, con cuenta o sin ella, solo en totales anónimos: cuántas visitas y sesiones hay cada día, cuántas son con cuenta, cuántos dispositivos distintos entran, qué pantallas se abren, qué botones se tocan y cuánto tiempo. Lo que se envía no lleva tu nombre, tu correo, tus respuestas ni ningún identificador, así que no se puede saber qué has hecho tú. Para no contarte dos veces, tu dispositivo recuerda el último día que entraste y lo que abriste ese día. Sirve solo para obtener estadísticas y mejorar la aplicación. Una tarea automática de Nekongo en Google Apps Script suma los envíos en un archivo privado de Google Drive y los borra; los totales se guardan 25 meses como máximo. Puedes dejar de contar en Ajustes, con «Contar mi uso».</p>}
          <h4>Para qué se utilizan</h4>
          <p>En tu dispositivo sirven para que la aplicación funcione y para mostrarte tus propias estadísticas. La aplicación también analiza en él tus días de estudio para adaptar el número de preguntas de los tests a tu ritmo: ese cálculo se hace en tu dispositivo y no se envía a Nekongo ni a nadie. También mira en él si aciertas o fallas tus últimas respuestas, para preguntarte por la dificultad y hacer las preguntas más fáciles o más difíciles. Los datos de tu cuenta se utilizan solo de forma interna: para prestarte el servicio, obtener estadísticas y mejorar la aplicación a partir de ellas.</p>
          <h4>Con quién se comparten</h4>
          <p>Los demás usuarios no pueden ver los datos de tu cuenta, con dos excepciones: el ranking y tus amigos. Con una cuenta apareces siempre en el ranking, y cualquiera que tenga cuenta ve tu nombre y tu foto del perfil, tu nivel, tu experiencia y tu mejor racha del mes, y desde qué mes usas Nekongo. Cualquiera de ellos puede enviarte una invitación de amistad. Solo si la aceptas, o si aceptan la tuya, ese amigo ve también tus tres últimos tests (su nombre, la nota y la fecha) y podéis enviaros gestos, que se borran de la nube al verlos. Puedes dejar de ser su amigo cuando quieras, y deja de verlos. En la nube se guarda quién invitó a quién, la fecha y la respuesta; si rechazas una invitación, a quien la envió no se le dice. Si entras con la invitación de alguien y creas una cuenta, recibes también su invitación de amistad. Con esa entrada van los identificadores al azar de tus enlaces de invitación, para que tus amigos y tú os veáis primero. Nunca se enseña tu correo. Puedes cambiar tu nombre y tu foto cuando quieras, y tu entrada se borra con «Borrar la cuenta». Google guarda los datos como proveedor del servicio. Nekongo no vende, cede ni comparte tus datos con terceros, ni los utiliza para publicidad. {USAGE_ON ? 'Salvo esos totales anónimos, tus' : 'Tus'} datos solo salen de tu dispositivo si tú lo decides, al crear una cuenta, al avisar de un problema con una pregunta, al exportarlos, al compartir un resultado o al activar la sincronización. Los enlaces para invitar a un amigo llevan solo un identificador creado al azar, sin tu nombre ni ningún otro dato, y los envías tú. Al abrir uno, la aplicación pregunta en la nube si esa invitación todavía da perlas. Si entras con la invitación de un amigo y creas una cuenta, se guardan también en la nube tu identificador, el suyo y la fecha, para darle sus perlas y contar cuántos amigos ha invitado. Si borras tu cuenta, de esto solo queda la fecha en ese recuento, sin nada que te identifique. Si abres uno en Safari en un iPhone o iPad, ese identificador se guarda además en una cookie durante un máximo de siete días, para que la aplicación reconozca la invitación si la instalas.</p>
          <h4>Sincronización y servicios externos</h4>
          <ul>
            <li>Las cuentas funcionan con Firebase, un servicio de Google, y la base de datos está en Estados Unidos. Si entras con Google, Nekongo recibe tu correo, un identificador y el nombre y la foto de tu cuenta de Google, y usa tu nombre de pila para crear tu nombre del perfil, que puedes cambiar; si usas contraseña, Google la guarda cifrada y nadie puede leerla. Tienes el detalle en el aviso de privacidad, en Perfil.</li>
            {REMINDERS_ON && <li>Si activas las notificaciones (la de las 20:00 si no has practicado y la de un Test JLPT a medias), se guardan en la nube un identificador de tu dispositivo, la hora a la que toca avisarte y, si es de un test, la pregunta por la que vas. Una tarea automática de Nekongo en Google Apps Script envía la notificación con Firebase, a través del servicio de notificaciones de tu dispositivo o navegador (Apple, Google o Mozilla, por ejemplo). La del test se borra tras el tercer recordatorio o al terminarlo o cancelarlo; la de las 20:00, si pasas dos semanas sin abrir la app; y las dos, al desactivarlas en los ajustes de Perfil.</li>}
            <li>Si avisas de un problema con una pregunta de un test, se envían a la nube la pregunta, lo que respondiste, el nombre del test y la fecha, sin tu nombre, tu correo ni nada que diga de quién es. De ahí pasan a un documento privado de Nekongo en Google Docs, para corregir la pregunta. Como no se sabe de quién son, no se borran con la cuenta.</li>
            <li>La sincronización con GitHub es la forma anterior de usar varios dispositivos y solo sigue donde ya estaba activada. En ese caso, tu nombre, tu foto y tu progreso se guardan en un Gist secreto de tu propia cuenta de GitHub: no aparece en tu perfil público, pero puede verlo quien tenga su enlace. La clave de acceso que pegas se guarda en tu dispositivo y solo se envía a GitHub.</li>
            <li>La aplicación se descarga desde GitHub Pages. Como cualquier alojamiento web, GitHub puede registrar datos técnicos de la visita, como la dirección IP, según su propia política de privacidad.</li>
            <li>La voz que lee las frases en japonés es la de tu dispositivo o navegador. Según cuál sea, puede enviar a su proveedor la frase que va a leer.</li>
          </ul>
          <h4>Cómo consultarlos o borrarlos</h4>
          <p>En Perfil puedes descargar tus datos con «Exportar progreso» y eliminarlos del dispositivo con «Borrar progreso», que con cuenta borra también lo guardado en ella. Con «Borrar la cuenta» se eliminan tu correo y todo lo que hay en la nube, también tu entrada del ranking y tus amistades. Si usas la sincronización con GitHub, desconéctala antes y borra también el Gist en tu cuenta de GitHub. Si borras los datos del navegador, tu progreso se pierde: exporta una copia de vez en cuando.</p>
          <p>También puedes pedir acceder a tus datos, corregirlos, borrarlos, llevártelos u oponerte a que se utilicen o limitar su uso, escribiendo al correo de contacto. Si crees que no se han tratado bien, puedes reclamar ante la <a className="link" href="https://www.aepd.es" target="_blank" rel="noreferrer">Agencia Española de Protección de Datos</a>.</p>

          <h3>7. Disponibilidad y responsabilidad</h3>
          <p>La aplicación se ofrece «tal cual». Se procura que los contenidos sean correctos y que funcione sin interrupciones, pero no se puede garantizar que esté libre de errores ni que esté siempre disponible. En la medida en que lo permita la ley, Nekongo no responde de la pérdida del progreso ni de los perjuicios derivados del uso de la aplicación. Nada de esto limita los derechos que la ley te reconozca.</p>

          <h3>8. Cambios en la aplicación y en estos términos</h3>
          <p>Nekongo puede modificar la aplicación, las reglas de los premios y estos términos. La versión vigente es siempre la que aparece aquí, con la fecha de su última actualización.</p>

          <h3>9. Ley aplicable</h3>
          <p>Estos términos se rigen por la legislación española. Si eres consumidor, conservas los derechos que te reconozca la ley del país en el que vives, y puedes acudir a los tribunales que esta te permita.</p>

          <h3>10. Perlas y premios</h3>
          <p>Las perlas, los omamoris, los espíritus, su comida y los demás premios son virtuales. No tienen valor económico, no se compran con dinero real y no se pueden canjear por dinero ni transferir fuera de la aplicación.</p>

          <h3>11. Reglas de los premios</h3>
          <Rules />

          <p className="terms-copy">© 2026 Nekongo. Todos los derechos reservados sobre los contenidos propios.</p>
        </div>
        <button className="btn primary wide" autoFocus onClick={onClose}>Cerrar</button>
      </div>
    </div>
  )
}
