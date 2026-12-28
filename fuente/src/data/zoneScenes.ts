// Historietas y secuencias de las zonas de la Ruta, con el animal de cada una en su lugar. Las de Nagano están en scenes.ts.
// Salen solas en los tests de sus subtemas (lib/visual.ts). El japonés es el que ya se sabe al llegar a cada tema.
// Viñetas: láminas 3x3 de ruta/escenas (scripts/cut_scenes.py). Una nueva va también en SCENES, en public/sw.js.
import type { Story, StoryQuestion } from './scenes'

type Wrong = [jp: string, why: string]
const ask = (q: string, qEs: string, a: string, aEs: string, wrong: [Wrong, Wrong, Wrong], write?: StoryQuestion['write']): StoryQuestion =>
  ({ q, qEs, a, aEs, wrong: wrong.map(([jp, why]) => ({ jp, why })), write })
/** Historieta de una viñeta: su id es el de ella */
const scene = (img: string, title: string, subs: string[], ...questions: StoryQuestion[]): Story => ({ id: `st-${img}`, title, panels: [img], subs, questions })

export const ZONE_STORIES: Story[] = [
  // 1 · Edo, el gato
  scene('edo-saludo', 'Buenos días, Edo', ['t01s4'],
    ask('朝{あさ}です。ネコくんは 何{なん}と 言{い}いますか。', 'Es por la mañana. ¿Qué dice el gato?', 'おはようございます。', '¡Buenos días!', [
      ['こんばんは。', 'こんばんは es «buenas noches», al llegar; el sol acaba de salir.'],
      ['おやすみなさい。', 'おやすみなさい se dice al irse a dormir.'],
      ['いただきます。', 'いただきます se dice antes de comer.']])),
  scene('edo-noche', 'El gato y el búho', ['t01s4'],
    ask('夜{よる}です。ネコくんは 何{なん}と 言{い}いますか。', 'Es de noche. ¿Con qué saludo se encuentra el gato con el búho?', 'こんばんは。', 'Buenas noches (al encontrarse).', [
      ['おはようございます。', 'おはようございます es «buenos días», por la mañana.'],
      ['こんにちは。', 'こんにちは se dice de día; en la viñeta se ve la luna.'],
      ['いただきます。', 'いただきます se dice antes de comer.']])),
  scene('edo-dormir', 'El gato se va a dormir', ['t01s4'],
    ask('ネコくんは 何{なん}と 言{い}いますか。', '¿Qué dice el gato, que se va a dormir?', 'おやすみなさい。', 'Buenas noches, que descanses.', [
      ['おはようございます。', 'おはようございます se dice al levantarse, no al acostarse.'],
      ['はじめまして。', 'はじめまして es «encantado», al conocer a alguien.'],
      ['こんにちは。', 'こんにちは se dice de día; el gato ya está en la cama.']])),
  scene('edo-estudiante', 'El gato en clase', ['t01s1'],
    ask('ネコくんは 学生{がくせい}ですか。', '¿El gato es estudiante?', 'はい、学生{がくせい}です。', 'Sí, es estudiante.', [
      ['いいえ、学生{がくせい}じゃ ありません。', 'Eso significa «no, no es estudiante»; está en clase, con su cuaderno.'],
      ['いいえ、先生{せんせい}です。', '先生{せんせい} es profesor; el gato está sentado en su pupitre.'],
      ['はい、医者{いしゃ}です。', '医者{いしゃ} es médico; el gato está en clase.']])),
  scene('edo-profesor', 'El abuelo gato en la pizarra', ['t01s1', 't01s3'],
    ask('おじいさんは 学生{がくせい}ですか。', '¿El abuelo es estudiante?', 'いいえ、先生{せんせい}です。', 'No, es profesor.', [
      ['はい、学生{がくせい}です。', 'Está explicando en la pizarra: es 先生{せんせい}, profesor.'],
      ['いいえ、医者{いしゃ}です。', '医者{いしゃ} es médico; está en la pizarra de una clase.'],
      ['いいえ、先生{せんせい}じゃ ありません。', 'Eso significa «no, no es profesor».']])),
  scene('edo-escuela', 'Camino de la escuela', ['t01s2'],
    ask('ネコくんは 学生{がくせい}です。友{とも}だちは？', 'El gato es estudiante. ¿Y su amigo?', '友{とも}だちも 学生{がくせい}です。', 'Su amigo también es estudiante.', [
      ['友{とも}だちは 先生{せんせい}です。', '先生{せんせい} es profesor; el amigo lleva la misma mochila de escolar.'],
      ['友{とも}だちも 医者{いしゃ}です。', '医者{いしゃ} es médico; los dos van a la escuela.'],
      ['友{とも}だちの 学生{がくせい}です。', 'の indica de quién es algo; «también» es も.']])),
  scene('edo-medica', 'La doctora gata', ['t01s3'],
    ask('お仕事{しごと}は 何{なん}ですか。', '¿Cuál es el trabajo de la gata blanca?', '医者{いしゃ}です。', 'Es médica.', [
      ['先生{せんせい}じゃ ありません。学生{がくせい}です。', '学生{がくせい} es estudiante; lleva bata y fonendoscopio.'],
      ['会社員{かいしゃいん}です。', '会社員{かいしゃいん} es empleado de empresa; está en una consulta.'],
      ['日本人{にほんじん}です。', 'Eso es la nacionalidad, «es japonesa»; se pregunta por el trabajo.']])),
  scene('edo-turista', 'Un conejo de vacaciones', ['t01s3'],
    ask('ウサギさんは どこから 来{き}ましたか。', '¿De dónde viene el conejo? Mira su bandera.', 'スペインから 来{き}ました。', 'Viene de España.', [
      ['日本{にほん}から 来{き}ました。', '日本{にほん} es Japón; la bandera es la de España.'],
      ['アメリカから 来{き}ました。', 'アメリカ es Estados Unidos; la bandera es la de España.'],
      ['中国{ちゅうごく}から 来{き}ました。', '中国{ちゅうごく} es China; la bandera es la de España.']]),
    ask('ウサギさんは 日本人{にほんじん}ですか。', '¿El conejo es japonés?', 'いいえ、スペイン人{じん}です。', 'No, es español.', [
      ['はい、日本人{にほんじん}です。', 'Lleva la bandera de España: es スペイン人{じん}.'],
      ['いいえ、スペイン語{ご}です。', 'スペイン語{ご} es el idioma; para la persona, スペイン人{じん}.'],
      ['いいえ、スペインです。', 'スペイン es el país; para la persona se añade 人{じん}.']])),
  scene('edo-sushi', 'Kuro, el cocinero', ['t01s3'],
    ask('クロさんは 何{なに}が できますか。', '¿Qué sabe hacer Kuro?', '料理{りょうり}が できます。', 'Sabe cocinar.', [
      ['料理{りょうり}が できません。', 'できません es «no sabe»; Kuro está preparando sushi.'],
      ['サッカーが できます。', 'サッカー es fútbol; Kuro está preparando sushi.'],
      ['料理{りょうり}です。', 'Eso significa «es cocina»; para «sabe», 〜が できます.']])),

  // 2 · Nikkō, el mono
  scene('nikko-paraguas', 'El mono y su paraguas', ['t02s1'],
    ask('サルくん：「これは 何{なん}ですか。」', 'El mono te enseña algo y pregunta: «¿Qué es esto?»', 'それは かさです。', 'Eso es un paraguas.', [
      ['あれは かさです。', 'あれ es para lo que está lejos de los dos; lo tiene el mono: それ.'],
      ['それは 本{ほん}です。', '本{ほん} es libro; el mono tiene un paraguas.'],
      ['それは かばんです。', 'かばん es bolso; el mono tiene un paraguas.']])),
  scene('nikko-torii', 'Algo rojo, allá lejos', ['t02s1', 't02s2'],
    ask('サルくん：「あれは 何{なん}ですか。」', 'El mono señala a lo lejos: «¿Qué es aquello?»', 'あれは 鳥居{とりい}です。', 'Aquello es un torii, la puerta de un santuario.', [
      ['これは 鳥居{とりい}です。', 'これ es para lo que tienes a mano; el torii está lejos: あれ.'],
      ['あれは 学校{がっこう}です。', '学校{がっこう} es escuela; lo que se ve es un torii.'],
      ['あれは 車{くるま}です。', '車{くるま} es coche; lo que se ve es un torii.']]),
    ask('鳥居{とりい}は どこですか。', '¿Dónde está el torii? Está lejos del mono y de ti.', 'あそこです。', 'Allí, a lo lejos.', [
      ['ここです。', 'ここ es aquí, junto a quien habla; el torii está lejos.'],
      ['そこです。', 'そこ es ahí, cerca de quien escucha; el torii está lejos de los dos.'],
      ['あれです。', 'あれ señala una cosa, «es aquello»; para un lugar, あそこ.']])),
  scene('nikko-libro', '¿De quién es el libro?', ['t02s3', 't02s1'],
    ask('それは だれの 本{ほん}ですか。', '¿De quién es ese libro?', 'ウサギさんの 本{ほん}です。', 'Es el libro del conejo.', [
      ['サルくんの 本{ほん}です。', 'El mono solo lo mira; lo lleva el conejo.'],
      ['本{ほん}の ウサギさんです。', 'El orden es dueño + の + cosa: ウサギさんの 本{ほん}.'],
      ['ウサギさんは 本{ほん}です。', 'Eso significa «el conejo es un libro».']])),
  scene('nikko-bolso', 'El bolso rojo', ['t02s3'],
    ask('かばんは だれのですか。', '¿De quién es el bolso?', 'ウサギさんのです。', 'Es del conejo.', [
      ['サルくんのです。', 'El mono tiene las manos vacías; el bolso lo abraza el conejo.'],
      ['ウサギさんです。', 'Falta の: así solo dices «es el conejo».'],
      ['かばんのです。', 'Eso significa «es del bolso».']],
    { answers: ['うさぎさんの', 'うさぎさんのです', 'ウサギさんの', 'ウサギさんのです', 'うさぎの', 'うさぎのです', 'ウサギのです', 'ウサギの', 'うさぎさんのかばんです', 'ウサギさんのかばんです'], hint: 'del conejo' })),
  scene('nikko-templo', 'El santuario de Nikkō', ['t02s2'],
    ask('サルくん：「ここは どこですか。」', 'El mono pregunta: «¿Qué lugar es este?»', '日光{にっこう}の 神社{じんじゃ}です。', 'Es un santuario de Nikkō.', [
      ['教室{きょうしつ}です。', '教室{きょうしつ} es aula; está ante la puerta de un santuario.'],
      ['駅{えき}です。', '駅{えき} es estación; está ante la puerta de un santuario.'],
      ['日光{にっこう}の サルくんです。', 'Eso dice quién es, «el mono de Nikkō»; se pregunta por el lugar.']])),
  scene('nikko-clase', '¿Dónde está el mono?', ['t02s2'],
    ask('サルくんは どこですか。', '¿Dónde está el mono?', '教室{きょうしつ}です。', 'En el aula.', [
      ['トイレです。', 'トイレ es el baño; se ven pupitres y una pizarra.'],
      ['駅{えき}です。', '駅{えき} es estación; se ven pupitres y una pizarra.'],
      ['病院{びょういん}です。', '病院{びょういん} es hospital; se ven pupitres y una pizarra.']],
    { answers: ['きょうしつ', 'きょうしつです', 'がっこう', 'がっこうです'], hint: 'en el aula' })),
  scene('nikko-mapa', 'El mono se ha perdido', ['t02s2'],
    ask('サルくんは 何{なん}と 言{い}いますか。', '¿Qué pregunta el mono, que se ha perdido?', 'すみません、ここは どこですか。', 'Perdone, ¿dónde estamos?', [
      ['すみません、これは だれのですか。', 'Eso significa «¿de quién es esto?»; el mono busca un lugar.'],
      ['すみません、これは かさですか。', 'Eso significa «¿esto es un paraguas?»; lleva un mapa.'],
      ['あそこは 教室{きょうしつ}です。', 'Eso significa «allí está el aula»; el mono no sabe dónde está.']])),

  // 3 · Akita, el perro
  scene('akita-familia', 'La familia del perro', ['t03s1', 't03s2'],
    ask('イヌくんの 家族{かぞく}は 何人{なんにん}ですか。', '¿Cuántos son en la familia del perro?', '四人{よにん}です。', 'Son cuatro.', [
      ['三人{さんにん}です。', '三人{さんにん} son tres; en la foto hay cuatro.'],
      ['四{よん}さいです。', '〜さい es la edad: «tiene cuatro años».'],
      ['四{よっ}つです。', '四{よっ}つ cuenta cosas; las personas se cuentan con 〜人{にん}.']],
    { answers: ['よにん', 'よにんです'], hint: 'son cuatro (personas)' }),
    ask('お父{とう}さん、お母{かあ}さん、イヌくん。そして、だれですか。', 'El padre, la madre, el perro… ¿y quién más? Lleva un lazo rosa.', '妹{いもうと}です。', 'Su hermana pequeña.', [
      ['姉{あね}です。', '姉{あね} es la hermana mayor; esta es más pequeña que él.'],
      ['おばあさんです。', 'おばあさん es la abuela; esta es una cachorrita.'],
      ['お兄{にい}さんです。', 'お兄{にい}さん es el hermano mayor; esta es más pequeña que él.']])),
  scene('akita-abuela', 'Junto al fuego', ['t03s1'],
    ask('イヌくんと だれですか。', 'El perro… ¿y quién más?', 'おばあさんです。', 'Su abuela.', [
      ['おじいさんです。', 'おじいさん es el abuelo; lleva moño y chal: es la abuela.'],
      ['妹{いもうと}です。', '妹{いもうと} es la hermana pequeña; esta tiene el pelo blanco.'],
      ['お父{とう}さんです。', 'お父{とう}さん es el padre; es la abuela.']],
    { answers: ['おばあさん', 'おばあさんです'], hint: 'su abuela' })),
  scene('akita-abuelo', '¡Que viene el namahage!', ['t03s1'],
    ask('なまはげは だれですか。', '¿Quién es en realidad el namahage?', 'おじいさんです。', 'Es el abuelo.', [
      ['おばあさんです。', 'おばあさん es la abuela; se le ve la barba blanca: es el abuelo.'],
      ['お母{かあ}さんです。', 'お母{かあ}さん es la madre; se le ve la barba blanca: es el abuelo.'],
      ['弟{おとうと}です。', '弟{おとうと} es el hermano pequeño; es un señor mayor, con barba.']])),
  scene('akita-tarta', '¡Feliz cumpleaños!', ['t03s2'],
    ask('イヌくんは 何{なん}さいですか。', '¿Cuántos años tiene el perro? Cuenta las velas.', '五{ご}さいです。', 'Tiene cinco años.', [
      ['五人{ごにん}です。', '〜人{にん} cuenta personas; para la edad, 〜さい.'],
      ['八{はっ}さいです。', '八{はっ}さい son ocho años; hay cinco velas.'],
      ['三{さん}さいです。', '三{さん}さい son tres años; hay cinco velas.']],
    { answers: ['ごさい', 'ごさいです', '5さい', '5さいです'], hint: 'tiene cinco años' })),
  scene('akita-casa', 'La casa de la nieve', ['t03s3'],
    ask('イヌくんは どこに すんで いますか。', '¿Dónde vive el perro?', '秋田{あきた}に すんで います。', 'Vive en Akita.', [
      ['秋田{あきた}で すんで います。', 'Con すんで います el lugar lleva に, no で.'],
      ['秋田{あきた}を すんで います。', 'Con すんで います el lugar lleva に, no を.'],
      ['沖縄{おきなわ}に すんで います。', '沖縄{おきなわ} es Okinawa, una isla cálida; aquí todo es nieve.']])),
  scene('akita-nieve', 'El muñeco de nieve', ['t03s3', 't03s1'],
    ask('イヌくんは だれと 遊{あそ}びますか。', '¿Con quién juega el perro?', '妹{いもうと}と 遊{あそ}びます。', 'Juega con su hermana pequeña.', [
      ['妹{いもうと}も 遊{あそ}びます。', 'Eso significa «su hermana también juega»; «con» es と.'],
      ['おじいさんと 遊{あそ}びます。', 'おじいさん es el abuelo; juega con la cachorrita del lazo.'],
      ['一人{ひとり}で 遊{あそ}びます。', '一人{ひとり}で es «solo»; están los dos.']])),
  scene('akita-cena', 'La cena de la familia', ['t03s2', 't03s3'],
    ask('何人{なんにん}で ごはんを 食{た}べますか。', '¿Cuántos cenan juntos?', '四人{よにん}で 食{た}べます。', 'Cenan los cuatro.', [
      ['二人{ふたり}で 食{た}べます。', '二人{ふたり} son dos; junto al fuego hay cuatro.'],
      ['一人{ひとり}で 食{た}べます。', '一人{ひとり}で es «solo»; está toda la familia.'],
      ['四{よん}さいで 食{た}べます。', '〜さい es la edad; las personas se cuentan con 〜人{にん}.']])),

  // 4 · Hokkaidō, el oso
  scene('hokkaido-ramen', 'El oso en el restaurante', ['t04s2'],
    ask('クマくんは 何{なに}を 食{た}べますか。', '¿Qué come el oso?', 'ラーメンを 食{た}べます。', 'Come ramen.', [
      ['ラーメンを 飲{の}みます。', '飲{の}みます es beber; el ramen se come: 食{た}べます.'],
      ['ラーメンに 食{た}べます。', 'Lo que se come lleva を, no に.'],
      ['パンを 食{た}べます。', 'パン es pan; el oso come fideos.']])),
  scene('hokkaido-salmon', 'El oso y el salmón', ['t04s1'],
    ask('クマくんは 魚{さかな}が 好{す}きですか。', '¿Al oso le gusta el pescado?', 'はい、大好{だいす}きです。', 'Sí, le encanta.', [
      ['いいえ、好{す}きじゃ ありません。', 'Eso significa «no, no le gusta»; mira los corazones.'],
      ['はい、上手{じょうず}です。', '上手{じょうず} es «se le da bien»; «le encanta» es 大好{だいす}き.'],
      ['はい、きらいです。', 'きらい es «no le gusta nada»: no encaja con はい.']])),
  scene('hokkaido-verdura', '¡Verdura no!', ['t04s1', 't04s4'],
    ask('クマくんは 何{なに}が きらいですか。', '¿Qué no le gusta al oso?', '野菜{やさい}が きらいです。', 'No le gusta la verdura.', [
      ['野菜{やさい}が 好{す}きです。', '好{す}き es «le gusta»; mira qué cara pone.'],
      ['野菜{やさい}を きらいです。', 'Con 好{す}き y きらい se usa が, no を.'],
      ['魚{さかな}が きらいです。', '魚{さかな} es pescado; en el plato hay verdura: 野菜{やさい}.']],
    { answers: ['やさい', 'やさいです', 'やさいがきらいです'], hint: 'la verdura' }),
    ask('クマくんは 野菜{やさい}を よく 食{た}べますか。', '¿El oso come verdura a menudo?', 'いいえ、ぜんぜん 食{た}べません。', 'No, no la come nunca.', [
      ['いいえ、ぜんぜん 食{た}べます。', 'ぜんぜん pide el verbo en negativo: 食{た}べません.'],
      ['はい、いつも 食{た}べます。', 'いつも es «siempre»; el oso la aparta con asco.'],
      ['はい、よく 飲{の}みます。', '飲{の}みます es beber, y además no le gusta.']])),
  scene('hokkaido-esqui', 'El oso esquiador', ['t04s1'],
    ask('クマくんは スキーが 上手{じょうず}ですか。', '¿Se le da bien esquiar al oso?', 'はい、とても 上手{じょうず}です。', 'Sí, se le da muy bien.', [
      ['いいえ、下手{へた}です。', '下手{へた} es «se le da mal»; baja muy seguro.'],
      ['はい、とても 下手{へた}です。', '下手{へた} es «se le da mal»: no encaja con はい.'],
      ['いいえ、上手{じょうず}じゃ ありません。', 'Eso significa «no se le da bien»; baja muy seguro.']])),
  scene('hokkaido-libro', 'El oso lector', ['t04s3'],
    ask('クマくんは どこで 本{ほん}を 読{よ}みますか。', '¿Dónde lee el oso?', '図書館{としょかん}で 読{よ}みます。', 'Lee en la biblioteca.', [
      ['図書館{としょかん}を 読{よ}みます。', 'Eso sería «lee la biblioteca»; el lugar de la acción lleva で.'],
      ['公園{こうえん}で 読{よ}みます。', '公園{こうえん} es parque; está entre estanterías.'],
      ['駅{えき}で 読{よ}みます。', '駅{えき} es estación; está entre estanterías.']],
    { answers: ['としょかん', 'としょかんです', 'としょかんで', 'としょかんでよみます'], hint: 'en la biblioteca' })),
  scene('hokkaido-tele', 'Tarde de kotatsu', ['t04s2', 't04s3'],
    ask('クマくんは 家{いえ}で 何{なに}を しますか。', '¿Qué hace el oso en casa?', 'テレビを 見{み}ます。', 'Ve la televisión.', [
      ['テレビで 見{み}ます。', 'Lo que se ve lleva を: テレビを 見{み}ます.'],
      ['スキーを します。', 'スキー es esquí; está sentado delante de la tele.'],
      ['テレビを 読{よ}みます。', '読{よ}みます es leer; la tele se ve: 見{み}ます.']])),
  scene('hokkaido-cangrejo', 'En el mercado del puerto', ['t04s3'],
    ask('クマくんは どこで かにを 買{か}いますか。', '¿Dónde compra el cangrejo el oso?', '市場{いちば}で 買{か}います。', 'Lo compra en el mercado.', [
      ['家{いえ}で 買{か}います。', '家{いえ} es casa; está en un puesto del puerto.'],
      ['市場{いちば}を 買{か}います。', 'Eso sería «compra el mercado»; el lugar de la acción lleva で.'],
      ['学校{がっこう}で 買{か}います。', '学校{がっこう} es escuela; está en un puesto del puerto.']])),
  scene('hokkaido-correr', 'El oso deportista', ['t04s4', 't04s3'],
    ask('クマくんは 毎朝{まいあさ} 何{なに}を しますか。', '¿Qué hace el oso todas las mañanas?', '公園{こうえん}で 走{はし}ります。', 'Corre en el parque.', [
      ['公園{こうえん}で 泳{およ}ぎます。', '泳{およ}ぎます es nadar; el oso corre: 走{はし}ります.'],
      ['ぜんぜん 走{はし}りません。', 'Eso significa «no corre nunca».'],
      ['家{いえ}で 寝{ね}ます。', '寝{ね}ます es dormir; el oso corre al amanecer.']])),
  scene('hokkaido-leche', 'Leche de Hokkaidō', ['t04s4', 't04s2'],
    ask('クマくんは よく 牛乳{ぎゅうにゅう}を 飲{の}みますか。', '¿El oso bebe leche a menudo?', 'はい、毎日{まいにち} 飲{の}みます。', 'Sí, la bebe todos los días.', [
      ['はい、ぜんぜん 飲{の}みません。', 'ぜんぜん 飲{の}みません es «nunca bebe»: no encaja con はい.'],
      ['いいえ、あまり 飲{の}みます。', 'あまり pide el verbo en negativo: 飲{の}みません.'],
      ['はい、毎日{まいにち} 食{た}べます。', '食{た}べます es comer; la leche se bebe: 飲{の}みます.']])),

  // 6 · Shirakawa-gō, la vaca
  scene('shirakawa-despertar', 'La vaca se levanta', ['t06s1', 't06s3'],
    ask('今{いま} 何時{なんじ}ですか。', '¿Qué hora es? Mira el reloj.', '六時{ろくじ}です。', 'Son las seis.', [
      ['十二時{じゅうにじ}です。', '十二時{じゅうにじ} son las doce; la aguja corta señala el seis.'],
      ['六分{ろっぷん}です。', '〜分{ふん} son minutos; para las horas, 〜時{じ}.'],
      ['九時{くじ}です。', '九時{くじ} son las nueve; la aguja corta señala el seis.']],
    { answers: ['ろくじ', 'ろくじです', '6じ', '6じです'], hint: 'son las seis' }),
    ask('ウシさんは 何時{なんじ}に 起{お}きますか。', '¿A qué hora se levanta la vaca?', '六時{ろくじ}に 起{お}きます。', 'Se levanta a las seis.', [
      ['六時{ろくじ}で 起{お}きます。', 'La hora lleva に, no で.'],
      ['六時{ろくじ}に 寝{ね}ます。', '寝{ね}ます es acostarse; la vaca se levanta: 起{お}きます.'],
      ['九時{くじ}に 起{お}きます。', '九時{くじ} son las nueve; el reloj marca las seis.']])),
  scene('shirakawa-dormir', 'La vaca se acuesta', ['t06s1', 't06s3'],
    ask('ウシさんは 何時{なんじ}に 寝{ね}ますか。', '¿A qué hora se acuesta la vaca?', '九時{くじ}に 寝{ね}ます。', 'Se acuesta a las nueve.', [
      ['九時{くじ}まで 寝{ね}ます。', '〜まで es «hasta las nueve»; para el momento, に.'],
      ['六時{ろくじ}に 寝{ね}ます。', '六時{ろくじ} son las seis; el reloj marca las nueve.'],
      ['九時{くじ}に 起{お}きます。', '起{お}きます es levantarse; la vaca duerme.']],
    { answers: ['くじ', 'くじです', 'くじに', 'くじにねます', '9じ', '9じにねます'], hint: 'a las nueve' })),
  scene('shirakawa-arroz', 'En el arrozal', ['t06s2'],
    ask('きのう、ウシさんは 田{た}んぼで 働{はたら}きましたか。', 'Esta foto es de ayer. ¿Trabajó la vaca en el arrozal?', 'はい、働{はたら}きました。', 'Sí, trabajó.', [
      ['はい、働{はたら}きませんでした。', '〜ませんでした es el pasado en negativo: no encaja con はい.'],
      ['いいえ、休{やす}みました。', '休{やす}みました es «descansó»; está plantando arroz.'],
      ['はい、働{はたら}きます。', 'Se pregunta por ayer: hace falta el pasado, 働{はたら}きました.']])),
  scene('shirakawa-onigiri', 'La comida de la vaca', ['t06s2'],
    ask('ウシさんは 昼{ひる}に 何{なに}を 食{た}べましたか。', '¿Qué comió la vaca a mediodía?', 'おにぎりを 食{た}べました。', 'Comió un onigiri.', [
      ['おにぎりを 食{た}べませんでした。', 'Eso significa «no comió onigiri».'],
      ['パンを 食{た}べました。', 'パン es pan; se come una bola de arroz.'],
      ['おにぎりを 飲{の}みました。', '飲{の}みました es «bebió»; el onigiri se come.']],
    { answers: ['おにぎり', 'おにぎりです', 'おにぎりをたべました'], hint: 'un onigiri' })),
  scene('shirakawa-estudiar', 'Deberes de noche', ['t06s2'],
    ask('ウシさんは テレビを 見{み}ましたか。', '¿La vaca vio la tele?', 'いいえ、勉強{べんきょう}しました。', 'No, estudió.', [
      ['はい、見{み}ました。', 'En la mesa solo hay libros: estudió, 勉強{べんきょう}しました.'],
      ['いいえ、勉強{べんきょう}しませんでした。', 'Eso significa «no, no estudió»; está escribiendo en su cuaderno.'],
      ['いいえ、寝{ね}ました。', '寝{ね}ました es «se acostó»; está en la mesa, con el lápiz.']])),
  scene('shirakawa-bus', '¡El autobús!', ['t06s2'],
    ask('ウシさんは バスに 乗{の}りましたか。', '¿La vaca subió al autobús?', 'いいえ、乗{の}りませんでした。', 'No, no subió.', [
      ['はい、乗{の}りました。', 'Eso significa «sí, subió»; el autobús se va sin ella.'],
      ['いいえ、乗{の}りました。', '乗{の}りました es «subió»: no encaja con いいえ.'],
      ['いいえ、乗{の}りません。', 'Es presente, «no sube»; se pregunta en pasado.']])),
  scene('shirakawa-nieve', 'Nieve en Shirakawa-gō', ['t06s4'],
    ask('今{いま} 何月{なんがつ}ですか。', '¿En qué mes estamos?', '一月{いちがつ}です。', 'En enero.', [
      ['七月{しちがつ}です。', '七月{しちがつ} es julio, pleno verano en Japón; aquí nieva.'],
      ['一日{ついたち}です。', '一日{ついたち} es el día 1; enero es 一月{いちがつ}.'],
      ['八月{はちがつ}です。', '八月{はちがつ} es agosto, pleno verano en Japón; aquí nieva.']])),

  // 7 · Kioto, el zorro
  scene('kioto-guitarra', 'El zorro músico', ['t07s1'],
    ask('キツネくんの 趣味{しゅみ}は 何{なん}ですか。', '¿Cuál es la afición del zorro?', '音楽{おんがく}です。', 'La música.', [
      ['料理{りょうり}です。', '料理{りょうり} es cocina; toca la guitarra y canta.'],
      ['水泳{すいえい}です。', '水泳{すいえい} es natación; toca la guitarra y canta.'],
      ['先生{せんせい}です。', '先生{せんせい} es una profesión; se pregunta por su afición.']],
    { answers: ['おんがく', 'おんがくです', 'ギター', 'ギターです', 'ぎたー', 'ぎたーです', 'うた', 'うたです'], hint: 'la música' }),
    ask('キツネくんは 何{なに}が できますか。', '¿Qué sabe hacer el zorro?', 'ギターが できます。', 'Sabe tocar la guitarra.', [
      ['ギターを できます。', 'Con できます se usa が, no を.'],
      ['ピアノが できます。', 'ピアノ es piano; lo que toca es una guitarra.'],
      ['ギターが できません。', 'できません es «no sabe»; está tocando.']])),
  scene('kioto-pintar', 'El Pabellón Dorado', ['t07s1'],
    ask('キツネくんの 趣味{しゅみ}は 何{なん}ですか。', '¿Cuál es la afición del zorro?', '絵{え}です。', 'La pintura.', [
      ['写真{しゃしん}です。', '写真{しゃしん} es fotografía; aquí usa pincel y lienzo.'],
      ['サッカーです。', 'サッカー es fútbol; está pintando un cuadro.'],
      ['料理{りょうり}です。', '料理{りょうり} es cocina; está pintando un cuadro.']])),
  scene('kioto-entradas', 'Dos entradas', ['t07s2'],
    ask('キツネくんは 何{なん}と 言{い}いますか。', 'El zorro tiene dos entradas. ¿Qué le dice al conejo?', 'いっしょに 行{い}きませんか。', '¿Vienes conmigo?', [
      ['一人{ひとり}で 行{い}きます。', 'Eso significa «voy solo»; tiene una entrada para cada uno.'],
      ['いっしょに 行{い}きません。', 'Sin か no es una invitación: «no vamos juntos».'],
      ['いっしょに 行{い}きましたか。', 'Eso pregunta por el pasado: «¿fuisteis juntos?».']]),
    ask('ウサギさんは 何{なん}と 言{い}いますか。', 'Al conejo le encanta la idea. ¿Qué contesta?', 'ええ、行{い}きましょう。', 'Sí, vamos.', [
      ['ええ、行{い}きません。', '行{い}きません es «no voy»: no encaja con ええ.'],
      ['すみません、ちょっと…。', 'Así se rechaza con educación; el conejo está encantado.'],
      ['ええ、行{い}きました。', '行{い}きました es pasado, «fui»; todavía no han ido.']])),
  scene('kioto-te', 'En la casa de té', ['t07s2'],
    ask('「お茶{ちゃ}を 飲{の}みませんか。」', 'El zorro invita: «¿Tomamos un té?» ¿Qué contestó el conejo?', 'ええ、飲{の}みましょう。', 'Sí, tomemos uno.', [
      ['いいえ、飲{の}みません。', 'Eso significa «no, no bebo»; los dos tienen su taza.'],
      ['ええ、食{た}べましょう。', '食{た}べましょう es «comamos»; el té se bebe: 飲{の}みましょう.'],
      ['ええ、飲{の}みません。', '飲{の}みません es «no bebo»: no encaja con ええ.']])),
  scene('kioto-dulces', 'De compras por Kioto', ['t07s3'],
    ask('キツネくんは 何{なに}を しに 行{い}きましたか。', '¿A qué fue el zorro?', 'お菓子{かし}を 買{か}いに 行{い}きました。', 'Fue a comprar dulces.', [
      ['お菓子{かし}を 買{か}うに 行{い}きました。', 'Delante de に va la raíz de ます: 買{か}いに.'],
      ['本{ほん}を 買{か}いに 行{い}きました。', '本{ほん} es libro; en el puesto hay dulces: お菓子{かし}.'],
      ['お菓子{かし}を 作{つく}りに 行{い}きました。', '作{つく}りに es «a hacer»; los está comprando: 買{か}いに.']])),
  scene('kioto-foto', 'Mil puertas rojas', ['t07s3', 't07s1'],
    ask('キツネくんは 京都{きょうと}へ 何{なに}を しに 行{い}きましたか。', '¿A qué fue el zorro a Kioto?', '写真{しゃしん}を 撮{と}りに 行{い}きました。', 'Fue a hacer fotos.', [
      ['写真{しゃしん}を 撮{と}るに 行{い}きました。', 'Delante de に va la raíz de ます: 撮{と}りに.'],
      ['映画{えいが}を 見{み}に 行{い}きました。', '映画{えいが} es película; el zorro lleva una cámara.'],
      ['泳{およ}ぎに 行{い}きました。', '泳{およ}ぎに es «a nadar»; el zorro lleva una cámara.']])),
  scene('kioto-fiesta', 'Tambores en la calle', ['t07s4'],
    ask('京都{きょうと}で 何{なに}が ありますか。', '¿Qué se celebra en Kioto?', 'お祭{まつ}りが あります。', 'Hay una fiesta tradicional.', [
      ['お祭{まつ}りが います。', 'います es para personas y animales; un evento あります.'],
      ['テストが あります。', 'テスト es examen; se ven farolillos, tambor y gente.'],
      ['お祭{まつ}りが ありません。', 'Eso significa «no hay fiesta».']],
    { answers: ['まつり', 'おまつり', 'まつりです', 'おまつりです', 'おまつりがあります', 'まつりがあります'], hint: 'una fiesta tradicional' })),
  scene('kioto-fuegos', 'Noche de fuegos', ['t07s3', 't07s4'],
    ask('川{かわ}で 何{なに}が ありましたか。', '¿Qué hubo en el río?', '花火大会{はなびたいかい}が ありました。', 'Hubo un festival de fuegos artificiales.', [
      ['花火大会{はなびたいかい}が いました。', 'いました es para personas y animales; un evento ありました.'],
      ['試合{しあい}が ありました。', '試合{しあい} es partido; en el cielo hay fuegos artificiales: 花火{はなび}.'],
      ['テストが ありました。', 'テスト es examen; en el cielo hay fuegos artificiales: 花火{はなび}.']]),
    ask('二人{ふたり}は 何{なに}を しに 行{い}きましたか。', '¿A qué fueron los dos?', '花火{はなび}を 見{み}に 行{い}きました。', 'Fueron a ver los fuegos artificiales.', [
      ['花火{はなび}を 見{み}るに 行{い}きました。', 'Delante de に va la raíz de ます: 見{み}に.'],
      ['花火{はなび}を 食{た}べに 行{い}きました。', '食{た}べに es «a comer»; los fuegos se miran: 見{み}に.'],
      ['買{か}い物{もの}に 行{い}きました。', 'Eso significa «fueron de compras»; están mirando el cielo.']])),

  // 8 · Kumano, el cuervo
  scene('kumano-tren', 'El tren junto al mar', ['t08s2'],
    ask('カラスくんは 何{なに}で 行{い}きますか。', '¿En qué va el cuervo?', '電車{でんしゃ}で 行{い}きます。', 'Va en tren.', [
      ['電車{でんしゃ}を 行{い}きます。', 'El medio de transporte lleva で, no を.'],
      ['自転車{じてんしゃ}で 行{い}きます。', '自転車{じてんしゃ} es bicicleta; va en tren: 電車{でんしゃ}.'],
      ['歩{ある}いて 行{い}きます。', 'Eso significa «va andando».']],
    { answers: ['でんしゃ', 'でんしゃです', 'でんしゃで', 'でんしゃでいきます'], hint: 'en tren' })),
  scene('kumano-bici', 'Dos en bicicleta', ['t08s2'],
    ask('カラスくんは だれと 行{い}きますか。', '¿Con quién va el cuervo?', 'ひよこと 行{い}きます。', 'Va con el pollito.', [
      ['ひよこで 行{い}きます。', 'で es el medio de transporte; «con alguien» es と.'],
      ['一人{ひとり}で 行{い}きます。', 'Eso significa «va solo»; lleva un pollito detrás.'],
      ['ひよこへ 行{い}きます。', 'へ indica el lugar al que se va; «con» es と.']]),
    ask('カラスくんと ひよこは 何{なに}で 行{い}きますか。', '¿En qué van el cuervo y el pollito?', '自転車{じてんしゃ}で 行{い}きます。', 'Van en bicicleta.', [
      ['車{くるま}で 行{い}きます。', '車{くるま} es coche; van en bicicleta: 自転車{じてんしゃ}.'],
      ['自転車{じてんしゃ}に 行{い}きます。', 'El medio de transporte lleva で, no に.'],
      ['船{ふね}で 行{い}きます。', '船{ふね} es barco; van en bicicleta: 自転車{じてんしゃ}.']],
    { answers: ['じてんしゃ', 'じてんしゃです', 'じてんしゃで', 'じてんしゃでいきます'], hint: 'en bicicleta' })),
  scene('kumano-escalera', 'El camino de Kumano', ['t08s2'],
    ask('カラスくんは 何{なに}で 行{い}きますか。', '¿Cómo va el cuervo?', '歩{ある}いて 行{い}きます。', 'Va andando.', [
      ['歩{ある}いてで 行{い}きます。', '歩{ある}いて va sin で: no es un vehículo.'],
      ['電車{でんしゃ}で 行{い}きます。', '電車{でんしゃ} es tren; sube la escalera a pie.'],
      ['タクシーで 行{い}きます。', 'タクシー es taxi; sube la escalera a pie.']])),
  scene('kumano-casa', 'De vuelta a casa', ['t08s1'],
    ask('カラスくんは どこへ 帰{かえ}りますか。', '¿Adónde vuelve el cuervo?', '家{いえ}へ 帰{かえ}ります。', 'Vuelve a casa.', [
      ['家{いえ}を 帰{かえ}ります。', 'El destino lleva へ o に, no を.'],
      ['学校{がっこう}へ 帰{かえ}ります。', '学校{がっこう} es escuela; abre la puerta de su casa.'],
      ['家{いえ}で 帰{かえ}ります。', 'で es el lugar de la acción; el destino lleva へ o に.']])),
  scene('kumano-correos', 'La calle del hospital', ['t08s3'],
    ask('郵便局{ゆうびんきょく}は どこですか。', '¿Dónde está la oficina de correos, la del buzón rojo?', '病院{びょういん}の となりです。', 'Está al lado del hospital.', [
      ['病院{びょういん}の 中{なか}です。', '中{なか} es dentro; son dos edificios, uno al lado del otro.'],
      ['駅{えき}の となりです。', '駅{えき} es estación; el edificio de la cruz roja es un hospital.'],
      ['病院{びょういん}の 上{うえ}です。', '上{うえ} es encima; está al lado: となり.']])),
  scene('kumano-enfermo', 'Un cuervo con fiebre', ['t08s4'],
    ask('カラスくんは どうして 出{で}かけませんか。', '¿Por qué no sale el cuervo?', '病気{びょうき}ですから。', 'Porque está enfermo.', [
      ['元気{げんき}ですから。', '元気{げんき} es «está bien»; tiene fiebre y está en la cama.'],
      ['からは 病気{びょうき}です。', 'から va detrás del motivo: 病気{びょうき}ですから.'],
      ['病気{びょうき}ですか。', 'Eso pregunta «¿está enfermo?»; el motivo lleva から.']],
    { answers: ['びょうきですから', 'びょうきだから', 'びょうきです', 'ねつがありますから'], hint: 'porque está enfermo' })),
  scene('kumano-lluvia', 'Lluvia en la ventana', ['t08s4'],
    ask('カラスくんは どうして 家{いえ}に いますか。', '¿Por qué está en casa el cuervo?', '雨{あめ}ですから。', 'Porque llueve.', [
      ['いい 天気{てんき}ですから。', 'Eso significa «porque hace buen tiempo»; fuera diluvia.'],
      ['雪{ゆき}ですから。', '雪{ゆき} es nieve; fuera cae lluvia: 雨{あめ}.'],
      ['雨{あめ}ですか。', 'Eso pregunta «¿llueve?»; el motivo lleva から.']],
    { answers: ['あめですから', 'あめだから', 'あめがふっていますから', 'あめがふりますから', 'あめです'], hint: 'porque llueve' })),

  // 9 · Osaka, el pulpo
  scene('osaka-pagar', 'Un cliente en el puesto', ['t09s1', 't09s3'],
    ask('ネコさんは 何{なん}と 言{い}いましたか。', 'La gata quiere takoyaki. ¿Qué le dijo al pulpo?', 'たこ焼{や}きを ください。', 'Deme takoyaki, por favor.', [
      ['いらっしゃいませ。', 'いらっしゃいませ es «bienvenido»: lo dice el vendedor.'],
      ['たこ焼{や}きが ありません。', 'Eso significa «no hay takoyaki».'],
      ['たこ焼{や}きに ください。', 'Lo que se pide lleva を: たこ焼{や}きを ください.']]),
    ask('ネコさん：「いくらですか。」', 'La gata pregunta: «¿Cuánto es?» ¿Qué contesta el pulpo?', '五百円{ごひゃくえん}です。', 'Son quinientos yenes.', [
      ['五百人{ごひゃくにん}です。', '〜人{にん} cuenta personas; el dinero se cuenta en 円{えん}.'],
      ['五時{ごじ}です。', '五時{ごじ} son las cinco; いくら pregunta el precio.'],
      ['五{いつ}つです。', '五{いつ}つ son cinco cosas; いくら pregunta el precio.']])),
  scene('osaka-manzanas', 'Las manzanas del pulpo', ['t09s2'],
    ask('りんごは いくつ ありますか。', '¿Cuántas manzanas hay?', '三{みっ}つ あります。', 'Hay tres.', [
      ['三人{さんにん} あります。', '〜人{にん} cuenta personas; las manzanas, 三{みっ}つ.'],
      ['四{よっ}つ あります。', '四{よっ}つ son cuatro; en el mostrador hay tres.'],
      ['三枚{さんまい} あります。', '〜枚{まい} cuenta cosas planas; las manzanas, 三{みっ}つ.']],
    { answers: ['みっつ', 'みっつです', 'みっつあります', 'さんこ', 'さんこです', 'さんこあります'], hint: 'tres' })),
  scene('osaka-botellas', 'Botellas verdes', ['t09s2'],
    ask('びんは 何本{なんぼん} ありますか。', '¿Cuántas botellas hay?', '二本{にほん} あります。', 'Hay dos.', [
      ['三本{さんぼん} あります。', '三本{さんぼん} son tres; el pulpo sujeta dos.'],
      ['二枚{にまい} あります。', '〜枚{まい} cuenta cosas planas; las botellas, 〜本{ほん}.'],
      ['二人{ふたり} あります。', '二人{ふたり} son dos personas; las botellas, 〜本{ほん}.']],
    { answers: ['にほん', 'にほんです', 'にほんあります', 'ふたつ', 'ふたつあります'], hint: 'dos (botellas)' })),
  scene('osaka-guitarra', 'El sueño del pulpo', ['t09s3'],
    ask('タコくんは 何{なに}が ほしいですか。', '¿Qué quiere el pulpo?', 'ギターが ほしいです。', 'Quiere una guitarra.', [
      ['ギターを ほしいです。', 'Con ほしい se usa が, no を.'],
      ['くつが ほしいです。', 'くつ son zapatos; en el escaparate hay una guitarra.'],
      ['ギターが ほしくないです。', 'Eso significa «no quiere una guitarra»; no le quita ojo.']])),
  scene('osaka-regalo', 'Un regalo para la gata', ['t09s4'],
    ask('タコくんは ネコさんに 何{なに}を あげますか。', '¿Qué le da el pulpo a la gata?', 'プレゼントを あげます。', 'Le da un regalo.', [
      ['プレゼントを もらいます。', 'もらいます es recibir; el pulpo lo da: あげます.'],
      ['花{はな}を あげます。', '花{はな} son flores; le da una caja con un lazo.'],
      ['お金{かね}を あげます。', 'お金{かね} es dinero; le da una caja con un lazo.']]),
    ask('だれが プレゼントを もらいますか。', '¿Quién recibe el regalo?', 'ネコさんが もらいます。', 'Lo recibe la gata.', [
      ['タコくんが もらいます。', 'El pulpo lo da: タコくんが あげます.'],
      ['ネコさんが あげます。', 'あげます es dar; la gata lo recibe: もらいます.'],
      ['だれも もらいません。', 'Eso significa «no lo recibe nadie».']])),
  scene('osaka-flores', 'Flores para el pulpo', ['t09s4'],
    ask('タコくんは ネコさんに 何{なに}を もらいますか。', '¿Qué recibe el pulpo de la gata?', '花{はな}を もらいます。', 'Recibe flores.', [
      ['花{はな}を あげます。', 'あげます es dar; el pulpo las recibe: もらいます.'],
      ['本{ほん}を もらいます。', '本{ほん} es libro; la gata le lleva flores: 花{はな}.'],
      ['時計{とけい}を もらいます。', '時計{とけい} es reloj; la gata le lleva flores: 花{はな}.']],
    { answers: ['はな', 'はなです', 'はなをもらいます'], hint: 'flores' })),
  scene('osaka-sombrero', 'Un sombrero elegante', ['t09s1'],
    ask('ぼうしは どうですか。', '¿Qué tal el sombrero? Mira la cartera vacía del pulpo.', 'とても 高{たか}いです。', 'Es muy caro.', [
      ['とても 安{やす}いです。', '安{やす}い es barato; al pulpo no le llega el dinero.'],
      ['高{たか}くないです。', 'Eso significa «no es caro»; al pulpo no le llega el dinero.'],
      ['とても 高{たか}いでした。', 'Los adjetivos い no forman el pasado con でした, y aquí se habla del presente.']],
    { answers: ['たかいです', 'とてもたかいです', 'たかい'], hint: 'es (muy) caro' })),

  // 10 · Miyajima, el ciervo
  scene('miyajima-montana', 'Subida al monte', ['t10s1'],
    ask('山{やま}は どうでしたか。', '¿Qué tal en la montaña?', 'とても 暑{あつ}かったです。', 'Hacía mucho calor.', [
      ['とても 暑{あつ}いでした。', 'El pasado de los adjetivos い es 〜かったです: 暑{あつ}かったです.'],
      ['とても 寒{さむ}かったです。', '寒{さむ}い es «hace frío»; el ciervo suda al sol.'],
      ['暑{あつ}くなかったです。', 'Eso significa «no hacía calor»; el ciervo suda al sol.']],
    { answers: ['あつかったです', 'とてもあつかったです', 'あつかった'], hint: 'hacía (mucho) calor' })),
  scene('miyajima-foto', 'La puesta de sol', ['t10s1', 't10s3'],
    ask('夕方{ゆうがた}の 海{うみ}は どうでしたか。', '¿Cómo estaba el mar al atardecer?', 'とても きれいでした。', 'Estaba precioso.', [
      ['とても きれかったです。', 'きれい es un adjetivo な: su pasado es きれいでした.'],
      ['きれいじゃ ありませんでした。', 'Eso significa «no era bonito»; el ciervo le hace una foto.'],
      ['とても きれいくなかったです。', 'きれい es un adjetivo な: en negativo, きれいじゃ ありませんでした.']])),
  scene('miyajima-cria', 'El ciervo y el cervatillo', ['t10s2'],
    ask('シカくんと 子{こ}どもと、どちらが 大{おお}きいですか。', 'Entre el ciervo y el pequeño, ¿cuál es más grande?', 'シカくんの ほうが 大{おお}きいです。', 'El ciervo es más grande.', [
      ['子{こ}どもの ほうが 大{おお}きいです。', 'Al revés: el pequeño es el de la bufanda azul.'],
      ['シカくんは 子{こ}どもより 小{ちい}さいです。', 'Eso significa «el ciervo es más pequeño que el niño».'],
      ['シカくんより 大{おお}きいです。', 'より va con lo que sirve de comparación: 子{こ}どもより 大{おお}きいです.']])),
  scene('miyajima-dulces', 'Tres pastelitos de arce', ['t10s2', 't10s3'],
    ask('シカくんは どの お菓子{かし}が 食{た}べたいですか。', '¿Qué dulce quiere comer el ciervo?', 'いちばん 大{おお}きい お菓子{かし}です。', 'El más grande.', [
      ['いちばん 小{ちい}さい お菓子{かし}です。', '小{ちい}さい es pequeño; señala el enorme.'],
      ['お菓子{かし}は 食{た}べたくないです。', 'Eso significa «no quiere comer dulces»; se le cae la baba.'],
      ['大{おお}きい より お菓子{かし}です。', 'Para «el más…» se usa いちばん delante del adjetivo.']])),
  scene('miyajima-sueno', 'El sueño del ciervo', ['t10s3'],
    ask('シカくんは どこへ 行{い}きたいですか。', '¿Adónde quiere ir el ciervo?', '富士山{ふじさん}へ 行{い}きたいです。', 'Quiere ir al monte Fuji.', [
      ['富士山{ふじさん}へ 行{い}きたくないです。', 'Eso significa «no quiere ir»; sueña con él.'],
      ['富士山{ふじさん}へ ほしいです。', 'ほしい es para cosas; «querer hacer» es la raíz + たい.'],
      ['海{うみ}へ 行{い}きたいです。', '海{うみ} es mar; sueña con una montaña nevada.']])),
  scene('miyajima-lluvia', 'Un paraguas roto', ['t10s1'],
    ask('天気{てんき}は どうでしたか。', '¿Qué tiempo hizo?', '悪{わる}かったです。', 'Hizo malo.', [
      ['よかったです。', 'よかった es el pasado de いい, bueno; caía un chaparrón.'],
      ['悪{わる}いでした。', 'El pasado de los adjetivos い es 〜かったです: 悪{わる}かったです.'],
      ['悪{わる}くなかったです。', 'Eso significa «no hizo malo»; caía un chaparrón.']])),
  scene('miyajima-torii', 'La puerta del mar', ['t10s1', 't10s4'],
    ask('鳥居{とりい}は どうでしたか。', '¿Qué tal el torii?', '大{おお}きくて、赤{あか}かったです。', 'Era grande y rojo.', [
      ['大{おお}きいでした。', 'El pasado de los adjetivos い es 〜かったです: 大{おお}きかったです.'],
      ['小{ちい}さくて、白{しろ}かったです。', 'Eso significa «era pequeño y blanco».'],
      ['大{おお}きくなかったです。', 'Eso significa «no era grande»; el ciervo parece diminuto a su lado.']])),

  // 11 · Matsuyama, el tanuki
  scene('matsuyama-onsen', 'El tanuki en remojo', ['t11s1', 't11s2'],
    ask('タヌキくんは 何{なに}を して いますか。', '¿Qué está haciendo el tanuki?', 'おふろに 入{はい}って います。', 'Se está bañando.', [
      ['おふろに 入{はい}りて います。', 'La forma て de 入{はい}ります es 入{はい}って.'],
      ['海{うみ}で 泳{およ}いで います。', 'Eso significa «está nadando en el mar»; está en un onsen.'],
      ['ふとんで 寝{ね}て います。', 'Eso significa «está durmiendo en el futón»; está en el agua.']])),
  scene('matsuyama-leche', 'Leche después del baño', ['t11s4'],
    ask('おふろに 入{はい}ってから、何{なに}を しますか。', '¿Qué hace después de bañarse?', '牛乳{ぎゅうにゅう}を 飲{の}みます。', 'Bebe leche.', [
      ['おふろに 入{はい}ります。', 'Eso ya lo ha hecho; 〜てから es «después de».'],
      ['ビールを 飲{の}みます。', 'ビール es cerveza; la botella es de leche: 牛乳{ぎゅうにゅう}.'],
      ['牛乳{ぎゅうにゅう}を 食{た}べます。', '食{た}べます es comer; la leche se bebe: 飲{の}みます.']],
    { answers: ['ぎゅうにゅうをのみます', 'ぎゅうにゅう', 'ミルクをのみます', 'みるくをのみます'], hint: 'bebe leche' })),
  scene('matsuyama-museo', 'En el museo', ['t11s3'],
    ask('「写真{しゃしん}を 撮{と}っても いいですか。」', 'El tanuki pregunta: «¿Puedo hacer fotos?» ¿Qué contesta el guarda?', 'いいえ、撮{と}っては いけません。', 'No, está prohibido.', [
      ['はい、撮{と}っても いいです。', 'Eso significa «sí, puede»; el guarda cruza los brazos.'],
      ['はい、撮{と}って ください。', 'Eso significa «sí, haga»; el guarda cruza los brazos.'],
      ['いいえ、撮{と}っても いいです。', '撮{と}っても いいです da permiso: no encaja con いいえ.']])),
  scene('matsuyama-tranvia', 'Un sitio en el tranvía', ['t11s3'],
    ask('「ここに すわっても いいですか。」', 'El tanuki pregunta: «¿Me puedo sentar aquí?» ¿Qué contesta la gata?', 'はい、どうぞ。', 'Sí, adelante.', [
      ['いいえ、すわっては いけません。', 'Eso significa «no, está prohibido»; la gata sonríe y el sitio está libre.'],
      ['はい、すわっては いけません。', '〜ては いけません prohíbe: no encaja con はい.'],
      ['はい、すわって います。', 'Eso significa «sí, estoy sentada»; se le pide permiso.']])),
  scene('matsuyama-mandarinas', 'Mandarinas de Ehime', ['t11s2'],
    ask('タヌキくんは 何{なに}を 食{た}べて いますか。', '¿Qué está comiendo el tanuki?', 'みかんを 食{た}べて います。', 'Está comiendo mandarinas.', [
      ['みかんを 飲{の}んで います。', '飲{の}んで es beber; las mandarinas se comen.'],
      ['りんごを 食{た}べて います。', 'りんご es manzana; la cesta es de mandarinas: みかん.'],
      ['みかんを 食{た}べって います。', 'La forma て de 食{た}べます es 食{た}べて, sin っ.']],
    { answers: ['みかん', 'みかんです', 'みかんをたべています', 'みかんをたべてる'], hint: 'mandarinas' })),
  scene('matsuyama-escribir', 'El tanuki poeta', ['t11s1', 't11s2'],
    ask('タヌキくんは 何{なに}を して いますか。', '¿Qué está haciendo el tanuki?', '俳句{はいく}を 書{か}いて います。', 'Está escribiendo un haiku.', [
      ['俳句{はいく}を 書{か}って います。', 'La forma て de 書{か}きます es 書{か}いて.'],
      ['俳句{はいく}を 聞{き}いて います。', '聞{き}いて es escuchar; tiene el pincel en la mano: 書{か}いて.'],
      ['てがみを 読{よ}んで います。', '読{よ}んで es leer; tiene el pincel en la mano: 書{か}いて.']])),

  // 12 · Aso, el caballo
  scene('aso-volcan', 'El cráter', ['t12s1'],
    ask('おまわりさんは 何{なん}と 言{い}いますか。', '¿Qué dice el policía?', '入{はい}らないで ください。', 'No entre, por favor.', [
      ['入{はい}って ください。', 'Eso significa «entre, por favor»; le para con la mano.'],
      ['入{はい}っても いいです。', 'Eso significa «puede entrar»; le para con la mano.'],
      ['入{はい}らなければ なりません。', 'Eso significa «tiene que entrar».']])),
  scene('aso-medicina', 'La medicina', ['t12s1'],
    ask('ウマくんは 何{なに}を しなければ なりませんか。', '¿Qué tiene que hacer el caballo?', '薬{くすり}を 飲{の}まなければ なりません。', 'Tiene que tomarse la medicina.', [
      ['薬{くすり}を 食{た}べなければ なりません。', 'En japonés la medicina se bebe: 飲{の}みます.'],
      ['薬{くすり}を 飲{の}まないで ください。', 'Eso significa «no tome la medicina»; el médico se la está dando.'],
      ['学校{がっこう}へ 行{い}かなければ なりません。', 'Eso significa «tiene que ir a la escuela»; está en la cama.']])),
  scene('aso-nadar', 'Un baño en el lago', ['t12s2'],
    ask('ウマくんは 泳{およ}ぐ ことが できますか。', '¿El caballo sabe nadar?', 'はい、できます。', 'Sí, sabe.', [
      ['いいえ、できません。', 'Eso significa «no, no sabe»; nada tan contento.'],
      ['はい、泳{およ}ぎ ことが できます。', 'Delante de ことが できます va la forma diccionario: 泳{およ}ぐ.'],
      ['はい、泳{およ}がないで ください。', 'Eso significa «no nade, por favor».']],
    { answers: ['はい、できます', 'はいできます', 'できます', 'はい、およぐことができます', 'はいおよぐことができます', 'およぐことができます'], hint: 'sí, sabe' })),
  scene('aso-piano', 'El caballo pianista', ['t12s2'],
    ask('ウマくんは 何{なに}を する ことが できますか。', '¿Qué sabe hacer el caballo?', 'ピアノを ひく ことが できます。', 'Sabe tocar el piano.', [
      ['ピアノを ひいて ことが できます。', 'Delante de ことが できます va la forma diccionario: ひく.'],
      ['ギターを ひく ことが できます。', 'ギター es guitarra; está sentado al piano.'],
      ['ピアノを ひく ことが できません。', 'できません es «no sabe»; está tocando.']])),
  scene('aso-manos', 'Manos limpias', ['t12s3'],
    ask('ウマくんは 食{た}べる まえに、何{なに}を しますか。', '¿Qué hace el caballo antes de comer?', '手{て}を 洗{あら}います。', 'Se lava las manos.', [
      ['歯{は}を みがきます。', 'Eso significa «se cepilla los dientes»; tiene jabón en las manos: 手{て}.'],
      ['手{て}を 洗{あら}いません。', 'Eso significa «no se lava las manos».'],
      ['手{て}を 食{た}べます。', 'Eso significa «se come las manos».']],
    { answers: ['てをあらいます'], hint: 'se lava las manos' })),
  scene('aso-dientes', 'Antes de dormir', ['t12s3'],
    ask('ウマくんは 寝{ね}る まえに、何{なに}を しますか。', '¿Qué hace el caballo antes de acostarse?', '歯{は}を みがきます。', 'Se cepilla los dientes.', [
      ['手{て}を 洗{あら}います。', 'Eso significa «se lava las manos»; tiene un cepillo de dientes.'],
      ['カレーを 食{た}べます。', 'Eso significa «come curry»; tiene un cepillo de dientes.'],
      ['ピアノを ひきます。', 'Eso significa «toca el piano»; tiene un cepillo de dientes.']],
    { answers: ['はをみがきます'], hint: 'se cepilla los dientes' })),
  scene('aso-estirar', 'Calentamiento', ['t12s3'],
    ask('ウマくんは 走{はし}る まえに、何{なに}を しますか。', '¿Qué hace el caballo antes de correr?', '体操{たいそう}を します。', 'Hace estiramientos.', [
      ['ピアノを ひきます。', 'Eso significa «toca el piano»; se toca las puntas de los pies.'],
      ['シャワーを 浴{あ}びます。', 'Eso significa «se ducha»; se toca las puntas de los pies.'],
      ['薬{くすり}を 飲{の}みます。', 'Eso significa «toma la medicina»; se toca las puntas de los pies.']])),

  // 13 · Okinawa, la tortuga
  scene('okinawa-mar', 'Entre corales', ['t13s1'],
    ask('カメくんは 海{うみ}で 泳{およ}いだ ことが ありますか。', '¿La tortuga ha nadado alguna vez en el mar?', 'はい、何度{なんど}も あります。', 'Sí, muchas veces.', [
      ['いいえ、一度{いちど}も ありません。', 'Eso significa «no, ninguna vez»; está entre corales.'],
      ['はい、一度{いちど}も ありません。', '一度{いちど}も ありません es «ninguna vez»: no encaja con はい.'],
      ['はい、泳{およ}いで ください。', 'Eso significa «sí, nade, por favor».']])),
  scene('okinawa-cumbre', 'En lo más alto', ['t13s1'],
    ask('カメくんは 高{たか}い 山{やま}に 登{のぼ}った ことが ありますか。', '¿La tortuga ha subido alguna vez a una montaña alta?', 'はい、登{のぼ}った ことが あります。', 'Sí, ha subido.', [
      ['はい、登{のぼ}って ことが あります。', 'Delante de ことが あります va la forma た: 登{のぼ}った.'],
      ['いいえ、登{のぼ}った ことが ありません。', 'Eso significa «no, nunca»; ahí está, con su bandera.'],
      ['はい、登{のぼ}った ことが います。', 'La experiencia se dice con あります, no con います.']])),
  scene('okinawa-caja', 'La caja misteriosa', ['t13s3'],
    ask('はこを 開{あ}けて、カメくんは どう なりましたか。', 'Abrió la caja. ¿Qué le pasó a la tortuga?', 'おじいさんに なりました。', 'Se convirtió en un anciano.', [
      ['おじいさんく なりました。', '〜く なります es para adjetivos い; un nombre lleva に.'],
      ['子{こ}どもに なりました。', 'Eso significa «se convirtió en niño»; le ha salido barba blanca.'],
      ['若{わか}く なりました。', '若{わか}い es joven; le ha salido barba blanca.']])),
  scene('okinawa-fuerte', 'Antes y ahora', ['t13s3'],
    ask('カメくんは 小{ちい}さかったです。今{いま}は？', 'La tortuga era pequeña, como en la foto. ¿Y ahora?', '大{おお}きく なりました。', 'Se ha hecho grande.', [
      ['大{おお}きいに なりました。', 'Los adjetivos い cambian い por く: 大{おお}きく なりました.'],
      ['小{ちい}さく なりました。', 'Eso significa «se ha hecho pequeña».'],
      ['大{おお}きく なりませんでした。', 'Eso significa «no se hizo grande».']],
    { answers: ['おおきくなりました', 'つよくなりました', 'おおきくなった', 'つよくなった'], hint: 'se ha hecho grande' })),
  scene('okinawa-castillo', '¿Qué es esto?', ['t13s4'],
    ask('友{とも}だち：「ねえ、これ、何{なに}？」', 'Un amigo te pregunta en estilo informal: «Oye, ¿esto qué es?»', 'お城{しろ}だよ。', 'Es un castillo.', [
      ['お城{しろ}だです。', 'だ y です no van juntos: informal, お城{しろ}だ; formal, お城{しろ}です.'],
      ['お城{しろ}くないよ。', 'お城{しろ} es un nombre: en negativo sería お城{しろ}じゃ ないよ.'],
      ['学校{がっこう}だよ。', '学校{がっこう} es escuela; es un castillo: お城{しろ}.']])),
  scene('okinawa-hielo', 'Hielo de colores', ['t13s4'],
    ask('友{とも}だち：「何{なに}、食{た}べる？」', 'Un amigo te pregunta en estilo informal: «¿Qué vas a comer?»', 'かき氷{ごおり}、食{た}べる。', 'Un kakigōri, hielo con siropes.', [
      ['かき氷{ごおり}、食{た}べるです。', 'La forma diccionario va sin です: 食{た}べる o 食{た}べます.'],
      ['かき氷{ごおり}、食{た}べない。', 'Eso significa «no como kakigōri»; mira con qué ganas se lo come.'],
      ['かき氷{ごおり}、読{よ}む。', '読{よ}む es leer; se come: 食{た}べる.']])),
  scene('okinawa-hamaca', 'La hamaca', ['t13s2'],
    ask('カメくんは 休{やす}みの 日{ひ}に 何{なに}を しますか。', '¿Qué hace la tortuga en su día libre?', '本{ほん}を 読{よ}んだり、寝{ね}たり します。', 'Lee, duerme y cosas así.', [
      ['本{ほん}を 読{よ}みたり、寝{ね}たり します。', 'たり va con la forma た: 読{よ}んだり.'],
      ['スキーを したり、走{はし}ったり します。', 'Eso significa «esquía, corre…»; está tumbada con un libro.'],
      ['本{ほん}を 読{よ}んだり、寝{ね}たり です。', 'La lista de たり termina en します, no en です.']])),
  scene('okinawa-baile', 'Noche de fiesta', ['t13s2'],
    ask('カメくんは お祭{まつ}りで 何{なに}を しましたか。', '¿Qué hizo la tortuga en la fiesta?', '踊{おど}ったり、歌{うた}ったり しました。', 'Bailó, cantó y cosas así.', [
      ['踊{おど}りたり、歌{うた}いたり しました。', 'たり va con la forma た: 踊{おど}ったり, 歌{うた}ったり.'],
      ['勉強{べんきょう}したり、寝{ね}たり しました。', 'Eso significa «estudió, durmió…»; está bailando con un tambor.'],
      ['踊{おど}ったり、歌{うた}ったり ありました。', 'La lista de たり termina en しました, no en ありました.']])),
]

