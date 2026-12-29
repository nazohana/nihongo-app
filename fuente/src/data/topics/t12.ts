import type { Topic } from '../../lib/types'

// Generado desde content/t12.txt con scripts/build_topics.py
export const t12: Topic = {
 "id": "t12",
 "title": "Formas ない y de diccionario",
 "jp": "ないけい・じしょけい",
 "intro": "Además de la forma ます, los verbos tienen una **forma de diccionario** (la que aparece en el diccionario) y una **forma ない** (negativa simple). Con ellas expresas obligaciones, prohibiciones educadas, habilidades y el orden de acciones.\n\n> 薬{くすり}を 飲{の}まなければ なりません。 | Tengo que tomar la medicina.\n> 漢字{かんじ}を 読{よ}む ことが できます。 | Sé leer kanji.\n\n## Qué verás\n- **〜ないで ください** y **〜なければ なりません**\n- **〜ことが できます** y **趣味{しゅみ}は 〜ことです**\n- **〜まえに**",
 "subtopics": [
  {
   "id": "t12s1",
   "title": "12.1 〜ないで ください / 〜なければ なりません",
   "theory": "## Cómo hacer la forma ない\n- Grupo I: la sílaba antes de ます pasa a la columna «a» + ない: 書{か}きます → 書{か}**か**ない, 飲{の}みます → 飲{の}**ま**ない. Ojo: い → **わ**: 買{か}います → 買{か}**わ**ない.\n- Grupo II: quita ます + ない: 食{た}べます → 食{た}べない\n- Grupo III: します → しない, 来{き}ます → 来{こ}ない\n\n## 〜ないで ください: por favor, no…\n> ここで 写真{しゃしん}を 撮{と}らないで ください。 | Por favor, no haga fotos aquí.\n\n## 〜なければ なりません: tener que…\n> 毎日{まいにち} 薬{くすり}を 飲{の}まなければ なりません。 | Tengo que tomar la medicina todos los días.\n\nAl hablar también se dice **〜なければ いけません**, con el mismo significado:\n> この 映画{えいが}を 見{み}なければ いけません。 | Tengo que ver esta película.\n\n## 〜なくても いいです: no hace falta…\n> 明日{あした}は 来{こ}なくても いいです。 | Mañana no hace falta que vengas.\n\n## En el médico: 〜が 痛{いた}いです\nLo que duele va con **が**:\n> どう しましたか。 | ¿Qué le pasa?\n> のどが 痛{いた}いです。 | Me duele la garganta.\n\nPara decir que algo es bueno o malo para la salud: **体{からだ}に いいです / 悪{わる}いです**.\n> たばこは 体{からだ}に 悪{わる}いです。 | El tabaco es malo para la salud.",
   "items": [
    {
     "id": "g12101",
     "jp": "ここで 写真{しゃしん}を 撮{と}ら[ないで] ください。",
     "es": "Por favor, no haga fotos aquí.",
     "blank": [
      {
       "t": "なくて",
       "why": "Para pedir que no se haga algo se usa ないで ください."
      },
      {
       "t": "ない",
       "why": "Falta で: ないで ください."
      },
      {
       "t": "て",
       "why": "撮{と}って ください es «haga fotos»."
      }
     ],
     "traps": [
      {
       "jp": "ここで 写真{しゃしん}を 撮{と}って ください。",
       "why": "Es lo contrario: pide que hagas fotos."
      },
      {
       "jp": "ここで 写真{しゃしん}を 撮{と}っても いいです。",
       "why": "Da permiso."
      },
      {
       "jp": "ここで 写真{しゃしん}を 撮{と}らなければ なりません。",
       "why": "Es una obligación."
      }
     ]
    },
    {
     "id": "g12102",
     "jp": "毎日{まいにち} 薬{くすり}を [飲{の}まなければ] なりません。",
     "es": "Tengo que tomar la medicina todos los días.",
     "blank": [
      {
       "t": "飲{の}みなければ",
       "why": "La forma ない de 飲{の}みます es 飲{の}まない: 飲{の}まなければ."
      },
      {
       "t": "飲{の}まないで",
       "why": "ないで no expresa obligación."
      },
      {
       "t": "飲{の}んで",
       "why": "La forma て no expresa obligación."
      }
     ]
    },
    {
     "id": "g12103",
     "jp": "買{か}います → [買{か}わない]",
     "es": "comprar → forma ない",
     "blank": [
      {
       "t": "買{か}あない",
       "why": "い pasa a わ, no a あ: 買{か}わない."
      },
      {
       "t": "買{か}いない",
       "why": "Hay que cambiar a la columna «a»: 買{か}わない."
      },
      {
       "t": "買{か}かない",
       "why": "買{か}かない no existe; es 買{か}わない."
      }
     ]
    },
    {
     "id": "g12104",
     "jp": "来{き}ます → [来{こ}ない]",
     "es": "venir → forma ない",
     "blank": [
      {
       "t": "来{き}ない",
       "why": "来{き}ます es irregular: こない."
      },
      {
       "t": "来{か}ない",
       "why": "来{き}ます es irregular: こない."
      },
      {
       "t": "来{く}ない",
       "why": "来{き}ます es irregular: こない."
      }
     ]
    },
    {
     "id": "g12105",
     "jp": "明日{あした}は 来{こ}なくても いいです。",
     "es": "Mañana no hace falta que vengas.",
     "esTraps": [
      {
       "es": "Mañana no vengas.",
       "why": "なくても いいです es «no hace falta»."
      },
      {
       "es": "Mañana tienes que venir.",
       "why": "Es lo contrario."
      },
      {
       "es": "Mañana puedes venir.",
       "why": "Habla de no tener que venir."
      }
     ]
    },
    {
     "id": "g12106",
     "jp": "頭{あたま}[が] 痛{いた}いです。",
     "es": "Me duele la cabeza.",
     "blank": [
      {
       "t": "を",
       "why": "痛{いた}い es un adjetivo: no lleva を."
      },
      {
       "t": "に",
       "why": "Lo que duele se marca con が."
      },
      {
       "t": "で",
       "why": "Lo que duele se marca con が."
      }
     ]
    },
    {
     "id": "g12107",
     "jp": "お酒{さけ}は 体{からだ}[に] 悪{わる}いです。",
     "es": "El alcohol es malo para la salud.",
     "blank": [
      {
       "t": "を",
       "why": "悪{わる}い es un adjetivo: no lleva を."
      },
      {
       "t": "で",
       "why": "Aquello a lo que perjudica se marca con に."
      },
      {
       "t": "から",
       "why": "から es «desde» o «porque»."
      }
     ]
    },
    {
     "id": "g12108",
     "jp": "もっと 野菜{やさい}を 食{た}べ[なければ] いけません。",
     "es": "Tengo que comer más verdura.",
     "blank": [
      {
       "t": "ないで",
       "why": "〜ないで ください es «no lo haga, por favor»."
      },
      {
       "t": "なくても",
       "why": "〜なくても いいです es «no hace falta»."
      },
      {
       "t": "ては",
       "why": "食{た}べては いけません es «no se puede comer»."
      }
     ]
    }
   ]
  },
  {
   "id": "t12s2",
   "title": "12.2 〜ことが できます",
   "theory": "## Forma de diccionario\n- Grupo I: la sílaba antes de ます pasa a la columna «u»: 書{か}きます → 書{か}**く**, 飲{の}みます → 飲{の}**む**, 買{か}います → 買{か}**う**\n- Grupo II: quita ます + る: 食{た}べます → 食{た}べ**る**\n- Grupo III: します → する, 来{き}ます → 来{く}る\n\n## 〜ことが できます: saber / poder hacer\n> 漢字{かんじ}を 読{よ}む ことが できます。 | Sé leer kanji.\n> ここで カードで 払{はら}う ことが できますか。 | ¿Se puede pagar con tarjeta aquí?\n\n## 趣味{しゅみ}は 〜ことです\n> 趣味{しゅみ}は 映画{えいが}を 見{み}る ことです。 | Mi afición es ver películas.",
   "items": [
    {
     "id": "g12201",
     "jp": "漢字{かんじ}を [読{よ}む] ことが できます。",
     "es": "Sé leer kanji.",
     "blank": [
      {
       "t": "読{よ}みます",
       "why": "Delante de こと va la forma de diccionario: 読{よ}む."
      },
      {
       "t": "読{よ}んで",
       "why": "La forma て no va delante de こと."
      },
      {
       "t": "読{よ}まない",
       "why": "Es negativo."
      }
     ]
    },
    {
     "id": "g12202",
     "jp": "趣味{しゅみ}は 映画{えいが}を 見{み}る [こと]です。",
     "es": "Mi afición es ver películas.",
     "blank": [
      {
       "t": "もの",
       "why": "Para convertir una acción en sustantivo se usa こと."
      },
      {
       "t": "の",
       "why": "Con 趣味{しゅみ}は se usa こと."
      },
      {
       "t": "ところ",
       "why": "ところ es «lugar»."
      }
     ]
    },
    {
     "id": "g12203",
     "jp": "ここで カードで 払{はら}う ことが できますか。",
     "es": "¿Se puede pagar con tarjeta aquí?",
     "esTraps": [
      {
       "es": "¿Has pagado con tarjeta aquí?",
       "why": "ことが できますか pregunta si es posible."
      },
      {
       "es": "Aquí se paga con tarjeta.",
       "why": "Es una pregunta."
      },
      {
       "es": "¿Se puede pagar en efectivo aquí?",
       "why": "カード es tarjeta."
      }
     ]
    },
    {
     "id": "g12204",
     "jp": "私{わたし}は ピアノを 弾{ひ}く ことが できません。",
     "es": "No sé tocar el piano.",
     "traps": [
      {
       "jp": "私{わたし}は ピアノを 弾{ひ}きます ことが できません。",
       "why": "Delante de こと va la forma de diccionario."
      },
      {
       "jp": "私{わたし}は ピアノを 弾{ひ}く ことが できます。",
       "why": "Es afirmativa."
      },
      {
       "jp": "私{わたし}は ピアノが 弾{ひ}く ことが できません。",
       "why": "El objeto de 弾{ひ}く va con を."
      }
     ]
    },
    {
     "id": "g12205",
     "jp": "書{か}きます → [書{か}く]",
     "es": "escribir → forma de diccionario",
     "blank": [
      {
       "t": "書{か}きる",
       "why": "Grupo I: き pasa a く."
      },
      {
       "t": "書{か}る",
       "why": "Hay que cambiar la sílaba a la columna «u»."
      },
      {
       "t": "書{か}いて",
       "why": "Es la forma て."
      }
     ]
    }
   ]
  },
  {
   "id": "t12s3",
   "title": "12.3 〜まえに",
   "theory": "## [forma de diccionario] まえに: antes de…\n> 寝{ね}る まえに、本{ほん}を 読{よ}みます。 | Antes de dormir, leo un libro.\n\n## [sustantivo] の まえに\n> 食事{しょくじ}の まえに、手{て}を 洗{あら}います。 | Antes de comer, me lavo las manos.\n\n## [tiempo] まえに: hace…\n> 三年{さんねん} まえに 日本{にほん}へ 来{き}ました。 | Vine a Japón hace tres años.",
   "items": [
    {
     "id": "g12301",
     "jp": "[寝{ね}る] まえに、本{ほん}を 読{よ}みます。",
     "es": "Antes de dormir, leo un libro.",
     "blank": [
      {
       "t": "寝{ね}ます",
       "why": "Delante de まえに va la forma de diccionario."
      },
      {
       "t": "寝{ね}て",
       "why": "La forma て no va con まえに."
      },
      {
       "t": "寝{ね}た",
       "why": "La forma た va con あとで, no con まえに."
      }
     ]
    },
    {
     "id": "g12302",
     "jp": "食事{しょくじ}[の] まえに、手{て}を 洗{あら}います。",
     "es": "Antes de comer, me lavo las manos.",
     "blank": [
      {
       "t": "に",
       "why": "Un sustantivo se une a まえに con の."
      },
      {
       "t": "を",
       "why": "を marca el objeto."
      },
      {
       "t": "が",
       "why": "Un sustantivo se une a まえに con の."
      }
     ]
    },
    {
     "id": "g12303",
     "jp": "三年{さんねん} まえに 日本{にほん}へ 来{き}ました。",
     "es": "Vine a Japón hace tres años.",
     "esTraps": [
      {
       "es": "Vendré a Japón dentro de tres años.",
       "why": "まえに con tiempo es «hace»."
      },
      {
       "es": "Viví en Japón tres años.",
       "why": "Habla de cuándo vine."
      },
      {
       "es": "Vine a Japón hace tres meses.",
       "why": "三年{さんねん} son tres años."
      }
     ]
    },
    {
     "id": "g12304",
     "jp": "日本{にほん}へ 行{い}く まえに、日本語{にほんご}を 勉強{べんきょう}しました。",
     "es": "Antes de ir a Japón, estudié japonés.",
     "esTraps": [
      {
       "es": "Después de ir a Japón, estudié japonés.",
       "why": "まえに es «antes de»."
      },
      {
       "es": "Estudié japonés en Japón.",
       "why": "まえに indica orden temporal."
      },
      {
       "es": "Antes de ir a China, estudié japonés.",
       "why": "日本{にほん} es Japón."
      }
     ]
    }
   ]
  }
 ]
}
