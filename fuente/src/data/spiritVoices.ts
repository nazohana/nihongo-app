import type { Mood, SpiritArt, SpiritKind } from './spirits'

/**
 * Lo que dice la carta del espíritu en Perfil: título y frase según cómo está. Cada espíritu tiene su voz: unos son adorables, otros gamberros, otros imponen y otros hablan como un maestro viejo.
 * Se escribe {tipo} para «kami» o «yokai», {hambre} para los días de hambre («3 días») y {racha} para los días seguidos.
 * Son bromas: nunca se muere ni se va, y las frases tristes dicen siempre cómo arreglarlo.
 */
type Lines = Record<Mood, [title: string, text: string]>

const VOICES = {
  dulce: {
    flipando: ['¡Tu {tipo} no cabe en sí de alegría!', '¡{racha} días seguidos! Ha dado tantas vueltas que se ha mareado un poquito.'],
    feliz: ['Tu {tipo} está supercontento', 'Hoy ha comido bien y te manda un abrazo de los que aprietan.'],
    contento: ['Tu {tipo} te estaba esperando', 'Te ha guardado un sitio a su lado. ¿Practicáis un ratito?'],
    receloso: ['Tu {tipo} no sabe si te quedas', 'Últimamente vas y vienes. Solo quiere verte dos días seguidos, ¿sí?'],
    hambre: ['A tu {tipo} le suena la barriguita', 'Ha dicho «gruu» y se ha puesto rojo. Con un test se le pasa.'],
    triste: ['Tu {tipo} está pachucho de pena', 'Lleva {hambre} sin comer y mira la puerta por si vuelves. Practica o dale algo rico.'],
    tocado: ['Tu {tipo} también suspendió', 'Ese examen os ha dolido a los dos. Un bocadito y a por el siguiente.'],
    enfermo: ['Tu {tipo} se ha metido en la cama', 'Con {hambre} de hambre tiene mimitis aguda. Se cura con comida y contigo.'],
    desmayado: ['¡Tu {tipo} se ha desmayado!', '{hambre} sin comer es mucho para alguien tan pequeño. ¡Corre, dale algo!'],
  },
  gamberro: {
    flipando: ['¡Tu {tipo} se ha venido arriba!', '{racha} días seguidos. Ya va contando por ahí que el listo es él.'],
    feliz: ['Tu {tipo} está a tope', 'Con la barriga llena ya está pensando a quién gastarle una broma.'],
    contento: ['Tu {tipo} se aburre', 'Y cuando se aburre esconde calcetines. Practica antes de que empiece.'],
    receloso: ['Tu {tipo} no se fía ni un pelo', 'Un día sí, tres no… Ha apostado con los demás a que hoy tampoco vienes.'],
    hambre: ['Tu {tipo} tiene hambre', 'Ha empezado a mirar tus zapatillas con salsa. Practica o dale de comer.'],
    triste: ['Tu {tipo} monta un drama', '{hambre} sin comer y ya va por el tercer acto. Practica o tírale un dango.'],
    tocado: ['A tu {tipo} le han dado un repaso', 'El examen ganó por paliza. Dale de comer y pide la revancha.'],
    enfermo: ['Tu {tipo} está hecho un trapo', '{hambre} de hambre. No le quedan fuerzas ni para esconderte las llaves.'],
    desmayado: ['Tu {tipo} ha caído redondo', 'Esta vez no es broma: lleva {hambre} sin comer. ¡Un onigiri, rápido!'],
  },
  temible: {
    flipando: ['Tu {tipo} se inclina ante ti', '{racha} días seguidos. No lo hace por cualquiera. No te acostumbres.'],
    feliz: ['Tu {tipo} está satisfecho', 'Ha comido. Esta noche nadie se atreverá a cruzar tu puerta.'],
    contento: ['Tu {tipo} te observa', 'Todavía no has practicado hoy. Lo sabe. Siempre lo sabe.'],
    receloso: ['Tu {tipo} lleva la cuenta', 'De cada día que faltaste. Está todo apuntado. Hoy puedes empezar a borrarlo.'],
    hambre: ['Tu {tipo} tiene hambre', 'Y no lo va a repetir. Practica. O trae comida.'],
    triste: ['Tu {tipo} ha dejado de hablarte', '{hambre} sin comer. Ese silencio tampoco es buena señal. Practica o dale de comer.'],
    tocado: ['Tu {tipo} exige la revancha', 'Un examen os ha humillado. Aliméntalo, afila el lápiz y vuelve.'],
    enfermo: ['Hasta tu {tipo} tiembla', '{hambre} de hambre doblan a cualquiera. Que nadie se entere. Dale de comer.'],
    desmayado: ['Tu {tipo} ha caído', '{hambre} sin comer. Se levantará, claro. Pero hoy le toca a alguien traer la comida.'],
  },
  sabio: {
    flipando: ['Tu {tipo} ha visto la luz', '{racha} días seguidos. En mil años solo se había emocionado así dos veces.'],
    feliz: ['Tu {tipo} sonríe por dentro', 'Y un poco por fuera, si te fijas. Hoy lo has cuidado bien.'],
    contento: ['Tu {tipo} medita', 'Dice que un test al día mueve montañas. Pequeñas, pero montañas.'],
    receloso: ['Tu {tipo} arquea una ceja', 'El agua que va a ratos no abre camino en la piedra. Vuelve hoy, y mañana también.'],
    hambre: ['Tu {tipo} ayuna… sin querer', 'Asegura que es por la meditación, pero le han sonado las tripas.'],
    triste: ['Tu {tipo} suspira muy hondo', '{hambre} sin comer. Ha escrito un haiku sobre un plato vacío. Practica o llénaselo.'],
    tocado: ['Tu {tipo} aprendió una lección', 'Con la cabeza, y le ha salido un chichón. Come con él y volved a intentarlo.'],
    enfermo: ['Tu {tipo} tiene fiebre y proverbios', '«Quien pasa {hambre} de hambre, delira». Practica o dale de comer.'],
    desmayado: ['Tu {tipo} ha dejado su cuerpo', 'Dice que se ve muy bien desde arriba. {hambre} sin comer: haz que baje.'],
  },
  gato: {
    flipando: ['¡Tu kami ronronea a todo volumen!', '{racha} días seguidos. Se oye desde la calle y los vecinos preguntan.'],
    feliz: ['Tu kami está supercontento', 'Barriga llena, pata arriba. Hoy la suerte corre de su cuenta.'],
    contento: ['Tu kami amasa la mantita', 'Está a gusto, pero te mira. Y mira el test. Y te mira.'],
    receloso: ['Tu kami te da la espalda', 'Se acuerda de los días que no viniste. Mueve la cola, y no es de alegría.'],
    hambre: ['Tu kami tiene hambre', 'Ha empujado un vaso de la mesa mirándote a los ojos. Practica o dale de comer.'],
    triste: ['Tu kami maúlla bajito', 'Lleva {hambre} sin comer sentado al lado de su cuenco. Se te rompe el corazón, ¿a que sí?'],
    tocado: ['Tu kami no cayó de pie', 'El examen le ha dejado un chichón. Una comida, un lametón y otra vez.'],
    enfermo: ['Tu kami está muy pachucho', '{hambre} de hambre. Ni una caja vacía lo anima. Dale de comer o practica con él.'],
    desmayado: ['¡Tu kami ha gastado una vida!', 'Tranquilidad, le quedan otras. Pero lleva {hambre} sin comer: ¡dale algo ya!'],
  },
  kasa: {
    flipando: ['¡A tu yokai se le sale el ojo!', '{racha} días seguidos. Solo tiene uno, así que imagina la emoción.'],
    feliz: ['Tu yokai está dando saltos', 'A la pata coja, claro. Hoy ha comido y va sacando la lengua a todo el mundo.'],
    contento: ['Tu yokai te ha echado el ojo', 'El único que tiene. Practica un rato, que hoy no llueve y se aburre.'],
    receloso: ['Tu yokai te mira de reojo', 'Y tiene mérito con un ojo solo. Has faltado varios días: hoy toca quedar bien.'],
    hambre: ['Tu yokai babea por un dango', 'Con esa lengua, imagina el charco. Practica o dale de comer.'],
    triste: ['Tu yokai está haciendo goteras', '{hambre} sin comer y no para de llorar. Un paraguas que moja: arréglalo.'],
    tocado: ['A tu yokai se le ha dado la vuelta', 'Ese examen fue un tifón. Dale de comer y ábrelo otra vez.'],
    enfermo: ['Tu yokai se ha resfriado', 'Un paraguas. Resfriado. {hambre} de hambre hacen esas cosas. ¡Comida!'],
    desmayado: ['Tu yokai ha estirado la pata', 'Y era la única que tenía. Se le pasa comiendo: lleva {hambre} sin probar nada.'],
  },
  daruma: {
    flipando: ['¡Tu kami no para de rodar!', '{racha} días seguidos sin caerte. Está tan orgulloso que le brilla el bigote.'],
    feliz: ['Tu kami está superorgulloso', 'Barriga llena y propósito en marcha. Las cejas no le caben en la cara.'],
    contento: ['Tu kami está listo', 'Firme, redondo y con la mirada en tu meta. Solo faltas tú.'],
    receloso: ['Tu kami ha subido una ceja', 'La grande. Te has saltado varios días y él no olvida un propósito.'],
    hambre: ['Tu kami tiene hambre', 'Se tambalea un poco, y esta vez no es un truco. Practica o dale de comer.'],
    triste: ['Tu kami tiene el bigote caído', '{hambre} sin comer. No se cae, pero de pena se inclina. Ponlo derecho.'],
    tocado: ['Tu kami se cayó siete veces', 'Una por cada pregunta de ese examen. Y se levanta ocho. Dale de comer y vamos.'],
    enfermo: ['Tu kami rueda con fiebre', '{hambre} de hambre y el halo torcido. Con comida o un test vuelve a su sitio.'],
    desmayado: ['¡Tu kami no se levanta!', 'Y eso que es lo suyo. Lleva {hambre} sin comer: échale una mano.'],
  },
} satisfies Record<string, Lines>
export type Voice = keyof typeof VOICES

