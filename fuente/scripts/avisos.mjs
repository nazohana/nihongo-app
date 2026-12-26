/**
 * Manda los avisos de Test JLPT a medias que ya tocan (`avisos` en Firestore, los apunta src/lib/reminders.ts) y apunta el siguiente; tras el último, los borra.
 * Lo ejecuta .github/workflows/avisos.yml. La clave de la cuenta de servicio llega en CUENTA_SERVICIO, un secreto de GitHub: nunca en el repositorio.
 * El registro de Actions es público: no escribas en él nada que identifique a nadie.
 */
import { createSign } from 'node:crypto'

/** Más tarde ya no tiene sentido (por si la tarea ha estado parada) */
const LATE = 24 * 3600 * 1000
const PAGE = 200
const DAY = 24 * 3600 * 1000
/** Tras el primero, a las 24 horas, cuánto se espera para cada uno de los siguientes */
const AGAIN = [3 * DAY, 7 * DAY]

if (!process.env.CUENTA_SERVICIO) { console.log('Falta el secreto CUENTA_SERVICIO: no se envía nada.'); process.exit() }
let account
try { account = JSON.parse(process.env.CUENTA_SERVICIO) } catch { console.error('CUENTA_SERVICIO no es el JSON de una cuenta de servicio.'); process.exit(1) }
// Para probar con el emulador de Firestore y un servidor de mentira
const { FIRESTORE = 'https://firestore.googleapis.com', FCM = 'https://fcm.googleapis.com', OAUTH = 'https://oauth2.googleapis.com/token' } = process.env

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
async function login() {
  const now = Math.floor(Date.now() / 1000)
  const body = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: account.client_email, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600, scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging' })}`
  const assertion = `${body}.${createSign('RSA-SHA256').update(body).sign(account.private_key, 'base64url')}`
  const res = await fetch(OAUTH, { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }) })
  if (!res.ok) throw new Error(`No se ha podido entrar con la cuenta de servicio (${res.status})`)
  return (await res.json()).access_token
}

const headers = { authorization: `Bearer ${await login()}`, 'content-type': 'application/json' }
const db = `${FIRESTORE}/v1/projects/${account.project_id}/databases/(default)/documents`

const res = await fetch(`${db}:runQuery`, { method: 'POST', headers, body: JSON.stringify({ structuredQuery: {
  from: [{ collectionId: 'avisos' }],
  where: { fieldFilter: { field: { fieldPath: 'at' }, op: 'LESS_THAN_OR_EQUAL', value: { timestampValue: new Date().toISOString() } } },
  orderBy: [{ field: { fieldPath: 'at' } }],
  limit: PAGE,
} }) })
if (!res.ok) throw new Error(`No se han podido leer los avisos (${res.status})`)
const due = (await res.json()).flatMap((r) => r.document ?? [])

let sent = 0, dropped = 0, failed = 0
for (const { name, fields, updateTime } of due) {
  let keep = false, wait
  if (Date.now() - Date.parse(fields.at.timestampValue) < LATE) {
    const push = await fetch(`${FCM}/v1/projects/${account.project_id}/messages:send`, { method: 'POST', headers, body: JSON.stringify({ message: {
      token: fields.token.stringValue,
      data: { continuar: name.slice(-2), q: String(fields.q.integerValue) },
      webpush: { headers: { TTL: '43200', Urgency: 'high' } },
    } }) })
    if (push.ok) { sent++; wait = AGAIN[Number(fields.n?.integerValue ?? 0)] }
    // 400 y 404: ese dispositivo ya no recibe avisos. Con lo demás, se reintenta en la próxima.
    else if (push.status === 400 || push.status === 404) dropped++
    else { failed++; keep = true; console.log(`Firebase ha respondido ${push.status}`) }
  } else dropped++
  // Si mientras tanto ha seguido con el test, el aviso nuevo se queda
  if (!keep) {
    const del = await fetch(`${db}:commit`, { method: 'POST', headers, body: JSON.stringify({ writes: [{ ...(wait ? { update: { name, fields: { ...fields, at: { timestampValue: new Date(Date.now() + wait).toISOString() }, n: { integerValue: Number(fields.n?.integerValue ?? 0) + 1 } } } } : { delete: name }), currentDocument: { updateTime } }] }) })
    if (!del.ok && ![400, 404, 409].includes(del.status)) throw new Error(`No se ha podido actualizar un aviso (${del.status})`)
  }
}
console.log(`Avisos: ${sent} enviados, ${dropped} descartados, ${failed} por reintentar.`)
if (failed && !sent) process.exitCode = 1
