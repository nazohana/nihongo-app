// Viñetas (public/scenes) de las preguntas del Test JLPT: ambientan la situación y nunca deciden entre las opciones.
// Clave: el id de la pregunta sin el nivel («hatsuwa-3»); en los textos, el del texto entero («tanbun-0»).
// Una lista de 4 son las opciones en dibujos, en el orden del banco (la primera, la correcta), como en el examen.
// Ninguna viñeta se repite en un nivel. Al añadir, ejecuta node scripts/revisar_jlpt.mjs.
import type { JlptLevel, Mondai } from './types'

export const JLPT_PICS: Record<JlptLevel, Record<string, string | string[]>> = {
  N5: {
    'bunmyaku-0': 'v-ventana', 'bunmyaku-4': 'v-billete', 'bunmyaku-7': 'v-biblioteca', 'bunmyaku-8': 'v-llave', 'bunmyaku-12': 'v-gato',
    'bunpou-1': 'tren', 'bunpou-4': 'v-verano', 'bunpou-6': 'no-fotos', 'bunpou-8': 'tele', 'bunpou-15': 'v-lluvia', 'bunpou-18': 'pastilla', 'bunpou-19': 'fuji',
    'narabe-1': 'caminar', 'narabe-2': 'sombrero', 'narabe-3': 'beber', 'narabe-5': 'v-mesa', 'narabe-6': 'piano', 'narabe-7': 'v-ramen',
    'bunsho-0': 'futbol', 'bunsho-1': 'v-mar', 'bunsho-2': 'v-nevera', 'bunsho-3': 'v-perro',
    'tanbun-0': 'estudiar', 'tanbun-1': 'fiesta', 'tanbun-2': 'v-dificil', 'tanbun-3': 'v-padre', 'tanbun-4': 'fiebre',
    'chubun-0': 'montana', 'chubun-1': 'v-habitacion', 'chubun-2': 'cocinar',
    'kadai-0': 'v-elefante', 'kadai-1': 'v-super', 'kadai-2': 'v-correos', 'kadai-3': 'v-empresa', 'kadai-5': ['v-camara', 'v-zumo', 'v-bento', 'v-fruta'], 'kadai-6': 'g-equipaje', 'kadai-8': 'g-probar',
    'kadai-9': ['v-bus', 'v-taxi', 'v-tren', 'v-bici'], 'kadai-10': 'g-cuenta', 'kadai-11': 'limpiar', 'kadai-12': 'v-hospital', 'kadai-13': 'v-estudiante', 'kadai-14': 'v-paraguas', 'kadai-15': ['v-libro', 'v-flor', 'v-bolso', 'v-tarta'],
    'pointo-0': 'v-frio', 'pointo-2': 'v-regalo', 'pointo-4': 'v-manzana', 'pointo-7': 'v-palillos', 'pointo-9': 'telefono', 'pointo-10': 'v-reloj', 'pointo-11': 'maleta', 'pointo-13': 'v-sofa',
    'hatsuwa-0': 'g-agua', 'hatsuwa-1': 'entrar', 'hatsuwa-2': 'v-pie', 'hatsuwa-3': 'v-profesora', 'hatsuwa-4': 'ayudar', 'hatsuwa-5': 'g-foto', 'hatsuwa-6': 'v-puerta', 'hatsuwa-7': 'prestar', 'hatsuwa-8': 'regalo', 'hatsuwa-9': 'v-cine', 'hatsuwa-10': 'v-escuela', 'hatsuwa-11': 'g-perdido',
    'sokuji-6': 'v-arroz', 'sokuji-7': 'v-estacion', 'sokuji-10': 'v-cafe',
  },
  N4: {
    'bunmyaku-0': 'v-coche', 'bunmyaku-3': 'v-bus', 'bunmyaku-5': 'g-probar', 'bunmyaku-6': 'v-llave', 'bunmyaku-7': 'dormir', 'bunmyaku-10': 'v-camino', 'bunmyaku-11': 'v-mapa',
    'bunpou-2': 'paraguas', 'bunpou-3': 'tren', 'bunpou-4': 'v-verdura', 'bunpou-5': 'v-billete', 'bunpou-6': 'v-arroz', 'bunpou-14': 'v-cerveza', 'bunpou-15': 'piano', 'bunpou-18': 'tele', 'bunpou-21': 'v-puerta',
    'narabe-0': 'v-camisa', 'narabe-5': 'cantar', 'narabe-6': 'pastilla',
    'bunsho-0': 'g-cuenta', 'bunsho-1': 'limpiar', 'bunsho-2': 'v-tomate',
    'tanbun-0': 'v-ordenador', 'tanbun-1': 'caminar', 'tanbun-2': 'v-biblioteca', 'tanbun-3': 'v-agua', 'tanbun-4': 'leer', 'tanbun-5': 'v-cine',
    'chubun-0': 'v-camara', 'chubun-1': 'v-piano', 'chubun-2': 'v-paraguas',
    'kadai-0': 'v-empresa', 'kadai-1': 'v-regalo', 'kadai-2': 'medico', 'kadai-3': 'v-carne', 'kadai-4': 'estudiar', 'kadai-5': 'v-templo', 'kadai-6': 'v-super', 'kadai-8': 'v-escuela', 'kadai-9': 'v-estacion', 'kadai-11': 'v-curry', 'kadai-12': 'fiesta', 'kadai-13': 'correr',
    'pointo-0': 'v-casa', 'pointo-1': 'maleta', 'pointo-2': 'v-tren', 'pointo-3': 'v-palillos', 'pointo-4': 'v-corbata', 'pointo-5': 'v-tele', 'pointo-6': 'v-tenedor', 'pointo-7': 'v-avion', 'pointo-9': 'v-nieve', 'pointo-10': 'despertar', 'pointo-11': 'v-zapatos',
    'hatsuwa-0': 'v-libro', 'hatsuwa-1': 'v-profesora', 'hatsuwa-2': 'fiebre', 'hatsuwa-3': 'g-bienvenida', 'hatsuwa-4': 'no-fotos', 'hatsuwa-5': 'prisa', 'hatsuwa-6': 'mojarse', 'hatsuwa-7': 'g-asiento', 'hatsuwa-8': 'v-bebe', 'hatsuwa-9': 'escribir',
    'sokuji-0': 'v-sofa', 'sokuji-5': 'v-nublado', 'sokuji-8': 'futbol', 'sokuji-10': 'v-te', 'sokuji-11': 'g-precio', 'sokuji-13': 'v-ventana',
  },
}

/** Cuántas ilustradas lleva como poco cada tipo: con las de los textos (una por texto, cinco), un tercio del examen. En el banco hay el doble, para que dos intentos seguidos no las repitan. */
export const PIC_PLAN: Record<JlptLevel, Partial<Record<Mondai, number>>> = {
  N5: { bunmyaku: 2, bunpou: 2, narabe: 1, kadai: 5, pointo: 3, hatsuwa: 6, sokuji: 1 },
  N4: { bunmyaku: 2, bunpou: 3, narabe: 1, kadai: 4, pointo: 3, hatsuwa: 5, sokuji: 2 },
}
