import type { Topic } from '../../lib/types'

// Generado desde content/t11.txt con scripts/build_topics.py
export const t11: Topic = {
 "id": "t11",
 "title": "Forma て",
 "jp": "てけい",
 "intro": "La **forma て** es una de las más importantes del japonés: sirve para pedir cosas, decir lo que estás haciendo, pedir permiso, prohibir y encadenar acciones.\n\n> ちょっと 待{ま}って ください。 | Espere un momento, por favor.\n> 今{いま} 雨{あめ}が 降{ふ}って います。 | Ahora está lloviendo.\n> 写真{しゃしん}を 撮{と}っても いいですか。 | ¿Puedo hacer fotos?\n\n## Qué verás\n- Cómo se forma (grupos I, II y III)\n- **〜て ください** y **〜て います**\n- **〜ても いいです** y **〜ては いけません**\n- **〜てから** y unir acciones con て",
 "subtopics": [
  {
   "id": "t11s1",
   "title": "11.1 Cómo formarla",
   "theory": "## Grupo II (verbos en -e ます y algunos -i ます)\nQuita ます y añade **て**: 食{た}べます → 食{た}べて, 見{み}ます → 見{み}て.\n\n## Grupo III (irregulares)\nします → して · 来{き}ます → 来{き}て\n\n## Grupo I (según la sílaba antes de ます)\n| antes de ます | て | ejemplo |\n|---|---|---|\n| い・ち・り | って | 買{か}います → 買{か}って, 待{ま}ちます → 待{ま}って |\n| み・び・に | んで | 読{よ}みます → 読{よ}んで, 遊{あそ}びます → 遊{あそ}んで |\n| き | いて | 書{か}きます → 書{か}いて |\n| ぎ | いで | 泳{およ}ぎます → 泳{およ}いで |\n| し | して | 話{はな}します → 話{はな}して |\n\nExcepción: **行{い}きます → 行{い}って**.",
   "items": [
    {
     "id": "g11101",
     "jp": "書{か}きます → [書{か}いて]",
     "es": "escribir → forma て",
     "blank": [
      {
       "t": "書{か}きて",
       "why": "Los verbos en き hacen いて: 書{か}いて."
      },
      {
       "t": "書{か}って",
       "why": "って es para い・ち・り."
      },
      {
       "t": "書{か}んで",
       "why": "んで es para み・び・に."
      }
     ]
    },
    {
     "id": "g11102",
     "jp": "読{よ}みます → [読{よ}んで]",
     "es": "leer → forma て",
     "blank": [
      {
       "t": "読{よ}みて",
       "why": "Los verbos en み hacen んで."
      },
      {
       "t": "読{よ}って",
       "why": "って es para い・ち・り."
      },
      {
       "t": "読{よ}いて",
       "why": "いて es para き."
      }
     ]
    },
    {
     "id": "g11103",
     "jp": "行{い}きます → [行{い}って]",
     "es": "ir → forma て",
     "blank": [
      {
       "t": "行{い}いて",
       "why": "行{い}きます es la excepción: 行{い}って."
      },
      {
       "t": "行{い}きて",
       "why": "行{い}きます es la excepción: 行{い}って."
      },
      {
       "t": "行{い}んで",
       "why": "んで es para み・び・に."
      }
     ]
    },
    {
     "id": "g11104",
     "jp": "食{た}べます → [食{た}べて]",
     "es": "comer → forma て",
     "blank": [
      {
       "t": "食{た}べって",
       "why": "Grupo II: solo quita ます y añade て."
      },
      {
       "t": "食{た}んで",
       "why": "Grupo II: solo quita ます y añade て."
      },
      {
       "t": "食{た}べいて",
       "why": "Grupo II: solo quita ます y añade て."
      }
     ]
    },
    {
     "id": "g11105",
     "jp": "待{ま}ちます → [待{ま}って]",
     "es": "esperar → forma て",
     "blank": [
      {
       "t": "待{ま}ちて",
       "why": "Los verbos en ち hacen って."
      },
      {
       "t": "待{ま}んで",
       "why": "んで es para み・び・に."
      },
      {
       "t": "待{ま}いて",
       "why": "いて es para き."
      }
     ]
    },
    {
     "id": "g11106",
     "jp": "泳{およ}ぎます → [泳{およ}いで]",
     "es": "nadar → forma て",
     "blank": [
      {
       "t": "泳{およ}いて",
       "why": "Con ぎ la terminación es いで (con dakuten)."
      },
      {
       "t": "泳{およ}ぎて",
       "why": "Los verbos en ぎ hacen いで."
      },
      {
       "t": "泳{およ}んで",
       "why": "んで es para み・び・に."
      }
     ]
    }
   ]
  },
  {
   "id": "t11s2",
   "title": "11.2 〜て ください / 〜て います",
   "theory": "## 〜て ください: por favor, haz…\n> ここに 名前{なまえ}を 書{か}いて ください。 | Escriba aquí su nombre, por favor.\n> ちょっと 待{ま}って ください。 | Espere un momento.\n\n## 〜て います\n1. Acción en curso: **estar …ndo**\n> 今{いま} 雨{あめ}が 降{ふ}って います。 | Está lloviendo.\n2. Estado resultante: vivir en, estar casado, conocer…\n> 大阪{おおさか}に 住{す}んで います。 | Vivo en Osaka.\n> 結婚{けっこん}して います。 | Estoy casado/a.\n> 車{くるま}を 持{も}って います。 | Tengo coche.\n3. Lo que haces **de forma habitual** en esta época:\n> 日本語{にほんご}を 勉強{べんきょう}して います。 | Estudio japonés.",
   "items": [
    {
     "id": "g11201",
     "jp": "ここに 名前{なまえ}を [書{か}いて] ください。",
     "es": "Escriba aquí su nombre, por favor.",
     "blank": [
      {
       "t": "書{か}きます",
       "why": "ください necesita la forma て delante."
      },
      {
       "t": "書{か}きて",
       "why": "La forma て de 書{か}きます es 書{か}いて."
      },
      {
       "t": "書{か}く",
       "why": "ください va con la forma て."
      }
     ]
    },
    {
     "id": "g11202",
     "jp": "今{いま} 雨{あめ}が [降{ふ}って] います。",
     "es": "Ahora está lloviendo.",
     "blank": [
      {
       "t": "降{ふ}ります",
       "why": "Para «está lloviendo» hace falta forma て + います."
      },
      {
       "t": "降{ふ}りて",
       "why": "La forma て de 降{ふ}ります es 降{ふ}って."
      },
      {
       "t": "降{ふ}んで",
       "why": "んで es para み・び・に."
      }
     ]
    },
    {
     "id": "g11203",
     "jp": "ちょっと 待{ま}って ください。",
     "es": "Espere un momento, por favor.",
     "esTraps": [
      {
       "es": "Esperé un momento.",
       "why": "て ください es una petición."
      },
      {
       "es": "Estoy esperando un momento.",
       "why": "Eso sería 待{ま}って います."
      },
      {
       "es": "Venga un momento, por favor.",
       "why": "待{ま}って es esperar."
      }
     ]
    },
    {
     "id": "g11204",
     "jp": "田中{たなか}さんは 今{いま} 電話{でんわ}を して います。",
     "es": "El Sr. Tanaka está hablando por teléfono ahora.",
     "esTraps": [
      {
       "es": "El Sr. Tanaka llamará por teléfono ahora.",
       "why": "て います es acción en curso."
      },
      {
       "es": "El Sr. Tanaka tiene teléfono.",
       "why": "して います es «está haciendo»."
      },
      {
       "es": "El Sr. Tanaka habló por teléfono.",
       "why": "No es pasado."
      }
     ]
    },
    {
     "id": "g11205",
     "jp": "姉{あね}は 結婚{けっこん}して います。",
     "es": "Mi hermana mayor está casada.",
     "traps": [
      {
       "jp": "姉{あね}は 結婚{けっこん}します。",
       "why": "Significa «se casará»."
      },
      {
       "jp": "姉{あね}は 結婚{けっこん}して ください。",
       "why": "て ください es una petición."
      },
      {
       "jp": "妹{いもうと}は 結婚{けっこん}して います。",
       "why": "妹{いもうと} es hermana menor."
      }
     ]
    },
    {
     "id": "g11206",
     "jp": "私{わたし}は 車{くるま}を [持{も}って] います。",
     "es": "Tengo coche.",
     "blank": [
      {
       "t": "持{も}ちて",
       "why": "ち cambia a って: 持{も}って."
      },
      {
       "t": "持{も}んで",
       "why": "んで es para み, び y に."
      },
      {
       "t": "持{も}いて",
       "why": "いて es para き: 書{か}いて."
      }
     ]
    }
   ]
  },
  {
   "id": "t11s3",
   "title": "11.3 〜ても いいです / 〜ては いけません",
   "theory": "## Permiso: 〜ても いいです\n> 写真{しゃしん}を 撮{と}っても いいですか。 | ¿Puedo hacer fotos?\n> ええ、いいですよ。 | Sí, claro.\n\n## Prohibición: 〜ては いけません\n> ここで たばこを 吸{す}っては いけません。 | Aquí no se puede fumar.\n\nAl responder a un permiso que no se da, se suele decir:\n> すみません、ちょっと…。 | Lo siento, es que…",
   "items": [
    {
     "id": "g11301",
     "jp": "写真{しゃしん}を 撮{と}っ[ても] いいですか。",
     "es": "¿Puedo hacer fotos?",
     "blank": [
      {
       "t": "ては",
       "why": "ては いいですか no existe: para pedir permiso se usa ても いいです."
      },
      {
       "t": "て",
       "why": "Falta も: ても いいです."
      },
      {
       "t": "たら",
       "why": "たら es condicional."
      }
     ],
     "traps": [
      {
       "jp": "写真{しゃしん}を 撮{と}っては いけません。",
       "why": "Es una prohibición."
      },
      {
       "jp": "写真{しゃしん}を 撮{と}って ください。",
       "why": "Es una petición: «haga una foto»."
      },
      {
       "jp": "写真{しゃしん}を 撮{と}っても いいです。",
       "why": "No es pregunta."
      }
     ]
    },
    {
     "id": "g11302",
     "jp": "ここで たばこを 吸{す}って[は] いけません。",
     "es": "Aquí no se puede fumar.",
     "blank": [
      {
       "t": "も",
       "why": "ても いけません no existe; la prohibición es ては いけません."
      },
      {
       "t": "を",
       "why": "La forma es ては いけません."
      },
      {
       "t": "が",
       "why": "La forma es ては いけません."
      }
     ]
    },
    {
     "id": "g11303",
     "jp": "窓{まど}を 開{あ}けても いいですか。",
     "es": "¿Puedo abrir la ventana?",
     "esTraps": [
      {
       "es": "¿Puede abrir la ventana?",
       "why": "ても いいですか pide permiso para uno mismo."
      },
      {
       "es": "No abra la ventana.",
       "why": "Es una petición de permiso."
      },
      {
       "es": "¿Puedo cerrar la ventana?",
       "why": "開{あ}けます es abrir."
      }
     ]
    },
    {
     "id": "g11304",
     "jp": "美術館{びじゅつかん}で 食{た}べ物{もの}を 食{た}べては いけません。",
     "es": "En el museo no se puede comer.",
     "esTraps": [
      {
       "es": "En el museo se puede comer.",
       "why": "ては いけません es prohibición."
      },
      {
       "es": "En el museo hay comida.",
       "why": "Es una prohibición de comer."
      },
      {
       "es": "En la biblioteca no se puede comer.",
       "why": "美術館{びじゅつかん} es museo de arte."
      }
     ]
    }
   ]
  },
  {
   "id": "t11s4",
   "title": "11.4 〜てから y unir acciones",
   "theory": "## Encadenar acciones con て\nVarias acciones seguidas se unen con la forma て. Solo el **último** verbo marca el tiempo.\n> 朝{あさ} 起{お}きて、シャワーを 浴{あ}びて、会社{かいしゃ}へ 行{い}きます。 | Por la mañana me levanto, me ducho y voy a la empresa.\n\n## 〜てから: después de…\n> 晩{ばん}ご飯{はん}を 食{た}べてから、テレビを 見{み}ます。 | Después de cenar, veo la tele.",
   "items": [
    {
     "id": "g11401",
     "jp": "晩{ばん}ご飯{はん}を 食{た}べ[てから]、テレビを 見{み}ます。",
     "es": "Después de cenar, veo la tele.",
     "blank": [
      {
       "t": "ますから",
       "why": "ますから es «porque como»; «después de» es てから."
      },
      {
       "t": "たから",
       "why": "La forma correcta es てから."
      },
      {
       "t": "てまで",
       "why": "まで es «hasta»."
      }
     ]
    },
    {
     "id": "g11402",
     "jp": "朝{あさ} 起{お}きて、シャワーを 浴{あ}びて、会社{かいしゃ}へ 行{い}きます。",
     "es": "Por la mañana me levanto, me ducho y voy a la empresa.",
     "esTraps": [
      {
       "es": "Por la mañana me levanto, voy a la empresa y me ducho.",
       "why": "El orden de las acciones es el de la frase."
      },
      {
       "es": "Por la mañana me levanté, me duché y fui a la empresa.",
       "why": "行{い}きます está en presente."
      },
      {
       "es": "Por la mañana me ducho porque voy a la empresa.",
       "why": "て encadena acciones, no da razones."
      }
     ]
    },
    {
     "id": "g11403",
     "jp": "宿題{しゅくだい}を してから、遊{あそ}びに 行{い}きます。",
     "es": "Voy a jugar después de hacer los deberes.",
     "traps": [
      {
       "jp": "遊{あそ}びに 行{い}ってから、宿題{しゅくだい}を します。",
       "why": "El orden está invertido."
      },
      {
       "jp": "宿題{しゅくだい}を しますから、遊{あそ}びに 行{い}きます。",
       "why": "から tras ます significa «porque»."
      },
      {
       "jp": "宿題{しゅくだい}を して ください。",
       "why": "Es una petición."
      }
     ]
    },
    {
     "id": "g11404",
     "jp": "昨日{きのう}は デパートへ 行{い}って、靴{くつ}を 買{か}いました。",
     "es": "Ayer fui a los grandes almacenes y compré zapatos.",
     "esTraps": [
      {
       "es": "Ayer voy a los grandes almacenes y compro zapatos.",
       "why": "El último verbo (買{か}いました) marca el pasado."
      },
      {
       "es": "Ayer compré zapatos y fui a los grandes almacenes.",
       "why": "El orden es: ir, después comprar."
      },
      {
       "es": "Ayer fui a los grandes almacenes a comprar ropa.",
       "why": "靴{くつ} es zapatos."
      }
     ]
    }
   ]
  }
 ]
}
