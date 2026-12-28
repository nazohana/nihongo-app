/**
 * La ruta del N5: cada tema es una zona del Japón feudal, inspirada en un sitio real, con su animal.
 * Mapas en public/ruta (scripts/ruta.py): uno por zona, que acaba en un río; al otro lado empieza la siguiente.
 */
export type Point = [number, number]
export interface Zone {
  /** Tema (data/topics) */
  topic: string
  /** Mapa: public/ruta/<id>-1.webp… */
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
  /** Centro del camino en su mapa, de arriba abajo, de río a río. Lo escribe scripts/ruta.py */
  road: Point[]
  /** Alto del mapa. Lo escribe scripts/ruta.py */
  tall: number
  /** Nombre corto de cada subtema de gramática, en orden */
  steps: string[]
}

/** Ancho de los mapas; el alto de cada uno, `tall`, depende de cuántas cartas lleva */
export const WIDE = 1024
/** Lo que se pisan dos mapas seguidos: el río es del de arriba y por debajo de su orilla asoma el siguiente */
export const OVER = 200
/** Alto que ocupa una zona en el camino */
export const stepOf = (z: Zone) => z.tall - OVER
/** Entre qué alturas del mapa van los puntos: por abajo, en el puente, está el test. Algo menos que en scripts/ruta.py, porque la primera carta no lleva tejado y dejaba demasiado hueco tras el río */
export const FROM = 326
export const toOf = (z: Zone) => z.tall - 159
/** Lo que baja el mapa siguiente cuando entre medias hay un torii, y lo que hay del test final a él */
export const TORII_GAP = 335
/** Alto de su suelo: baja un poco sobre el mapa siguiente. Como en scripts/torii.py, igual que TORII_ROAD */
export const TORII_TALL = 471
/** Por dónde pasa el camino en él, de la zona de arriba a la de abajo */
export const TORII_ROAD: Point[] = [[512, 100], [531, 160], [541, 220], [531, 290], [512, 376], [512, 435]]
export const toriiOf = (z: Zone) => toOf(z) + TORII_GAP

