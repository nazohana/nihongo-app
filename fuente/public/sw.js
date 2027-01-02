// Cache-first: la app entera vive en index.html, así que funciona sin conexión.
const CACHE = 'nihongo-n5-v674'
const COVERS = ['t00', ...Array.from({ length: 10 }, (_, i) => 't' + (i + 14)), 'home', 'gato-pulgar', 'gato-banzai', 'gato-bandana', 'gato-libreta', 'exam', 'exam-n4', 'practica', 'practica-n4'].map((c) => './covers/' + c + '.webp')
const ICONS = ["ajustes", "alfabetos", "audio", "audio-amarillo", "bandera", "entender", "error", "escuchar-base", "escuchar-canto", "escuchar-tapa", "examen", "experiencia", "guardar", "home", "lento-base", "lento-canto", "lento-tapa", "lock", "mute", "perfil", "pregunta-mal", "protector", "racha", "racha-triste", "reels", "repaso", "repaso-flechas", "repaso-libro", "respuesta-bien", "ruta", "t04", "t05", "t06", "t07", "t08", "t09", "t10", "t11", "t12", "t13", "t22", "t23", "temas", "teoria", "tiempo", "tortuga", "traducir", "trofeo", "vocab", "xp"].map((n) => './icons/' + n + '.webp')
const SUBS = ["t00s1", "t00s2", "t00s3", "t00s4", "t00s5", "t00s6", "t00s7", "t00s8", "t00s9", "t00s10", "t01s1", "t01s2", "t01s3", "t01s4", "t02s1", "t02s2", "t02s3", "t03s1", "t03s2", "t03s3", "t04s1", "t04s2", "t04s3", "t04s4", "t05s1", "t05s2", "t05s3", "t06s1", "t06s2", "t06s3", "t06s4", "t07s1", "t07s2", "t07s3", "t07s4", "t08s1", "t08s2", "t08s3", "t08s4", "t09s1", "t09s2", "t09s3", "t09s4", "t10s1", "t10s2", "t10s3", "t10s4", "t11s1", "t11s2", "t11s3", "t11s4", "t12s1", "t12s2", "t12s3", "t13s1", "t13s2", "t13s3", "t13s4", "t14s1", "t14s2", "t14s3", "t14s4", "t14s5", "t15s1", "t15s2", "t15s3", "t16s1", "t16s2", "t16s3", "t17s1", "t17s2", "t17s3", "t18s1", "t18s2", "t18s3", "t19s1", "t19s2", "t19s3", "t20s1", "t20s2", "t20s3", "t21s1", "t21s2", "t21s3", "t22s1", "t22s2", "t23s1", "t23s2", "t23s3"].map((n) => './subs/' + n + '.webp')
const CARDS = ["extra", "hira-basico", "hira-combinado", "hira-dakuten", "kanji-adjetivos", "kanji-dias", "kanji-lugares", "kanji-numeros", "kanji-personas", "kanji-verbos", "kata-basico", "kata-combinado", "kata-dakuten", "kata-extranjero", "voc-adjI", "voc-adjNa", "voc-aficiones", "voc-casa", "voc-ciudad", "voc-clima", "voc-comida", "voc-compras", "voc-cuerpo", "voc-expresiones", "voc-familia", "voc-naturaleza", "voc-numeros", "voc-paises", "voc-personas", "voc-profesiones", "voc-salud", "voc-tiempo", "voc-transporte", "voc-verbos"].map((n) => './cards/' + n + '.webp')
/** Cabeceras en grande: las de los subtemas, las de las categorías de vocabulario y las de los tres alfabetos */
/** Los subtemas del N5 llevan en la cabecera el dibujo de la Ruta (ruta/h-…); de los suyos quedan los que usa Vocabulario */
const HEADS = ['./heads/t00.webp', ...SUBS.filter((f) => !/t(0[1-9]|1[0-3])s/.test(f) || /t02s1|t04s4|t08s1|t09s2|t11s2|t11s3/.test(f)), ...CARDS.filter((f) => /\/voc-|hira-basico|kata-extranjero|kanji-lugares/.test(f))].map((f) => f.replace(/\.\/(subs|cards)/, './heads'))
const SCENES = ["akita-abuela", "akita-abuelo", "akita-casa", "akita-cena", "akita-familia", "akita-madre", "akita-nieve", "akita-padre", "akita-tarta", "aso-arco", "aso-curry", "aso-dientes", "aso-estirar", "aso-manos", "aso-medicina", "aso-nadar", "aso-piano", "aso-volcan", "edo-dormir", "edo-escuela", "edo-estudiante", "edo-medica", "edo-noche", "edo-profesor", "edo-saludo", "edo-sushi", "edo-turista", "hokkaido-cangrejo", "hokkaido-correr", "hokkaido-esqui", "hokkaido-leche", "hokkaido-libro", "hokkaido-ramen", "hokkaido-salmon", "hokkaido-tele", "hokkaido-verdura", "kioto-bici", "kioto-dulces", "kioto-entradas", "kioto-fiesta", "kioto-foto", "kioto-fuegos", "kioto-guitarra", "kioto-pintar", "kioto-te", "kumano-bici", "kumano-bus", "kumano-casa", "kumano-cascada", "kumano-correos", "kumano-enfermo", "kumano-escalera", "kumano-lluvia", "kumano-tren", "matsuyama-castillo", "matsuyama-dormir", "matsuyama-entrada", "matsuyama-escribir", "matsuyama-leche", "matsuyama-mandarinas", "matsuyama-museo", "matsuyama-onsen", "matsuyama-tranvia", "miyajima-barco", "miyajima-cria", "miyajima-dormir", "miyajima-dulces", "miyajima-foto", "miyajima-lluvia", "miyajima-montana", "miyajima-sueno", "miyajima-torii", "nikko-bolso", "nikko-cascada", "nikko-clase", "nikko-libro", "nikko-mapa", "nikko-paraguas", "nikko-templo", "nikko-torii", "nikko-tres", "okinawa-baile", "okinawa-caja", "okinawa-castillo", "okinawa-cumbre", "okinawa-fuerte", "okinawa-hamaca", "okinawa-hielo", "okinawa-mar", "okinawa-sanshin", "osaka-botellas", "osaka-flores", "osaka-guitarra", "osaka-manzanas", "osaka-noche", "osaka-pagar", "osaka-regalo", "osaka-sombrero", "osaka-takoyaki", "shirakawa-arroz", "shirakawa-bano", "shirakawa-bus", "shirakawa-desayuno", "shirakawa-despertar", "shirakawa-dormir", "shirakawa-estudiar", "shirakawa-nieve", "shirakawa-onigiri", "rana-despertar", "rana-soba", "rana-calle", "rana-puente", "rana-manzana", "rana-castillo", "rana-montana", "rana-onsen", "rana-casa", "aire", "avion", "ayudar", "bailar", "banar", "beber", "bici", "caminar", "cantar", "cocinar", "comer", "comprar", "correr", "cruzar", "dar", "descansar", "despertar", "dientes", "dormido", "dormir", "escribir", "esperar", "feliz", "fiebre", "foto", "fuji", "futbol", "pos-cocina", "pos-cuarto", "pos-parque", "pos-salon", "gato-debajo", "gato-dentro", "gato-encima", "gato-roba", "guitarra", "lanzar", "leer", "limpiar", "maleta", "medico", "mojarse", "montana", "musica", "nadar", "no-bici", "no-comer", "no-fotos", "nubes", "paraguas", "pastilla", "pescado", "pintar", "plato-vacio", "platos", "prestar", "prisa", "recoger", "regalo", "salir", "sombrero", "tele", "telefono", "tren", "tren-perdido", "v-agua", "v-animado", "v-arbol", "v-arroz", "v-aseo", "v-avion", "v-banco", "v-banera", "v-barato", "v-biblioteca", "v-bici", "v-boca", "v-bolso", "v-bosque", "v-bus", "v-caballo", "v-cafe", "v-calor", "v-cama", "v-camisa", "v-carne", "v-caro", "v-casa", "v-cerdo", "v-cerveza", "v-cielo", "v-cine", "v-coche", "v-cocina", "v-conejo", "v-correos", "v-curry", "v-dificil", "v-divertido", "v-elefante", "v-escritorio", "v-escuela", "v-estacion", "v-estrella", "v-estudiante", "v-flor", "v-foto", "v-frio", "v-fruta", "v-fuego", "v-gafas", "v-gato", "v-grande", "v-guitarra", "v-habitacion", "v-hospital", "v-huevo", "v-insecto", "v-invierno", "v-isla", "v-lapiz", "v-leche", "v-libre", "v-libro", "v-llave", "v-lluvia", "v-luna", "v-madre", "v-mano", "v-manzana", "v-mar", "v-medico", "v-mono", "v-montana", "v-nevera", "v-nieve", "v-nublado", "v-nuevo", "v-ocupado", "v-ojo", "v-oreja", "v-oro", "v-otono", "v-padre", "v-pajaro", "v-pan", "v-paraguas", "v-parque", "v-pequeno", "v-perro", "v-pescado", "v-pez", "v-pie", "v-piedra", "v-primavera", "v-profesora", "v-puerta", "v-ramen", "v-regalo", "v-reloj", "v-rico", "v-rio", "v-silla", "v-sol", "v-sombrero", "v-super", "v-sushi", "v-taxi", "v-te", "v-tele", "v-templo", "v-tranquilo", "v-tren", "v-vaca", "v-ventana", "v-verano", "v-verdura", "v-viejo", "v-zapatos", "ventana", "volver", "beber-zumo", "comer-chocolate", "comer-hamburguesa", "comer-helado", "comprar-pudin", "de-pie", "entrar", "estudiar", "fiesta", "g-agua", "g-asiento", "g-barriga", "g-bienvenida", "g-billetes", "g-bolsa", "g-brindis", "g-cafe", "g-calentar", "g-cartera", "g-comer", "g-cuenta", "g-desayuno", "g-equipaje", "g-foto", "g-museo", "g-noche", "g-paloma", "g-pasaporte", "g-perdido", "g-picante", "g-precio", "g-presentarse", "g-probar", "g-revisor", "g-tarjeta", "g-taxi", "n-1", "n-10", "n-100", "n-1000", "n-10000", "n-2", "n-3", "n-4", "n-5", "n-6", "n-7", "n-8", "n-9", "piano", "sofa", "tenis", "v-abrigo", "v-amigos", "v-azucar", "v-barco", "v-bebe", "v-bento", "v-billete", "v-camara", "v-camino", "v-caramelo", "v-carta", "v-chocolate", "v-cometa", "v-corbata", "v-cuchillo", "v-empresa", "v-galleta", "v-hamburguesa", "v-helado", "v-hombre", "v-jamon", "v-jersey", "v-kimono", "v-largo", "v-limon", "v-luz", "v-mandarina", "v-mantequilla", "v-mapa", "v-melon", "v-mermelada", "v-mesa", "v-muchos", "v-mujer", "v-nino", "v-ordenador", "v-palillos", "v-patata", "v-piano", "v-pizza", "v-platano", "v-pudin", "v-queso", "v-radio", "v-repollo", "v-sal", "v-sandwich", "v-sofa", "v-soja", "v-tarta", "v-telefono", "v-tenedor", "v-tenis", "v-tierra", "v-tofu", "v-tomate", "v-vino", "v-zumo", "k-acampada", "k-ajedrez", "k-al-reves", "k-alemania", "k-almacenes", "k-animales", "k-apartamento", "k-apio", "k-archivo", "k-arroz-crudo", "k-ascensor", "k-atencion", "k-azul", "k-barbacoa", "k-blanco", "k-boli", "k-boton", "k-brasil", "k-cabeza", "k-cafeteria", "k-calendario", "k-california", "k-camarero", "k-camion", "k-canoa", "k-cara", "k-carrete", "k-casco", "k-champu", "k-chaqueta", "k-chef", "k-ciudad", "k-cohete", "k-color", "k-comprobar", "k-cordillera", "k-costura", "k-cuaderno", "k-dedo", "k-delgado", "k-derecha", "k-diccionario", "k-discoteca", "k-dragon", "k-ducha", "k-eeuu", "k-ensalada", "k-entrevista", "k-equipo", "k-espalda", "k-espana", "k-espectaculo", "k-esqui", "k-estanque", "k-falda", "k-familia", "k-fan", "k-finlandia", "k-francia", "k-gafas-sol", "k-garganta", "k-golf", "k-gyoza", "k-halloween", "k-hambre", "k-hermanos", "k-heroe", "k-hotel", "k-humo", "k-india", "k-italia", "k-izquierda", "k-jazz", "k-kiwi", "k-konjac", "k-lana", "k-leon", "k-londres", "k-magia", "k-mando", "k-mariposa", "k-mascarilla", "k-menu", "k-metro", "k-mexico", "k-mochila", "k-mousse", "k-negro", "k-nombre", "k-nota", "k-noticias", "k-numero", "k-oficinista", "k-oveja", "k-pantalon", "k-panuelos", "k-papel", "k-pared", "k-pasaporte", "k-pendientes", "k-pesas", "k-pollo", "k-presentacion", "k-puma", "k-revista", "k-robot", "k-rodilla", "k-rusia", "k-salsa", "k-sueno", "k-suiza", "k-te-leche", "k-tela", "k-tempura", "k-tiempo", "k-tifon", "k-toalla", "k-tokio", "k-tortilla", "k-tulipan", "k-universidad", "k-video", "k-videojuego", "k-viento", "k-whisky", "k-yo", "k-yogur", "k-yoyo", "n-0", "n-300", "n-600", "v-muneca", "v-pez-colores"].map((n) => './scenes/' + n + '.webp')
/** Letreros para leer (content/letreros.txt), por grupo: cuántos hay */
const SIGNS = Object.entries({ 'hira-comida': 29, 'hira-otros': 46, 'hira-tienda': 37, 'kanji-comida': 31, 'kanji-otros': 49, 'kanji-tienda': 28, 'kata-comida': 37, 'kata-otros': 14, 'kata-sitios': 35, 'kata-tienda': 50 }).flatMap(([g, n]) => Array.from({ length: n }, (_, i) => './scenes/l-' + g + '-' + String(i + 1).padStart(2, '0') + '.webp'))
/** Portadas de los reels (content/portadas.txt) */
const POSTERS = ['bakemono', 'battle', 'chihiro', 'fashion', 'gojira', 'hachiko', 'harujion', 'howl', 'idol', 'kaguya', 'kazetachinu', 'kiminona', 'kurenai', 'kyogen', 'lookback', 'majo', 'mimi', 'mononoke', 'mottai', 'muzai', 'nanda', 'ninja', 'okuribito', 'paprika', 'ponyo', 'readymade', 'ring', 'shichinin', 'shingojira', 'shinultraman', 'summer', 'suzume', 'tenki', 'tokikake', 'totoro', 'tsukema', 'yoru'].map((n) => './scenes/p-' + n + '.webp')
const SONGS = ['musunde', 'chocho', 'momotaro', 'usagikame', 'hato', 'katatsumuri', 'sakura', 'usagi', 'kagome', 'toryanse', 'komoriuta', 'yuki'].flatMap((n) => ['./songs/' + n + '.m4a', './media/' + n + '.webp', './heads/' + n + '.webp'])
/** Conversaciones para escuchar (content/conversaciones.txt) */
const TALKS = ['oficina', 'calle', 'objetos', 'almacenes', 'familia', 'parque', 'restaurante', 'cafe', 'ramen', 'visita', 'piso', 'gato', 'tarde', 'dentista', 'biblioteca', 'cine', 'festival', 'taxi', 'anden', 'bus', 'konbini', 'ropa', 'fruta', 'correos', 'museo', 'regalo', 'recuerdos', 'hotel', 'fotos', 'medico', 'lapiz', 'ryokan', 'farmacia', 'movil', 'fuji', 'koban'].flatMap((n) => ['./talks/' + n + '.m4a', './scenes/c-' + n + '.webp'])
/** Escucha del Test JLPT (scripts/voces_jlpt.py): cuántas preguntas hay de cada tipo */
const JLPT = Object.entries({ 'N5-kadai': 16, 'N5-pointo': 14, 'N5-hatsuwa': 12, 'N5-sokuji': 12, 'N4-kadai': 14, 'N4-pointo': 12, 'N4-hatsuwa': 10, 'N4-sokuji': 14 }).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => `./jlpt/${k}-${i}.m4a`))
const MANGA = [...Array.from({ length: 23 }, (_, i) => './manga/' + String(i + 1).padStart(2, '0') + '.webp'), ...Array.from({ length: 39 }, (_, i) => './manga/m' + String(i + 1).padStart(2, '0') + '.webp')]
const OWN_MANGA = ["t01s1", "t01s2", "t01s3", "t01s4", "t02s1", "t02s2", "t02s3", "t03s1", "t03s2", "t03s3", "t04s1", "t04s2", "t04s3", "t04s4", "t05s1", "t05s1b", "t05s2", "t05s3", "t06s1", "t06s2", "t06s3", "t06s4", "t07s1", "t07s2", "t07s3", "t07s4", "t08s1", "t08s2", "t08s3", "t08s4", "t09s1", "t09s2", "t09s3", "t09s4", "t10s1", "t10s2", "t10s3", "t10s4", "t11s1", "t11s2", "t11s3", "t11s4", "t12s1", "t12s1b", "t12s2", "t12s3", "t13s1", "t13s2", "t13s3", "t13s4", "t14s1", "t14s2", "t14s3", "t14s4", "t14s5", "t15s1", "t15s2", "t15s3", "t16s1", "t16s2", "t16s3", "t17s1", "t17s2", "t17s3", "t18s1", "t18s2", "t18s3", "t19s1", "t19s2", "t19s3", "t20s1", "t20s2", "t20s3", "t21s1", "t21s2", "t21s3", "t22s1", "t22s2", "t23s1", "t23s2", "t23s3"].map((n) => './manga/p-' + n + '.webp')
const BADGE_WEEKS = ['2026-12-21', '2026-12-28']
const BADGES = [
  ...['bronce-6', 'oro-6', 'diamante-6', 'platino', 'platino-cuarto'],
  ...BADGE_WEEKS.flatMap((w) => [w + '/8', w + '/omamori-azul', w + '/omamori-verde']),
  ...Array.from({ length: 7 }, (_, i) => ['2026-12-21/' + (i + 1), '2026-12/0' + (i + 1)]).flat(), // ya no se ganan, pero pueden seguir de foto
].map((n) => './badges/' + n + '.webp')
const SHOP = ['lazo', 'lazo-oro', 'omamori-oro', 'perla', 'pergamino-arriba', 'pergamino-centro', 'pergamino-pie', 'pergamino-espiritu', 'papel-mapa', 'sello', 'bambu-verde', 'bambu-seco', 'x2', 'x3', 'x2-destape', 'x3-destape', 'protector', 'protector-suelto', 'daruma', 'daruma-ojo', 'bolsa-suelto', 'onigiri', 'dango', 'examen-n5', 'examen-n4', 'examen-n5-suelto', 'examen-n4-suelto', 'pergamino', 'microfono', 'perlas-50', 'perlas-150', 'perlas-500', 'perlas-2000', ...'manana pescado compra domingo musico gato parque calor amigos futbol tarde noche lluvia cumple carta fuji medico bici bolsas sueno tele pelota montana lapiz autobus karaoke pintor frio visita deseo carrera recado museo biblioteca aparcar receta secreto excursion aventura findes resfriado plan ayuda futuro ahorro reto olvido pesca rutina baile primavera abuela chocho hato kagome katatsumuri komoriuta momotaro musunde sakura toryanse usagi usagikame yuki'.split(' ').map((id) => 'marcas/' + id), 'tienda', 'proximamente', ...['soba', 'encurtidos', 'izakaya', 'wagashi', 'profesor', 'pincel', 'origami', 'kintsugi', 'te'].map((e) => 'exp-' + e), ...['gastronomia', 'clases', 'cultura', 'avatares', 'alimentos', 'promociones'].map((c) => 'cab-' + c), ...['viaje', 'merienda', 'ainu'].map((p) => 'promo-' + p)].map((n) => './shop/' + n + '.webp')
const AVATARS = ['neko', 'onigiri', 'kappa', 'taiyaki', 'tanuki', 'kitsune', 'maneki', 'samurai', 'usagi', 'peonza', 'kokeshi', 'espejo', 'pincel', 'cojin', 'pergamino', 'abaco', 'bento', 'temari', 'campanilla', 'kendama', 'furoshiki', 'piedra'].map((n) => './avatar/' + n + '.webp')
/** Animaciones por estado de ánimo: las de SHEETS, en data/animos.ts */
const ANIMOS = ['neko/rock', 'neko/ninja', 'neko/samurai', 'neko/abanicos', 'neko/taiko', 'neko/sushi', 'neko/aseo', 'neko/caja', 'neko/triste', 'neko/enfadado', 'neko/agotado', 'kasa/rock', 'kasa/abanicos', 'kasa/dango', 'kasa/triste', 'kasa/enfadado', 'kasa/agotado', ...['carpa', 'daruma', 'tambor', 'taza', 'abanico', 'sandalia', 'kotatsu', 'piedra', 'peonza', 'kokeshi', 'espejo', 'tetera', 'zorro', 'farolillo', 'armadura', 'mortero'].flatMap((y) => ['euforico', 'animado', 'contento', 'triste', 'enfadado', 'agotado'].map((a) => y + '/' + a)), ...['neko', 'carpa', 'daruma', 'kasa', 'tambor', 'taza', 'abanico', 'sandalia', 'kotatsu', 'piedra', 'peonza', 'kokeshi', 'espejo', 'pincel', 'cojin', 'pergamino', 'abaco', 'bento', 'temari', 'campanilla', 'kendama', 'furoshiki', 'tetera', 'zorro', 'farolillo', 'armadura', 'mortero'].flatMap((y) => [y + '/pensativo', y + '/comiendo'])].map((n) => './animos/' + n + '.webp')
const DUEL = [...['vs', 'kami', 'yokai'], ...['neko', 'carpa', 'daruma', 'kasa', 'tambor', 'taza', 'abanico', 'sandalia', 'kotatsu', 'piedra', 'peonza', 'kokeshi', 'espejo', 'tetera', 'zorro', 'farolillo', 'armadura', 'mortero'].map((n) => 'caras/' + n)].map((n) => './duelo/' + n + '.webp')
/** Mapas y animales de la Ruta (src/data/route.ts) */
const ROUTE = [...['edo', 'nikko', 'akita', 'hokkaido', 'nagano', 'shirakawa', 'kioto', 'kumano', 'osaka', 'miyajima', 'matsuyama', 'aso', 'okinawa'].flatMap((z) => [1, 2, 3].map((k) => z + '-' + k)), ...COVERS.concat(SUBS, Array.from({ length: 13 }, (_, i) => `/t${String(i + 1).padStart(2, '0')}.webp`)).flatMap((f) => (/\/(t(?:0[1-9]|1[0-3])(s\d+)?)\.webp/.test(f) ? ['c-' + RegExp.$1, 'h-' + RegExp.$1] : [])), 'nube-1', 'nube-2', 'pie', 'nubes', 'cima', 'estaciones', 'nieve', 't-vocab', 't-grammar', 't-test', ...[1, 2, 3, 4, 5, 6].map((n) => 'torii-' + n), ...['gato', 'mono', 'perro', 'oso', 'rana', 'vaca', 'zorro', 'cuervo', 'pulpo', 'ciervo', 'tanuki', 'caballo', 'tortuga', 'castillo'].map((n) => 'a-' + n)].map((n) => './ruta/' + n + '.webp')
const MISSION = ['jizo', 'fuji', 'onsen', 'templo', 'pagoda', 'arrozal', 'cedros', 'carpas', 'torii', 'hortensias', 'festival', 'luciernagas', 'luna', 'arces', 'zorros', 'te'].map((n) => './mision/' + n + '.webp')
/** Relatos de «Conoce más sobre Japón» (content/cultura.txt), seis dibujos cada uno */
const TALES = ['maneki', 'jinja', 'namahage', 'onsen', 'taue', 'inari', 'tengu', 'yatai', 'miyajima', 'tanuki', 'yabusame', 'urashima'].flatMap((t) => [1, 2, 3, 4, 5, 6].map((n) => './relatos/' + t + '-' + n + '.webp'))
/** Mitología e historia (content/leyendas.txt), seis dibujos cada uno */
const LEGENDS = ['izanagi', 'cueva', 'orochi', 'inaba', 'sakuya', 'hoori', 'himiko', 'genji', 'genpei', 'mongoles', 'unificadores', 'barcos'].flatMap((t) => [1, 2, 3, 4, 5, 6].map((n) => './leyendas/' + t + '-' + n + '.webp'))
// Espíritus (src/data/spirits.ts), sus piedras y su comida
const SPIRITS = [
  ...['neko', 'carpa', 'daruma', 'kasa', 'tambor', 'taza', 'abanico', 'sandalia', 'kotatsu', 'piedra', 'peonza', 'kokeshi', 'espejo', 'pincel', 'cojin', 'pergamino', 'abaco', 'bento', 'temari', 'campanilla', 'kendama', 'furoshiki', 'tetera', 'zorro', 'farolillo', 'armadura', 'mortero'].flatMap((s) => [s + '/cuerpo', ...['desmayado', 'enfermo', 'triste', 'hambre', 'tocado', 'receloso', 'contento', 'feliz', 'flipando'].flatMap((m) => [s + '/' + m, s + '/suelto/' + m])]),
  'piedras/kami', 'piedras/yokai', 'pieza', ...['dango', 'onigiri'].map((f) => 'comida/' + f),
].map((n) => './spirits/' + n + '.webp')
/** El animal de cada zona de la Ruta: en su header de Home y en la lista de zonas */
const ZONES = ['edo', 'nikko', 'akita', 'hokkaido', 'nagano', 'shirakawa', 'kioto', 'kumano', 'osaka', 'miyajima', 'matsuyama', 'aso', 'okinawa'].flatMap((n) => [`./media/zona-${n}.webp`, `./cards/zona-${n}.webp`])
/** Los dibujos sin fondo de los minijuegos (scripts/cut_juegos.py) */
const GAMES = ['agenda', 'agua', 'aparcamiento', 'bandeja', 'bol', 'caja', 'caja-abierta', 'caja-cerrada', 'calendario', 'cebolleta', 'cesta', 'chashu', 'cortina', 'esfera', 'ficha', 'fideos', 'fresa', 'habitacion', 'hielo', 'huevo-cocido', 'k-boli', 'k-calendario', 'k-cuaderno', 'k-diccionario', 'k-gafas-sol', 'k-mascarilla', 'k-pantalon', 'k-panuelos', 'k-pasaporte', 'k-revista', 'k-toalla', 'lampara', 'libro-abierto', 'libro-cerrado', 'maiz', 'maleta', 'marco', 'mochila', 'mundo', 'nevera-abierta', 'nevera-cerrada', 'nori', 'olla', 'onigiri', 'paisaje', 'plato', 'puerta-hoja', 'puerta-marco', 'salmon', 'seta', 'tele', 'v-abrigo', 'v-arroz', 'v-billete', 'v-bolso', 'v-cafe', 'v-camara', 'v-camisa', 'v-caramelo', 'v-carne', 'v-carta', 'v-cerveza', 'v-chocolate', 'v-conejo', 'v-corbata', 'v-curry', 'v-flor', 'v-gafas', 'v-gato', 'v-guitarra', 'v-hamburguesa', 'v-helado', 'v-jamon', 'v-lapiz', 'v-leche', 'v-libro', 'v-limon', 'v-llave', 'v-mandarina', 'v-manzana', 'v-mapa', 'v-melon', 'v-mermelada', 'v-pan', 'v-paraguas', 'v-patata', 'v-perro', 'v-platano', 'v-queso', 'v-ramen', 'v-regalo', 'v-reloj', 'v-silla', 'v-sombrero', 'v-sushi', 'v-tarta', 'v-te', 'v-tomate', 'v-verdura', 'v-vino', 'v-zapatos', 'v-zumo', 'ventana-abierta', 'ventana-hoja', 'ventana-marco', 'ventilador', 'zanahoria'].map((n) => './games/' + n + '.webp')
/** «Feliz año» (NewYear.tsx) */
const ZODIAC = ['rata', 'buey', 'tigre', 'conejo', 'dragon', 'serpiente', 'caballo', 'oveja', 'mono', 'gallo', 'perro', 'jabali'].map((n) => './zodiaco/' + n + '.webp')
/** Lo que dice cada espíritu al comer (scripts/voces_comer.py): los de SPIRIT_ARTS */
const COMER = ['neko', 'carpa', 'daruma', 'kasa', 'tambor', 'taza', 'abanico', 'sandalia', 'kotatsu', 'piedra', 'peonza', 'kokeshi', 'espejo', 'pincel', 'cojin', 'pergamino', 'abaco', 'bento', 'temari', 'campanilla', 'kendama', 'furoshiki', 'tetera', 'zorro', 'farolillo', 'armadura', 'mortero'].map((n) => './sounds/comer/' + n + '.m4a')
const FILES = ['./', './index.html', './manifest.webmanifest', './sounds/taiko.m4a', ...['guitarra', 'shamisen', 'canto', 'ninja', 'espada', 'golpe', 'mazo', 'baila', 'baila-neko', 'baila-kasa', 'palillos', 'tamborilero', 'comer', 'comer-neko', 'aseo', 'caja', 'triste', 'enfadado', 'enfadado-kasa', 'enfadado-cara', 'enfadado-neko', 'agotado', 'agotado-lento', 'agotado-cara', 'rebote', 'cascabel', 'suave'].map((n) => './sounds/capas/' + n + '.m4a'), ...COMER, './sounds/fallo.m4a', './sounds/matsuri.m4a', './sounds/victoria.m4a', './sounds/invocacion.m4a', './sounds/calabaza-2.m4a', './sounds/calabaza-3.m4a', './perfil/estudio.webp', './perfil/invitar.webp', ...['carta', 'corazon-1', 'corazon-2', 'aplauso-1', 'aplauso-2', 'risa-1', 'risa-2'].map((n) => './amigos/' + n + '.webp'), ...['crema', 'salmon', 'mostaza', 'tres'].flatMap((n) => [`./nubes/${n}-i.webp`, `./nubes/${n}-d.webp`]), ...AVATARS, ...SHOP, './fonts/fredoka.woff2', ...COVERS, ...ANIMOS, ...ICONS, ...SUBS, ...CARDS, ...HEADS, ...SCENES, ...SIGNS, ...MISSION, ...TALES, ...DUEL, ...SONGS, ...TALKS, ...JLPT, './media/japon.webp', './media/desbloqueo.webp', './media/desbloqueo-suelto.webp', './media/alfabetos.webp', './media/leyendas.webp', ...['buscar', 'favoritos', 'ruta', 'alfabetos', 'reels', 'misiones', 'leyendas', 'vocabulario', 'karaoke', 'historietas', 'guerrilla', 'gangas', 'n5', 'n4'].map((n) => './burbujas/' + n + '.webp'), ...['alfabetos', 'leyendas', 'vocabulario', 'japon', 'karaoke', 'historietas', 'guerrilla', 'practica-n5', 'practica-n4', 'misiones', 'estudiar', 'gangas', 'examen-n5', 'examen-n4'].map((n) => './media/trama-' + n + '.webp'), './media/examen-n5.webp', './media/examen-n4.webp', './media/karaoke.webp', './media/historietas.webp', './media/guerrilla.webp', './media/misiones.webp', './media/estudiar.webp', './media/practica-n5.webp', './media/practica-n4.webp', ...ZONES, './media/vocabulario.webp', ...['favoritos', 'alfabetos', 'leyendas', 'japon', 'karaoke', 'historietas', 'vocabulario', 'misiones', 'practica-n5', 'practica-n4'].map((n) => './heads/' + n + '.webp'), './media/gangas.webp', ...ROUTE, ...POSTERS, ...MANGA, ...OWN_MANGA, ...BADGES, ...SPIRITS, ...GAMES, ...ZODIAC, ...LEGENDS]
/** El paisaje de los lados de la Ruta, que solo se pide en pantallas anchas, y los marcos de cada año, que se ven de uno en uno. No se baja de antemano, pero quien ya lo tiene lo conserva y actualiza */
const SIDES = ['edo', 'nikko', 'akita', 'hokkaido', 'nagano', 'shirakawa', 'kioto', 'kumano', 'osaka', 'miyajima', 'matsuyama', 'aso', 'okinawa', 'pie', 'cima'].flatMap((z) => [`./ruta/${z}-izq.webp`, `./ruta/${z}-der.webp`])
  .concat(['rata', 'buey', 'tigre', 'conejo', 'dragon', 'serpiente', 'caballo', 'oveja', 'mono', 'gallo', 'perro', 'jabali'].flatMap((a) => ['bronce', 'oro', 'diamante', 'platino'].map((m) => `./badges/anual/${a}-${m}.webp`)))
