// Vocabulario por categorías. Fuentes: Minna no Nihongo I (MN + lección), Marugoto A1 (M + lección), ficha del usuario y N4.
// La lista original está en vocabBase.ts; las palabras de cada tema, en content/vocab_temas.txt.
export { VOCAB, TOPIC_WORDS } from './vocabTopics'

/** `img`: ilustración de la tarjeta si no es cards/voc-<id>.webp */
export const VOCAB_CATS: { id: string; title: string; img?: string }[] = [
  {"id": "paises", "title": "Países, idiomas y nacionalidades"},
  {"id": "profesiones", "title": "Profesiones y trabajo"},
  {"id": "familia", "title": "Familia"},
  {"id": "personas", "title": "Personas y pronombres"},
  {"id": "numeros", "title": "Números y cantidades"},
  {"id": "contadores", "title": "Contadores: まい, だい, ほん…", "img": "./subs/t09s2.webp"},
  {"id": "tiempo", "title": "Horas, días y fechas"},
  {"id": "comida", "title": "Comida y bebida"},
  {"id": "casa", "title": "Casa y objetos"},
  {"id": "estudio", "title": "Escuela, oficina y sociedad", "img": "./subs/t02s1.webp"},
  {"id": "ciudad", "title": "Lugares de la ciudad"},
  {"id": "transporte", "title": "Transporte y direcciones"},
  {"id": "compras", "title": "Ropa, colores y compras"},
  {"id": "aficiones", "title": "Aficiones y ocio"},
  {"id": "clima", "title": "Tiempo y estaciones"},
  {"id": "naturaleza", "title": "Naturaleza y animales"},
  {"id": "cuerpo", "title": "Cuerpo: cara y partes del cuerpo"},
  {"id": "salud", "title": "Órganos y salud"},
  {"id": "verbos", "title": "Verbos básicos"},
  {"id": "verbosMov", "title": "Verbos: moverse y viajar", "img": "./subs/t08s1.webp"},
  {"id": "verbosCasa", "title": "Verbos: casa, ropa y objetos", "img": "./subs/t11s3.webp"},
  {"id": "verbosGente", "title": "Verbos: comunicación, estudio y trabajo", "img": "./subs/t11s2.webp"},
  {"id": "verbosN4", "title": "Verbos de nivel N4", "img": "./subs/t16s3.webp"},
  {"id": "adjI", "title": "Adjetivos い"},
  {"id": "adjNa", "title": "Adjetivos な"},
  {"id": "adverbios", "title": "Adverbios y conectores", "img": "./subs/t04s4.webp"},
  {"id": "expresiones", "title": "Saludos y expresiones"},
  {"id": "coloquial", "title": "Expresiones coloquiales", "img": "./subs/t13s4.webp"},
]
