import type { Topic } from '../../lib/types'

// Generado desde content/t10.txt con scripts/build_topics.py
export const t10: Topic = {
 "id": "t10",
 "title": "Viajes y vacaciones",
 "jp": "やすみのひ",
 "intro": "En esta ruta cuentas cómo fueron tus vacaciones: qué hiciste, cómo estuvo, qué te gustó más y adónde quieres ir.\n\n> 京都{きょうと}は きれいでした。 | Kioto era precioso.\n> すしは おいしかったです。 | El sushi estaba buenísimo.\n> 北海道{ほっかいどう}へ 行{い}きたいです。 | Quiero ir a Hokkaido.\n\n## Qué verás\n- El **pasado de los adjetivos** い y な\n- Comparar: **〜より**, **〜の 中{なか}で 〜が いちばん**\n- Deseos: **〜たいです**\n- Conectar ideas: **それから・でも・そして**",
 "subtopics": [
  {
   "id": "t10s1",
   "title": "10.1 Pasado de adjetivos",
   "theory": "## Adjetivos い: い → かった\n| | presente | pasado |\n|---|---|---|\n| afirmativo | 楽{たの}しいです | 楽{たの}し**かった**です |\n| negativo | 楽{たの}しくないです | 楽{たの}しく**なかった**です |\n\nIrregular: いい → **よかった**です.\n\n**よかった** también se dice solo, cuando algo ha salido bien: «¡qué bien!», «¡menos mal!».\n> A：試験{しけん}は 簡単{かんたん}でした。 B：よかったですね。 | A: El examen fue fácil. B: ¡Qué bien!\n\n## Adjetivos な y sustantivos: でした\n| | presente | pasado |\n|---|---|---|\n| afirmativo | 静{しず}かです | 静{しず}か**でした** |\n| negativo | 静{しず}かじゃ ありません | 静{しず}かじゃ ありません**でした** |\n\n> 旅行{りょこう}は どうでしたか。 | ¿Qué tal el viaje?",
   "items": [
    {
     "id": "g10101",
     "jp": "旅行{りょこう}は [楽{たの}しかった]です。",
     "es": "El viaje fue divertido.",
     "blank": [
      {
       "t": "楽{たの}しいでした",
       "why": "Los adjetivos い no usan でした: い → かった."
      },
      {
       "t": "楽{たの}しでした",
       "why": "Hay que cambiar い por かった."
      },
      {
       "t": "楽{たの}しくない",
       "why": "Es negativo y está en presente."
      }
     ],
     "traps": [
      {
       "jp": "旅行{りょこう}は 楽{たの}しいでした。",
       "why": "Error típico: los adjetivos い hacen el pasado con かった."
      },
      {
       "jp": "旅行{りょこう}は 楽{たの}しくなかったです。",
       "why": "Es negativa: «no fue divertido»."
      },
      {
       "jp": "旅行{りょこう}は 楽{たの}しいです。",
       "why": "Está en presente."
      }
     ]
    },
    {
     "id": "g10102",
     "jp": "京都{きょうと}は [きれいでした]。",
     "es": "Kioto era precioso.",
     "blank": [
      {
       "t": "きれかったです",
       "why": "きれい es un adjetivo な: su pasado es きれいでした."
      },
      {
       "t": "きれいかったです",
       "why": "きれい es な aunque termine en い."
      },
      {
       "t": "きれいです",
       "why": "Está en presente."
      }
     ]
    },
    {
     "id": "g10103",
     "jp": "天気{てんき}は [よくなかった]です。",
     "es": "El tiempo no fue bueno.",
     "blank": [
      {
       "t": "いくなかった",
       "why": "いい es irregular: よくなかった."
      },
      {
       "t": "いいじゃ ありませんでした",
       "why": "いい es adjetivo い: よくなかった."
      },
      {
       "t": "よかった",
       "why": "Es afirmativo."
      }
     ]
    },
    {
     "id": "g10104",
     "jp": "ホテルは 静{しず}かじゃ ありませんでした。",
     "es": "El hotel no era tranquilo.",
     "esTraps": [
      {
       "es": "El hotel era tranquilo.",
       "why": "Es negativo."
      },
      {
       "es": "El hotel no es tranquilo.",
       "why": "でした marca pasado."
      },
      {
       "es": "El hotel no estaba limpio.",
       "why": "静{しず}か es tranquilo."
      }
     ]
    },
    {
     "id": "g10105",
     "jp": "旅行{りょこう}は どうでしたか。",
     "es": "¿Qué tal el viaje?",
     "esTraps": [
      {
       "es": "¿Adónde fuiste de viaje?",
       "why": "どうでしたか pregunta «¿qué tal fue?»."
      },
      {
       "es": "¿Cómo fuiste de viaje?",
       "why": "Pregunta la impresión, no el medio."
      },
      {
       "es": "¿Qué tal es el viaje?",
       "why": "でした es pasado."
      }
     ]
    }
   ]
  },
  {
   "id": "t10s2",
   "title": "10.2 Comparar: より / いちばん",
   "theory": "## A は B より [adjetivo] です\n«A es más … que B».\n> 東京{とうきょう}は 大阪{おおさか}より 大{おお}きいです。 | Tokio es más grande que Osaka.\n\n## Preguntar entre dos\n> 肉{にく}と 魚{さかな}と どちらが 好{す}きですか。 | ¿Qué te gusta más, la carne o el pescado?\n> 魚{さかな}の ほうが 好{す}きです。 | Me gusta más el pescado.\n\n## El que más: 〜の 中{なか}で 〜が いちばん\n> 日本{にほん}の 料理{りょうり}の 中{なか}で 何{なに}が いちばん 好{す}きですか。 | De la comida japonesa, ¿qué es lo que más te gusta?\n> すしが いちばん 好{す}きです。 | Lo que más me gusta es el sushi.",
   "items": [
    {
     "id": "g10201",
     "jp": "東京{とうきょう}は 大阪{おおさか}[より] 大{おお}きいです。",
     "es": "Tokio es más grande que Osaka.",
     "blank": [
      {
       "t": "から",
       "why": "から es «desde» o «porque»."
      },
      {
       "t": "まで",
       "why": "まで es «hasta»."
      },
      {
       "t": "の ほうが",
       "why": "Con の ほうが el orden sería distinto: 東京{とうきょう}の ほうが 大{おお}きいです."
      }
     ],
     "traps": [
      {
       "jp": "大阪{おおさか}は 東京{とうきょう}より 大{おお}きいです。",
       "why": "Dice que Osaka es más grande."
      },
      {
       "jp": "東京{とうきょう}は 大阪{おおさか}より 小{ちい}さいです。",
       "why": "小{ちい}さい es pequeño."
      },
      {
       "jp": "東京{とうきょう}より 大阪{おおさか}は 大{おお}きいです。",
       "why": "Con este orden, Osaka sería la más grande."
      }
     ]
    },
    {
     "id": "g10202",
     "jp": "肉{にく}と 魚{さかな}と [どちら]が 好{す}きですか。",
     "es": "¿Qué te gusta más, la carne o el pescado?",
     "blank": [
      {
       "t": "どれ",
       "why": "Entre dos opciones se usa どちら; どれ es para tres o más."
      },
      {
       "t": "何{なに}",
       "why": "Para comparar dos se usa どちら."
      },
      {
       "t": "だれ",
       "why": "だれ es para personas."
      }
     ]
    },
    {
     "id": "g10203",
     "jp": "魚{さかな}の ほうが 好{す}きです。",
     "es": "Me gusta más el pescado.",
     "esTraps": [
      {
       "es": "Me gusta el pescado y la carne.",
       "why": "の ほうが marca la opción preferida."
      },
      {
       "es": "No me gusta el pescado.",
       "why": "Es afirmativo."
      },
      {
       "es": "Me gusta más la carne.",
       "why": "魚{さかな} es pescado."
      }
     ]
    },
    {
     "id": "g10204",
     "jp": "一年{いちねん}で いつが いちばん 好{す}きですか。",
     "es": "¿Qué época del año te gusta más?",
     "esTraps": [
      {
       "es": "¿Cuándo empieza el año?",
       "why": "いちばん 好{す}き = «lo que más te gusta»."
      },
      {
       "es": "¿Cuánto dura un año?",
       "why": "Pregunta por la preferencia."
      },
      {
       "es": "¿Te gusta el año nuevo?",
       "why": "いつ es «cuándo»."
      }
     ]
    },
    {
     "id": "g10205",
     "jp": "家族{かぞく}の 中{なか}で だれが いちばん 背{せ}が 高{たか}いですか。",
     "es": "¿Quién es el más alto de tu familia?",
     "esTraps": [
      {
       "es": "¿Quién es el mayor de tu familia?",
       "why": "背{せ}が 高{たか}い es «ser alto»."
      },
      {
       "es": "¿Quién es más alto, tu padre o tu madre?",
       "why": "Es una pregunta entre todos: いちばん."
      },
      {
       "es": "¿Quién es el más bajo de tu familia?",
       "why": "高{たか}い es alto."
      }
     ]
    }
   ]
  },
  {
   "id": "t10s3",
   "title": "10.3 〜たいです",
   "theory": "## [verbo sin ます] + たいです: quiero hacer\n> 行{い}きます → 行{い}き**たい**です (quiero ir)\n> 日本{にほん}へ 行{い}きたいです。 | Quiero ir a Japón.\n\nたい se comporta como un adjetivo い:\n- negativo: 行{い}き**たくない**です\n- pasado: 行{い}き**たかった**です\n- pasado negativo: 行{い}き**たくなかった**です\n\nEl objeto puede ir con **を** o con **が**: すしを／が 食{た}べたいです.\n\n**ほしい** es para cosas (sustantivos); **〜たい** para acciones (verbos).",
   "items": [
    {
     "id": "g10301",
     "jp": "北海道{ほっかいどう}へ [行{い}きたい]です。",
     "es": "Quiero ir a Hokkaido.",
     "blank": [
      {
       "t": "行{い}きますたい",
       "why": "Hay que quitar ます antes de たい."
      },
      {
       "t": "行{い}きほしい",
       "why": "ほしい no se une a verbos; para acciones se usa たい."
      },
      {
       "t": "行{い}きたくない",
       "why": "Es negativo."
      }
     ]
    },
    {
     "id": "g10302",
     "jp": "何{なに}も [食{た}べたくない]です。",
     "es": "No quiero comer nada.",
     "blank": [
      {
       "t": "食{た}べたいじゃ ありません",
       "why": "たい funciona como adjetivo い: 食{た}べたくない."
      },
      {
       "t": "食{た}べたい",
       "why": "何{なに}も pide negativo."
      },
      {
       "t": "食{た}べません",
       "why": "Es «no como», no «no quiero comer»."
      }
     ]
    },
    {
     "id": "g10303",
     "jp": "すしが 食{た}べたいです。",
     "es": "Quiero comer sushi.",
     "esTraps": [
      {
       "es": "Quiero sushi para llevar.",
       "why": "食{た}べたい es «quiero comer»."
      },
      {
       "es": "Me gusta comer sushi.",
       "why": "たい expresa deseo, no gusto."
      },
      {
       "es": "Comí sushi.",
       "why": "No es pasado."
      }
     ]
    },
    {
     "id": "g10304",
     "jp": "日本{にほん}で 何{なに}を したいですか。",
     "es": "¿Qué quieres hacer en Japón?",
     "traps": [
      {
       "jp": "日本{にほん}で 何{なに}を ほしいですか。",
       "why": "ほしい no se usa con acciones; hace falta したい."
      },
      {
       "jp": "日本{にほん}へ 何{なに}を したいですか。",
       "why": "El lugar de la acción va con で."
      },
      {
       "jp": "日本{にほん}で 何{なに}を しましたか。",
       "why": "Significa «¿qué hiciste?»."
      }
     ]
    },
    {
     "id": "g10305",
     "jp": "子{こ}どもの とき、パイロットに なりたかったです。",
     "es": "De niño quería ser piloto.",
     "esTraps": [
      {
       "es": "De niño era piloto.",
       "why": "たかった es «quería»."
      },
      {
       "es": "Ahora quiero ser piloto.",
       "why": "Está en pasado: quería."
      },
      {
       "es": "De niño no quería ser piloto.",
       "why": "Es afirmativo."
      }
     ]
    },
    {
     "id": "g10306",
     "jp": "昨日{きのう}は 何{なに}も [食{た}べたくなかった]です。",
     "es": "Ayer no quería comer nada.",
     "blank": [
      {
       "t": "食{た}べたくない",
       "why": "Es presente; con 昨日{きのう} hace falta el pasado."
      },
      {
       "t": "食{た}べたかった",
       "why": "Es afirmativo, y 何{なに}も pide negativo."
      },
      {
       "t": "食{た}べたいなかった",
       "why": "Primero たい → たくない, y después たくなかった."
      }
     ]
    },
    {
     "id": "g10307",
     "jp": "料理{りょうり}を したくないですから、レストランへ 食{た}べに 行{い}きます。",
     "es": "Como no quiero cocinar, voy a comer a un restaurante.",
     "esTraps": [
      {
       "es": "No quiero cocinar en el restaurante.",
       "why": "レストランへ 食{た}べに 行{い}きます es «voy a comer a un restaurante»."
      },
      {
       "es": "Como quiero cocinar, no voy al restaurante.",
       "why": "したくない es «no quiero hacer»."
      },
      {
       "es": "No quiero cocinar porque voy a comer a un restaurante.",
       "why": "La razón es la que lleva から: 料理{りょうり}を したくないです."
      }
     ]
    }
   ]
  },
  {
   "id": "t10s4",
   "title": "10.4 Conectores: それから・でも・そして",
   "theory": "## Enlazar frases\n| conector | significado | uso |\n|---|---|---|\n| それから | después, luego | orden de acciones |\n| そして | y, además | añadir información |\n| でも | pero | contraste (al inicio de frase) |\n| しかし | sin embargo | como でも, pero más formal |\n| 〜が、 | pero | une dos frases en una sola |\n| 〜けど、 | pero | como が, pero informal |\n| だから | por eso | consecuencia |\n\n> お寺{てら}を 見{み}ました。それから、お土産{みやげ}を 買{か}いました。 | Vi el templo. Después compré recuerdos.\n> すしは おいしかったです。でも、高{たか}かったです。 | El sushi estaba rico. Pero era caro.\n> 歌舞伎{かぶき}は きれいでした。そして、おもしろかったです。 | El kabuki era bonito. Y además, interesante.",
   "items": [
    {
     "id": "g10401",
     "jp": "すしは おいしかったです。[でも]、高{たか}かったです。",
     "es": "El sushi estaba rico. Pero era caro.",
     "blank": [
      {
       "t": "そして",
       "why": "そして añade algo en la misma línea; aquí hay contraste: でも."
      },
      {
       "t": "それから",
       "why": "それから indica el orden de acciones."
      },
      {
       "t": "から",
       "why": "から es «porque»."
      }
     ]
    },
    {
     "id": "g10402",
     "jp": "お寺{てら}を 見{み}ました。[それから]、お土産{みやげ}を 買{か}いました。",
     "es": "Vi el templo. Después compré recuerdos.",
     "blank": [
      {
       "t": "でも",
       "why": "でも marca contraste, no sucesión."
      },
      {
       "t": "どうして",
       "why": "どうして es «¿por qué?»."
      },
      {
       "t": "だから",
       "why": "だから es «por eso»; aquí solo hay sucesión."
      }
     ]
    },
    {
     "id": "g10403",
     "jp": "歌舞伎{かぶき}は きれいでした。そして、おもしろかったです。",
     "es": "El kabuki era bonito. Y además, interesante.",
     "esTraps": [
      {
       "es": "El kabuki era bonito, pero aburrido.",
       "why": "そして añade; おもしろい es interesante."
      },
      {
       "es": "Después de ver kabuki, me divertí.",
       "why": "そして no indica orden temporal."
      },
      {
       "es": "El kabuki era bonito. Pero interesante.",
       "why": "そして no es contraste."
      }
     ]
    },
    {
     "id": "g10404",
     "jp": "朝{あさ} 公園{こうえん}を 散歩{さんぽ}しました。それから、喫茶店{きっさてん}へ 行{い}きました。",
     "es": "Por la mañana paseé por el parque. Luego fui a una cafetería.",
     "esTraps": [
      {
       "es": "Por la mañana fui a una cafetería y luego paseé.",
       "why": "El orden es: parque, después cafetería."
      },
      {
       "es": "Por la mañana paseé por el parque. Pero fui a una cafetería.",
       "why": "それから no es «pero»."
      },
      {
       "es": "Por la mañana paseo por el parque. Luego voy a una cafetería.",
       "why": "Está en pasado."
      }
     ]
    },
    {
     "id": "g10405",
     "jp": "この レストランは 安{やす}いです[が]、あまり おいしくないです。",
     "es": "Este restaurante es barato, pero no está muy bueno.",
     "blank": [
      {
       "t": "から",
       "why": "から da una razón: «porque es barato»."
      },
      {
       "t": "でも",
       "why": "でも empieza una frase nueva; para unir dos en una se usa が."
      },
      {
       "t": "まで",
       "why": "まで es «hasta»."
      }
     ]
    }
   ]
  }
 ]
}
