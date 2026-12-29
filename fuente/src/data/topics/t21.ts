import type { Topic } from '../../lib/types'

// Generado desde content/t21.txt con scripts/build_topics.py
export const t21: Topic = {
 "id": "t21",
 "title": "Causas, dudas y apariencias",
 "jp": "〜ので・〜そうです",
 "intro": "Minna 39, 40, 43 y 47. Aprendes a dar causas de forma educada, a hablar de lo que no sabes con certeza y a decir cómo **parece** algo o qué **has oído**.\n\n> 道{みち}が 込{こ}んで いたので、遅{おく}れました。 | Llegué tarde porque había atasco.\n> 雨{あめ}が 降{ふ}りそうです。 | Parece que va a llover.\n> 天気予報{てんきよほう}に よると、明日{あした}は 雪{ゆき}だそうです。 | Según el tiempo, mañana nevará.\n\n## Qué verás\n- Causa con **〜て** y **〜ので**\n- **〜か / 〜か どうか**\n- **〜そうです** (aspecto y oído) y **〜ようです**",
 "subtopics": [
  {
   "id": "t21s1",
   "title": "21.1 〜て y 〜ので (causa)",
   "theory": "## 〜て como causa de un sentimiento o estado\n> ニュースを 聞{き}いて、びっくりしました。 | Me sorprendí al oír la noticia.\n> 問題{もんだい}が 難{むずか}しくて、わかりません。 | El problema es tan difícil que no lo entiendo.\n\n## 〜ので: porque (más suave y formal que から)\nCon adjetivos な y sustantivos: **な**ので.\n> 道{みち}が 込{こ}んで いたので、遅{おく}れました。 | Llegué tarde porque había atasco.\n> 病気{びょうき}なので、休{やす}みます。 | Como estoy enfermo, no iré.",
   "items": [
    {
     "id": "g21101",
     "jp": "ニュースを [聞{き}いて]、びっくりしました。",
     "es": "Me sorprendí al oír la noticia.",
     "blank": [
      {
       "t": "聞{き}くて",
       "why": "La forma て de 聞{き}く es 聞{き}いて."
      },
      {
       "t": "聞{き}きて",
       "why": "La forma て de 聞{き}く es 聞{き}いて."
      },
      {
       "t": "聞{き}いたら",
       "why": "たら es condicional."
      }
     ]
    },
    {
     "id": "g21102",
     "jp": "病気{びょうき}[な]ので、休{やす}みます。",
     "es": "Como estoy enfermo, no iré.",
     "blank": [
      {
       "t": "だ",
       "why": "Delante de ので, だ cambia a な."
      },
      {
       "t": "の",
       "why": "Con sustantivos se dice なので."
      },
      {
       "t": "で",
       "why": "で no va delante de ので."
      }
     ]
    },
    {
     "id": "g21103",
     "jp": "道{みち}が 込{こ}んで いたので、遅{おく}れました。",
     "es": "Llegué tarde porque había atasco.",
     "esTraps": [
      {
       "es": "Había atasco, pero llegué a tiempo.",
       "why": "ので es causa: llegué tarde."
      },
      {
       "es": "Llegaré tarde porque habrá atasco.",
       "why": "Está en pasado."
      },
      {
       "es": "Me perdí y llegué tarde.",
       "why": "込{こ}む es estar lleno, atasco."
      }
     ]
    },
    {
     "id": "g21104",
     "jp": "問題{もんだい}が 難{むずか}しくて、わかりません。",
     "es": "El problema es tan difícil que no lo entiendo.",
     "traps": [
      {
       "jp": "問題{もんだい}が 難{むずか}しいて、わかりません。",
       "why": "La forma て de un adjetivo い es くて."
      },
      {
       "jp": "問題{もんだい}が 易{やさ}しくて、わかりません。",
       "why": "易{やさ}しい es fácil."
      },
      {
       "jp": "問題{もんだい}が 難{むずか}しくて、わかります。",
       "why": "El resultado lógico es no entenderlo."
      }
     ]
    }
   ]
  },
  {
   "id": "t21s2",
   "title": "21.2 〜か / 〜か どうか",
   "theory": "## Preguntas dentro de una frase\nCon palabra interrogativa: **[pregunta] か**\n> 会議{かいぎ}が 何時{なんじ}に 終{お}わるか わかりません。 | No sé a qué hora termina la reunión.\n\nSin palabra interrogativa (sí/no): **〜か どうか**\n> 彼{かれ}が 来{く}るか どうか わかりません。 | No sé si vendrá o no.\n\n## 〜て みます: probar a hacer\n> この 服{ふく}を 着{き}て みても いいですか。 | ¿Puedo probarme esta ropa?",
   "items": [
    {
     "id": "g21201",
     "jp": "彼{かれ}が 来{く}るか [どうか] わかりません。",
     "es": "No sé si vendrá o no.",
     "blank": [
      {
       "t": "なにか",
       "why": "Sin palabra interrogativa se usa か どうか."
      },
      {
       "t": "なぜか",
       "why": "なぜか es «por alguna razón»."
      },
      {
       "t": "いつか",
       "why": "いつか es «algún día»."
      }
     ]
    },
    {
     "id": "g21202",
     "jp": "会議{かいぎ}が 何時{なんじ}に 終{お}わる[か] わかりません。",
     "es": "No sé a qué hora termina la reunión.",
     "blank": [
      {
       "t": "か どうか",
       "why": "Con palabra interrogativa (何時{なんじ}) solo se usa か."
      },
      {
       "t": "と",
       "why": "と es cita."
      },
      {
       "t": "の",
       "why": "No marca pregunta indirecta."
      }
     ]
    },
    {
     "id": "g21203",
     "jp": "この 服{ふく}を 着{き}て みても いいですか。",
     "es": "¿Puedo probarme esta ropa?",
     "esTraps": [
      {
       "es": "¿Puedo comprar esta ropa?",
       "why": "着{き}て みる es probarse."
      },
      {
       "es": "¿Te queda bien esta ropa?",
       "why": "Pide permiso para probársela."
      },
      {
       "es": "¿Me la puedo llevar?",
       "why": "Es probarse."
      }
     ]
    },
    {
     "id": "g21204",
     "jp": "忘{わす}れ物{もの}が ないか どうか 確{たし}かめて ください。",
     "es": "Compruebe si se ha olvidado algo.",
     "esTraps": [
      {
       "es": "No se olvide nada.",
       "why": "Pide comprobar."
      },
      {
       "es": "Compruebe dónde lo ha olvidado.",
       "why": "Sería どこに."
      },
      {
       "es": "Ha olvidado algo.",
       "why": "Es una petición de comprobar."
      }
     ]
    }
   ]
  },
  {
   "id": "t21s3",
   "title": "21.3 〜そうです y 〜ようです",
   "theory": "## Aspecto: raíz + そうです (parece que…)\n> 雨{あめ}が 降{ふ}りそうです。 | Parece que va a llover.\n> この ケーキは おいしそうです。 | Este pastel tiene pinta de estar rico.\nOjo: いい → **よさそう**, 〜ない → **なさそう**.\n\n## Oído: forma simple + そうです (dicen que…)\n> 天気予報{てんきよほう}に よると、明日{あした}は 雪{ゆき}だそうです。 | Según el tiempo, mañana nevará.\n> ニュースに よると、震度{しんど}は 四{よん}だそうです。 | Según las noticias, la intensidad del terremoto ha sido de 4.\n\n## 〜ようです: por lo que veo, parece\n> 事故{じこ}が あったようです。 | Parece que ha habido un accidente.",
   "items": [
    {
     "id": "g21301",
     "jp": "雨{あめ}が [降{ふ}り]そうです。",
     "es": "Parece que va a llover.",
     "blank": [
      {
       "t": "降{ふ}る",
       "why": "降{ふ}るそうです es «dicen que lloverá» (oído); para el aspecto se usa la raíz: 降{ふ}りそう."
      },
      {
       "t": "降{ふ}って",
       "why": "La forma て no va con そうです."
      },
      {
       "t": "降{ふ}った",
       "why": "Sería «dicen que llovió»."
      }
     ]
    },
    {
     "id": "g21302",
     "jp": "この ケーキは [おいし]そうです。",
     "es": "Este pastel tiene pinta de estar rico.",
     "blank": [
      {
       "t": "おいしい",
       "why": "おいしいそうです es «dicen que está rico»; para el aspecto se quita い."
      },
      {
       "t": "おいしく",
       "why": "No va くそう."
      },
      {
       "t": "おいしかった",
       "why": "Sería «dicen que estaba rico»."
      }
     ]
    },
    {
     "id": "g21303",
     "jp": "天気予報{てんきよほう}に よると、明日{あした}は 雪{ゆき}[だ]そうです。",
     "es": "Según el tiempo, mañana nevará.",
     "blank": [
      {
       "t": "な",
       "why": "Con sustantivos en そうです de oído se usa だ."
      },
      {
       "t": "の",
       "why": "Con sustantivos se dice だそうです."
      },
      {
       "t": "に",
       "why": "Con sustantivos se dice だそうです."
      }
     ]
    },
    {
     "id": "g21304",
     "jp": "事故{じこ}が あったようです。",
     "es": "Parece que ha habido un accidente.",
     "esTraps": [
      {
       "es": "Dicen que mañana habrá un accidente.",
       "why": "ようです es inferencia por lo que ves."
      },
      {
       "es": "No ha habido ningún accidente.",
       "why": "Es afirmativo."
      },
      {
       "es": "Tuve un accidente.",
       "why": "Es una suposición."
      }
     ]
    },
    {
     "id": "g21305",
     "jp": "彼{かれ}は 元気{げんき}が なさそうです。",
     "es": "Parece que está desanimado.",
     "traps": [
      {
       "jp": "彼{かれ}は 元気{げんき}が なそうです。",
       "why": "ない → なさそう."
      },
      {
       "jp": "彼{かれ}は 元気{げんき}が ないそうです。",
       "why": "Significa «dicen que está desanimado» (oído)."
      },
      {
       "jp": "彼{かれ}は 元気{げんき}そうです。",
       "why": "Significa «parece animado»."
      }
     ]
    }
   ]
  }
 ]
}