/** Huella de cada archivo de esta versión; la escribe vite.config.ts al compilar */
const HASHES = {}
const PAGE = ['./', './index.html', './manifest.webmanifest']
const hash = async (body) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', body))].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('')
const inOlds = async () => Promise.all((await caches.keys()).filter((k) => k !== CACHE && k !== NOTES).reverse().map((k) => caches.open(k)))
/** La respuesta, leída entera, si es la de esta versión. Se lee una sola vez */
const exact = async (res, f) => {
  if (!res) return
  const body = await res.arrayBuffer()
  if ((await hash(body)) === HASHES[f]) return new Response(body, { headers: { 'content-type': res.headers.get('content-type') ?? '' } })
}
/** Solo la página: con ella la versión nueva ya puede entrar. Los dibujos se guardan después (fill) */
async function fillPage() {
  const mine = await caches.open(CACHE)
  // Si se para a medias, se deja: se vuelve a intentar al buscar versión
  const get = async (f) => { const res = await fetch(new Request(f, { cache: 'no-cache' }), { signal: AbortSignal.timeout(90_000) }); if (!res.ok) throw new Error(`${f}: ${res.status}`); return res }
  const body = await (await get('./')).arrayBuffer(), page = () => new Response(body, { headers: { 'content-type': 'text/html; charset=utf-8' } })
  await Promise.all([mine.put('./index.html', page()), mine.put('./', page()), get('./manifest.webmanifest').then((res) => mine.put('./manifest.webmanifest', res))])
}
/** Mala conexión (Safari no lo dice): se baja de uno en uno, para no quitarle sitio a lo que se está viendo */
const isSlow = () => { const c = navigator.connection; return !!c && (c.saveData || (c.effectiveType && c.effectiveType !== '4g') || c.downlink < 1.5) }
/**
 * Guarda lo que falte, con la app ya abierta. Aprovecha de las versiones anteriores lo que no ha cambiado, así que solo se descarga lo nuevo, y al acabar las borra.
 * Si falla una imagen, se pide por red al usarla, o la próxima vez que se abra la app. Si se corta a medias, lo ya guardado se conserva.
 */
