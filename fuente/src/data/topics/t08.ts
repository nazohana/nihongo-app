import type { Topic } from '../../lib/types'

// Generado desde content/t08.txt con scripts/build_topics.py
export const t08: Topic = {
 "id": "t08",
 "title": "La ciudad y el transporte",
 "jp": "まち",
 "intro": "En esta ruta te mueves por la ciudad: adónde vas, en qué transporte, con quién y por qué.\n\n> 電車{でんしゃ}で 会社{かいしゃ}へ 行{い}きます。 | Voy a la empresa en tren.\n> 駅{えき}の 前{まえ}に 銀行{ぎんこう}が あります。 | Delante de la estación hay un banco.\n\n## Qué verás\n- **行{い}きます・来{き}ます・帰{かえ}ります** con **へ**\n- Transporte con **で**, compañía con **と**\n- Situar edificios en la ciudad\n- Dar razones con **から**",
 "subtopics": [
  {
   "id": "t08s1",
   "title": "8.1 行{い}きます / 来{き}ます / 帰{かえ}ります",
   "theory": "## Verbos de movimiento\n- **行{い}きます**: ir\n- **来{き}ます**: venir\n- **帰{かえ}ります**: volver (a casa o al país)\n\nEl destino se marca con **へ** (se lee «e») o con **に**.\n> 京都{きょうと}へ 行{い}きます。 | Voy a Kioto.\n> 去年{きょねん} 日本{にほん}へ 来{き}ました。 | Vine a Japón el año pasado.\n\n## ¿A ningún sitio? どこも + negativo\n> どこも 行{い}きません。 | No voy a ningún sitio.",
   "items": [
    {
     "id": "g08101",
     "jp": "京都{きょうと}[へ] 行{い}きます。",
     "es": "Voy a Kioto.",
     "blank": [
      {
       "t": "を",
       "why": "El destino no se marca con を."
      },
      {
       "t": "で",
       "why": "で marca medio o lugar de acción, no destino."
      },
      {
       "t": "から",
       "why": "から es «desde»."
      }
     ]
    },
    {
     "id": "g08102",
     "jp": "来週{らいしゅう} 国{くに}へ [帰{かえ}ります]。",
     "es": "La semana que viene vuelvo a mi país.",
     "blank": [
      {
       "t": "来{き}ます",
       "why": "来{き}ます es «venir»; volver al propio país es 帰{かえ}ります."
      },
      {
       "t": "行{い}きます",
       "why": "行{い}きます es ir; a tu país «vuelves»."
      },
      {
       "t": "帰{かえ}りました",
       "why": "Es pasado y no encaja con 来週{らいしゅう}."
      }
     ]
    },
    {
     "id": "g08103",
     "jp": "日曜日{にちようび}は どこも 行{い}きませんでした。",
     "es": "El domingo no fui a ningún sitio.",
     "esTraps": [
      {
       "es": "El domingo fui a todas partes.",
       "why": "どこも + negativo = a ningún sitio."
      },
      {
       "es": "¿Adónde fuiste el domingo?",
       "why": "No es pregunta."
      },
      {
       "es": "El domingo no voy a ningún sitio.",
       "why": "Está en pasado."
      }
     ]
    },
    {
     "id": "g08104",
     "jp": "去年{きょねん} 日本{にほん}へ 来{き}ました。",
     "es": "Vine a Japón el año pasado.",
     "traps": [
      {
       "jp": "去年{きょねん} 日本{にほん}へ 来{き}ます。",
       "why": "去年{きょねん} pide pasado: 来{き}ました."
      },
      {
       "jp": "去年{きょねん} 日本{にほん}を 来{き}ました。",
       "why": "El destino no se marca con を."
      },
      {
       "jp": "来年{らいねん} 日本{にほん}へ 来{き}ました。",
       "why": "来年{らいねん} es el año que viene."
      }
     ]
    },
    {
     "id": "g08105",
     "jp": "何時{なんじ}に うちへ 帰{かえ}りますか。",
     "es": "¿A qué hora vuelves a casa?",
     "esTraps": [
      {
       "es": "¿A qué hora sales de casa?",
       "why": "帰{かえ}ります es volver."
      },
      {
       "es": "¿Cuándo vuelves a casa?",
       "why": "何時{なんじ} es la hora concreta."
      },
      {
       "es": "¿A qué hora volviste a casa?",
       "why": "Está en presente."
      }
     ]
    }
   ]
  },
  {
   "id": "t08s2",
   "title": "8.2 Transporte で y compañía と",
   "theory": "## Medio de transporte: で\n> バスで 学校{がっこう}へ 行{い}きます。 | Voy a la escuela en autobús.\n> 何{なん}で 来{き}ましたか。 | ¿En qué has venido?\n\nA pie es **歩{ある}いて**, sin で:\n> 駅{えき}から 歩{ある}いて 帰{かえ}りました。 | Volví andando desde la estación.\n\n## Con quién: と\n> 家族{かぞく}と 行{い}きます。 | Voy con mi familia.\n> 一人{ひとり}で 行{い}きます。 | Voy solo. (¡con で!)\n\n## Desde … hasta\n> うちから 駅{えき}まで 自転車{じてんしゃ}で 行{い}きます。 | De casa a la estación voy en bici.\n\n## Subir y bajar: に 乗{の}ります / を 降{お}ります\nTe subes **a** un transporte con **に** y te bajas **de** él con **を**:\n> 地下鉄{ちかてつ}に 乗{の}ります。 | Subo al metro.\n> 地下鉄{ちかてつ}を 降{お}ります。 | Me bajo del metro.\n\n## ¿Cuánto se tarda? どのぐらい かかりますか\n> うちから 会社{かいしゃ}まで どのぐらい かかりますか。 | ¿Cuánto se tarda de casa al trabajo?\n> 三十分{さんじゅっぷん}ぐらい かかります。 | Se tarda unos treinta minutos.\n\n**ぐらい** (o **くらい**) detrás de una cantidad es «más o menos».",
   "items": [
    {
     "id": "g08201",
     "jp": "バス[で] 学校{がっこう}へ 行{い}きます。",
     "es": "Voy a la escuela en autobús.",
     "blank": [
      {
       "t": "に",
       "why": "Para el medio de transporte se usa で."
      },
      {
       "t": "と",
       "why": "と es «con» (una persona)."
      },
      {
       "t": "を",
       "why": "を marca el objeto."
      }
     ],
     "traps": [
      {
       "jp": "バスに 学校{がっこう}へ 行{い}きます。",
       "why": "El medio de transporte se marca con で."
      },
      {
       "jp": "バスで 学校{がっこう}へ 来{き}ます。",
       "why": "来{き}ます es «venir»."
      },
      {
       "jp": "電車{でんしゃ}で 学校{がっこう}へ 行{い}きます。",
       "why": "電車{でんしゃ} es tren."
      }
     ]
    },
    {
     "id": "g08202",
     "jp": "家族{かぞく}[と] 京都{きょうと}へ 行{い}きました。",
     "es": "Fui a Kioto con mi familia.",
     "blank": [
      {
       "t": "で",
       "why": "家族{かぞく}で no es correcto aquí; para «con alguien» se usa と."
      },
      {
       "t": "の",
       "why": "の une sustantivos."
      },
      {
       "t": "に",
       "why": "に no significa «con»."
      }
     ]
    },
    {
     "id": "g08203",
     "jp": "[一人{ひとり}で] 行{い}きます。",
     "es": "Voy solo/a.",
     "blank": [
      {
       "t": "一人{ひとり}と",
       "why": "«Solo» se dice 一人{ひとり}で, con で."
      },
      {
       "t": "一人{いちにん}で",
       "why": "Una persona se lee ひとり."
      },
      {
       "t": "一人{ひとり}に",
       "why": "Se dice 一人{ひとり}で."
      }
     ]
    },
    {
     "id": "g08204",
     "jp": "駅{えき}から 歩{ある}いて 帰{かえ}りました。",
     "es": "Volví andando desde la estación.",
     "esTraps": [
      {
       "es": "Volví en tren desde la estación.",
       "why": "歩{ある}いて es «a pie»."
      },
      {
       "es": "Fui andando a la estación.",
       "why": "から es «desde»."
      },
      {
       "es": "Volví andando a la estación.",
       "why": "Volví desde la estación."
      }
     ]
    },
    {
     "id": "g08205",
     "jp": "何{なん}で 来{き}ましたか。",
     "es": "¿En qué has venido?",
     "esTraps": [
      {
       "es": "¿Por qué has venido?",
       "why": "Aquí 何{なん}で pregunta el medio de transporte."
      },
      {
       "es": "¿Cuándo has venido?",
       "why": "«Cuándo» sería いつ."
      },
      {
       "es": "¿Con quién has venido?",
       "why": "«Con quién» sería だれと."
      }
     ]
    },
    {
     "id": "g08206",
     "jp": "地下鉄{ちかてつ}[に] 乗{の}ります。",
     "es": "Subo al metro.",
     "blank": [
      {
       "t": "を",
       "why": "を va con 降{お}ります (bajar); con 乗{の}ります se usa に."
      },
      {
       "t": "の",
       "why": "の une sustantivos."
      },
      {
       "t": "が",
       "why": "El metro no es quien sube."
      }
     ]
    },
    {
     "id": "g08207",
     "jp": "次{つぎ}の 駅{えき}で 電車{でんしゃ}[を] 降{お}ります。",
     "es": "Me bajo del tren en la próxima estación.",
     "blank": [
      {
       "t": "に",
       "why": "に va con 乗{の}ります (subir); con 降{お}ります se usa を."
      },
      {
       "t": "へ",
       "why": "へ indica dirección."
      },
      {
       "t": "と",
       "why": "と es «con» (una persona)."
      }
     ]
    },
    {
     "id": "g08208",
     "jp": "うちから 会社{かいしゃ}まで [どのぐらい] かかりますか。",
     "es": "¿Cuánto tiempo se tarda de casa al trabajo?",
     "blank": [
      {
       "t": "いくら",
       "why": "いくら pregunta por el dinero."
      },
      {
       "t": "いつ",
       "why": "いつ es «cuándo»."
      },
      {
       "t": "どこ",
       "why": "どこ es «dónde»."
      }
     ]
    },
    {
     "id": "g08209",
     "jp": "三十分{さんじゅっぷん}ぐらい かかります。",
     "es": "Se tarda unos treinta minutos.",
     "esTraps": [
      {
       "es": "Se tarda unas tres horas.",
       "why": "三十分{さんじゅっぷん} son treinta minutos."
      },
      {
       "es": "Faltan treinta minutos exactos.",
       "why": "ぐらい es «más o menos» y かかります, «se tarda»."
      },
      {
       "es": "Cuesta unos treinta yenes.",
       "why": "分{ふん} son minutos, no yenes."
      }
     ]
    }
   ]
  },
  {
   "id": "t08s3",
   "title": "8.3 Situar edificios",
   "theory": "## ¿Dónde está? 〜は どこですか / 〜は どこに ありますか\n> 郵便局{ゆうびんきょく}は どこに ありますか。 | ¿Dónde está la oficina de correos?\n> 銀行{ぎんこう}の となりに あります。 | Está al lado del banco.\n\n## Describir el barrio\n> 駅{えき}の 前{まえ}に 大{おお}きい スーパーが あります。 | Delante de la estación hay un supermercado grande.\n> この 町{まち}に 古{ふる}い お寺{てら}が あります。 | En esta ciudad hay un templo antiguo.\n\n## Los castillos\nUn castillo es **お城{しろ}**, pero en los nombres se lee **〜城{じょう}**: 大阪城{おおさかじょう} (el castillo de Osaka).\n\n## Recordatorio\n- **[lugar]に [edificio]が あります**: presenta algo nuevo\n- **[edificio]は [lugar]に あります**: dice dónde está algo conocido",
   "items": [
    {
     "id": "g08301",
     "jp": "郵便局{ゆうびんきょく}は どこ[に] ありますか。",
     "es": "¿Dónde está la oficina de correos?",
     "blank": [
      {
       "t": "で",
       "why": "Para la ubicación de un edificio se usa に."
      },
      {
       "t": "へ",
       "why": "へ indica dirección de movimiento."
      },
      {
       "t": "を",
       "why": "を marca el objeto."
      }
     ]
    },
    {
     "id": "g08302",
     "jp": "駅{えき}の 前{まえ}に 大{おお}きい スーパーが あります。",
     "es": "Delante de la estación hay un supermercado grande.",
     "esTraps": [
      {
       "es": "Detrás de la estación hay un supermercado grande.",
       "why": "前{まえ} es «delante»."
      },
      {
       "es": "Delante del supermercado hay una estación grande.",
       "why": "Está al revés."
      },
      {
       "es": "Delante de la estación hay un supermercado pequeño.",
       "why": "大{おお}きい es «grande»."
      }
     ]
    },
    {
     "id": "g08303",
     "jp": "この 町{まち}に 古{ふる}い お寺{てら}が あります。",
     "es": "En esta ciudad hay un templo antiguo.",
     "traps": [
      {
       "jp": "この 町{まち}に 古{ふる}い お寺{てら}が います。",
       "why": "Un templo es una cosa: あります."
      },
      {
       "jp": "この 町{まち}に 新{あたら}しい お寺{てら}が あります。",
       "why": "新{あたら}しい es «nuevo»."
      },
      {
       "jp": "この 町{まち}で 古{ふる}い お寺{てら}が あります。",
       "why": "Para la existencia se usa に."
      }
     ]
    },
    {
     "id": "g08304",
     "jp": "図書館{としょかん}は 公園{こうえん}の [となり]に あります。",
     "es": "La biblioteca está al lado del parque.",
     "blank": [
      {
       "t": "となりの",
       "why": "La posición va seguida de に: となりに."
      },
      {
       "t": "中{なか}",
       "why": "中{なか} es «dentro»."
      },
      {
       "t": "上{うえ}",
       "why": "上{うえ} es «encima»."
      }
     ]
    },
    {
     "id": "g08305",
     "jp": "銀行{ぎんこう}は 郵便局{ゆうびんきょく}と 病院{びょういん}の 間{あいだ}に あります。",
     "es": "El banco está entre correos y el hospital.",
     "esTraps": [
      {
       "es": "El banco está delante de correos y del hospital.",
       "why": "間{あいだ} es «entre»."
      },
      {
       "es": "Correos está entre el banco y el hospital.",
       "why": "El tema (は) es el banco."
      },
      {
       "es": "El hospital está entre el banco y correos.",
       "why": "El tema (は) es el banco."
      }
     ]
    }
   ]
  },
  {
   "id": "t08s4",
   "title": "8.4 Razones con から",
   "theory": "## [razón] から、[resultado]\n**から** al final de una frase significa «porque»: la razón va **primero**.\n> 時間{じかん}が ありませんから、タクシーで 行{い}きます。 | Como no tengo tiempo, voy en taxi.\n\nPara responder a **どうして** (¿por qué?), termina la frase con から:\n> どうして 歩{ある}いて 行{い}きますか。 | ¿Por qué vas andando?\n> 近{ちか}いですから。 | Porque está cerca.\n\n## Tres formas de preguntar por qué\n- **どうして**: la normal, vale siempre\n- **なぜ**: más seria, sobre todo por escrito\n- **なんで**: informal, entre amigos\n\n## だから: por eso\nEmpieza una frase nueva con el resultado:\n> 雨{あめ}です。だから、バスで 行{い}きます。 | Llueve. Por eso voy en autobús.\n\nNo lo confundas con **それから** («después»), que ordena acciones y no da razones.",
   "items": [
    {
     "id": "g08401",
     "jp": "時間{じかん}が ありません[から]、タクシーで 行{い}きます。",
     "es": "Como no tengo tiempo, voy en taxi.",
     "blank": [
      {
       "t": "まで",
       "why": "まで es «hasta»."
      },
      {
       "t": "で",
       "why": "で no une dos frases como razón."
      },
      {
       "t": "が",
       "why": "が al final de una frase significa «pero»."
      }
     ]
    },
    {
     "id": "g08402",
     "jp": "近{ちか}いですから。",
     "es": "Porque está cerca.",
     "esTraps": [
      {
       "es": "Desde cerca.",
       "why": "Al final de la frase, から es «porque»."
      },
      {
       "es": "Está lejos.",
       "why": "近{ちか}い es «cerca»."
      },
      {
       "es": "Es cerca, pero…",
       "why": "Eso sería が."
      }
     ]
    },
    {
     "id": "g08403",
     "jp": "どうして 歩{ある}いて 行{い}きますか。",
     "es": "¿Por qué vas andando?",
     "esTraps": [
      {
       "es": "¿Cómo vas?",
       "why": "どうして es «por qué»."
      },
      {
       "es": "¿Adónde vas andando?",
       "why": "«Adónde» sería どこへ."
      },
      {
       "es": "¿Por qué vas en autobús?",
       "why": "歩{ある}いて es a pie."
      }
     ]
    },
    {
     "id": "g08404",
     "jp": "雨{あめ}ですから、バスで 行{い}きましょう。",
     "es": "Como llueve, vamos en autobús.",
     "traps": [
      {
       "jp": "雨{あめ}ですから、歩{ある}いて 行{い}きましょう。",
       "why": "Con lluvia, la frase propone ir en autobús, no andando."
      },
      {
       "jp": "バスで 行{い}きましょうから、雨{あめ}です。",
       "why": "La razón va antes de から."
      },
      {
       "jp": "雨{あめ}ですが、バスで 行{い}きましょう。",
       "why": "が es «pero»."
      }
     ]
    },
    {
     "id": "g08405",
     "jp": "明日{あした} 試験{しけん}が あります。[だから]、今晩{こんばん} 勉強{べんきょう}します。",
     "es": "Mañana tengo un examen. Por eso estudio esta noche.",
     "blank": [
      {
       "t": "それから",
       "why": "それから es «después»: ordena acciones, no da la razón."
      },
      {
       "t": "でも",
       "why": "でも es «pero»."
      },
      {
       "t": "どうして",
       "why": "どうして es «por qué» y sirve para preguntar."
      }
     ]
    }
   ]
  }
 ]
}
