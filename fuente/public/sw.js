// Cache-first: la app entera vive en index.html, así que funciona sin conexión.
const CACHE = 'nihongo-n5-v10'
const COVERS = [...Array.from({ length: 23 }, (_, i) => 't' + String(i + 1).padStart(2, '0')), 'home', 'exam'].map((c) => './covers/' + c + '.webp')
const ICONS = ["ajustes", "alfabetos", "audio", "error", "examen", "lock", "mute", "perfil", "racha", "repaso", "temas", "teoria", "tiempo", "trofeo", "vocab", "xp"].map((n) => './icons/' + n + '.webp')
const SUBS = ["t01s1", "t01s2", "t01s3", "t01s4", "t02s1", "t02s2", "t02s3", "t03s1", "t03s2", "t03s3", "t04s1", "t04s2", "t04s3", "t04s4", "t05s1", "t05s2", "t05s3", "t06s1", "t06s2", "t06s3", "t06s4", "t07s1", "t07s2", "t07s3", "t07s4", "t08s1", "t08s2", "t08s3", "t08s4", "t09s1", "t09s2", "t09s3", "t09s4", "t10s1", "t10s2", "t10s3", "t10s4", "t11s1", "t11s2", "t11s3", "t11s4", "t12s1", "t12s2", "t12s3", "t13s1", "t13s2", "t13s3", "t13s4", "t14s1", "t14s2", "t14s3", "t14s4", "t14s5", "t15s1", "t15s2", "t15s3", "t16s1", "t16s2", "t16s3", "t17s1", "t17s2", "t17s3", "t18s1", "t18s2", "t18s3", "t19s1", "t19s2", "t19s3", "t20s1", "t20s2", "t20s3", "t21s1", "t21s2", "t21s3", "t22s1", "t22s2", "t23s1", "t23s2", "t23s3"].map((n) => './subs/' + n + '.webp')
const CARDS = ["extra", "hira-basico", "hira-combinado", "hira-dakuten", "kanji-adjetivos", "kanji-dias", "kanji-lugares", "kanji-numeros", "kanji-personas", "kanji-verbos", "kata-basico", "kata-combinado", "kata-dakuten", "kata-extranjero", "voc-adjI", "voc-adjNa", "voc-aficiones", "voc-casa", "voc-ciudad", "voc-clima", "voc-comida", "voc-compras", "voc-cuerpo", "voc-expresiones", "voc-familia", "voc-numeros", "voc-paises", "voc-personas", "voc-profesiones", "voc-salud", "voc-tiempo", "voc-transporte", "voc-verbos"].map((n) => './cards/' + n + '.webp')
const SONGS = ['musunde', 'chocho', 'momotaro', 'usagikame', 'hato', 'katatsumuri', 'sakura'].flatMap((n) => ['./songs/' + n + '.m4a', './media/' + n + '.webp'])
const MANGA = ['./media/manga.webp', ...Array.from({ length: 23 }, (_, i) => './manga/' + String(i + 1).padStart(2, '0') + '.webp')]
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.png', './fonts/fredoka.woff2', ...COVERS, ...ICONS, ...SUBS, ...CARDS, ...SONGS, ...MANGA]
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()))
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
    e.respondWith(fetch(e.request).then(put).catch(() => caches.match(e.request).then((hit) => hit || caches.match('./index.html'))))
    return
  }
  // Imágenes y demás: caché primero.
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then(put)))
})
