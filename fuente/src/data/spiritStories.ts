import { zodiacOf } from '../lib/badges'
import type { SpiritArt } from './spirits'

/**
 * Lo que se lee de cada espíritu en su página (BadgesView, en components/Badges.tsx): cómo es y de dónde viene. Un espíritu nuevo necesita aquí el suyo.
 * Cómo es se lo inventa la app; la historia es real o una leyenda que se cuenta de verdad, y entonces se dice que lo es.
 */
type Story = [who: string, story: string]

const STORIES: Record<SpiritArt, Story> = {
  neko: ['Vago de día, afortunado de noche. Dice que él no pide comida: solo levanta la pata y la comida llega.', 'Cuenta la leyenda que un señor feudal se refugió de la lluvia bajo un árbol, frente a un templo de Edo. Un gato le hizo señas con la pata, el señor se acercó y un rayo cayó justo donde estaba. Desde entonces, el gato que saluda, el maneki-neko, llama a la buena suerte.'],
  carpa: ['Tozuda como nadie. Si la corriente va hacia un lado, ella va hacia el otro, y encima te guiña un ojo.', 'Una vieja leyenda llegada de China dice que la carpa que logra remontar la cascada se convierte en dragón. Por eso en Japón es símbolo de constancia, y cada mayo ondean carpas de tela en las casas para que los niños crezcan fuertes.'],
  daruma: ['Se cae, se levanta, se peina las cejas y sigue. Rendirse le parece de mala educación.', 'Está inspirado en Bodhidharma, el monje que, según la leyenda, meditó nueve años frente a una pared. El muñeco se vende con los ojos en blanco: le pintas uno al ponerte una meta y el otro al cumplirla.'],
  kasa: ['Un ojo, una pierna y ninguna vergüenza. Le encanta aparecer de golpe y sacarte la lengua.', 'Se cuenta que los objetos que cumplen cien años despiertan y se vuelven yokais: son los tsukumogami. El paraguas de un solo ojo, Kasa-obake, es uno de los más famosos, y ya salía en los juegos y los dibujos de la época de Edo.'],
  tambor: ['Habla alto, se ríe alto y ronca con ritmo. Con él al lado no hay lunes que valga.', 'Dice el mito que Amaterasu, la diosa del sol, se escondió en una cueva y el mundo quedó a oscuras. Otra diosa bailó sobre una tina puesta del revés, golpeándola con los pies, hasta que Amaterasu se asomó a mirar. Hay quien ve ahí el primer tambor de Japón.'],
  taza: ['Se rompió una vez y no para de contarlo. Presume de su cicatriz de oro como si fuera una medalla.', 'El kintsugi es el arte de reparar la cerámica con laca y polvo de oro. En vez de esconder la grieta, la hace brillar: lo que le ha pasado a una taza forma parte de su belleza.'],
  abanico: ['Elegante, dramática y siempre con una mirada a punto. Se abre cuando la noticia merece la pena.', 'El abanico plegable nació en Japón hace más de mil años. En el Cantar de Heike, un arquero acierta desde la orilla a un abanico que cuelga de un barco enemigo, y lo aplauden los dos ejércitos.'],
  sandalia: ['Ha caminado tanto que ya no recuerda adónde iba. Tiene un consejo para cada camino.', 'Los waraji, de paja de arroz, eran las sandalias de los viajeros, y se gastaban tan deprisa que había que llevar de repuesto. Existe un yokai de sandalia, Bakezōri, que corre de noche por las casas donde no cuidan el calzado.'],
  kotatsu: ['Calentito, blando y peligrosísimo. Si te sientas con él, hoy ya no te levantas.', 'El kotatsu es una mesa baja con una manta y calor debajo. Hace siglos se ponía sobre el hogar de la casa, y toda la familia pasaba el invierno a su alrededor, comiendo mandarinas como las que él lleva en la cabeza.'],
  piedra: ['No se mueve, no se altera y no contesta mensajes. Pero ahí está siempre que la necesitas.', 'En el sintoísmo, algunas rocas se consideran morada de un dios: se llaman iwakura y se rodean con una cuerda sagrada. Ya se rezaba ante ellas antes de que hubiera santuarios.'],
  peonza: ['No sabe estarse quieta. Si para, se cae, así que ha decidido no parar.', 'En Edo había artistas que hacían bailar peonzas por el filo de una espada o el borde de un abanico. También es un juego de Año Nuevo: como gira recta y sin tropezar, se dice que trae un año en el que todo rueda bien.'],
  kokeshi: ['Callada, sonriente y muy educada. Lo sabe todo de todos y no piensa contártelo.', 'Las kokeshi nacieron en los pueblos de aguas termales del norte de Japón, donde los torneros hacían muñecas de madera, sin brazos ni piernas, como recuerdo para los visitantes. Cada zona pinta las suyas a su manera.'],
  espejo: ['Nunca miente, y a veces se le agradecería. Eso sí, contigo siempre busca tu mejor lado.', 'Cuenta el mito que un espejo ayudó a sacar de su cueva a la diosa del sol, que se asomó, curiosa, al ver su propia luz. Es uno de los tres tesoros sagrados de Japón y, según la tradición, se guarda en el santuario de Ise.'],
  pincel: ['Un artista con mucho flequillo. Cada letra le parece un retrato y cada borrón, una decisión.', 'Se cuenta que el monje Kūkai, gran maestro de la caligrafía, olvidó un punto al escribir el letrero de una puerta de palacio y lo arregló lanzándole el pincel. De ahí el refrán: «Hasta Kūkai se equivoca con el pincel».'],
  cojin: ['Todo el mundo se le sienta encima y él, tan tranquilo. Lo suyo es la vida contemplativa.', 'El zabuton es el cojín para sentarse en el tatami. En el sumo, cuando un luchador modesto vence a un gran campeón, el público los lanza por los aires, aunque está prohibido. Él dice que es la única vez que hace deporte.'],
  pergamino: ['Tiene una historia para todo y empieza siempre por el principio. Ponte cómodo.', 'Los emakimono son rollos ilustrados que se leen desenrollándolos poco a poco. En uno de los más famosos, de hace unos ochocientos años, ranas y conejos luchan al sumo, y muchos lo llaman el abuelo del manga.'],
  abaco: ['Lleva la cuenta de todo: tus aciertos, tus perlas y las veces que has dicho «mañana empiezo».', 'El soroban llegó de China hace unos quinientos años. En 1946, en Tokio, un experto con su ábaco se enfrentó a una calculadora eléctrica y le ganó por cuatro a uno. Todavía hay niños que aprenden a usarlo.'],
  bento: ['Ordenado por fuera y un lío por dentro. Se pone nervioso si alguien dice «qué hambre».', 'En los teatros de Edo se comía entre acto y acto, y de ahí viene el nombre de un bento clásico, makunouchi, «entre telones». Cuando llegó el tren, cada estación empezó a vender el suyo, y aún hay quien viaja para probarlos.'],
  temari: ['Rebota de alegría por cualquier cosa. Por dentro es puro ovillo, pero bien enrollado.', 'Las temari son pelotas de hilo bordado. Al principio se hacían con restos de kimonos viejos, y las madres se las regalaban a sus hijas. Se cuenta que algunas escondían dentro un deseo que no se revelaba nunca.'],
  campanilla: ['Fresca hasta en agosto. Cuando no sabe qué decir, dice «chirín» y se queda tan ancha.', 'El fūrin desciende de las campanas que colgaban en los templos para alejar a los malos espíritus. Hoy se pone en la ventana en verano: su tintineo avisa de que corre la brisa, y solo con oírlo ya se nota menos calor.'],
  kendama: ['Competitivo hasta para respirar. Te dirá «una más y ya» unas cuarenta veces.', 'Es pariente del boliche, que llegó a Japón en la época de Edo. Su forma de hoy nació hace cerca de un siglo en la zona de Hiroshima. Tiene tres copas y una punta, y hasta campeonatos del mundo.'],
  furoshiki: ['Guarda secretos, meriendas y lo que haga falta. Lo que lleva dentro no es asunto tuyo.', 'El furoshiki es una tela cuadrada para envolver y llevar casi cualquier cosa. Su nombre viene del baño, furo: allí se extendía en el suelo para cambiarse y se usaba para envolver la ropa.'],
  tetera: ['Mitad tetera, mitad tanuki y todo cuento. Si la pones a hervir, se queja.', 'En el cuento de Bunbuku Chagama, un tanuki se transforma en tetera y, al sentir el calor, le salen las patas y la cola. Acaba bailando sobre una cuerda y haciendo rico al hombre que lo cuidó. Un templo de Gunma dice guardar la tetera.'],
  zorro: ['Sonríe como si supiera algo que tú no. Lo sabe.', 'Los zorros son los mensajeros de Inari, el dios del arroz, y sus estatuas vigilan miles de santuarios. En Ōji, en Tokio, se cuenta que los zorros se reunían en Nochevieja, y aún hoy la gente desfila esa noche con máscaras como la suya.'],
  farolillo: ['Vigila la calle toda la noche con un ojo medio cerrado. No duerme: descansa la mirada.', 'El farolillo de papel, chōchin, se pliega y se lleva a todas partes. En los dibujos de la época de Edo, a los más viejos se les rasga el papel, les sale una boca y se convierten en yokai: son los Chōchin-obake.'],
  armadura: ['Da mucho miedo durante unos tres segundos. Luego pregunta si has merendado.', 'Algunos samuráis llevaban cascos con cuernos enormes, lunas o hasta orejas de conejo, para que se los reconociera en la batalla. Hoy, cada 5 de mayo, muchas familias ponen un casco en casa para desear salud a sus hijos.'],
  mortero: ['Fuerte, paciente y con orejas. Los golpes de la vida se los toma literalmente.', 'Donde otros ven una cara en la luna, en Japón ven un conejo que machaca mochi en un mortero. Un antiguo cuento budista dice que llegó allí como premio a su generosidad, porque se ofreció a sí mismo para dar de comer a un anciano.'],
}