async function fill() {
  const mine = await caches.open(CACHE), olds = await inOlds()
  const have = new Set((await mine.keys()).map((r) => r.url))
  const get = async (f) => {
    if (have.has(new URL(f, self.location).href)) return
    for (const c of olds) { const hit = await exact(await c.match(f), f); if (hit) return mine.put(f, hit) }
    const res = await fetch(new Request(f, { cache: 'no-cache' }))
    // Una imagen que no coincide es de otra versión, aún en la red de GitHub: no se guarda
    const good = res.ok && (await exact(res, f))
    if (good) return mine.put(f, good)
    throw new Error(f)
  }
  const had = new Set((await Promise.all(olds.map((c) => c.keys()))).flat().map((r) => r.url))
  const todo = [...FILES.filter((f) => !PAGE.includes(f)), ...SIDES.filter((f) => had.has(new URL(f, self.location).href))]
  // Los audios, los últimos
  todo.sort((a, b) => a.endsWith('.m4a') - b.endsWith('.m4a'))
  let failed = 0
  await Promise.all(Array.from({ length: isSlow() ? 1 : 4 }, async () => { for (let f; !other() && (f = todo.shift()); ) await get(f).catch(() => { failed++ }) }))
  // Las anteriores hacen falta mientras quede mucho por guardar: sin conexión, sus dibujos sirven
  if (other()) return false
  if (failed < 20) await Promise.all((await caches.keys()).filter((k) => k !== CACHE && k !== NOTES).map((k) => caches.delete(k)))
}
/** Hay otra versión en camino: lo que falte lo guarda ella */
const other = () => self.registration.installing || self.registration.waiting
let filling, filled = false
/** Con la app ya abierta, un rato después, y una sola vez aunque se pida muchas. */
const fillLater = () => filled ? undefined : (filling ??= new Promise((ok) => setTimeout(ok, 5000))
  .then(() => (other() ? undefined : fill().then((done) => { filled = done !== false }))).catch(() => {}).finally(() => { filling = undefined }))
