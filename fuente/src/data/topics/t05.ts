import type { Topic } from '../../lib/types'

// Generado desde content/t05.txt con scripts/build_topics.py
export const t05: Topic = {
 "id": "t05",
 "title": "La casa",
 "jp": "いえ",
 "intro": "En esta ruta describes tu casa: qué hay, dónde está cada cosa y cómo es. Aprendes a distinguir **あります** (cosas) de **います** (seres vivos) y a usar los adjetivos.\n\n> 部屋{へや}に ベッドが あります。 | En la habitación hay una cama.\n> 家{いえ}に ねこが います。 | En casa hay un gato.\n> 私{わたし}の 家{いえ}は 狭{せま}いです。 | Mi casa es pequeña.\n\n## Qué verás\n- **あります / います**: existencia y posesión\n- Posiciones: **上{うえ}・下{した}・中{なか}・前{まえ}・後{うし}ろ・となり**\n- Adjetivos **い** y **な**: afirmar, negar y describir",
 "subtopics": [
  {
   "id": "t05s1",
   "title": "5.1 あります / います",
   "theory": "## ¿Qué hay? 〜に 〜が あります / います\n- **あります**: para cosas y plantas (lo que no se mueve solo)\n- **います**: para personas y animales\n\nEl lugar se marca con **に** y lo que existe con **が**.\n\n> 部屋{へや}に テレビが あります。 | En la habitación hay una televisión.\n> 公園{こうえん}に 子{こ}どもが います。 | En el parque hay niños.\n\n## Preguntar\n> 何{なに}が ありますか。 | ¿Qué hay?\n> だれが いますか。 | ¿Quién hay?\n\n## Tener\nあります también sirve para «tener» cosas: 車{くるま}が あります (tengo coche).\n\n## と y や: hacer listas\n- **と** lo nombra todo: 本{ほん}と ノート (un libro y un cuaderno, nada más)\n- **や** da solo algunos ejemplos: 本{ほん}や ノート (libros, cuadernos y otras cosas)\n> 冷蔵庫{れいぞうこ}に 卵{たまご}や 牛乳{ぎゅうにゅう}が あります。 | En la nevera hay huevos, leche y más cosas.",
   "items": [
    {
     "id": "g05101",
     "jp": "部屋{へや}に テレビが [あります]。",
     "es": "En la habitación hay una televisión.",
     "blank": [
      {
       "t": "います",
       "why": "います es para seres vivos; una televisión es una cosa: あります."
      },
      {
       "t": "です",
       "why": "です no expresa existencia («hay»)."
      },
      {
       "t": "ありません",
       "why": "ありません es negativo: «no hay»."
      }
     ],
     "traps": [
      {
       "jp": "部屋{へや}に テレビが います。",
       "why": "Para cosas se usa あります, no います."
      },
      {
       "jp": "部屋{へや}で テレビが あります。",
       "why": "El lugar donde hay algo se marca con に, no con で."
      },
      {
       "jp": "部屋{へや}に テレビが ありません。",
       "why": "Es negativa: «no hay televisión»."
      }
     ]
    },
    {
     "id": "g05102",
     "jp": "家{いえ}に ねこが [います]。",
     "es": "En casa hay un gato.",
     "blank": [
      {
       "t": "あります",
       "why": "Un gato es un ser vivo: se usa います."
      },
      {
       "t": "いません",
       "why": "Es negativo."
      },
      {
       "t": "です",
       "why": "です no expresa existencia."
      }
     ],
     "esTraps": [
      {
       "es": "En casa hay un perro.",
       "why": "ねこ es «gato»; perro es いぬ."
      },
      {
       "es": "El gato está en el parque.",
       "why": "家{いえ} es «casa»."
      },
      {
       "es": "En casa no hay gato.",
       "why": "います es afirmativo."
      }
     ]
    },
    {
     "id": "g05103",
     "jp": "公園{こうえん}[に] 子{こ}どもが います。",
     "es": "En el parque hay niños.",
     "blank": [
      {
       "t": "で",
       "why": "Para decir dónde hay algo o alguien se usa に; で es para acciones."
      },
      {
       "t": "を",
       "why": "を marca el objeto directo."
      },
      {
       "t": "へ",
       "why": "へ indica dirección."
      }
     ]
    },
    {
     "id": "g05104",
     "jp": "冷蔵庫{れいぞうこ}に 何{なに}が ありますか。",
     "es": "¿Qué hay en la nevera?",
     "esTraps": [
      {
       "es": "¿Quién está en la nevera?",
       "why": "何{なに} es «qué»; «quién» es だれ."
      },
      {
       "es": "¿Dónde está la nevera?",
       "why": "Se pregunta qué hay dentro."
      },
      {
       "es": "En la nevera hay algo.",
       "why": "Es una pregunta (か)."
      }
     ]
    },
    {
     "id": "g05105",
     "jp": "車{くるま}が [あります]か。",
     "es": "¿Tienes coche?",
     "blank": [
      {
       "t": "いますか",
       "why": "Un coche es una cosa: あります."
      },
      {
       "t": "ですか",
       "why": "車{くるま}ですか sería «¿es un coche?»."
      },
      {
       "t": "しますか",
       "why": "します es «hacer»."
      }
     ]
    },
    {
     "id": "g05106",
     "jp": "教室{きょうしつ}に だれが いますか。",
     "es": "¿Quién hay en el aula?",
     "traps": [
      {
       "jp": "教室{きょうしつ}に だれが ありますか。",
       "why": "Para personas se usa います."
      },
      {
       "jp": "教室{きょうしつ}に 何{なに}が いますか。",
       "why": "何{なに} es «qué», no «quién»."
      },
      {
       "jp": "教室{きょうしつ}で だれが いますか。",
       "why": "El lugar de existencia se marca con に."
      }
     ]
    },
    {
     "id": "g05107",
     "jp": "つくえの 上{うえ}に 本{ほん}[や] ノートが あります。",
     "es": "Encima de la mesa hay libros, cuadernos y otras cosas.",
     "blank": [
      {
       "t": "か",
       "why": "か es «o»: un libro o un cuaderno."
      },
      {
       "t": "を",
       "why": "を marca el objeto directo; no une palabras."
      },
      {
       "t": "は",
       "why": "は marca el tema; no une palabras."
      }
     ]
    }
   ]
  },
  {
   "id": "t05s2",
   "title": "5.2 Posiciones: 上{うえ}・下{した}・中{なか}…",
   "theory": "## [cosa] の [posición]\nLa posición se expresa como un sustantivo unido con **の**:\n\n| japonés | significado |\n|---|---|\n| 上{うえ} | encima |\n| 下{した} | debajo |\n| 中{なか} | dentro |\n| 前{まえ} | delante |\n| 後{うし}ろ | detrás |\n| となり | al lado |\n| 近{ちか}く | cerca |\n| 横{よこ} | al lado, a un costado |\n| 間{あいだ} | entre dos cosas |\n| 真{ま}ん中{なか} | justo en medio, en el centro |\n\n**となり** y **横{よこ}** son «al lado». となり une cosas del mismo tipo (dos casas, dos personas); 横{よこ} vale para cualquiera.\nCon **間{あいだ}** se nombran las dos cosas: 銀行{ぎんこう}**と** 駅{えき}**の** 間{あいだ} (entre el banco y la estación).\n\n> つくえの 上{うえ}に 本{ほん}が あります。 | Encima de la mesa hay un libro.\n> ねこは ベッドの 下{した}に います。 | El gato está debajo de la cama.\n\n## Dos órdenes posibles\n- **[lugar]に [cosa]が あります**: «En X hay Y» (información nueva)\n- **[cosa]は [lugar]に あります**: «Y está en X» (ya sabemos de qué hablamos)",
   "items": [
    {
     "id": "g05201",
     "jp": "つくえの [上{うえ}]に 本{ほん}が あります。",
     "es": "Encima de la mesa hay un libro.",
     "blank": [
      {
       "t": "下{した}",
       "why": "下{した} es «debajo»."
      },
      {
       "t": "中{なか}",
       "why": "中{なか} es «dentro»."
      },
      {
       "t": "前{まえ}",
       "why": "前{まえ} es «delante»."
      }
     ],
     "traps": [
      {
       "jp": "つくえの 下{した}に 本{ほん}が あります。",
       "why": "下{した} es «debajo»."
      },
      {
       "jp": "本{ほん}の 上{うえ}に つくえが あります。",
       "why": "Está al revés: «encima del libro hay una mesa»."
      },
      {
       "jp": "つくえの 上{うえ}に 本{ほん}が います。",
       "why": "Para cosas se usa あります."
      }
     ]
    },
    {
     "id": "g05202",
     "jp": "ねこは ベッドの [下{した}]に います。",
     "es": "El gato está debajo de la cama.",
     "blank": [
      {
       "t": "上{うえ}",
       "why": "上{うえ} es «encima»."
      },
      {
       "t": "後{うし}ろ",
       "why": "後{うし}ろ es «detrás»."
      },
      {
       "t": "となり",
       "why": "となり es «al lado»."
      }
     ]
    },
    {
     "id": "g05203",
     "jp": "銀行{ぎんこう}の となりに 郵便局{ゆうびんきょく}が あります。",
     "es": "Al lado del banco hay una oficina de correos.",
     "esTraps": [
      {
       "es": "Delante del banco hay una oficina de correos.",
       "why": "Delante sería 前{まえ}."
      },
      {
       "es": "Al lado de correos hay un banco.",
       "why": "Está al revés."
      },
      {
       "es": "El banco está dentro de correos.",
       "why": "となり es «al lado»."
      }
     ]
    },
    {
     "id": "g05204",
     "jp": "かばんの [中{なか}]に かぎが あります。",
     "es": "Dentro del bolso hay una llave.",
     "blank": [
      {
       "t": "上{うえ}",
       "why": "上{うえ} es «encima»."
      },
      {
       "t": "外{そと}",
       "why": "外{そと} es «fuera»."
      },
      {
       "t": "前{まえ}",
       "why": "前{まえ} es «delante»."
      }
     ]
    },
    {
     "id": "g05205",
     "jp": "私{わたし}の 家{いえ}は 駅{えき}の 近{ちか}くに あります。",
     "es": "Mi casa está cerca de la estación.",
     "esTraps": [
      {
       "es": "Mi casa está lejos de la estación.",
       "why": "近{ちか}く es «cerca»."
      },
      {
       "es": "Cerca de mi casa hay una estación.",
       "why": "El tema es «mi casa»: está cerca de la estación."
      },
      {
       "es": "Mi casa está delante de la estación.",
       "why": "Delante sería 前{まえ}."
      }
     ]
    },
    {
     "id": "g05206",
     "jp": "木{き}の 後{うし}ろに 男{おとこ}の 子{こ}が います。",
     "es": "Detrás del árbol hay un niño.",
     "traps": [
      {
       "jp": "木{き}の 前{まえ}に 男{おとこ}の 子{こ}が います。",
       "why": "前{まえ} es «delante»."
      },
      {
       "jp": "木{き}の 後{うし}ろに 女{おんな}の 子{こ}が います。",
       "why": "女{おんな}の 子{こ} es «niña»."
      },
      {
       "jp": "木{き}の 後{うし}ろに 男{おとこ}の 子{こ}が あります。",
       "why": "Para personas se usa います."
      }
     ]
    },
    {
     "id": "g05207",
     "jp": "いすは つくえの [横{よこ}]に あります。",
     "es": "La silla está al lado del escritorio.",
     "blank": [
      {
       "t": "上{うえ}",
       "why": "上{うえ} es «encima»."
      },
      {
       "t": "中{なか}",
       "why": "中{なか} es «dentro»."
      },
      {
       "t": "間{あいだ}",
       "why": "間{あいだ} es «entre» y necesita dos cosas: AとBの 間{あいだ}."
      }
     ]
    },
    {
     "id": "g05208",
     "jp": "テーブルは 部屋{へや}の [真{ま}ん中{なか}]に あります。",
     "es": "La mesa está justo en medio de la habitación.",
     "blank": [
      {
       "t": "間{あいだ}",
       "why": "間{あいだ} es «entre dos cosas»; el centro de un sitio es 真{ま}ん中{なか}."
      },
      {
       "t": "外{そと}",
       "why": "外{そと} es «fuera»."
      },
      {
       "t": "後{うし}ろ",
       "why": "後{うし}ろ es «detrás»."
      }
     ]
    }
   ]
  },
  {
   "id": "t05s3",
   "title": "5.3 Adjetivos い y な",
   "theory": "## Dos tipos de adjetivos\n- **Adjetivos い**: terminan en い: 大{おお}きい, 新{あたら}しい, 高{たか}い\n- **Adjetivos な**: 静{しず}か, きれい, 有名{ゆうめい} (きれい termina en い pero es な)\n\n## Delante de un sustantivo\n- い: 大{おお}きい 家{いえ} (casa grande)\n- な: 静{しず}か**な** 町{まち} (ciudad tranquila)\n\n## Negativo\n| tipo | afirmativo | negativo |\n|---|---|---|\n| い | 大{おお}きいです | 大{おお}き**くない**です |\n| な | 静{しず}かです | 静{しず}か**じゃ ありません** |\n| いい | いいです | **よくない**です (irregular) |\n\n## Intensidad\n**とても** (muy) va con afirmativo; **あまり** (no muy) con negativo.\n> この 部屋{へや}は とても 広{ひろ}いです。 | Esta habitación es muy amplia.\n> あまり 静{しず}かじゃ ありません。 | No es muy tranquilo.",
   "items": [
    {
     "id": "g05301",
     "jp": "私{わたし}の 部屋{へや}は [狭{せま}い]です。",
     "es": "Mi habitación es pequeña.",
     "blank": [
      {
       "t": "狭{せま}いな",
       "why": "Los adjetivos い no llevan な."
      },
      {
       "t": "狭{せま}くない",
       "why": "狭{せま}くない es negativo: «no es pequeña»."
      },
      {
       "t": "静{しず}か",
       "why": "静{しず}か es «tranquilo», no «pequeño»."
      }
     ]
    },
    {
     "id": "g05302",
     "jp": "静{しず}か[な] 町{まち}です。",
     "es": "Es una ciudad tranquila.",
     "blank": [
      {
       "t": "い",
       "why": "静{しず}か es un adjetivo な: delante del sustantivo lleva な."
      },
      {
       "t": "の",
       "why": "Los adjetivos な usan な, no の, delante del sustantivo."
      },
      {
       "t": "です",
       "why": "です no puede ir en medio entre adjetivo y sustantivo."
      }
     ]
    },
    {
     "id": "g05303",
     "jp": "この 家{いえ}は [新{あたら}しくない]です。",
     "es": "Esta casa no es nueva.",
     "blank": [
      {
       "t": "新{あたら}しいじゃ ありません",
       "why": "Los adjetivos い se niegan cambiando い por くない."
      },
      {
       "t": "新{あたら}しいくない",
       "why": "Hay que quitar la い final: 新{あたら}しくない."
      },
      {
       "t": "新{あたら}しいです",
       "why": "Es afirmativo."
      }
     ]
    },
    {
     "id": "g05304",
     "jp": "この 映画{えいが}は [よくない]です。",
     "es": "Esta película no es buena.",
     "blank": [
      {
       "t": "いくない",
       "why": "いい es irregular: su negativo es よくない."
      },
      {
       "t": "いいじゃ ありません",
       "why": "いい es adjetivo い; además, es irregular: よくない."
      },
      {
       "t": "よいです",
       "why": "Es afirmativo."
      }
     ]
    },
    {
     "id": "g05305",
     "jp": "有名{ゆうめい}な レストランです。",
     "es": "Es un restaurante famoso.",
     "traps": [
      {
       "jp": "有名{ゆうめい}い レストランです。",
       "why": "有名{ゆうめい} es な: 有名{ゆうめい}な."
      },
      {
       "jp": "有名{ゆうめい}の レストランです。",
       "why": "Delante de sustantivo, los adjetivos な llevan な."
      },
      {
       "jp": "有名{ゆうめい}な レストランじゃ ありません。",
       "why": "Es negativa."
      }
     ]
    },
    {
     "id": "g05306",
     "jp": "この 部屋{へや}は とても 広{ひろ}いです。",
     "es": "Esta habitación es muy amplia.",
     "esTraps": [
      {
       "es": "Esta habitación no es muy amplia.",
       "why": "とても va con afirmativo: «muy»."
      },
      {
       "es": "Esta habitación es muy estrecha.",
       "why": "広{ひろ}い es «amplio»; estrecho es 狭{せま}い."
      },
      {
       "es": "Esta casa es muy amplia.",
       "why": "部屋{へや} es «habitación»."
      }
     ]
    },
    {
     "id": "g05307",
     "jp": "私{わたし}の 町{まち}は あまり 静{しず}かじゃ ありません。",
     "es": "Mi ciudad no es muy tranquila.",
     "esTraps": [
      {
       "es": "Mi ciudad es muy tranquila.",
       "why": "あまり + negativo = «no muy»."
      },
      {
       "es": "Mi ciudad no es nada tranquila.",
       "why": "«Nada» sería ぜんぜん."
      },
      {
       "es": "Mi casa no es muy tranquila.",
       "why": "町{まち} es «ciudad»."
      }
     ]
    }
   ]
  }
 ]
}
