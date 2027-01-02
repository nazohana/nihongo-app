import type { Topic } from '../../lib/types'
import { t00 } from './t00'
import { t01 } from './t01'
import { t02 } from './t02'
import { t03 } from './t03'
import { t04 } from './t04'
import { t05 } from './t05'
import { t06 } from './t06'
import { t07 } from './t07'
import { t08 } from './t08'
import { t09 } from './t09'
import { t10 } from './t10'
import { t11 } from './t11'
import { t12 } from './t12'
import { t13 } from './t13'
import { t14 } from './t14'
import { t15 } from './t15'
import { t16 } from './t16'
import { t17 } from './t17'
import { t18 } from './t18'
import { t19 } from './t19'
import { t20 } from './t20'
import { t21 } from './t21'
import { t22 } from './t22'
import { t23 } from './t23'
import { TOPIC_WORDS } from '../vocab'
import { PRACTICE_ITEMS } from '../../lib/practice'

const N5 = [t01, t02, t03, t04, t05, t06, t07, t08, t09, t10, t11, t12, t13]
const N4 = [t14, t15, t16, t17, t18, t19, t20, t21, t22, t23]

/** El número de una ruta, de cara al usuario: las dos primeras son los alfabetos (data/kanaRoute.ts), así que t01 es la 3. Los ids no cambian: llevan dentro el progreso guardado */
const noOf = (t: Topic) => +t.id.slice(1) + 2
/** Añade el repaso de vocabulario al principio del tema, su número a los títulos y las frases de conjugación a sus subtemas. */
const complete = (t: Topic): Topic => ({
  ...t,
  subtopics: [
    { id: `${t.id}v`, title: `${noOf(t)}.0 Vocabulario de la lección`, theory: '', items: [], words: TOPIC_WORDS[t.id] },
    ...t.subtopics.map((s) => ({ ...s, title: s.title.replace(/^\d+(?=\.\d)/, `${noOf(t)}`), items: [...s.items, ...(PRACTICE_ITEMS[s.id] ?? [])] })),
  ],
})

export const TOPICS: Topic[] = [
  { ...t00, level: 'viaje' },
  ...N5.map((t) => ({ ...complete(t), level: 'N5' as const })),
  ...N4.map((t) => ({ ...complete(t), level: 'N4' as const, optional: false })),
]
export const topicNo = noOf
export const topicsOf = (level: Topic['level']) => TOPICS.filter((t) => t.level === level)
export const coverOf = (id: string) => `./covers/${id}.webp`
