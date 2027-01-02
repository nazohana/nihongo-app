/**
 * Sonidos cortos: el de acertar una actividad y los del final de una lección y de los premios, uno por categoría. Se crean al momento con Web Audio, sin archivos que descargar; solo unos pocos son grabaciones (FILES).
 * No suenan con el ajuste apagado (Perfil) ni con «No puedo escuchar». En modo silencio sí suenan (audioSession.ts).
 */
import { wakeAudio } from './audioSession'
import { isIos } from './install'
import { getSettings, isAudioOff } from './store'

interface Note { /** Frecuencia, en Hz */ f: number; /** Cuándo empieza y cuánto dura, en segundos */ t: number; d: number; v?: number; type?: OscillatorType; /** Frecuencia a la que llega */ to?: number; /** Entrada, en segundos */ a?: number; /** Cuánto se mantiene antes de apagarse, en segundos */ hold?: number; /** Quita brillo por encima de esta frecuencia, en Hz */ soft?: number }
/** Soplo de ruido filtrado: roces, golpes y brillos */
interface Air { t: number; d: number; f: number; to?: number; q?: number; v?: number }

// Todos usan la misma escala pentatónica, para que suenen bien aunque coincidan dos
const C4 = 261.63, G4 = 392, A4 = 440, C5 = 523.25, D5 = 587.33, E5 = 659.25, G5 = 783.99, A5 = 880, C6 = 1046.5, D6 = 1174.66, E6 = 1318.51, G6 = 1567.98, A6 = 1760, C7 = 2093, E7 = 2637.02

/** Campanilla: la nota con un armónico que se apaga antes */
const bell = (f: number, t: number, d = .7, v = .22): Note[] => [{ f, t, d, v }, { f: f * 2.76, t, d: d * .4, v: v * .3 }]
/** Acorde de metales: se mantiene `hold` segundos y luego se apaga */
const brass = (fs: number[], t: number, d: number, hold: number, v: number): Note[] => fs.map((f) => ({ f, t, d, v, hold, type: 'sawtooth', a: .02, soft: 2600 }))
/** Golpe en un bloque de madera hueco: seco, con su segundo tono y el clic de la baqueta */
const WOOD = 1.72
const wood = (fs: number[], start: number, gap: number, v: number): { notes: Note[]; air: Air[] } => ({
  notes: fs.flatMap((f, i): Note[] => { const t = start + i * gap; return [{ f: f * 1.03, to: f, t, d: .15, v, a: .002 }, { f: f * WOOD, t, d: .1, v: v * .85, a: .002 }, { f: f * WOOD * 1.9, t, d: .035, v: v * .16, a: .001 }] }),
  air: fs.map((f, i) => ({ t: start + i * gap, d: .02, f: f * 2.2, q: .8, v: v * .7 })),
})
const gourd = (up: number[], chord: number[]): { notes: Note[]; air: Air[] } => ({
  notes: [{ f: 160, to: 110, t: 0, d: .7, v: .3 }, ...up.flatMap((f, i) => bell(f, .06 + i * .09, 1, .12)), ...chord.map((f): Note => ({ f, t: .2, d: 4.6, v: .08, type: 'triangle', a: 2.4, hold: .8 })), { f: 310, to: 640, t: 3, d: .13, v: .5, a: .001 }, ...up.flatMap((f, i) => bell(f, 3.12 + i * .07, 1, .12))],
  air: [{ t: 0, d: 1.2, f: 3000, to: 9000, q: 1.5, v: .06 }, { t: 3, d: .02, f: 2600, v: .4 }, { t: 3.02, d: .3, f: 5000, v: .07 }],
})
const run = (fs: number[], gap: number, each: (f: number, t: number) => Note[]) => fs.flatMap((f, i) => each(f, i * gap))

/** Lo que tarda en avanzar la barra de nivel (XpBar) */
export const BAR_MS = 800
/** Escala pentatónica de la menor, la misma de la melodía de subir de nivel, y cuándo suena cada nota (de 0 a 1): coge impulso, sube deprisa y se pasa, como la barra */
const GLASS = [329.63, G4, A4, C5, D5, E5, G5, A5, C6, E6, A6]
const GLASS_AT = [0, .14, .26, .35, .41, .455, .5, .54, .58, .62, .67]

