/**
 * Avisos de Nekongo, el de un Test JLPT a medias y el de la racha a las 20:00, para Google Apps Script (script.google.com).
 * Cada 10 minutos manda los que ya tocan (`avisos` en Firestore, los apunta src/lib/reminders.ts) y apunta el siguiente. Los de un test se borran tras el tercero;
 * los de la racha (`…_dia`) salen cada día y se borran si en dos semanas no se abre la app. Si se practica, la app los pasa sola al día siguiente.
 *
 * La clave de la cuenta de servicio va en Configuración del proyecto > Propiedades del script, con el nombre CUENTA_SERVICIO.
 * No la escribas nunca aquí. Para ponerlo en marcha, ejecuta una vez la función `activar`; también tras pegar una versión nueva,
 * para dar el permiso de Google Docs.
 *
 * Además pasa a un documento de Google Docs los avisos sobre preguntas de los tests (`reportes`, los manda src/lib/reports.ts).
 * El documento lo crea este script en el Drive de su dueño, y su enlace sale en el registro al ejecutar `activar`.
 */

var DIA = 24 * 3600 * 1000
/** Tras el primero, a las 24 horas, cuánto se espera para cada uno de los siguientes */
var SIGUIENTES = [3 * DIA, 7 * DIA]
/** El de la racha: cuántos se mandan seguidos sin que se abra la app, y hasta cuándo sirve cada uno (medianoche) */
var RACHAS = 14, HASTA_MEDIANOCHE = 4 * 3600 * 1000

/** Se ejecuta a mano una sola vez: comprueba la clave y programa el envío cada 10 minutos. Repetirla no lo duplica. */
function activar() {
  enviarAvisos()
  pasarReportes()
  console.log('Preguntas por revisar: ' + abrirDocumento().getUrl())
  var tareas = ['enviarAvisos', 'pasarReportes']
  ScriptApp.getProjectTriggers().forEach(function (t) { if (tareas.indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t) })
  tareas.forEach(function (f) { ScriptApp.newTrigger(f).timeBased().everyMinutes(10).create() })
  console.log('LISTO: los avisos se revisarán cada 10 minutos.')
}

function enviarAvisos() {
  var cuenta = leerCuenta()
  var clave = entrar(cuenta)
  var documentos = 'https://firestore.googleapis.com/v1/projects/' + cuenta.project_id + '/databases/(default)/documents'
  var res = pedir(documentos + ':runQuery', clave, { structuredQuery: {
    from: [{ collectionId: 'avisos' }],
    where: { fieldFilter: { field: { fieldPath: 'at' }, op: 'LESS_THAN_OR_EQUAL', value: { timestampValue: new Date().toISOString() } } },
    orderBy: [{ field: { fieldPath: 'at' } }],
    limit: 200,
  } })
  if (res.estado !== 200) throw new Error('No se han podido leer los avisos (' + res.estado + ')')

  var enviados = 0, descartados = 0, pendientes = 0
  JSON.parse(res.texto).forEach(function (fila) {
    if (!fila.document) return
    var nombre = fila.document.name, campos = fila.document.fields, siguiente
    var racha = /_dia$/.test(nombre), hora = new Date(campos.at.timestampValue).getTime(), retraso = Date.now() - hora
    // El de la racha se repite a la misma hora; si esto ha estado parado, en el primer día que quede por delante
    if (racha && veces(campos) + 1 < RACHAS) siguiente = hora + Math.ceil((retraso + 1) / DIA) * DIA
    // Con demasiado retraso ya no tiene sentido (por si esto ha estado parado)
    var vida = (racha ? HASTA_MEDIANOCHE : DIA) - retraso
    if (vida > 60000) {
      var push = pedir('https://fcm.googleapis.com/v1/projects/' + cuenta.project_id + '/messages:send', clave, { message: {
        token: campos.token.stringValue,
        data: racha ? { racha: '1' } : { continuar: nombre.slice(-2), q: String(campos.q.integerValue) },
        webpush: { headers: { TTL: racha ? String(Math.floor(vida / 1000)) : '43200', Urgency: 'high' } },
      } })
      if (push.estado === 200) { enviados++; if (!racha && SIGUIENTES[veces(campos)]) siguiente = Date.now() + SIGUIENTES[veces(campos)] }
      // 400 y 404: ese dispositivo ya no recibe avisos. Con lo demás, se reintenta en la próxima.
      else if (push.estado === 400 || push.estado === 404) { descartados++; siguiente = 0 }
      else { pendientes++; console.log('Firebase ha respondido ' + push.estado); return }
    } else descartados++

    var cambio
    if (siguiente) {
      campos.at = { timestampValue: new Date(siguiente).toISOString() }
      campos.n = { integerValue: String(veces(campos) + 1) }
      cambio = { update: { name: nombre, fields: campos } }
    } else cambio = { delete: nombre }
    // Si mientras tanto ha seguido con el test o ha practicado, el aviso nuevo se queda
    cambio.currentDocument = { updateTime: fila.document.updateTime }
    var hecho = pedir(documentos + ':commit', clave, { writes: [cambio] })
    if ([200, 400, 404, 409].indexOf(hecho.estado) < 0) throw new Error('No se ha podido actualizar un aviso (' + hecho.estado + ')')
  })
  console.log('Avisos: ' + enviados + ' enviados, ' + descartados + ' descartados, ' + pendientes + ' por reintentar.')
  if (pendientes && !enviados) throw new Error('Firebase no ha aceptado ningún aviso')
}

