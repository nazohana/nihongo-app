/**
 * La ruta del N5: cada tema es una zona del Japón feudal, inspirada en un sitio real, con su animal.
 * Mapas en public/ruta (scripts/ruta.py): japon.webp (864x1536) y uno por zona (1024x1536).
 */
export type Point = [number, number]
export interface Zone {
  /** Tema (data/topics) */
  topic: string
  /** Mapa: public/ruta/<id>.webp */
  id: string
  place: string
  /** Animal de la zona: public/ruta/a-<animal>.webp. Marca siempre el punto de vocabulario */
  animal: string
  /** Por qué ese animal */
  about: string
  /** Dónde está en el mapa de Japón */
  at: Point
  /** Puntos por los que pasa la línea antes de llegar, para no cruzar otras zonas */
  via?: Point[]
  /** Centro del camino en su mapa, desde el primer punto hasta la puerta del test. Sin él, la zona aún no tiene dibujo */
  road?: Point[]
  /** Nombre corto de cada subtema de gramática, en orden */
  steps: string[]
}

export const JAPAN: Point = [864, 1536]
export const ZONE: Point = [1024, 1536]

export const ZONES: Zone[] = [
  { topic: 't01', id: 'edo', place: 'Edo, la vieja Tokio', animal: 'gato', at: [700, 815], steps: ['Soy, no soy…', 'También y de', 'Países y oficios', 'Saludos'],
    about: 'Cuenta la leyenda que un gato de Edo llamó con la pata a un señor feudal y lo salvó de un rayo. De ahí viene el maneki-neko.',
    road: [[482, 1375], [563, 1290], [554, 1200], [476, 1090], [586, 1000], [530, 895], [350, 822], [440, 710], [555, 655], [440, 600], [377, 545], [490, 475], [625, 405], [560, 325], [503, 262]] },
  { topic: 't02', id: 'nikko', place: 'Nikkō', animal: 'mono', at: [660, 690], steps: ['Esto, eso, aquello', 'Aquí, ahí, allí', '¿De quién es?'],
    about: 'En el santuario de Nikkō están tallados los tres monos que ni ven, ni oyen, ni hablan.' },
  { topic: 't03', id: 'akita', place: 'Akita', animal: 'perro', at: [650, 510], steps: ['Mi familia', 'Contar personas', 'Dónde vivo'],
    about: 'De Akita vienen los perros akita, como Hachikō, famosos por no olvidar nunca a los suyos.' },
  { topic: 't04', id: 'hokkaido', place: 'Hokkaidō', animal: 'oso', at: [690, 235], steps: ['Me gusta', 'Verbos y objeto', 'Dónde se hace', 'Con qué frecuencia'],
    about: 'En los ríos de Hokkaidō los osos pescan salmones. Tallados en madera, son el recuerdo típico de la isla.',
    road: [[555, 1420], [566, 1330], [484, 1200], [575, 1100], [614, 1010], [520, 945], [419, 880], [480, 800], [555, 715], [440, 640], [560, 560], [650, 480], [520, 405], [432, 355], [502, 292]] },
  { topic: 't05', id: 'nagano', place: 'Matsumoto, en Nagano', animal: 'rana', at: [540, 735], via: [[555, 385], [530, 560]], steps: ['Hay y está', 'Posiciones', 'Adjetivos'],
    about: 'La calle Nawate de Matsumoto está llena de ranas. En japonés, «kaeru» es rana y también volver a casa.',
    road: [[503, 1425], [510, 1310], [600, 1190], [570, 1090], [440, 1025], [540, 925], [400, 855], [520, 775], [615, 715], [430, 625], [430, 535], [620, 430], [590, 385], [505, 330]] },
  { topic: 't06', id: 'shirakawa', place: 'Shirakawa-gō, en Hida', animal: 'vaca', at: [425, 770], steps: ['La hora', 'Ayer, hoy y no', 'De… a…', 'Días y fechas'],
    about: 'Entre los arrozales de Hida, las vacas ayudaban a arar los campos.' },
  { topic: 't07', id: 'kioto', place: 'Kioto', animal: 'zorro', at: [345, 855], steps: ['Aficiones', 'Invitar', 'Ir a hacer algo', 'Eventos'],
    about: 'En Fushimi Inari, los zorros son los mensajeros de la divinidad del arroz.' },
  { topic: 't08', id: 'kumano', place: 'Kumano', animal: 'cuervo', at: [445, 890], steps: ['Ir, venir, volver', 'Transporte', 'Situar edificios', 'Dar razones'],
    about: 'El cuervo Yatagarasu guía a quien se pierde por los caminos de Kumano.' },
  { topic: 't09', id: 'osaka', place: 'Osaka', animal: 'pulpo', at: [308, 950], steps: ['Precios', 'Contadores', 'Querer y pedir', 'Dar y recibir'],
    about: 'En Osaka, ciudad de comerciantes, nacieron los takoyaki, las bolitas de pulpo.' },
  { topic: 't10', id: 'miyajima', place: 'Miyajima, en Hiroshima', animal: 'ciervo', at: [180, 900], steps: ['Cómo fue', 'Comparar', 'Lo que quiero', 'Conectores'],
    about: 'Los ciervos de Miyajima pasean tan tranquilos junto al gran torii del mar.' },
  { topic: 't11', id: 'matsuyama', place: 'Matsuyama, en Shikoku', animal: 'tanuki', at: [360, 1040], steps: ['Forma て', 'Pedir y «estoy…»', 'Permisos', 'Una cosa tras otra'],
    about: 'Una leyenda de Matsuyama cuenta que 808 tanukis protegían su castillo.' },
  { topic: 't12', id: 'aso', place: 'El monte Aso, en Kumamoto', animal: 'caballo', at: [155, 1100], steps: ['No hagas, debes', 'Poder hacer', 'Antes de'],
    about: 'En los prados del volcán Aso los caballos pastan al aire libre.' },
  { topic: 't13', id: 'okinawa', place: 'Okinawa, el reino de Ryūkyū', animal: 'tortuga', at: [115, 1385], steps: ['Alguna vez', 'Cosas variadas', 'Volverse', 'Estilo informal'],
    about: 'Las tortugas marinas ponen sus huevos en las playas de Okinawa.' },
]

/** Camino provisional de las zonas sin dibujo */
export const PLAIN_ROAD: Point[] = [[512, 1440], [660, 1240], [512, 1060], [350, 880], [512, 700], [670, 520], [512, 330]]