const order = (id: string, subs: string[], steps: [string, string, string, string], jp: string, es: string) => ({ id: `sx-${id}`, subs, steps, jp, es })

/** Secuencias: el texto cuenta las cuatro viñetas en orden */
export const ZONE_TEXTS: { id: string; subs: string[]; jp: string; es: string; steps: string[] }[] = [
  order('edo-dia', ['t01s4', 't01s2'], ['edo-saludo', 'edo-escuela', 'edo-noche', 'edo-dormir'],
    '朝{あさ}です。「おはようございます。」ネコくんは 学生{がくせい}です。友{とも}だちも 学生{がくせい}です。夜{よる}です。「こんばんは。」そして、「おやすみなさい。」',
    'Es por la mañana: «Buenos días». El gato es estudiante. Su amigo también. Es de noche: «Buenas noches». Y, al acostarse, «que descanses».'),
  order('edo-gente', ['t01s1', 't01s3'], ['edo-estudiante', 'edo-profesor', 'edo-medica', 'edo-sushi'],
    'ネコくんは 学生{がくせい}です。おじいさんは 先生{せんせい}です。シロさんは 医者{いしゃ}です。クロさんは 医者{いしゃ}じゃ ありません。料理{りょうり}が できます。',
    'El gato es estudiante. El abuelo es profesor. Shiro es médica. Kuro no es médico: sabe cocinar.'),
  order('edo-amigos', ['t01s2', 't01s3'], ['edo-turista', 'edo-escuela', 'edo-medica', 'edo-profesor'],
    'ウサギさんは スペイン人{じん}です。ネコくんと 友{とも}だちは 学生{がくせい}です。シロさんは 医者{いしゃ}です。おじいさんは 先生{せんせい}です。',
    'El conejo es español. El gato y su amigo son estudiantes. Shiro es médica. El abuelo es profesor.'),

  order('nikko-cosas', ['t02s1', 't02s3'], ['nikko-paraguas', 'nikko-libro', 'nikko-bolso', 'nikko-torii'],
    'これは サルくんの かさです。それは ウサギさんの 本{ほん}です。かばんも ウサギさんのです。あれは 鳥居{とりい}です。',
    'Este es el paraguas del mono. Ese es el libro del conejo. El bolso también es del conejo. Aquello es un torii.'),
  order('nikko-lugares', ['t02s2'], ['nikko-templo', 'nikko-clase', 'nikko-mapa', 'nikko-cascada'],
    'ここは 日光{にっこう}の 神社{じんじゃ}です。そこは 教室{きょうしつ}です。「すみません、ここは どこですか。」あそこは 滝{たき}です。',
    'Esto es un santuario de Nikkō. Eso es el aula. «Perdone, ¿dónde estamos?» Allí hay una cascada.'),
  order('nikko-paseo', ['t02s1', 't02s2'], ['nikko-torii', 'nikko-templo', 'nikko-tres', 'nikko-cascada'],
    'あれは 鳥居{とりい}です。ここは 日光{にっこう}の 神社{じんじゃ}です。これは 三匹{さんびき}の サルです。そして、あそこは 滝{たき}です。',
    'Aquello es un torii. Aquí está el santuario de Nikkō. Estos son los tres monos. Y allí hay una cascada.'),

  order('akita-familia', ['t03s1'], ['akita-abuela', 'akita-abuelo', 'akita-padre', 'akita-madre'],
    'イヌくんの 家族{かぞく}です。おばあさんです。それから、おじいさんです。お父{とう}さんです。そして、お母{かあ}さんです。',
    'Es la familia del perro. Su abuela. Luego, su abuelo. Su padre. Y su madre.'),
  order('akita-invierno', ['t03s2', 't03s3'], ['akita-casa', 'akita-nieve', 'akita-tarta', 'akita-cena'],
    'イヌくんは 秋田{あきた}に すんで います。妹{いもうと}と 外{そと}で 遊{あそ}びます。今日{きょう}で 五{ご}さいです。夜{よる}、四人{よにん}で ごはんを 食{た}べます。',
    'El perro vive en Akita. Juega fuera con su hermana pequeña. Hoy cumple cinco años. Por la noche cenan los cuatro.'),
  order('akita-casa', ['t03s1', 't03s2'], ['akita-familia', 'akita-padre', 'akita-madre', 'akita-abuela'],
    'イヌくんの 家族{かぞく}は 四人{よにん}です。お父{とう}さんは 外{そと}です。お母{かあ}さんは 料理{りょうり}が 上手{じょうず}です。おばあさんは 八十{はちじゅっ}さいです。',
    'En la familia del perro son cuatro. Su padre está fuera. A su madre se le da bien cocinar. Su abuela tiene ochenta años.'),

  order('hokkaido-dia', ['t04s2', 't04s3', 't04s4'], ['hokkaido-correr', 'hokkaido-leche', 'hokkaido-libro', 'hokkaido-tele'],
    'クマくんは 毎朝{まいあさ} 公園{こうえん}で 走{はし}ります。それから、牛乳{ぎゅうにゅう}を 飲{の}みます。図書館{としょかん}で 本{ほん}を 読{よ}みます。夜{よる}、家{いえ}で テレビを 見{み}ます。',
    'El oso corre en el parque todas las mañanas. Luego bebe leche. Lee en la biblioteca. Por la noche ve la tele en casa.'),
  order('hokkaido-gustos', ['t04s1'], ['hokkaido-salmon', 'hokkaido-verdura', 'hokkaido-esqui', 'hokkaido-ramen'],
    'クマくんは 魚{さかな}が 大好{だいす}きです。でも、野菜{やさい}が きらいです。スキーが 上手{じょうず}です。そして、ラーメンも 好{す}きです。',
    'Al oso le encanta el pescado. Pero no le gusta la verdura. Se le da bien esquiar. Y también le gusta el ramen.'),
  order('hokkaido-compras', ['t04s2', 't04s3'], ['hokkaido-cangrejo', 'hokkaido-ramen', 'hokkaido-tele', 'hokkaido-libro'],
    'クマくんは 市場{いちば}で かにを 買{か}います。店{みせ}で ラーメンを 食{た}べます。家{いえ}で テレビを 見{み}ます。それから、図書館{としょかん}で 本{ほん}を 読{よ}みます。',
    'El oso compra un cangrejo en el mercado. Come ramen en un restaurante. Ve la tele en casa. Luego lee en la biblioteca.'),

  order('shirakawa-dia', ['t06s1', 't06s2', 't06s3'], ['shirakawa-despertar', 'shirakawa-desayuno', 'shirakawa-arroz', 'shirakawa-dormir'],
    'ウシさんは 六時{ろくじ}に 起{お}きました。朝{あさ}ごはんを 食{た}べました。八時{はちじ}から 五時{ごじ}まで 田{た}んぼで 働{はたら}きました。九時{くじ}に 寝{ね}ました。',
    'La vaca se levantó a las seis. Desayunó. Trabajó en el arrozal de ocho a cinco. Se acostó a las nueve.'),
  order('shirakawa-tarde', ['t06s2', 't06s3'], ['shirakawa-arroz', 'shirakawa-onigiri', 'shirakawa-estudiar', 'shirakawa-bano'],
    'ウシさんは 朝{あさ} 田{た}んぼで 働{はたら}きました。昼{ひる}、おにぎりを 食{た}べました。六時{ろくじ}から 七時{しちじ}まで 勉強{べんきょう}しました。それから、おふろに 入{はい}りました。',
    'Por la mañana la vaca trabajó en el arrozal. A mediodía comió un onigiri. Estudió de seis a siete. Luego se dio un baño.'),
  order('shirakawa-enero', ['t06s4', 't06s2'], ['shirakawa-despertar', 'shirakawa-bus', 'shirakawa-nieve', 'shirakawa-bano'],
    '一月一日{いちがつついたち}です。ウシさんは 六時{ろくじ}に 起{お}きました。でも、バスに 乗{の}りませんでした。夜{よる}、雪{ゆき}で 遊{あそ}びました。それから、おふろに 入{はい}りました。',
    'Es uno de enero. La vaca se levantó a las seis. Pero no subió al autobús. Por la noche jugó con la nieve. Luego se dio un baño.'),

  order('kioto-cita', ['t07s2', 't07s3'], ['kioto-entradas', 'kioto-te', 'kioto-dulces', 'kioto-fuegos'],
    '「いっしょに 行{い}きませんか。」「ええ、行{い}きましょう。」二人{ふたり}は お茶{ちゃ}を 飲{の}みました。キツネくんは お菓子{かし}を 買{か}いに 行{い}きました。夜{よる}、花火{はなび}を 見{み}に 行{い}きました。',
    '«¿Vienes conmigo?» «Sí, vamos». Los dos tomaron un té. El zorro fue a comprar dulces. Por la noche fueron a ver los fuegos artificiales.'),
  order('kioto-aficiones', ['t07s1'], ['kioto-guitarra', 'kioto-pintar', 'kioto-foto', 'kioto-bici'],
    'キツネくんの 趣味{しゅみ}は 音楽{おんがく}です。絵{え}も 上手{じょうず}です。写真{しゃしん}も 好{す}きです。そして、自転車{じてんしゃ}も できます。',
    'La afición del zorro es la música. También pinta bien. Le gusta la fotografía. Y sabe montar en bicicleta.'),
  order('kioto-fiesta', ['t07s3', 't07s4'], ['kioto-foto', 'kioto-dulces', 'kioto-fiesta', 'kioto-fuegos'],
    'キツネくんは 写真{しゃしん}を 撮{と}りに 行{い}きました。それから、お菓子{かし}を 買{か}いに 行{い}きました。町{まち}で お祭{まつ}りが ありました。夜{よる}、川{かわ}で 花火大会{はなびたいかい}が ありました。',
    'El zorro fue a hacer fotos. Luego fue a comprar dulces. En la ciudad hubo una fiesta. Por la noche, en el río, hubo un festival de fuegos artificiales.'),

  order('kumano-viaje', ['t08s1', 't08s2'], ['kumano-tren', 'kumano-bus', 'kumano-escalera', 'kumano-cascada'],
    'カラスくんは 電車{でんしゃ}で 熊野{くまの}へ 来{き}ました。それから、バスで 山{やま}へ 行{い}きました。神社{じんじゃ}まで 歩{ある}いて 行{い}きました。大{おお}きい 滝{たき}を 見{み}ました。',
    'El cuervo vino a Kumano en tren. Luego fue a la montaña en autobús. Subió al santuario andando. Vio una gran cascada.'),
  order('kumano-vuelta', ['t08s1', 't08s2', 't08s3'], ['kumano-bici', 'kumano-correos', 'kumano-cascada', 'kumano-casa'],
    'カラスくんは ひよこと 自転車{じてんしゃ}で 行{い}きました。病院{びょういん}の となりの 郵便局{ゆうびんきょく}へ 行{い}きました。それから、滝{たき}を 見{み}ました。夜{よる}、家{いえ}へ 帰{かえ}りました。',
    'El cuervo salió en bicicleta con el pollito. Fue a la oficina de correos, al lado del hospital. Luego vio la cascada. Por la noche volvió a casa.'),
  order('kumano-semana', ['t08s4', 't08s1'], ['kumano-enfermo', 'kumano-lluvia', 'kumano-bus', 'kumano-cascada'],
    '月曜日{げつようび}は 病気{びょうき}でしたから、休{やす}みました。火曜日{かようび}は 雨{あめ}でしたから、家{いえ}に いました。水曜日{すいようび}は バスで 行{い}きました。そして、滝{たき}を 見{み}ました。',
    'El lunes descansó porque estaba enfermo. El martes se quedó en casa porque llovía. El miércoles salió en autobús. Y vio la cascada.'),

  order('osaka-puesto', ['t09s1', 't09s3'], ['osaka-takoyaki', 'osaka-pagar', 'osaka-guitarra', 'osaka-noche'],
    'タコくんは たこ焼{や}きを 作{つく}ります。「たこ焼{や}きを ください。」「五百円{ごひゃくえん}です。」タコくんは ギターが ほしいです。夜{よる}、川{かわ}で たこ焼{や}きを 食{た}べます。',
    'El pulpo hace takoyaki. «Deme takoyaki, por favor». «Son quinientos yenes». El pulpo quiere una guitarra. Por la noche come takoyaki en el río.'),
  order('osaka-regalos', ['t09s4', 't09s1'], ['osaka-regalo', 'osaka-flores', 'osaka-sombrero', 'osaka-noche'],
    'タコくんは ネコさんに プレゼントを あげました。そして、ネコさんに 花{はな}を もらいました。それから、店{みせ}で ぼうしを 見{み}ました。とても 高{たか}いです。夜{よる}、たこ焼{や}きを 食{た}べました。',
    'El pulpo le dio un regalo a la gata. Y recibió flores de ella. Luego vio un sombrero en una tienda. Es muy caro. Por la noche comió takoyaki.'),
  order('osaka-compras', ['t09s2', 't09s3'], ['osaka-manzanas', 'osaka-botellas', 'osaka-guitarra', 'osaka-sombrero'],
    'タコくんは りんごを 三{みっ}つ 買{か}いました。それから、ジュースを 二本{にほん} 買{か}いました。ギターも ほしいです。でも、お金{かね}が ありませんから、ぼうしも ギターも 買{か}いません。',
    'El pulpo compró tres manzanas. Luego compró dos botellas de zumo. También quiere una guitarra. Pero, como no tiene dinero, no compra ni el sombrero ni la guitarra.'),

  order('miyajima-viaje', ['t10s4', 't10s1'], ['miyajima-barco', 'miyajima-torii', 'miyajima-montana', 'miyajima-dormir'],
    'シカくんは 船{ふね}で 宮島{みやじま}へ 行{い}きました。大{おお}きい 鳥居{とりい}を 見{み}ました。それから、山{やま}に 登{のぼ}りました。でも、とても 暑{あつ}かったです。ですから、早{はや}く 寝{ね}ました。',
    'El ciervo fue a Miyajima en barco. Vio el gran torii. Luego subió al monte. Pero hacía mucho calor. Por eso se acostó pronto.'),
  order('miyajima-lluvia', ['t10s1', 't10s4', 't10s3'], ['miyajima-lluvia', 'miyajima-dulces', 'miyajima-sueno', 'miyajima-foto'],
    '朝{あさ}は 天気{てんき}が 悪{わる}かったです。でも、お菓子{かし}は おいしかったです。それから、部屋{へや}で 休{やす}みました。富士山{ふじさん}へも 行{い}きたいです。夕方{ゆうがた}、写真{しゃしん}を 撮{と}りました。',
    'Por la mañana hizo mal tiempo. Pero los dulces estaban ricos. Luego descansó en la habitación. También quiere ir al monte Fuji. Al atardecer hizo una foto.'),
  order('miyajima-comparar', ['t10s2', 't10s3'], ['miyajima-cria', 'miyajima-torii', 'miyajima-dulces', 'miyajima-sueno'],
    'シカくんは 子{こ}どもより 大{おお}きいです。でも、鳥居{とりい}の ほうが 大{おお}きいです。シカくんは いちばん 大{おお}きい お菓子{かし}を 食{た}べたいです。そして、富士山{ふじさん}へ 行{い}きたいです。',
    'El ciervo es más grande que el pequeño. Pero el torii es más grande. El ciervo quiere comerse el dulce más grande. Y quiere ir al monte Fuji.'),

  order('matsuyama-onsen', ['t11s1', 't11s4'], ['matsuyama-entrada', 'matsuyama-onsen', 'matsuyama-leche', 'matsuyama-dormir'],
    'タヌキくんは 温泉{おんせん}へ 行{い}って、おふろに 入{はい}りました。おふろに 入{はい}ってから、牛乳{ぎゅうにゅう}を 飲{の}みました。それから、部屋{へや}へ 帰{かえ}って、寝{ね}ました。',
    'El tanuki fue al onsen y se bañó. Después de bañarse, bebió leche. Luego volvió a su habitación y se durmió.'),
  order('matsuyama-dia', ['t11s1', 't11s2', 't11s4'], ['matsuyama-tranvia', 'matsuyama-castillo', 'matsuyama-mandarinas', 'matsuyama-escribir'],
    'タヌキくんは 電車{でんしゃ}に 乗{の}って、お城{しろ}へ 行{い}きました。部屋{へや}へ 帰{かえ}ってから、みかんを 食{た}べました。今{いま} 俳句{はいく}を 書{か}いて います。',
    'El tanuki tomó el tranvía y fue al castillo. Después de volver a su habitación, comió mandarinas. Ahora está escribiendo un haiku.'),
  order('matsuyama-normas', ['t11s3', 't11s4'], ['matsuyama-tranvia', 'matsuyama-museo', 'matsuyama-onsen', 'matsuyama-leche'],
    '「ここに すわっても いいですか。」「はい、どうぞ。」美術館{びじゅつかん}で 写真{しゃしん}を 撮{と}っては いけません。タヌキくんは おふろに 入{はい}ってから、牛乳{ぎゅうにゅう}を 飲{の}みました。',
    '«¿Me puedo sentar aquí?» «Sí, adelante». En el museo no se pueden hacer fotos. Después de bañarse, el tanuki bebió leche.'),

  order('aso-rutina', ['t12s3'], ['aso-estirar', 'aso-manos', 'aso-curry', 'aso-dientes'],
    'ウマくんは 走{はし}る まえに、体操{たいそう}を しました。食{た}べる まえに、手{て}を 洗{あら}いました。それから、カレーを 食{た}べました。寝{ね}る まえに、歯{は}を みがきました。',
    'Antes de correr, el caballo hizo estiramientos. Antes de comer, se lavó las manos. Luego comió curry. Antes de acostarse, se cepilló los dientes.'),
  order('aso-sabe', ['t12s2'], ['aso-nadar', 'aso-arco', 'aso-piano', 'aso-medicina'],
    'ウマくんは 泳{およ}ぐ ことが できます。弓{ゆみ}を 使{つか}う ことが できます。ピアノを ひく ことも できます。でも、薬{くすり}を 飲{の}む ことが できません。',
    'El caballo sabe nadar. Sabe usar el arco. También sabe tocar el piano. Pero no es capaz de tomarse la medicina.'),
  order('aso-normas', ['t12s1', 't12s3'], ['aso-volcan', 'aso-nadar', 'aso-medicina', 'aso-dientes'],
    '「ここに 入{はい}らないで ください。」ウマくんは 泳{およ}ぎに 行{い}きました。でも、かぜを ひきました。薬{くすり}を 飲{の}まなければ なりません。寝{ね}る まえに、歯{は}を みがきます。',
    '«No entre aquí, por favor». El caballo se fue a nadar. Pero se resfrió. Tiene que tomarse la medicina. Antes de acostarse, se cepilla los dientes.'),

  order('okinawa-caja', ['t13s3', 't13s1'], ['okinawa-mar', 'okinawa-castillo', 'okinawa-baile', 'okinawa-caja'],
    'カメくんは 海{うみ}で 泳{およ}ぎました。そして、赤{あか}い お城{しろ}を 見{み}ました。夜{よる} 暗{くら}く なってから、踊{おど}りました。でも、はこを 開{あ}けて、おじいさんに なりました。',
    'La tortuga nadó en el mar. Y vio un castillo rojo. Cuando se hizo de noche, bailó. Pero abrió la caja y se convirtió en un anciano.'),
  order('okinawa-vacaciones', ['t13s2'], ['okinawa-sanshin', 'okinawa-hielo', 'okinawa-baile', 'okinawa-hamaca'],
    'カメくんは 三線{さんしん}を ひいたり、かき氷{ごおり}を 食{た}べたり しました。それから、お祭{まつ}りで 踊{おど}ったり、本{ほん}を 読{よ}んだり しました。',
    'La tortuga tocó el sanshin, comió kakigōri… Luego bailó en la fiesta, leyó un libro…'),
  order('okinawa-diario', ['t13s1', 't13s3', 't13s4'], ['okinawa-cumbre', 'okinawa-fuerte', 'okinawa-hielo', 'okinawa-hamaca'],
    'カメくんは 高{たか}い 山{やま}に 登{のぼ}った ことが ある。とても 強{つよ}く なった。今日{きょう}は かき氷{ごおり}を 食{た}べた。夕方{ゆうがた}、本{ほん}を 読{よ}む。',
    'La tortuga ha subido a una montaña alta. Se ha hecho muy fuerte. Hoy ha comido kakigōri. Al atardecer lee un libro.'),
]
