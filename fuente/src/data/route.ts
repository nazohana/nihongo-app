/**
 * La ruta del N5: cada tema es una zona del Japón feudal, inspirada en un sitio real, con su animal.
 * Mapas en public/ruta (scripts/ruta.py): japon.webp (864x1536) y uno por zona (1024x1796, que se unen uno debajo de otro).
 */
export type Point = [number, number]
export interface Zone {
  /** Tema (data/topics) */
  topic: string
  /** Mapa: public/ruta/<id>.webp */
  id: string
  /** Dónde está, en su rótulo */
  place: string
  /** «Conoce más de…» */
  name: string
  /** Animal de la zona: public/ruta/a-<animal>.webp. Marca la actividad de fuera del camino */
  animal: string
  /** Esa actividad: un tema de la misión semanal (content/cultura.txt) o, si no hay ninguno de la zona, una historieta o una canción */
  more: { mission: string } | { story: string } | { song: string }
  /** Dónde está el animal en el mapa de la zona */
  spot?: Point
  /** Dónde está en el mapa de Japón */
  at: Point
  /** Puntos por los que pasa la línea antes de llegar, para no cruzar otras zonas */
  via?: Point[]
  /** Centro del camino en su mapa, de arriba abajo, de borde a borde. Sin él, la zona aún no tiene dibujo */
  road?: Point[]
  /** Nombre corto de cada subtema de gramática, en orden */
  steps: string[]
}

export const JAPAN: Point = [864, 1536]
export const ZONE: Point = [1024, 1796]
/** Entre qué alturas del mapa van los puntos: por arriba está el rótulo y por abajo, el paso a la zona siguiente */
export const FROM = 300, TO = 1545

export const ZONES: Zone[] = [
  { topic: 't01', id: 'edo', place: 'Edo, la vieja Tokio', name: 'Edo', more: { mission: 'maneki' }, animal: 'gato', at: [700, 815], steps: ['Soy, no soy…', 'También y de', 'Países y oficios', 'Saludos'], },
  { topic: 't02', id: 'nikko', place: 'Nikkō', name: 'Nikkō', more: { mission: 'jinja' }, animal: 'mono', at: [660, 690], steps: ['Esto, eso, aquello', 'Aquí, ahí, allí', '¿De quién es?'], },
  { topic: 't03', id: 'akita', place: 'Akita', name: 'Akita', more: { mission: 'namahage' }, animal: 'perro', at: [650, 510], steps: ['Mi familia', 'Contar personas', 'Dónde vivo'], },
  { topic: 't04', id: 'hokkaido', place: 'Hokkaidō', name: 'Hokkaidō', more: { story: 'frio' }, animal: 'oso', at: [690, 235], steps: ['Me gusta', 'Verbos y objeto', 'Dónde se hace', 'Frecuencia'],
    spot: [165, 770], road: [[512, 0], [512, 150], [512, 210], [501, 270], [456, 330], [450, 390], [500, 450], [556, 510], [569, 570], [541, 630], [485, 690], [465, 750], [495, 810], [524, 870], [521, 930], [517, 990], [517, 1050], [517, 1110], [536, 1170], [581, 1230], [591, 1290], [553, 1350], [502, 1410], [491, 1470], [502, 1530], [510, 1590], [512, 1650], [512, 1796]] },
  { topic: 't05', id: 'nagano', place: 'Matsumoto, en Nagano', name: 'Nagano', more: { mission: 'onsen' }, animal: 'rana', at: [540, 735], via: [[555, 385], [530, 560]], steps: ['Hay y está', 'Posiciones', 'Adjetivos'],
    spot: [165, 760], road: [[512, 0], [512, 150], [506, 210], [481, 270], [447, 330], [447, 390], [490, 450], [556, 510], [580, 570], [550, 630], [481, 690], [452, 750], [482, 810], [531, 870], [523, 930], [521, 990], [521, 1050], [551, 1110], [583, 1170], [571, 1230], [519, 1290], [468, 1350], [452, 1410], [473, 1470], [507, 1530], [511, 1590], [512, 1650], [512, 1796]] },
  { topic: 't06', id: 'shirakawa', place: 'Shirakawa-gō, en Hida', name: 'Shirakawa-gō', more: { mission: 'taue' }, animal: 'vaca', at: [425, 770], steps: ['La hora', 'Ayer, hoy y no', 'De… a…', 'Días y fechas'], },
  { topic: 't07', id: 'kioto', place: 'Kioto', name: 'Kioto', more: { mission: 'inari' }, animal: 'zorro', at: [345, 855], steps: ['Aficiones', 'Invitar', 'Ir a hacer algo', 'Eventos'], },
  { topic: 't08', id: 'kumano', place: 'Kumano', name: 'Kumano', more: { mission: 'tengu' }, animal: 'cuervo', at: [445, 890], steps: ['Ir, venir, volver', 'Transporte', 'Situar edificios', 'Dar razones'], },
  { topic: 't09', id: 'osaka', place: 'Osaka', name: 'Osaka', more: { mission: 'yatai' }, animal: 'pulpo', at: [308, 950], steps: ['Precios', 'Contadores', 'Querer y pedir', 'Dar y recibir'], },
  { topic: 't10', id: 'miyajima', place: 'Miyajima, en Hiroshima', name: 'Miyajima', more: { mission: 'miyajima' }, animal: 'ciervo', at: [180, 900], steps: ['Cómo fue', 'Comparar', 'Lo que quiero', 'Conectores'], },
  { topic: 't11', id: 'matsuyama', place: 'Matsuyama, en Shikoku', name: 'Matsuyama', more: { mission: 'tanuki' }, animal: 'tanuki', at: [360, 1040], steps: ['Forma て', 'Pedir y «estoy…»', 'Permisos', 'Una cosa tras otra'], },
  { topic: 't12', id: 'aso', place: 'El monte Aso, en Kumamoto', name: 'Aso', more: { mission: 'yabusame' }, animal: 'caballo', at: [155, 1100], steps: ['No hagas, debes', 'Poder hacer', 'Antes de'], },
  { topic: 't13', id: 'okinawa', place: 'Okinawa, el reino de Ryūkyū', name: 'Okinawa', more: { mission: 'urashima' }, animal: 'tortuga', at: [115, 1385], steps: ['Alguna vez', 'Cosas variadas', 'Volverse', 'Estilo informal'], },
]

/** Camino provisional de las zonas sin dibujo */
export const PLAIN_ROAD: Point[] = [[510, 0], [510, 200], [620, 380], [430, 610], [600, 860], [450, 1110], [610, 1360], [510, 1600], [510, 1796]]
export const PLAIN_SPOT: Point = [170, 760]