export const SOUNDS = {
  /** Cascabel del omamori que aparece */
  omamori: { notes: [0, .13, .3].flatMap((t, i) => bell([E6, G6, E6][i], t, .5, .16)), air: [{ t: 0, d: .08, f: 7000, v: .08 }, { t: .13, d: .08, f: 7500, v: .08 }, { t: .3, d: .16, f: 7000, v: .06 }] },
  /** El omamori gira cada vez más deprisa: dos soplos */
  giro: { notes: [{ f: G4, to: C6, t: .1, d: .6, v: .06, a: .2 }], air: [{ t: 0, d: .45, f: 500, to: 2200, q: 1.2, v: .2 }, { t: .38, d: .36, f: 900, to: 5200, q: 1.2, v: .24 }] },
  /** Un omamori cambia al color siguiente: destello que sube */
  dorado: { notes: [...run([C6, E6, G6, C7, E7], .07, (f, t) => bell(f, t, .8, .12)), ...[C5, G5].map((f) => ({ f, t: .05, d: 1.3, v: .1, type: 'triangle' as const, a: .04 }))], air: [{ t: 0, d: .7, f: 3000, to: 9500, q: 2, v: .1 }] },
  /** Gotas, una por perla */
  perlas: { notes: [C6, E6, D6, G6, E6, C7].map((f, i) => ({ f: f * .72, to: f, t: i * .085, d: .16, v: .26 })) },
  /** Pieza mística: burbuja al aparecer y clic de madera al encajar */
  pieza: { notes: [{ f: 220, to: 720, t: 0, d: .16, v: .4 }, { f: 480, to: 640, t: .3, d: .1, v: .16 }, { f: 540, to: 660, t: .5, d: .08, v: .08 }] },
  /** La pieza de la tienda se llena de luz: un aviso suave y otra oleada que crece hasta el destello, a los 1,3 s */
  luz: { notes: [...run([C6, E6], .09, (f, t) => [{ f, t, d: .5, v: .06, a: .05 }]), ...run([G5, C6, E6, G6, C7, E7], .1, (f, t) => [{ f, t: t + .62, d: .6, v: .05 + t * .09, a: .05 }]), { f: 262, to: 523, t: .5, d: 1, v: .09, a: .6 }, ...bell(C7, 1.3, 1, .11), ...bell(G6, 1.3, 1, .09)], air: [{ t: .55, d: .85, f: 900, to: 7500, q: 1.3, v: .11 }] },
  encaja: { notes: [{ f: 330, to: 170, t: 0, d: .1, v: .5, type: 'triangle' }, ...bell(G5, .05, .45, .16), ...bell(C6, .13, .6, .18)], air: [{ t: 0, d: .035, f: 2400, v: .5 }] },
  /** Invocación de un espíritu, solo si la grabación de FILES no está lista: un zumbido que sube con la luz, el destello y campanillas */
  invoca: { notes: [{ f: 110, to: 330, t: 0, d: 3.4, v: .16, a: 1.6, hold: 1.4 }, ...run([C5, E5, G5, C6, E6, G6, C7], .4, (f, t) => [{ f, t: t + .35, d: .7, v: .05 + t * .02, a: .06 }]), ...run([G5, C6, E6, G6], .06, (f, t) => bell(f, t + 3.4, 1.4, .13)), { f: 180, to: 420, t: 3.85, d: .16, v: .22, type: 'triangle' }], air: [{ t: .8, d: 2.5, f: 1200, to: 9000, q: 1.5, v: .06 }, { t: 3.3, d: .6, f: 9000, to: 2500, q: .8, v: .12 }] },
  /** Comida: tres bocados y una nota contenta */
  comida: { notes: [...[0, .17, .34].map((t): Note => ({ f: 300, to: 180, t, d: .09, v: .3, type: 'triangle' })), ...bell(G5, .55, .4, .16), ...bell(C6, .66, .6, .16)], air: [0, .17, .34].map((t) => ({ t, d: .07, f: 1700, to: 900, q: 1, v: .22 })) },
  /** Se lo come (el guion «eat» de data/animos.ts): el bocado, mastica seis veces, traga y se relame */
  comiendo: {
    notes: [{ f: 320, to: 150, t: 1.12, d: .14, v: .34, type: 'triangle' }, ...[0, 1, 2, 3, 4, 5].map((i): Note => ({ f: i % 2 ? 250 : 290, to: 170, t: 1.72 + i * .21, d: .08, v: .24, type: 'triangle' })), { f: 260, to: 620, t: 3.05, d: .16, v: .26 }, ...bell(G5, 3.6, .4, .16), ...bell(C6, 3.71, .4, .16), ...bell(E6, 3.82, .7, .16)],
    air: [{ t: 1.12, d: .12, f: 1700, to: 800, q: 1, v: .26 }, ...[0, 1, 2, 3, 4, 5].map((i): Air => ({ t: 1.72 + i * .21, d: .07, f: i % 2 ? 1500 : 1800, to: 900, q: 1, v: .18 }))],
  },
  /** Espíritu exclusivo: saludo alegre */
  avatar: { notes: run([G5, C6, E6], .11, (f, t) => [{ f, t, d: t > .2 ? .5 : .16, v: .16, type: 'triangle' }, { f: f * 2, t, d: .12, v: .04 }]) },
  /** Marco del ranking: gong y dos campanas */
  marco: { notes: [{ f: 196, t: 0, d: 1.5, v: .32 }, { f: 294, t: 0, d: 1.1, v: .14 }, { f: 541, t: 0, d: .6, v: .07 }, ...bell(G5, .28, .9, .14), ...bell(D6, .42, 1, .14)] },
  /** Mensaje de suerte: campana de templo, tranquila */
  suerte: { notes: [...bell(D5, 0, 1.3, .24), ...bell(A5, .32, 1.1, .12)] },
  /** Bebida de experiencia, solo si la grabación de FILES no está lista: campanillas, un acorde que crece y, a los 3 s, el tapón que salta; el X3, más alto */
  x2: gourd([C6, E6, G6, C7], [C5, G5]),
  x3: gourd([C6, E6, G6, C7, E7], [C5, G5, E6]),
  /** El daruma del protector: silba al caer, da contra el suelo tres veces, cada una más floja, la cámara se acerca, un pincel le pinta el ojo y campanilla al guiñarlo. Los tiempos son los de Daruma.tsx */
  daruma: {
    notes: [{ f: 1250, to: 420, t: .05, d: .68, v: .05, a: .1 }, ...([[.7, .6], [1.28, .32], [1.6, .15]] as const).flatMap(([t, v]): Note[] => [{ f: 210, to: 82, t, d: .2, v }, { f: 520, to: 360, t, d: .07, v: v * .4, type: 'triangle' }]), { f: 190, to: 560, t: 2.2, d: .3, v: .12 },
      ...run([G5, C6, D6, G6], .28, (f, t) => [{ f, t: t + 2.7, d: .9, v: .028, a: .12 }]), { f: 260, to: 900, t: 4.1, d: .16, v: .34 }, ...bell(C6, 4.2, .5, .1), ...bell(E6, 4.95, .3, .16), ...bell(A6, 5.05, .9, .18)],
    air: [{ t: .7, d: .07, f: 900, v: .4 }, { t: 1.28, d: .05, f: 900, v: .2 }, { t: 2.3, d: 1.15, f: 300, to: 1900, q: .8, v: .13 }, { t: 3.9, d: .22, f: 1500, to: 4200, q: 1.2, v: .16 }, { t: 5.9, d: .8, f: 1700, to: 350, q: .8, v: .1 }],
  },
  /** Examen gratis: la hoja baja meciéndose, cuatro soplos */
  hoja: { notes: [], air: [0, .34, .68, 1].map((t, i) => ({ t, d: .3, f: 1300 + i * 150, to: 3200 - i * 400, q: 1, v: .13 - i * .015 })) },
  /** Y el sello que le cae encima */
  sello: { notes: [{ f: 180, to: 70, t: 0, d: .22, v: .6 }, { f: 430, to: 300, t: 0, d: .07, v: .25, type: 'triangle' }, ...bell(G5, .2, .5, .15), ...bell(C6, .3, .9, .17)], air: [{ t: 0, d: .05, f: 1500, v: .45 }] },
  /** Espíritu exclusivo: la silueta se agita tres veces, cada vez más alto, y coge aire */
  silueta: { notes: [[.45, 240], [.8, 290], [1.1, 350]].flatMap(([t, f]): Note[] => [{ f, to: f * 1.25, t, d: .09, v: .22, type: 'triangle' }, { f: f * 1.2, to: f * .95, t: t + .09, d: .1, v: .17, type: 'triangle' }]), air: [{ t: 1.25, d: .4, f: 500, to: 5200, q: 1.1, v: .2 }] },
  /** Marco del ranking: gira en el aire hasta encajar */
  aro: { notes: [{ f: 300, to: 620, t: .1, d: .9, v: .05, a: .3 }], air: [0, .26, .48, .68].map((t, i) => ({ t, d: .24, f: 700 + i * 250, to: 2000 + i * 500, q: 1.3, v: .1 + i * .03 })) },
  /** Protector de racha: dos notas que se unen */
  racha: { notes: [{ f: E5, t: 0, d: .22, v: .2, type: 'triangle' }, { f: A5, t: .17, d: .5, v: .22, type: 'triangle' }, { f: E6, t: .17, d: .4, v: .06 }] },
  /** Canción desbloqueada: arpegio de koto */
  cancion: { notes: run([C5, D5, G5, A5, D6], .075, (f, t) => [{ f, t, d: .6, v: .16, type: 'triangle' }, { f: f * 3, t, d: .1, v: .05 }]) },
  /** Historieta desbloqueada: dos páginas que pasan y dos notas */
  historieta: { notes: [...bell(E5, .3, .5, .2), ...bell(A5, .42, .7, .2)], air: [{ t: 0, d: .14, f: 1800, to: 4200, q: .9, v: .22 }, { t: .16, d: .14, f: 2000, to: 4800, q: .9, v: .2 }] },
  /** Espíritu invocado: pequeña fanfarria */
  badge: { notes: [...run([C5, E5, G5], .1, (f, t) => [{ f, t, d: .18, v: .18, type: 'triangle' as const }]), ...[C5, E5, G5, C6].map((f) => ({ f, t: .32, d: 1, v: .13, type: 'triangle' as const })), ...bell(C7, .38, .8, .08), ...bell(E7, .5, .8, .06)] },
  /** Duelo: los dos gatos llegan, golpe de tambor y choque de espadas al salir el VS */
  duelo: { notes: [{ f: 150, to: 52, t: .78, d: .5, v: .6 }, { f: 120, to: 46, t: 1, d: .7, v: .55 }, { f: 2350, t: 1, d: .5, v: .05, type: 'triangle' }, { f: 3180, t: 1, d: .4, v: .04, type: 'triangle' }], air: [{ t: 0, d: .8, f: 500, to: 3400, q: 1, v: .2 }, { t: .78, d: .06, f: 1500, v: .4 }, { t: 1, d: .3, f: 6500, to: 3500, q: 1.5, v: .16 }] },
  /** Actividad bien hecha: «titín», corto y flojo porque sale muchas veces y a la vez que la voz */
  /** La barra de hoy de los Reels se va: se encoge (una nota que sube) y desaparece con un «plin» */
  listo: { notes: [{ f: 392, to: 784, t: .05, d: .3, v: .1, a: .06 }, ...run([G5, C6, E6], .07, (f, t) => bell(f, t + .36, .3, .11)), ...bell(G6, .6, .55, .16)], air: [{ t: .5, d: .22, f: 2500, to: 8000, q: 1.6, v: .07 }] },
  acierto: { notes: [...bell(E6, 0, .22, .15), ...bell(A6, .1, .5, .18)] },
  /** Lección desbloqueada: el candado salta y tres campanillas que suben */
  abre: { notes: [{ f: 420, to: 780, t: 0, d: .08, v: .2, type: 'triangle' }, ...run([G5, C6, E6], .09, (f, t) => bell(f, t + .06, .6, .17))], air: [{ t: 0, d: .03, f: 3200, v: .22 }] },
  /** Ruta: la carta hecha rebota y encoge, tres toques de madera que bajan; la siguiente crece, tres que suben y el último coincide con su aro */
  encoge: wood([E6, C6, A5], .2, .105, .19),
  crece: wood([A5, C6, E6], .27, .115, .27),
  /** Lección acabada, solo si la grabación de FILES no está lista: tres golpes de taiko, el último más grave */
  taiko: { notes: [[0, 150, .4], [.25, 150, .3], [.38, 125, .5]].flatMap(([t, f, v]): Note[] => [{ f: f * 1.5, to: f, t, d: .5, v }, { f: f * 2.3, to: f * 1.6, t, d: .2, v: v * .4 }]), air: [0, .25, .38].map((t) => ({ t, d: .04, f: 1600, v: .3 })) },
  /** La barra de nivel avanza con rebote: gotas de cristal que suben con ella, la más aguda cuando se pasa y dos que se quedan sonando al asentarse. Dura BAR_MS */
  barra: { notes: [...GLASS.map((f, i): [number, number, number] => [f, GLASS_AT[i], .22]), [2349.32, .74, .2] as [number, number, number], [1760, 1, .9] as [number, number, number], [2637.02, 1, .7] as [number, number, number]].flatMap(([f, at, d], i): Note[] => { const t = at * BAR_MS / 1000, v = .13 - .004 * i; return [{ f, t, d, v, a: .004 }, { f: f * 2.76, t, d: d * .4, v: v * .22, a: .002 }] }) },
  /** Nivel superado, solo si la grabación de FILES no está lista: «¡chachán!», dos golpes de metales, platillo y campanillas; unos 2 segundos */
  nivel: { notes: [...brass([G4, C5, E5], 0, .16, .07, .17), ...brass([C4, G4, C5, E5, G5], .2, 2.3, 1.05, .11), { f: 131, to: 98, t: .2, d: .5, v: .3 }, ...run([C6, E6, G6, C7], .08, (f, t) => bell(f, t + .34, .9, .1))], air: [{ t: 0, d: .1, f: 5000, v: .1 }, { t: .2, d: 1.1, f: 7000, to: 4500, q: .6, v: .16 }] },
  /** Racha: la llama prende, crece y sube el número */
  llama: { notes: [{ f: 110, to: 240, t: .1, d: 1.2, v: .24, a: .2 }, ...run([E5, A5, C6, E6], .08, (f, t) => bell(f, t + 1.65, .8, .16))], air: [{ t: 0, d: .3, f: 1800, to: 3600, q: 1.4, v: .14 }, { t: .2, d: 1.4, f: 350, to: 2400, q: .8, v: .26 }] },
} satisfies Record<string, { notes: Note[]; air?: Air[] }>
export type PrizeSound = keyof typeof SOUNDS