export const ZONES: Zone[] = [
  { topic: 't01', id: 'edo', place: 'Edo, la vieja Tokio', name: 'Edo', more: { mission: 'maneki' }, animal: 'gato', steps: ['Soy, no soy…', 'También y de', 'Países y oficios', 'Saludos'],
    tall: 2052, spot: [165, 1490], road: [[512, 100], [513, 157], [533, 214], [571, 271], [604, 328], [609, 385], [580, 442], [527, 499], [469, 556], [426, 613], [414, 670], [437, 727], [486, 784], [546, 841], [593, 898], [611, 955], [594, 1012], [548, 1069], [489, 1126], [438, 1183], [414, 1240], [423, 1297], [458, 1354], [507, 1411], [552, 1468], [577, 1525], [575, 1582], [554, 1639], [543, 1696], [518, 1753], [493, 1810], [506, 1867], [512, 1924]] },
  { topic: 't02', id: 'nikko', place: 'Nikkō', name: 'Nikkō', more: { mission: 'jinja' }, animal: 'mono', steps: ['Esto, eso, aquello', 'Aquí, ahí, allí', '¿De quién es?'],
    tall: 1758, spot: [165, 1090], road: [[512, 100], [513, 157], [529, 214], [562, 271], [589, 328], [594, 385], [571, 442], [528, 499], [482, 556], [447, 613], [437, 670], [457, 727], [501, 784], [553, 841], [595, 898], [611, 955], [595, 1012], [551, 1069], [494, 1126], [445, 1183], [422, 1240], [432, 1297], [478, 1354], [548, 1411], [515, 1468], [485, 1525], [517, 1582], [513, 1639]] },
  { topic: 't03', id: 'akita', place: 'Akita', name: 'Akita', more: { mission: 'namahage' }, animal: 'perro', steps: ['Mi familia', 'Contar personas', 'Dónde vivo'],
    tall: 1758, spot: [165, 1190], road: [[512, 100], [511, 157], [491, 214], [453, 271], [420, 328], [415, 385], [439, 442], [483, 499], [532, 556], [568, 613], [579, 670], [561, 727], [521, 784], [473, 841], [436, 898], [421, 955], [437, 1012], [481, 1069], [538, 1126], [587, 1183], [610, 1240], [599, 1297], [552, 1354], [484, 1411], [508, 1468], [525, 1525], [509, 1582], [508, 1639]] },
  { topic: 't04', id: 'hokkaido', place: 'Hokkaidō', name: 'Hokkaidō', more: { story: 'frio' }, animal: 'oso', steps: ['Me gusta', 'Verbos y objeto', 'Dónde se hace', 'Frecuencia'],
    tall: 2052, spot: [165, 1360], road: [[512, 100], [511, 157], [493, 214], [458, 271], [428, 328], [423, 385], [450, 442], [501, 499], [558, 556], [599, 613], [611, 670], [588, 727], [541, 784], [484, 841], [439, 898], [421, 955], [437, 1012], [482, 1069], [538, 1126], [587, 1183], [610, 1240], [599, 1297], [557, 1354], [499, 1411], [445, 1468], [416, 1525], [424, 1582], [480, 1639], [573, 1696], [571, 1753], [536, 1810], [505, 1867], [503, 1924]] },
  { topic: 't05', id: 'nagano', place: 'Matsumoto, en Nagano', name: 'Nagano', more: { mission: 'onsen' }, animal: 'rana', steps: ['Hay y está', 'Posiciones', 'Adjetivos'],
    tall: 1758, spot: [165, 1100], road: [[512, 100], [513, 157], [531, 214], [566, 271], [596, 328], [601, 385], [572, 442], [519, 499], [461, 556], [418, 613], [405, 670], [425, 727], [469, 784], [521, 841], [563, 898], [579, 955], [565, 1012], [526, 1069], [477, 1126], [434, 1183], [414, 1240], [418, 1297], [442, 1354], [457, 1411], [468, 1468], [509, 1525], [520, 1582], [514, 1639]] },
  { topic: 't06', id: 'shirakawa', place: 'Shirakawa-gō, en Hida', name: 'Shirakawa-gō', more: { mission: 'taue' }, animal: 'vaca', steps: ['La hora', 'Ayer, hoy y no', 'De… a…', 'Días y fechas'],
    tall: 2052, spot: [185, 1190], road: [[512, 100], [511, 157], [491, 214], [453, 271], [420, 328], [415, 385], [442, 442], [493, 499], [550, 556], [591, 613], [603, 670], [580, 727], [533, 784], [476, 841], [431, 898], [413, 955], [430, 1012], [476, 1069], [535, 1126], [586, 1183], [610, 1240], [599, 1297], [557, 1354], [499, 1411], [445, 1468], [416, 1525], [422, 1582], [468, 1639], [556, 1696], [542, 1753], [513, 1810], [508, 1867], [509, 1924]] },
  { topic: 't07', id: 'kioto', place: 'Kioto', name: 'Kioto', more: { mission: 'inari' }, animal: 'zorro', steps: ['Aficiones', 'Invitar', 'Ir a hacer algo', 'Eventos'],
    tall: 2052, spot: [165, 1220], road: [[512, 100], [511, 157], [491, 214], [453, 271], [420, 328], [415, 385], [440, 442], [487, 499], [538, 556], [576, 613], [587, 670], [568, 727], [528, 784], [481, 841], [443, 898], [429, 955], [443, 1012], [482, 1069], [532, 1126], [574, 1183], [595, 1240], [584, 1297], [546, 1354], [492, 1411], [443, 1468], [415, 1525], [423, 1582], [475, 1639], [574, 1696], [558, 1753], [522, 1810], [496, 1867], [514, 1924]] },
  { topic: 't08', id: 'kumano', place: 'Kumano', name: 'Kumano', more: { mission: 'tengu' }, animal: 'cuervo', steps: ['Ir, venir, volver', 'Transporte', 'Situar edificios', 'Dar razones'],
    tall: 2052, spot: [165, 1190], road: [[512, 100], [511, 157], [498, 214], [472, 271], [450, 328], [447, 385], [472, 442], [519, 499], [570, 556], [608, 613], [619, 670], [600, 727], [560, 784], [513, 841], [475, 898], [461, 955], [475, 1012], [512, 1069], [559, 1126], [599, 1183], [619, 1240], [607, 1297], [563, 1354], [502, 1411], [447, 1468], [416, 1525], [419, 1582], [447, 1639], [472, 1696], [498, 1753], [511, 1810], [519, 1867], [516, 1924]] },
  { topic: 't09', id: 'osaka', place: 'Osaka', name: 'Osaka', more: { mission: 'yatai' }, animal: 'pulpo', steps: ['Precios', 'Contadores', 'Querer y pedir', 'Dar y recibir'],
    tall: 2052, spot: [165, 1490], road: [[512, 100], [513, 157], [528, 214], [557, 271], [582, 328], [585, 385], [560, 442], [513, 499], [462, 556], [424, 613], [414, 670], [437, 727], [486, 784], [546, 841], [593, 898], [611, 955], [594, 1012], [548, 1069], [489, 1126], [438, 1183], [414, 1240], [423, 1297], [460, 1354], [512, 1411], [559, 1468], [585, 1525], [587, 1582], [580, 1639], [572, 1696], [572, 1753], [560, 1810], [550, 1867], [536, 1924]] },
  { topic: 't10', id: 'miyajima', place: 'Miyajima, en Hiroshima', name: 'Miyajima', more: { mission: 'miyajima' }, animal: 'ciervo', steps: ['Cómo fue', 'Comparar', 'Lo que quiero', 'Conectores'],
    tall: 2052, spot: [165, 1490], road: [[512, 100], [513, 157], [533, 214], [571, 271], [604, 328], [609, 385], [582, 442], [531, 499], [474, 556], [433, 613], [421, 670], [441, 727], [483, 784], [532, 841], [572, 898], [587, 955], [572, 1012], [531, 1069], [479, 1126], [435, 1183], [414, 1240], [425, 1297], [467, 1354], [525, 1411], [579, 1468], [608, 1525], [606, 1582], [581, 1639], [566, 1696], [543, 1753], [504, 1810], [514, 1867], [512, 1924]] },
  { topic: 't11', id: 'matsuyama', place: 'Matsuyama, en Shikoku', name: 'Matsuyama', more: { mission: 'tanuki' }, animal: 'tanuki', steps: ['Forma て', 'Pedir, estar…', 'Permisos', 'Una tras otra'],
    tall: 2052, spot: [165, 1250], road: [[512, 100], [511, 157], [493, 214], [458, 271], [428, 328], [423, 385], [450, 442], [501, 499], [558, 556], [599, 613], [611, 670], [589, 727], [543, 784], [489, 841], [446, 898], [429, 955], [445, 1012], [487, 1069], [542, 1126], [588, 1183], [610, 1240], [599, 1297], [557, 1354], [499, 1411], [445, 1468], [416, 1525], [419, 1582], [450, 1639], [506, 1696], [497, 1753], [490, 1810], [499, 1867], [523, 1924]] },
  { topic: 't12', id: 'aso', place: 'El monte Aso, en Kumamoto', name: 'Aso', more: { mission: 'yabusame' }, animal: 'caballo', steps: ['No hagas, debes', 'Poder hacer', 'Antes de'],
    tall: 1758, spot: [165, 920], road: [[512, 100], [513, 157], [526, 214], [552, 271], [574, 328], [578, 385], [555, 442], [512, 499], [466, 556], [431, 613], [421, 670], [442, 727], [488, 784], [542, 841], [586, 898], [603, 955], [588, 1012], [545, 1069], [491, 1126], [444, 1183], [422, 1240], [436, 1297], [495, 1354], [580, 1411], [549, 1468], [523, 1525], [506, 1582], [515, 1639]] },
  { topic: 't13', id: 'okinawa', place: 'Okinawa, el reino de Ryūkyū', name: 'Okinawa', more: { mission: 'urashima' }, animal: 'tortuga', steps: ['Alguna vez', 'Cosas variadas', 'Volverse', 'Estilo informal'],
    tall: 2052, spot: [165, 1490], road: [[512, 100], [513, 157], [529, 214], [562, 271], [589, 328], [593, 385], [567, 442], [518, 499], [464, 556], [425, 613], [414, 670], [437, 727], [489, 784], [551, 841], [600, 898], [619, 955], [601, 1012], [553, 1069], [492, 1126], [439, 1183], [414, 1240], [425, 1297], [469, 1354], [530, 1411], [585, 1468], [616, 1525], [614, 1582], [587, 1639], [565, 1696], [545, 1753], [524, 1810], [522, 1867], [514, 1924]] },
]

/** Temas de la misión de un sitio que ya está en la ruta, aunque no sean la actividad de su zona */
const ALSO: Record<string, string> = { gion: 'Kioto', yokai: 'Kioto', torinoichi: 'Edo' }
/** De qué zona de la ruta es un tema de la misión semanal, si es de alguna */
export const zoneOfTheme = (id: string) => ZONES.find(({ more }) => 'mission' in more && more.mission === id)?.name ?? ALSO[id]