/** La voz de cada espíritu, por su dibujo (SPIRIT_ARTS) o, si aún no lo tiene, por su id de la tienda. El que no está habla según su tipo. */
const VOICE_OF: Record<string, Voice> = {
  neko: 'gato', kasa: 'kasa', daruma: 'daruma',
  temari: 'dulce', kokeshi: 'dulce', campanilla: 'dulce', cojin: 'dulce', mortero: 'dulce', bento: 'dulce', kotatsu: 'dulce', abanico: 'dulce',
  peonza: 'gamberro', kendama: 'gamberro', furoshiki: 'gamberro', farolillo: 'gamberro', tetera: 'gamberro',
  armadura: 'temible', sandalia: 'temible', zorro: 'temible', tambor: 'temible',
  carpa: 'sabio', piedra: 'sabio', espejo: 'sabio', pincel: 'sabio', pergamino: 'sabio', abaco: 'sabio', taza: 'sabio',
}

/** La voz de un espíritu con dibujos propios */
export const voiceOf = (art: SpiritArt): Voice => VOICE_OF[art] ?? 'dulce'

/** «Contento» con el día ya hecho: la racha acaba de empezar y todavía puede estar mejor */
const DONE: Record<Voice, [title: string, text: string]> = {
  dulce: ['Tu {tipo} está contento', 'Hoy has venido a verlo. ¿Mañana también? Le haría mucha ilusión.'],
  gamberro: ['Tu {tipo} te lo pasa por hoy', 'Ha guardado los calcetines en su sitio. Si vuelves mañana, igual ni los toca.'],
  temible: ['Tu {tipo} asiente', 'Hoy has cumplido. Mañana volverá a mirar.'],
  sabio: ['Tu {tipo} respira tranquilo', 'El paso de hoy ya está dado. Dice que los siguientes le alegran todavía más.'],
  gato: ['Tu kami se ha hecho un ovillo', 'Hoy has cumplido y está a gusto. Con unos días más seguidos, ronronea.'],
  kasa: ['Tu yokai está contento', 'Hoy has practicado y se ha abierto un poquito. Con más días seguidos, salta.'],
  daruma: ['Tu kami está bien derecho', 'Hoy has cumplido. Unos días más seguidos y saca pecho, que es todo lo que tiene.'],
}

/** Título y frase de la carta */
export function spiritLines({ photo = '', art, kind, mood, hunger, streak, studied }: { photo?: string; art?: string; kind: SpiritKind; mood: Mood; hunger: number; streak: number; studied: boolean }) {
  const voice = VOICE_OF[art ?? photo.replace(/^(tienda|nivel)\//, '')] ?? (kind === 'kami' ? 'dulce' : 'gamberro')
  return (mood === 'contento' && studied ? DONE[voice] : VOICES[voice][mood]).map((t) => t.replace('{tipo}', kind).replace('{hambre}', hunger === 1 ? '1 día' : `${hunger} días`).replace('{racha}', `${streak}`))
}
