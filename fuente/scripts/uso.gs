/**
 * Uso de Nekongo, para Google Apps Script (script.google.com). Va en el MISMO proyecto que avisos.gs, en un archivo aparte: usa sus
 * funciones (leerCuenta, entrar, pedir) y su clave.
 *
 * Cada hora suma los paquetes anónimos que manda la app (`uso` en Firestore, src/lib/usage.ts) a los totales de `uso.csv`, en la carpeta
 * «Nekongo: uso» del Drive de su dueño, y los borra. De ese archivo lee el dashboard. Las rachas salen del ranking: cuántas cuentas
 * han llegado a dos días o más cada mes. Lo que tiene más de 25 meses se borra.
 *
 * Para ponerlo en marcha, ejecuta una vez la función `activarUso` y da el permiso de Drive.
 */
var USO_COLUMNAS = ['tipo', 'dia', 'seccion', 'pantalla', 'boton', 'visitas', 'sesiones', 'registradas', 'personas', 'personas_mes', 'personas_anio', 'veces', 'segundos']
var USO_SECCIONES = ['Home', 'Ruta', 'Reels', 'Ranking', 'Perfil', 'Tests']
var USO_MESES = 25, USO_LOTE = 300, USO_LOTES = 5

function activarUso() {
  pasarUso()
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'pasarUso') ScriptApp.deleteTrigger(t) })
  ScriptApp.newTrigger('pasarUso').timeBased().everyHours(1).create()
  console.log('LISTO: el uso se sumará cada hora en ' + abrirCarpetaUso().getUrl())
}

function pasarUso() {
  var turno = LockService.getScriptLock()
  if (!turno.tryLock(1000)) return
  try {
    var cuenta = leerCuenta(), clave = entrar(cuenta), props = PropertiesService.getScriptProperties()
    var documentos = 'https://firestore.googleapis.com/v1/projects/' + cuenta.project_id + '/databases/(default)/documents'
    var carpeta = abrirCarpetaUso(), total = {}, pasados = 0
    leerUso(carpeta).forEach(function (f) { total[claveUso(f)] = f })
    rachasUso(documentos, clave, total)
    for (var i = 0; i < USO_LOTES; i++) {
      var docs = consultarUso(documentos, clave, { from: [{ collectionId: 'uso' }], limit: USO_LOTE })
      // Si la vez anterior se cortó antes de borrar, estos ya están sumados
      var hechos = (props.getProperty('USO_HECHOS') || '').split(',')
      docs.forEach(function (d) { if (hechos.indexOf(d.name.split('/').pop()) < 0) { sumarUso(total, d); pasados++ } })
      guardarUso(carpeta, total)
      props.setProperty('USO_HECHOS', docs.map(function (d) { return d.name.split('/').pop() }).join(','))
      if (docs.length) {
        var res = pedir(documentos + ':commit', clave, { writes: docs.map(function (d) { return { delete: d.name } }) })
        if (res.estado !== 200) throw new Error('No se ha podido borrar de Firestore (' + res.estado + ')')
      }
      if (docs.length < USO_LOTE) break
    }
    console.log('Uso: ' + pasados + ' paquetes sumados.')
  } finally { turno.releaseLock() }
}

