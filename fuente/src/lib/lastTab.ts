/** La sección (pestaña de la barra de abajo) en la que se dejó la app en este dispositivo: al abrirla otra vez, se vuelve a ella. */
const KEY = 'nihongo-seccion'
export const lastTab = () => { try { return localStorage.getItem(KEY) } catch { return null } }
export const saveTab = (id: string) => { try { localStorage.setItem(KEY, id) } catch { /* sin espacio: se abre en la anterior */ } }
/** Con el atrás del dispositivo se pasa por Temas para salir de la app: solo cuenta como visita si uno se queda este tiempo */
export const PASSING_MS = 3000
