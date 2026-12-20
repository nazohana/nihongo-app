import type { Topic } from '../../lib/types'

// Generado desde content/t19.txt con scripts/build_topics.py
export const t19: Topic = {
 "id": "t19",
 "title": "Condiciones y objetivos",
 "jp": "〜ば・〜ように",
 "intro": "Minna 35 y 36. Aprendes el condicional **〜ば** y a expresar objetivos y cambios graduales con **〜ように**.\n\n> 春{はる}に なれば、桜{さくら}が 咲{さ}きます。 | Cuando llega la primavera, florecen los cerezos.\n> 毎日{まいにち} 練習{れんしゅう}して、泳{およ}げるように なりました。 | Practicando cada día, he llegado a saber nadar.\n\n## Qué verás\n- Condicional **〜ば** y **〜なら**\n- **〜ように** (para que)\n- **〜ように なります / 〜ように して います**",
 "subtopics": [
  {
   "id": "t19s1",
   "title": "19.1 Condicional ば y なら",
   "theory": "## Cómo se forma 〜ば\n- Verbos: columna «e» + ば: 行{い}く → 行{い}**けば**, 食{た}べる → 食{た}べ**れば**, する → **すれば**, 来{く}る → **来{く}れば**\n- Adjetivos い: い → **ければ**: 安{やす}い → 安{やす}**ければ**\n- Adjetivos な / sustantivos: **なら**: 暇{ひま}**なら**\n\n> 安{やす}ければ、買{か}います。 | Si es barato, lo compro.\n> 暇{ひま}なら、手伝{てつだ}って ください。 | Si estás libre, ayúdame.\n\n## なら: si es así… (respuesta a lo que dice el otro)\n> 京都{きょうと}へ 行{い}くなら、金閣寺{きんかくじ}が いいですよ。 | Si vas a Kioto, te recomiendo el Kinkakuji.",
   "items": [
    {
     "id": "g19101",
     "jp": "安{やす}[ければ]、買{か}います。",
     "es": "Si es barato, lo compro.",
     "blank": [
      {
       "t": "いれば",
       "why": "Los adjetivos い: い → ければ."
      },
      {
       "t": "いなら",
       "why": "Con adjetivos い se usa ければ."
      },
      {
       "t": "くて",
       "why": "La forma て no es condicional."
      }
     ]
    },
    {
     "id": "g19102",
     "jp": "春{はる}に [なれば]、桜{さくら}が 咲{さ}きます。",
     "es": "Cuando llega la primavera, florecen los cerezos.",
     "blank": [
      {
       "t": "なるば",
       "why": "Grupo I: る → れば."
      },
      {
       "t": "なりば",
       "why": "Grupo I: る → れば."
      },
      {
       "t": "なって",
       "why": "La forma て no es condicional."
      }
     ]
    },
    {
     "id": "g19103",
     "jp": "暇{ひま}[なら]、手伝{てつだ}って ください。",
     "es": "Si estás libre, ayúdame.",
     "blank": [
      {
       "t": "ければ",
       "why": "暇{ひま} es adjetivo な: なら."
      },
      {
       "t": "れば",
       "why": "Con adjetivos な se usa なら."
      },
      {
       "t": "でば",
       "why": "No existe; se usa なら."
      }
     ]
    },
    {
     "id": "g19104",
     "jp": "京都{きょうと}へ 行{い}くなら、金閣寺{きんかくじ}が いいですよ。",
     "es": "Si vas a Kioto, te recomiendo el Kinkakuji.",
     "esTraps": [
      {
       "es": "Cuando fui a Kioto, vi el Kinkakuji.",
       "why": "なら da un consejo a partir de lo que dice el otro."
      },
      {
       "es": "Si no vas a Kioto, ve al Kinkakuji.",
       "why": "No hay negación."
      },
      {
       "es": "Fui a Kioto porque me gusta el Kinkakuji.",
       "why": "Es una recomendación."
      }
     ]
    }
   ]
  },
  {
   "id": "t19s2",
   "title": "19.2 〜ように: para que",
   "theory": "## [forma de diccionario / ない] ように\nObjetivo que no depende del todo de la voluntad (suele ir con potenciales o verbos no intencionales):\n> よく 見{み}えるように、前{まえ}に 座{すわ}ります。 | Me siento delante para ver bien.\n> 忘{わす}れないように、メモします。 | Lo apunto para no olvidarlo.\n\nCompáralo con **ために** (finalidad con verbos de voluntad): 日本{にほん}で 働{はたら}く ために、勉強{べんきょう}します.",
   "items": [
    {
     "id": "g19201",
     "jp": "忘{わす}れ[ない]ように、メモします。",
     "es": "Lo apunto para no olvidarlo.",
     "blank": [
      {
       "t": "る",
       "why": "Sería «para olvidarlo»."
      },
      {
       "t": "て",
       "why": "La forma て no va con ように."
      },
      {
       "t": "た",
       "why": "La forma た no va con ように."
      }
     ]
    },
    {
     "id": "g19202",
     "jp": "よく [見{み}える]ように、前{まえ}に 座{すわ}ります。",
     "es": "Me siento delante para ver bien.",
     "blank": [
      {
       "t": "見{み}る",
       "why": "Con ように se prefieren verbos no intencionales: 見{み}える."
      },
      {
       "t": "見{み}て",
       "why": "La forma て no va con ように."
      },
      {
       "t": "見{み}ます",
       "why": "Delante de ように va la forma simple."
      }
     ]
    },
    {
     "id": "g19203",
     "jp": "風邪{かぜ}を 引{ひ}かないように、気{き}を つけて ください。",
     "es": "Ten cuidado para no resfriarte.",
     "esTraps": [
      {
       "es": "Ten cuidado porque te has resfriado.",
       "why": "ように es «para que»."
      },
      {
       "es": "Resfríate con cuidado.",
       "why": "Es para no resfriarse."
      },
      {
       "es": "Ten cuidado para no caerte.",
       "why": "風邪{かぜ} es resfriado."
      }
     ]
    },
    {
     "id": "g19204",
     "jp": "日本{にほん}で 働{はたら}く ために、日本語{にほんご}を 勉強{べんきょう}して います。",
     "es": "Estudio japonés para trabajar en Japón.",
     "traps": [
      {
       "jp": "日本{にほん}で 働{はたら}くように、日本語{にほんご}を 勉強{べんきょう}して います。",
       "why": "Con un objetivo voluntario (trabajar) se usa ために."
      },
      {
       "jp": "日本{にほん}で 働{はたら}いて ために、日本語{にほんご}を 勉強{べんきょう}して います。",
       "why": "Delante de ために va la forma de diccionario."
      },
      {
       "jp": "日本{にほん}で 働{はたら}く ために、英語{えいご}を 勉強{べんきょう}して います。",
       "why": "英語{えいご} es inglés."
      }
     ]
    }
   ]
  },
  {
   "id": "t19s3",
   "title": "19.3 〜ように なります / 〜ように して います",
   "theory": "## 〜ように なりました: llegar a (poder) hacer\nCambio gradual de capacidad o costumbre:\n> 泳{およ}げるように なりました。 | He llegado a saber nadar.\n> 野菜{やさい}を 食{た}べるように なりました。 | He empezado a comer verdura.\n\n## 〜ように して います: procurar\n> 毎日{まいにち} 歩{ある}くように して います。 | Procuro andar todos los días.",
   "items": [
    {
     "id": "g19301",
     "jp": "泳{およ}げるように [なりました]。",
     "es": "He llegado a saber nadar.",
     "blank": [
      {
       "t": "しました",
       "why": "ように しました es «procuré»; un cambio de capacidad usa なりました."
      },
      {
       "t": "ありました",
       "why": "No es la estructura correcta."
      },
      {
       "t": "いました",
       "why": "No es la estructura correcta."
      }
     ]
    },
    {
     "id": "g19302",
     "jp": "毎日{まいにち} 歩{ある}くように [して います]。",
     "es": "Procuro andar todos los días.",
     "blank": [
      {
       "t": "なって います",
       "why": "ように なって います indica un cambio; «procurar» es ように して います."
      },
      {
       "t": "あります",
       "why": "No es la estructura correcta."
      },
      {
       "t": "しまいます",
       "why": "て しまいます es otra estructura."
      }
     ]
    },
    {
     "id": "g19303",
     "jp": "漢字{かんじ}が 読{よ}めるように なりました。",
     "es": "He llegado a poder leer kanji.",
     "esTraps": [
      {
       "es": "Leo kanji para aprender.",
       "why": "ように なりました es un cambio de capacidad."
      },
      {
       "es": "Procuro leer kanji.",
       "why": "Eso sería ように して います."
      },
      {
       "es": "Ya no puedo leer kanji.",
       "why": "Es un progreso."
      }
     ]
    },
    {
     "id": "g19304",
     "jp": "甘{あま}い 物{もの}を 食{た}べないように して います。",
     "es": "Procuro no comer dulces.",
     "esTraps": [
      {
       "es": "He dejado de poder comer dulces.",
       "why": "して います es procurar."
      },
      {
       "es": "Procuro comer dulces.",
       "why": "ない: procuro NO comer."
      },
      {
       "es": "Como dulces para no engordar.",
       "why": "No hay finalidad."
      }
     ]
    }
   ]
  }
 ]
}
