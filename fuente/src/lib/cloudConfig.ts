/**
 * Proyecto de Firebase de las cuentas de usuario. Estos valores son públicos: lo que protege los datos
 * son las reglas de `fuente/firestore.rules`. Nunca pongas aquí una clave privada ni de cuenta de servicio.
 * Sin configuración, la app funciona igual pero sin cuentas.
 */
export interface CloudConfig { apiKey: string; projectId: string; authDomain: string; appId: string; /** Para las notificaciones */ messagingSenderId: string; /** Cliente OAuth web de Google */ googleClientId: string }

const PROD: CloudConfig | null = {
  apiKey: 'AIzaSyD1URHiU3eBkIqrPAPkWlkZ2YH-NbQ_vYY',
  projectId: 'nekongo-68ff8',
  authDomain: 'nekongo-68ff8.firebaseapp.com',
  appId: '1:683600488462:web:251c4b8d97e2ca256f345f',
  messagingSenderId: '683600488462',
  googleClientId: '683600488462-8b4k41l0t7i4592a3mftvg93a1j9s768.apps.googleusercontent.com',
}

/** Con VITE_EMULATOR=1 se usa el emulador local de Firebase (pruebas). */
export const EMULATOR = !!import.meta.env.VITE_EMULATOR
/** Medir el uso de la app (lib/usage.ts). Antes de encenderlo: publicar las reglas de `uso` y `uso_baja` y poner en marcha scripts/uso.gs */
export const USAGE_ON = EMULATOR
export const CLOUD: CloudConfig | null = EMULATOR
  ? { apiKey: 'demo', projectId: 'demo-nihongo', authDomain: 'demo-nihongo.firebaseapp.com', appId: 'demo', messagingSenderId: '0', googleClientId: 'demo-client' }
  : PROD