/** Sonidos grabados. Lección acabada: taikos a galope; scripts/taiko.py. Nivel superado: flauta, taikos y un coro que grita «so, so, so, sooo»; lo crea scripts/victoria.py. Invocación: taikos y el mismo coro, desde que sale la última pieza; scripts/invocacion.py. Bebidas de experiencia: campanillas y un coro de luz, al compás de Gourd.tsx; scripts/calabaza_musica.py */
const FILES: Partial<Record<PrizeSound, string>> = { taiko: './sounds/taiko.m4a', nivel: './sounds/victoria.m4a', invoca: './sounds/invocacion.m4a', x2: './sounds/calabaza-2.m4a', x3: './sounds/calabaza-3.m4a' }
const recorded: Partial<Record<PrizeSound, AudioBuffer>> = {}
/** Deja lista una grabación un poco antes de que haga falta */
export async function loadPrize(name: PrizeSound) {
  const file = FILES[name]
  if (!ctx || !file || recorded[name]) return
  try { recorded[name] = await ctx.decodeAudioData(await (await fetch(file)).arrayBuffer()) } catch { /* sin conexión: suena el creado al momento */ }
}
/** Si la grabación ya está lista */
export const hasPrize = (name: PrizeSound) => !!recorded[name]

const LEAD = .02
/** Lo que está sonando o a punto, para poder cortarlo */
let outs: GainNode[] = []
/** Cuántas veces se ha cortado: lo que aún estuviera cargando ya no suena */
let cuts = 0
/** Programa un sonido en un contexto de audio y devuelve cuándo acaba */
export function schedule(ctx: BaseAudioContext, name: PrizeSound, at = ctx.currentTime + LEAD, /** Segundo por el que empieza, si es una grabación */ from = 0) {
  const { notes, air = [] }: { notes: Note[]; air?: Air[] } = SOUNDS[name]
  const out = ctx.createGain()
  out.gain.value = 1.2
  out.connect(ctx.destination)
  outs.push(out)
  const take = recorded[name]
  if (take) {
    const src = ctx.createBufferSource()
    src.buffer = take
    out.gain.value = .9
    src.connect(out)
    src.start(at, from)
    return at + take.duration - from
  }
  let end = at
  /** Volumen: entra casi de golpe y se apaga poco a poco */
  const envelope = (t: number, d: number, v: number, a: number, hold = 0) => {
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(v, t + a)
    if (hold) g.gain.setValueAtTime(v, t + a + hold)
    g.gain.exponentialRampToValueAtTime(.0001, t + d)
    g.connect(out)
    end = Math.max(end, t + d)
    return g
  }
  for (const { f, to, t, d, v = .2, type = 'sine', a = .006, hold, soft } of notes) {
    const o = ctx.createOscillator(), t0 = at + t
    o.type = type
    o.frequency.setValueAtTime(f, t0)
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + d * .7)
    const shape = envelope(t0, d, v, a, hold)
    if (soft) {
      const low = ctx.createBiquadFilter()
      low.type = 'lowpass'
      low.frequency.value = soft
      o.connect(low).connect(shape)
    } else o.connect(shape)
    o.start(t0)
    o.stop(t0 + d)
  }
  for (const { t, d, f, to, q = 1, v = .1 } of air) {
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), t0 = at + t
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * d), ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    src.buffer = buf
    band.type = 'bandpass'
    band.Q.value = q
    band.frequency.setValueAtTime(f, t0)
    if (to) band.frequency.exponentialRampToValueAtTime(to, t0 + d)
    src.connect(band)
    band.connect(envelope(t0, d, v, .004))
    src.start(t0)
  }
  return end
}

