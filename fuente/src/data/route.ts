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
  { topic: 't01', id: 'edo', place: 'Edo, la vieja Tokio', name: 'Edo', more: { mission: 'maneki' }, animal: 'gato', at: [700, 815], steps: ['Soy, no soy…', 'También y de', 'Países y oficios', 'Saludos'],
    spot: [165, 760], road: [[512, 0], [512, 150], [511, 210], [523, 270], [565, 330], [589, 390], [557, 450], [479, 510], [438, 570], [478, 630], [555, 690], [576, 750], [540, 810], [498, 870], [501, 930], [511, 990], [526, 1050], [567, 1110], [616, 1170], [608, 1230], [544, 1290], [485, 1350], [457, 1410], [483, 1470], [502, 1530], [509, 1590], [512, 1650], [512, 1796]] },
  { topic: 't02', id: 'nikko', place: 'Nikkō', name: 'Nikkō', more: { mission: 'jinja' }, animal: 'mono', at: [660, 690], steps: ['Esto, eso, aquello', 'Aquí, ahí, allí', '¿De quién es?'],
    spot: [165, 760], road: [[512, 0], [512, 150], [508, 210], [530, 270], [594, 330], [596, 390], [528, 450], [439, 510], [415, 570], [473, 630], [558, 690], [581, 750], [537, 810], [484, 870], [497, 930], [501, 990], [479, 1050], [435, 1110], [445, 1170], [515, 1230], [583, 1290], [596, 1350], [556, 1410], [501, 1470], [498, 1530], [510, 1590], [512, 1650], [512, 1796]] },
  { topic: 't03', id: 'akita', place: 'Akita', name: 'Akita', more: { mission: 'namahage' }, animal: 'perro', at: [650, 510], steps: ['Mi familia', 'Contar personas', 'Dónde vivo'],
    spot: [165, 760], road: [[512, 0], [512, 150], [510, 210], [490, 270], [450, 330], [438, 390], [491, 450], [563, 510], [579, 570], [535, 630], [480, 690], [477, 750], [522, 810], [535, 870], [527, 930], [509, 990], [500, 1050], [537, 1110], [583, 1170], [580, 1230], [540, 1290], [498, 1350], [485, 1410], [495, 1470], [507, 1530], [513, 1590], [512, 1650], [512, 1796]] },
  { topic: 't04', id: 'hokkaido', place: 'Hokkaidō', name: 'Hokkaidō', more: { story: 'frio' }, animal: 'oso', at: [690, 235], steps: ['Me gusta', 'Verbos y objeto', 'Dónde se hace', 'Frecuencia'],
    spot: [165, 770], road: [[512, 0], [512, 150], [510, 210], [506, 270], [525, 330], [576, 390], [573, 450], [500, 510], [431, 570], [428, 630], [499, 690], [578, 750], [573, 810], [515, 870], [501, 930], [502, 990], [534, 1050], [588, 1110], [574, 1170], [503, 1230], [452, 1290], [458, 1350], [512, 1410], [531, 1470], [521, 1530], [513, 1590], [512, 1650], [512, 1796]] },
  { topic: 't05', id: 'nagano', place: 'Matsumoto, en Nagano', name: 'Nagano', more: { mission: 'onsen' }, animal: 'rana', at: [540, 735], via: [[555, 385], [530, 560]], steps: ['Hay y está', 'Posiciones', 'Adjetivos'],
    spot: [165, 760], road: [[512, 0], [512, 150], [511, 210], [511, 270], [485, 330], [433, 390], [437, 450], [505, 510], [565, 570], [566, 630], [515, 690], [463, 750], [466, 810], [514, 870], [524, 930], [520, 990], [522, 1050], [569, 1110], [594, 1170], [569, 1230], [495, 1290], [439, 1350], [441, 1410], [490, 1470], [512, 1530], [512, 1590], [512, 1650], [512, 1796]] },
  { topic: 't06', id: 'shirakawa', place: 'Shirakawa-gō, en Hida', name: 'Shirakawa-gō', more: { mission: 'taue' }, animal: 'vaca', at: [425, 770], steps: ['La hora', 'Ayer, hoy y no', 'De… a…', 'Días y fechas'],
    spot: [180, 760], road: [[512, 0], [512, 150], [513, 210], [542, 270], [588, 330], [595, 390], [554, 450], [475, 510], [434, 570], [449, 630], [519, 690], [574, 750], [574, 810], [525, 870], [484, 930], [483, 990], [482, 1050], [510, 1110], [584, 1170], [605, 1230], [574, 1290], [498, 1350], [451, 1410], [453, 1470], [485, 1530], [510, 1590], [512, 1650], [512, 1796]] },
  { topic: 't07', id: 'kioto', place: 'Kioto', name: 'Kioto', more: { mission: 'inari' }, animal: 'zorro', at: [345, 855], steps: ['Aficiones', 'Invitar', 'Ir a hacer algo', 'Eventos'],
    spot: [165, 760], road: [[512, 0], [512, 150], [514, 210], [555, 270], [603, 330], [580, 390], [480, 450], [421, 510], [430, 570], [511, 630], [585, 690], [593, 750], [536, 810], [488, 870], [498, 930], [486, 990], [520, 1050], [573, 1110], [573, 1170], [516, 1230], [449, 1290], [428, 1350], [458, 1410], [509, 1470], [522, 1530], [514, 1590], [512, 1650], [512, 1796]] },
  { topic: 't08', id: 'kumano', place: 'Kumano', name: 'Kumano', more: { mission: 'tengu' }, animal: 'cuervo', at: [445, 890], steps: ['Ir, venir, volver', 'Transporte', 'Situar edificios', 'Dar razones'],
    spot: [165, 760], road: [[512, 0], [511, 150], [500, 210], [524, 270], [588, 330], [590, 390], [527, 450], [432, 510], [415, 570], [495, 630], [586, 690], [562, 750], [468, 810], [438, 870], [487, 930], [514, 990], [519, 1050], [523, 1110], [501, 1170], [453, 1230], [453, 1290], [513, 1350], [558, 1410], [561, 1470], [526, 1530], [511, 1590], [512, 1650], [512, 1796]] },
  { topic: 't09', id: 'osaka', place: 'Osaka', name: 'Osaka', more: { mission: 'yatai' }, animal: 'pulpo', at: [308, 950], steps: ['Precios', 'Contadores', 'Querer y pedir', 'Dar y recibir'],
    spot: [165, 760], road: [[512, 0], [512, 150], [510, 210], [511, 270], [545, 330], [580, 390], [571, 450], [503, 510], [433, 570], [427, 630], [483, 690], [542, 750], [548, 810], [524, 870], [498, 930], [474, 990], [470, 1050], [508, 1110], [568, 1170], [589, 1230], [566, 1290], [515, 1350], [473, 1410], [477, 1470], [495, 1530], [509, 1590], [512, 1650], [512, 1796]] },
  { topic: 't10', id: 'miyajima', place: 'Miyajima, en Hiroshima', name: 'Miyajima', more: { mission: 'miyajima' }, animal: 'ciervo', at: [180, 900], steps: ['Cómo fue', 'Comparar', 'Lo que quiero', 'Conectores'],
    spot: [165, 760], road: [[512, 0], [512, 150], [511, 210], [488, 270], [424, 330], [430, 390], [520, 450], [571, 510], [547, 570], [462, 630], [442, 690], [503, 750], [565, 810], [546, 870], [495, 930], [502, 990], [502, 1050], [524, 1110], [587, 1170], [584, 1230], [510, 1290], [463, 1350], [473, 1410], [517, 1470], [521, 1530], [514, 1590], [512, 1650], [512, 1796]] },
  { topic: 't11', id: 'matsuyama', place: 'Matsuyama, en Shikoku', name: 'Matsuyama', more: { mission: 'tanuki' }, animal: 'tanuki', at: [360, 1040], steps: ['Forma て', 'Pedir y «estoy…»', 'Permisos', 'Una cosa tras otra'],
    spot: [165, 760], road: [[512, 0], [512, 150], [513, 210], [554, 270], [607, 330], [594, 390], [494, 450], [413, 510], [408, 570], [474, 630], [553, 690], [567, 750], [518, 810], [461, 870], [445, 930], [479, 990], [496, 1050], [556, 1110], [580, 1170], [551, 1230], [477, 1290], [437, 1350], [451, 1410], [501, 1470], [512, 1530], [512, 1590], [512, 1650], [512, 1796]] },
  { topic: 't12', id: 'aso', place: 'El monte Aso, en Kumamoto', name: 'Aso', more: { mission: 'yabusame' }, animal: 'caballo', at: [155, 1100], steps: ['No hagas, debes', 'Poder hacer', 'Antes de'],
    spot: [165, 760], road: [[512, 0], [511, 150], [494, 210], [498, 270], [553, 330], [595, 390], [583, 450], [508, 510], [436, 570], [438, 630], [517, 690], [587, 750], [587, 810], [526, 870], [474, 930], [467, 990], [456, 1050], [483, 1110], [563, 1170], [594, 1230], [567, 1290], [491, 1350], [448, 1410], [464, 1470], [504, 1530], [511, 1590], [512, 1650], [512, 1796]] },
  { topic: 't13', id: 'okinawa', place: 'Okinawa, el reino de Ryūkyū', name: 'Okinawa', more: { mission: 'urashima' }, animal: 'tortuga', at: [115, 1385], steps: ['Alguna vez', 'Cosas variadas', 'Volverse', 'Estilo informal'],
    spot: [165, 760], road: [[512, 0], [512, 150], [510, 210], [529, 270], [585, 330], [599, 390], [574, 450], [480, 510], [413, 570], [407, 630], [461, 690], [539, 750], [553, 810], [509, 870], [482, 930], [476, 990], [466, 1050], [496, 1110], [562, 1170], [576, 1230], [534, 1290], [466, 1350], [445, 1410], [456, 1470], [500, 1530], [512, 1590], [512, 1650], [512, 1796]] },
]

/** Camino provisional de las zonas sin dibujo */
export const PLAIN_ROAD: Point[] = [[510, 0], [510, 200], [620, 380], [430, 610], [600, 860], [450, 1110], [610, 1360], [510, 1600], [510, 1796]]
export const PLAIN_SPOT: Point = [170, 760]
