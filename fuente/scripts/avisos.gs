/**
 * Avisos de Test JLPT a medias de Nekongo, para Google Apps Script (script.google.com).
 * Cada 10 minutos manda los que ya tocan (`avisos` en Firestore, los apunta src/lib/reminders.ts) y apunta el siguiente; tras el tercero, los borra.
 *
 * La clave de la cuenta de servicio va en Configuración del proyecto > Propiedades del script, con el nombre CUENTA_SERVICIO.
 * No la escribas nunca aquí. Para ponerlo en marcha, ejecuta una vez la función `activar`.
 */

var DIA = 24 * 3600 * 1000
/** Tras el primero, a las 24 horas, cuánto se espera para cada uno de los siguientes */
var SIGUIENTES = [3 * DIA, 7 * DIA]

/** Se ejecuta a mano una sola vez: comprueba la clave y programa el envío cada 10 minutos. Repetirla no lo duplica. */
function activar() {
  enviarAvisos()
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'enviarAvisos') ScriptApp.deleteTrigger(t) })
  ScriptApp.newTrigger('enviarAvisos').timeBased().everyMinutes(10).create()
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
    limit: 100,
  } })
  if (res.estado !== 200) throw new Error('No se han podido leer los avisos (' + res.estado + ')')

  var enviados = 0, descartados = 0, pendientes = 0
  JSON.parse(res.texto).forEach(function (fila) {
    if (!fila.document) return
    var nombre = fila.document.name, campos = fila.document.fields, espera
    // Con más de un día de retraso ya no tiene sentido (por si esto ha estado parado)
    if (Date.now() - new Date(campos.at.timestampValue).getTime() < DIA) {
      var push = pedir('https://fcm.googleapis.com/v1/projects/' + cuenta.project_id + '/messages:send', clave, { message: {
        token: campos.token.stringValue,
        data: { continuar: nombre.slice(-2), q: String(campos.q.integerValue) },
        webpush: { headers: { TTL: '43200', Urgency: 'high' } },
      } })
      if (push.estado === 200) { enviados++; espera = SIGUIENTES[veces(campos)] }
      // 400 y 404: ese dispositivo ya no recibe avisos. Con lo demás, se reintenta en la próxima.
      else if (push.estado === 400 || push.estado === 404) descartados++
      else { pendientes++; console.log('Firebase ha respondido ' + push.estado); return }
    } else descartados++

    var cambio
    if (espera) {
      campos.at = { timestampValue: new Date(Date.now() + espera).toISOString() }
      campos.n = { integerValue: String(veces(campos) + 1) }
      cambio = { update: { name: nombre, fields: campos } }
    } else cambio = { delete: nombre }
    // Si mientras tanto ha seguido con el test, el aviso nuevo se queda
    cambio.currentDocument = { updateTime: fila.document.updateTime }
    var hecho = pedir(documentos + ':commit', clave, { writes: [cambio] })
    if ([200, 400, 404, 409].indexOf(hecho.estado) < 0) throw new Error('No se ha podido actualizar un aviso (' + hecho.estado + ')')
  })
  console.log('Avisos: ' + enviados + ' enviados, ' + descartados + ' descartados, ' + pendientes + ' por reintentar.')
  if (pendientes && !enviados) throw new Error('Firebase no ha aceptado ningún aviso')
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
