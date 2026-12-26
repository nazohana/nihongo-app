/** Preguntas propias de cada canción para su test de karaoke (buildSong, en media.ts). */
interface Wrong { es: string; why: string }
export interface SongQuiz {
  /** De qué trata: la buena y tres que solo cambian en algún detalle */
  about: { es: string; wrong: Wrong[] }
  /** Palabras nuevas (por su palabra base), con su definición y tres parecidas pero falsas */
  defs: { dic: string; es: string; wrong: string[] }[]
  /** Palabra que se oye («línea-palabra») y otras que suenan parecido, con su significado */
  ears: { at: string; like: [string, string][] }[]
  /** Líneas seguidas que se oyen y se reconstruyen con tarjetas */
  lines: { from: number; to: number; es: string }[]
}

/** Palabra con ilustración (WORD_PICS) de cada canción: sale en la letra o es de lo que trata */
export const SONG_PIC: Record<string, string> = {
  musunde: '手', chocho: '花', momotaro: '犬', usagikame: 'うさぎ', hato: '鳥', katatsumuri: '虫', sakura: '空', usagi: '月', kagome: '鳥', toryanse: '道', komoriuta: '寝ます', yuki: '雪',
}

export const SONG_QUIZ: Record<string, SongQuiz> = {
  musunde: {
    about: {
      es: 'Un juego de manos: se cierran, se abren, se dan palmas y al final se levantan.',
      wrong: [
        { es: 'Un juego de manos: se cierran, se abren, se dan palmas y al final se esconden.', why: 'Al final dice 上{うえ}に, «arriba»: las manos se levantan.' },
        { es: 'Un juego de pies: se juntan, se separan, se dan golpes en el suelo y se salta.', why: 'Habla de 手{て}, las manos; pie es 足{あし}.' },
        { es: 'Un juego de manos: se abren, se saluda con ellas y se cogen las del compañero.', why: '手{て}を 打{う}って es «dar palmas», y no sale ningún compañero.' },
      ],
    },
    defs: [
      { dic: '結{むす}びます', es: 'Cerrar la mano, o unir dos cabos con un nudo', wrong: ['Abrir la mano y separar los dedos', 'Envolver algo con un papel o una tela', 'Soltar algo que se tenía cogido'] },
      { dic: '打{う}ちます', es: 'Dar un golpe, por ejemplo con una mano en la otra', wrong: ['Empujar algo con las manos, sin golpearlo', 'Frotar una cosa contra otra', 'Levantar algo por encima de la cabeza'] },
    ],
    ears: [
      { at: '0-0', like: [['すすんで', 'avanzando'], ['つつんで', 'envolviendo'], ['しずんで', 'hundiéndose']] },
      { at: '1-0', like: [['ひろって', 'recogiendo'], ['はらって', 'pagando'], ['ひかって', 'brillando']] },
    ],
    lines: [{ from: 4, to: 5, es: 'Ábrelas otra vez y da palmas.' }, { from: 6, to: 7, es: 'Esas manos, arriba.' }],
  },
  chocho: {
    about: {
      es: 'A una mariposa le dicen que se pose en la hoja de colza y, si se cansa, en el cerezo.',
      wrong: [
        { es: 'A una mariposa le dicen que se pose en el cerezo y, si se cansa, en la hoja de colza.', why: 'Es al revés: primero 菜{な}の葉{は} y, si se cansa, 桜{さくら}.' },
        { es: 'A una mariposa le dicen que no se pose en las flores, para no estropearlas.', why: 'とまれ es «pósate»: la invitan a posarse.' },
        { es: 'A un pajarito le dicen que se pose en el cerezo y cante de flor en flor.', why: 'ちょうちょう es una mariposa, y le piden que juegue: 遊{あそ}べ.' },
      ],
    },
    defs: [
      { dic: '止{と}まります', es: 'Dejar de moverse; si es un insecto o un pájaro, quedarse sobre algo', wrong: ['Moverse por el aire con las alas', 'Bajar al suelo y echar a andar', 'Dar vueltas alrededor de algo'] },
      { dic: '飽{あ}きます', es: 'Perder el interés por algo después de un rato', wrong: ['Quedarse sin fuerzas después de un esfuerzo', 'Tener ganas de algo que no se tiene', 'Olvidar algo que se sabía'] },
    ],
    ears: [
      { at: '3-1', like: [['あったら', 'si hay'], ['あけたら', 'si abre'], ['かいたら', 'si escribe']] },
      { at: '2-1', like: [['まわれ', '¡gira!'], ['もどれ', '¡vuelve!'], ['とおれ', '¡pasa!']] },
    ],
    lines: [{ from: 3, to: 4, es: 'Si te cansas de la hoja de colza, pósate en el cerezo.' }, { from: 5, to: 6, es: 'De flor en flor de cerezo.' }],
  },
  momotaro: {
    about: {
      es: 'Alguien le pide a Momotarō un kibi dango, y él se lo dará si va con él a luchar contra los ogros.',
      wrong: [
        { es: 'Alguien le regala a Momotarō un kibi dango para que vaya a luchar contra los ogros.', why: 'Los kibi dango son de Momotarō: a él se los piden con くださいな.' },
        { es: 'Alguien le pide a Momotarō un kibi dango, y él no se lo da porque son para los ogros.', why: 'やりましょう es «te lo daré».' },
        { es: 'Alguien le pide a Momotarō un melocotón, y él se lo dará si le ayuda a volver a casa.', why: 'Le piden きびだんご, y van a luchar contra los 鬼{おに}.' },
      ],
    },
    defs: [
      { dic: '腰{こし}', es: 'Parte del cuerpo por donde va el cinturón', wrong: ['Parte del cuerpo entre la cabeza y los hombros', 'Parte del brazo por donde se dobla', 'Parte de la pierna por donde se dobla'] },
      { dic: '鬼{おに}', es: 'Monstruo de los cuentos, con cuernos y mucha fuerza', wrong: ['Espíritu de una persona muerta que se aparece', 'Dios que protege un santuario', 'Guerrero que sirve a un señor'] },
    ],
    ears: [
      { at: '8-1', like: [['あにの', 'de mi hermano mayor'], ['くにの', 'del país'], ['うみの', 'del mar']] },
      { at: '4-0', like: [['ひとり', 'una persona'], ['ふたつ', 'dos (cosas)'], ['いつつ', 'cinco (cosas)']] },
    ],
    lines: [{ from: 2, to: 3, es: 'Los kibi dango que llevas en la cintura.' }, { from: 4, to: 5, es: 'Dame uno a mí, por favor.' }],
  },
  usagikame: {
    about: {
      es: 'Le dicen a la tortuga que no hay nadie tan lento en el mundo y le preguntan por qué.',
      wrong: [
        { es: 'Le dicen a la tortuga que no hay nadie tan rápido en el mundo y le preguntan por qué.', why: 'のろい es «lento»; rápido es 速{はや}い.' },
        { es: 'Le dicen a la liebre que no hay nadie tan lento en el mundo y le preguntan por qué.', why: 'Le hablan a かめ, la tortuga; la liebre es うさぎ.' },
        { es: 'Le dicen a la tortuga que es la más lenta del mundo y la invitan a descansar.', why: 'Lo que le dicen al final es una pregunta: どうして, «por qué».' },
      ],
    },
    defs: [
      { dic: 'のろい', es: 'Que se mueve o hace las cosas muy despacio', wrong: ['Que se cansa enseguida', 'Que pesa mucho', 'Que no tiene ganas de hacer nada'] },
      { dic: '世界{せかい}', es: 'Todos los países y lugares de la Tierra', wrong: ['El país en el que uno vive', 'El espacio donde están las estrellas', 'El campo que rodea un pueblo'] },
    ],
    ears: [
      { at: '0-1', like: [['あめよ', 'lluvia (よ llama la atención)'], ['かみよ', 'papel; dios (よ llama la atención)'], ['かによ', 'cangrejo (よ llama la atención)']] },
      { at: '6-0', like: [['どうやって', 'cómo, de qué manera'], ['そうして', 'y entonces'], ['どうしても', 'pase lo que pase']] },
    ],
    lines: [{ from: 6, to: 7, es: '¿Por qué eres tan lenta?' }, { from: 4, to: 5, es: 'No hay nadie que ande tan despacio.' }],
  },
  hato: {
    about: {
      es: 'Alguien da alubias a unas palomas y les dice que, cuando coman, se vayan volando todas a la vez.',
      wrong: [
        { es: 'Alguien da alubias a unas palomas y les dice que, cuando coman, se queden a dormir.', why: '飛{と}んで 行{い}け es «idos volando».' },
        { es: 'Alguien da arroz a unas palomas y les dice que se vayan volando de una en una.', why: '豆{まめ} son alubias, y 一度{いちど}に, «todas a la vez».' },
        { es: 'Alguien pide a unas palomas que no se coman las alubias y se vayan volando.', why: 'Les dice 食{た}べに 来{こ}い: «venid a comer».' },
      ],
    },
    defs: [
      { dic: '豆{まめ}', es: 'Semilla que se come y crece dentro de una vaina', wrong: ['Grano pequeño que crece en una espiga', 'Fruto seco con la cáscara muy dura', 'Trocito de pan seco'] },
      { dic: 'そろいます', es: 'Estar todos juntos, sin que falte ninguno', wrong: ['Ponerse en fila, uno detrás de otro', 'Irse cada uno por su lado', 'Llegar el último a un sitio'] },
    ],
    ears: [
      { at: '2-0', like: [['まどが', 'ventana (con が)'], ['まちが', 'ciudad (con が)'], ['あめが', 'lluvia (con が)']] },
      { at: '13-0', like: [['よんで', 'leyendo; llamando'], ['のんで', 'bebiendo'], ['ふんで', 'pisando']] },
    ],
    lines: [{ from: 4, to: 6, es: 'Venid a comer todas juntas, como buenas amigas.' }, { from: 11, to: 13, es: 'Marchaos volando todas juntas, a la vez.' }],
  },
  katatsumuri: {
    about: {
      es: 'Alguien pregunta a un caracol dónde tiene la cabeza y los ojos, y le pide que los saque.',
      wrong: [
        { es: 'Alguien pregunta a un caracol dónde tiene la casa, y le pide que salga de ella.', why: 'Pregunta por 頭{あたま} (cabeza) y 目玉{めだま} (ojos), no por la casa.' },
        { es: 'Alguien pregunta a un caracol dónde tiene la cabeza y los ojos, y le pide que los esconda.', why: '出{だ}せ es «¡saca!», justo lo contrario.' },
        { es: 'Alguien pregunta a un caracol adónde va tan despacio bajo la lluvia.', why: 'どこに ある pregunta dónde está algo, no adónde va.' },
      ],
    },
    defs: [
      { dic: '角{つの}', es: 'Punta que sale de la cabeza de algunos animales', wrong: ['Punta dura en los dedos de algunos animales', 'Pelo largo junto a la boca de algunos animales', 'Caparazón que protege el cuerpo de un animal'] },
      { dic: '出{だ}します', es: 'Pasar algo de dentro afuera', wrong: ['Pasar algo de fuera adentro', 'Tapar algo para que no se vea', 'Cambiar algo por otra cosa'] },
    ],
    ears: [
      { at: '2-1', like: [['あなたは', 'tú (con は)'], ['あしたは', 'mañana (con は)'], ['からだは', 'cuerpo (con は)']] },
      { at: '4-0', like: [['つき', 'luna'], ['つち', 'tierra'], ['いぬ', 'perro']] },
    ],
    lines: [{ from: 2, to: 3, es: '¿Dónde tienes la cabeza?' }, { from: 0, to: 1, es: 'Caracol, caracolito.' }],
  },
  sakura: {
    about: {
      es: 'Los cerezos en flor llenan el cielo de marzo como niebla o nubes, y dan ganas de ir a verlos.',
      wrong: [
        { es: 'Los cerezos en flor no se ven bien porque en marzo hay niebla y nubes, y es mejor volver.', why: '霞{かすみ}か 雲{くも}か compara las flores con niebla o nubes, y termina con «vayamos a verlos».' },
        { es: 'Los cerezos pierden las flores en el cielo de otoño, y da pena ir a verlos.', why: '弥生{やよい} es marzo, cuando los cerezos florecen.' },
        { es: 'Los cerezos en flor llenan el cielo de marzo, y se cortan ramas para llevarlas a casa.', why: 'Nadie corta ramas: 見{み}に 行{ゆ}かん es «vayamos a verlos».' },
      ],
    },
    defs: [
      { dic: '霞{かすみ}', es: 'Neblina de primavera que hace ver borroso lo lejano', wrong: ['Nube oscura que anuncia lluvia', 'Gotas de agua que cubren las hojas al amanecer', 'Humo que sale de una hoguera'] },
      { dic: '見渡{みわた}します', es: 'Mirar a lo lejos, todo lo que hay alrededor', wrong: ['Mirar algo muy de cerca, con detalle', 'Mirar a escondidas', 'Mirar hacia otro lado'] },
    ],
    ears: [
      { at: '2-1', like: [['とらは', 'tigre (con は)'], ['そとは', 'fuera (con は)'], ['はらは', 'barriga (con は)']] },
      { at: '4-1', like: [['くまか', '¿oso?'], ['くつか', '¿zapatos?'], ['ももか', '¿melocotón?']] },
    ],
    lines: [{ from: 2, to: 3, es: 'El cielo de marzo, hasta donde alcanza la vista.' }, { from: 4, to: 5, es: '¿Es niebla o son nubes? Llega su perfume.' }],
  },
  usagi: {
    about: {
      es: 'Le preguntan a un conejo qué mira cuando salta: salta mirando la luna llena.',
      wrong: [
        { es: 'Le preguntan a un conejo qué busca cuando salta: quiere llegar a la luna.', why: '見{み}て es «mirando»; no intenta llegar a la luna.' },
        { es: 'Le preguntan a un conejo por qué no salta: le da miedo la luna llena.', why: 'はねる es «salta»: el conejo sí salta.' },
        { es: 'Le preguntan a un conejo qué mira cuando duerme: sueña con la luna llena.', why: 'Dormir es 寝{ね}る; aquí se oye はねる, «saltar».' },
      ],
    },
    defs: [
      { dic: '跳{は}ねます', es: 'Impulsarse y separarse del suelo una y otra vez', wrong: ['Correr muy deprisa en línea recta', 'Moverse por el aire con las alas', 'Caer al suelo desde un sitio alto'] },
      { dic: '十五夜{じゅうごや}', es: 'Noche de luna llena, sobre todo la de otoño', wrong: ['Noche sin luna, la más oscura del mes', 'Noche más larga del año, en invierno', 'Última noche del año'] },
    ],
    ears: [
      { at: '0-0', like: [['うなぎ', 'anguila'], ['うわぎ', 'chaqueta'], ['ねぎ', 'cebolleta']] },
      { at: '5-1', like: [['はれる', 'despejarse (el cielo)'], ['なれる', 'acostumbrarse'], ['はいる', 'entrar']] },
    ],
    lines: [{ from: 2, to: 2, es: '¿Qué miras cuando saltas?' }, { from: 3, to: 5, es: 'Salta mirando la luna de la noche quince.' }],
  },
  kagome: {
    about: {
      es: 'Un pájaro está en una jaula y se preguntan cuándo saldrá; al final hay que adivinar quién está detrás.',
      wrong: [
        { es: 'Un pájaro está en una jaula y se preguntan quién lo encerró; al final sale volando.', why: 'いついつ pregunta «cuándo», y la canción no cuenta que salga.' },
        { es: 'Un pájaro se escapa de una jaula y se preguntan cuándo volverá; al final hay que adivinar dónde está.', why: 'Sigue dentro (かごの 中{なか}), y al final se pregunta だあれ, «¿quién?».' },
        { es: 'Una tortuga está en un cesto y se preguntan cuándo saldrá; al final hay que adivinar quién está delante.', why: 'En la jaula hay un 鳥{とり} (pájaro), y 後{うし}ろ es «detrás».' },
      ],
    },
    defs: [
      { dic: '籠{かご}', es: 'Cesto o jaula de varas entrelazadas', wrong: ['Caja de madera con tapa y cerradura', 'Red que se usa para pescar', 'Agujero de un árbol donde duermen los pájaros'] },
      { dic: '正面{しょうめん}', es: 'Lo que queda justo de frente', wrong: ['Lo que queda a un lado', 'Lo que queda por encima', 'Lo que queda en una esquina'] },
    ],
    ears: [
      { at: '3-0', like: [['もりは', 'bosque (con は)'], ['とらは', 'tigre (con は)'], ['となりは', 'al lado (con は)']] },
      { at: '7-0', like: [['しゃべった', 'habló'], ['すわった', 'se sentó'], ['しまった', 'se cerró; ¡vaya!']] },
    ],
    lines: [{ from: 2, to: 3, es: 'El pájaro que está dentro de la jaula.' }, { from: 6, to: 7, es: 'La grulla y la tortuga resbalaron.' }],
  },
  toryanse: {
    about: {
      es: 'Alguien pide paso hacia el santuario para celebrar los siete años de un niño: la ida es fácil, pero la vuelta da miedo.',
      wrong: [
        { es: 'Alguien pide paso hacia el santuario para celebrar los siete años de un niño: la ida da miedo, pero la vuelta es fácil.', why: 'Es al revés: 行{い}きは よいよい, 帰{かえ}りは 怖{こわ}い.' },
        { es: 'Alguien pide paso hacia el santuario para rezar por siete niños enfermos: la ida es fácil, pero la vuelta da miedo.', why: '七{なな}つ son los años que cumple el niño, y お祝{いわ}い es una celebración.' },
        { es: 'Alguien pide paso hacia el mercado para comprar un regalo a un niño: el camino es fácil a la ida y a la vuelta.', why: 'Va al santuario de 天神様{てんじんさま}, y la vuelta es 怖{こわ}い.' },
      ],
    },
    defs: [
      { dic: '細道{ほそみち}', es: 'Camino estrecho', wrong: ['Carretera ancha con muchos carriles', 'Puente pequeño sobre un río', 'Escalera de piedra que sube a un templo'] },
      { dic: 'お祝{いわ}い', es: 'Fiesta o regalo por algo feliz', wrong: ['Acto para recordar a una persona muerta', 'Comida que se prepara para un viaje', 'Disculpa después de una pelea'] },
    ],
    ears: [
      { at: '15-0', like: [['おわりは', 'el final (con は)'], ['かわりは', 'el cambio (con は)'], ['かざりは', 'el adorno (con は)']] },
      { at: '10-2', like: [['ななめの', 'inclinado (con の)'], ['なつの', 'de verano'], ['みっつの', 'de tres']] },
    ],
    lines: [{ from: 2, to: 3, es: '¿De dónde es este caminito?' }, { from: 14, to: 15, es: 'La ida es fácil; la vuelta da miedo.' }],
  },
  komoriuta: {
    about: {
      es: 'Una nana para dormir a un niño, al que le dicen que es bueno.',
      wrong: [
        { es: 'Una canción para despertar a un niño, al que le dicen que es bueno.', why: 'ねんね es «mimir»: se canta para dormir, no para despertar.' },
        { es: 'Una nana para dormir a un niño, al que le dicen que no sea malo.', why: 'Le dicen 良{よ}い 子{こ}だ: «es un niño bueno».' },
        { es: 'Una nana para dormir a un niño, al que le prometen un juguete.', why: 'En esta estrofa solo le dicen que es bueno y que se duerma.' },
      ],
    },
    defs: [
      { dic: 'ねんね', es: 'Palabra infantil para «dormir»', wrong: ['Palabra infantil para «comer»', 'Palabra infantil para «pasear»', 'Palabra infantil para «llorar»'] },
      { dic: '坊{ぼう}や', es: 'Forma cariñosa de llamar a un niño pequeño', wrong: ['Forma cariñosa de llamar a la abuela', 'Forma respetuosa de llamar a un maestro', 'Nombre que se da a los niños de un mismo colegio'] },
    ],
    ears: [
      { at: '4-0', like: [['こい', '¡ven!; intenso'], ['おい', 'sobrino; ¡eh!'], ['あい', 'amor']] },
      { at: '3-0', like: [['ぼうしは', 'sombrero (con は)'], ['へやは', 'habitación (con は)'], ['おやは', 'padres (con は)']] },
    ],
    lines: [{ from: 3, to: 4, es: 'El chiquitín es un niño bueno.' }, { from: 0, to: 2, es: 'Duerme, duérmete ya.' }],
  },
  yuki: {
    about: {
      es: 'Nieva sin parar y todo se cubre de blanco: el perro corre contento por el jardín y el gato se acurruca en el kotatsu.',
      wrong: [
        { es: 'Nieva sin parar y todo se cubre de blanco: el gato corre contento por el jardín y el perro se acurruca en el kotatsu.', why: 'Es al revés: 犬{いぬ} (perro) corre y 猫{ねこ} (gato) se acurruca.' },
        { es: 'Deja de nevar y la nieve se derrite: el perro corre contento por el jardín y el gato sale del kotatsu.', why: 'まだ 降{ふ}りやまぬ es «aún no para», y el gato sigue en el kotatsu.' },
        { es: 'Nieva sin parar y todo se cubre de blanco: el perro y el gato juegan contentos en el jardín.', why: 'El gato está hecho un ovillo en el こたつ.' },
      ],
    },
    defs: [
      { dic: '積{つ}もります', es: 'Caer y acumularse en capas', wrong: ['Derretirse poco a poco con el calor', 'Volar arrastrado por el viento', 'Congelarse hasta ponerse duro'] },
      { dic: '喜{よろこ}びます', es: 'Ponerse contento', wrong: ['Asustarse', 'Enfadarse', 'Aburrirse'] },
    ],
    ears: [
      { at: '7-0', like: [['はねが', 'ala, pluma (con が)'], ['あなが', 'agujero (con が)'], ['はしが', 'puente; palillos (con が)']] },
      { at: '14-0', like: [['たこは', 'pulpo; cometa (con は)'], ['ここは', 'aquí (con は)'], ['ねつは', 'fiebre (con は)']] },
    ],
    lines: [{ from: 12, to: 13, es: 'El perro corretea contento por el jardín.' }, { from: 14, to: 15, es: 'El gato se hace un ovillo en el kotatsu.' }],
  },
}
