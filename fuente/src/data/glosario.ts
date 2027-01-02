/**
 * Palabras que aparecen en frases pero no están en el vocabulario por categorías. Sirven para
 * reconocerlas al marcarlas. Si una se añade luego a vocab.ts, gana la de vocab.ts.
 * Formato: japonés|español. Verbos en forma ます y adjetivos い en su forma base: se conjugan solos.
 */
const SRC = `
は|partícula: tema de la frase
あいさつ|saludo
こたつ|mesa baja con estufa debajo
かたつむり|caracol
いらっしゃる|estar, ir, venir (respetuoso)
もののけ|espíritu, aparición
あけまして おめでとうございます|¡feliz año nuevo!
が|partícula: sujeto
を|partícula: objeto directo
に|partícula: momento, destino o lugar
で|partícula: lugar de la acción o medio
へ|partícula: hacia
と|partícula: con; y
も|partícula: también
の|partícula: de (posesión)
や|partícula: y (entre otros)
か|partícula: pregunta; o
ね|partícula: ¿verdad?
よ|partícula: énfasis, información nueva
な|une adjetivos な con el nombre; prohibición
から|desde; porque
まで|hasta
までに|antes de (plazo)
より|que (al comparar)
だけ|solo
しか|solo (con negativo)
など|etcétera
ので|porque; como
のに|aunque; a pesar de
けど|pero
けれども|pero
し|y además (enumera razones)
ん|explicación (〜んです)
くらい|aproximadamente; más o menos
ぐらい|aproximadamente; más o menos
ごろ|sobre (una hora)
ずつ|de … en …
です|ser; estar
でしょう|probablemente
だろう|probablemente (informal)
なら|si se trata de…
かもしれません|quizá; puede que
かも しれません|quizá; puede que
かどうか|si… o no
か どうか|si… o no
そう|así; parece que
よう|parece que; para que
によって|por (autor); según
ように|para que; como
つもり|intención
こと|cosa; hecho
もの|cosa (objeto)
物{もの}|cosa (objeto)
とき|cuando; momento
時{とき}|cuando; momento
ところ|lugar; momento
ほう|lado; opción (al comparar)
まま|tal como está
とおり|tal como
どおり|tal como
ため|para; por causa de
ために|para; por causa de
間{あいだ}|entre; durante
あと|después
後{あと}|después
まえ|antes; delante
さん|señor/a
ちゃん|sufijo cariñoso
くん|sufijo para chicos
君{くん}|sufijo para chicos
様{さま}|señor/a (muy formal)
人{じん}|persona de… (nacionalidad)
人{ひと}|persona
方{かた}|persona (formal); manera de
たち|plural de personas
お|prefijo de cortesía
ご|prefijo de cortesía
これ|esto
それ|eso
あれ|aquello
この|este/a
その|ese/a
あの|aquel/la; oiga…
どの|cuál (de varios)
どれ|cuál (de tres o más)
ここ|aquí
そこ|ahí
あそこ|allí
どこ|dónde
こちら|por aquí; esta persona (formal)
そちら|por ahí (formal)
あちら|por allí (formal)
どちら|dónde (formal); cuál de los dos
こんな|como este
そんな|como ese
あんな|como aquel
どんな|qué tipo de
こう|así, de esta manera
どう|cómo
どうやって|de qué manera
どうして|por qué
なぜ|por qué
何{なに}|qué
何{なん}|qué
だれ|quién
誰{だれ}|quién
どなた|quién (formal)
いつ|cuándo
いくら|cuánto cuesta
いくつ|cuántos
どのくらい|cuánto (tiempo, distancia)
どのように|de qué modo
何人{なんにん}|cuántas personas
何時{なんじ}|qué hora
何分{なんぷん}|cuántos minutos
何歳{なんさい}|cuántos años (edad)
何月{なんがつ}|qué mes
何日{なんにち}|qué día
何曜日{なんようび}|qué día de la semana
何枚{なんまい}|cuántos (cosas planas)
何本{なんぼん}|cuántos (cosas alargadas)
何回{なんかい}|cuántas veces
何{なに}か|algo
何{なに}も|nada (con negativo)
だれか|alguien
だれも|nadie (con negativo)
どこか|algún lugar
どこも|en ningún sitio (con negativo)
どこへも|a ningún sitio (con negativo)
はい|sí
いいえ|no
ええ|sí (conversación)
うん|sí (informal)
ううん|no (informal)
ください|por favor, deme
下{くだ}さい|por favor, deme
ちょっと|un poco
少{すこ}し|un poco
たくさん|mucho; muchos
とても|muy
あまり|no mucho (con negativo)
ぜんぜん|nada en absoluto (con negativo)
全然{ぜんぜん}|nada en absoluto (con negativo)
ぜんぶ|todo
全部{ぜんぶ}|todo
ぜんぶで|en total
全部{ぜんぶ}で|en total
よく|a menudo; bien
ときどき|a veces
時々{ときどき}|a veces
いつも|siempre
たいてい|normalmente
もう|ya; más
まだ|todavía
また|otra vez
もっと|más
いちばん|el más; el primero
一番{いちばん}|el más; el primero
すぐ|enseguida
すぐに|enseguida
ゆっくり|despacio; con calma
まっすぐ|todo recto
ちょうど|justo, exactamente
だいたい|más o menos
やっと|por fin
きっと|seguro que
たぶん|probablemente
多分{たぶん}|probablemente
もちろん|por supuesto
ほんとうに|de verdad
本当{ほんとう}に|de verdad
本当{ほんとう}|verdad
ほんとう|verdad
ぜひ|sin falta
はじめて|por primera vez
初{はじ}めて|por primera vez
いっしょに|juntos
一緒{いっしょ}に|juntos
いっしょ|juntos
一緒{いっしょ}|juntos
一人{ひとり}で|solo (sin nadie)
自分{じぶん}で|uno mismo
自分{じぶん}|uno mismo
みんな|todos
皆{みな}さん|todos ustedes
そのまま|tal cual está
もし|si (condición)
なるべく|en lo posible
必{かなら}ず|sin falta
一度{いちど}|una vez
一度{いちど}も|ni una vez
もう 一度{いちど}|una vez más
でも|pero
しかし|sin embargo
そして|y (entre frases)
それから|y después
それで|por eso
だから|por eso
ですから|por eso
じゃ|entonces; bueno
では|entonces; bien
へえ|¡anda! (sorpresa)
なります|volverse; hacerse; llegar a ser
くれます|dar (a mí)
くださいます|dar (a mí, con respeto)
いただきます|recibir (humilde); que aproveche
やります|hacer; dar (a plantas o animales)
しまいます|terminar del todo; guardar
おきます|dejar puesto; hacer con antelación
置{お}きます|poner; dejar
みます|probar a hacer
できます|poder; saber hacer
ちがいます|ser distinto; no ser así
分{わ}かります|entender
いけません|no se puede; no está permitido
違{ちが}います|ser distinto; no ser así
作{つく}ります|hacer; preparar
降{ふ}ります|llover; nevar
降{お}ります|bajarse
降{お}ろします|bajar algo; sacar (dinero)
乗{の}ります|subirse (a un transporte)
乗{の}り換{か}えます|hacer transbordo
思{おも}います|creer; pensar
考{かんが}えます|reflexionar; pensar
言{い}います|decir
申{もう}します|llamarse; decir (humilde)
申{もう}し上{あ}げます|decir (muy humilde)
おっしゃいます|decir (con respeto)
いらっしゃいます|ir, venir, estar (con respeto)
召{め}し上{あ}がります|comer, beber (con respeto)
なさいます|hacer (con respeto)
ご覧{らん}になります|ver (con respeto)
拝見{はいけん}します|ver (humilde)
伺{うかが}います|visitar; preguntar (humilde)
参{まい}ります|ir, venir (humilde)
おります|estar (humilde)
いたします|hacer (humilde)
存{ぞん}じます|saber (humilde)
願{ねが}います|pedir; desear
手伝{てつだ}います|ayudar
撮{と}ります|sacar (fotos)
取{と}ります|coger; tomar
引{ひ}きます|tirar de; pillar (un resfriado)
引{ひ}っ越{こ}します|mudarse
引{ひ}っ越{こ}し|mudanza
弾{ひ}きます|tocar (un instrumento)
直{なお}します|corregir; arreglar
治{なお}ります|curarse
出{で}ます|salir
出{だ}します|sacar; entregar
出{で}かけます|salir (de casa)
入{はい}ります|entrar
入{い}れます|meter; poner dentro
止{と}まります|pararse
止{と}めます|parar algo
始{はじ}まります|empezar
始{はじ}めます|empezar algo
終{お}わります|terminar
開{あ}けます|abrir
開{あ}きます|abrirse
開{ひら}きます|abrir; celebrarse
閉{し}めます|cerrar
閉{し}まります|cerrarse
つけます|encender; ponerse; añadir
付{つ}けます|encender; ponerse; añadir
気{き}を つけます|tener cuidado
消{け}します|apagar; borrar
消{き}えます|apagarse; desaparecer
立{た}ちます|ponerse de pie
座{すわ}ります|sentarse
着{き}ます|ponerse; llevar (ropa)
着{つ}きます|llegar
脱{ぬ}ぎます|quitarse (ropa)
履{は}きます|ponerse (calzado, pantalón)
かぶります|ponerse (en la cabeza)
洗{あら}います|lavar
浴{あ}びます|ducharse; bañarse en
泳{およ}ぎます|nadar
遊{あそ}びます|jugar; divertirse
歌{うた}います|cantar
踊{おど}ります|bailar
歩{ある}きます|caminar
走{はし}ります|correr
飛{と}びます|volar
登{のぼ}ります|subir (una montaña)
曲{ま}がります|girar
渡{わた}ります|cruzar
押{お}します|empujar; pulsar
持{も}ちます|sostener; tener
持{も}って 行{い}きます|llevar (algo)
持{も}って 来{き}ます|traer (algo)
連{つ}れて 行{い}きます|llevar (a alguien)
連{つ}れて 来{き}ます|traer (a alguien)
使{つか}います|usar
売{う}ります|vender
払{はら}います|pagar
貸{か}します|prestar
借{か}ります|pedir prestado
返{かえ}します|devolver
送{おく}ります|enviar; acompañar
届{とど}きます|llegar (un envío)
届{とど}けます|entregar; llevar
呼{よ}びます|llamar
答{こた}えます|responder
伝{つた}えます|transmitir; decir a otro
覚{おぼ}えます|memorizar; aprender
忘{わす}れます|olvidar
無{な}くします|perder (algo)
なくします|perder (algo)
なくなります|desaparecer; perderse
落{お}とします|dejar caer; perder
落{お}ちます|caerse
壊{こわ}します|romper
壊{こわ}れます|romperse
切{き}ります|cortar; apagar
割{わ}れます|romperse (cristal)
吸{す}います|fumar; aspirar
やめます|dejar de; abandonar
辞{や}めます|dejar (un trabajo)
決{き}めます|decidir
決{き}まります|decidirse
選{えら}びます|elegir
比{くら}べます|comparar
調{しら}べます|buscar; investigar
見{み}せます|enseñar; mostrar
見{み}えます|verse; alcanzarse a ver
聞{き}こえます|oírse
見{み}つけます|encontrar
見{み}つかります|encontrarse; aparecer
変{か}えます|cambiar algo
変{か}わります|cambiar
続{つづ}けます|continuar algo
続{つづ}きます|continuar
急{いそ}ぎます|darse prisa
遅{おく}れます|llegar tarde
間{ま}に合{あ}います|llegar a tiempo
間違{まちが}えます|equivocarse
がんばります|esforzarse
頑張{がんば}ります|esforzarse
疲{つか}れます|cansarse
困{こま}ります|tener un problema
ありがとう|gracias
もしもし|¿diga? (al teléfono)
うるさい|ruidoso; molesto
怖{こわ}い|que da miedo
つまらない|aburrido
におい|olor
何色{なにいろ}|qué color
冬休{ふゆやす}み|vacaciones de invierno
温{あたた}かい|caliente; templado (al tacto)
ぬれます|mojarse
わあ|¡hala!
ああ|ah
あっ|¡ah!
えっ|¿¡qué!?
宝物{たからもの}|tesoro
ポケット|bolsillo
竜{りゅう}|dragón
三{さん}か月後{げつご}|tres meses después
笑{わら}います|reír
泣{な}きます|llorar
怒{おこ}ります|enfadarse
喜{よろこ}びます|alegrarse
驚{おどろ}きます|sorprenderse
びっくりします|sorprenderse
叱{しか}ります|regañar
褒{ほ}めます|elogiar; felicitar
踏{ふ}みます|pisar
盗{ぬす}みます|robar
建{た}てます|construir
生{う}まれます|nacer
死{し}にます|morir
生{い}きます|vivir
咲{さ}きます|florecer
晴{は}れます|despejarse (el cielo)
曇{くも}ります|nublarse
吹{ふ}きます|soplar
釣{つ}ります|pescar
描{か}きます|dibujar; pintar
掛{か}けます|colgar
かけます|colgar; llamar (por teléfono)
かかります|tardar; costar
掛{か}かります|colgar; tardar
飾{かざ}ります|decorar
並{なら}べます|colocar en fila
並{なら}びます|hacer cola; alinearse
片付{かたづ}けます|ordenar; recoger
捨{す}てます|tirar (a la basura)
拾{ひろ}います|recoger del suelo
集{あつ}めます|reunir; coleccionar
集{あつ}まります|reunirse
組{く}み立{た}てます|montar; ensamblar
込{こ}みます|llenarse de gente
混{こ}みます|llenarse de gente
すきます|vaciarse
足{た}ります|ser suficiente
過{す}ぎます|pasarse; exceder
すぎます|demasiado; exceder
たもちます|mantener
育{そだ}てます|criar; cultivar
増{ふ}えます|aumentar
減{へ}ります|disminuir
信{しん}じます|creer; confiar
感{かん}じます|sentir
会議{かいぎ}します|reunirse
電話{でんわ}します|llamar por teléfono
結婚{けっこん}します|casarse
散歩{さんぽ}します|pasear
掃除{そうじ}します|limpiar
洗濯{せんたく}します|lavar la ropa
料理{りょうり}します|cocinar
運転{うんてん}します|conducir
運動{うんどう}します|hacer ejercicio
予約{よやく}します|reservar
準備{じゅんび}します|preparar
練習{れんしゅう}します|practicar
見学{けんがく}します|visitar (para conocer)
出張{しゅっちょう}します|ir de viaje de trabajo
旅行{りょこう}します|viajar
注意{ちゅうい}します|advertir; tener cuidado
心配{しんぱい}します|preocuparse
安心{あんしん}します|quedarse tranquilo
説明{せつめい}します|explicar
紹介{しょうかい}します|presentar
案内{あんない}します|guiar; enseñar un lugar
コピーします|fotocopiar
ほしい|querido; que se quiere tener
欲{ほ}しい|querido; que se quiere tener
早{はや}い|temprano; pronto
速{はや}い|rápido
遅{おそ}い|tarde; lento
甘{あま}い|dulce
辛{から}い|picante
苦{にが}い|amargo
まずい|malo (de sabor)
痛{いた}い|doloroso; que duele
危{あぶ}ない|peligroso
長{なが}い|largo
短{みじか}い|corto
重{おも}い|pesado
軽{かる}い|ligero
強{つよ}い|fuerte
弱{よわ}い|débil
明{あか}るい|luminoso; alegre
暗{くら}い|oscuro
暑{あつ}い|caluroso
熱{あつ}い|caliente
寒{さむ}い|frío (clima)
冷{つめ}たい|frío (al tacto)
暖{あたた}かい|cálido
涼{すず}しい|fresco
眠{ねむ}い|con sueño
うれしい|contento
嬉{うれ}しい|contento
悲{かな}しい|triste
寂{さび}しい|solitario; triste
さびしい|solitario; triste
美{うつく}しい|hermoso
優{やさ}しい|amable; cariñoso
若{わか}い|joven
すごい|increíble
白{しろ}い|blanco
黒{くろ}い|negro
赤{あか}い|rojo
青{あお}い|azul
ない|no hay; no tener
無{な}い|no hay; no tener
白{しろ}|blanco (color)
大好{だいす}き|que encanta
無理{むり}|imposible; excesivo
確{たし}か|seguro; cierto
大変{たいへん}|duro; difícil
だめ|no permitido; mal
必要{ひつよう}|necesario
安全{あんぜん}|seguro (sin peligro)
危険{きけん}|peligro
自由{じゆう}|libre
幸{しあわ}せ|feliz
健康{けんこう}|salud
健康管理{けんこうかんり}|cuidado de la salud
毎朝{まいあさ}|todas las mañanas
毎日{まいにち}|todos los días
毎晩{まいばん}|todas las noches
毎週{まいしゅう}|todas las semanas
週末{しゅうまつ}|fin de semana
今{いま}|ahora
今日{きょう}|hoy
明日{あした}|mañana
昨日{きのう}|ayer
今朝{けさ}|esta mañana
今晩{こんばん}|esta noche
今週{こんしゅう}|esta semana
来週{らいしゅう}|la semana que viene
先週{せんしゅう}|la semana pasada
今月{こんげつ}|este mes
来月{らいげつ}|el mes que viene
先月{せんげつ}|el mes pasado
今年{ことし}|este año
来年{らいねん}|el año que viene
去年{きょねん}|el año pasado
時間{じかん}|tiempo; hora
半分{はんぶん}|la mitad
一日{ついたち}|día 1 del mes
一日{いちにち}|un día
日{ひ}|día; sol
夜{よる}|noche
晩{ばん}|noche; final de la tarde
昔{むかし}|antiguamente
今度{こんど}|la próxima vez; esta vez
名前{なまえ}|nombre
電話{でんわ}|teléfono; llamada
番号{ばんごう}|número
会議{かいぎ}|reunión
会議室{かいぎしつ}|sala de reuniones
社員{しゃいん}|empleado (de una empresa)
社長{しゃちょう}|presidente de la empresa
部長{ぶちょう}|jefe de departamento
部下{ぶか}|subordinado
仕事{しごと}|trabajo
出張{しゅっちょう}|viaje de trabajo
予定{よてい}|plan previsto
約束{やくそく}|cita; promesa
予約{よやく}|reserva
用事{ようじ}|asunto; recado
宿題{しゅくだい}|deberes
作文{さくぶん}|redacción
漢字{かんじ}|kanji
言葉{ことば}|palabra; idioma
言語{げんご}|idioma; lenguaje
意味{いみ}|significado
質問{しつもん}|pregunta
答{こた}え|respuesta
問題{もんだい}|problema; pregunta
試験{しけん}|examen
テスト|examen; prueba
勉強{べんきょう}|estudio
練習{れんしゅう}|práctica
説明書{せつめいしょ}|manual de instrucciones
説明{せつめい}|explicación
資料{しりょう}|documentación
部分{ぶぶん}|parte
メモ|nota; apunte
カード|tarjeta
パソコン|ordenador
ボタン|botón
カレンダー|calendario
ニュース|noticias
アニメ|anime
オリンピック|Juegos Olímpicos
パーティー|fiesta
パイロット|piloto
チョコレート|chocolate
ケーキ|pastel; tarta
シャワー|ducha
菓子{かし}|dulces; golosinas
食事{しょくじ}|comida (acto de comer)
刺身{さしみ}|sashimi
天{てん}ぷら|tempura
えさ|comida para animales
食堂{しょくどう}|comedor
教室{きょうしつ}|aula
高校{こうこう}|instituto
小学校{しょうがっこう}|escuela primaria
大学{だいがく}|universidad
書店{しょてん}|librería
お寺{てら}|templo
寺{てら}|templo
入口{いりぐち}|entrada
入{い}り口{ぐち}|entrada
出口{でぐち}|salida
西口{にしぐち}|salida oeste
東口{ひがしぐち}|salida este
南口{みなみぐち}|salida sur
北口{きたぐち}|salida norte
東{ひがし}|este
西{にし}|oeste
南{みなみ}|sur
北{きた}|norte
右手{みぎて}|mano derecha
左手{ひだりて}|mano izquierda
外{そと}|fuera
中{なか}|dentro
道{みち}|camino; calle
お城{しろ}|castillo
温泉{おんせん}|onsen, baño termal
そば|soba, fideos de trigo sarraceno
カエルくん|la rana (con cariño)
ネコくん|el gato (con cariño)
ネコさん|la gata (con cariño)
クロさん|Kuro, el gato negro (de 黒{くろ}い)
シロさん|Shiro, la gata blanca (de 白{しろ}い)
ウサギさん|el conejo (con cariño)
サルくん|el mono (con cariño)
イヌくん|el perro (con cariño)
クマくん|el oso (con cariño)
ウシさん|la vaca (con cariño)
キツネくん|el zorro (con cariño)
カラスくん|el cuervo (con cariño)
タコくん|el pulpo (con cariño)
シカくん|el ciervo (con cariño)
タヌキくん|el tanuki (con cariño)
ウマくん|el caballo (con cariño)
カメくん|la tortuga (con cariño)
サル|mono
ひよこ|pollito
鳥居{とりい}|torii, puerta de un santuario
滝{たき}|cascada
日光{にっこう}|Nikkō
秋田{あきた}|Akita
熊野{くまの}|Kumano
宮島{みやじま}|Miyajima
市場{いちば}|mercado
田{た}んぼ|arrozal
一月一日{いちがつついたち}|uno de enero
花火{はなび}|fuegos artificiales
花火大会{はなびたいかい}|festival de fuegos artificiales
夕方{ゆうがた}|atardecer; tarde
たこ焼{や}き|takoyaki, bolitas de pulpo
びん|botella
おまわりさん|policía
体操{たいそう}|gimnasia; estiramientos
弓{ゆみ}|arco
俳句{はいく}|haiku, poema corto
しに|a hacer (de します)
ねえ|oye
何度{なんど}も|muchas veces
かき氷{ごおり}|kakigōri, hielo picado con siropes
三線{さんしん}|sanshin, laúd de Okinawa
町{まち}|ciudad; barrio
村{むら}|pueblo
国{くに}|país
所{ところ}|lugar
場所{ばしょ}|lugar; sitio
国立{こくりつ}|nacional (público)
地図{ちず}|mapa
切符{きっぷ}|billete
切手{きって}|sello
荷物{にもつ}|equipaje; paquete
財布{さいふ}|cartera
お金{かね}|dinero
金{かね}|dinero
靴{くつ}|zapatos
服{ふく}|ropa
壁{かべ}|pared
電気{でんき}|luz; electricidad
新聞{しんぶん}|periódico
手紙{てがみ}|carta
写真{しゃしん}|foto
絵{え}|dibujo; cuadro
歌{うた}|canción
声{こえ}|voz
音{おと}|sonido
小説{しょうせつ}|novela
歌舞伎{かぶき}|kabuki (teatro)
祭{まつ}り|festival
花{はな}|flor
花見{はなみ}|ver los cerezos en flor
桜{さくら}|cerezo
木{き}|árbol
山{やま}|montaña
川{かわ}|río
小川{おがわ}|arroyo
海{うみ}|mar
空{そら}|cielo
星{ほし}|estrella
月{つき}|luna
風{かぜ}|viento
雨{あめ}|lluvia
雪{ゆき}|nieve
大雨{おおあめ}|lluvia fuerte
火{ひ}|fuego
土{つち}|tierra
水{みず}|agua
犬{いぬ}|perro
いぬ|perro
猫{ねこ}|gato
ねこ|gato
鳥{とり}|pájaro
釣{つ}り|pesca
散歩{さんぽ}|paseo
運動{うんどう}|ejercicio
掃除{そうじ}|limpieza
洗濯{せんたく}|colada
結婚{けっこん}|boda; matrimonio
見学{けんがく}|visita (para conocer)
注意{ちゅうい}|atención; precaución
喫煙{きつえん}|fumar (acto)
たばこ|tabaco
事故{じこ}|accidente
風邪{かぜ}|resfriado
病気{びょうき}|enfermedad
薬{くすり}|medicina
気{き}|ánimo; energía; atención
気持{きも}ち|sentimiento; sensación
心{こころ}|corazón; mente
夢{ゆめ}|sueño
愛{あい}|amor
恋{こい}|amor romántico
涙{なみだ}|lágrima
背{せ}|estatura; espalda
目{め}|ojo
手{て}|mano
天気予報{てんきよほう}|pronóstico del tiempo
立入禁止{たちいりきんし}|prohibido el paso
中古{ちゅうこ}|de segunda mano
安心{あんしん}|tranquilidad
彼{かれ}|él; novio
彼女{かのじょ}|ella; novia
男{おとこ}|hombre
女{おんな}|mujer
子{こ}|niño/a
子{こ}ども|niño/a
男{おとこ}の 子{こ}|niño
女{おんな}の 子{こ}|niña
男{おとこ}の 人{ひと}|hombre
女{おんな}の 人{ひと}|mujer
友人{ゆうじん}|amigo (formal)
私{わたし}|yo
僕{ぼく}|yo (chicos)
君{きみ}|tú (informal)
あなた|tú; usted
東京{とうきょう}|Tokio
東京駅{とうきょうえき}|estación de Tokio
京都{きょうと}|Kioto
大阪{おおさか}|Osaka
奈良{なら}|Nara
北海道{ほっかいどう}|Hokkaidō
富士山{ふじさん}|monte Fuji
金閣寺{きんかくじ}|Kinkaku-ji (templo de Kioto)
マドリード|Madrid
ミラー|Miller (apellido)
カーラ|Carla (nombre)
ホセ|José (nombre)
マリア|María (nombre)
カリナ|Karina (nombre)
テレーザ|Teresa (nombre)
サントス|Santos (apellido)
ワン|Wang (apellido)
田中{たなか}|Tanaka (apellido)
山田{やまだ}|Yamada (apellido)
佐藤{さとう}|Satō (apellido)
鈴木{すずき}|Suzuki (apellido)
木村{きむら}|Kimura (apellido)
山川{やまかわ}|Yamakawa (apellido)
森{もり}さん|Mori (apellido)
クコ|Kuko (nombre)
アンナ|Anna (nombre)
リサ|Lisa (nombre)
グプタ|Gupta (apellido)
ジョン|John (nombre)
お客{きゃく}さん|cliente; visita
お兄{にい}ちゃん|hermano mayor (cariñoso)
店主{てんしゅ}|tendero, dueño de la tienda
おかげさまで|gracias a usted (fórmula)
五百年前{ごひゃくねんまえ}|hace quinientos años
あ|ah; anda
夏目漱石{なつめそうせき}|Natsume Sōseki (escritor)
お皿{さら}|plato
おにぎり|bola de arroz
あおぞら|cielo azul
皿{さら}|plato
お腹{なか}|barriga; estómago
お湯{ゆ}|agua caliente
お水{みず}|agua
お国{くに}|país (de usted)
お名前{なまえ}|nombre (de usted)
お元気{げんき}|bien de salud (formal)
お買{か}い物{もの}|compras
お姉{ねえ}ちゃん|hermana mayor (cariñoso)
お昼寝{ひるね}|siesta
昼寝{ひるね}|siesta
お腰{こし}|cintura; cadera
腰{こし}|cintura; cadera
お祝{いわ}い|regalo o fiesta para felicitar
お知{し}らせ|aviso
お願{ねが}い|petición; por favor
お前{まえ}|tú (muy informal)
お帰{かえ}り|vuelta (formal); bienvenido a casa
お帰{かえ}りなさい|bienvenido a casa
おかえり|bienvenido a casa (informal)
おかえりなさい|bienvenido a casa
おじゃまします|con permiso (al entrar en una casa)
ごちそうさま|gracias por la comida (al terminar)
ごめん|perdón (informal)
ごめんなさい|perdón, lo siento
ご遠慮{えんりょ}ください|por favor, absténgase
遠慮{えんりょ}|reparo; abstenerse
遠慮{えんりょ}します|cortarse; abstenerse
上{あ}がります|subir; pasar (a una casa)
かぐや姫{ひめ}|la princesa Kaguya (nombre)
大阪城{おおさかじょう}|castillo de Osaka (nombre)
桃色{ももいろ}|rosa
かしこまりました|entendido (muy formal)
すいません|perdone (informal)
ご存{ぞん}じ|saber, conocer (con respeto)
ボール|pelota
店長{てんちょう}|encargado de la tienda
祖父{そふ}|mi abuelo
祖母{そぼ}|mi abuela
携帯電話{けいたいでんわ}|teléfono móvil
クラス|clase
大学生{だいがくせい}|estudiante universitario
高校生{こうこうせい}|estudiante de instituto
小学生{しょうがくせい}|alumno de primaria
メール|correo electrónico; mensaje
フィルム|carrete de fotos
夕飯{ゆうはん}|cena
一人部屋{ひとりべや}|habitación individual
二人部屋{ふたりべや}|habitación doble
家賃{やちん}|alquiler
宿{やど}|alojamiento
コピー|fotocopia
コピー機{き}|fotocopiadora
メートル|metro (medida)
グラム|gramo
先{さき}に|antes, primero
魔法薬{まほうやく}|poción mágica
魔女{まじょ}|bruja
腹{はら}|barriga (informal)
カエル|rana
俺{おれ}|yo (masculino, informal)
豆{まめ}|judía, legumbre
角{つの}|cuerno
槍{やり}|lanza
目玉{めだま}|globo ocular
夏休{なつやす}み|vacaciones de verano
ズボン|pantalón
印刷{いんさつ}|impresión
カウンター|mostrador
書道{しょどう}|caligrafía
カップ|taza
景色{けしき}|paisaje
寝坊{ねぼう}|quedarse dormido
生活{せいかつ}|vida diaria
曜日{ようび}|día de la semana
材料{ざいりょう}|ingrediente; material
最高{さいこう}|lo mejor
最新{さいしん}|lo más nuevo
天才{てんさい}|genio
傑作{けっさく}|obra maestra
字{じ}|letra
友達{ともだち}|amigo
工房{こうぼう}|taller
玉{たま}ねぎ|cebolla
帽子{ぼうし}|sombrero; gorra
美味{おい}しい|rico, delicioso
風船{ふうせん}|globo
宇宙{うちゅう}|espacio, universo
街{まち}|ciudad; calles
蝶々{ちょうちょう}|mariposa
鬼{おに}|ogro
亀{かめ}|tortuga
鳩{はと}|paloma
雲{くも}|nube
霞{かすみ}|neblina
レジ|caja (para pagar)
チェック|comprobación
クーラー|aire acondicionado
ぐっすり|profundamente (dormir)
そろそろ|ya es hora de; pronto
禁止{きんし}|prohibición
メニュー|menú, carta
毎月{まいつき}|cada mes
面倒{めんどう}|molestia; pesado
工事{こうじ}|obras
文句{もんく}|queja
正直{しょうじき}|sincero; sinceramente
次{つぎ}|siguiente
市民{しみん}|ciudadano
センター|centro
日時{にちじ}|fecha y hora
エプロン|delantal
以下{いか}|o menos; siguiente
料金{りょうきん}|tarifa, precio
夫婦{ふうふ}|matrimonio
数{かず}|número, cantidad
人数{にんずう}|número de personas
バーベキュー|barbacoa
残業{ざんぎょう}|horas extra
運動会{うんどうかい}|fiesta deportiva
レポート|informe; trabajo de clase
修理{しゅうり}|reparación
ページ|página
セール|rebajas
用意{ようい}|preparativos
完了{かんりょう}|terminado
クエスト|misión
墓掃除{はかそうじ}|limpieza de la tumba
結婚式{けっこんしき}|boda
ハンバーガー|hamburguesa
標識{ひょうしき}|señal, cartel
黍団子{きびだんご}|bolitas dulces de mijo
沖縄{おきなわ}|Okinawa
インターネット|internet
外国語{がいこくご}|idioma extranjero
玄関{げんかん}|entrada de la casa
眼鏡{めがね}|gafas
満員電車{まんいんでんしゃ}|tren abarrotado
点{てん}|nota, puntuación
残念{ざんねん}|una pena
真{ま}っ暗{くら}|totalmente oscuro
大嫌{だいきら}い|odiar, no soportar
大{だい}っ嫌{きら}い|odiar, no soportar (enfático)
磨{みが}きます|cepillar; pulir
結{むす}びます|atar
打{う}ちます|golpear
飼{か}います|tener (una mascota)
似合{にあ}います|quedar bien, favorecer
間違{まちが}います|equivocarse
飽{あ}きます|cansarse, aburrirse
見渡{みわた}します|contemplar a lo lejos
祝{いわ}います|celebrar
離{はな}します|soltar
ひらがな|hiragana
カタカナ|katakana
文字{もじ}|letra; carácter
復習{ふくしゅう}|repaso
お祈{いの}り|oración, plegaria
ようこそ|bienvenido/a
いってらっしゃい|que te vaya bien (a quien sale de casa)
おめでとう|felicidades
て形{けい}|forma て
ない形{けい}|forma ない
辞書形{じしょけい}|forma de diccionario
た形{けい}|forma た
命令形{めいれいけい}|forma imperativa
受身{うけみ}|voz pasiva
使役{しえき}|causativo
敬語{けいご}|lenguaje honorífico
大勢{おおぜい}|mucha gente
なまはげ|Namahage (ogros de Año Nuevo)
あじさい|hortensia
あんこ|pasta dulce de judías
だんご|dango (bolitas de arroz)
きつね|zorro
ちょうちん|farolillo de papel
ほとんど|casi todo; casi
ゆず|yuzu (cítrico)
かぶと|casco de samurái
大{おお}みそか|Nochevieja
ながら|mientras
よろしく|cuento contigo; encantado/a
どうも|gracias (informal)
やばい|qué fuerte; tremendo (coloquial)
まじで|en serio (coloquial)
なるほど|ya entiendo; claro
どういたしまして|de nada
いらっしゃいませ|bienvenido/a (a una tienda)
ごちそうさまでした|gracias por la comida (al terminar)
お疲{つか}れさまでした|buen trabajo (al acabar algo juntos)
お邪魔{じゃま}します|con permiso (al entrar en una casa)
行{い}ってきます|me voy, luego vuelvo
乾杯{かんぱい}|¡salud! (al brindar)
じゃあ|bueno; entonces
助{たす}かります|salvarse; venirle bien a uno
助{たす}けます|ayudar; salvar
迷{まよ}います|perderse; dudar
預{あず}けます|dejar en depósito; confiar
合{あ}います|coincidir; ser correcto
呼{よ}びます|llamar
温{あたた}めます|calentar
袋{ふくろ}|bolsa
色{いろ}|color
ほかの|otro/a
試着{しちゃく}します|probarse (ropa)
レシート|tique de compra
免税{めんぜい}|libre de impuestos
おすすめ|recomendación
アレルギー|alergia
お会計{かいけい}|cuenta (al pagar)
何番線{なんばんせん}|qué vía; qué andén
ワイファイ|wifi
警察{けいさつ}|policía
何名様{なんめいさま}|cuántas personas (formal)
ご注文{ちゅうもん}|pedido (formal)
お決{き}まり|decidido (formal)
ご利用{りよう}|uso (formal)
店内{てんない}|dentro del local
お召{め}し上{あ}がり|comer (muy formal)
少々{しょうしょう}|un poco; un momento (formal)
お支払{しはら}い|pago (formal)
申{もう}し訳{わけ}ございません|lo sentimos mucho (muy formal)
小{ちい}さな|pequeño (delante del nombre)
つらい|duro, difícil de llevar
ずに|sin (hacer algo)
安{やす}らか|tranquilo, en paz
知{し}らせ|noticia, aviso
もと|origen, causa
過{す}ごせます|poder pasar (el tiempo)
叶{かな}います|cumplirse (un deseo)
止{や}みます|parar, cesar (la lluvia)
伸{の}ばします|alargar, extender
神{かみ}さま|dios, espíritu protector
ご縁{えん}|vínculo, encuentro con alguien
福{ふく}|fortuna, buena suerte
カルロス|Carlos (nombre)
ガルシア|García (apellido)
傘{かさ}|paraguas
お客様{きゃくさま}|cliente (formal)
ホット|caliente (una bebida)
アイス|frío, con hielo (una bebida); helado
けっこうです|no, gracias; está bien así
いらっしゃい|bienvenido/a
椅子{いす}|silla
授業{じゅぎょう}|clase
歯科{しか}|clínica dental
五番線{ごばんせん}|vía 5
青{あお}|azul (el color)
サービス|servicio; regalo de la casa
大人{おとな}|adulto
カニ|cangrejo
三日間{みっかかん}|tres días (duración)
四日間{よっかかん}|cuatro días (duración)
八日間{ようかかん}|ocho días (duración)
和食{わしょく}|comida japonesa
ロッカー|taquilla
お風呂{ふろ}|baño, bañera
水着{みずぎ}|bañador
ジャケット|chaqueta
ベンチ|banco (para sentarse)
ご自由{じゆう}に どうぞ|sírvase usted mismo
いかが|qué tal, qué le parece (formal)
ございます|haber, tener; ser (muy formal)
お預{あず}かりします|cojo, guardo (formal)
お返{かえ}し|el cambio; devolución
お待{ま}たせしました|gracias por esperar
お越{こ}しくださいませ|venga, vuelva (muy formal)
まもなく|dentro de poco
よかったら|si te apetece
お久{ひさ}しぶり|cuánto tiempo sin vernos
しょうがない|no hay más remedio
お下{さ}がりください|échese atrás (formal)
お下{さ}げしても|aunque retire (formal)
お付{つ}けします|le pongo, le añado (formal)
申{もう}し訳{わけ}|disculpa, excusa
売{う}り切{き}れ|agotado
ごゆっくり|sin prisa (formal)
お持{も}ち帰{かえ}り|para llevar
お脱{ぬ}ぎください|quítese (formal)
ご試着{しちゃく}|prueba de ropa (formal)
ご自宅用{じたくよう}|para su casa
ご予約{よやく}|reserva (formal)
ご一緒{いっしょ}|juntos (formal)
ご記入{きにゅう}ください|rellene, escriba (formal)
ご注意{ちゅうい}ください|tenga cuidado (formal)
ご遠慮{えんりょ}ください|absténgase (formal)
ご案内{あんない}します|le acompaño, le guío (formal)
林{はやし}|Hayashi (apellido)
リン|Lin (nombre)
ルイ|Louis (nombre)
ドイツ語{ご}|alemán (idioma)
ロンドン|Londres
とうもろこし|maíz
三時半{さんじはん}|las tres y media
八時半{はちじはん}|las ocho y media
九時半{くじはん}|las nueve y media
サングラス|gafas de sol
ティッシュ|pañuelos de papel
まず|primero, para empezar
チャーシュー|cerdo asado (del ramen)
最後{さいご}|lo último, el final
ねぎ|cebolleta
タオル|toalla
扇風機{せんぷうき}|ventilador
ペン|bolígrafo
渡{わた}します|entregar, dar
カーテン|cortina
キャンプ|acampada
スーツケース|maleta
マスク|mascarilla
行{おこな}われます|celebrarse, tener lugar
さしあげました|di, regalé (humilde)
`

export const GLOSSARY: { jp: string; es: string }[] = SRC.trim().split('\n').map((l) => {
  const [jp, es] = l.split('|')
  return { jp, es }
})
