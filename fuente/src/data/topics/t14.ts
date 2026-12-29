import type { Topic } from '../../lib/types'

// Generado desde content/t14.txt con scripts/build_topics.py
export const t14: Topic = {
 "id": "t14",
 "title": "Puente a N4",
 "jp": "N4へ",
 "intro": "Estas estructuras (lecciones 21 a 25 de Minna) ya rozan el N4, pero son muy útiles y suelen aparecer en lecturas N5. Todas usan las **formas simples** de la ruta anterior.\n\n> 明日{あした}は 雨{あめ}が 降{ふ}ると 思{おも}います。 | Creo que mañana lloverá.\n> 雨{あめ}が 降{ふ}ったら、行{い}きません。 | Si llueve, no iré.\n\n## Qué verás\n- **〜と 思{おも}います / 〜と 言{い}いました**\n- Oraciones de relativo\n- **〜とき** y el condicional **と**\n- **くれます** y **〜て あげます／もらいます／くれます**\n- **〜たら / 〜ても**",
 "subtopics": [
  {
   "id": "t14s1",
   "title": "14.1 〜と 思{おも}います / 〜と 言{い}いました",
   "theory": "## [forma simple] と 思{おも}います: creo que…\n> 明日{あした}は 雨{あめ}が 降{ふ}ると 思{おも}います。 | Creo que mañana lloverá.\n> 田中{たなか}さんは 来{こ}ないと 思{おも}います。 | Creo que el Sr. Tanaka no vendrá.\n\nCon adjetivos な y sustantivos se añade だ: 静{しず}か**だ**と 思{おも}います.\n\n## 〜と 言{い}いました: dijo que…\n> 先生{せんせい}は 明日{あした} テストが あると 言{い}いました。 | El profesor dijo que mañana hay examen.\n\n## Lo que se piensa y lo que se dice\nEn Japón se distingue entre **本音{ほんね}**, lo que uno piensa de verdad, y **建前{たてまえ}**, lo que dice para no incomodar a nadie.\n> 本音{ほんね}を 言{い}って ください。 | Dime lo que piensas de verdad.",
   "items": [
    {
     "id": "g14101",
     "jp": "明日{あした}は 雨{あめ}が [降{ふ}る]と 思{おも}います。",
     "es": "Creo que mañana lloverá.",
     "blank": [
      {
       "t": "降{ふ}ります",
       "why": "Delante de と 思{おも}います va la forma simple."
      },
      {
       "t": "降{ふ}って",
       "why": "La forma て no va delante de と."
      },
      {
       "t": "降{ふ}れ",
       "why": "No es una forma correcta aquí."
      }
     ]
    },
    {
     "id": "g14102",
     "jp": "あの 町{まち}は 静{しず}か[だ]と 思{おも}います。",
     "es": "Creo que esa ciudad es tranquila.",
     "blank": [
      {
       "t": "な",
       "why": "Los adjetivos な llevan だ delante de と."
      },
      {
       "t": "です",
       "why": "Delante de と 思{おも}います se usa la forma simple: だ."
      },
      {
       "t": "の",
       "why": "の no va antes de と."
      }
     ]
    },
    {
     "id": "g14103",
     "jp": "田中{たなか}さんは 来{こ}ないと 思{おも}います。",
     "es": "Creo que el Sr. Tanaka no vendrá.",
     "esTraps": [
      {
       "es": "Creo que el Sr. Tanaka vendrá.",
       "why": "来{こ}ない es negativo."
      },
      {
       "es": "El Sr. Tanaka cree que no vendré.",
       "why": "Quien cree soy yo."
      },
      {
       "es": "El Sr. Tanaka dijo que no vendría.",
       "why": "思{おも}います es «creer»."
      }
     ]
    },
    {
     "id": "g14104",
     "jp": "先生{せんせい}は 明日{あした} テストが あると 言{い}いました。",
     "es": "El profesor dijo que mañana hay examen.",
     "esTraps": [
      {
       "es": "El profesor dijo que mañana no hay examen.",
       "why": "ある es afirmativo."
      },
      {
       "es": "Creo que mañana hay examen.",
       "why": "言{い}いました es «dijo»."
      },
      {
       "es": "El profesor dijo que hoy hay examen.",
       "why": "明日{あした} es mañana."
      }
     ]
    }
   ]
  },
  {
   "id": "t14s2",
   "title": "14.2 Oraciones de relativo",
   "theory": "## La frase va delante del sustantivo\nEn japonés, la oración que describe va **antes** del sustantivo, en forma simple:\n> 私{わたし}が 撮{と}った 写真{しゃしん} | la foto que hice yo\n> めがねを かけて いる 人{ひと} | la persona que lleva gafas\n\nEl sujeto dentro de la oración de relativo va con **が** (no con は).\n> これは 母{はは}が 作{つく}った ケーキです。 | Este es el pastel que hizo mi madre.",
   "items": [
    {
     "id": "g14201",
     "jp": "これは 母{はは}[が] 作{つく}った ケーキです。",
     "es": "Este es el pastel que hizo mi madre.",
     "blank": [
      {
       "t": "は",
       "why": "Dentro de una oración de relativo el sujeto va con が."
      },
      {
       "t": "を",
       "why": "を marcaría el objeto."
      },
      {
       "t": "の",
       "why": "Aunque a veces se usa の, la forma básica es が."
      }
     ]
    },
    {
     "id": "g14202",
     "jp": "めがねを かけて いる 人{ひと}は だれですか。",
     "es": "¿Quién es la persona que lleva gafas?",
     "esTraps": [
      {
       "es": "¿Quién lleva las gafas de esa persona?",
       "why": "La frase describe a la persona."
      },
      {
       "es": "¿Quién es la persona que no lleva gafas?",
       "why": "No hay negación."
      },
      {
       "es": "¿Quién es la persona que lleva sombrero?",
       "why": "めがね es gafas."
      }
     ]
    },
    {
     "id": "g14203",
     "jp": "昨日{きのう} 見{み}た 映画{えいが}は おもしろかったです。",
     "es": "La película que vi ayer fue interesante.",
     "traps": [
      {
       "jp": "昨日{きのう} 見{み}ました 映画{えいが}は おもしろかったです。",
       "why": "Delante del sustantivo va la forma simple: 見{み}た."
      },
      {
       "jp": "映画{えいが} 昨日{きのう} 見{み}たは おもしろかったです。",
       "why": "La oración de relativo va delante del sustantivo."
      },
      {
       "jp": "昨日{きのう} 見{み}た 映画{えいが}は つまらなかったです。",
       "why": "つまらない es aburrido."
      }
     ]
    },
    {
     "id": "g14204",
     "jp": "私{わたし}が 住{す}んで いる 町{まち}は 小{ちい}さいです。",
     "es": "La ciudad en la que vivo es pequeña.",
     "esTraps": [
      {
       "es": "La ciudad pequeña en la que vivía…",
       "why": "Es presente: 住{す}んで いる."
      },
      {
       "es": "Vivo en una ciudad grande.",
       "why": "小{ちい}さい es pequeño."
      },
      {
       "es": "Mi ciudad tiene una casa pequeña.",
       "why": "La frase describe la ciudad."
      }
     ]
    }
   ]
  },
  {
   "id": "t14s3",
   "title": "14.3 〜とき y condicional と",
   "theory": "## 〜とき: cuando…\n> 子{こ}どもの とき、よく 川{かわ}で 遊{あそ}びました。 | Cuando era niño, jugaba a menudo en el río.\n> 暇{ひま}な とき、本{ほん}を 読{よ}みます。 | Cuando estoy libre, leo.\n\nForma: verbo simple / adjetivo い / adjetivo な + な / sustantivo + の.\n\n## 〜と: cada vez que, si… (resultado inevitable)\n> この ボタンを 押{お}すと、お釣{つ}りが 出{で}ます。 | Si pulsas este botón, sale el cambio.\n> 右{みぎ}へ 曲{ま}がると、駅{えき}が あります。 | Si giras a la derecha, está la estación.",
   "items": [
    {
     "id": "g14301",
     "jp": "子{こ}ども[の] とき、よく 川{かわ}で 遊{あそ}びました。",
     "es": "Cuando era niño, jugaba a menudo en el río.",
     "blank": [
      {
       "t": "な",
       "why": "Un sustantivo se une a とき con の."
      },
      {
       "t": "が",
       "why": "Un sustantivo se une a とき con の."
      },
      {
       "t": "に",
       "why": "Un sustantivo se une a とき con の."
      }
     ]
    },
    {
     "id": "g14302",
     "jp": "暇{ひま}[な] とき、本{ほん}を 読{よ}みます。",
     "es": "Cuando estoy libre, leo.",
     "blank": [
      {
       "t": "の",
       "why": "Los adjetivos な se unen a とき con な."
      },
      {
       "t": "だ",
       "why": "Delante de sustantivos (とき) se usa な."
      },
      {
       "t": "に",
       "why": "に no une adjetivos a とき."
      }
     ]
    },
    {
     "id": "g14303",
     "jp": "この ボタンを 押{お}すと、お釣{つ}りが 出{で}ます。",
     "es": "Si pulsas este botón, sale el cambio.",
     "esTraps": [
      {
       "es": "Pulsa este botón para que salga el cambio.",
       "why": "と expresa un resultado automático: «si…, sale»."
      },
      {
       "es": "Si sale el cambio, pulsa el botón.",
       "why": "El orden: pulsar → sale."
      },
      {
       "es": "Si pulsas este botón, sale el billete.",
       "why": "お釣{つ}り es el cambio."
      }
     ]
    },
    {
     "id": "g14304",
     "jp": "右{みぎ}へ 曲{ま}がると、駅{えき}が あります。",
     "es": "Si giras a la derecha, está la estación.",
     "traps": [
      {
       "jp": "右{みぎ}へ 曲{ま}がるとき、駅{えき}が あります。",
       "why": "とき es «cuando»; para indicaciones se usa と."
      },
      {
       "jp": "左{ひだり}へ 曲{ま}がると、駅{えき}が あります。",
       "why": "左{ひだり} es izquierda."
      },
      {
       "jp": "右{みぎ}へ 曲{ま}がって、駅{えき}が あります。",
       "why": "Con て no es condicional."
      }
     ]
    }
   ]
  },
  {
   "id": "t14s4",
   "title": "14.4 くれます y 〜て あげます／もらいます／くれます",
   "theory": "## くれます: alguien me da (a mí)\n**あげます** es dar a otros; cuando alguien da algo **a mí** (o a mi familia), se usa **くれます**.\n> 佐藤{さとう}さんが 私{わたし}に お菓子{かし}を くれました。 | La Sra. Sato me dio dulces.\n\n## Con forma て: hacer favores\n- 〜て あげます: yo hago algo por otro\n- 〜て もらいます: alguien hace algo por mí (yo recibo el favor)\n- 〜て くれます: alguien hace algo por mí (lo hace él)\n> 友{とも}だちが 引{ひ}っ越{こ}しを 手伝{てつだ}って くれました。 | Un amigo me ayudó con la mudanza.",
   "items": [
    {
     "id": "g14401",
     "jp": "佐藤{さとう}さんが 私{わたし}に お菓子{かし}を [くれました]。",
     "es": "La Sra. Sato me dio dulces.",
     "blank": [
      {
       "t": "あげました",
       "why": "あげます es dar a otros; cuando me lo dan a mí se usa くれます."
      },
      {
       "t": "もらいました",
       "why": "Con もらいます el sujeto sería yo."
      },
      {
       "t": "くれます",
       "why": "Está en presente."
      }
     ]
    },
    {
     "id": "g14402",
     "jp": "友{とも}だちが 引{ひ}っ越{こ}しを 手伝{てつだ}って [くれました]。",
     "es": "Un amigo me ayudó con la mudanza.",
     "blank": [
      {
       "t": "あげました",
       "why": "Ayudó a mí: て くれました."
      },
      {
       "t": "もらいました",
       "why": "Con もらいました el sujeto sería yo: 友{とも}だちに 手伝{てつだ}って もらいました."
      },
      {
       "t": "ください",
       "why": "ください es una petición."
      }
     ]
    },
    {
     "id": "g14403",
     "jp": "私{わたし}は 妹{いもうと}に 本{ほん}を 読{よ}んで あげました。",
     "es": "Le leí un libro a mi hermana menor.",
     "esTraps": [
      {
       "es": "Mi hermana me leyó un libro.",
       "why": "て あげました: yo hago el favor."
      },
      {
       "es": "Le di un libro a mi hermana.",
       "why": "読{よ}んで あげました es leer para ella."
      },
      {
       "es": "Le leí un libro a mi hermana mayor.",
       "why": "妹{いもうと} es hermana menor."
      }
     ]
    },
    {
     "id": "g14404",
     "jp": "私{わたし}は 先生{せんせい}に 作文{さくぶん}を 直{なお}して もらいました。",
     "es": "El profesor me corrigió la redacción.",
     "esTraps": [
      {
       "es": "Yo le corregí la redacción al profesor.",
       "why": "て もらいました: yo recibo el favor."
      },
      {
       "es": "El profesor me escribió una redacción.",
       "why": "直{なお}す es corregir."
      },
      {
       "es": "Le pedí al profesor que escribiera.",
       "why": "直{なお}して もらいました: me la corrigió."
      }
     ]
    }
   ]
  },
  {
   "id": "t14s5",
   "title": "14.5 〜たら / 〜ても",
   "theory": "## 〜たら: si…, cuando…\nSe forma con la forma た + ら: 降{ふ}った**ら**, 安{やす}かった**ら**, 暇{ひま}だった**ら**.\n> 雨{あめ}が 降{ふ}ったら、行{い}きません。 | Si llueve, no iré.\n> 駅{えき}に 着{つ}いたら、電話{でんわ}して ください。 | Cuando llegues a la estación, llámame.\n\n## 〜ても: aunque…\nForma て + も: 降{ふ}って**も**, 高{たか}くて**も**, 暇{ひま}で**も**.\n> 雨{あめ}が 降{ふ}っても、行{い}きます。 | Aunque llueva, iré.",
   "items": [
    {
     "id": "g14501",
     "jp": "雨{あめ}が [降{ふ}ったら]、行{い}きません。",
     "es": "Si llueve, no iré.",
     "blank": [
      {
       "t": "降{ふ}っても",
       "why": "ても es «aunque»; aquí es una condición: たら."
      },
      {
       "t": "降{ふ}るから",
       "why": "から es «porque»."
      },
      {
       "t": "降{ふ}って",
       "why": "て solo no es condicional."
      }
     ]
    },
    {
     "id": "g14502",
     "jp": "雨{あめ}が [降{ふ}っても]、行{い}きます。",
     "es": "Aunque llueva, iré.",
     "blank": [
      {
       "t": "降{ふ}ったら",
       "why": "たら es «si»: «si llueve, iré» no tiene sentido aquí."
      },
      {
       "t": "降{ふ}るから",
       "why": "から es «porque»."
      },
      {
       "t": "降{ふ}らないで",
       "why": "ないで es «sin»."
      }
     ]
    },
    {
     "id": "g14503",
     "jp": "駅{えき}に 着{つ}いたら、電話{でんわ}して ください。",
     "es": "Cuando llegues a la estación, llámame.",
     "esTraps": [
      {
       "es": "Si llamas, iré a la estación.",
       "why": "El orden: llegar → llamar."
      },
      {
       "es": "Llámame antes de llegar a la estación.",
       "why": "たら es «cuando / después de»."
      },
      {
       "es": "Aunque llegues a la estación, llámame.",
       "why": "たら no es «aunque»."
      }
     ]
    },
    {
     "id": "g14504",
     "jp": "高{たか}くても、買{か}いたいです。",
     "es": "Aunque sea caro, quiero comprarlo.",
     "traps": [
      {
       "jp": "高{たか}かったら、買{か}いたいです。",
       "why": "たら es «si»: «si es caro, quiero comprarlo»."
      },
      {
       "jp": "高{たか}いでも、買{か}いたいです。",
       "why": "Con adjetivos い: い → くても."
      },
      {
       "jp": "安{やす}くても、買{か}いたいです。",
       "why": "安{やす}い es barato."
      }
     ]
    }
   ]
  }
 ],
 "optional": true
}
