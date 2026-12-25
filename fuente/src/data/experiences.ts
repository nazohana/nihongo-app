/**
 * Detalle de cada experiencia de la tienda (EXPERIENCES, en data/shop.ts). Fotos hechas con IA: public/experiencias/<id>-<1..3>.webp (scripts/fotos_experiencias.py).
 * No van en sw.js: se bajan al abrir el detalle. Aún no existen: sin nombres de locales ni de personas, sin fechas y sin promesas que haya que cumplir.
 */
export interface ExperienceDetail {
  jp: string
  intro: string
  /** Qué se ve en las fotos 2 y 3 */
  photos: [string, string]
  steps: { title: string; text: string }[]
  /** Para quién es o qué conviene saber */
  notes: string[]
}
export const EXPERIENCE_DETAILS: Record<string, ExperienceDetail> = {
  soba: {
    jp: 'そば打{う}ち',
    intro: 'La soba son fideos finos de trigo sarraceno, y en Japón hay quien dedica años a perfeccionarlos. En este taller los haces tú desde cero, con las manos, y al final te sientas a comerlos.',
    photos: ['Manos cortando la masa de soba con un cuchillo ancho', 'Soba fría en una bandeja de bambú, con su salsa'],
    steps: [
      { title: 'Mezclar y amasar', text: 'Unes la harina con el agua poco a poco, hasta que la masa queda lisa.' },
      { title: 'Estirar', text: 'Con un rodillo largo de madera, la dejas fina y casi cuadrada.' },
      { title: 'Cortar', text: 'Doblas la masa y la cortas en fideos con el cuchillo especial para soba.' },
      { title: 'Cocer y probar', text: 'Se cuecen muy poco tiempo, se enfrían en agua y se comen mojándolos en la salsa.' },
    ],
    notes: ['No hace falta saber cocinar.', 'El trigo sarraceno puede dar alergia. Si la tienes, este taller no es para ti.'],
  },
  encurtidos: {
    jp: '漬物{つけもの}づくり',
    intro: 'En una comida japonesa casi siempre hay un platito de tsukemono: verduras encurtidas, crujientes y de muchos colores. Aquí descubres cómo se hacen en casa y preparas los tuyos.',
    photos: ['Manos mezclando pepino y nabo con sal', 'Platitos de encurtidos con arroz y té'],
    steps: [
      { title: 'Conocer las verduras', text: 'Daikon, pepino, berenjena o nabo: cada una se corta y se prepara de una forma.' },
      { title: 'Salar', text: 'Aprendes a repartir la sal y a masajear la verdura para que suelte el agua.' },
      { title: 'Dar sabor', text: 'Comparas varias maneras de encurtir, como la sal, el vinagre o el salvado de arroz.' },
      { title: 'Probar', text: 'Terminas con una degustación de encurtidos, acompañados de arroz y té.' },
    ],
    notes: ['No hace falta experiencia.', 'Son recetas que después puedes repetir en casa.'],
  },
  izakaya: {
    jp: '居酒屋{いざかや}の 夜{よる}',
    intro: 'La izakaya es la taberna japonesa: un sitio pequeño y animado donde se va a charlar y a compartir muchos platos. Esta experiencia te enseña a disfrutarla como lo haría alguien de allí.',
    photos: ['Brochetas, edamame, gyoza y pollo frito para compartir', 'Entrada de una izakaya al anochecer, con farolillos rojos'],
    steps: [
      { title: 'Entrar y sentarse', text: 'Qué se dice al llegar, dónde sentarse y para qué sirve la toallita caliente.' },
      { title: 'Pedir en japonés', text: 'Practicas las frases para llamar, pedir y preguntar qué lleva un plato.' },
      { title: 'Compartir la mesa', text: 'Pruebas platos típicos, como las brochetas yakitori, el edamame o las gyoza.' },
      { title: 'Brindar y despedirse', text: 'Kanpai para empezar y gochisōsama para dar las gracias al terminar.' },
    ],
    notes: ['Te sirve cualquier nivel de japonés.', 'El alcohol no forma parte de la experiencia.'],
  },
  wagashi: {
    jp: '和菓子{わがし}づくり',
    intro: 'Los wagashi son los dulces que acompañan al té, y cada uno cuenta algo de la estación: un cerezo en primavera, una hoja de arce en otoño. En este taller modelas los tuyos con las manos.',
    photos: ['Manos dando forma de flor a un dulce rosa', 'Wagashi de colores en un plato, junto a un matcha'],
    steps: [
      { title: 'Conocer la masa', text: 'Descubres el nerikiri, una pasta suave de judía blanca que se modela como si fuera arcilla.' },
      { title: 'Dar color y rellenar', text: 'Tiñes la masa y envuelves con ella una bolita de anko, la pasta dulce de judía roja.' },
      { title: 'Modelar', text: 'Con los dedos y una herramienta de madera, marcas los pétalos y las hojas.' },
      { title: 'Probar con té', text: 'Terminas comiéndote tu dulce con un matcha, que equilibra el azúcar.' },
    ],
    notes: ['No hace falta saber de repostería.', 'Los dulces llevan judías y azúcar. Si tienes alguna alergia, revisa antes los ingredientes.'],
  },
  profesor: {
    jp: '日本語{にほんご}の 授業{じゅぎょう}',
    intro: 'Una hora de clase solo para ti, para hablar en japonés y resolver lo que no terminas de entender por tu cuenta. Llegas con tus dudas de la app y las trabajas con alguien que enseña el idioma.',
    photos: ['Clase particular, con té en la mesa', 'Mesa de estudio con cuaderno, lápices y tarjetas'],
    steps: [
      { title: 'Presentarse', text: 'Unos minutos de conversación sencilla, para entrar en calor y ver tu nivel.' },
      { title: 'Resolver dudas', text: 'Repasáis la gramática o el vocabulario que más te cuesta.' },
      { title: 'Hablar', text: 'Practicas situaciones reales, como pedir en un restaurante o preguntar el camino.' },
      { title: 'Seguir estudiando', text: 'Terminas con ideas claras de qué repasar después.' },
    ],
    notes: ['La clase dura 1 hora.', 'Pensada para niveles N5 y N4. También si nunca has hablado en japonés.'],
  },
  pincel: {
    jp: '書道{しょどう}',
    intro: 'El shodō es el arte de escribir con pincel. Cada trazo se hace una sola vez, sin corregir, y por eso pide calma. En este taller aprendes a sostener el pincel y escribes tu primera obra.',
    photos: ['Mano frotando la barra de tinta sobre la piedra', 'Un trazo ancho de tinta sobre papel japonés'],
    steps: [
      { title: 'Preparar la tinta', text: 'Frotas la barra de tinta con agua sobre la piedra. También es un momento para relajarte.' },
      { title: 'Los trazos básicos', text: 'Practicas la postura y las tres formas de terminar un trazo: parar, barrer y saltar.' },
      { title: 'Escribir un kanji', text: 'Eliges un kanji que te guste y lo repites hasta encontrar tu ritmo.' },
      { title: 'Tu obra final', text: 'Lo escribes en un papel especial.' },
    ],
    notes: ['No hace falta saber kanji.', 'Trae ropa que se pueda manchar: la tinta no sale.'],
  },
  origami: {
    jp: '折{お}り紙{がみ}',
    intro: 'Con un cuadrado de papel y tus manos puedes hacer una grulla, una flor o una caja. El origami enseña paciencia y precisión, y en este taller empiezas por lo fácil hasta llegar a la famosa grulla.',
    photos: ['Manos doblando un papel rojo estampado', 'Papeles japoneses de colores y varias grullas terminadas'],
    steps: [
      { title: 'Elegir el papel', text: 'Conoces el washi, el papel japonés, y sus estampados tradicionales.' },
      { title: 'Los pliegues básicos', text: 'Pliegue valle, pliegue monte y cómo marcar bien los bordes.' },
      { title: 'La grulla', text: 'Doblas paso a paso una grulla, símbolo de buena suerte y larga vida.' },
      { title: 'Tu propia figura', text: 'Terminas con otra figura a tu elección.' },
    ],
    notes: ['No hace falta experiencia.', 'Un buen plan también si te cuesta estar sin hacer nada con las manos.'],
  },
  kintsugi: {
    jp: '金継{きんつ}ぎ',
    intro: 'El kintsugi repara la cerámica rota sin esconder las grietas: las une y las cubre de dorado, porque la rotura es parte de la historia del objeto. En este taller reparas una pieza con tus manos.',
    photos: ['Un plato roto en piezas, con pinceles y polvo dorado', 'Un cuenco azul reparado con líneas doradas'],
    steps: [
      { title: 'La idea', text: 'De dónde viene el kintsugi y por qué da valor a lo imperfecto.' },
      { title: 'Unir las piezas', text: 'Encajas los trozos y los pegas con cuidado, uno a uno.' },
      { title: 'Rellenar y alisar', text: 'Cubres los huecos y dejas la superficie lista para pintar.' },
      { title: 'El dorado', text: 'Sigues las grietas con un pincel muy fino y las cubres de polvo dorado.' },
    ],
    notes: ['No hace falta experiencia en manualidades.', 'La laca tradicional necesita semanas para secar, así que en un taller se suelen usar materiales más rápidos.'],
  },
  te: {
    jp: '茶道{さどう}',
    intro: 'En la ceremonia del té, preparar un cuenco de matcha se convierte en un momento de calma para dos. Cada gesto tiene su porqué. En esta experiencia los ves de cerca y después lo preparas tú.',
    photos: ['Manos batiendo matcha con un batidor de bambú', 'Utensilios del té: cuenco, batidor, cuchara y caja lacada'],
    steps: [
      { title: 'Entrar en la sala', text: 'Aprendes a saludar, a sentarte en el tatami y a fijarte en los detalles de la sala.' },
      { title: 'Ver la ceremonia', text: 'Observas en silencio cómo se limpia cada utensilio y se prepara el té.' },
      { title: 'Recibir el té', text: 'Pruebas un dulce, giras el cuenco antes de beber y das las gracias.' },
      { title: 'Prepararlo tú', text: 'Bates tu propio matcha con el batidor de bambú, hasta que sale espuma.' },
    ],
    notes: ['No hace falta conocer las reglas.', 'Se pasa un rato de rodillas. Si te molesta, se puede hacer en otra postura.', 'El matcha lleva cafeína.'],
  },
}
