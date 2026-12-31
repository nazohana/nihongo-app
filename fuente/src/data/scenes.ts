// Viñetas ilustradas (public/scenes/<id>.webp) para historietas, secuencias y vocabulario visual.
// Los tipos de ejercicio salen de los libros: ¿qué hace? (Minna 6 y 14), posiciones (10), dar y recibir (7),
// permisos y prohibiciones (15 y 17), ofrecerse a ayudar (14) y unir acciones con 〜て (16).
// El protagonista es クコさん.

import { ZONE_STORIES, ZONE_TEXTS } from './zoneScenes'

export interface Phrase {
  /** complemento con su partícula: «ご飯{はん}を» */
  o?: string
  /** raíz de ます: «食{た}べ» */
  m: string
  /** forma て: «食{た}べて» */
  t: string
  /** «come arroz» */
  es: string
  /** «está comiendo arroz» */
  ger: string
}

export interface Scene extends Phrase {
  id: string
  /** Frase parecida pero falsa para esa viñeta */
  near: Phrase
  /** Las viñetas del mismo grupo no se ponen juntas como opciones: podrían valer las dos */
  g?: string
}

const p = (o: string, m: string, t: string, es: string, ger: string): Phrase => ({ o, m, t, es, ger })
const s = (id: string, a: Phrase, near: Phrase, g?: string): Scene => ({ id, ...a, near, g })

export const SCENES: Scene[] = [
  s('correr', p('', '走{はし}り', '走{はし}って', 'corre', 'está corriendo'), p('', '座{すわ}り', '座{すわ}って', 'se sienta', 'está sentado'), 'mov'),
  s('caminar', p('', '歩{ある}き', '歩{ある}いて', 'camina', 'está caminando'), p('', '泳{およ}ぎ', '泳{およ}いで', 'nada', 'está nadando'), 'mov'),
  s('cruzar', p('道{みち}を', '渡{わた}り', '渡{わた}って', 'cruza la calle', 'está cruzando la calle'), p('道{みち}を', '聞{き}き', '聞{き}いて', 'pregunta el camino', 'está preguntando el camino'), 'mov'),
  s('recoger', p('ボールを', '拾{ひろ}い', '拾{ひろ}って', 'recoge la pelota', 'está recogiendo la pelota'), p('ボールを', '買{か}い', '買{か}って', 'compra una pelota', 'está comprando una pelota'), 'bola'),
  s('lanzar', p('ボールを', '投{な}げ', '投{な}げて', 'lanza la pelota', 'está lanzando la pelota'), p('ボールを', '洗{あら}い', '洗{あら}って', 'lava la pelota', 'está lavando la pelota'), 'bola'),
  s('dar', p('友{とも}だちに ボールを', 'あげ', 'あげて', 'le da la pelota a su amiga', 'le está dando la pelota a su amiga'), p('友{とも}だちに ボールを', 'もらい', 'もらって', 'recibe la pelota de su amiga', 'está recibiendo la pelota de su amiga'), 'bola'),
  s('dormir', p('', '寝{ね}', '寝{ね}て', 'duerme', 'está durmiendo'), p('', '起{お}き', '起{お}きて', 'se levanta', 'ya está en pie'), 'cama'),
  s('despertar', p('', '起{お}き', '起{お}きて', 'se levanta', 'ya está en pie'), p('', '寝{ね}', '寝{ね}て', 'duerme', 'está durmiendo'), 'cama'),
  s('dientes', p('歯{は}を', '磨{みが}き', '磨{みが}いて', 'se cepilla los dientes', 'se está cepillando los dientes'), p('顔{かお}を', '洗{あら}い', '洗{あら}って', 'se lava la cara', 'se está lavando la cara')),
  s('comer', p('ご飯{はん}を', '食{た}べ', '食{た}べて', 'come arroz', 'está comiendo arroz'), p('ご飯{はん}を', '作{つく}り', '作{つく}って', 'prepara la comida', 'está preparando la comida'), 'comida'),
  s('beber', p('お茶{ちゃ}を', '飲{の}み', '飲{の}んで', 'bebe té', 'está bebiendo té'), p('お茶{ちゃ}を', '買{か}い', '買{か}って', 'compra té', 'está comprando té'), 'comida'),
  s('leer', p('本{ほん}を', '読{よ}み', '読{よ}んで', 'lee un libro', 'está leyendo un libro'), p('本{ほん}を', '書{か}き', '書{か}いて', 'escribe un libro', 'está escribiendo un libro')),
  s('escribir', p('手紙{てがみ}を', '書{か}き', '書{か}いて', 'escribe una carta', 'está escribiendo una carta'), p('手紙{てがみ}を', 'もらい', 'もらって', 'recibe una carta', 'está recibiendo una carta')),
  s('tele', p('テレビを', '見{み}', '見{み}て', 've la tele', 'está viendo la tele'), p('テレビを', '買{か}い', '買{か}って', 'compra una tele', 'está comprando una tele')),
  s('musica', p('音楽{おんがく}を', '聞{き}き', '聞{き}いて', 'escucha música', 'está escuchando música'), p('ピアノを', '弾{ひ}き', '弾{ひ}いて', 'toca el piano', 'está tocando el piano'), 'mus'),
  s('banar', p('おふろに', '入{はい}り', '入{はい}って', 'se baña', 'se está bañando'), p('プールで', '泳{およ}ぎ', '泳{およ}いで', 'nada en la piscina', 'está nadando en la piscina'), 'agua'),
  s('tren', p('電車{でんしゃ}に', '乗{の}り', '乗{の}って', 'va en tren', 'va en el tren'), p('電車{でんしゃ}を', '待{ま}ち', '待{ま}って', 'espera el tren', 'está esperando el tren'), 'viaje'),
  s('esperar', p('バスを', '待{ま}ち', '待{ま}って', 'espera el autobús', 'está esperando el autobús'), p('バスに', '乗{の}り', '乗{の}って', 'va en autobús', 'va en el autobús'), 'viaje'),
  s('foto', p('写真{しゃしん}を', '撮{と}り', '撮{と}って', 'hace fotos', 'está haciendo fotos'), p('写真{しゃしん}を', '見{み}', '見{み}て', 'mira fotos', 'está mirando fotos')),
  s('comprar', p('りんごを', '買{か}い', '買{か}って', 'compra manzanas', 'está comprando manzanas'), p('りんごを', '食{た}べ', '食{た}べて', 'come manzanas', 'está comiendo manzanas'), 'comida'),
  s('cocinar', p('料理{りょうり}を', '作{つく}り', '作{つく}って', 'cocina', 'está cocinando'), p('料理{りょうり}を', '習{なら}い', '習{なら}って', 'aprende a cocinar', 'está aprendiendo a cocinar'), 'comida'),
  s('telefono', p('電話{でんわ}で', '話{はな}し', '話{はな}して', 'habla por teléfono', 'está hablando por teléfono'), p('電話{でんわ}を', '買{か}い', '買{か}って', 'compra un teléfono', 'está comprando un teléfono')),
  s('nadar', p('プールで', '泳{およ}ぎ', '泳{およ}いで', 'nada en la piscina', 'está nadando en la piscina'), p('おふろに', '入{はい}り', '入{はい}って', 'se baña', 'se está bañando'), 'agua'),
  s('guitarra', p('ギターを', '弾{ひ}き', '弾{ひ}いて', 'toca la guitarra', 'está tocando la guitarra'), p('ピアノを', '弾{ひ}き', '弾{ひ}いて', 'toca el piano', 'está tocando el piano'), 'mus'),
  s('cantar', p('歌{うた}を', '歌{うた}い', '歌{うた}って', 'canta una canción', 'está cantando una canción'), p('歌{うた}を', '聞{き}き', '聞{き}いて', 'escucha una canción', 'está escuchando una canción'), 'mus'),
  s('limpiar', p('部屋{へや}を', '掃除{そうじ}し', '掃除{そうじ}して', 'limpia la habitación', 'está limpiando la habitación'), p('服{ふく}を', '洗濯{せんたく}し', '洗濯{せんたく}して', 'lava la ropa', 'está lavando la ropa')),
  s('bici', p('自転車{じてんしゃ}に', '乗{の}り', '乗{の}って', 'va en bicicleta', 'va en bicicleta'), p('自転車{じてんしゃ}を', '買{か}い', '買{か}って', 'compra una bicicleta', 'está comprando una bicicleta'), 'mov'),
  s('ventana', p('窓{まど}を', '開{あ}け', '開{あ}けて', 'abre la ventana', 'está abriendo la ventana'), p('ドアを', '開{あ}け', '開{あ}けて', 'abre la puerta', 'está abriendo la puerta')),
  s('montana', p('山{やま}に', '登{のぼ}り', '登{のぼ}って', 'sube a la montaña', 'está subiendo a la montaña'), p('海{うみ}で', '泳{およ}ぎ', '泳{およ}いで', 'nada en el mar', 'está nadando en el mar'), 'mov'),
  s('futbol', p('サッカーを', 'し', 'して', 'juega al fútbol', 'está jugando al fútbol'), p('テニスを', 'し', 'して', 'juega al tenis', 'está jugando al tenis'), 'mov'),
  s('pintar', p('花{はな}の 絵{え}を', 'かき', 'かいて', 'dibuja una flor', 'está dibujando una flor'), p('花{はな}を', '買{か}い', '買{か}って', 'compra flores', 'está comprando flores')),
  s('bailar', p('', '踊{おど}り', '踊{おど}って', 'baila', 'está bailando'), p('', '泳{およ}ぎ', '泳{およ}いで', 'nada', 'está nadando'), 'mus'),
  s('platos', p('お皿{さら}を', '洗{あら}い', '洗{あら}って', 'lava los platos', 'está lavando los platos'), p('手{て}を', '洗{あら}い', '洗{あら}って', 'se lava las manos', 'se está lavando las manos'), 'comida'),
  s('descansar', p('公園{こうえん}で', '休{やす}み', '休{やす}んで', 'descansa en el parque', 'está descansando en el parque'), p('公園{こうえん}で', '走{はし}り', '走{はし}って', 'corre en el parque', 'está corriendo en el parque'), 'cama'),
  s('salir', p('家{いえ}を', '出{で}', '出{で}て', 'sale de casa', 'está saliendo de casa'), p('部屋{へや}に', '入{はい}り', '入{はい}って', 'entra en la habitación', 'está entrando en la habitación'), 'mov'),
  s('volver', p('家{いえ}へ', '帰{かえ}り', '帰{かえ}って', 'vuelve a casa', 'está volviendo a casa'), p('学校{がっこう}へ', '行{い}き', '行{い}って', 'va a la escuela', 'está yendo a la escuela'), 'mov'),
]

