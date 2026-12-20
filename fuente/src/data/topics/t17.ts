import type { Topic } from '../../lib/types'

// Generado desde content/t17.txt con scripts/build_topics.py
export const t17: Topic = {
 "id": "t17",
 "title": "Planes, consejos y suposiciones",
 "jp": "つもり・でしょう",
 "intro": "Minna 31 y 32. Hablas de tus planes con la forma volitiva y つもり, das consejos y haces suposiciones sobre el futuro.\n\n> 来年{らいねん} 日本{にほん}へ 行{い}こうと 思{おも}って います。 | Estoy pensando ir a Japón el año que viene.\n> 早{はや}く 寝{ね}た ほうが いいですよ。 | Deberías acostarte pronto.\n\n## Qué verás\n- Forma volitiva y **〜(よ)うと 思{おも}って います**\n- **つもり** y **予定{よてい}**\n- **〜た ほうが いい** y **〜でしょう / かもしれません**",
 "subtopics": [
  {
   "id": "t17s1",
   "title": "17.1 Forma volitiva",
   "theory": "## Cómo se forma\n- Grupo I: columna «o» + う: 行{い}く → 行{い}**こう**, 飲{の}む → 飲{の}**もう**\n- Grupo II: + よう: 食{た}べる → 食{た}べ**よう**\n- Grupo III: する → **しよう**, 来{く}る → **来{こ}よう**\n\nEs la versión informal de ましょう: 行{い}こう！ (¡vamos!).\n\n## 〜(よ)うと 思{おも}って います\nPlan que llevas tiempo pensando:\n> 来年{らいねん} 日本{にほん}へ 行{い}こうと 思{おも}って います。 | Estoy pensando ir a Japón el año que viene.",
   "items": [
    {
     "id": "g17101",
     "jp": "来年{らいねん} 日本{にほん}へ [行{い}こう]と 思{おも}って います。",
     "es": "Estoy pensando ir a Japón el año que viene.",
     "blank": [
      {
       "t": "行{い}く",
       "why": "行{い}くと 思{おも}う es «creo que iré» (opinión), no un plan."
      },
      {
       "t": "行{い}きよう",
       "why": "El volitivo del grupo I es 行{い}こう."
      },
      {
       "t": "行{い}きましょう",
       "why": "Delante de と 思{おも}って います va la forma volitiva simple."
      }
     ]
    },
    {
     "id": "g17102",
     "jp": "今晩{こんばん} 何{なに}を [食{た}べよう]か。",
     "es": "¿Qué cenamos esta noche?",
     "blank": [
      {
       "t": "食{た}べよ",
       "why": "Le falta la う: 食{た}べよう."
      },
      {
       "t": "食{た}べろう",
       "why": "El volitivo de grupo II es 〜よう."
      },
      {
       "t": "食{た}べこう",
       "why": "El volitivo de grupo II es 〜よう."
      }
     ]
    },
    {
     "id": "g17103",
     "jp": "ちょっと 休{やす}もう。",
     "es": "Descansemos un poco.",
     "esTraps": [
      {
       "es": "Descansé un poco.",
       "why": "休{やす}もう es volitivo: «descansemos»."
      },
      {
       "es": "¿Descansas un poco?",
       "why": "No es pregunta."
      },
      {
       "es": "No descanses.",
       "why": "Es una propuesta."
      }
     ]
    },
    {
     "id": "g17104",
     "jp": "週末{しゅうまつ}は 部屋{へや}を 掃除{そうじ}しようと 思{おも}って います。",
     "es": "Este fin de semana pienso limpiar mi habitación.",
     "traps": [
      {
       "jp": "週末{しゅうまつ}は 部屋{へや}を 掃除{そうじ}すると 思{おも}って います。",
       "why": "Para un plan se usa el volitivo しよう."
      },
      {
       "jp": "週末{しゅうまつ}は 部屋{へや}を 掃除{そうじ}しろうと 思{おも}って います。",
       "why": "El volitivo de する es しよう."
      },
      {
       "jp": "週末{しゅうまつ}は 部屋{へや}を 掃除{そうじ}しようと 思{おも}いました。",
       "why": "Es pasado: «pensé»."
      }
     ]
    }
   ]
  },
  {
   "id": "t17s2",
   "title": "17.2 つもり y 予定{よてい}",
   "theory": "## 〜つもりです: tener la intención de\nForma de diccionario o ない + つもり:\n> 夏休{なつやす}みに 国{くに}へ 帰{かえ}る つもりです。 | En verano tengo intención de volver a mi país.\n> もう たばこは 吸{す}わない つもりです。 | Tengo intención de no fumar más.\n\n## 〜予定{よてい}です: está previsto\nAlgo decidido o programado:\n> 会議{かいぎ}は 三時{さんじ}に 終{お}わる 予定{よてい}です。 | Está previsto que la reunión termine a las tres.",
   "items": [
    {
     "id": "g17201",
     "jp": "国{くに}へ [帰{かえ}る] つもりです。",
     "es": "Tengo intención de volver a mi país.",
     "blank": [
      {
       "t": "帰{かえ}ります",
       "why": "Delante de つもり va la forma de diccionario."
      },
      {
       "t": "帰{かえ}って",
       "why": "La forma て no va con つもり."
      },
      {
       "t": "帰{かえ}ろう",
       "why": "El volitivo no va con つもり."
      }
     ]
    },
    {
     "id": "g17202",
     "jp": "もう たばこは [吸{す}わない] つもりです。",
     "es": "Tengo intención de no fumar más.",
     "blank": [
      {
       "t": "吸{す}いない",
       "why": "La forma ない de 吸{す}う es 吸{す}わない."
      },
      {
       "t": "吸{す}わなかった",
       "why": "Es pasado."
      },
      {
       "t": "吸{す}う",
       "why": "Sería «tengo intención de fumar»."
      }
     ]
    },
    {
     "id": "g17203",
     "jp": "会議{かいぎ}は 三時{さんじ}に 終{お}わる 予定{よてい}です。",
     "es": "Está previsto que la reunión termine a las tres.",
     "esTraps": [
      {
       "es": "La reunión terminó a las tres.",
       "why": "予定{よてい} es algo programado."
      },
      {
       "es": "La reunión empieza a las tres.",
       "why": "終{お}わる es terminar."
      },
      {
       "es": "Pienso terminar la reunión a las tres.",
       "why": "予定{よてい} es plan establecido."
      }
     ]
    },
    {
     "id": "g17204",
     "jp": "来月{らいげつ} 引{ひ}っ越{こ}す つもりです。",
     "es": "El mes que viene tengo intención de mudarme.",
     "esTraps": [
      {
       "es": "El mes pasado me mudé.",
       "why": "来月{らいげつ} es el mes que viene."
      },
      {
       "es": "El mes que viene no me mudo.",
       "why": "Es afirmativo."
      },
      {
       "es": "El mes que viene me visita alguien.",
       "why": "引{ひ}っ越{こ}す es mudarse."
      }
     ]
    }
   ]
  },
  {
   "id": "t17s3",
   "title": "17.3 Consejos y suposiciones",
   "theory": "## 〜た ほうが いい / 〜ない ほうが いい\n> 早{はや}く 寝{ね}た ほうが いいですよ。 | Deberías acostarte pronto.\n> 無理{むり}を しない ほうが いいです。 | Mejor no te esfuerces demasiado.\n\n## 〜でしょう: probablemente\n> 明日{あした}は 晴{は}れるでしょう。 | Mañana probablemente hará sol.\n\n## 〜かもしれません: quizás\n> 午後{ごご}は 雨{あめ}が 降{ふ}るかもしれません。 | Puede que llueva por la tarde.",
   "items": [
    {
     "id": "g17301",
     "jp": "早{はや}く [寝{ね}た] ほうが いいですよ。",
     "es": "Deberías acostarte pronto.",
     "blank": [
      {
       "t": "寝{ね}る",
       "why": "Para un consejo afirmativo se usa la forma た: 寝{ね}た ほうが いい."
      },
      {
       "t": "寝{ね}て",
       "why": "La forma て no va con ほうが いい."
      },
      {
       "t": "寝{ね}ない",
       "why": "Sería «mejor no acostarte»."
      }
     ]
    },
    {
     "id": "g17302",
     "jp": "無理{むり}を [しない] ほうが いいです。",
     "es": "Mejor no te esfuerces demasiado.",
     "blank": [
      {
       "t": "しなかった",
       "why": "Con el consejo negativo se usa la forma ない (presente)."
      },
      {
       "t": "した",
       "why": "Sería «mejor que te esfuerces»."
      },
      {
       "t": "しなくて",
       "why": "La forma なくて no va con ほうが."
      }
     ]
    },
    {
     "id": "g17303",
     "jp": "午後{ごご}は 雨{あめ}が 降{ふ}るかもしれません。",
     "es": "Puede que llueva por la tarde.",
     "esTraps": [
      {
       "es": "Por la tarde lloverá seguro.",
       "why": "かもしれません es «quizás»."
      },
      {
       "es": "Por la tarde no llovió.",
       "why": "Es una suposición sobre el futuro."
      },
      {
       "es": "Por la tarde puede que nieve.",
       "why": "雨{あめ} es lluvia."
      }
     ]
    },
    {
     "id": "g17304",
     "jp": "明日{あした}は 晴{は}れるでしょう。",
     "es": "Mañana probablemente hará sol.",
     "traps": [
      {
       "jp": "明日{あした}は 晴{は}れたでしょう。",
       "why": "Es pasado."
      },
      {
       "jp": "明日{あした}は 晴{は}れるかもしれません。",
       "why": "Significa «quizás», menos seguro que でしょう."
      },
      {
       "jp": "明日{あした}は 晴{は}れないでしょう。",
       "why": "Es negativo."
      }
     ]
    }
   ]
  }
 ]
}
