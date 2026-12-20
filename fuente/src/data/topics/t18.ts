import type { Topic } from '../../lib/types'

// Generado desde content/t18.txt con scripts/build_topics.py
export const t18: Topic = {
 "id": "t18",
 "title": "Órdenes, señales e instrucciones",
 "jp": "めいれいけい",
 "intro": "Minna 33 y 34. Aprendes la forma imperativa (la de las señales y los gritos de ánimo), a citar lo que pone un cartel y a seguir instrucciones paso a paso.\n\n> 止{と}まれ。 | ¡Alto!\n> この 漢字{かんじ}は 何{なん}と 読{よ}むんですか。 | ¿Cómo se lee este kanji?\n\n## Qué verás\n- Imperativo y prohibición (**〜な**)\n- **〜と 書{か}いて あります / 〜と 読{よ}みます / 〜と いう 意味{いみ}です**\n- **〜とおりに** y **〜あとで**",
 "subtopics": [
  {
   "id": "t18s1",
   "title": "18.1 Imperativo y prohibición",
   "theory": "## Imperativo\n- Grupo I: columna «e»: 行{い}く → 行{い}**け**, 止{と}まる → 止{と}**まれ**\n- Grupo II: + ろ: 食{た}べる → 食{た}べ**ろ**\n- Grupo III: する → **しろ**, 来{く}る → **来{こ}い**\n\nEs muy brusco: se ve en señales, en deporte (がんばれ！) o en órdenes.\n\n## Prohibición: forma de diccionario + な\n> 入{はい}るな。 | Prohibido entrar.\n> 触{さわ}るな。 | No tocar.",
   "items": [
    {
     "id": "g18101",
     "jp": "[止{と}まれ]。",
     "es": "¡Alto!",
     "blank": [
      {
       "t": "止{と}まる",
       "why": "Es la forma de diccionario, no una orden."
      },
      {
       "t": "止{と}まろう",
       "why": "Es el volitivo: «paremos»."
      },
      {
       "t": "止{と}まるな",
       "why": "Significa «no pares»."
      }
     ]
    },
    {
     "id": "g18102",
     "jp": "危{あぶ}ない！ [入{はい}るな]。",
     "es": "¡Peligro! Prohibido entrar.",
     "blank": [
      {
       "t": "入{はい}れ",
       "why": "入{はい}れ es «¡entra!»."
      },
      {
       "t": "入{はい}ろう",
       "why": "Es «entremos»."
      },
      {
       "t": "入{はい}らない",
       "why": "Es la negación simple, no una prohibición."
      }
     ]
    },
    {
     "id": "g18103",
     "jp": "がんばれ！",
     "es": "¡Ánimo! / ¡Dale!",
     "esTraps": [
      {
       "es": "¡Me esforcé!",
       "why": "がんばれ es imperativo de ánimo."
      },
      {
       "es": "¡No te esfuerces!",
       "why": "Es ánimo, no prohibición."
      },
      {
       "es": "¡Esforcémonos!",
       "why": "Eso sería がんばろう."
      }
     ]
    },
    {
     "id": "g18104",
     "jp": "早{はや}く 来{こ}い！",
     "es": "¡Ven rápido!",
     "traps": [
      {
       "jp": "早{はや}く 来{き}ろ！",
       "why": "El imperativo de 来{く}る es こい."
      },
      {
       "jp": "早{はや}く 来{く}るな！",
       "why": "Es «¡no vengas pronto!»."
      },
      {
       "jp": "早{はや}く 来{こ}よう！",
       "why": "Es volitivo: «vengamos»."
      }
     ]
    }
   ]
  },
  {
   "id": "t18s2",
   "title": "18.2 〜と 書{か}いて あります / 〜と いう 意味{いみ}",
   "theory": "## Citar lo que pone\n> あそこに「止{と}まれ」と 書{か}いて あります。 | Allí pone «Alto».\n> この 漢字{かんじ}は 何{なん}と 読{よ}むんですか。 | ¿Cómo se lee este kanji?\n> 「立入禁止{たちいりきんし}」は 入{はい}るなと いう 意味{いみ}です。 | «Tachiiri kinshi» significa «prohibido entrar».\n\n## 〜と 伝{つた}えて いただけませんか\nDar un recado:\n> 田中{たなか}さんに 遅{おく}れると 伝{つた}えて いただけませんか。 | ¿Podría decirle al Sr. Tanaka que llegaré tarde?",
   "items": [
    {
     "id": "g18201",
     "jp": "あそこに「止{と}まれ」[と] 書{か}いて あります。",
     "es": "Allí pone «Alto».",
     "blank": [
      {
       "t": "を",
       "why": "Las citas se marcan con と."
      },
      {
       "t": "に",
       "why": "Las citas se marcan con と."
      },
      {
       "t": "が",
       "why": "Las citas se marcan con と."
      }
     ]
    },
    {
     "id": "g18202",
     "jp": "この 漢字{かんじ}は [何{なん}]と 読{よ}むんですか。",
     "es": "¿Cómo se lee este kanji?",
     "blank": [
      {
       "t": "どう",
       "why": "Con と 読{よ}む se pregunta 何{なん}と."
      },
      {
       "t": "だれ",
       "why": "だれ es «quién»."
      },
      {
       "t": "どこ",
       "why": "どこ es «dónde»."
      }
     ]
    },
    {
     "id": "g18203",
     "jp": "「立入禁止{たちいりきんし}」は 入{はい}るなと いう 意味{いみ}です。",
     "es": "«Tachiiri kinshi» significa «prohibido entrar».",
     "esTraps": [
      {
       "es": "«Tachiiri kinshi» significa «entrada».",
       "why": "Es una prohibición."
      },
      {
       "es": "«Tachiiri kinshi» significa «salida».",
       "why": "Significa «prohibido entrar»."
      },
      {
       "es": "«Tachiiri kinshi» significa «entre, por favor».",
       "why": "Es una prohibición."
      }
     ]
    },
    {
     "id": "g18204",
     "jp": "田中{たなか}さんに 遅{おく}れると 伝{つた}えて いただけませんか。",
     "es": "¿Podría decirle al Sr. Tanaka que llegaré tarde?",
     "esTraps": [
      {
       "es": "¿Le dijo el Sr. Tanaka que llegaría tarde?",
       "why": "Es una petición de dar un recado."
      },
      {
       "es": "Dígale al Sr. Tanaka que no llegue tarde.",
       "why": "遅{おく}れる es llegar tarde (yo)."
      },
      {
       "es": "¿Podría decirle al Sr. Tanaka que me voy?",
       "why": "遅{おく}れる es llegar tarde."
      }
     ]
    }
   ]
  },
  {
   "id": "t18s3",
   "title": "18.3 〜とおりに y 〜あとで",
   "theory": "## 〜とおりに: tal como\n> 私{わたし}が 言{い}う とおりに 書{か}いて ください。 | Escriba tal como le digo.\n> 説明書{せつめいしょ}の とおりに 組{く}み立{た}てました。 | Lo monté tal como dice el manual.\n\n## 〜た あとで / 〜の あとで: después de\n> 仕事{しごと}が 終{お}わった あとで、飲{の}みに 行{い}きます。 | Después del trabajo voy a tomar algo.\n> 食事{しょくじ}の あとで、散歩{さんぽ}します。 | Después de comer, doy un paseo.",
   "items": [
    {
     "id": "g18301",
     "jp": "私{わたし}が 言{い}う [とおりに] 書{か}いて ください。",
     "es": "Escriba tal como le digo.",
     "blank": [
      {
       "t": "あとで",
       "why": "あとで es «después de»."
      },
      {
       "t": "まえに",
       "why": "まえに es «antes de»."
      },
      {
       "t": "ながら",
       "why": "ながら es «mientras»."
      }
     ]
    },
    {
     "id": "g18302",
     "jp": "仕事{しごと}が [終{お}わった] あとで、飲{の}みに 行{い}きます。",
     "es": "Después del trabajo voy a tomar algo.",
     "blank": [
      {
       "t": "終{お}わる",
       "why": "Delante de あとで va la forma た."
      },
      {
       "t": "終{お}わって",
       "why": "La forma て no va con あとで."
      },
      {
       "t": "終{お}わらない",
       "why": "La forma ない no va con あとで."
      }
     ]
    },
    {
     "id": "g18303",
     "jp": "食事{しょくじ}[の] あとで、散歩{さんぽ}します。",
     "es": "Después de comer, doy un paseo.",
     "blank": [
      {
       "t": "に",
       "why": "Un sustantivo se une a あとで con の."
      },
      {
       "t": "を",
       "why": "Un sustantivo se une a あとで con の."
      },
      {
       "t": "が",
       "why": "Un sustantivo se une a あとで con の."
      }
     ]
    },
    {
     "id": "g18304",
     "jp": "説明書{せつめいしょ}の とおりに 組{く}み立{た}てました。",
     "es": "Lo monté tal como dice el manual.",
     "esTraps": [
      {
       "es": "Lo monté sin el manual.",
       "why": "とおりに es «tal como»."
      },
      {
       "es": "Leí el manual después de montarlo.",
       "why": "Habla de seguir las instrucciones."
      },
      {
       "es": "Voy a montarlo según el manual.",
       "why": "Está en pasado."
      }
     ]
    }
   ]
  }
 ]
}