// ---------- Historietas ----------
export interface StoryQuestion {
  /** pregunta en japonés */
  q: string
  qEs: string
  /** viñeta resaltada (0, 1, 2) */
  focus?: number
  a: string
  aEs: string
  wrong: { jp: string; why: string }[]
  /** Se puede pedir escrita: respuestas aceptadas en kana y pista en español */
  write?: { answers: string[]; hint: string }
}
export interface Story {
  id: string
  title: string
  panels: string[]
  /** subtemas en los que aparece */
  subs: string[]
  questions: StoryQuestion[]
  /** Lo que se pide, si no es «mira la historieta y responde» */
  label?: string
}

// ---------- ¿Dónde está? ----------
type Place = [jp: string, es: string]
const POS = {
  sobre: ['上{うえ}', 'encima'], bajo: ['下{した}', 'debajo'], en: ['中{なか}', 'dentro'], ante: ['前{まえ}', 'delante'], tras: ['後{うし}ろ', 'detrás'], junto: ['横{よこ}', 'al lado'], entre: ['間{あいだ}', 'entre'],
} as const
type Pos = keyof typeof POS
const THING = {
  mesa: ['テーブル', 'la mesa'], silla: ['いす', 'la silla'], caja: ['箱{はこ}', 'la caja'], cama: ['ベッド', 'la cama'], puerta: ['ドア', 'la puerta'], arbol: ['木{き}', 'el árbol'], coche: ['車{くるま}', 'el coche'], nevera: ['冷蔵庫{れいぞうこ}', 'la nevera'],
  sillaCaja: ['いすと 箱{はこ}', 'la silla y la caja'], arbolCoche: ['木{き}と 車{くるま}', 'el árbol y el coche'], tazaPlatano: ['カップと バナナ', 'la taza y el plátano'],
} as const satisfies Record<string, Place>
type At = [Pos, keyof typeof THING]
const at = ([pos, thing]: At) => `${THING[thing][0]}の ${POS[pos][0]}`
const atEs = ([pos, thing]: At) => (pos === 'entre' ? `entre ${THING[thing][1]}` : `${POS[pos][1]} de ${THING[thing][1]}`).replace(/ de el /, ' del ')
/** Un dibujo con varios elementos (pos-<id>.webp): de cada uno, dónde está y tres sitios en los que no está. Al añadir, ninguna de las falsas puede valer también a la vista: la manzana está entre la taza y el plátano, pero también encima de la mesa. */
const PLACES: Record<string, [jp: string, es: string, alive: boolean, right: At, wrong: [At, At, At]][]> = {
  salon: [
    ['ねこ', 'el gato', true, ['bajo', 'mesa'], [['sobre', 'mesa'], ['bajo', 'silla'], ['en', 'caja']]],
    ['犬{いぬ}', 'el perro', true, ['en', 'caja'], [['bajo', 'mesa'], ['sobre', 'caja'], ['sobre', 'silla']]],
    ['本{ほん}', 'el libro', false, ['sobre', 'mesa'], [['bajo', 'mesa'], ['sobre', 'silla'], ['en', 'caja']]],
    ['帽子{ぼうし}', 'el sombrero', false, ['sobre', 'silla'], [['bajo', 'silla'], ['sobre', 'mesa'], ['en', 'caja']]],
    ['テーブル', 'la mesa', false, ['entre', 'sillaCaja'], [['sobre', 'silla'], ['en', 'caja'], ['bajo', 'silla']]],
  ],
  cuarto: [
    ['ねこ', 'el gato', true, ['sobre', 'cama'], [['bajo', 'cama'], ['junto', 'cama'], ['ante', 'puerta']]],
    ['ボール', 'la pelota', false, ['bajo', 'cama'], [['sobre', 'cama'], ['junto', 'cama'], ['ante', 'puerta']]],
    ['かさ', 'el paraguas', false, ['junto', 'cama'], [['sobre', 'cama'], ['bajo', 'cama'], ['ante', 'puerta']]],
    ['犬{いぬ}', 'el perro', true, ['ante', 'puerta'], [['tras', 'puerta'], ['sobre', 'cama'], ['bajo', 'cama']]],
  ],
  parque: [
    ['男{おとこ}の 子{こ}', 'el niño', true, ['tras', 'arbol'], [['ante', 'arbol'], ['sobre', 'arbol'], ['en', 'coche']]],
    ['鳥{とり}', 'el pájaro', true, ['sobre', 'arbol'], [['bajo', 'arbol'], ['tras', 'arbol'], ['sobre', 'coche']]],
    ['ねこ', 'el gato', true, ['sobre', 'coche'], [['bajo', 'coche'], ['en', 'coche'], ['sobre', 'arbol']]],
    ['犬{いぬ}', 'el perro', true, ['bajo', 'coche'], [['sobre', 'coche'], ['en', 'coche'], ['tras', 'arbol']]],
    ['自転車{じてんしゃ}', 'la bicicleta', false, ['entre', 'arbolCoche'], [['sobre', 'coche'], ['bajo', 'coche'], ['tras', 'arbol']]],
  ],
  cocina: [
    ['ねこ', 'el gato', true, ['sobre', 'nevera'], [['en', 'nevera'], ['sobre', 'mesa'], ['bajo', 'mesa']]],
    ['牛乳{ぎゅうにゅう}', 'la leche', false, ['en', 'nevera'], [['sobre', 'nevera'], ['sobre', 'mesa'], ['bajo', 'mesa']]],
    ['りんご', 'la manzana', false, ['entre', 'tazaPlatano'], [['bajo', 'mesa'], ['en', 'nevera'], ['sobre', 'nevera']]],
    ['袋{ふくろ}', 'la bolsa', false, ['bajo', 'mesa'], [['sobre', 'mesa'], ['en', 'nevera'], ['sobre', 'nevera']]],
  ],
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
/** Se mira un dibujo con varios elementos y se elige dónde está uno: «テーブルの 下», «いすの 上»… Una pregunta por elemento */
export const PLACE_STORIES: Story[] = Object.entries(PLACES).map(([id, list]) => ({
  id: 'st-pos-' + id, title: '¿Dónde está?', label: 'Mira el dibujo y elige dónde está', panels: ['pos-' + id], subs: ['t05s2'],
  questions: list.map(([jp, es, alive, right, wrong]) => ({
    q: `${jp}は どこに ${alive ? 'います' : 'あります'}か。`, qEs: `¿Dónde está ${es}?`, a: at(right), aEs: cap(atEs(right)),
    wrong: wrong.map((w) => ({ jp: at(w), why: `«${at(w)}» es «${atEs(w)}»; ${es} está ${atEs(right)}: ${at(right)}.` })),
  })),
}))

export const STORIES: Story[] = [
  ...ZONE_STORIES,
  ...PLACE_STORIES,
  // La rana de Nagano (t05, zona de la Ruta)
  {
    id: 'st-rana-puente', title: 'La rana en el puente', panels: ['rana-puente'], subs: ['t05s1', 't05s2'],
    questions: [
      { q: 'カエルくんは どこに いますか。', qEs: '¿Dónde está la rana?', a: '橋{はし}の 上{うえ}に います。', aEs: 'Está encima del puente.',
        wrong: [{ jp: '橋{はし}の 下{した}に います。', why: '下{した} es debajo; la rana está encima: 上{うえ}.' }, { jp: '川{かわ}の 中{なか}に います。', why: 'Eso significa «está dentro del río».' }, { jp: '橋{はし}の 上{うえ}に あります。', why: 'あります es para cosas; con personas y animales se dice います.' }] },
      { q: '橋{はし}の 下{した}に 何{なに}が ありますか。', qEs: '¿Qué hay debajo del puente?', a: '川{かわ}が あります。', aEs: 'Hay un río.',
        wrong: [{ jp: '川{かわ}が います。', why: 'います es para personas y animales; un río あります.' }, { jp: '車{くるま}が あります。', why: '車{くるま} es coche; debajo del puente hay un río: 川{かわ}.' }, { jp: '何{なに}も ありません。', why: 'Eso significa «no hay nada».' }] },
    ],
  },
  {
    id: 'st-rana-castillo', title: 'La rana y el castillo', panels: ['rana-castillo'], subs: ['t05s2', 't05s3'],
    questions: [
      { q: 'どんな お城{しろ}ですか。', qEs: '¿Cómo es el castillo?', a: '大{おお}きい お城{しろ}です。', aEs: 'Es un castillo grande.',
        wrong: [{ jp: '小{ちい}さい お城{しろ}です。', why: '小{ちい}さい es pequeño; el castillo es grande: 大{おお}きい.' }, { jp: '大{おお}きいな お城{しろ}です。', why: '大{おお}きい es un adjetivo い: va delante del nombre sin な.' }, { jp: '赤{あか}い お城{しろ}です。', why: '赤{あか}い es rojo; el castillo de Matsumoto es blanco y negro.' }] },
      { q: 'カエルくんは どこに いますか。', qEs: '¿Dónde está la rana?', a: 'お城{しろ}の 前{まえ}に います。', aEs: 'Está delante del castillo.',
        wrong: [{ jp: 'お城{しろ}の 中{なか}に います。', why: '中{なか} es dentro; la rana está delante: 前{まえ}.' }, { jp: 'お城{しろ}の 上{うえ}に います。', why: '上{うえ} es encima; la rana está delante: 前{まえ}.' }, { jp: 'お城{しろ}の 前{まえ}に あります。', why: 'あります es para cosas; con personas y animales se dice います.' }] },
    ],
  },
  {
    id: 'st-rana-onsen', title: 'La rana en el onsen', panels: ['rana-onsen'], subs: ['t05s1', 't05s2'],
    questions: [
      { q: 'カエルくんは どこに いますか。', qEs: '¿Dónde está la rana?', a: '温泉{おんせん}の 中{なか}に います。', aEs: 'Está dentro del onsen, el baño termal.',
        wrong: [{ jp: '家{いえ}の 中{なか}に います。', why: '家{いえ} es casa; está en un baño termal al aire libre: 温泉{おんせん}.' }, { jp: '木{き}の 上{うえ}に います。', why: 'Eso significa «está encima del árbol».' }, { jp: '温泉{おんせん}の 中{なか}に あります。', why: 'あります es para cosas; con personas y animales se dice います.' }] },
    ],
  },
  {
    id: 'st-rana-tienda', title: 'La rana en la frutería', panels: ['rana-manzana'], subs: ['t05s1', 't05s3'],
    questions: [
      { q: '店{みせ}に 何{なに}が ありますか。', qEs: '¿Qué hay en la tienda?', a: '赤{あか}い りんごが あります。', aEs: 'Hay manzanas rojas.',
        wrong: [{ jp: '赤{あか}い りんごが います。', why: 'います es para personas y animales; las manzanas あります.' }, { jp: '青{あお}い りんごが あります。', why: '青{あお}い es azul o verde; estas manzanas son rojas: 赤{あか}い.' }, { jp: '魚{さかな}が あります。', why: '魚{さかな} es pescado; en la tienda hay manzanas: りんご.' }] },
    ],
  },
  {
    id: 'st-lluvia', title: 'Un día de lluvia', panels: ['nubes', 'mojarse', 'paraguas'], subs: ['t05s1', 't08s4', 't10s4', 't11s2'],
    questions: [
      { q: 'クコさんは どうして 困{こま}って いますか。', qEs: '¿Por qué tiene problemas Cuco?', focus: 1, a: '雨{あめ}ですが、かさが ありませんから。', aEs: 'Porque llueve pero no tiene paraguas.',
        wrong: [{ jp: '雪{ゆき}ですが、かさが ありませんから。', why: '雪{ゆき} es nieve; en la viñeta llueve: 雨{あめ}.' }, { jp: '天気{てんき}が いいですから。', why: 'Eso significa «porque hace buen tiempo».' }, { jp: 'かさが 二{ふた}つ ありますから。', why: 'Eso significa «porque tiene dos paraguas».' }] },
      { q: '友{とも}だちは 何{なに}を 持{も}って いますか。', qEs: '¿Qué lleva su amiga?', focus: 2, a: '赤{あか}い かさを 持{も}って います。', aEs: 'Lleva un paraguas rojo.',
        wrong: [{ jp: '青{あお}い かさを 持{も}って います。', why: '青{あお}い es azul; el paraguas es rojo: 赤{あか}い.' }, { jp: '赤{あか}い かばんを 持{も}って います。', why: 'かばん es bolso; lo que lleva es un かさ (paraguas).' }, { jp: '何{なに}も 持{も}って いません。', why: 'Eso significa «no lleva nada».' }],
        write: { answers: ['かさ', 'あかいかさ', 'かさをもっています', 'あかいかさをもっています', 'かさです', 'あかいかさです'], hint: 'un paraguas (rojo)' } },
      { q: '今{いま} どんな 天気{てんき}ですか。', qEs: '¿Qué tiempo hace ahora?', focus: 1, a: '雨{あめ}が 降{ふ}って います。', aEs: 'Está lloviendo.',
        wrong: [{ jp: '雪{ゆき}が 降{ふ}って います。', why: '雪{ゆき} es nieve.' }, { jp: 'とても いい 天気{てんき}です。', why: 'Eso significa «hace muy buen tiempo».' }, { jp: '雨{あめ}が 降{ふ}って いません。', why: 'Está en negativo: «no está lloviendo».' }],
        write: { answers: ['あめ', 'あめです', 'あめがふっています', 'あめがふります'], hint: 'lluvia / está lloviendo' } },
    ],
  },
  {
    id: 'st-gato', title: 'El gato y el pescado', panels: ['pescado', 'gato-roba', 'plato-vacio'], subs: ['t04s2', 't05s1', 't06s2', 't10s4'],
    questions: [
      { q: 'だれが 魚{さかな}を 食{た}べましたか。', qEs: '¿Quién se comió el pescado?', a: 'ねこが 食{た}べました。', aEs: 'Se lo comió el gato.',
        wrong: [{ jp: 'クコさんが 食{た}べました。', why: 'Cuco no llegó a comérselo: se lo llevó el gato.' }, { jp: '友{とも}だちが 食{た}べました。', why: 'En la historieta no sale ningún amigo.' }, { jp: 'だれも 食{た}べませんでした。', why: 'Eso significa «no se lo comió nadie».' }],
        write: { answers: ['ねこ', 'ねこです', 'ねこがたべました', 'ねこがさかなをたべました'], hint: 'el gato' } },
      { q: 'お皿{さら}に 魚{さかな}が ありますか。', qEs: '¿Hay pescado en el plato?', focus: 2, a: 'いいえ、ありません。', aEs: 'No, no hay.',
        wrong: [{ jp: 'いいえ、いません。', why: 'いません se usa con seres vivos; el pescado del plato es comida: ありません.' }, { jp: 'はい、あります。', why: 'En la última viñeta el plato está vacío.' }, { jp: 'はい、います。', why: 'El plato está vacío, y además います es para seres vivos.' }],
        write: { answers: ['いいえ', 'ありません', 'いいえありません', 'いいえさかなはありません'], hint: 'no, no hay' } },
      { q: 'ねこは 何{なに}を しましたか。', qEs: '¿Qué hizo el gato?', focus: 1, a: 'クコさんの 魚{さかな}を 取{と}りました。', aEs: 'Cogió el pescado de Cuco.',
        wrong: [{ jp: 'クコさんに 魚{さかな}を あげました。', why: 'Eso significa «le dio pescado a Cuco».' }, { jp: 'クコさんに 魚{さかな}を もらいました。', why: 'Eso significa «Cuco le dio el pescado»: el gato lo cogió sin permiso.' }, { jp: 'クコさんの 肉{にく}を 食{た}べました。', why: '肉{にく} es carne; en el plato había pescado: 魚{さかな}.' }] },
    ],
  },
  {
    id: 'st-tren', title: '¡Que se va el tren!', panels: ['dormido', 'prisa', 'tren-perdido'], subs: ['t06s1', 't06s2', 't06s3', 't08s1', 't08s2', 't08s4', 't10s4'],
    questions: [
      { q: 'クコさんは 電車{でんしゃ}に 乗{の}りましたか。', qEs: '¿Cogió Cuco el tren?', focus: 2, a: 'いいえ、乗{の}りませんでした。', aEs: 'No, no lo cogió.',
        wrong: [{ jp: 'はい、乗{の}りました。', why: 'El tren se va y Cuco se queda en el andén.' }, { jp: 'いいえ、乗{の}りません。', why: 'La pregunta está en pasado: hay que responder 乗{の}りませんでした.' }, { jp: 'はい、電車{でんしゃ}で 寝{ね}ました。', why: 'Eso significa «sí, durmió en el tren».' }],
        write: { answers: ['いいえ', 'のりませんでした', 'いいえのりませんでした'], hint: 'no, no lo cogió' } },
      { q: 'クコさんは どうして 走{はし}りましたか。', qEs: '¿Por qué corrió Cuco?', focus: 1, a: '時間{じかん}が ありませんでしたから。', aEs: 'Porque no tenía tiempo.',
        wrong: [{ jp: '時間{じかん}が たくさん ありましたから。', why: 'Eso significa «porque tenía mucho tiempo».' }, { jp: 'スポーツが 好{す}きですから。', why: 'Eso significa «porque le gusta el deporte».' }, { jp: '早{はや}く 起{お}きましたから。', why: 'Eso significa «porque se levantó temprano»: fue justo al revés.' }] },
      { q: 'クコさんは 何{なに}を 食{た}べましたか。', qEs: '¿Qué comió Cuco?', focus: 1, a: 'パンを 食{た}べました。', aEs: 'Comió pan.',
        wrong: [{ jp: 'ご飯{はん}を 食{た}べました。', why: 'En la boca lleva pan, no arroz.' }, { jp: '何{なに}も 食{た}べませんでした。', why: 'Eso significa «no comió nada»; mira lo que lleva en la boca.' }, { jp: 'りんごを 食{た}べました。', why: 'りんご es manzana.' }],
        write: { answers: ['ぱん', 'ぱんです', 'ぱんをたべました'], hint: 'pan' } },
    ],
  },
  {
    id: 'st-cumple', title: 'El cumpleaños', panels: ['sombrero', 'regalo', 'feliz'], subs: ['t03s1', 't09s1', 't09s3', 't09s4', 't10s4', 't14s4'],
    questions: [
      { q: 'クコさんは 友{とも}だちに 何{なに}を あげましたか。', qEs: '¿Qué le regaló Cuco a su amiga?', a: 'ぼうしを あげました。', aEs: 'Le regaló un sombrero.',
        wrong: [{ jp: 'ぼうしを もらいました。', why: 'もらいました es «recibió»; Cuco es quien da: あげました.' }, { jp: 'くつを あげました。', why: 'くつ son zapatos.' }, { jp: 'ケーキを あげました。', why: 'Hay un pastel en la mesa, pero el regalo es el sombrero de la tienda.' }],
        write: { answers: ['ぼうし', 'ぼうしです', 'ぼうしをあげました', 'あかいぼうし', 'あかいぼうしをあげました'], hint: 'un sombrero' } },
      { q: '友{とも}だちは だれに プレゼントを もらいましたか。', qEs: '¿De quién recibió el regalo su amiga?', focus: 1, a: 'クコさんに もらいました。', aEs: 'Lo recibió de Cuco.',
        wrong: [{ jp: 'クコさんに あげました。', why: 'あげました es «dio»: la amiga lo recibe.' }, { jp: 'お母{かあ}さんに もらいました。', why: 'En la viñeta se lo da Cuco.' }, { jp: 'だれにも もらいませんでした。', why: 'Eso significa «no lo recibió de nadie».' }] },
      { q: '今日{きょう}は 何{なん}の 日{ひ}ですか。', qEs: '¿Qué día es hoy?', focus: 1, a: '友{とも}だちの 誕生日{たんじょうび}です。', aEs: 'Es el cumpleaños de su amiga.',
        wrong: [{ jp: '友{とも}だちの 結婚式{けっこんしき}です。', why: '結婚式{けっこんしき} es una boda; hay un pastel con velas.' }, { jp: 'テストの 日{ひ}です。', why: 'Eso significa «es el día del examen».' }, { jp: 'クコさんの 誕生日{たんじょうび}です。', why: 'El regalo es para su amiga, no para Cuco.' }],
        write: { answers: ['たんじょうび', 'たんじょうびです', 'ともだちのたんじょうび', 'ともだちのたんじょうびです'], hint: 'cumpleaños' } },
    ],
  },
  {
    id: 'st-medico', title: 'En el médico', panels: ['fiebre', 'medico', 'pastilla'], subs: ['t08s4', 't10s4', 't11s4', 't12s1', 't15s1', 't17s3'],
    questions: [
      { q: 'クコさんは どう しましたか。', qEs: '¿Qué le pasa a Cuco?', focus: 0, a: '熱{ねつ}が あります。', aEs: 'Tiene fiebre.',
        wrong: [{ jp: '時間{じかん}が あります。', why: 'Eso significa «tiene tiempo».' }, { jp: '足{あし}が 痛{いた}いです。', why: 'Eso significa «le duele la pierna»; aquí se ve un termómetro.' }, { jp: 'とても 元気{げんき}です。', why: 'Eso significa «está muy bien».' }],
        write: { answers: ['ねつ', 'ねつがあります', 'かぜです', 'かぜをひきました', 'びょうきです'], hint: 'tiene fiebre' } },
      { q: 'クコさんは 病院{びょういん}へ 行{い}ってから、何{なに}を しましたか。', qEs: 'Después de ir al hospital, ¿qué hizo?', a: '薬{くすり}を 飲{の}みました。', aEs: 'Se tomó la medicina.',
        wrong: [{ jp: '薬{くすり}を 食{た}べました。', why: 'En japonés las medicinas «se beben»: 薬{くすり}を 飲{の}みます.' }, { jp: 'お酒{さけ}を 飲{の}みました。', why: 'お酒{さけ} es alcohol.' }, { jp: '会社{かいしゃ}へ 行{い}きました。', why: 'Eso significa «fue a la empresa».' }],
        write: { answers: ['くすりをのみました', 'くすりをのみます', 'くすり'], hint: 'se tomó la medicina' } },
      { q: '医者{いしゃ}は 何{なん}と 言{い}いますか。', qEs: '¿Qué dice el médico?', focus: 1, a: 'この 薬{くすり}を 飲{の}んで ください。', aEs: 'Tómese esta medicina.',
        wrong: [{ jp: 'この 薬{くすり}を 飲{の}まないで ください。', why: 'Está en negativo: «no se tome esta medicina».' }, { jp: 'ここで 写真{しゃしん}を 撮{と}って ください。', why: 'Eso significa «haga fotos aquí».' }, { jp: '今日{きょう} 仕事{しごと}を しなければ なりません。', why: 'Eso significa «hoy tiene que trabajar».' }] },
    ],
  },
  {
    id: 'st-viaje', title: 'De viaje', panels: ['maleta', 'avion', 'fuji'], subs: ['t07s3', 't08s1', 't08s2', 't10s3', 't10s4', 't11s4', 't13s1', 't17s2'],
    questions: [
      { q: 'クコさんは 何{なに}で 行{い}きましたか。', qEs: '¿En qué fue Cuco?', focus: 1, a: '飛行機{ひこうき}で 行{い}きました。', aEs: 'Fue en avión.',
        wrong: [{ jp: '飛行機{ひこうき}へ 行{い}きました。', why: 'へ marca el destino; el medio de transporte va con で.' }, { jp: '新幹線{しんかんせん}で 行{い}きました。', why: '新幹線{しんかんせん} es el tren bala.' }, { jp: '歩{ある}いて 行{い}きました。', why: 'Eso significa «fue a pie».' }],
        write: { answers: ['ひこうき', 'ひこうきで', 'ひこうきです', 'ひこうきでいきました'], hint: 'en avión' } },
      { q: 'クコさんは 何{なに}を しに 行{い}きましたか。', qEs: '¿A qué fue Cuco?', focus: 2, a: '富士山{ふじさん}の 写真{しゃしん}を 撮{と}りに 行{い}きました。', aEs: 'Fue a hacer fotos del monte Fuji.',
        wrong: [{ jp: '富士山{ふじさん}の 絵{え}を 買{か}いに 行{い}きました。', why: 'Eso significa «fue a comprar un cuadro del monte Fuji».' }, { jp: '海{うみ}へ 泳{およ}ぎに 行{い}きました。', why: 'Eso significa «fue a nadar al mar».' }, { jp: '友{とも}だちに 会{あ}いに 行{い}きました。', why: 'Eso significa «fue a ver a un amigo»; en la viñeta está haciendo fotos.' }] },
      { q: 'はじめに 何{なに}を しましたか。', qEs: '¿Qué hizo primero?', a: 'かばんに 服{ふく}を 入{い}れました。', aEs: 'Metió ropa en la maleta.',
        wrong: [{ jp: '写真{しゃしん}を 撮{と}りました。', why: 'Eso lo hizo al final (tercera viñeta).' }, { jp: '飛行機{ひこうき}に 乗{の}りました。', why: 'Eso lo hizo después (segunda viñeta).' }, { jp: 'かばんを 買{か}いました。', why: 'Eso significa «compró una maleta».' }] },
    ],
  },
  {
    id: 'st-museo', title: 'En el museo', panels: ['no-fotos'], subs: ['t11s3', 't12s1', 't18s1', 't18s2'],
    questions: [
      { q: 'ここで 写真{しゃしん}を 撮{と}っても いいですか。', qEs: '¿Se pueden hacer fotos aquí?', a: 'いいえ、撮{と}っては いけません。', aEs: 'No, no se puede.',
        wrong: [{ jp: 'はい、撮{と}っても いいです。', why: 'El cartel lo prohíbe.' }, { jp: 'いいえ、撮{と}らなければ なりません。', why: '〜なければ なりません es obligación: «hay que hacerlas».' }, { jp: 'はい、撮{と}って ください。', why: 'Eso significa «sí, hágalas».' }],
        write: { answers: ['とってはいけません', 'いいえとってはいけません', 'しゃしんをとってはいけません', 'ここでしゃしんをとってはいけません', 'いけません', 'いいえいけません', 'だめです', 'いいえだめです'], hint: 'no, no se pueden hacer (撮{と}ります)' } },
      { q: 'この 人{ひと}は 何{なん}と 言{い}って いますか。', qEs: '¿Qué está diciendo el guarda?', a: '写真{しゃしん}を 撮{と}らないで ください。', aEs: 'No haga fotos, por favor.',
        wrong: [{ jp: '写真{しゃしん}を 撮{と}って ください。', why: 'Está en afirmativo: «haga fotos, por favor».' }, { jp: '写真{しゃしん}を 撮{と}りましょう。', why: 'Eso significa «hagamos fotos».' }, { jp: '写真{しゃしん}を 見{み}ないで ください。', why: 'Eso significa «no mire las fotos».' }] },
    ],
  },
  {
    id: 'st-biblioteca', title: 'En la biblioteca', panels: ['no-comer'], subs: ['t11s3', 't12s1', 't18s1'],
    questions: [
      { q: '図書館{としょかん}で ハンバーガーを 食{た}べても いいですか。', qEs: '¿Se puede comer una hamburguesa en la biblioteca?', a: 'いいえ、食{た}べては いけません。', aEs: 'No, no se puede comer.',
        wrong: [{ jp: 'はい、食{た}べても いいです。', why: 'El cartel lo prohíbe.' }, { jp: 'いいえ、食{た}べなくても いいです。', why: 'Eso significa «no, no hace falta comer»: no es una prohibición.' }, { jp: 'いいえ、食{た}べなければ なりません。', why: 'Eso significa «no, hay que comer».' }],
        write: { answers: ['たべてはいけません', 'いいえたべてはいけません', 'いけません', 'いいえいけません', 'だめです', 'いいえだめです'], hint: 'no, no se puede comer (食{た}べます)' } },
      { q: '女{おんな}の 人{ひと}は 何{なん}と 言{い}って いますか。', qEs: '¿Qué está diciendo la mujer?', a: 'ここで 食{た}べないで ください。', aEs: 'No coma aquí, por favor.',
        wrong: [{ jp: 'ここで 食{た}べて ください。', why: 'Está en afirmativo: «coma aquí, por favor».' }, { jp: 'ここで 話{はな}さないで ください。', why: 'Eso significa «no hable aquí»; el cartel es de comida.' }, { jp: 'いっしょに 食{た}べませんか。', why: 'Es una invitación: «¿comemos juntos?».' }] },
    ],
  },
  {
    id: 'st-aparcar', title: 'La señal', panels: ['no-bici'], subs: ['t11s3', 't12s1', 't18s1', 't18s2'],
    questions: [
      { q: 'この 標識{ひょうしき}は どういう 意味{いみ}ですか。', qEs: '¿Qué significa esta señal?', a: 'ここに 自転車{じてんしゃ}を 止{と}めては いけません。', aEs: 'No se pueden aparcar bicicletas aquí.',
        wrong: [{ jp: 'ここに 自転車{じてんしゃ}を 止{と}めても いいです。', why: 'Eso significa «se pueden aparcar bicicletas aquí».' }, { jp: 'ここに 車{くるま}を 止{と}めては いけません。', why: '車{くるま} es coche; en la señal hay una bicicleta.' }, { jp: 'ここで 自転車{じてんしゃ}を 買{か}っては いけません。', why: '買{か}います es comprar; aparcar es 止{と}めます.' }] },
    ],
  },
  {
    id: 'st-bolsas', title: '¡Cuántas bolsas!', panels: ['ayudar'], subs: ['t07s2', 't14s4', 't15s2'],
    questions: [
      { q: 'クコさんは 何{なん}と 言{い}いますか。', qEs: '¿Qué dice Cuco?', a: '一{ひと}つ 持{も}ちましょうか。', aEs: '¿Te llevo una?',
        wrong: [{ jp: '一{ひと}つ 持{も}って ください。', why: 'Eso es pedirlo: «lleva una, por favor».' }, { jp: '一{ひと}つ 買{か}いましょうか。', why: 'Eso significa «¿compro una?».' }, { jp: '一{ひと}つ 食{た}べましょうか。', why: 'Eso significa «¿me como una?».' }] },
      { q: '友{とも}だちは 何{なに}を して いますか。', qEs: '¿Qué está haciendo su amiga?', a: 'かばんを たくさん 持{も}って います。', aEs: 'Lleva muchas bolsas.',
        wrong: [{ jp: 'かばんを 一{ひと}つ 持{も}って います。', why: 'Lleva muchas: たくさん.' }, { jp: 'かばんを たくさん 売{う}って います。', why: '売{う}って います es «está vendiendo».' }, { jp: 'かばんを たくさん 作{つく}って います。', why: '作{つく}って います es «está haciendo».' }] },
    ],
  },
  {
    id: 'st-lapiz', title: 'Un lápiz, por favor', panels: ['prestar'], subs: ['t11s2', 't09s4', 't15s2'],
    questions: [
      { q: 'クコさんは 何{なん}と 言{い}いましたか。', qEs: '¿Qué ha dicho Cuco?', a: 'すみません、鉛筆{えんぴつ}を 貸{か}して ください。', aEs: 'Perdona, préstame un lápiz.',
        wrong: [{ jp: 'すみません、鉛筆{えんぴつ}を 借{か}りて ください。', why: '借{か}ります es «tomar prestado»; se pide con 貸{か}して ください.' }, { jp: 'すみません、かさを 貸{か}して ください。', why: 'かさ es paraguas.' }, { jp: 'すみません、鉛筆{えんぴつ}を 使{つか}わないで ください。', why: 'Eso significa «no uses el lápiz».' }],
        write: { answers: ['えんぴつをかしてください', 'すみませんえんぴつをかしてください', 'かしてください', 'ちょっとえんぴつをかしてください'], hint: 'préstame un lápiz (鉛筆{えんぴつ}・貸{か}します)' } },
    ],
  },
  {
    id: 'st-calor', title: '¡Qué calor!', panels: ['aire'], subs: ['t05s3', 't08s4', 't11s2', 't16s3'],
    questions: [
      { q: 'クコさんは どうして エアコンを つけましたか。', qEs: '¿Por qué ha encendido Cuco el aire acondicionado?', a: '部屋{へや}が 暑{あつ}いですから。', aEs: 'Porque hace calor en la habitación.',
        wrong: [{ jp: '部屋{へや}が 寒{さむ}いですから。', why: '寒{さむ}い es frío; la amiga está sudando.' }, { jp: '部屋{へや}が 暑{あつ}くないですから。', why: 'Está en negativo: «porque no hace calor».' }, { jp: '部屋{へや}が 広{ひろ}いですから。', why: '広{ひろ}い es amplio.' }],
        write: { answers: ['あついから', 'あついですから', 'へやがあついですから', 'へやがあついから', 'あついです'], hint: 'porque hace calor' } },
    ],
  },
  ...([
    ['encima', '上{うえ}', 'うえ', 'encima de la mesa', 'つくえ', 'つくえ'],
    ['debajo', '下{した}', 'した', 'debajo de la mesa', 'つくえ', 'つくえ'],
    ['dentro', '中{なか}', 'なか', 'dentro de la caja', '箱{はこ}', 'はこ'],
  ] as const).map(([pos, jp, kana, es, obj, objKana]): Story => ({
    id: 'st-gato-' + pos, title: '¿Dónde está el gato?', panels: ['gato-' + pos], subs: ['t05s1', 't05s2'],
    questions: [
      { q: 'ねこは どこに いますか。', qEs: '¿Dónde está el gato?', a: `${obj}の ${jp}に います。`, aEs: `Está ${es}.`,
        wrong: ([['上{うえ}', 'encima'], ['下{した}', 'debajo'], ['中{なか}', 'dentro'], ['後{うし}ろ', 'detrás']] as const).filter(([w]) => w !== jp).map(([w, e]) => ({ jp: `${obj}の ${w}に います。`, why: `${w} es «${e}»; aquí está ${es}: ${jp}.` })),
        write: { answers: [`${objKana}の${kana}`, `${objKana}の${kana}にいます`, `${objKana}の${kana}です`, ...(pos === 'dentro' ? [] : [`てーぶるの${kana}`, `てーぶるの${kana}にいます`, `てーぶるの${kana}です`])], hint: `está ${es}` } },
      { q: `${obj}の ${jp}に 何{なに}が いますか。`, qEs: `¿Qué hay ${es}?`, a: 'ねこが います。', aEs: 'Hay un gato.',
        wrong: [{ jp: 'ねこが あります。', why: 'Con seres vivos se usa います.' }, { jp: '犬{いぬ}が います。', why: '犬{いぬ} es perro.' }, { jp: '何{なに}も いません。', why: 'Eso significa «no hay nada».' }] },
    ],
  })),
]

// ---------- Secuencias ----------
/** Acciones en un orden natural: de aquí salen tramos de 4 viñetas. */
export const CHAINS: { id: string; when: string; whenEs: string; steps: string[] }[] = [
  { id: 'sq-manana', when: '朝{あさ}', whenEs: 'Por la mañana', steps: ['despertar', 'ventana', 'dientes', 'comer', 'salir', 'esperar'] },
  { id: 'sq-noche', when: '夜{よる}', whenEs: 'Por la noche', steps: ['volver', 'cocinar', 'platos', 'banar', 'leer', 'dormir'] },
  { id: 'sq-parque', when: '公園{こうえん}で', whenEs: 'En el parque', steps: ['correr', 'recoger', 'lanzar', 'caminar', 'dar'] },
  { id: 'sq-domingo', when: '日曜日{にちようび}に', whenEs: 'El domingo', steps: ['limpiar', 'comprar', 'cocinar', 'tele', 'escribir'] },
  { id: 'sq-fiesta', when: 'きのう', whenEs: 'Ayer', steps: ['guitarra', 'cantar', 'bailar', 'beber', 'telefono'] },
  { id: 'sq-excursion', when: '土曜日{どようび}に', whenEs: 'El sábado', steps: ['bici', 'montana', 'foto', 'descansar', 'nadar'] },
]

/** Textos escritos a mano: el orden de las frases no siempre es el orden de las acciones. Siempre 4 viñetas, el máximo por ejercicio. */
export const TEXTS: { id: string; subs: string[]; jp: string; es: string; steps: string[] }[] = [
  ...ZONE_TEXTS,
  // La rana de Nagano (t05, zona de la Ruta)
  {
    id: 'sx-rana-manana', subs: ['t05s1', 't05s2', 't05s3'], steps: ['rana-despertar', 'rana-soba', 'rana-puente', 'rana-castillo'],
    jp: '朝{あさ}、カエルくんは 起{お}きました。そして、そばを 食{た}べました。それから、橋{はし}を 渡{わた}りました。お城{しろ}の 前{まえ}に います。',
    es: 'Por la mañana, la rana se levantó. Y comió soba. Luego cruzó el puente. Está delante del castillo.',
  },
  {
    id: 'sx-rana-paseo', subs: ['t05s1', 't05s2', 't05s3'], steps: ['rana-calle', 'rana-manzana', 'rana-montana', 'rana-onsen'],
    jp: 'カエルくんは 古{ふる}い 町{まち}を 歩{ある}きました。赤{あか}い りんごを 買{か}いました。それから、高{たか}い 山{やま}に 登{のぼ}りました。山{やま}に 温泉{おんせん}が ありました。',
    es: 'La rana paseó por la ciudad antigua. Compró una manzana roja. Luego subió a una montaña alta. En la montaña había un onsen.',
  },
  {
    id: 'sx-rana-casa', subs: ['t05s1', 't05s2', 't05s3'], steps: ['rana-castillo', 'rana-puente', 'rana-soba', 'rana-casa'],
    jp: 'カエルくんは 大{おお}きい お城{しろ}を 見{み}ました。それから、橋{はし}を 渡{わた}りました。店{みせ}で そばを 食{た}べました。そして、夜{よる} 家{いえ}へ 帰{かえ}りました。',
    es: 'La rana vio el gran castillo. Cruzó el puente y comió soba en un local. Y por la noche volvió a casa.',
  },
  {
    id: 'sx-pelota', subs: ['t10s4', 't11s4'], steps: ['correr', 'recoger', 'lanzar', 'caminar'],
    jp: 'クコさんは 走{はし}って、ボールを 拾{ひろ}って、投{な}げました。それから、公園{こうえん}を 歩{ある}きました。',
    es: 'Cuco corrió, recogió la pelota y la lanzó. Luego caminó por el parque.',
  },
  {
    id: 'sx-amiga', subs: ['t10s4', 't11s4'], steps: ['recoger', 'caminar', 'cruzar', 'dar'],
    jp: 'クコさんは ボールを 拾{ひろ}いました。それから 歩{ある}いて、道{みち}を 渡{わた}りました。そして、友{とも}だちに ボールを あげました。',
    es: 'Cuco recogió una pelota. Luego caminó y cruzó la calle. Y le dio la pelota a su amiga.',
  },
  {
    id: 'sx-antes-dormir', subs: ['t12s3'], steps: ['volver', 'banar', 'dientes', 'dormir'],
    jp: 'クコさんは 家{いえ}へ 帰{かえ}りました。寝{ね}る まえに、歯{は}を 磨{みが}きました。歯{は}を 磨{みが}く まえに、おふろに 入{はい}りました。',
    es: 'Cuco volvió a casa. Antes de dormir se cepilló los dientes. Antes de cepillarse los dientes se bañó.',
  },
  {
    id: 'sx-antes-comer', subs: ['t12s3'], steps: ['comprar', 'cocinar', 'comer', 'platos'],
    jp: 'ご飯{はん}を 食{た}べる まえに、クコさんは 料理{りょうり}を 作{つく}りました。料理{りょうり}を 作{つく}る まえに、りんごを 買{か}いました。ご飯{はん}を 食{た}べてから、お皿{さら}を 洗{あら}いました。',
    es: 'Antes de comer, Cuco cocinó. Antes de cocinar compró manzanas. Después de comer lavó los platos.',
  },
  {
    id: 'sx-tekara', subs: ['t11s4', 't12s3'], steps: ['despertar', 'dientes', 'beber', 'leer'],
    jp: 'クコさんは 起{お}きてから、歯{は}を 磨{みが}きました。そして、お茶{ちゃ}を 飲{の}んでから、本{ほん}を 読{よ}みました。',
    es: 'Cuco, después de levantarse, se cepilló los dientes. Y después de beber té leyó un libro.',
  },
  {
    id: 'sx-despues', subs: ['t18s3', 't13s1'], steps: ['futbol', 'banar', 'tele', 'telefono'],
    jp: 'クコさんは おふろに 入{はい}った あとで、テレビを 見{み}ました。でも、おふろに 入{はい}る まえに、サッカーを しました。テレビを 見{み}てから、電話{でんわ}で 話{はな}しました。',
    es: 'Cuco vio la tele después de bañarse. Pero antes de bañarse jugó al fútbol. Después de ver la tele habló por teléfono.',
  },
  {
    id: 'sx-montana', subs: ['t18s3', 't12s3'], steps: ['bici', 'montana', 'foto', 'descansar'],
    jp: 'クコさんは 山{やま}に 登{のぼ}る まえに、自転車{じてんしゃ}に 乗{の}りました。公園{こうえん}で 休{やす}む まえに、花{はな}の 写真{しゃしん}を 撮{と}りました。写真{しゃしん}は 山{やま}に 登{のぼ}ってから 撮{と}りました。',
    es: 'Antes de subir a la montaña, Cuco fue en bicicleta. Antes de descansar en el parque hizo fotos de las flores. Las fotos las hizo después de subir a la montaña.',
  },
]

// ---------- Palabras y kanji con ilustración ----------
/** Escritura de la palabra → viñetas que la representan */
export const WORD_PICS: Record<string, string[]> = {
  ご飯: ['v-arroz'], パン: ['v-pan'], 卵: ['v-huevo'], 肉: ['v-carne'], 魚: ['v-pez', 'v-pescado'], 野菜: ['v-verdura'], 果物: ['v-fruta'], 水: ['v-agua'], お茶: ['v-te'], 牛乳: ['v-leche'],
  コーヒー: ['v-cafe'], ビール: ['v-cerveza'], すし: ['v-sushi'], ラーメン: ['v-ramen'], カレー: ['v-curry'], りんご: ['v-manzana'],
  家: ['v-casa'], 部屋: ['v-habitacion'], 台所: ['v-cocina'], トイレ: ['v-aseo'], おふろ: ['v-banera'], 窓: ['v-ventana'], ドア: ['v-puerta'], 机: ['v-escritorio'], いす: ['v-silla'], ベッド: ['v-cama'],
  テレビ: ['v-tele'], 冷蔵庫: ['v-nevera'], エアコン: ['aire'], 本: ['v-libro'], かばん: ['v-bolso'], かぎ: ['v-llave'], 時計: ['v-reloj'], かさ: ['v-paraguas'], 鉛筆: ['v-lapiz'], 写真: ['v-foto'],
  駅: ['v-estacion'], 銀行: ['v-banco'], 郵便局: ['v-correos'], 図書館: ['v-biblioteca'], 公園: ['v-parque'], 学校: ['v-escuela'], 病院: ['v-hospital'], お寺: ['v-templo'], 映画館: ['v-cine'], スーパー: ['v-super'],
  電車: ['v-tren'], バス: ['v-bus'], 自転車: ['v-bici'], 車: ['v-coche'], 飛行機: ['v-avion'], タクシー: ['v-taxi'],
  シャツ: ['v-camisa'], くつ: ['v-zapatos'], ぼうし: ['v-sombrero'], めがね: ['v-gafas'], プレゼント: ['v-regalo'], お金: ['v-oro'],
  雨: ['v-lluvia'], 雪: ['v-nieve'], 春: ['v-primavera'], 夏: ['v-verano'], 秋: ['v-otono'], 冬: ['v-invierno'], くもり: ['v-nublado'], 暑い: ['v-calor'], 寒い: ['v-frio'],
  サッカー: ['futbol'], ギター: ['v-guitarra'], 旅行: ['maleta'], 薬: ['pastilla'],
  目: ['v-ojo'], 耳: ['v-oreja'], 口: ['v-boca'], 手: ['v-mano'], 足: ['v-pie'],
  父: ['v-padre'], 母: ['v-madre'], お父さん: ['v-padre'], お母さん: ['v-madre'], 先生: ['v-profesora'], 医者: ['v-medico'], 学生: ['v-estudiante'],
  大きい: ['v-grande'], 小さい: ['v-pequeno'], 新しい: ['v-nuevo'], 古い: ['v-viejo'], 高い: ['v-caro'], 安い: ['v-barato'], 忙しい: ['v-ocupado'], 暇: ['v-libre'], 静か: ['v-tranquilo'], にぎやか: ['v-animado'],
  おいしい: ['v-rico'], 難しい: ['v-dificil'], 楽しい: ['v-divertido'], かわいい: ['v-mono'],
  山: ['v-montana'], 川: ['v-rio'], 木: ['v-arbol'], 月: ['v-luna'], 火: ['v-fuego'], 犬: ['v-perro'], 猫: ['v-gato'], ねこ: ['v-gato'], 鳥: ['v-pajaro'], 牛: ['v-vaca'], 馬: ['v-caballo'], 豚: ['v-cerdo'], うさぎ: ['v-conejo'],
  虫: ['v-insecto'], 花: ['v-flor'], 海: ['v-mar'], 空: ['v-cielo'], 星: ['v-estrella'], 森: ['v-bosque'], 島: ['v-isla'], 石: ['v-piedra'], ぞう: ['v-elefante'],
  食べます: ['comer'], 飲みます: ['beber'], 読みます: ['leer'], 書きます: ['escribir'], 見ます: ['tele'], 聞きます: ['musica'], 寝ます: ['dormir'], 起きます: ['despertar'], 帰ります: ['volver'], 待ちます: ['esperar'],
  買います: ['comprar'], 話します: ['telefono'], 休みます: ['descansar'], あげます: ['dar'], 泳ぎます: ['nadar'], 歌います: ['cantar'], 走ります: ['correr'], 歩きます: ['caminar'], 作ります: ['cocinar'], 掃除します: ['limpiar'],
  洗います: ['platos'], 開けます: ['ventana'], 弾きます: ['guitarra'], 乗ります: ['tren', 'bici'], 登ります: ['montana'], 踊ります: ['bailar'], 渡ります: ['cruzar'], 投げます: ['lanzar'], 拾います: ['recoger'], 撮ります: ['foto'],
  '写真を 撮ります': ['foto'], 貸します: ['prestar'], 手伝います: ['ayudar'],
  チョコレート: ['v-chocolate'], プリン: ['v-pudin'], ケーキ: ['v-tarta'], アイスクリーム: ['v-helado'], ジュース: ['v-zumo'], キャベツ: ['v-repollo'], ハンバーガー: ['v-hamburguesa'], ピザ: ['v-pizza'], バナナ: ['v-platano'], トマト: ['v-tomate'],
  レモン: ['v-limon'], メロン: ['v-melon'], クッキー: ['v-galleta'], ジャム: ['v-mermelada'], キャンディー: ['v-caramelo'], チーズ: ['v-queso'], サンドイッチ: ['v-sandwich'], ハム: ['v-jamon'], バター: ['v-mantequilla'], ワイン: ['v-vino'],
  砂糖: ['v-azucar'], 塩: ['v-sal'], しょうゆ: ['v-soja'], じゃがいも: ['v-patata'], みかん: ['v-mandarina'], 豆腐: ['v-tofu'], お弁当: ['v-bento'], はし: ['v-palillos'], フォーク: ['v-tenedor'], ナイフ: ['v-cuchillo'],
  カメラ: ['v-camara'], ピアノ: ['v-piano'], ソファー: ['v-sofa'], ネクタイ: ['v-corbata'], コート: ['v-abrigo'], セーター: ['v-jersey'], テーブル: ['v-mesa'], ラジオ: ['v-radio'], パソコン: ['v-ordenador'], テニス: ['v-tenis', 'tenis'], パーティー: ['fiesta'],
  手紙: ['v-carta'], 地図: ['v-mapa'], 着物: ['v-kimono'], 切符: ['v-billete'], 電話: ['v-telefono'], 船: ['v-barco'], 道: ['v-camino'], 会社: ['v-empresa'], 赤ちゃん: ['v-bebe'], 友だち: ['v-amigos'], 男の人: ['v-hombre'], 女の人: ['v-mujer'],
  勉強します: ['estudiar'], 入ります: ['entrar'],
  人形: ['v-muneca'], 背中: ['k-espalda'], のど: ['k-garganta'],
  スペイン: ['k-espana'], アメリカ: ['k-eeuu'], イギリス: ['k-londres'], フランス: ['k-francia'], ドイツ: ['k-alemania'], メキシコ: ['k-mexico'], ブラジル: ['k-brasil'], イタリア: ['k-italia'], スイス: ['k-suiza'], インド: ['k-india'],
  大学: ['k-universidad'], 教室: ['nikko-clase'], 会社員: ['k-oficinista'], 家族: ['k-familia'], 兄弟: ['k-hermanos'], 子ども: ['v-nino'], 名前: ['k-nombre'], 番号: ['k-numero'],
  アパート: ['k-apartamento'], ホテル: ['k-hotel'], デパート: ['k-almacenes'], コンビニ: ['c-konbini'], 喫茶店: ['k-cafeteria'], 美術館: ['c-museo'], お城: ['matsuyama-castillo', 'okinawa-castillo'], 神社: ['miyajima-torii'], 町: ['k-ciudad'], 橋: ['rana-puente'], 階段: ['kumano-escalera'], エレベーター: ['k-ascensor'], プール: ['nadar'],
  地下鉄: ['k-metro'], 右: ['k-derecha'], 左: ['k-izquierda'], 荷物: ['g-equipaje'], パスポート: ['k-pasaporte'], お土産: ['c-recuerdos'],
  辞書: ['k-diccionario'], ボールペン: ['k-boli'], ノート: ['k-cuaderno'], 雑誌: ['k-revista'], 紙: ['k-papel'], 宿題: ['estudiar'], コンピューター: ['v-ordenador'], 電気: ['v-luz'], カレンダー: ['k-calendario'], 壁: ['k-pared'],
  てんぷら: ['k-tempura'], 動物: ['k-animales'], 桜: ['v-primavera'], 天気: ['k-tiempo'], 風: ['k-viento'], 台風: ['k-tifon'],
  頭: ['k-cabeza'], 顔: ['k-cara'], 指: ['k-dedo'], 膝: ['k-rodilla'], 熱: ['fiebre'], 病気: ['fiebre'],
  ゲーム: ['k-videojuego'], スキー: ['k-esqui'], ゴルフ: ['k-golf'], カラオケ: ['cantar'], ダンス: ['bailar'], 水泳: ['nadar'], 絵: ['pintar'], ニュース: ['k-noticias'], 誕生日: ['fiesta'],
  青い: ['k-azul'], 白い: ['k-blanco'], 黒い: ['k-negro'], 長い: ['v-largo'], 多い: ['v-muchos'],
  立ちます: ['de-pie'], 出ます: ['salir'], 'お風呂に 入ります': ['banar'], 'シャワーを 浴びます': ['k-ducha'],
  一つ: ['n-1'], 二つ: ['n-2'], 三つ: ['n-3'], 四つ: ['n-4'], 五つ: ['n-5'], 六つ: ['n-6'], 七つ: ['n-7'], 八つ: ['n-8'], 九つ: ['n-9'], 百: ['n-100'], 千: ['n-1000'], 一万: ['n-10000'],
}

/** Palabras que no deben coincidir como opciones porque la misma viñeta valdría para varias */
export const WORD_CONFLICTS: string[][] = [
  ['雪', '冬', '寒い'], ['夏', '暑い', '海'], ['雨', 'くもり', '空'], ['春', '花', '木', '公園', '森'], ['父', 'お父さん'], ['母', 'お母さん'], ['家', '部屋', 'お寺'], ['猫', 'ねこ', 'かわいい'],
  ['おいしい', 'ラーメン', '食べます', 'ご飯'], ['お茶', '飲みます'], ['本', '読みます'], ['テレビ', '見ます'], ['ギター', '弾きます'], ['写真', '撮ります', '写真を 撮ります'], ['山', '登ります', '川', '森'], ['サッカー', '走ります'],
  ['歩きます', '渡ります', '走ります', '帰ります', '休みます'], ['拾います', '投げます', 'あげます'], ['寝ます', '休みます', 'ベッド', '起きます', '暇', '部屋'], ['りんご', '果物', '買います'], ['野菜', '安い', 'スーパー', '買います'], ['くつ', '新しい', '古い'],
  ['大きい', 'ぞう', '家'], ['窓', '開けます'], ['エアコン', '暑い'], ['病院', '医者', '薬'], ['にぎやか', '楽しい', '踊ります'], ['静か', '猫', 'ねこ', '寝ます', '月'], ['星', '月', '静か'], ['電車', '乗ります', '自転車', '駅'], ['作ります', '台所', '料理'],
  ['手伝います', '買います'], ['海', '島', '泳ぎます'], ['机', '忙しい', '書きます', 'いす', '難しい', '本'], ['先生', '学生', '学校'], ['高い', 'お金', '銀行'], ['虫', '木'], ['魚', '川'], ['待ちます', 'バス'], ['おふろ', '泳ぎます'], ['石', '山'], ['牛', '牛乳'], ['豚', '肉'],
  ['ケーキ', 'パーティー', '果物'], ['トマト', 'キャベツ', 'じゃがいも', '野菜'], ['果物', 'バナナ', 'レモン', 'メロン', 'みかん', 'りんご', 'トマト'], ['サンドイッチ', 'ハム', 'パン', 'ハンバーガー'], ['ピザ', 'チーズ', 'トマト'], ['ジュース', 'みかん', '飲みます'],
  ['肉', 'ハム', 'ハンバーガー'], ['お弁当', 'ご飯', '食べます', 'はし'], ['カメラ', '写真', '撮ります', '写真を 撮ります'], ['ピアノ', '弾きます', 'ギター'], ['ソファー', 'いす', '寝ます', '部屋'], ['コート', 'セーター', '寒い', 'シャツ'], ['テーブル', '机', 'いす'],
  ['パソコン', 'テレビ', '忙しい'], ['テニス', 'サッカー', '走ります'], ['手紙', '書きます', '郵便局'], ['電話', '話します'], ['切符', '電車', '駅'], ['船', '海', '川', '島'], ['道', '歩きます', '山', '川'], ['会社', '銀行', '病院', '学校'], ['友だち', '学生', '楽しい'],
  ['男の人', '父', 'お父さん', '医者'], ['女の人', '母', 'お母さん', '先生'], ['勉強します', '書きます', '読みます', '本', '学生', '机', '難しい', '忙しい'], ['入ります', 'ドア', '帰ります', '家', '開けます'], ['砂糖', '塩', '豆腐', 'ご飯'], ['ワイン', 'ジュース', '飲みます'],
  ['桜', '春', '花', '木', '森', '公園'], ['プール', '水泳', '泳ぎます', 'おふろ', '海'], ['カラオケ', '歌います', 'ダンス', '踊ります', '楽しい', 'にぎやか'], ['誕生日', 'パーティー', 'ケーキ', 'プレゼント', '楽しい'], ['病気', '熱', '病院', '医者', '薬', '寝ます'],
  ['大学', '学校', '学生', '教室'], ['教室', '先生', '机', '暇'], ['家族', '兄弟', '父', '母', 'お父さん', 'お母さん', '子ども', '赤ちゃん', '友だち'], ['アパート', '家', '部屋', 'ホテル', '町'], ['宿題', '勉強します', '辞書', '本', '読みます', '書きます', '学生', '机', '難しい', '忙しい'],
  ['ノート', '本', '雑誌', '辞書', '紙', '手紙', 'ボールペン', '読みます'], ['デパート', 'スーパー', '会社', '銀行', 'ホテル', 'コンビニ', '美術館', '町'], ['コンビニ', '買います', '安い'], ['喫茶店', 'コーヒー', 'お茶'], ['地下鉄', '電車', '駅', '切符', '乗ります'],
  ['黒い', '白い', '長い', '多い', '猫', 'ねこ', 'かわいい', '動物', 'にぎやか', '静か'], ['白い', '雪'], ['青い', '空', '海', '絵'], ['ゲーム', 'テレビ', '楽しい'], ['頭', '顔', '口', '目', '耳', '男の人'], ['指', '手'], ['膝', '足'], ['動物', 'ぞう', 'うさぎ', '犬', '馬', '牛'],
  ['スキー', '雪', '冬', '寒い', '山'], ['荷物', '旅行', 'かばん', 'ホテル'], ['お城', 'お寺', '神社', '山'], ['神社', '島', '海'], ['橋', '川', '道'], ['階段', '山', '登ります', '道', '森', '歩きます'], ['ニュース', 'テレビ', '見ます'], ['風', '台風', '木', '雨', '寒い'],
  ['立ちます', 'いす', '男の人', '待ちます'], ['出ます', 'ドア', '入ります', '帰ります', '家', '歩きます'], ['お風呂に 入ります', 'おふろ', 'シャワーを 浴びます', '泳ぎます'], ['シャワーを 浴びます', '雨', '水'], ['絵', '花', '難しい'], ['電気', '火'], ['お土産', 'プレゼント', '写真', '買います', 'あげます'],
  ['コンピューター', 'パソコン', '忙しい', 'テレビ'], ['会社員', '会社', '歩きます', '男の人', '父', 'お父さん', '忙しい'], ['美術館', '絵', '写真'], ['天気', '雨', '雪', 'くもり', '空'], ['名前', '写真'], ['番号', 'ドア', '部屋'], ['りんご', '果物', '多い', '一つ', '九つ'],
  ['お金', '百', '千', '一万'], ['スペイン', '踊ります', 'ダンス', '着物', '女の人'], ['スイス', '山'], ['メキシコ', 'ぼうし'], ['イギリス', '時計'], ['スポーツ', 'サッカー'],
]

export const KANJI_PICS: Record<string, string[]> = {
  日: ['v-sol'], 月: ['v-luna'], 火: ['v-fuego'], 水: ['v-agua'], 木: ['v-arbol'], 金: ['v-oro'], 山: ['v-montana'], 川: ['v-rio'], 雨: ['v-lluvia'], 車: ['v-coche'], 駅: ['v-estacion'], 店: ['v-super'], 校: ['v-escuela'],
  父: ['v-padre'], 母: ['v-madre'], 口: ['v-boca'], 目: ['v-ojo'], 耳: ['v-oreja'], 手: ['v-mano'], 足: ['v-pie'], 本: ['v-libro'],
  大: ['v-grande'], 小: ['v-pequeno'], 新: ['v-nuevo'], 古: ['v-viejo'], 高: ['v-caro'], 安: ['v-barato'],
  食: ['comer'], 飲: ['beber'], 見: ['tele'], 聞: ['musica'], 話: ['telefono'], 読: ['leer'], 書: ['escribir'], 休: ['descansar'], 買: ['comprar'], 出: ['salir'],
  上: ['gato-encima'], 下: ['gato-debajo'], 中: ['gato-dentro'],
  一: ['n-1'], 二: ['n-2'], 三: ['n-3'], 四: ['n-4'], 五: ['n-5'], 六: ['n-6'], 七: ['n-7'], 八: ['n-8'], 九: ['n-9'], 十: ['n-10'], 百: ['n-100'], 千: ['n-1000'], 万: ['n-10000'],
  男: ['v-hombre'], 女: ['v-mujer'], 子: ['v-nino'], 友: ['v-amigos'], 学: ['estudiar'], 生: ['v-bebe'], 社: ['v-empresa'], 道: ['v-camino'], 土: ['v-tierra'], 天: ['v-cometa'], 電: ['v-luz'], 入: ['entrar'], 立: ['de-pie'], 長: ['v-largo'], 多: ['v-muchos'], 右: ['k-derecha'], 左: ['k-izquierda'], 白: ['k-blanco'], 名: ['k-nombre'],
}
/** Frase para cada ilustración, con el kanji que falta entre corchetes */
export const KANJI_GAPS: { k: string; pic: string; jp: string; es: string }[] = [
  { k: '一', pic: 'n-1', jp: 'りんごが [一{ひと}]つ あります。', es: 'Hay una manzana.' },
  { k: '二', pic: 'n-2', jp: 'りんごが [二{ふた}]つ あります。', es: 'Hay dos manzanas.' },
  { k: '三', pic: 'n-3', jp: 'りんごが [三{みっ}]つ あります。', es: 'Hay tres manzanas.' },
  { k: '四', pic: 'n-4', jp: 'りんごが [四{よっ}]つ あります。', es: 'Hay cuatro manzanas.' },
  { k: '五', pic: 'n-5', jp: 'りんごが [五{いつ}]つ あります。', es: 'Hay cinco manzanas.' },
  { k: '六', pic: 'n-6', jp: 'りんごが [六{むっ}]つ あります。', es: 'Hay seis manzanas.' },
  { k: '七', pic: 'n-7', jp: 'りんごが [七{なな}]つ あります。', es: 'Hay siete manzanas.' },
  { k: '八', pic: 'n-8', jp: 'りんごが [八{やっ}]つ あります。', es: 'Hay ocho manzanas.' },
  { k: '九', pic: 'n-9', jp: 'りんごが [九{ここの}]つ あります。', es: 'Hay nueve manzanas.' },
  { k: '百', pic: 'n-100', jp: '[百{ひゃく}]円{えん}です。', es: 'Son cien yenes.' },
  { k: '千', pic: 'n-1000', jp: '[千{せん}]円{えん}です。', es: 'Son mil yenes.' },
  { k: '月', pic: 'v-luna', jp: '[月{つき}]が きれいです。', es: 'La luna está bonita.' },
  { k: '木', pic: 'v-arbol', jp: '大{おお}きい [木{き}]です。', es: 'Es un árbol grande.' },
  { k: '水', pic: 'v-agua', jp: '[水{みず}]を 飲{の}みます。', es: 'Bebo agua.' },
  { k: '金', pic: 'v-oro', jp: 'お[金{かね}]が たくさん あります。', es: 'Hay mucho dinero.' },
  { k: '友', pic: 'v-amigos', jp: '[友{とも}]だちです。', es: 'Son amigos.' },
  { k: '男', pic: 'v-hombre', jp: '[男{おとこ}]の 人{ひと}です。', es: 'Es un hombre.' },
  { k: '女', pic: 'v-mujer', jp: '[女{おんな}]の 人{ひと}です。', es: 'Es una mujer.' },
  { k: '子', pic: 'v-nino', jp: '[子{こ}]どもです。', es: 'Es un niño.' },
  { k: '父', pic: 'v-padre', jp: '[父{ちち}]です。', es: 'Es mi padre.' },
  { k: '母', pic: 'v-madre', jp: '[母{はは}]です。', es: 'Es mi madre.' },
  { k: '社', pic: 'v-empresa', jp: 'ここは 会{かい}[社{しゃ}]です。', es: 'Esto es una empresa.' },
  { k: '校', pic: 'v-escuela', jp: 'ここは 学{がっ}[校{こう}]です。', es: 'Esto es una escuela.' },
  { k: '上', pic: 'gato-encima', jp: 'ねこは テーブルの [上{うえ}]に います。', es: 'El gato está encima de la mesa.' },
  { k: '下', pic: 'gato-debajo', jp: 'ねこは テーブルの [下{した}]に います。', es: 'El gato está debajo de la mesa.' },
  { k: '中', pic: 'gato-dentro', jp: 'ねこは 箱{はこ}の [中{なか}]に います。', es: 'El gato está dentro de la caja.' },
  { k: '山', pic: 'montana', jp: 'クコさんは [山{やま}]に 登{のぼ}ります。', es: 'Cuco sube a la montaña.' },
  { k: '雨', pic: 'mojarse', jp: 'きょうは [雨{あめ}]です。', es: 'Hoy llueve.' },
  { k: '車', pic: 'v-coche', jp: '赤{あか}い [車{くるま}]です。', es: 'Es un coche rojo.' },
  { k: '電', pic: 'tren', jp: 'クコさんは [電{でん}]車{しゃ}に 乗{の}ります。', es: 'Cuco va en tren.' },
  { k: '駅', pic: 'v-estacion', jp: 'ここは [駅{えき}]です。', es: 'Esto es la estación.' },
  { k: '店', pic: 'v-super', jp: 'ここは [店{みせ}]です。', es: 'Esto es una tienda.' },
  { k: '道', pic: 'cruzar', jp: 'クコさんは [道{みち}]を 渡{わた}ります。', es: 'Cuco cruza la calle.' },
  { k: '大', pic: 'v-grande', jp: 'とても [大{おお}]きいです。', es: 'Es muy grande.' },
  { k: '小', pic: 'v-pequeno', jp: 'とても [小{ちい}]さいです。', es: 'Es muy pequeño.' },
  { k: '新', pic: 'v-nuevo', jp: 'くつは [新{あたら}]しいです。', es: 'Los zapatos son nuevos.' },
  { k: '古', pic: 'v-viejo', jp: 'くつは [古{ふる}]いです。', es: 'Los zapatos son viejos.' },
  { k: '長', pic: 'v-largo', jp: 'マフラーは とても [長{なが}]いです。', es: 'La bufanda es muy larga.' },
  { k: '多', pic: 'v-muchos', jp: 'ねこが [多{おお}]いです。', es: 'Hay muchos gatos.' },
  { k: '右', pic: 'k-derecha', jp: '[右{みぎ}]へ 行{い}きます。', es: 'Voy hacia la derecha.' },
  { k: '左', pic: 'k-izquierda', jp: '[左{ひだり}]へ 行{い}きます。', es: 'Voy hacia la izquierda.' },
  { k: '白', pic: 'k-blanco', jp: 'ねこは [白{しろ}]いです。', es: 'El gato es blanco.' },
  { k: '食', pic: 'comer', jp: 'クコさんは ご飯{はん}を [食{た}]べます。', es: 'Cuco come arroz.' },
  { k: '飲', pic: 'beber', jp: 'クコさんは お茶{ちゃ}を [飲{の}]みます。', es: 'Cuco bebe té.' },
  { k: '見', pic: 'tele', jp: 'クコさんは テレビを [見{み}]ます。', es: 'Cuco ve la tele.' },
  { k: '聞', pic: 'musica', jp: 'クコさんは 音楽{おんがく}を [聞{き}]きます。', es: 'Cuco escucha música.' },
  { k: '話', pic: 'telefono', jp: 'クコさんは 電話{でんわ}で [話{はな}]します。', es: 'Cuco habla por teléfono.' },
  { k: '読', pic: 'leer', jp: 'クコさんは 本{ほん}を [読{よ}]みます。', es: 'Cuco lee un libro.' },
  { k: '本', pic: 'leer', jp: 'クコさんは [本{ほん}]を 読{よ}みます。', es: 'Cuco lee un libro.' },
  { k: '書', pic: 'escribir', jp: 'クコさんは 手紙{てがみ}を [書{か}]きます。', es: 'Cuco escribe una carta.' },
  { k: '休', pic: 'descansar', jp: 'クコさんは 公園{こうえん}で [休{やす}]みます。', es: 'Cuco descansa en el parque.' },
  { k: '買', pic: 'comprar-pudin', jp: 'クコさんは プリンを [買{か}]います。', es: 'Cuco compra un pudin.' },
  { k: '出', pic: 'salir', jp: 'クコさんは 家{いえ}を [出{で}]ます。', es: 'Cuco sale de casa.' },
  { k: '入', pic: 'entrar', jp: 'クコさんは 家{いえ}に [入{はい}]ります。', es: 'Cuco entra en casa.' },
  { k: '立', pic: 'de-pie', jp: 'クコさんは [立{た}]って います。', es: 'Cuco está de pie.' },
  { k: '手', pic: 'platos', jp: 'クコさんは [手{て}]で お皿{さら}を 洗{あら}います。', es: 'Cuco lava los platos a mano.' },
]

// ---------- Hiragana y katakana con ilustración ----------
/** Escenas con una palabra que falta, escritas solo con kana; «_» une la partícula, como en content/kana.txt */
export const KANA_GAPS: { pic: string; word: string; rest: string; es: string }[] = [
  { pic: 'comprar-pudin', word: 'プリン', rest: 'を かいます。', es: 'Cuco compra un pudin.' },
  { pic: 'comer-chocolate', word: 'チョコレート', rest: 'を たべます。', es: 'Cuco come chocolate.' },
  { pic: 'comer-helado', word: 'アイスクリーム', rest: 'を たべます。', es: 'Cuco come un helado.' },
  { pic: 'comer-hamburguesa', word: 'ハンバーガー', rest: 'を たべます。', es: 'Cuco come una hamburguesa.' },
  { pic: 'beber-zumo', word: 'ジュース', rest: 'を のみます。', es: 'Cuco bebe zumo.' },
  { pic: 'piano', word: 'ピアノ', rest: 'を ひきます。', es: 'Cuco toca el piano.' },
  { pic: 'guitarra', word: 'ギター', rest: 'を ひきます。', es: 'Cuco toca la guitarra.' },
  { pic: 'sofa', word: 'ソファー', rest: 'で ねます。', es: 'Cuco duerme en el sofá.' },
  { pic: 'fiesta', word: 'パーティー', rest: 'に いきます。', es: 'Cuco va a una fiesta.' },
  { pic: 'tenis', word: 'テニス', rest: 'を します。', es: 'Cuco juega al tenis.' },
  { pic: 'futbol', word: 'サッカー', rest: 'を します。', es: 'Cuco juega al fútbol.' },
  { pic: 'tele', word: 'テレビ', rest: 'を みます。', es: 'Cuco ve la televisión.' },
  { pic: 'esperar', word: 'バス', rest: 'を まちます。', es: 'Cuco espera el autobús.' },
  { pic: 'v-rico', word: 'ラーメン', rest: 'を たべます。', es: 'Cuco come ramen.' },
  { pic: 'comprar', word: 'りんご', rest: 'を かいます。', es: 'Cuco compra manzanas.' },
  { pic: 'beber', word: 'おちゃ', rest: 'を のみます。', es: 'Cuco bebe té.' },
  { pic: 'comer', word: 'ごはん', rest: 'を たべます。', es: 'Cuco come arroz.' },
  { pic: 'leer', word: 'ほん', rest: 'を よみます。', es: 'Cuco lee un libro.' },
  { pic: 'escribir', word: 'てがみ', rest: 'を かきます。', es: 'Cuco escribe una carta.' },
  { pic: 'foto', word: 'しゃしん', rest: 'を とります。', es: 'Cuco hace fotos.' },
  { pic: 'telefono', word: 'でんわ', rest: 'で はなします。', es: 'Cuco habla por teléfono.' },
  { pic: 'bici', word: 'じてんしゃ', rest: 'に のります。', es: 'Cuco va en bicicleta.' },
  { pic: 'tren', word: 'でんしゃ', rest: 'に のります。', es: 'Cuco va en tren.' },
  { pic: 'banar', word: 'おふろ', rest: 'に はいります。', es: 'Cuco se baña.' },
  { pic: 'montana', word: 'やま', rest: 'に いきます。', es: 'Cuco va a la montaña.' },
  { pic: 'ventana', word: 'まど', rest: 'を あけます。', es: 'Cuco abre la ventana.' },
  { pic: 'salir', word: 'いえ', rest: 'から でます。', es: 'Cuco sale de casa.' },
  { pic: 'entrar', word: 'いえ', rest: 'に はいります。', es: 'Cuco entra en casa.' },
  { pic: 'cruzar', word: 'みち', rest: 'を わたります。', es: 'Cuco cruza la calle.' },
  { pic: 'pastilla', word: 'くすり', rest: 'を のみます。', es: 'Cuco toma una medicina.' },
  { pic: 'g-perdido', word: 'ちず', rest: 'を みます。', es: 'Mira un mapa.' },
  { pic: 'g-billetes', word: 'きっぷ', rest: 'を かいます。', es: 'Compra un billete.' },
]
/** Recetas: el plato (con su dibujo, si lo tiene) y tres ingredientes que tienen ilustración */
export const RECIPES: { dish: string; es: string; pic?: string; items: [string, string, string] }[] = [
  { dish: 'カレー', es: 'curry', pic: 'v-curry', items: ['にく', 'やさい', 'じゃがいも'] },
  { dish: 'すし', es: 'sushi', pic: 'v-sushi', items: ['ごはん', 'しお', 'さかな'] },
  { dish: 'すきやき', es: 'sukiyaki', items: ['にく', 'とうふ', 'やさい'] },
  { dish: 'みそしる', es: 'sopa de miso', items: ['さかな', 'とうふ', 'やさい'] },
  { dish: 'スープ', es: 'sopa', items: ['にく', 'やさい', 'しお'] },
  { dish: 'にざかな', es: 'pescado guisado', items: ['さかな', 'しお', 'さとう'] },
  { dish: 'プリン', es: 'pudin', pic: 'v-pudin', items: ['たまご', 'ぎゅうにゅう', 'さとう'] },
  { dish: 'たまごやき', es: 'tortilla japonesa', items: ['たまご', 'しょうゆ', 'さとう'] },
  { dish: 'おべんとう', es: 'comida para llevar', pic: 'v-bento', items: ['ごはん', 'たまご', 'やさい'] },
  { dish: 'にくじゃが', es: 'estofado de carne y patatas', items: ['にく', 'じゃがいも', 'しょうゆ'] },
  { dish: 'サンドイッチ', es: 'sándwich', pic: 'v-sandwich', items: ['パン', 'ハム', 'トマト'] },
  { dish: 'トースト', es: 'tostada', items: ['パン', 'バター', 'ジャム'] },
  { dish: 'ハンバーガー', es: 'hamburguesa', pic: 'v-hamburguesa', items: ['パン', 'トマト', 'チーズ'] },
  { dish: 'ピザ', es: 'pizza', pic: 'v-pizza', items: ['トマト', 'ハム', 'チーズ'] },
  { dish: 'サラダ', es: 'ensalada', items: ['キャベツ', 'トマト', 'ハム'] },
  { dish: 'サラダ', es: 'ensalada', items: ['トマト', 'レモン', 'ハム'] },
  { dish: 'ケーキ', es: 'tarta', pic: 'v-tarta', items: ['バター', 'チョコレート', 'ジャム'] },
  { dish: 'ケーキ', es: 'tarta de cumpleaños', pic: 'v-tarta', items: ['アイスクリーム', 'クッキー', 'キャンディー'] },
  { dish: 'クッキー', es: 'galletas', pic: 'v-galleta', items: ['バター', 'チョコレート', 'バナナ'] },
  { dish: 'ジュース', es: 'zumo', pic: 'v-zumo', items: ['バナナ', 'メロン', 'レモン'] },
  { dish: 'パフェ', es: 'copa de helado', pic: 'v-helado', items: ['アイスクリーム', 'メロン', 'クッキー'] },
  { dish: 'パフェ', es: 'copa de helado', pic: 'v-helado', items: ['アイスクリーム', 'チョコレート', 'バナナ'] },
]
export const KANJI_CONFLICTS: string[][] = [
  ['本', '読'], ['店', '買', '安'], ['耳', '聞'], ['口', '話', '食', '飲'], ['目', '見'], ['水', '飲', '川', '雨'], ['木', '休', '山', '川'], ['金', '高'], ['大', '高'], ['母', '子', '女'], ['父', '子', '男'], ['日', '天'], ['休', '日'], ['車', '電'],
  ['子', '生'], ['友', '男', '女', '子', '学'], ['男', '父', '社'], ['女', '母'], ['学', '書', '本', '読', '校'], ['入', '出'], ['立', '休', '子'], ['社', '校', '駅', '店', '高'], ['道', '山', '川'], ['土', '山'], ['天', '日', '上'], ['千', '百', '万', '金', '高', '安'], ['多', '小'],
]
