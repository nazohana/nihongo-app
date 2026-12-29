import type { Topic } from '../../lib/types'

// Generado desde content/t06.txt con scripts/build_topics.py
export const t06: Topic = {
 "id": "t06",
 "title": "Rutina y tiempo",
 "jp": "せいかつ",
 "intro": "En esta ruta hablas de tu día a día: a qué hora te levantas, cuándo trabajas y qué hiciste ayer. Aprendes las horas, los días y el **pasado** de los verbos.\n\n> 毎朝{まいあさ} 七時{しちじ}に 起{お}きます。 | Cada mañana me levanto a las siete.\n> 昨日{きのう}は 勉強{べんきょう}しませんでした。 | Ayer no estudié.\n\n## Qué verás\n- Decir y preguntar la hora\n- Verbos ます: presente, negativo, pasado y pasado negativo\n- **〜から 〜まで** y **に** con expresiones de tiempo\n- Días de la semana y fechas",
 "subtopics": [
  {
   "id": "t06s1",
   "title": "6.1 La hora",
   "theory": "## 〜時{じ} y 〜分{ふん}\n> 今{いま} 何時{なんじ}ですか。 | ¿Qué hora es?\n> 九時{くじ}です。 | Son las nueve.\n\nLecturas especiales: **四時{よじ}**, **七時{しちじ}**, **九時{くじ}**.\n\nLos minutos alternan ふん y ぷん: 一分{いっぷん}, 二分{にふん}, 三分{さんぷん}, 四分{よんぷん}, 五分{ごふん}, 十分{じゅっぷん}.\n\n**半{はん}** = y media: 三時{さんじ}半{はん}.\n**午前{ごぜん}** (a.m.) y **午後{ごご}** (p.m.) van delante: 午後{ごご} 二時{にじ}.",
   "items": [
    {
     "id": "g06101",
     "jp": "今{いま} [九時{くじ}]です。",
     "es": "Ahora son las nueve.",
     "blank": [
      {
       "t": "九時{きゅうじ}",
       "why": "Las nueve se lee くじ, no きゅうじ."
      },
      {
       "t": "九分{きゅうふん}",
       "why": "分{ふん} son minutos."
      },
      {
       "t": "九{ここの}つ",
       "why": "〜つ es para contar cosas."
      }
     ]
    },
    {
     "id": "g06102",
     "jp": "今{いま} [四時{よじ}]です。",
     "es": "Son las cuatro.",
     "blank": [
      {
       "t": "四時{よんじ}",
       "why": "Las cuatro es よじ."
      },
      {
       "t": "四時{しじ}",
       "why": "Las cuatro es よじ."
      },
      {
       "t": "四分{よんぷん}",
       "why": "四分{よんぷん} son cuatro minutos."
      }
     ]
    },
    {
     "id": "g06103",
     "jp": "今{いま} 何時{なんじ}ですか。",
     "es": "¿Qué hora es?",
     "esTraps": [
      {
       "es": "¿Cuántas horas son?",
       "why": "何時{なんじ} pregunta la hora del reloj."
      },
      {
       "es": "¿A qué hora empieza?",
       "why": "No hay verbo «empezar»."
      },
      {
       "es": "¿Qué día es hoy?",
       "why": "El día sería 何曜日{なんようび}."
      }
     ]
    },
    {
     "id": "g06104",
     "jp": "午後{ごご} 三時{さんじ}半{はん}です。",
     "es": "Son las tres y media de la tarde.",
     "esTraps": [
      {
       "es": "Son las tres y media de la mañana.",
       "why": "午後{ごご} es por la tarde (p.m.)."
      },
      {
       "es": "Son las tres y cuarto de la tarde.",
       "why": "半{はん} es «y media»."
      },
      {
       "es": "Son las cuatro menos media.",
       "why": "三時{さんじ}半{はん} = tres y media."
      }
     ]
    },
    {
     "id": "g06105",
     "jp": "七時{しちじ} [十分{じゅっぷん}]です。",
     "es": "Son las siete y diez.",
     "blank": [
      {
       "t": "十分{じゅうふん}",
       "why": "Diez minutos se lee じゅっぷん."
      },
      {
       "t": "十時{じゅうじ}",
       "why": "十時{じゅうじ} son las diez en punto."
      },
      {
       "t": "十{とお}",
       "why": "とお es «diez cosas»."
      }
     ]
    }
   ]
  },
  {
   "id": "t06s2",
   "title": "6.2 Verbos ます: presente, negativo y pasado",
   "theory": "## Las cuatro formas educadas\n| | presente / futuro | pasado |\n|---|---|---|\n| afirmativo | 〜ます | 〜ました |\n| negativo | 〜ません | 〜ませんでした |\n\n> 毎日{まいにち} 勉強{べんきょう}します。 | Estudio todos los días.\n> 昨日{きのう} 勉強{べんきょう}しました。 | Ayer estudié.\n> 昨日{きのう} 勉強{べんきょう}しませんでした。 | Ayer no estudié.\n\nEl presente japonés también sirve para el **futuro**: 明日{あした} 働{はたら}きます (mañana trabajaré).\n\n## もう y まだ: ya y todavía\n> もう 晩{ばん}ご飯{はん}を 食{た}べましたか。 | ¿Ya has cenado?\n> はい、もう 食{た}べました。 | Sí, ya he cenado.\n> いいえ、まだです。 | No, todavía no.",
   "items": [
    {
     "id": "g06201",
     "jp": "昨日{きのう} 十一時{じゅういちじ}に [寝{ね}ました]。",
     "es": "Ayer me acosté a las once.",
     "blank": [
      {
       "t": "寝{ね}ます",
       "why": "寝{ね}ます es presente/futuro; con 昨日{きのう} hace falta pasado: 寝{ね}ました."
      },
      {
       "t": "寝{ね}ません",
       "why": "Es presente negativo."
      },
      {
       "t": "寝{ね}ませんでした",
       "why": "Es pasado negativo: «no me acosté»."
      }
     ],
     "traps": [
      {
       "jp": "昨日{きのう} 十一時{じゅういちじ}に 寝{ね}ます。",
       "why": "Con 昨日{きのう} se usa pasado: 寝{ね}ました."
      },
      {
       "jp": "昨日{きのう} 十一時{じゅういちじ}に 起{お}きました。",
       "why": "起{お}きました es «me levanté»."
      },
      {
       "jp": "昨日{きのう} 十時{じゅうじ}に 寝{ね}ました。",
       "why": "十時{じゅうじ} son las diez."
      }
     ]
    },
    {
     "id": "g06202",
     "jp": "昨日{きのう}は 勉強{べんきょう}[しませんでした]。",
     "es": "Ayer no estudié.",
     "blank": [
      {
       "t": "しません",
       "why": "Es presente negativo; ayer pide pasado: しませんでした."
      },
      {
       "t": "しました",
       "why": "Es afirmativo: «estudié»."
      },
      {
       "t": "しませんか",
       "why": "Es una invitación."
      }
     ]
    },
    {
     "id": "g06203",
     "jp": "明日{あした} [働{はたら}きます]。",
     "es": "Mañana trabajaré.",
     "blank": [
      {
       "t": "働{はたら}きました",
       "why": "Mañana es futuro: se usa la forma ます."
      },
      {
       "t": "働{はたら}きませんでした",
       "why": "Es pasado negativo."
      },
      {
       "t": "働{はたら}きましょう",
       "why": "ましょう es «trabajemos»."
      }
     ]
    },
    {
     "id": "g06204",
     "jp": "毎朝{まいあさ} 六時{ろくじ}に 起{お}きます。",
     "es": "Cada mañana me levanto a las seis.",
     "esTraps": [
      {
       "es": "Cada mañana me acuesto a las seis.",
       "why": "起{お}きます es «levantarse»."
      },
      {
       "es": "Esta mañana me levanté a las seis.",
       "why": "毎朝{まいあさ} es «cada mañana»."
      },
      {
       "es": "Cada mañana me levanto a las siete.",
       "why": "六時{ろくじ} son las seis."
      }
     ]
    },
    {
     "id": "g06205",
     "jp": "先週{せんしゅう}の 日曜日{にちようび}、働{はたら}きましたか。",
     "es": "¿Trabajaste el domingo pasado?",
     "esTraps": [
      {
       "es": "¿Trabajarás el domingo que viene?",
       "why": "先週{せんしゅう} es «la semana pasada» y el verbo está en pasado."
      },
      {
       "es": "El domingo pasado trabajé.",
       "why": "Es una pregunta (か)."
      },
      {
       "es": "¿No trabajaste el domingo pasado?",
       "why": "No hay negación."
      }
     ]
    },
    {
     "id": "g06206",
     "jp": "[もう] 晩{ばん}ご飯{はん}を 食{た}べましたか。",
     "es": "¿Ya has cenado?",
     "blank": [
      {
       "t": "まだ",
       "why": "まだ es «todavía»; «ya» es もう."
      },
      {
       "t": "あまり",
       "why": "あまり («no mucho») va con negativo."
      },
      {
       "t": "いつも",
       "why": "いつも es «siempre»."
      }
     ]
    },
    {
     "id": "g06207",
     "jp": "いいえ、[まだ]です。",
     "es": "No, todavía no.",
     "blank": [
      {
       "t": "もう",
       "why": "もう es «ya»; tras いいえ se dice まだです."
      },
      {
       "t": "いつも",
       "why": "いつも es «siempre»."
      },
      {
       "t": "とても",
       "why": "とても es «muy»."
      }
     ]
    }
   ]
  },
  {
   "id": "t06s3",
   "title": "6.3 〜から〜まで y に con tiempo",
   "theory": "## 〜から 〜まで: desde … hasta …\n> 銀行{ぎんこう}は 九時{くじ}から 三時{さんじ}までです。 | El banco abre de nueve a tres.\n> 月曜日{げつようび}から 金曜日{きんようび}まで 働{はたら}きます。 | Trabajo de lunes a viernes.\n\n## に con un momento concreto\nHoras, días de la semana y fechas llevan **に**:\n> 七時{しちじ}に 起{お}きます。 | Me levanto a las siete.\n> 日曜日{にちようび}に 映画{えいが}を 見{み}ます。 | El domingo veo una película.\n\n**Sin に**: palabras relativas como 今日{きょう}, 明日{あした}, 昨日{きのう}, 毎日{まいにち}, 今{いま}, 来週{らいしゅう}.",
   "items": [
    {
     "id": "g06301",
     "jp": "九時{くじ}[から] 五時{ごじ}まで 働{はたら}きます。",
     "es": "Trabajo de nueve a cinco.",
     "blank": [
      {
       "t": "まで",
       "why": "まで es «hasta»; para «desde» se usa から."
      },
      {
       "t": "に",
       "why": "に marca un momento puntual, no el inicio de un intervalo."
      },
      {
       "t": "で",
       "why": "で no marca el tiempo de inicio."
      }
     ]
    },
    {
     "id": "g06302",
     "jp": "七時{しちじ}[に] 起{お}きます。",
     "es": "Me levanto a las siete.",
     "blank": [
      {
       "t": "で",
       "why": "La hora concreta se marca con に."
      },
      {
       "t": "を",
       "why": "を marca el objeto directo."
      },
      {
       "t": "から",
       "why": "から es «desde»."
      }
     ]
    },
    {
     "id": "g06303",
     "jp": "[明日{あした}] テストが あります。",
     "es": "Mañana hay un examen.",
     "blank": [
      {
       "t": "明日{あした}に",
       "why": "明日{あした} es una palabra relativa: no lleva に."
      },
      {
       "t": "明日{あした}で",
       "why": "明日{あした} no lleva partícula de tiempo."
      },
      {
       "t": "明日{あした}を",
       "why": "を no marca tiempo."
      }
     ]
    },
    {
     "id": "g06304",
     "jp": "銀行{ぎんこう}は 九時{くじ}から 三時{さんじ}までです。",
     "es": "El banco abre de nueve a tres.",
     "esTraps": [
      {
       "es": "El banco abre a las nueve y cierra a las cuatro.",
       "why": "三時{さんじ} son las tres."
      },
      {
       "es": "El banco cierra de nueve a tres.",
       "why": "Es el horario de apertura."
      },
      {
       "es": "La biblioteca abre de nueve a tres.",
       "why": "銀行{ぎんこう} es «banco»."
      }
     ]
    },
    {
     "id": "g06305",
     "jp": "土曜日{どようび}に 映画{えいが}を 見{み}ます。",
     "es": "El sábado veo una película.",
     "traps": [
      {
       "jp": "土曜日{どようび}で 映画{えいが}を 見{み}ます。",
       "why": "El día de la semana va con に."
      },
      {
       "jp": "日曜日{にちようび}に 映画{えいが}を 見{み}ます。",
       "why": "日曜日{にちようび} es domingo."
      },
      {
       "jp": "土曜日{どようび}に 映画{えいが}を 見{み}ました。",
       "why": "Es pasado: «vi»."
      }
     ]
    }
   ]
  },
  {
   "id": "t06s4",
   "title": "6.4 Días de la semana y fechas",
   "theory": "## Días de la semana (〜曜日{ようび})\nSiguen los elementos: 月{げつ} luna · 火{か} fuego · 水{すい} agua · 木{もく} madera · 金{きん} oro · 土{ど} tierra · 日{にち} sol.\n\n| | |\n|---|---|\n| lunes | 月曜日{げつようび} |\n| martes | 火曜日{かようび} |\n| miércoles | 水曜日{すいようび} |\n| jueves | 木曜日{もくようび} |\n| viernes | 金曜日{きんようび} |\n| sábado | 土曜日{どようび} |\n| domingo | 日曜日{にちようび} |\n\n## Meses: número + 月{がつ}\n一月{いちがつ}, 二月{にがつ}… Ojo: **四月{しがつ}**, **七月{しちがつ}**, **九月{くがつ}**.\n\n## Días del mes\nDel 1 al 10 son especiales: 一日{ついたち}, 二日{ふつか}, 三日{みっか}, 四日{よっか}, 五日{いつか}, 六日{むいか}, 七日{なのか}, 八日{ようか}, 九日{ここのか}, 十日{とおか}. También 二十日{はつか}.\n> 誕生日{たんじょうび}は いつですか。 | ¿Cuándo es tu cumpleaños?",
   "items": [
    {
     "id": "g06401",
     "jp": "今日{きょう}は [水曜日{すいようび}]です。",
     "es": "Hoy es miércoles.",
     "blank": [
      {
       "t": "木曜日{もくようび}",
       "why": "木曜日{もくようび} es jueves."
      },
      {
       "t": "火曜日{かようび}",
       "why": "火曜日{かようび} es martes."
      },
      {
       "t": "金曜日{きんようび}",
       "why": "金曜日{きんようび} es viernes."
      }
     ]
    },
    {
     "id": "g06402",
     "jp": "誕生日{たんじょうび}は [四月{しがつ}]です。",
     "es": "Mi cumpleaños es en abril.",
     "blank": [
      {
       "t": "四月{よんがつ}",
       "why": "Abril se lee しがつ."
      },
      {
       "t": "四日{よっか}",
       "why": "四日{よっか} es el día 4."
      },
      {
       "t": "四{よっ}つ",
       "why": "〜つ sirve para contar cosas."
      }
     ]
    },
    {
     "id": "g06403",
     "jp": "誕生日{たんじょうび}は いつですか。",
     "es": "¿Cuándo es tu cumpleaños?",
     "esTraps": [
      {
       "es": "¿Cuántos años cumples?",
       "why": "いつ es «cuándo»."
      },
      {
       "es": "¿Qué hiciste en tu cumpleaños?",
       "why": "Pregunta por la fecha."
      },
      {
       "es": "¿Dónde es tu cumpleaños?",
       "why": "«Dónde» sería どこ."
      }
     ]
    },
    {
     "id": "g06404",
     "jp": "金曜日{きんようび}に 日本語{にほんご}を 勉強{べんきょう}します。",
     "es": "Estudio japonés los viernes.",
     "esTraps": [
      {
       "es": "Estudio japonés los lunes.",
       "why": "金曜日{きんようび} es viernes."
      },
      {
       "es": "El viernes estudié japonés.",
       "why": "El verbo está en presente."
      },
      {
       "es": "Estudio japonés todos los días.",
       "why": "毎日{まいにち} sería «todos los días»."
      }
     ]
    },
    {
     "id": "g06405",
     "jp": "五月{ごがつ} [一日{ついたち}]です。",
     "es": "Es el uno de mayo.",
     "blank": [
      {
       "t": "一日{いちにち}",
       "why": "一日{いちにち} es «un día» (duración); el día 1 es ついたち."
      },
      {
       "t": "一日{いっか}",
       "why": "No existe いっか; el día 1 es ついたち."
      },
      {
       "t": "一月{いちがつ}",
       "why": "一月{いちがつ} es enero."
      }
     ]
    }
   ]
  }
 ]
}
