/**
 * Proyecto de Firebase de las cuentas de usuario. Estos valores son públicos: lo que protege los datos
 * son las reglas de `fuente/firestore.rules`. Nunca pongas aquí una clave privada ni de cuenta de servicio.
 * Sin configuración, la app funciona igual pero sin cuentas.
 */
export interface CloudConfig { apiKey: string; projectId: string; authDomain: string; appId: string; /** Cliente OAuth web de Google */ googleClientId: string }

const PROD: CloudConfig | null = null

/** Con VITE_EMULATOR=1 se usa el emulador local de Firebase (pruebas). */
export const EMULATOR = !!import.meta.env.VITE_EMULATOR
export const CLOUD: CloudConfig | null = EMULATOR
  ? { apiKey: 'demo', projectId: 'demo-nihongo', authDomain: 'demo-nihongo.firebaseapp.com', appId: 'demo', googleClientId: 'demo-client' }
  : PROD
