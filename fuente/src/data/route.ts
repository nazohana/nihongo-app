/**
 * La ruta del N5: cada tema es una zona del Japón feudal, inspirada en un sitio real, con su animal.
 * Mapas en public/ruta (scripts/ruta.py): japon.webp (864x1536) y uno por zona (1024x1926, que se unen uno debajo de otro).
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
  spot: Point
  /** Dónde está en el mapa de Japón */
  at: Point
  /** Puntos por los que pasa la línea antes de llegar, para no cruzar otras zonas */
  via?: Point[]
  /** Centro del camino en su mapa, de arriba abajo, de borde a borde. */
  road: Point[]
  /** Nombre corto de cada subtema de gramática, en orden */
  steps: string[]
}

export const JAPAN: Point = [864, 1536]
export const ZONE: Point = [1024, 1926]
/** Entre qué alturas del mapa van los puntos: por arriba está el rótulo y por abajo, el paso a la zona siguiente */
export const FROM = 365, TO = 1710

export const ZONES: Zone[] = [
  { topic: 't01', id: 'edo', place: 'Edo, la vieja Tokio', name: 'Edo', more: { mission: 'maneki' }, animal: 'gato', at: [700, 815], steps: ['Soy, no soy…', 'También y de', 'Países y oficios', 'Saludos'],
    spot: [165, 825], road: [[512, 0], [512, 215], [511, 275], [523, 335], [565, 395], [589, 455], [557, 515], [479, 575], [438, 635], [478, 695], [555, 755], [576, 815], [540, 875], [498, 935], [501, 995], [511, 1055], [526, 1115], [567, 1175], [616, 1235], [608, 1295], [544, 1355], [485, 1415], [457, 1475], [483, 1535], [502, 1595], [509, 1655], [512, 1715], [512, 1926]] },
  { topic: 't02', id: 'nikko', place: 'Nikkō', name: 'Nikkō', more: { mission: 'jinja' }, animal: 'mono', at: [660, 690], steps: ['Esto, eso, aquello', 'Aquí, ahí, allí', '¿De quién es?'],
    spot: [165, 825], road: [[512, 0], [512, 215], [508, 275], [530, 335], [594, 395], [596, 455], [528, 515], [439, 575], [415, 635], [473, 695], [558, 755], [581, 815], [537, 875], [484, 935], [497, 995], [501, 1055], [479, 1115], [435, 1175], [445, 1235], [515, 1295], [583, 1355], [596, 1415], [556, 1475], [501, 1535], [498, 1595], [510, 1655], [512, 1715], [512, 1926]] },
  { topic: 't03', id: 'akita', place: 'Akita', name: 'Akita', more: { mission: 'namahage' }, animal: 'perro', at: [650, 510], steps: ['Mi familia', 'Contar personas', 'Dónde vivo'],
    spot: [165, 825], road: [[512, 0], [512, 215], [510, 275], [490, 335], [450, 395], [438, 455], [491, 515], [563, 575], [579, 635], [535, 695], [480, 755], [477, 815], [522, 875], [535, 935], [527, 995], [509, 1055], [500, 1115], [537, 1175], [583, 1235], [580, 1295], [540, 1355], [498, 1415], [485, 1475], [495, 1535], [507, 1595], [513, 1655], [512, 1715], [512, 1926]] },
  { topic: 't04', id: 'hokkaido', place: 'Hokkaidō', name: 'Hokkaidō', more: { story: 'frio' }, animal: 'oso', at: [690, 235], steps: ['Me gusta', 'Verbos y objeto', 'Dónde se hace', 'Frecuencia'],
    spot: [165, 835], road: [[512, 0], [512, 215], [510, 275], [506, 335], [525, 395], [576, 455], [573, 515], [500, 575], [431, 635], [428, 695], [499, 755], [578, 815], [573, 875], [515, 935], [501, 995], [502, 1055], [534, 1115], [588, 1175], [574, 1235], [503, 1295], [452, 1355], [458, 1415], [512, 1475], [531, 1535], [521, 1595], [513, 1655], [512, 1715], [512, 1926]] },
  { topic: 't05', id: 'nagano', place: 'Matsumoto, en Nagano', name: 'Nagano', more: { mission: 'onsen' }, animal: 'rana', at: [540, 735], via: [[555, 385], [530, 560]], steps: ['Hay y está', 'Posiciones', 'Adjetivos'],
    spot: [165, 825], road: [[512, 0], [512, 215], [511, 275], [511, 335], [485, 395], [433, 455], [437, 515], [505, 575], [565, 635], [566, 695], [515, 755], [463, 815], [466, 875], [514, 935], [524, 995], [520, 1055], [522, 1115], [569, 1175], [594, 1235], [569, 1295], [495, 1355], [439, 1415], [441, 1475], [490, 1535], [512, 1595], [512, 1655], [512, 1715], [512, 1926]] },
  { topic: 't06', id: 'shirakawa', place: 'Shirakawa-gō, en Hida', name: 'Shirakawa-gō', more: { mission: 'taue' }, animal: 'vaca', at: [425, 770], steps: ['La hora', 'Ayer, hoy y no', 'De… a…', 'Días y fechas'],
    spot: [180, 825], road: [[512, 0], [512, 215], [513, 275], [542, 335], [588, 395], [595, 455], [554, 515], [475, 575], [434, 635], [449, 695], [519, 755], [574, 815], [574, 875], [525, 935], [484, 995], [483, 1055], [482, 1115], [510, 1175], [584, 1235], [605, 1295], [574, 1355], [498, 1415], [451, 1475], [453, 1535], [485, 1595], [510, 1655], [512, 1715], [512, 1926]] },
  { topic: 't07', id: 'kioto', place: 'Kioto', name: 'Kioto', more: { mission: 'inari' }, animal: 'zorro', at: [345, 855], steps: ['Aficiones', 'Invitar', 'Ir a hacer algo', 'Eventos'],
    spot: [165, 825], road: [[512, 0], [512, 215], [514, 275], [555, 335], [603, 395], [580, 455], [480, 515], [421, 575], [430, 635], [511, 695], [585, 755], [593, 815], [536, 875], [488, 935], [498, 995], [486, 1055], [520, 1115], [573, 1175], [573, 1235], [516, 1295], [449, 1355], [428, 1415], [458, 1475], [509, 1535], [522, 1595], [514, 1655], [512, 1715], [512, 1926]] },
  { topic: 't08', id: 'kumano', place: 'Kumano', name: 'Kumano', more: { mission: 'tengu' }, animal: 'cuervo', at: [445, 890], steps: ['Ir, venir, volver', 'Transporte', 'Situar edificios', 'Dar razones'],
    spot: [165, 825], road: [[512, 0], [511, 215], [500, 275], [524, 335], [588, 395], [590, 455], [527, 515], [432, 575], [415, 635], [495, 695], [586, 755], [562, 815], [468, 875], [438, 935], [487, 995], [514, 1055], [519, 1115], [523, 1175], [501, 1235], [453, 1295], [453, 1355], [513, 1415], [558, 1475], [561, 1535], [526, 1595], [511, 1655], [512, 1715], [512, 1926]] },
  { topic: 't09', id: 'osaka', place: 'Osaka', name: 'Osaka', more: { mission: 'yatai' }, animal: 'pulpo', at: [308, 950], steps: ['Precios', 'Contadores', 'Querer y pedir', 'Dar y recibir'],
    spot: [165, 825], road: [[512, 0], [512, 215], [510, 275], [511, 335], [545, 395], [580, 455], [571, 515], [503, 575], [433, 635], [427, 695], [483, 755], [542, 815], [548, 875], [524, 935], [498, 995], [474, 1055], [470, 1115], [508, 1175], [568, 1235], [589, 1295], [566, 1355], [515, 1415], [473, 1475], [477, 1535], [495, 1595], [509, 1655], [512, 1715], [512, 1926]] },
  { topic: 't10', id: 'miyajima', place: 'Miyajima, en Hiroshima', name: 'Miyajima', more: { mission: 'miyajima' }, animal: 'ciervo', at: [180, 900], steps: ['Cómo fue', 'Comparar', 'Lo que quiero', 'Conectores'],
    spot: [165, 825], road: [[512, 0], [512, 215], [511, 275], [488, 335], [424, 395], [430, 455], [520, 515], [571, 575], [547, 635], [462, 695], [442, 755], [503, 815], [565, 875], [546, 935], [495, 995], [502, 1055], [502, 1115], [524, 1175], [587, 1235], [584, 1295], [510, 1355], [463, 1415], [473, 1475], [517, 1535], [521, 1595], [514, 1655], [512, 1715], [512, 1926]] },
  { topic: 't11', id: 'matsuyama', place: 'Matsuyama, en Shikoku', name: 'Matsuyama', more: { mission: 'tanuki' }, animal: 'tanuki', at: [360, 1040], steps: ['Forma て', 'Pedir, estar…', 'Permisos', 'Una tras otra'],
    spot: [165, 825], road: [[512, 0], [512, 215], [513, 275], [554, 335], [607, 395], [594, 455], [494, 515], [413, 575], [408, 635], [474, 695], [553, 755], [567, 815], [518, 875], [461, 935], [445, 995], [479, 1055], [496, 1115], [556, 1175], [580, 1235], [551, 1295], [477, 1355], [437, 1415], [451, 1475], [501, 1535], [512, 1595], [512, 1655], [512, 1715], [512, 1926]] },
  { topic: 't12', id: 'aso', place: 'El monte Aso, en Kumamoto', name: 'Aso', more: { mission: 'yabusame' }, animal: 'caballo', at: [155, 1100], steps: ['No hagas, debes', 'Poder hacer', 'Antes de'],
    spot: [165, 825], road: [[512, 0], [511, 215], [494, 275], [498, 335], [553, 395], [595, 455], [583, 515], [508, 575], [436, 635], [438, 695], [517, 755], [587, 815], [587, 875], [526, 935], [474, 995], [467, 1055], [456, 1115], [483, 1175], [563, 1235], [594, 1295], [567, 1355], [491, 1415], [448, 1475], [464, 1535], [504, 1595], [511, 1655], [512, 1715], [512, 1926]] },
  { topic: 't13', id: 'okinawa', place: 'Okinawa, el reino de Ryūkyū', name: 'Okinawa', more: { mission: 'urashima' }, animal: 'tortuga', at: [115, 1385], steps: ['Alguna vez', 'Cosas variadas', 'Volverse', 'Estilo informal'],
    spot: [165, 825], road: [[512, 0], [512, 215], [510, 275], [529, 335], [585, 395], [599, 455], [574, 515], [480, 575], [413, 635], [407, 695], [461, 755], [539, 815], [553, 875], [509, 935], [482, 995], [476, 1055], [466, 1115], [496, 1175], [562, 1235], [576, 1295], [534, 1355], [466, 1415], [445, 1475], [456, 1535], [500, 1595], [512, 1655], [512, 1715], [512, 1926]] },
]
