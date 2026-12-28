import { voiceOf, type Voice } from './spiritVoices'
import type { Mood, SpiritArt, SpiritKind } from './spirits'

/**
 * El aviso de las 20:00 a quien aún no ha practicado (lib/reminders.ts): cada día, el espíritu sale con una cara y habla según ella y según quién es.
 * Los kamis son amables o solemnes; los yokais gamberros y los temibles sueltan algún taco, a veces en japonés (kuso, baka). Los malhablados van al grano, con frases muy cortas, y los tacos fuertes se tapan con *****. Protestan de lo suyo o de que no vengas, pero nunca se mueren ni se van.
 * Sin dar por hecho si quien lee es él o ella.
 */
export type Cry = 'enfadado' | 'triste' | 'agotado'
/** La cara de cada uno, de las nueve de siempre. Salen por turnos, en este orden. */
export const CRY_FACE: Record<Cry, Mood> = { enfadado: 'receloso', triste: 'triste', agotado: 'enfermo' }

/** Un yokai temible no habla como un kami temible */
type Tone = Voice | 'bruto'
const LINES: Record<Tone, Record<Cry, readonly [title: string, text: string][]>> = {
  dulce: {
    enfadado: [['¡Jopetas!', 'Me he cruzado de brazos y todo. Con lo bien que lo pasamos cuando vienes…'], ['Hmpf. No te hablo', 'Bueno, un poquito sí: ven y se me pasa enseguida.']],
    triste: [['¿Hoy no vienes?', 'Te he guardado un sitio a mi lado y sigue vacío. Snif.'], ['Se me escapa un puchero', 'He mirado la puerta cien veces por si eras tú.']],
    agotado: [['Uf… te sigo esperando', 'Se me cierran los ojitos, pero no me duermo sin verte.'], ['Me caigo de sueño', 'Un test pequeñito, un abrazo y a la cama, ¿sí?']],
  },
  gamberro: {
    enfadado: [['¡Kusooo!', '¿Dónde narices te metes?'], ['¡Bakaaa!', '¡Que son cinco minutos, *****!']],
    triste: [['Kusooo… qué bajón', 'Ni puñetero caso me has hecho hoy.'], ['Vaya ***** de día', 'Ni un test, ni una broma. Ven ya, porfa.']],
    agotado: [['Kusooo… no puedo más', '¡Mueve el culo!'], ['Estoy hasta las narices', 'De esperar, digo. ¡Un test y a sobar!']],
  },
  bruto: {
    enfadado: [['¡BAKAAA!', '¿Te crees que tengo toda la ***** noche?'], ['¡Kusooo!', '¡Me cago en todo! ¡Ven aquí!']],
    triste: [['Kuso… ni una visita', 'No lloro. Es sudor. ¡Practica, *****!'], ['Bakaaa… te echaba de menos', 'Como lo cuentes, te muerdo.']],
    agotado: [['Kusooo… qué día más largo', '¡Mueve el culo!'], ['Baka… me duermo de pie', 'Un test. Uno. Y dejo de gruñir.']],
  },
  temible: {
    enfadado: [['No has venido', 'Lo sé. Siempre lo sé. Mi paciencia es larga, pero la noche es corta.'], ['Te estoy mirando', 'Y no me gusta lo que veo: un test sin hacer.']],
    triste: [['El templo está en silencio', 'Hoy nadie ha practicado conmigo. No lo diré dos veces: te esperaba.'], ['Mi puerta sigue abierta', 'Y tú, al otro lado. Hasta un dios se cansa de mirar el camino.']],
    agotado: [['Sigo en guardia', 'Mil años en pie y nunca se me había hecho tan largo un día.'], ['Hasta los dioses bostezan', 'Cumple con tu test y ambos podremos descansar.']],
  },
  sabio: {
    enfadado: [['He respirado hondo tres veces', 'Y sigo con el ceño fruncido. El camino no se anda solo.'], ['Hasta el agua mansa hierve', 'Hoy no has practicado, y mi tetera ya silba.']],
    triste: [['He escrito un haiku', '«Cae la tarde. / Tu cuaderno, cerrado. / Suspira el viento.» Ven a cambiarle el final.'], ['Cae una hoja, y nadie la lee', 'Hoy he echado en falta tu voz practicando.']],
    agotado: [['A mi edad, trasnochar…', 'Los párpados me pesan como montañas, pero te espero.'], ['La vela se acorta', 'Un paso pequeño hoy vale más que cien mañana.']],
  },
  gato: {
    enfadado: [['¡Fffff! ¡Miau!', 'He tirado un vaso de la mesa. Y el siguiente es tu favorito.'], ['Te doy la espalda', 'Pero muevo la oreja por si vienes. Muevo la cola, y no es de alegría.']],
    triste: [['Miau… ¿miau?', 'He maullado en la puerta y no eras tú. Se me ha caído el bigote.'], ['Mi manta está fría', 'Falta alguien que practique a mi lado. No miro a nadie. Te miro a ti.']],
    agotado: [['Me duermo en el kanji…', 'Hoy solo he dormido dieciséis horas por esperarte. Ven, miau.'], ['Bostezo gigante', 'Un test, un mimo y me hago una bola. ¿Trato?']],
  },
  kasa: {
    enfadado: [['¡Kusooo! ¡Tormenta!', '¡Todo el ***** día a la pata coja!'], ['¡Bakaaa! ¡Que te veo!', 'Un solo ojo y te he pillado sin practicar.']],
    triste: [['Tengo goteras…', 'Kusooo, mira lo que has hecho.'], ['Se me nubla el ojo', 'Y no tengo otro de repuesto.']],
    agotado: [['Kusooo… se me cierra el ojo', '¡Mueve el culo, que me pliego!'], ['Cerrado por sueño', 'Abro cinco minutos, solo por ti.']],
  },
  daruma: {
    enfadado: [['¡Me arden las cejas!', 'Teníamos un propósito. Yo sigo aquí, firme. ¿Y tú?'], ['¡Se me riza el bigote!', 'Un día sin practicar es una caída. ¡Y aquí nos levantamos!']],
    triste: [['Me tambaleo un poco', 'Sin ti no sé hacia dónde rodar. Ven y ponme derecho.'], ['Se me cae el bigote', 'Miro tu meta y hoy la veo un poquito más lejos.']],
    agotado: [['Séptima caída del día', 'Me queda la octava para levantarme. Hazla conmigo.'], ['Hoy ruedo a la cama', 'Pero antes, un test. Los propósitos no se echan la siesta.']],
  },
}
/** Cómo se despide cada uno */
const CHEER: Record<Tone, string> = {
  dulce: '¡Ganbaree!', gamberro: '¡Ganbareee, leches!', bruto: '¡GANBAREEE!', temible: 'Ganbare.', sabio: 'Ganbare, sin prisa.', gato: '¡Ganbare-nyaa!', kasa: '¡Ganbaree, boing!', daruma: '¡Ganbaree!',
}

/** Los avisos de un espíritu, listos para enseñar. sw.js cambia {quedan} por lo que falta para medianoche y {racha} por lo que toca con la racha de ese día. */
export function reminderLines(art: SpiritArt, kind: SpiritKind) {
  const voice = voiceOf(art), tone: Tone = voice === 'temible' && kind === 'yokai' ? 'bruto' : voice
  return (Object.keys(CRY_FACE) as Cry[]).map((cry) => ({
    face: CRY_FACE[cry],
    says: LINES[tone][cry].map(([title, text]) => ({ title, body: `${text} Quedan menos de {quedan} para terminar el día, {racha} ${CHEER[tone]}` })),
  }))
}