var DOCUMENTO = 'Nekongo: preguntas por revisar'
/** Apartados del documento, por el `tipo` de cada aviso */
var APARTADOS = {
  mal: 'Pregunta o respuestas incorrectas',
  entender: 'No se entienden',
  correcta: 'Respuestas que eran correctas',
}

/** Pasa los avisos sobre preguntas al documento, cada uno en su apartado, y los borra de Firestore */
function pasarReportes() {
  // Que no coincidan dos a la vez: saldrían repetidos
  var turno = LockService.getScriptLock()
  if (!turno.tryLock(1000)) return
  try {
    var cuenta = leerCuenta()
    var clave = entrar(cuenta)
    var documentos = 'https://firestore.googleapis.com/v1/projects/' + cuenta.project_id + '/databases/(default)/documents'
    var res = pedir(documentos + ':runQuery', clave, { structuredQuery: { from: [{ collectionId: 'reportes' }], orderBy: [{ field: { fieldPath: 'at' } }], limit: 100 } })
    if (res.estado !== 200) throw new Error('No se han podido leer los avisos sobre preguntas (' + res.estado + ')')
    var filas = JSON.parse(res.texto).filter(function (f) { return f.document })
    if (!filas.length) return

    var doc = abrirDocumento()
    filas.forEach(function (f) { apuntar(doc.getBody(), f.document.fields) })
    doc.saveAndClose()
    var hecho = pedir(documentos + ':commit', clave, { writes: filas.map(function (f) { return { delete: f.document.name } }) })
    if (hecho.estado !== 200) throw new Error('Los avisos están en el documento, pero no se han podido borrar (' + hecho.estado + ')')
    console.log('Preguntas por revisar: ' + filas.length + ' nuevas.')
  } finally { turno.releaseLock() }
}

/** El documento, que se crea la primera vez o si ya no se puede abrir. Se le puede cambiar el nombre y moverlo de carpeta. */
function abrirDocumento() {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('DOCUMENTO')
  if (id) { try { return DocumentApp.openById(id) } catch (e) { console.log('No se puede abrir el documento anterior: se crea otro.') } }
  var doc = DocumentApp.create(DOCUMENTO), cuerpo = doc.getBody()
  cuerpo.appendParagraph(DOCUMENTO).setHeading(DocumentApp.ParagraphHeading.TITLE)
  Object.keys(APARTADOS).forEach(function (k) { cuerpo.appendParagraph(APARTADOS[k]).setHeading(DocumentApp.ParagraphHeading.HEADING1) })
  props.setProperty('DOCUMENTO', doc.getId())
  return doc
}

/** Añade una tarea al principio de su apartado, lo más nuevo primero: la pregunta como titular y, debajo, sus datos */
function apuntar(cuerpo, campos) {
  var apartado = APARTADOS[campos.tipo.stringValue], sitio = -1
  cuerpo.getParagraphs().forEach(function (p) { if (sitio < 0 && p.getText() === apartado) sitio = cuerpo.getChildIndex(p) + 1 })
  if (sitio < 0) {
    cuerpo.appendParagraph(apartado).setHeading(DocumentApp.ParagraphHeading.HEADING1)
    sitio = cuerpo.getNumChildren()
  }
  var fecha = Utilities.formatDate(new Date(Number(campos.at.integerValue)), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm')
  cuerpo.insertParagraph(sitio, '☐ ' + campos.pregunta.stringValue).setHeading(DocumentApp.ParagraphHeading.HEADING3)
  cuerpo.insertParagraph(sitio + 1, 'Fecha: ' + fecha + '\n' + campos.detalle.stringValue).setHeading(DocumentApp.ParagraphHeading.NORMAL)
}

function veces(campos) { return campos.n ? Number(campos.n.integerValue) : 0 }

function leerCuenta() {
  var texto = PropertiesService.getScriptProperties().getProperty('CUENTA_SERVICIO')
  if (!texto) throw new Error('Falta la propiedad CUENTA_SERVICIO en Configuración del proyecto > Propiedades del script.')
  var cuenta
  try { cuenta = JSON.parse(texto) } catch (e) { throw new Error('CUENTA_SERVICIO no está completa: copia el archivo entero, desde la primera { hasta la última }.') }
  if (!cuenta.private_key || !cuenta.client_email) throw new Error('CUENTA_SERVICIO no es la clave de una cuenta de servicio.')
  return cuenta
}

/** Cambia la clave por un permiso de una hora para Firestore y las notificaciones */
function entrar(cuenta) {
  var ahora = Math.floor(Date.now() / 1000)
  var cuerpo = [{ alg: 'RS256', typ: 'JWT' }, {
    iss: cuenta.client_email, aud: 'https://oauth2.googleapis.com/token', iat: ahora, exp: ahora + 3600,
    scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging',
  }].map(function (o) { return base64(JSON.stringify(o)) }).join('.')
  var res = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', { method: 'post', muteHttpExceptions: true, payload: {
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion: cuerpo + '.' + base64(Utilities.computeRsaSha256Signature(cuerpo, cuenta.private_key)),
  } })
  if (res.getResponseCode() !== 200) throw new Error('La clave no vale: crea otra para la cuenta avisos (' + res.getResponseCode() + ')')
  return JSON.parse(res.getContentText()).access_token
}
function base64(x) { return Utilities.base64EncodeWebSafe(x).replace(/=+$/, '') }

function pedir(url, clave, cuerpo) {
  var res = UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + clave }, payload: JSON.stringify(cuerpo) })
  return { estado: res.getResponseCode(), texto: res.getContentText() }
}
