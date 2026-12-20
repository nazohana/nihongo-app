import type { Topic } from '../../lib/types'

// Generado desde content/t16.txt con scripts/build_topics.py
export const t16: Topic = {
 "id": "t16",
 "title": "Hábitos, estados y acciones terminadas",
 "jp": "〜ながら・〜てある",
 "intro": "Minna 28 a 30. Aprendes a hacer dos cosas a la vez, enumerar razones, describir cómo han quedado las cosas y hablar de acciones preparadas o terminadas.\n\n> 音楽{おんがく}を 聞{き}きながら 勉強{べんきょう}します。 | Estudio mientras escucho música.\n> 窓{まど}が 開{あ}いて います。 | La ventana está abierta.\n\n## Qué verás\n- **〜ながら** y **〜し、〜し**\n- **〜て います** (estado) y **〜て あります**\n- **〜て おきます** y **〜て しまいます**",
 "subtopics": [
  {
   "id": "t16s1",
   "title": "16.1 〜ながら y 〜し、〜し",
   "theory": "## 〜ながら: mientras\nRaíz de ます + ながら. La acción principal es la del final.\n> 音楽{おんがく}を 聞{き}きながら 勉強{べんきょう}します。 | Estudio mientras escucho música.\n\n## 〜し、〜し: y además (enumerar razones)\n> この 店{みせ}は 安{やす}いし、おいしいし、よく 来{き}ます。 | Esta tienda es barata, está rica… así que vengo a menudo.",
   "items": [
    {
     "id": "g16101",
     "jp": "音楽{おんがく}を [聞{き}き]ながら 勉強{べんきょう}します。",
     "es": "Estudio mientras escucho música.",
     "blank": [
      {
       "t": "聞{き}く",
       "why": "Delante de ながら va la raíz de ます: 聞{き}き."
      },
      {
       "t": "聞{き}いて",
       "why": "La forma て no va con ながら."
      },
      {
       "t": "聞{き}いた",
       "why": "La forma た no va con ながら."
      }
     ]
    },
    {
     "id": "g16102",
     "jp": "この 店{みせ}は 安{やす}い[し]、おいしいし、よく 来{き}ます。",
     "es": "Esta tienda es barata, está rica… así que vengo a menudo.",
     "blank": [
      {
       "t": "て",
       "why": "し enumera razones; て une de forma neutra."
      },
      {
       "t": "から",
       "why": "から daría una sola razón."
      },
      {
       "t": "が",
       "why": "が es «pero»."
      }
     ]
    },
    {
     "id": "g16103",
     "jp": "歩{ある}きながら 電話{でんわ}しないで ください。",
     "es": "No hable por teléfono mientras camina.",
     "esTraps": [
      {
       "es": "Llame por teléfono mientras camina.",
       "why": "しないで ください es «no haga»."
      },
      {
       "es": "No camine después de llamar.",
       "why": "ながら es «mientras»."
      },
      {
       "es": "No camine mientras habla por teléfono.",
       "why": "La acción prohibida es hablar por teléfono."
      }
     ]
    },
    {
     "id": "g16104",
     "jp": "雨{あめ}も 降{ふ}って いるし、今日{きょう}は 出{で}かけません。",
     "es": "Además, está lloviendo, así que hoy no salgo.",
     "esTraps": [
      {
       "es": "Aunque llueve, hoy salgo.",
       "why": "し da razones para no salir."
      },
      {
       "es": "Hoy no ha llovido, así que no salgo.",
       "why": "降{ふ}って いる es «está lloviendo»."
      },
      {
       "es": "Hoy salgo porque ha parado de llover.",
       "why": "No sale."
      }
     ]
    }
   ]
  },
  {
   "id": "t16s2",
   "title": "16.2 〜て います (estado) y 〜て あります",
   "theory": "## Estado con verbos intransitivos: 〜て います\nDescribe cómo está algo, sin decir quién lo hizo.\n> 窓{まど}が 開{あ}いて います。 | La ventana está abierta.\n> 電気{でんき}が ついて います。 | La luz está encendida.\n\n## Estado intencionado con verbos transitivos: 〜て あります\nAlguien lo dejó así a propósito.\n> 壁{かべ}に カレンダーが 掛{か}けて あります。 | En la pared hay un calendario colgado.\n> ホテルは もう 予約{よやく}して あります。 | El hotel ya está reservado.",
   "items": [
    {
     "id": "g16201",
     "jp": "窓{まど}が [開{あ}いて] います。",
     "es": "La ventana está abierta.",
     "blank": [
      {
       "t": "開{あ}けて",
       "why": "開{あ}ける es transitivo; con が + います se usa el intransitivo 開{あ}く."
      },
      {
       "t": "開{あ}いた",
       "why": "Falta la forma て."
      },
      {
       "t": "開{あ}けた",
       "why": "Falta la forma て y es transitivo."
      }
     ]
    },
    {
     "id": "g16202",
     "jp": "壁{かべ}に カレンダーが 掛{か}けて [あります]。",
     "es": "En la pared hay un calendario colgado.",
     "blank": [
      {
       "t": "います",
       "why": "Con verbos transitivos se usa て あります para un estado intencionado."
      },
      {
       "t": "おきます",
       "why": "て おきます es preparar algo de antemano (acción)."
      },
      {
       "t": "しまいます",
       "why": "て しまいます es terminar o lamentar."
      }
     ]
    },
    {
     "id": "g16203",
     "jp": "ホテルは もう 予約{よやく}して あります。",
     "es": "El hotel ya está reservado.",
     "esTraps": [
      {
       "es": "Voy a reservar el hotel.",
       "why": "て あります es estado ya conseguido."
      },
      {
       "es": "El hotel no está reservado.",
       "why": "Es afirmativo."
      },
      {
       "es": "El hotel está lleno.",
       "why": "予約{よやく} es reserva."
      }
     ]
    },
    {
     "id": "g16204",
     "jp": "電気{でんき}が ついて います。",
     "es": "La luz está encendida.",
     "traps": [
      {
       "jp": "電気{でんき}を ついて います。",
       "why": "つく es intransitivo: va con が."
      },
      {
       "jp": "電気{でんき}が つけて います。",
       "why": "つける es transitivo; con が se usa つく."
      },
      {
       "jp": "電気{でんき}が 消{き}えて います。",
       "why": "消{き}えて います es «está apagada»."
      }
     ]
    }
   ]
  },
  {
   "id": "t16s3",
   "title": "16.3 〜て おきます y 〜て しまいます",
   "theory": "## 〜て おきます: dejar hecho / preparar\n> 旅行{りょこう}の 前{まえ}に 切符{きっぷ}を 買{か}って おきます。 | Antes del viaje compro los billetes (para tenerlos).\n> そのままに して おいて ください。 | Déjelo así, por favor.\n\n## 〜て しまいます\n1. Terminar algo por completo: 宿題{しゅくだい}を やって しまいました (terminé los deberes del todo).\n2. Algo que se lamenta: 財布{さいふ}を なくして しまいました (he perdido la cartera, ¡qué pena!).",
   "items": [
    {
     "id": "g16301",
     "jp": "旅行{りょこう}の 前{まえ}に 切符{きっぷ}を 買{か}って [おきます]。",
     "es": "Antes del viaje compro los billetes.",
     "blank": [
      {
       "t": "あります",
       "why": "て あります describe un estado, no la acción de preparar."
      },
      {
       "t": "います",
       "why": "て います es una acción en curso o un estado."
      },
      {
       "t": "みます",
       "why": "て みます es «probar a hacer»."
      }
     ]
    },
    {
     "id": "g16302",
     "jp": "財布{さいふ}を なくして [しまいました]。",
     "es": "He perdido la cartera (¡qué pena!).",
     "blank": [
      {
       "t": "おきました",
       "why": "て おきます es dejar preparado: no se pierde algo a propósito."
      },
      {
       "t": "ありました",
       "why": "て あります es un estado intencionado."
      },
      {
       "t": "みました",
       "why": "て みます es «probar»."
      }
     ]
    },
    {
     "id": "g16303",
     "jp": "宿題{しゅくだい}は もう やって しまいました。",
     "es": "Ya he terminado los deberes del todo.",
     "esTraps": [
      {
       "es": "Todavía no he hecho los deberes.",
       "why": "もう + しまいました = ya terminado."
      },
      {
       "es": "Voy a hacer los deberes.",
       "why": "Es pasado."
      },
      {
       "es": "He perdido los deberes.",
       "why": "やる es hacer."
      }
     ]
    },
    {
     "id": "g16304",
     "jp": "そのままに して おいて ください。",
     "es": "Déjelo así, por favor.",
     "esTraps": [
      {
       "es": "Ordénelo, por favor.",
       "why": "そのまま es «tal como está»."
      },
      {
       "es": "Déjelo aquí, por favor.",
       "why": "そのまま es «tal como está», no «aquí»."
      },
      {
       "es": "Quítelo, por favor.",
       "why": "Es lo contrario."
      }
     ]
    }
   ]
  }
 ]
}