let ctx: AudioContext | null = null
let idle = 0
/** Cuándo acaba lo último que se ha pedido, en el reloj del contexto */
let busy = 0
/** Ya ha sonado con un toque: desde entonces Safari le deja despertar solo */
let ready = false
/** Al volver de otra app, Safari puede dejar el audio mudo aunque diga que suena: se cambia por uno nuevo en el siguiente toque */
let stale = false
/** Ya se ha intentado despertar tras una interrupción (la voz, una llamada, Siri) */
let tried = false
/** Safari solo deja sonar si el audio se ha activado dentro de un toque: se hace con el primero, y luego se deja en pausa. Sigue atento por si se interrumpe. */
function unlock() {
  if (!('AudioContext' in window)) return
  const state = ctx?.state as string | undefined
  if (ctx && (stale || (state === 'interrupted' && tried))) {
    ctx.close().catch(() => {})
    ctx = null; outs = []; busy = 0; ready = false
  }
  stale = false
  if (ready && state !== 'interrupted') { tried = false; return }
  if (!ready) wakeAudio()
  tried = state === 'interrupted'
  const c = (ctx ??= new AudioContext())
  c.resume().then(() => { if (c === ctx) { ready = true; rest(Math.max(0, busy - c.currentTime)) } }).catch(() => {})
}
document.addEventListener('click', unlock, true)
if (isIos()) document.addEventListener('visibilitychange', () => { if (document.hidden && ctx) stale = true })