/** Las leyendas, por el animal de su año: su sitio en la carrera que, según el cuento, decidió el orden del zodiaco */
const RACE: Record<string, string> = {
  rata: 'la rata cruzó el río subida al buey, saltó en el último momento y llegó la primera',
  buey: 'el buey salió antes que nadie porque sabía que era lento, y llegó segundo con la rata en el lomo',
  tigre: 'el tigre luchó contra la corriente con toda su fuerza y llegó tercero',
  conejo: 'el conejo cruzó el río saltando de piedra en piedra y llegó cuarto',
  dragon: 'el dragón, que podía volar, se paró a llevar la lluvia a quien la necesitaba y llegó quinto',
  serpiente: 'la serpiente viajó escondida en la pata del caballo y le quitó el sexto puesto',
  caballo: 'el caballo se asustó al ver salir a la serpiente y llegó séptimo',
  oveja: 'la oveja cruzó el río en una balsa con el mono y el gallo, y llegó octava',
  mono: 'el mono apartó las hierbas del río para que pasara la balsa de sus amigos, y llegó noveno',
  gallo: 'el gallo encontró la balsa con la que cruzaron tres amigos, y llegó décimo',
  perro: 'el perro era de los que mejor nadaban, pero se quedó jugando en el agua y llegó undécimo',
  jabali: 'el jabalí se paró a comer, se echó una siesta y llegó el último, pero llegó',
}

export function spiritStory(photo: string, art?: SpiritArt): Story | undefined {
  if (art) return STORIES[art]
  if (photo.startsWith('leyenda/')) return ['Solo aparece ante quien estudia medio año sin fallar. No come, no duerme y no se apaga.', `Los doce animales del zodiaco se ganaron su sitio en una carrera. Según el cuento, ${RACE[zodiacOf(photo.split('/')[1]).file]}.`]
}
