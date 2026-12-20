import type { Topic } from '../../lib/types'

// Generado desde content/t15.txt con scripts/build_topics.py
export const t15: Topic = {
 "id": "t15",
 "title": "Explicar y pedir favores",
 "jp": "〜んです",
 "intro": "Primeras estructuras del N4 (Minna 26 y 27). Aprendes a dar explicaciones con **〜んです**, a pedir favores con mucha cortesía y a decir lo que **puedes** hacer con la forma potencial.\n\n> どうしたんですか。 | ¿Qué te pasa?\n> 日本語{にほんご}が 話{はな}せます。 | Puedo hablar japonés.\n\n## Qué verás\n- **〜んです**: explicar y pedir explicaciones\n- **〜て いただけませんか**: pedir un favor con cortesía\n- La forma potencial y **見{み}えます / 聞{き}こえます**",
 "subtopics": [
  {
   "id": "t15s1",
   "title": "15.1 〜んです",
   "theory": "## Explicar o pedir una explicación\n**[forma simple] + んです** añade un matiz de explicación. Con adjetivos な y sustantivos: **な**んです.\n> どうしたんですか。 | ¿Qué te pasa? (veo que algo ocurre)\n> 頭{あたま}が 痛{いた}いんです。 | Es que me duele la cabeza.\n> 日本{にほん}の アニメが 好{す}きなんです。 | Es que me gusta el anime japonés.\n\n## 〜んですが、〜\nIntroduce una petición o consulta con suavidad:\n> 日本語{にほんご}で 手紙{てがみ}を 書{か}いたんですが、見{み}て いただけませんか。 | He escrito una carta en japonés, ¿podría revisarla?",
   "items": [
    {
     "id": "g15101",
     "jp": "頭{あたま}が [痛{いた}い]んです。",
     "es": "Es que me duele la cabeza.",
     "blank": [
      {
       "t": "痛{いた}いな",
       "why": "Los adjetivos い van directamente antes de んです."
      },
      {
       "t": "痛{いた}いです",
       "why": "です no va delante de んです."
      },
      {
       "t": "痛{いた}くて",
       "why": "La forma て no va delante de んです."
      }
     ]
    },
    {
     "id": "g15102",
     "jp": "アニメが 好{す}き[な]んです。",
     "es": "Es que me gusta el anime.",
     "blank": [
      {
       "t": "だ",
       "why": "Delante de んです, だ cambia a な."
      },
      {
       "t": "の",
       "why": "Con adjetivos な se dice なんです."
      },
      {
       "t": "に",
       "why": "に no encaja aquí."
      }
     ]
    },
    {
     "id": "g15103",
     "jp": "どうしたんですか。",
     "es": "¿Qué te pasa?",
     "esTraps": [
      {
       "es": "¿Qué vas a hacer?",
       "why": "どうした pregunta qué ha pasado."
      },
      {
       "es": "¿Cómo lo has hecho?",
       "why": "Es una pregunta de preocupación."
      },
      {
       "es": "¿Por qué lo hiciste?",
       "why": "Pregunta qué te ocurre."
      }
     ]
    },
    {
     "id": "g15104",
     "jp": "明日{あした} 休{やす}みたいんですが…。",
     "es": "Es que mañana querría tomarme el día libre…",
     "esTraps": [
      {
       "es": "Mañana descanso.",
       "why": "んですが… introduce una petición con suavidad."
      },
      {
       "es": "Mañana no quiero descansar.",
       "why": "No hay negación."
      },
      {
       "es": "Ayer quería descansar.",
       "why": "明日{あした} es mañana."
      }
     ]
    }
   ]
  },
  {
   "id": "t15s2",
   "title": "15.2 〜て いただけませんか",
   "theory": "## Pedir favores de forma muy educada\nMás cortés que 〜て ください:\n> すみません、この 漢字{かんじ}の 読{よ}み方{かた}を 教{おし}えて いただけませんか。 | Perdone, ¿podría enseñarme cómo se lee este kanji?\n\nCon conocidos: **〜て くれない？** / **〜て もらえませんか**.\n\n## 〜たら いいですか: ¿qué debería…?\n> どこで 切符{きっぷ}を 買{か}ったら いいですか。 | ¿Dónde debería comprar el billete?",
   "items": [
    {
     "id": "g15201",
     "jp": "読{よ}み方{かた}を 教{おし}えて [いただけませんか]。",
     "es": "¿Podría enseñarme cómo se lee?",
     "blank": [
      {
       "t": "いただきませんか",
       "why": "La forma correcta es いただけませんか (potencial)."
      },
      {
       "t": "あげませんか",
       "why": "あげます es dar yo a otro."
      },
      {
       "t": "くださいませんか",
       "why": "Es correcta pero menos frecuente; aquí buscamos いただけませんか."
      }
     ]
    },
    {
     "id": "g15202",
     "jp": "どこで 切符{きっぷ}を 買{か}ったら [いい]ですか。",
     "es": "¿Dónde debería comprar el billete?",
     "blank": [
      {
       "t": "よい",
       "why": "Se usa la forma いい en la pregunta coloquial habitual."
      },
      {
       "t": "いく",
       "why": "La expresión es たら いいですか."
      },
      {
       "t": "なる",
       "why": "La expresión es たら いいですか."
      }
     ]
    },
    {
     "id": "g15203",
     "jp": "写真{しゃしん}を 撮{と}って いただけませんか。",
     "es": "¿Podría hacernos una foto?",
     "esTraps": [
      {
       "es": "¿Puedo hacer una foto?",
       "why": "Pide que la otra persona haga la foto."
      },
      {
       "es": "Haz una foto.",
       "why": "Es una petición muy cortés."
      },
      {
       "es": "¿Me presta la cámara?",
       "why": "撮{と}って es hacer (una foto)."
      }
     ]
    },
    {
     "id": "g15204",
     "jp": "ちょっと 手伝{てつだ}って くれない？",
     "es": "¿Me echas una mano?",
     "esTraps": [
      {
       "es": "¿No me ayudaste?",
       "why": "くれない？ es una petición informal."
      },
      {
       "es": "No me ayudes.",
       "why": "Es una petición, no una prohibición."
      },
      {
       "es": "¿Puedo ayudarte?",
       "why": "Pide ayuda para uno mismo."
      }
     ]
    }
   ]
  },
  {
   "id": "t15s3",
   "title": "15.3 Forma potencial y 見{み}えます",
   "theory": "## Forma potencial: poder hacer\n- Grupo I: columna «e» + る: 書{か}く → 書{か}**け**る, 話{はな}す → 話{はな}**せ**る\n- Grupo II: + られる: 食{た}べる → 食{た}べ**られる**\n- Grupo III: する → **できる**, 来{く}る → **来{こ}られる**\n\nLo que se puede hacer suele ir con **が**:\n> 日本語{にほんご}が 話{はな}せます。 | Puedo hablar japonés.\n\n## 見{み}えます / 聞{き}こえます\nVer u oír de forma espontánea:\n> 窓{まど}から 山{やま}が 見{み}えます。 | Desde la ventana se ve la montaña.\n> 鳥{とり}の 声{こえ}が 聞{き}こえます。 | Se oye el canto de los pájaros.",
   "items": [
    {
     "id": "g15301",
     "jp": "日本語{にほんご}が [話{はな}せます]。",
     "es": "Puedo hablar japonés.",
     "blank": [
      {
       "t": "話{はな}します",
       "why": "Es la forma normal: «hablo»."
      },
      {
       "t": "話{はな}されます",
       "why": "Es la forma pasiva."
      },
      {
       "t": "話{はな}しられます",
       "why": "Grupo I: す → せる: 話{はな}せます."
      }
     ]
    },
    {
     "id": "g15302",
     "jp": "刺身{さしみ}が [食{た}べられます]か。",
     "es": "¿Puedes comer sashimi?",
     "blank": [
      {
       "t": "食{た}べれます",
       "why": "La forma estándar es 食{た}べられます."
      },
      {
       "t": "食{た}べます",
       "why": "Es la forma normal."
      },
      {
       "t": "食{た}べせます",
       "why": "Es la forma causativa (incorrecta aquí)."
      }
     ]
    },
    {
     "id": "g15303",
     "jp": "窓{まど}から 山{やま}が [見{み}えます]。",
     "es": "Desde la ventana se ve la montaña.",
     "blank": [
      {
       "t": "見{み}ます",
       "why": "見{み}ます es mirar a propósito; «se ve» es 見{み}えます."
      },
      {
       "t": "見{み}られます",
       "why": "見{み}られます es «poder ver» (con intención)."
      },
      {
       "t": "見{み}せます",
       "why": "見{み}せます es enseñar, mostrar."
      }
     ]
    },
    {
     "id": "g15304",
     "jp": "明日{あした} 来{こ}られますか。",
     "es": "¿Puedes venir mañana?",
     "traps": [
      {
       "jp": "明日{あした} 来{き}られますか。",
       "why": "El potencial de 来{く}る es こられる."
      },
      {
       "jp": "明日{あした} 来{き}ますか。",
       "why": "Pregunta si vienes, no si puedes."
      },
      {
       "jp": "明日{あした} 来{こ}られませんか。",
       "why": "Es negativo."
      }
     ]
    }
   ]
  }
 ]
}
