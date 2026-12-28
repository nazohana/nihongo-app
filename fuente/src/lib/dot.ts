/** Toda descripción acaba en punto, salvo que ya acabe en otro signo */
export const dot = (text: string) => (/[.!?…:。！？][»”)\]]*$/.test(text.trimEnd()) ? text : text.trimEnd() + '.')
/** Lo mismo con lo que puede no ser solo texto, que se deja como está */
export const dotted = <T,>(x: T) => (typeof x === 'string' ? dot(x) : x)