/** Pausa el audio cuando ya no suena nada, para no gastar batería ni estorbar a la voz. */
function rest(after: number) {
  clearTimeout(idle)
  idle = window.setTimeout(() => { ctx?.suspend().catch(() => {}) }, (after + 1) * 1000)
}

/** Corta lo que suena, sin chasquido */
export function stopPrizes() {
  cuts++
  if (ctx) for (const { gain } of outs) gain.setTargetAtTime(0, ctx.currentTime, .06)
  outs = []
}

/** Capas que suenan encima del taiko según la animación que salga (layerOf, en lib/animos.ts). Las crea scripts/capas.py, cada una con el compás de su animación, así que empiezan a la vez que ella. Al lado, lo que dura cada una, en ms. */
const LAYER_MS = {
  guitarra: 4900, shamisen: 4600, canto: 4500, ninja: 3300, espada: 4500, golpe: 3700, mazo: 3600, baila: 4540, 'baila-neko': 4380,
  'baila-kasa': 3980, palillos: 3500, tamborilero: 3900, comer: 4200, 'comer-neko': 4460, aseo: 3100, caja: 5000, triste: 3900, enfadado: 4350,
  'enfadado-kasa': 3550, 'enfadado-cara': 2850, 'enfadado-neko': 6000, agotado: 5800, 'agotado-lento': 7300, 'agotado-cara': 3500, rebote: 3300, cascabel: 3500, suave: 3700,
}
export type Layer = keyof typeof LAYER_MS
const layerFile = (name: Layer) => `./sounds/capas/${name}.m4a`
/** Lo que duran las grabaciones, en ms (con los .1 s que tarda en entrar el taiko): al acabar la música, el espíritu deja de repetirse (`until`, en Animo.tsx) */
const TAIKO_MS = 4300, VICTORY_MS = 5800
/** Cuándo se acaba la música del resultado y la de subir de nivel, que empieza al parar la barra */
export const resultMusicMs = (layer?: Layer) => Math.max(TAIKO_MS, layer ? LAYER_MS[layer] : 0)
export const levelMusicMs = (layer?: Layer) => Math.max(BAR_MS + VICTORY_MS, layer ? LAYER_MS[layer] : 0)
/** Hace sonar una capa desde ya. Si tarda en cargar, entra por donde vaya la animación. */
export async function playLayer(name: Layer) {
  if (!ctx || !getSettings().prizeSounds || isAudioOff() || document.hidden) return
  wakeAudio()
  const c = ctx, asked = performance.now(), cut = cuts
  try {
    const [take] = await Promise.all([fetch(layerFile(name)).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b)), c.resume()])
    const late = (performance.now() - asked) / 1000
    if (cut !== cuts || document.hidden || late >= take.duration) return
    const src = c.createBufferSource(), out = c.createGain()
    src.buffer = take
    src.connect(out).connect(c.destination)
    if (busy < c.currentTime) outs = []
    outs.push(out)
    src.start(0, late)
    busy = Math.max(busy, c.currentTime + take.duration - late)
    rest(busy - c.currentTime)
  } catch { /* sin conexión y sin guardar: solo suena el taiko */ }
}

