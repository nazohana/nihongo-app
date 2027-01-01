/**
 * Uso de Nekongo, para Google Apps Script (script.google.com). Va en el MISMO proyecto que avisos.gs, en un archivo aparte: usa sus
 * funciones (leerCuenta, entrar, pedir) y su clave.
 *
 * Cada hora pasa las sesiones acabadas (`uso` en Firestore, las manda src/lib/usage.ts) a cuatro CSV de la carpeta «Nekongo: uso» del Drive
 * de su dueño, de donde las lee el dashboard, y las borra de Firestore. Borra también lo de quien retira el permiso o borra su cuenta
 * (`uso_baja`) y lo que tenga más de 25 meses.
 *
 * Para ponerlo en marcha, ejecuta una vez la función `activarUso` y da el permiso de Drive.
 */
var USO_CARPETA = 'Nekongo: uso'
var USO_COLUMNAS = {
  usuarios: ['usuario', 'alta', 'cuenta', 'plataforma', 'instalada', 'nivel', 'racha', 'tests', 'romaji', 'furigana', 'letra', 'anuncios'],
  sesiones: ['sesion', 'usuario', 'dia', 'hora', 'registrada', 'visitas', 'segundos', 'racha'],
  vistas: ['sesion', 'seccion', 'pantalla', 'vistas', 'segundos'],
  toques: ['sesion', 'seccion', 'pantalla', 'boton', 'toques'],
}
/** Una sesión se pasa cuando ya no puede seguir: la app la da por acabada a los 30 minutos */
var USO_ACABADA = 40 * 60000, USO_MESES = 25, USO_LOTE = 200

function activarUso() {
  pasarUso()
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'pasarUso') ScriptApp.deleteTrigger(t) })
  ScriptApp.newTrigger('pasarUso').timeBased().everyHours(1).create()
  console.log('LISTO: el uso se pasará cada hora a ' + abrirCarpetaUso().getUrl())
}

function pasarUso() {
  var turno = LockService.getScriptLock()
  if (!turno.tryLock(1000)) return
  try {
    var cuenta = leerCuenta(), clave = entrar(cuenta)
    var documentos = 'https://firestore.googleapis.com/v1/projects/' + cuenta.project_id + '/databases/(default)/documents'
    var bajas = consultarUso(documentos, clave, { from: [{ collectionId: 'uso_baja' }], limit: USO_LOTE })
    var fuera = {}
    bajas.forEach(function (d) { fuera[d.name.split('/').pop()] = new Date(d.fields.at.timestampValue).getTime() })
    Object.keys(fuera).forEach(function (u) {
      // Lo que aún no se ha pasado. Lo que se mida después de volver a dar permiso se queda
      var suyos = consultarUso(documentos, clave, { from: [{ collectionId: 'uso' }], where: { fieldFilter: { field: { fieldPath: 'u' }, op: 'EQUAL', value: { stringValue: u } } }, limit: 500 })
      borrarUso(documentos, clave, suyos.filter(function (d) { return Number(d.fields.fin.integerValue) <= fuera[u] }))
    })
    var docs = consultarUso(documentos, clave, {
      from: [{ collectionId: 'uso' }], orderBy: [{ field: { fieldPath: 'fin' } }], limit: USO_LOTE,
      where: { fieldFilter: { field: { fieldPath: 'fin' }, op: 'LESS_THAN', value: { integerValue: String(Date.now() - USO_ACABADA) } } },
    })
    var limite = new Date(); limite.setMonth(limite.getMonth() - USO_MESES)
    var desde = limite.toISOString().slice(0, 10), carpeta = abrirCarpetaUso()
    var tablas = {}; Object.keys(USO_COLUMNAS).forEach(function (k) { tablas[k] = leerTablaUso(carpeta, k) })

    var nuevas = {}
    docs.forEach(function (d) { nuevas[d.name.split('/').pop()] = true })
    var quitadas = {}
    // Si la vez anterior se cortó antes de borrar de Firestore, la sesión ya está: se sustituye
    tablas.sesiones = tablas.sesiones.filter(function (s) {
      var queda = !nuevas[s.sesion] && s.dia >= desde && !(s.usuario in fuera)
      if (!queda) quitadas[s.sesion] = true
      return queda
    })
    ;['vistas', 'toques'].forEach(function (k) { tablas[k] = tablas[k].filter(function (f) { return !quitadas[f.sesion] && !nuevas[f.sesion] }) })
    var gente = {}
    tablas.usuarios.forEach(function (u) { if (!(u.usuario in fuera)) gente[u.usuario] = u })

    docs.forEach(function (d) {
      var id = d.name.split('/').pop(), u = d.fields.u.stringValue, x
      // Lo escribe cualquiera que abra la app: lo que no tenga la forma esperada se descarta
      try { x = JSON.parse(d.fields.data.stringValue) } catch (e) { return }
      if (!x || !/^\d{4}-\d\d-\d\d$/.test(x.dia) || !Array.isArray(x.vistas) || !Array.isArray(x.toques) || !x.perfil) return
      var vistas = x.vistas.slice(0, 80), p = x.perfil, conCuenta = u.slice(0, 2) === 'a-' ? 0 : 1
      tablas.sesiones.push({ sesion: id, usuario: u, dia: x.dia, hora: numUso(x.hora), registrada: conCuenta, visitas: numUso(x.visitas), segundos: vistas.reduce(function (n, v) { return n + numUso(v[3]) }, 0), racha: numUso(p.racha) })
      vistas.forEach(function (v) { tablas.vistas.push({ sesion: id, seccion: v[0], pantalla: v[1], vistas: numUso(v[2]), segundos: numUso(v[3]) }) })
      x.toques.slice(0, 200).forEach(function (t) { tablas.toques.push({ sesion: id, seccion: t[0], pantalla: t[1], boton: t[2], toques: numUso(t[3]) }) })
      var antes = gente[u]
      gente[u] = { usuario: u, alta: antes && antes.alta < p.alta ? antes.alta : p.alta, cuenta: conCuenta, plataforma: p.plataforma, instalada: numUso(p.instalada), nivel: numUso(p.nivel), racha: numUso(p.racha), tests: numUso(p.tests), romaji: numUso(p.romaji), furigana: numUso(p.furigana), letra: numUso(p.letra), anuncios: 0 }
    })
    var activos = {}
    tablas.sesiones.forEach(function (s) { activos[s.usuario] = true })
    tablas.usuarios = Object.keys(gente).filter(function (u) { return activos[u] }).map(function (u) { return gente[u] })
    Object.keys(tablas).forEach(function (k) { guardarTablaUso(carpeta, k, tablas[k]) })
    borrarUso(documentos, clave, docs.concat(bajas))
    console.log('Uso: ' + docs.length + ' sesiones pasadas y ' + bajas.length + ' bajas.')
  } finally { turno.releaseLock() }
}