// La versión nueva entra en cuanto tiene su página, sin esperar a los dibujos. Mientras se activa, la app no puede abrirse: ahí no se hace nada más
self.addEventListener('install', (e) => { e.waitUntil(fillPage().then(() => self.skipWaiting())) })
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()) })
/** Lo guardado: primero lo de esta versión; si aún no está, lo de las anteriores */
const kept = async (req) => {
  const hit = await (await caches.open(CACHE)).match(req)
  if (hit) return hit
  for (const c of await inOlds()) { const old = await c.match(req); if (old) return old }
}
/** Lo que se espera a la red antes de abrir la app con lo guardado. Si había versión nueva, lib/updates.ts la trae enseguida */
const PAGE_MS = 1000
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  const url = new URL(e.request.url)
  if (url.origin !== self.location.origin) return // Cuentas y sincronización siempre por red
  e.waitUntil(fillLater())
  if (url.pathname.endsWith('/version.txt')) return // Qué versión hay publicada (lib/updates.ts)
  // La página (index.html) va primero por red para recibir actualizaciones; sin red o si GitHub falla, desde caché.
  if (e.request.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/')) {
    // no-cache: GitHub Pages deja guardar la página 10 minutos y, sin esto, al reabrir la app podía salir la versión anterior.
    // Se espera a tenerla entera: si empezara a llegar y se parase, la app no se abriría ni recurriría a lo guardado.
    const net = fetch(e.request, { cache: 'no-cache' }).then(async (res) => {
      if (!res.ok) throw new Error(res.status)
      const body = await res.arrayBuffer(), copy = () => new Response(body, { headers: { 'content-type': res.headers.get('content-type') ?? 'text/html; charset=utf-8' } })
      e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy())).catch(() => {}))
      return copy()
    })
    const saved = () => kept(e.request).then((hit) => hit || kept('./index.html')).catch(() => undefined)
    const slow = new Promise((ok) => setTimeout(ok, PAGE_MS)).then(saved).then((hit) => hit || net)
    const page = Promise.race([net, slow]).catch(() => saved().then((hit) => hit || Response.error()))
    e.respondWith(page)
    e.waitUntil(net.catch(() => {}))
    return
  }
  // Imágenes y demás: caché primero. Las de una versión anterior solo valen si no han cambiado o no hay red.
  e.respondWith((async () => {
    const mine = await caches.open(CACHE), hit = await mine.match(e.request)
    if (hit) return hit
    const f = '.' + url.pathname.slice(new URL('./', self.location).pathname.length - 1)
    for (const c of await inOlds()) { const old = await c.match(e.request); if (old) { const good = HASHES[f] ? await exact(old, f) : old; if (good) return good } }
    return fetch(e.request, { cache: 'no-cache' }).then((res) => { if (res.ok) e.waitUntil(mine.put(e.request, res.clone()).catch(() => {})); return res })
      .catch(async (err) => { const old = await kept(e.request); if (old) return old; throw err })
  })())
})
// Avisos (lib/reminders.ts). El dispositivo pide enseñar siempre algo al recibirlos: solo se callan los pocos que llegan cuando ya no tocan.
/** Lo que la app deja escrito para ellos: qué dice el espíritu, hasta cuándo vive la racha y qué tests siguen a medias */
const NOTES = 'nekongo-avisos'
const readNote = () => caches.open(NOTES).then((c) => c.match('./nota')).then((r) => r && r.json()).catch(() => undefined)
const testPush = (level, q, note) => note && !note.tests.includes(level) ? undefined : self.registration.showNotification(`Tu Test JLPT ${level} te espera`, {
  body: `Lo dejaste por la pregunta ${Number(q) || 1}. Toca para continuar donde estabas.`, icon: note?.icono ?? './iconos/neko.png', tag: `continuar-${level}`, lang: 'es', data: { continuar: level },
})
/** El de las 20:00: cada día con una cara y, cuando ya han salido todas, con otra frase */
function streakPush(note) {
  const now = new Date(), two = (n) => String(n).padStart(2, '0'), today = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`
  if (note?.hecho === today) return
  const hours = Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now) / 3_600_000)
  const alive = note && note.racha > 0 && today <= note.viva
  const { cara, says } = ((list) => list[turn(now) % list.length])(note?.voces ?? [{ cara: './spirits/neko/triste.webp', says: [{ title: 'Miau… ¿miau?', body: 'Hoy no te he visto practicar. Quedan menos de {quedan} para terminar el día, {racha} ¡Ganbaree!' }] }])
  const { title, body } = says[Math.floor(turn(now) / 3) % says.length]
  return self.registration.showNotification(title, {
    body: body.replace('{quedan}', hours === 1 ? '1 hora' : `${hours} horas`).replace('{racha}', !note || (alive && note.racha === 1) ? '¡no pierdas tu racha!' : alive ? `¡no pierdas tu racha de ${note.racha} días!` : '¡empieza hoy una racha nueva!'),
    icon: cara, tag: 'racha', lang: 'es', data: {},
  })
}
/** Número de día, para ir por turnos */
const turn = (d) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000)
self.addEventListener('push', (e) => {
  let d = {}
  try { d = e.data.json().data ?? {} } catch { /* sin datos */ }
  const level = ['N5', 'N4'].find((l) => l === d.continuar)
  e.waitUntil(readNote().then((note) => (level ? testPush(level, d.q, note) : streakPush(note))))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const { continuar } = e.notification.data ?? {}
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((open) => {
    if (!open[0]) return self.clients.openWindow(continuar ? `./?continuar=${continuar}` : './')
    if (continuar) open[0].postMessage({ continuar })
    return open[0].focus()
  }))
})
