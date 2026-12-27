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
  /** Nombre corto de cada subtema de gramática, en orden */
  steps: string[]
}

export const ZONE: Point = [1024, 2159]
/** Lo que se pisan dos mapas seguidos: el río es del de arriba y por debajo de su orilla asoma el siguiente */
export const OVER = 200
/** Alto que ocupa cada zona en el camino */
export const STEP = ZONE[1] - OVER
/** Entre qué alturas del mapa van los puntos: por arriba está el rótulo y por abajo, en el puente, el test */
export const FROM = 485, TO = 2000

export const ZONES: Zone[] = [
  { topic: 't01', id: 'edo', place: 'Edo, la vieja Tokio', name: 'Edo', more: { mission: 'maneki' }, animal: 'gato', steps: ['Soy, no soy…', 'También y de', 'Países y oficios', 'Saludos'],
    spot: [165, 1310], road: [[512, 100], [511, 157], [500, 214], [474, 271], [440, 328], [407, 385], [386, 442], [383, 499], [418, 556], [487, 613], [567, 670], [628, 727], [649, 784], [626, 841], [571, 898], [503, 955], [446, 1012], [422, 1069], [437, 1126], [488, 1183], [555, 1240], [615, 1297], [647, 1354], [637, 1411], [583, 1468], [506, 1525], [432, 1582], [387, 1639], [389, 1696], [445, 1753], [529, 1810], [513, 1867], [489, 1924], [509, 1981], [512, 2038]] },
  { topic: 't02', id: 'nikko', place: 'Nikkō', name: 'Nikkō', more: { mission: 'jinja' }, animal: 'mono', steps: ['Esto, eso, aquello', 'Aquí, ahí, allí', '¿De quién es?'],
    spot: [165, 1350], road: [[512, 100], [512, 157], [522, 214], [543, 271], [571, 328], [598, 385], [615, 442], [618, 499], [598, 556], [554, 613], [498, 670], [443, 727], [400, 784], [381, 841], [391, 898], [430, 955], [488, 1012], [553, 1069], [609, 1126], [643, 1183], [647, 1240], [620, 1297], [569, 1354], [505, 1411], [443, 1468], [399, 1525], [381, 1582], [392, 1639], [424, 1696], [473, 1753], [526, 1810], [509, 1867], [485, 1924], [517, 1981], [513, 2038]] },
  { topic: 't03', id: 'akita', place: 'Akita', name: 'Akita', more: { mission: 'namahage' }, animal: 'perro', steps: ['Mi familia', 'Contar personas', 'Dónde vivo'],
    spot: [165, 1450], road: [[512, 100], [511, 157], [501, 214], [477, 271], [445, 328], [415, 385], [395, 442], [392, 499], [412, 556], [456, 613], [512, 670], [567, 727], [610, 784], [629, 841], [620, 898], [586, 955], [534, 1012], [476, 1069], [426, 1126], [396, 1183], [393, 1240], [418, 1297], [465, 1354], [524, 1411], [581, 1468], [623, 1525], [639, 1582], [628, 1639], [598, 1696], [552, 1753], [502, 1810], [517, 1867], [525, 1924], [510, 1981], [508, 2038]] },
  { topic: 't04', id: 'hokkaido', place: 'Hokkaidō', name: 'Hokkaidō', more: { story: 'frio' }, animal: 'oso', steps: ['Me gusta', 'Verbos y objeto', 'Dónde se hace', 'Frecuencia'],
    spot: [165, 1430], road: [[512, 100], [511, 157], [500, 214], [474, 271], [440, 328], [407, 385], [386, 442], [383, 499], [418, 556], [487, 613], [567, 670], [628, 727], [648, 784], [623, 841], [560, 898], [484, 955], [420, 1012], [392, 1069], [409, 1126], [467, 1183], [543, 1240], [611, 1297], [647, 1354], [637, 1411], [583, 1468], [506, 1525], [432, 1582], [387, 1639], [392, 1696], [466, 1753], [574, 1810], [564, 1867], [531, 1924], [503, 1981], [505, 2038]] },
  { topic: 't05', id: 'nagano', place: 'Matsumoto, en Nagano', name: 'Nagano', more: { mission: 'onsen' }, animal: 'rana', steps: ['Hay y está', 'Posiciones', 'Adjetivos'],
    spot: [165, 900], road: [[512, 100], [511, 157], [501, 214], [477, 271], [445, 328], [415, 385], [395, 442], [392, 499], [414, 556], [461, 613], [522, 670], [582, 727], [628, 784], [649, 841], [639, 898], [600, 955], [542, 1012], [477, 1069], [421, 1126], [387, 1183], [383, 1240], [409, 1297], [458, 1354], [520, 1411], [579, 1468], [622, 1525], [639, 1582], [625, 1639], [585, 1696], [529, 1753], [467, 1810], [481, 1867], [511, 1924], [520, 1981], [514, 2038]] },
  { topic: 't06', id: 'shirakawa', place: 'Shirakawa-gō, en Hida', name: 'Shirakawa-gō', more: { mission: 'taue' }, animal: 'vaca', steps: ['La hora', 'Ayer, hoy y no', 'De… a…', 'Días y fechas'],
    spot: [165, 1310], road: [[512, 100], [512, 157], [502, 214], [479, 271], [451, 328], [423, 385], [405, 442], [403, 499], [435, 556], [499, 613], [573, 670], [629, 727], [648, 784], [622, 841], [557, 898], [477, 955], [411, 1012], [382, 1069], [400, 1126], [459, 1183], [539, 1240], [609, 1297], [646, 1354], [637, 1411], [583, 1468], [506, 1525], [432, 1582], [387, 1639], [390, 1696], [455, 1753], [554, 1810], [535, 1867], [511, 1924], [508, 1981], [510, 2038]] },
  { topic: 't07', id: 'kioto', place: 'Kioto', name: 'Kioto', more: { mission: 'inari' }, animal: 'zorro', steps: ['Aficiones', 'Invitar', 'Ir a hacer algo', 'Eventos'],
    spot: [165, 1320], road: [[512, 100], [511, 157], [500, 214], [474, 271], [440, 328], [407, 385], [386, 442], [383, 499], [415, 556], [479, 613], [553, 670], [609, 727], [629, 784], [606, 841], [551, 898], [483, 955], [426, 1012], [402, 1069], [416, 1126], [465, 1183], [529, 1240], [587, 1297], [617, 1354], [608, 1411], [561, 1468], [492, 1525], [426, 1582], [386, 1639], [391, 1696], [462, 1753], [576, 1810], [551, 1867], [519, 1924], [499, 1981], [514, 2038]] },
  { topic: 't08', id: 'kumano', place: 'Kumano', name: 'Kumano', more: { mission: 'tengu' }, animal: 'cuervo', steps: ['Ir, venir, volver', 'Transporte', 'Situar edificios', 'Dar razones'],
    spot: [165, 1310], road: [[512, 100], [512, 157], [503, 214], [482, 271], [456, 328], [431, 385], [414, 442], [412, 499], [441, 556], [497, 613], [562, 670], [612, 727], [629, 784], [604, 841], [544, 898], [470, 955], [409, 1012], [382, 1069], [399, 1126], [457, 1183], [533, 1240], [601, 1297], [637, 1354], [627, 1411], [576, 1468], [501, 1525], [430, 1582], [387, 1639], [388, 1696], [431, 1753], [481, 1810], [502, 1867], [512, 1924], [518, 1981], [515, 2038]] },
  { topic: 't09', id: 'osaka', place: 'Osaka', name: 'Osaka', more: { mission: 'yatai' }, animal: 'pulpo', steps: ['Precios', 'Contadores', 'Querer y pedir', 'Dar y recibir'],
    spot: [165, 1610], road: [[512, 100], [512, 157], [521, 214], [540, 271], [566, 328], [590, 385], [606, 442], [608, 499], [578, 556], [519, 613], [451, 670], [399, 727], [381, 784], [407, 841], [470, 898], [546, 955], [610, 1012], [638, 1069], [621, 1126], [563, 1183], [487, 1240], [419, 1297], [383, 1354], [391, 1411], [437, 1468], [503, 1525], [566, 1582], [604, 1639], [607, 1696], [591, 1753], [574, 1810], [570, 1867], [559, 1924], [549, 1981], [530, 2038]] },
  { topic: 't10', id: 'miyajima', place: 'Miyajima, en Hiroshima', name: 'Miyajima', more: { mission: 'miyajima' }, animal: 'ciervo', steps: ['Cómo fue', 'Comparar', 'Lo que quiero', 'Conectores'],
    spot: [165, 1610], road: [[512, 100], [513, 157], [523, 214], [546, 271], [577, 328], [606, 385], [625, 442], [627, 499], [596, 556], [535, 613], [464, 670], [410, 727], [391, 784], [413, 841], [466, 898], [531, 955], [585, 1012], [609, 1069], [593, 1126], [542, 1183], [475, 1240], [415, 1297], [383, 1354], [393, 1411], [447, 1468], [524, 1525], [598, 1582], [643, 1639], [643, 1696], [601, 1753], [566, 1810], [535, 1867], [505, 1924], [512, 1981], [512, 2038]] },
  { topic: 't11', id: 'matsuyama', place: 'Matsuyama, en Shikoku', name: 'Matsuyama', more: { mission: 'tanuki' }, animal: 'tanuki', steps: ['Forma て', 'Pedir, estar…', 'Permisos', 'Una tras otra'],
    spot: [165, 1310], road: [[512, 100], [511, 157], [500, 214], [474, 271], [440, 328], [407, 385], [386, 442], [383, 499], [418, 556], [487, 613], [567, 670], [628, 727], [648, 784], [623, 841], [560, 898], [484, 955], [420, 1012], [392, 1069], [409, 1126], [467, 1183], [543, 1240], [611, 1297], [647, 1354], [637, 1411], [583, 1468], [506, 1525], [432, 1582], [387, 1639], [388, 1696], [436, 1753], [503, 1810], [494, 1867], [487, 1924], [504, 1981], [520, 2038]] },
  { topic: 't12', id: 'aso', place: 'El monte Aso, en Kumamoto', name: 'Aso', more: { mission: 'yabusame' }, animal: 'caballo', steps: ['No hagas, debes', 'Poder hacer', 'Antes de'],
    spot: [165, 1450], road: [[512, 100], [512, 157], [502, 214], [479, 271], [451, 328], [423, 385], [405, 442], [402, 499], [423, 556], [468, 613], [527, 670], [585, 727], [629, 784], [649, 841], [639, 898], [600, 955], [542, 1012], [477, 1069], [421, 1126], [387, 1183], [383, 1240], [404, 1297], [446, 1354], [498, 1411], [548, 1468], [585, 1525], [599, 1582], [594, 1639], [579, 1696], [562, 1753], [560, 1810], [537, 1867], [522, 1924], [506, 1981], [515, 2038]] },
  { topic: 't13', id: 'okinawa', place: 'Okinawa, el reino de Ryūkyū', name: 'Okinawa', more: { mission: 'urashima' }, animal: 'tortuga', steps: ['Alguna vez', 'Cosas variadas', 'Volverse', 'Estilo informal'],
    spot: [165, 1610], road: [[512, 100], [512, 157], [519, 214], [535, 271], [555, 328], [574, 385], [587, 442], [588, 499], [559, 556], [503, 613], [438, 670], [388, 727], [371, 784], [396, 841], [456, 898], [530, 955], [591, 1012], [618, 1069], [603, 1126], [552, 1183], [485, 1240], [425, 1297], [393, 1354], [402, 1411], [452, 1468], [523, 1525], [592, 1582], [633, 1639], [633, 1696], [597, 1753], [564, 1810], [539, 1867], [522, 1924], [524, 1981], [514, 2038]] },
]

/** Temas de la misión de un sitio que ya está en la ruta, aunque no sean la actividad de su zona */
const ALSO: Record<string, string> = { gion: 'Kioto', yokai: 'Kioto', torinoichi: 'Edo' }
/** De qué zona de la ruta es un tema de la misión semanal, si es de alguna */
export const zoneOfTheme = (id: string) => ZONES.find(({ more }) => 'mission' in more && more.mission === id)?.name ?? ALSO[id]