function claveUso(f) { return [f.tipo, f.dia, f.seccion, f.pantalla, f.boton].join('|') }
function numUso(x, tope) { var n = Math.floor(Number(x)); return isFinite(n) && n > 0 ? Math.min(n, tope) : 0 }
function diaUso(dias) { return new Date(Date.now() + dias * 86400000).toISOString().slice(0, 10) }
function masUso(total, clave, suma) {
  var k = claveUso(clave), f = total[k] || (total[k] = clave)
  Object.keys(suma).forEach(function (c) { f[c] = (Number(f[c]) || 0) + suma[c] })
}
/** Lo escribe cualquiera que abra la app: lo que no tenga la forma esperada se descarta, y cada número tiene un tope */
function sumarUso(total, d) {
  var x
  try { x = JSON.parse(d.fields.data.stringValue) } catch (e) { return }
  if (!x || !/^\d{4}-\d\d-\d\d$/.test(x.dia) || x.dia < diaUso(-60) || x.dia > diaUso(1) || !Array.isArray(x.vistas) || !Array.isArray(x.toques) || !Array.isArray(x.personas)) return
  var fila = function (tipo, s, p, b) { return { tipo: tipo, dia: x.dia, seccion: s, pantalla: p, boton: b } }
  var texto = function (t) { return typeof t === 'string' && t.length > 0 && t.length <= 60 && !/[|\r\n]/.test(t) }
  var vistas = x.vistas.slice(0, 80).filter(function (v) { return Array.isArray(v) && USO_SECCIONES.indexOf(v[0]) >= 0 && texto(v[1]) })
  masUso(total, fila('dia', '', '', ''), {
    visitas: numUso(x.visitas, 100), sesiones: numUso(x.sesiones, 50), registradas: numUso(x.registradas, 50), personas: numUso(x.personas[0], 1), personas_mes: numUso(x.personas[1], 1), personas_anio: numUso(x.personas[2], 1),
    segundos: vistas.reduce(function (n, v) { return n + numUso(v[3], 86400) }, 0),
  })
  vistas.forEach(function (v) { masUso(total, fila('pantalla', v[0], v[1], ''), { veces: numUso(v[2], 1000), segundos: numUso(v[3], 86400), personas: numUso(v[4], 1) }) })
  x.toques.slice(0, 200).forEach(function (t) { if (Array.isArray(t) && USO_SECCIONES.indexOf(t[0]) >= 0 && texto(t[1]) && texto(t[2])) masUso(total, fila('boton', t[0], t[1], t[2]), { veces: numUso(t[3], 5000), personas: numUso(t[4], 1) }) })
}
/** Este mes y el pasado: `personas`, cuentas que han abierto la app; `veces`, las que han llegado a dos días seguidos */
function rachasUso(documentos, clave, total) {
  var hoy = new Date()
  ;[0, 1].forEach(function (n) {
    var d = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() - n, 1)), dia = d.toISOString().slice(0, 10), mes = d.getUTCFullYear() * 100 + d.getUTCMonth() + 1
    var gente = consultarUso(documentos, clave, { from: [{ collectionId: 'ranking' }], select: { fields: [{ fieldPath: 'streak' }] }, where: { fieldFilter: { field: { fieldPath: 'month' }, op: 'EQUAL', value: { integerValue: String(mes) } } } })
    if (!gente.length) return
    var f = { tipo: 'racha', dia: dia, seccion: '', pantalla: '', boton: '', personas: gente.length, veces: gente.filter(function (g) { return Number(g.fields.streak.integerValue) >= 2 }).length }
    total[claveUso(f)] = f
  })
}
function consultarUso(documentos, clave, consulta) {
  var res = pedir(documentos + ':runQuery', clave, { structuredQuery: consulta })
  if (res.estado !== 200) throw new Error('No se ha podido leer el uso (' + res.estado + ')')
  return JSON.parse(res.texto).filter(function (f) { return f.document }).map(function (f) { return f.document })
}

function abrirCarpetaUso() {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('USO_CARPETA')
  if (id) { try { var c = DriveApp.getFolderById(id); if (!c.isTrashed()) return c } catch (e) { console.log('No se puede abrir la carpeta anterior: se crea otra.') } }
  var nueva = DriveApp.createFolder('Nekongo: uso')
  props.setProperty('USO_CARPETA', nueva.getId())
  return nueva
}
function archivoUso(carpeta) { var f = carpeta.getFilesByName('uso.csv'); return f.hasNext() ? f.next() : null }
function leerUso(carpeta) {
  var f = archivoUso(carpeta)
  if (!f) return []
  var filas = Utilities.parseCsv(f.getBlob().getDataAsString('UTF-8')), cols = filas.shift() || []
  return filas.map(function (r) { var o = {}; cols.forEach(function (c, i) { o[c] = r[i] }); return o })
}
function guardarUso(carpeta, total) {
  var limite = new Date(); limite.setMonth(limite.getMonth() - USO_MESES)
  var desde = limite.toISOString().slice(0, 10)
  Object.keys(total).forEach(function (k) { if (total[k].dia < desde) delete total[k] })
  // El apóstrofo evita que una hoja de cálculo tome un texto por una fórmula
  var celda = function (v) { var s = String(v == null ? '' : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s }
  var texto = [USO_COLUMNAS.join(',')].concat(Object.keys(total).sort().map(function (k) { return USO_COLUMNAS.map(function (c) { return celda(total[k][c]) }).join(',') })).join('\n')
  var f = archivoUso(carpeta)
  if (f) f.setContent(texto); else carpeta.createFile('uso.csv', texto, 'text/csv')
}