/** Lo que suena en una pantalla de acierto o de fallo, y cuánto dura en ms (con los .1 s que tarda en entrar) */
export interface Tune { clips: Clip[]; ms: number }
/** Nueve músicas de acertar (scripts/aciertos.py): obon, taiko, y shamisen y koto */
const WINS: [string, number][] = [['obon-1', 4900], ['obon-2', 4900], ['obon-3', 5100], ['taiko-1', 4200], ['taiko-2', 4700], ['taiko-3', 4300], ['cuerda-1', 4500], ['cuerda-2', 4600], ['cuerda-3', 4300]]
let bag: typeof WINS = [], last = ''
/** La que toca: salen todas, al azar, antes de repetir, y nunca la misma dos veces seguidas. En un acierto especial (`big`), la de subir de nivel. `layer`: el instrumento que toca el espíritu, que suena encima. Si se ha fallado, kotsuzumi, flauta y una voz de teatro noh (scripts/fallo.py) */
export function pickTune(good: boolean, big?: boolean, layer?: Layer): Tune {
  if (!good) return { clips: [['./sounds/fallo.m4a', .1, .9]], ms: 3400 }
  const top: Clip[] = layer ? [[layerFile(layer), 0, 1]] : [], long = layer ? LAYER_MS[layer] : 0
  if (big) return { clips: [[FILES.nivel!, .1, .8], ...top], ms: Math.max(VICTORY_MS, long) }
  // Con un instrumento en las manos, el taiko de las lecciones, que se hizo para llevarlo encima
  if (layer) return { clips: [['./sounds/taiko.m4a', .1, 1], ...top], ms: Math.max(TAIKO_MS, long) }
  if (!bag.length) bag = [...WINS].sort(() => Math.random() - .5)
  const i = Math.max(0, bag.findIndex(([name]) => name !== last)), [[name, ms]] = bag.splice(i, 1)
  last = name
  return { clips: [[`./sounds/acierto/${name}.m4a`, .1, .8]], ms }
}
/** La hace sonar. Devuelve cómo cortarla */
export const playTune = ({ clips }: Tune) => playClips(clips)
/** Solo el instrumento que toca el espíritu, donde no hay música. Devuelve cómo cortarlo */
export const playInstrument = (layer: Layer) => playClips([[layerFile(layer), 0, 1]])

