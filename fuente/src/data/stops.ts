/**
 * Cómo invita Home a cada punto de la Ruta (components/NextStop.tsx): título, texto y botón, según lo que se aprende y lo que hace el animal en su dibujo (public/ruta/h-<id>.webp).
 * El título, corto: en el móvil caben unas 17 letras por línea. Un punto nuevo sin texto aquí sale con el de su carta.
 */
export type Stop = [title: string, text: string, cta: string]

export const STOPS: Record<string, Stop> = {
  // Uji, el conejo: el hiragana
  k01s1: ['¡Tus primeras letras!', 'Con diez letras ya se leen palabras de verdad: かき es «kaki», la fruta que se está comiendo el conejo.', 'Aprender de あ a こ'],
  k01s2: ['¿Te apetece すし?', 'Diez letras más y ya puedes leer la carta: すし es «sushi». Una de ellas se lee de una forma que no esperas.', 'Aprender de さ a と'],
  k01s3: ['Di はな y huele', 'はな es «hana», flor. Con esta lección habrás pasado de la mitad del hiragana básico.', 'Aprender de な a ほ'],
  k01s4: ['¡Te falta un bocado!', 'もも es «momo», melocotón. Con estas dieciséis letras terminas el hiragana básico.', 'Aprender de ま a ん'],
  k01s5: ['Ponte las gafas', 'Dos rayitas cambian el sonido: か es «ka» y が es «ga». Sin fijarte bien, no leerás めがね, las gafas.', 'Aprender が, ば, ぱ…'],
  k01s6: ['La hora del té', 'Una letra grande y otra pequeñita suenan a la vez: ち y ゃ son «cha», como en おちゃ, el té.', 'Aprender きゃ, しゅ…'],
  k01: ['¡Pincel en alto!', 'El conejo ya lo lee todo en hiragana. ¿Y tú? Haz el test y cruza el río hacia el katakana.', 'Hacer test de hiragana'],
  // Nagasaki, el elefante: el katakana
  k02s1: ['Un trozo de ケーキ', 'El katakana es para lo que viene de fuera: ケーキ es «kēki», del inglés «cake». La raya alarga la vocal.', 'Aprender de ア a コ'],
  k02s2: ['¡タクシー, por favor!', 'Los sonidos son los que ya conoces, con otra forma. Con estas letras podrás leer el cartel de un taxi.', 'Aprender de サ a ト'],
  k02s3: ['Ponte la ネクタイ', 'ネクタイ es «nekutai», corbata. Léela en voz alta: muchas palabras en katakana se entienden al oírlas.', 'Aprender de ナ a ホ'],
  k02s4: ['¡Qué rico el メロン!', 'メロン es «meron», melón. Ojo con シ y ツ, y con ソ y ン, que se parecen mucho.', 'Aprender de マ a ン'],
  k02s5: ['Un poco de ピアノ', 'Las mismas rayitas y el mismo círculo que en hiragana: ハ es «ha», バ es «ba» y パ es «pa».', 'Aprender ガ, バ, パ…'],
  k02s6: ['¡A la シャワー!', 'Letras que se juntan, como シャ, «sha», y otras solo para palabras de fuera, como ファ, «fa».', 'Aprender キャ, ファ…'],
  k02: ['¡Ya lees los dos!', 'Demuestra lo que sabes de katakana y empieza el viaje a Edo, como hizo el elefante.', 'Hacer test de katakana'],
  // Edo, el gato: presentarse
  t01v: ['¡Prepara la mochila!', 'Yo, tú, profesor, estudiante… Con estas palabras podrás hablar de ti y de la gente que conozcas.', 'Aprender estas palabras'],
  t01s1: ['¿Y tú quién eres?', 'Di quién eres, quién no eres y pregúntaselo a los demás. Es la primera frase de cualquier conversación.', 'Decir quién soy'],
  t01s2: ['¡Yo también!', 'Dos palabras diminutas que usarás a todas horas: una para decir «también» y otra para decir de quién es algo.', 'Practicar «también» y «de»'],
  t01s3: ['¿De dónde eres y qué haces?', 'Es lo primero que te preguntarán en Japón. Aprende países, idiomas y oficios, y cuenta qué sabes hacer.', 'Hablar de mi país y mi oficio'],
  t01s4: ['Una reverencia y… ¡hola!', 'Saluda y preséntate como se hace en Japón. Causarás buena impresión desde el primer día.', 'Practicar los saludos'],
  t01: ['¡Preséntate al examen!', 'El gato ya sabe saludar, decir quién es y a qué se dedica. ¿Y tú? Demuéstralo.', 'Hacer test ruta 3'],
  // Nikkō, el mono: cosas y lugares cercanos
  t02v: ['¿Lo llevas todo?', 'Paraguas, reloj, llaves, cuaderno… Aprende a nombrar lo que llevas encima y lo que tienes en casa.', 'Aprender estas palabras'],
  t02s1: ['¡Eso de ahí!', 'Si no sabes cómo se llama algo, señálalo. En japonés cambia según esté cerca de ti, de mí o lejos de los dos.', 'Aprender a señalar'],
  t02s2: ['¿Te has perdido?', 'Pregunta dónde está el baño, la estación o la salida, y entiende la respuesta: aquí, ahí o allí.', 'Preguntar dónde está'],
  t02s3: ['¿De quién es esta cartera?', 'Averigua de quién es cada cosa y aprende a responder «sí, eso es» o «no, te equivocas».', 'Averiguar de quién es'],
  t02: ['¡Que no se te escape nada!', 'Esto, eso, aquí, allí y de quién es cada cosa. Ponlo todo a prueba con el mono de Nikkō.', 'Hacer test ruta 4'],
  // Akita, el perro: familia y personas
  t03v: ['¡Foto de familia!', 'Padres, hermanas, abuelos… Aprende a nombrar a todos los que salen en la foto.', 'Aprender estas palabras'],
  t03s1: ['Tu abuela no es mi abuela', 'En japonés, tu familia y la de los demás se llaman de otra forma. Aprende a no confundirlas.', 'Hablar de mi familia'],
  t03s2: ['¿Cuántos sois?', 'Te lo preguntarán en cada restaurante. Aprende a contar personas y a decir la edad.', 'Contar personas'],
  t03s3: ['¡Esta es mi casa!', 'Cuenta dónde vives y con quién. Aunque fuera nieve, dentro siempre hay alguien esperando.', 'Decir dónde vivo'],
  t03: ['¡Toda la familia te anima!', 'Familia, edades y con quién vives. Haz el test y deja al perro de Akita con la boca abierta.', 'Hacer test ruta 5'],
  // Hokkaidō, el oso: comida
  t04v: ['¿Tienes hambre?', 'Carne, pescado, fruta, té… Aprende las palabras de la comida antes de sentarte a la mesa.', 'Aprender estas palabras'],
  t04s1: ['¡Me encanta!', 'El oso ya ha encontrado a su gran amor. Aprende a decir lo que te gusta y lo que se te da bien.', 'Decir qué me gusta'],
  t04s2: ['¡A comer se ha dicho!', 'Come arroz, bebe té, compra pan. Junta verbos y cosas y empieza a hacer frases de verdad.', 'Hacer frases con verbos'],
  t04s3: ['¿Dónde lees tú?', 'En casa, en la biblioteca o encima de una pila de libros. Aprende a decir dónde haces cada cosa.', 'Decir dónde lo hago'],
  t04s4: ['¿Haces deporte a menudo?', 'Siempre, a veces o… nunca. Aprende a decirlo en japonés, que aquí nadie te va a juzgar.', 'Decir con qué frecuencia'],
  t04: ['¿Te lo has comido todo?', 'Comida, gustos y verbos. Queda el último bocado: el test del oso de Hokkaidō.', 'Hacer test ruta 6'],
  // Nagano, la rana: la casa
  t05v: ['¡Pasa, pasa!', 'Puertas, ventanas, cama, nevera… La rana te enseña su casa. Aprende cómo se llama todo.', 'Aprender estas palabras'],
  t05s1: ['¡Hay un gato ahí!', 'Para una mesa se usa un verbo, y para el gato que duerme debajo, otro. Aprende cuándo va cada uno.', 'Decir qué hay'],
  t05s2: ['¿Dónde está el ratón?', '¿Encima, debajo, dentro o al lado? Aprende a decir dónde está cada cosa y encuéntralo.', 'Buscar al ratón'],
  t05s3: ['Grande, pequeña, bonita…', 'Una rana enorme y otra diminuta. Aprende a describir lo que ves con los dos tipos de adjetivos.', 'Describir lo que veo'],
  t05: ['La casa, de arriba abajo', 'Qué hay, dónde está y cómo es. Recorre la casa de la rana por última vez en este test.', 'Hacer test ruta 7'],
  // Shirakawa-gō, la vaca: rutina y tiempo
  t06v: ['¡Arriba, que ya es de día!', 'Levantarse, trabajar, descansar, dormir. Aprende las palabras de tu día a día, aunque tengas sueño.', 'Aprender estas palabras'],
  t06s1: ['¡Que llegas tarde!', 'Aprende a preguntar y a decir la hora, y no perderás ningún tren en Japón.', 'Decir la hora'],
  t06s2: ['Ayer no hice nada', 'Hoy trabajo, ayer dormí y mañana ya veremos. Aprende a hablar del pasado y a decir que no.', 'Hablar de ayer y de hoy'],
  t06s3: ['¿Cuánto falta para salir?', 'De nueve a cinco, de lunes a viernes. Aprende a decir cuándo empieza algo y cuándo acaba.', 'Decir desde y hasta cuándo'],
  t06s4: ['¡Por fin es domingo!', 'Aprende los días de la semana, los meses y las fechas, y ya no se te pasará ningún cumpleaños.', 'Aprender días y fechas'],
  t06: ['¡Ha llegado la hora!', 'Horas, días y rutinas. La vaca de Shirakawa-gō ya está despierta. ¿Y tú?', 'Hacer test ruta 8'],
  // Kioto, el zorro: aficiones e invitaciones
  t07v: ['¿Qué haces en tu tiempo libre?', 'Música, fútbol, cine, fotos… Aprende las palabras de lo que más te gusta hacer.', 'Aprender estas palabras'],
  t07s1: ['¡Sube el volumen!', '¿Tocas la guitarra? ¿Cantas en la ducha? Cuenta cuáles son tus aficiones y qué sabes hacer.', 'Hablar de mis aficiones'],
  t07s2: ['Tengo dos entradas…', '¿Te vienes? Aprende a invitar a alguien y a proponer un plan sin que te pueda decir que no.', 'Invitar a alguien'],
  t07s3: ['¡Voy volando a comprar!', 'Ir a comprar, ir a comer, ir a ver a alguien. Aprende a decir a qué vas a cada sitio.', 'Decir a qué voy'],
  t07s4: ['¡Esta noche hay fiesta!', 'Suena el tambor. Aprende a decir dónde es el concierto, el festival o la fiesta.', 'Decir dónde es la fiesta'],
  t07: ['¿Quedamos en el test?', 'Aficiones, planes e invitaciones. El zorro de Kioto te invita al último: su test.', 'Hacer test ruta 9'],
  // Kumano, el cuervo: la ciudad y el transporte
  t08v: ['¡Todos al autobús!', 'Tren, metro, estación, derecha, izquierda… Las palabras que necesitas para moverte por la ciudad.', 'Aprender estas palabras'],
  t08s1: ['¡Me voy de viaje!', 'Ir, venir y volver a casa: tres verbos con los que llegarás a cualquier parte.', 'Ir, venir y volver'],
  t08s2: ['¿Tren o bici?', 'Al cuervo le ha tocado pedalear. Aprende a decir en qué vas y con quién.', 'Decir en qué voy'],
  t08s3: ['¿Correos o el hospital?', 'Al lado, enfrente, detrás… Aprende a situar cada edificio y muévete sin mapa.', 'Situar los edificios'],
  t08s4: ['Es que tengo sueño', '¿Por qué llegas tarde? ¿Por qué no vienes? Aprende a dar razones, y también alguna excusa.', 'Dar mis razones'],
  t08: ['Última parada: el test', 'Ya sabes ir, volver y explicar por qué. Sube con el cuervo de Kumano y termina el viaje.', 'Hacer test ruta 10'],
  // Osaka, el pulpo: compras
  t09v: ['¡Nos vamos de compras!', 'Ropa, zapatos, caro, barato… El pulpo ya va cargado. Aprende las palabras antes de entrar.', 'Aprender estas palabras'],
  t09s1: ['¿¡Cuánto cuesta!?', 'Pregunta los precios y entiende los números grandes antes de que se te vacíe la cartera.', 'Preguntar precios'],
  t09s2: ['Una manzana, dos botellas…', 'En japonés se cuenta distinto según la forma de cada cosa. Con ocho brazos es más fácil.', 'Contar cosas'],
  t09s3: ['¡Yo quiero ese!', 'Deja de mirar el escaparate: aprende a decir lo que quieres y a pedirlo.', 'Pedir lo que quiero'],
  t09s4: ['¡Un regalo para ti!', '¿Quién lo da y quién lo recibe? Practica los verbos de los regalos.', 'Dar y recibir regalos'],
  t09: ['Pasa por caja', 'Precios, contadores y regalos. Haz la última compra con el pulpo de Osaka: el test.', 'Hacer test ruta 11'],
  // Miyajima, el ciervo: viajes y vacaciones
  t10v: ['¡Vacaciones!', 'Hotel, aeropuerto, recuerdos, verano… Mete estas palabras en la mochila antes de salir.', 'Aprender estas palabras'],
  t10s1: ['¿Qué tal el viaje?', 'Fue divertido, hacía calor, estaba buenísimo. Aprende a contar cómo fue todo.', 'Contar cómo fue'],
  t10s2: ['¿Cuál es más grande?', 'Una manzana, otra manzana y muchas dudas. Aprende a comparar y a decir cuál es la que más.', 'Comparar cosas'],
  t10s3: ['Sueño con el monte Fuji', '¿Qué quieres hacer en Japón? Aprende a decirlo y empieza a planear el viaje.', 'Decir qué quiero hacer'],
  t10s4: ['Y luego… pero… además…', 'Une tus frases para contar una historia seguida, sin hacerte un nudo.', 'Unir mis frases'],
  t10: ['El último recuerdo', 'Ya sabes contar tu viaje, comparar y soñar con el siguiente. Llévate también este test.', 'Hacer test ruta 12'],
  // Matsuyama, el tanuki: forma て
  t11v: ['¡Date prisa, que cierran!', 'Esperar, girar, subir, bajar… Aprende los verbos que no paran quietos.', 'Aprender estas palabras'],
  t11s1: ['¡Transforma los verbos!', 'Si el tanuki se convierte en tetera, tú puedes con la forma て: abre la puerta a un montón de frases.', 'Transformar verbos'],
  t11s2: ['Por favor, por favor…', 'Pide lo que necesites con educación y cuenta qué estás haciendo ahora mismo.', 'Pedir por favor'],
  t11s3: ['¡Alto ahí!', '¿Se pueden hacer fotos? ¿Se puede entrar? Aprende a pedir permiso y a entender las prohibiciones.', 'Pedir permiso'],
  t11s4: ['Primero, la tostada', 'Me levanto, desayuno, me peino y salgo corriendo. Aprende a contar una cosa detrás de otra.', 'Contar mi mañana'],
  t11: ['El truco final', 'Pedir, permitir y encadenar acciones con la forma て. Demuéstrale al tanuki que ya es tuya.', 'Hacer test ruta 13'],
  // Aso, el caballo: formas ない y de diccionario
  t12v: ['Hoy toca fregar', 'Pagar, conducir, cantar, olvidar… Aprende los verbos de lo que hay que hacer y de lo que apetece.', 'Aprender estas palabras'],
  t12s1: ['¡No salgas de la cama!', 'Órdenes del médico: qué no hay que hacer y qué sí. Aprende a decir las dos cosas.', 'Dar consejos'],
  t12s2: ['¿Sabes nadar?', 'Con flotador también cuenta. Aprende a decir lo que sabes hacer y lo que se puede hacer.', 'Decir qué sé hacer'],
  t12s3: ['Antes de comer…', '¡Las manos! Aprende a decir qué haces antes de cada cosa.', 'Decir qué hago antes'],
  t12: ['La recta final', 'Lo que debes, lo que puedes y lo que va antes. Galopa hasta el test con el caballo de Aso.', 'Hacer test ruta 14'],
  // Okinawa, la tortuga: forma た y estilo informal
  t13v: ['¡Atención, última isla!', 'Limpiar, practicar, buscar, arreglar… Las últimas palabras de la Ruta. ¡Ya casi lo tienes!', 'Aprender estas palabras'],
  t13s1: ['¿Has subido alguna vez?', 'La tortuga ha llegado a la cima, sin prisa. Aprende a contar lo que has hecho alguna vez.', 'Contar mis experiencias'],
  t13s2: ['Domingo de sofá', 'Ver una serie, jugar, comer palomitas… Aprende a contar todo lo que haces en un día libre.', 'Contar mi domingo'],
  t13s3: ['¡Cómo has crecido!', 'De huevo a campeona. Aprende a decir cómo cambian las cosas y en qué te quieres convertir.', 'Hablar de cambios'],
  t13s4: ['Como entre amigos', 'Aparca la cortesía y charla como lo hacen los japoneses con sus amigos.', 'Hablar con mis amigos'],
  t13: ['¡El último test!', 'Has cruzado todo Japón para llegar hasta aquí. La tortuga de Okinawa te espera en la meta.', 'Hacer test ruta 15'],
}