function numUso(x) { var n = Number(x); return isFinite(n) && n >= 0 ? n : 0 }
function consultarUso(documentos, clave, consulta) {
  var res = pedir(documentos + ':runQuery', clave, { structuredQuery: consulta })
  if (res.estado !== 200) throw new Error('No se ha podido leer el uso (' + res.estado + ')')
  return JSON.parse(res.texto).filter(function (f) { return f.document }).map(function (f) { return f.document })
}
/** Solo si no han cambiado desde que se leyeron */
function borrarUso(documentos, clave, docs) {
  docs.forEach(function (d) {
    var res = pedir(documentos + ':commit', clave, { writes: [{ delete: d.name, currentDocument: { updateTime: d.updateTime } }] })
    if ([200, 400, 404, 409].indexOf(res.estado) < 0) throw new Error('No se ha podido borrar de Firestore (' + res.estado + ')')
  })
}

function abrirCarpetaUso() {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('USO_CARPETA')
  if (id) { try { var c = DriveApp.getFolderById(id); if (!c.isTrashed()) return c } catch (e) { console.log('No se puede abrir la carpeta anterior: se crea otra.') } }
  var nueva = DriveApp.createFolder(USO_CARPETA)
  props.setProperty('USO_CARPETA', nueva.getId())
  return nueva
}
function archivoUso(carpeta, k) { var f = carpeta.getFilesByName('uso-' + k + '.csv'); return f.hasNext() ? f.next() : null }
function leerTablaUso(carpeta, k) {
  var f = archivoUso(carpeta, k)
  if (!f) return []
  var filas = Utilities.parseCsv(f.getBlob().getDataAsString('UTF-8')), cols = filas.shift() || []
  return filas.map(function (r) { var o = {}; cols.forEach(function (c, i) { o[c] = r[i] }); return o })
}
function guardarTablaUso(carpeta, k, filas) {
  // El apóstrofo evita que una hoja de cálculo tome un texto por una fórmula
  var celda = function (v) { var s = String(v == null ? '' : v).slice(0, 80).replace(/[\r\n]+/g, ' '); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s }
  var texto = [USO_COLUMNAS[k].join(',')].concat(filas.map(function (f) { return USO_COLUMNAS[k].map(function (c) { return celda(f[c]) }).join(',') })).join('\n')
  var f = archivoUso(carpeta, k)
  if (f) f.setContent(texto); else carpeta.createFile('uso-' + k + '.csv', texto, 'text/csv')
}