type Clip = [file: string, /** Segundos de espera */ wait: number, volume: number]
/** Grabaciones que van juntas, al compás de una animación que empieza ya */
function playClips(clips: Clip[]) {
  let on = true
  const mine: GainNode[] = []
  const stop = () => { on = false; if (ctx) for (const { gain } of mine) gain.setTargetAtTime(0, ctx.currentTime, .06) }
  if (!ctx || !getSettings().prizeSounds || isAudioOff() || document.hidden) return stop
  wakeAudio()
  clearTimeout(idle)
  const c = ctx, asked = performance.now(), cut = cuts
  const add = async ([file, wait, volume]: Clip) => {
    try {
      const [take] = await Promise.all([fetch(file).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b)), c.resume()])
      // Si tarda en llegar, entra por donde vaya la animación
      const left = wait - (performance.now() - asked) / 1000, from = Math.max(0, -left)
      if (!on || cut !== cuts || document.hidden || from >= take.duration) return
      const src = c.createBufferSource(), out = c.createGain(), start = c.currentTime + Math.max(0, left)
      src.buffer = take
      out.gain.value = volume
      src.connect(out).connect(c.destination)
      if (busy < c.currentTime) outs = []
      outs.push(out); mine.push(out)
      src.start(start, from)
      busy = Math.max(busy, start + take.duration - from)
      rest(busy - c.currentTime)
    } catch { /* sin conexión y sin guardar: no suena */ }
  }
  clips.forEach(add)
  return stop
}

/** Hace sonar un premio o un acierto. wait: segundos de espera, para que siga a otro. late: segundos que puede retrasarse; en algunos Android el audio tarda en despertar. */
export function playPrize(name: PrizeSound, wait = 0, late = .5, /** Segundo por el que empieza una grabación */ from = 0) {
  if (!ctx || !getSettings().prizeSounds || isAudioOff() || document.hidden) return
  wakeAudio()
  const c = ctx, asked = performance.now()
  const go = () => {
    // Si el navegador ha tardado en dejar sonar, ya no viene a cuento
    const lag = (performance.now() - asked) / 1000
    if (lag > late + wait) return rest(0)
    if (busy < c.currentTime) outs = []
    busy = Math.max(busy, schedule(c, name, c.currentTime + LEAD + Math.max(0, wait - lag), from))
    rest(busy - c.currentTime)
  }
  clearTimeout(idle)
  if (c.state === 'running') go()
  else c.resume().then(go).catch(() => {})
}
