/**
 * Descripción propia de cada canción y de cada zona de la ruta en sus tarjetas: de dónde viene, su historia o una curiosidad. Las de las historietas van en content/historietas.txt.
 * Son datos reales: contrastar los nuevos con fuentes y decir «se dice» o «cuentan» en lo que es leyenda o no está claro. Hasta ABOUT_MAX caracteres (scripts/revisar_historietas.mjs).
 */
export const ABOUT_MAX = 210

/** Por id de la canción (data/songs.ts, que escribe scripts/canciones/cantar.py) */
export const SONG_ABOUT: Record<string, string> = {
  musunde: 'Su melodía se atribuye al filósofo Jean-Jacques Rousseau y llegó a Japón como himno religioso. Esta letra, para jugar con las manos, es de 1947 y es un clásico de las guarderías.',
  chocho: 'La melodía es alemana y entró en los colegios japoneses en 1881. Se dice que su letra viene de una canción infantil de Aichi; la que se canta hoy es de 1947.',
  momotaro: 'Canción escolar de 1911 sobre un cuento que conoce todo Japón: el niño que nació de un melocotón y fue a luchar contra los ogros. Sus kibi dango son hoy el dulce típico de Okayama.',
  usagikame: 'Es la fábula de Esopo, publicada como canción infantil en 1901. No estaba en el cancionero oficial de los colegios, pero se hizo igual de popular. La liebre empieza burlándose de la tortuga.',
  hato: 'Salió en 1911 en el cancionero oficial de primero de primaria, sin el nombre de su autor. «Poppoppo» es el arrullo de las palomas, a las que alguien llama para darles alubias.',
  katatsumuri: 'Es de 1911 y todavía se enseña en primero de primaria en todo Japón. Al caracol lo llama «dendenmushi», una palabra que viene del habla de Kioto y Osaka.',
  sakura: 'Melodía popular del periodo Edo. En 1888 se publicó para aprender a tocar el koto, la cítara japonesa, y hoy se canta en cuarto de primaria. Invita a salir a ver los cerezos en flor.',
  usagi: 'Canción popular del periodo Edo que hoy se aprende en tercero de primaria. Habla de la luna llena de otoño, en la que los japoneses ven la silueta de un conejo.',
  kagome: 'Se canta en un juego de corro: quien está en el centro, con los ojos tapados, adivina a quién tiene detrás. Nadie sabe seguro qué significa la letra, y hay muchas teorías.',
  toryanse: 'Se dice que habla del santuario Miyoshino, que estaba dentro del castillo de Kawagoe. Los guardias vigilaban a quien salía, y por eso en la canción la vuelta da miedo.',
  komoriuta: 'Nació en Edo, la antigua Tokio, y se extendió por todo Japón: se dice que de ella vienen las demás nanas japonesas. El compositor inglés Gustav Holst la usó en su «Suite japonesa».',
  yuki: 'Canción escolar de 1911, sin autor conocido. Empieza con «yuki ya konko», que quizá venga de una forma antigua de pedir que caiga la nieve. El perro sale a jugar y el gato busca el calor.',
}

/** Por id de la zona (data/route.ts). Presentan también su actividad, `more`. */
export const ZONE_ABOUT: Record<string, string> = {
  uji: 'Es famosa por su té verde y por el Byōdō-in, el templo de la moneda de 10 yenes. Cuenta la leyenda que un conejo guio hasta aquí a un príncipe, volviéndose a mirar para que no se perdiera.',
  nagasaki: 'Durante más de dos siglos fue el puerto por el que entraban barcos holandeses y chinos. En 1728 llegó de Vietnam un elefante para el sogún, que al año siguiente fue andando hasta Edo.',
  edo: 'Edo es el antiguo nombre de Tokio. Cuentan que allí un gato hizo señas a un señor desde la puerta de un templo y lo salvó de un rayo: es la leyenda del maneki-neko, el gato de la suerte.',
  nikko: 'Aquí está el santuario del primer sogún de Edo, Tokugawa Ieyasu, con sus tres monos sabios: no ven, no oyen y no hablan. Aprende cómo se visita un santuario.',
  akita: 'En la península de Oga, la última noche del año bajan de la montaña los namahage, con máscara de ogro y capa de paja, y asustan a los perezosos. Son Patrimonio Inmaterial de la UNESCO desde 2018.',
  hokkaido: 'Es la isla más al norte de Japón y la de los inviernos más fríos: en febrero, Sapporo se llena de esculturas de nieve. Lee cómo pasa Cuco su primer día de invierno.',
  nagano: 'Tierra de montañas y aguas termales. En Jigokudani, los monos salvajes se bañan en un onsen cuando hace frío. Aprende cómo se entra en estos baños y qué no se debe hacer.',
  shirakawa: 'Sus casas, de tejados de paja muy inclinados, son Patrimonio de la Humanidad, y los vecinos se juntan para renovarlos. Descubre otro trabajo que se hacía entre todos: plantar el arroz.',
  kioto: 'Fue la capital de Japón durante más de mil años. En el santuario Fushimi Inari, fundado según la tradición en 711, miles de puertas rojas suben por la montaña, y sus mensajeros son los zorros.',
  kumano: 'Sus caminos de peregrinos cruzan las montañas desde hace unos mil años, y su símbolo es un cuervo de tres patas. En montañas así, cuentan, vive el tengu, de cara roja y nariz muy larga.',
  osaka: 'Es la ciudad del takoyaki, las bolas de pulpo que se inventaron aquí en 1935. Hoy no faltan en ningún festival de verano: conoce sus puestos de comida y sus juegos.',
  miyajima: 'Toda la isla se consideraba sagrada, y por eso su santuario se construyó sobre el mar. Cuando sube la marea, la gran puerta roja parece flotar. Es Patrimonio de la Humanidad desde 1996.',
  matsuyama: 'Cuenta la leyenda que en su castillo vivía un tanuki que mandaba sobre otros 808. Conoce a estos animales, que en los cuentos se transforman para gastar bromas.',
  aso: 'Al pie del volcán, el santuario de Aso da las gracias en septiembre por la cosecha de arroz con el yabusame: jinetes que disparan flechas al galope, como hacían los samuráis.',
  okinawa: 'Fue un reino independiente, el de Ryūkyū. En Haebaru cuentan una leyenda muy parecida a la de Urashima, el pescador que visitó el palacio del fondo del mar.',
}
