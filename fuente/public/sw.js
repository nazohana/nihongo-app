// Cache-first: la app entera vive en index.html, así que funciona sin conexión.
const CACHE = 'nihongo-n5-v77'
const COVERS = [...Array.from({ length: 23 }, (_, i) => 't' + String(i + 1).padStart(2, '0')), 'home', 'gato-pulgar', 'gato-banzai', 'gato-bandana', 'exam', 'exam-n4'].map((c) => './covers/' + c + '.webp')
const ICONS = ["ajustes", "alfabetos", "audio", "error", "examen", "lock", "mute", "perfil", "racha", "racha-triste", "repaso", "temas", "teoria", "tiempo", "trofeo", "vocab", "xp"].map((n) => './icons/' + n + '.webp')
const SUBS = ["t01s1", "t01s2", "t01s3", "t01s4", "t02s1", "t02s2", "t02s3", "t03s1", "t03s2", "t03s3", "t04s1", "t04s2", "t04s3", "t04s4", "t05s1", "t05s2", "t05s3", "t06s1", "t06s2", "t06s3", "t06s4", "t07s1", "t07s2", "t07s3", "t07s4", "t08s1", "t08s2", "t08s3", "t08s4", "t09s1", "t09s2", "t09s3", "t09s4", "t10s1", "t10s2", "t10s3", "t10s4", "t11s1", "t11s2", "t11s3", "t11s4", "t12s1", "t12s2", "t12s3", "t13s1", "t13s2", "t13s3", "t13s4", "t14s1", "t14s2", "t14s3", "t14s4", "t14s5", "t15s1", "t15s2", "t15s3", "t16s1", "t16s2", "t16s3", "t17s1", "t17s2", "t17s3", "t18s1", "t18s2", "t18s3", "t19s1", "t19s2", "t19s3", "t20s1", "t20s2", "t20s3", "t21s1", "t21s2", "t21s3", "t22s1", "t22s2", "t23s1", "t23s2", "t23s3"].map((n) => './subs/' + n + '.webp')
const CARDS = ["extra", "hira-basico", "hira-combinado", "hira-dakuten", "kanji-adjetivos", "kanji-dias", "kanji-lugares", "kanji-numeros", "kanji-personas", "kanji-verbos", "kata-basico", "kata-combinado", "kata-dakuten", "kata-extranjero", "voc-adjI", "voc-adjNa", "voc-aficiones", "voc-casa", "voc-ciudad", "voc-clima", "voc-comida", "voc-compras", "voc-cuerpo", "voc-expresiones", "voc-familia", "voc-naturaleza", "voc-numeros", "voc-paises", "voc-personas", "voc-profesiones", "voc-salud", "voc-tiempo", "voc-transporte", "voc-verbos"].map((n) => './cards/' + n + '.webp')
const SCENES = ["aire", "avion", "ayudar", "bailar", "banar", "beber", "bici", "caminar", "cantar", "cocinar", "comer", "comprar", "correr", "cruzar", "dar", "descansar", "despertar", "dientes", "dormido", "dormir", "escribir", "esperar", "feliz", "fiebre", "foto", "fuji", "futbol", "gato-debajo", "gato-dentro", "gato-encima", "gato-roba", "guitarra", "lanzar", "leer", "limpiar", "maleta", "medico", "mojarse", "montana", "musica", "nadar", "no-bici", "no-comer", "no-fotos", "nubes", "paraguas", "pastilla", "pescado", "pintar", "plato-vacio", "platos", "prestar", "prisa", "recoger", "regalo", "salir", "sombrero", "tele", "telefono", "tren", "tren-perdido", "v-agua", "v-animado", "v-arbol", "v-arroz", "v-aseo", "v-avion", "v-banco", "v-banera", "v-barato", "v-biblioteca", "v-bici", "v-boca", "v-bolso", "v-bosque", "v-bus", "v-caballo", "v-cafe", "v-calor", "v-cama", "v-camisa", "v-carne", "v-caro", "v-casa", "v-cerdo", "v-cerveza", "v-cielo", "v-cine", "v-coche", "v-cocina", "v-conejo", "v-correos", "v-curry", "v-dificil", "v-divertido", "v-elefante", "v-escritorio", "v-escuela", "v-estacion", "v-estrella", "v-estudiante", "v-flor", "v-foto", "v-frio", "v-fruta", "v-fuego", "v-gafas", "v-gato", "v-grande", "v-guitarra", "v-habitacion", "v-hospital", "v-huevo", "v-insecto", "v-invierno", "v-isla", "v-lapiz", "v-leche", "v-libre", "v-libro", "v-llave", "v-lluvia", "v-luna", "v-madre", "v-mano", "v-manzana", "v-mar", "v-medico", "v-mono", "v-montana", "v-nevera", "v-nieve", "v-nublado", "v-nuevo", "v-ocupado", "v-ojo", "v-oreja", "v-oro", "v-otono", "v-padre", "v-pajaro", "v-pan", "v-paraguas", "v-parque", "v-pequeno", "v-perro", "v-pescado", "v-pez", "v-pie", "v-piedra", "v-primavera", "v-profesora", "v-puerta", "v-ramen", "v-regalo", "v-reloj", "v-rico", "v-rio", "v-silla", "v-sol", "v-sombrero", "v-super", "v-sushi", "v-taxi", "v-te", "v-tele", "v-templo", "v-tranquilo", "v-tren", "v-vaca", "v-ventana", "v-verano", "v-verdura", "v-viejo", "v-zapatos", "ventana", "volver"].map((n) => './scenes/' + n + '.webp')
const SONGS = ['musunde', 'chocho', 'momotaro', 'usagikame', 'hato', 'katatsumuri', 'sakura', 'usagi', 'kagome', 'toryanse', 'komoriuta', 'yuki'].flatMap((n) => ['./songs/' + n + '.m4a', './media/' + n + '.webp'])
const MANGA = [...Array.from({ length: 23 }, (_, i) => './manga/' + String(i + 1).padStart(2, '0') + '.webp'), ...Array.from({ length: 39 }, (_, i) => './manga/m' + String(i + 1).padStart(2, '0') + '.webp')]
const OWN_MANGA = ["t01s1", "t01s2", "t01s3", "t01s4", "t02s1", "t02s2", "t02s3", "t03s1", "t03s2", "t03s3", "t04s1", "t04s2", "t04s3", "t04s4", "t05s1", "t05s1b", "t05s2", "t05s3", "t06s1", "t06s2", "t06s3", "t06s4", "t07s1", "t07s2", "t07s3", "t07s4", "t08s1", "t08s2", "t08s3", "t08s4", "t09s1", "t09s2", "t09s3", "t09s4", "t10s1", "t10s2", "t10s3", "t10s4", "t11s1", "t11s2", "t11s3", "t11s4", "t12s1", "t12s1b", "t12s2", "t12s3", "t13s1", "t13s2", "t13s3", "t13s4", "t14s1", "t14s2", "t14s3", "t14s4", "t14s5", "t15s1", "t15s2", "t15s3", "t16s1", "t16s2", "t16s3", "t17s1", "t17s2", "t17s3", "t18s1", "t18s2", "t18s3", "t19s1", "t19s2", "t19s3", "t20s1", "t20s2", "t20s3", "t21s1", "t21s2", "t21s3", "t22s1", "t22s2", "t23s1", "t23s2", "t23s3"].map((n) => './manga/p-' + n + '.webp')
const BADGE_WEEKS = ['2026-12-21', '2026-12-28']
const BADGES = [
  ...['bronce-6', 'oro-6', 'diamante-6', 'platino', 'platino-cuarto', 'leyenda'],
  ...['rata', 'buey', 'tigre', 'conejo', 'dragon', 'serpiente', 'caballo', 'oveja', 'mono', 'gallo', 'perro', 'jabali'].map((a) => 'leyenda/' + a),
  ...BADGE_WEEKS.flatMap((w) => [w + '/8', w + '/puzzle', w + '/omamori']),
  ...Array.from({ length: 7 }, (_, i) => ['2026-12-21/' + (i + 1), '2026-12/0' + (i + 1)]).flat(), // ya no se ganan, pero pueden seguir de foto
].map((n) => './badges/' + n + '.webp')
const SHOP = ['lazo', ...['oro', 'diamante', 'platino'].flatMap((m) => ['lazo-' + m, 'omamori-' + m]), 'perla', 'pieza', 'bambu-verde', 'bambu-seco', 'x2', 'racha', 'tienda'].map((n) => './shop/' + n + '.webp')
const AVATARS = ['neko', 'onigiri', 'kappa', 'taiyaki', 'tanuki', 'kitsune', 'maneki', 'samurai', 'usagi'].map((n) => './avatar/' + n + '.webp')
const MISSION = ['jizo', 'fuji', 'onsen', 'templo', 'pagoda', 'arrozal', 'cedros', 'carpas', 'torii', 'hortensias', 'festival', 'luciernagas', 'luna', 'arces', 'zorros', 'te'].map((n) => './mision/' + n + '.webp')
const FILES = ['./', './index.html', './manifest.webmanifest', ...AVATARS, ...SHOP, './fonts/fredoka.woff2', ...COVERS, ...ICONS, ...SUBS, ...CARDS, ...SCENES, ...MISSION, ...SONGS, './media/karaoke.webp', './media/historietas.webp', ...MANGA, ...OWN_MANGA, ...BADGES]
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  )
})
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  const url = new URL(e.request.url)
  if (url.origin !== self.location.origin) return // GitHub (sincronización) siempre por red
  const put = (res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)) } return res }
  // La página (index.html) va primero por red para recibir actualizaciones; sin red, desde caché.
  if (e.request.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/')) {
    // no-cache: GitHub Pages deja guardar la página 10 minutos y, sin esto, al reabrir la app podía salir la versión anterior.
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(put).catch(() => caches.match(e.request).then((hit) => hit || caches.match('./index.html'))))
    return
  }
  // Imágenes y demás: caché primero.
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then(put)))
})
