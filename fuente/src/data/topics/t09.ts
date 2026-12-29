import type { Topic } from '../../lib/types'

// Generado desde content/t09.txt con scripts/build_topics.py
export const t09: Topic = {
 "id": "t09",
 "title": "Compras",
 "jp": "かいもの",
 "intro": "En esta ruta vas de compras: preguntas precios, cuentas cosas, pides lo que quieres y hablas de regalos.\n\n> この シャツは いくらですか。 | ¿Cuánto cuesta esta camisa?\n> りんごを 三{みっ}つ ください。 | Deme tres manzanas.\n> 友{とも}だちに 花{はな}を あげました。 | Le regalé flores a un amigo.\n\n## Qué verás\n- **いくらですか** y los números grandes\n- Contadores: **〜つ, 〜枚{まい}, 〜台{だい}, 〜本{ほん}**\n- **ほしいです** y **〜を ください**\n- **あげます / もらいます**",
 "subtopics": [
  {
   "id": "t09s1",
   "title": "9.1 いくらですか y números grandes",
   "theory": "## Preguntar el precio\n> これは いくらですか。 | ¿Cuánto cuesta esto?\n> 三千円{さんぜんえん}です。 | Son tres mil yenes.\n\n## Números grandes\n| | |\n|---|---|\n| 100 | 百{ひゃく} |\n| 300 | 三百{さんびゃく} |\n| 600 | 六百{ろっぴゃく} |\n| 800 | 八百{はっぴゃく} |\n| 1.000 | 千{せん} |\n| 3.000 | 三千{さんぜん} |\n| 8.000 | 八千{はっせん} |\n| 10.000 | 一万{いちまん} |\n\nOjo: 10.000 es **一万{いちまん}**, una unidad propia. 20.000 = 二万{にまん}.",
   "items": [
    {
     "id": "g09101",
     "jp": "これは [いくら]ですか。",
     "es": "¿Cuánto cuesta esto?",
     "blank": [
      {
       "t": "いくつ",
       "why": "いくつ pregunta cuántas cosas (o años), no el precio."
      },
      {
       "t": "何{なん}",
       "why": "何{なん}ですか es «¿qué es?»."
      },
      {
       "t": "どれ",
       "why": "どれ es «¿cuál?»."
      }
     ]
    },
    {
     "id": "g09102",
     "jp": "[三百{さんびゃく}]円{えん}です。",
     "es": "Son trescientos yenes.",
     "blank": [
      {
       "t": "三百{さんひゃく}",
       "why": "Con 3, 百{ひゃく} cambia a びゃく: さんびゃく."
      },
      {
       "t": "三千{さんぜん}",
       "why": "三千{さんぜん} es tres mil."
      },
      {
       "t": "三万{さんまん}",
       "why": "三万{さんまん} es treinta mil."
      }
     ]
    },
    {
     "id": "g09103",
     "jp": "この かばんは 一万{いちまん}円{えん}です。",
     "es": "Este bolso cuesta diez mil yenes.",
     "esTraps": [
      {
       "es": "Este bolso cuesta mil yenes.",
       "why": "一万{いちまん} es diez mil."
      },
      {
       "es": "Este bolso cuesta cien mil yenes.",
       "why": "Cien mil sería 十万{じゅうまん}."
      },
      {
       "es": "Esta cartera cuesta diez mil yenes.",
       "why": "かばん es bolso."
      }
     ]
    },
    {
     "id": "g09104",
     "jp": "[八百{はっぴゃく}]円{えん}です。",
     "es": "Son ochocientos yenes.",
     "blank": [
      {
       "t": "八百{はちひゃく}",
       "why": "800 se lee はっぴゃく."
      },
      {
       "t": "八千{はっせん}",
       "why": "八千{はっせん} es 8.000."
      },
      {
       "t": "八十{はちじゅう}",
       "why": "八十{はちじゅう} es 80."
      }
     ]
    },
    {
     "id": "g09105",
     "jp": "ぜんぶで 二千五百円{にせんごひゃくえん}です。",
     "es": "En total son 2.500 yenes.",
     "esTraps": [
      {
       "es": "En total son 25.000 yenes.",
       "why": "二千五百{にせんごひゃく} es 2.500."
      },
      {
       "es": "Cada uno cuesta 2.500 yenes.",
       "why": "ぜんぶで es «en total»."
      },
      {
       "es": "En total son 5.200 yenes.",
       "why": "二千五百{にせんごひゃく} = 2.500."
      }
     ]
    }
   ]
  },
  {
   "id": "t09s2",
   "title": "9.2 Contadores",
   "theory": "## Cada cosa se cuenta a su manera\n| contador | se usa para | ejemplos |\n|---|---|---|\n| 〜つ | cosas en general (1-10) | 一{ひと}つ, 二{ふた}つ, 三{みっ}つ |\n| 〜枚{まい} | cosas planas: papel, camisas, sellos | 一枚{いちまい} |\n| 〜台{だい} | máquinas y vehículos | 一台{いちだい} |\n| 〜本{ほん} | cosas largas: botellas, lápices | 一本{いっぽん}, 二本{にほん}, 三本{さんぼん} |\n| 〜個{こ} | cosas pequeñas y compactas: mandarinas, huevos | 一個{いっこ}, 二個{にこ}, 三個{さんこ} |\n| 〜人{にん} | personas | 一人{ひとり}, 二人{ふたり}, 三人{さんにん} |\n\n## Posición\nEl número con contador va **después** de la partícula y **antes** del verbo:\n> りんごを 三{みっ}つ 買{か}いました。 | Compré tres manzanas.\n> 切手{きって}を 二枚{にまい} ください。 | Deme dos sellos.\n\n## Preguntar cuántos\nCon 〜つ se pregunta **いくつ**. Con los demás, **何{なん}** + contador: 何枚{なんまい}, 何人{なんにん}, 何回{なんかい}…\n\n## Cuántas veces: [periodo] に [número] 回{かい}\n> 一週間{いっしゅうかん}に 二回{にかい} | dos veces por semana\n> 一{いっ}か月{げつ}に 一回{いっかい} | una vez al mes\n> 一年{いちねん}に 三回{さんかい} | tres veces al año\n\nSi cuentas días en lugar de veces, usa los del calendario: 一週間{いっしゅうかん}に 六日{むいか} (seis días a la semana).\n\n## だけ: solo\n> みかんを 二個{にこ}だけ 食{た}べました。 | Me comí solo dos mandarinas.\n\n## Contar con 正{せい}\nDonde aquí hacemos cuatro palitos y uno cruzado, en Japón escriben **正{せい}**, un kanji de cinco trazos: cada 正{せい} completo son cinco.",
   "items": [
    {
     "id": "g09201",
     "jp": "りんごを [三{みっ}つ] 買{か}いました。",
     "es": "Compré tres manzanas.",
     "blank": [
      {
       "t": "三枚{さんまい}",
       "why": "〜枚{まい} es para cosas planas; las manzanas se cuentan con 〜つ."
      },
      {
       "t": "三本{さんぼん}",
       "why": "〜本{ほん} es para cosas largas."
      },
      {
       "t": "三人{さんにん}",
       "why": "〜人{にん} es para personas."
      }
     ]
    },
    {
     "id": "g09202",
     "jp": "切手{きって}を [二枚{にまい}] ください。",
     "es": "Deme dos sellos.",
     "blank": [
      {
       "t": "二{ふた}つ",
       "why": "Los sellos son planos: se cuentan con 〜枚{まい}."
      },
      {
       "t": "二台{にだい}",
       "why": "〜台{だい} es para máquinas."
      },
      {
       "t": "二人{ふたり}",
       "why": "二人{ふたり} son dos personas."
      }
     ]
    },
    {
     "id": "g09203",
     "jp": "ビールを [三本{さんぼん}] ください。",
     "es": "Tres botellas de cerveza, por favor.",
     "blank": [
      {
       "t": "三本{さんほん}",
       "why": "Con 3, 本{ほん} se lee ぼん."
      },
      {
       "t": "三枚{さんまい}",
       "why": "Las botellas son largas: 〜本{ほん}."
      },
      {
       "t": "三{みっ}つ",
       "why": "Para botellas lo natural es 〜本{ほん}."
      }
     ]
    },
    {
     "id": "g09204",
     "jp": "家{いえ}に 車{くるま}が 二台{にだい} あります。",
     "es": "En casa tenemos dos coches.",
     "esTraps": [
      {
       "es": "En casa hay dos bicicletas.",
       "why": "車{くるま} es coche."
      },
      {
       "es": "En casa tenemos un coche.",
       "why": "二台{にだい} son dos."
      },
      {
       "es": "En casa hay dos personas.",
       "why": "〜台{だい} cuenta máquinas y vehículos."
      }
     ]
    },
    {
     "id": "g09205",
     "jp": "シャツを 四枚{よんまい} 買{か}いました。",
     "es": "Compré cuatro camisas.",
     "traps": [
      {
       "jp": "シャツを 四{よっ}つ 買{か}いました。",
       "why": "Las camisas son planas: 〜枚{まい}."
      },
      {
       "jp": "シャツを 四本{よんほん} 買{か}いました。",
       "why": "〜本{ほん} es para cosas largas."
      },
      {
       "jp": "四枚{よんまい} シャツを 買{か}いました。",
       "why": "El número va detrás de を, no delante del sustantivo."
      }
     ]
    },
    {
     "id": "g09206",
     "jp": "一週間{いっしゅうかん}[に] 二回{にかい} 日本語{にほんご}を 勉強{べんきょう}します。",
     "es": "Estudio japonés dos veces por semana.",
     "blank": [
      {
       "t": "から",
       "why": "から es «desde»."
      },
      {
       "t": "を",
       "why": "を marca el objeto directo."
      },
      {
       "t": "と",
       "why": "と es «con» o «y»."
      }
     ]
    },
    {
     "id": "g09207",
     "jp": "りんごを 一{ひと}つだけ ください。",
     "es": "Deme solo una manzana.",
     "esTraps": [
      {
       "es": "Deme una manzana más.",
       "why": "だけ es «solo»; «una más» sería もう 一{ひと}つ."
      },
      {
       "es": "Deme todas las manzanas.",
       "why": "一{ひと}つ es una."
      },
      {
       "es": "Solo quiero ver las manzanas.",
       "why": "ください es «deme»."
      }
     ]
    }
   ]
  },
  {
   "id": "t09s3",
   "title": "9.3 ほしいです / 〜を ください",
   "theory": "## 〜が ほしいです: quiero (una cosa)\nほしい es un adjetivo い; lo que se desea va con **が**.\n> 新{あたら}しい パソコンが ほしいです。 | Quiero un ordenador nuevo.\n> 何{なに}も ほしくないです。 | No quiero nada.\n\nSolo se usa para uno mismo (o para preguntar al oyente).\n\n## 〜を ください: deme…\nPara pedir en una tienda o restaurante:\n> この シャツを ください。 | Deme esta camisa.\n> コーヒーを 二{ふた}つ ください。 | Dos cafés, por favor.",
   "items": [
    {
     "id": "g09301",
     "jp": "新{あたら}しい パソコン[が] ほしいです。",
     "es": "Quiero un ordenador nuevo.",
     "blank": [
      {
       "t": "を",
       "why": "ほしい es un adjetivo: lo que se desea va con が."
      },
      {
       "t": "に",
       "why": "に no marca el deseo."
      },
      {
       "t": "で",
       "why": "で no marca el deseo."
      }
     ],
     "traps": [
      {
       "jp": "新{あたら}しい パソコンを ほしいです。",
       "why": "ほしい va con が."
      },
      {
       "jp": "新{あたら}しい パソコンが ほしくないです。",
       "why": "Es negativa."
      },
      {
       "jp": "古{ふる}い パソコンが ほしいです。",
       "why": "古{ふる}い es viejo."
      }
     ]
    },
    {
     "id": "g09302",
     "jp": "この シャツ[を] ください。",
     "es": "Deme esta camisa.",
     "blank": [
      {
       "t": "が",
       "why": "ください va con を."
      },
      {
       "t": "は",
       "why": "Para pedir algo se usa を ください."
      },
      {
       "t": "に",
       "why": "に no marca lo que se pide."
      }
     ]
    },
    {
     "id": "g09303",
     "jp": "何{なに}も [ほしくない]です。",
     "es": "No quiero nada.",
     "blank": [
      {
       "t": "ほしいじゃ ありません",
       "why": "ほしい es adjetivo い: su negativo es ほしくない."
      },
      {
       "t": "ほしい",
       "why": "何{なに}も pide negativo."
      },
      {
       "t": "ほしくなかった",
       "why": "Es pasado."
      }
     ]
    },
    {
     "id": "g09304",
     "jp": "コーヒーを 二{ふた}つ ください。",
     "es": "Dos cafés, por favor.",
     "esTraps": [
      {
       "es": "Deme el café dos veces.",
       "why": "二{ふた}つ cuenta cosas: dos cafés."
      },
      {
       "es": "Quiero dos cafés.",
       "why": "ください es pedir: «deme»."
      },
      {
       "es": "Dos tés, por favor.",
       "why": "コーヒー es café."
      }
     ]
    },
    {
     "id": "g09305",
     "jp": "今{いま} 何{なに}が いちばん ほしいですか。",
     "es": "¿Qué es lo que más quieres ahora?",
     "esTraps": [
      {
       "es": "¿Qué compraste ahora?",
       "why": "ほしい es querer."
      },
      {
       "es": "¿Qué te gusta más?",
       "why": "ほしい es desear; gustar sería 好{す}き."
      },
      {
       "es": "¿Qué es lo que menos quieres?",
       "why": "いちばん es «lo que más»."
      }
     ]
    }
   ]
  },
  {
   "id": "t09s4",
   "title": "9.4 あげます / もらいます",
   "theory": "## あげます: dar\n**[persona] に [cosa] を あげます**: el que da es el sujeto.\n> 私{わたし}は 友{とも}だちに 花{はな}を あげました。 | Le di flores a un amigo.\n\n## もらいます: recibir\n**[persona] に (o から) [cosa] を もらいます**: el que recibe es el sujeto.\n> 私{わたし}は 母{はは}に 時計{とけい}を もらいました。 | Mi madre me regaló un reloj (recibí un reloj de mi madre).\n\n## Otros verbos con に\n- 教{おし}えます (enseñar a), 貸{か}します (prestar a), 電話{でんわ}を かけます (llamar a)",
   "items": [
    {
     "id": "g09401",
     "jp": "友{とも}だち[に] 花{はな}を あげました。",
     "es": "Le di flores a un amigo.",
     "blank": [
      {
       "t": "を",
       "why": "Ya hay un を para la cosa; quien recibe va con に."
      },
      {
       "t": "が",
       "why": "が no marca a quien recibe."
      },
      {
       "t": "で",
       "why": "で no marca a quien recibe."
      }
     ]
    },
    {
     "id": "g09402",
     "jp": "母{はは}に 時計{とけい}を [もらいました]。",
     "es": "Mi madre me regaló un reloj.",
     "blank": [
      {
       "t": "あげました",
       "why": "あげました sería «le di un reloj a mi madre»."
      },
      {
       "t": "買{か}いました",
       "why": "買{か}いました es «compré»."
      },
      {
       "t": "もらいます",
       "why": "Está en presente."
      }
     ],
     "traps": [
      {
       "jp": "母{はは}に 時計{とけい}を あげました。",
       "why": "Significa «le di un reloj a mi madre»."
      },
      {
       "jp": "母{はは}を 時計{とけい}に もらいました。",
       "why": "Las partículas están cambiadas."
      },
      {
       "jp": "父{ちち}に 時計{とけい}を もらいました。",
       "why": "父{ちち} es mi padre."
      }
     ]
    },
    {
     "id": "g09403",
     "jp": "カーラさんは ホセさんに チョコレートを もらいました。",
     "es": "Carla recibió chocolate de José.",
     "esTraps": [
      {
       "es": "Carla le dio chocolate a José.",
       "why": "もらいました es «recibir»."
      },
      {
       "es": "José recibió chocolate de Carla.",
       "why": "El sujeto (は) es Carla."
      },
      {
       "es": "Carla recibió flores de José.",
       "why": "チョコレート es chocolate."
      }
     ]
    },
    {
     "id": "g09404",
     "jp": "山田{やまだ}さんに 日本語{にほんご}を 教{おし}えます。",
     "es": "Le enseño japonés al Sr. Yamada.",
     "esTraps": [
      {
       "es": "El Sr. Yamada me enseña japonés.",
       "why": "Con 教{おし}えます, la persona con に es quien aprende."
      },
      {
       "es": "Le enseño inglés al Sr. Yamada.",
       "why": "日本語{にほんご} es japonés."
      },
      {
       "es": "Aprendo japonés con el Sr. Yamada.",
       "why": "Aprender sería 習{なら}います."
      }
     ]
    },
    {
     "id": "g09405",
     "jp": "誕生日{たんじょうび}に 何{なに}を もらいましたか。",
     "es": "¿Qué te regalaron por tu cumpleaños?",
     "esTraps": [
      {
       "es": "¿Qué regalaste por tu cumpleaños?",
       "why": "もらいました es recibir."
      },
      {
       "es": "¿Cuándo es tu cumpleaños?",
       "why": "Pregunta qué recibiste."
      },
      {
       "es": "¿Qué compraste por tu cumpleaños?",
       "why": "買{か}いました sería comprar."
      }
     ]
    }
   ]
  }
 ]
}
