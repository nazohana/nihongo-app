import type { Topic } from '../../lib/types'

// Generado desde content/t20.txt con scripts/build_topics.py
export const t20: Topic = {
 "id": "t20",
 "title": "Pasiva y nominalización",
 "jp": "うけみ・〜の",
 "intro": "Minna 37 y 38. Aprendes la voz **pasiva** (cuando algo te ocurre o algo «es hecho») y a convertir acciones en sustantivos con **の**.\n\n> 母{はは}に 叱{しか}られました。 | Mi madre me regañó.\n> 絵{え}を 描{か}くのが 好{す}きです。 | Me gusta dibujar.\n\n## Qué verás\n- Pasiva directa e indirecta\n- Pasiva de hechos (この 寺{てら}は 〜に 建{た}てられました)\n- **〜のが / 〜のを / 〜のは** para nominalizar",
 "subtopics": [
  {
   "id": "t20s1",
   "title": "20.1 La pasiva",
   "theory": "## Cómo se forma\n- Grupo I: columna «a» + れる: 叱{しか}る → 叱{しか}**られる**, 踏{ふ}む → 踏{ふ}**まれる**, 言{い}う → 言{い}**われる**\n- Grupo II: + られる: 褒{ほ}める → 褒{ほ}め**られる**\n- Grupo III: する → **される**, 来{く}る → **来{こ}られる**\n\n## Uso\nEl que **sufre** o recibe la acción es el sujeto; quien la hace va con **に**.\n> 私{わたし}は 先生{せんせい}に 褒{ほ}められました。 | El profesor me elogió.\n> 電車{でんしゃ}で 足{あし}を 踏{ふ}まれました。 | En el tren me pisaron el pie.",
   "items": [
    {
     "id": "g20101",
     "jp": "私{わたし}は 母{はは}に [叱{しか}られました]。",
     "es": "Mi madre me regañó.",
     "blank": [
      {
       "t": "叱{しか}りました",
       "why": "Sería «yo regañé a mi madre»."
      },
      {
       "t": "叱{しか}れました",
       "why": "Es potencial: «pude regañar»."
      },
      {
       "t": "叱{しか}させました",
       "why": "Es causativa."
      }
     ],
     "traps": [
      {
       "jp": "私{わたし}は 母{はは}を 叱{しか}られました。",
       "why": "En pasiva, quien hace la acción va con に."
      },
      {
       "jp": "母{はは}は 私{わたし}に 叱{しか}られました。",
       "why": "Dice que yo regañé a mi madre."
      },
      {
       "jp": "私{わたし}は 母{はは}に 褒{ほ}められました。",
       "why": "褒{ほ}める es elogiar."
      }
     ]
    },
    {
     "id": "g20102",
     "jp": "先生{せんせい}[に] 褒{ほ}められました。",
     "es": "El profesor me elogió.",
     "blank": [
      {
       "t": "を",
       "why": "Quien realiza la acción en la pasiva va con に."
      },
      {
       "t": "が",
       "why": "Quien realiza la acción en la pasiva va con に."
      },
      {
       "t": "で",
       "why": "Quien realiza la acción en la pasiva va con に."
      }
     ]
    },
    {
     "id": "g20103",
     "jp": "電車{でんしゃ}で 足{あし}を 踏{ふ}まれました。",
     "es": "En el tren me pisaron el pie.",
     "esTraps": [
      {
       "es": "En el tren pisé un pie.",
       "why": "La pasiva indica que me lo hicieron a mí."
      },
      {
       "es": "En el tren me dolía el pie.",
       "why": "踏{ふ}む es pisar."
      },
      {
       "es": "En el tren me robaron.",
       "why": "足{あし}を 踏{ふ}まれる es que te pisen."
      }
     ]
    },
    {
     "id": "g20104",
     "jp": "雨{あめ}に 降{ふ}られました。",
     "es": "Me pilló la lluvia.",
     "esTraps": [
      {
       "es": "Hizo buen tiempo.",
       "why": "Pasiva de molestia: la lluvia me afectó."
      },
      {
       "es": "Paró de llover.",
       "why": "Se refiere a que me mojé."
      },
      {
       "es": "Llovió y me alegré.",
       "why": "Es una pasiva de molestia."
      }
     ]
    }
   ]
  },
  {
   "id": "t20s2",
   "title": "20.2 Pasiva de hechos",
   "theory": "## Cosas que «son hechas»\nPara hechos históricos, productos o eventos, sin protagonista claro:\n> この お寺{てら}は 八百年{はっぴゃくねん} 前{まえ}に 建{た}てられました。 | Este templo se construyó hace 800 años.\n> この 車{くるま}は 日本{にほん}で 作{つく}られて います。 | Este coche se fabrica en Japón.\n\nEl autor de obras se marca con **によって**:\n> 「源氏物語{げんじものがたり}」は 紫式部{むらさきしきぶ}によって 書{か}かれました。 | La Historia de Genji fue escrita por Murasaki Shikibu.",
   "items": [
    {
     "id": "g20201",
     "jp": "この お寺{てら}は 八百年{はっぴゃくねん} 前{まえ}に [建{た}てられました]。",
     "es": "Este templo se construyó hace 800 años.",
     "blank": [
      {
       "t": "建{た}てました",
       "why": "Sin pasiva faltaría el sujeto que construyó."
      },
      {
       "t": "建{た}てさせました",
       "why": "Es causativa."
      },
      {
       "t": "建{た}てれました",
       "why": "La pasiva de 建{た}てる es 建{た}てられる."
      }
     ]
    },
    {
     "id": "g20202",
     "jp": "この 小説{しょうせつ}は 夏目漱石{なつめそうせき}[によって] 書{か}かれました。",
     "es": "Esta novela fue escrita por Natsume Soseki.",
     "blank": [
      {
       "t": "で",
       "why": "El autor de una obra en pasiva se marca con によって."
      },
      {
       "t": "から",
       "why": "から no marca el autor."
      },
      {
       "t": "を",
       "why": "を no marca el autor."
      }
     ]
    },
    {
     "id": "g20203",
     "jp": "この 車{くるま}は 日本{にほん}で 作{つく}られて います。",
     "es": "Este coche se fabrica en Japón.",
     "esTraps": [
      {
       "es": "Este coche lo compré en Japón.",
       "why": "作{つく}られる es ser fabricado."
      },
      {
       "es": "Este coche se vende en Japón.",
       "why": "作{つく}る es fabricar."
      },
      {
       "es": "Este coche se fabricó en España.",
       "why": "日本{にほん} es Japón."
      }
     ]
    },
    {
     "id": "g20204",
     "jp": "オリンピックは 四年{よねん}に 一度{いちど} 開{ひら}かれます。",
     "es": "Los Juegos Olímpicos se celebran cada cuatro años.",
     "esTraps": [
      {
       "es": "Los Juegos Olímpicos se celebraron hace cuatro años.",
       "why": "Es presente habitual."
      },
      {
       "es": "Los Juegos Olímpicos se celebran cada año.",
       "why": "四年{よねん}に 一度{いちど} = cada cuatro años."
      },
      {
       "es": "Fui a los Juegos Olímpicos cuatro veces.",
       "why": "Es pasiva de hecho."
      }
     ]
    }
   ]
  },
  {
   "id": "t20s3",
   "title": "20.3 Nominalizar con の",
   "theory": "## [forma simple] の + partícula\n**の** convierte una acción en sustantivo:\n> 絵{え}を 描{か}くのが 好{す}きです。 | Me gusta dibujar.\n> 宿題{しゅくだい}を 出{だ}すのを 忘{わす}れました。 | Olvidé entregar los deberes.\n> 日本語{にほんご}を 話{はな}すのは 難{むずか}しいです。 | Hablar japonés es difícil.\n\nCon verbos de percepción (見{み}る, 聞{き}く) se usa の, no こと:\n> 子{こ}どもが 歌{うた}うのを 聞{き}きました。 | Oí a los niños cantar.",
   "items": [
    {
     "id": "g20301",
     "jp": "絵{え}を 描{か}く[の]が 好{す}きです。",
     "es": "Me gusta dibujar.",
     "blank": [
      {
       "t": "ところ",
       "why": "ところ significa «lugar» o «momento»; para nominalizar la acción se usa の."
      },
      {
       "t": "もの",
       "why": "もの se refiere a cosas, no a acciones."
      },
      {
       "t": "を",
       "why": "Falta nominalizar con の."
      }
     ]
    },
    {
     "id": "g20302",
     "jp": "宿題{しゅくだい}を 出{だ}すのを [忘{わす}れました]。",
     "es": "Olvidé entregar los deberes.",
     "blank": [
      {
       "t": "忘{わす}れます",
       "why": "Está en presente."
      },
      {
       "t": "覚{おぼ}えました",
       "why": "覚{おぼ}えました es recordar."
      },
      {
       "t": "出{で}ました",
       "why": "出{で}る es salir."
      }
     ]
    },
    {
     "id": "g20303",
     "jp": "日本語{にほんご}を 話{はな}すのは 難{むずか}しいです。",
     "es": "Hablar japonés es difícil.",
     "esTraps": [
      {
       "es": "Hablo japonés difícil.",
       "why": "のは convierte la acción en el tema."
      },
      {
       "es": "El japonés es fácil.",
       "why": "難{むずか}しい es difícil."
      },
      {
       "es": "Hablar japonés es divertido.",
       "why": "難{むずか}しい es difícil."
      }
     ]
    },
    {
     "id": "g20304",
     "jp": "子{こ}どもが 歌{うた}うのを 聞{き}きました。",
     "es": "Oí a los niños cantar.",
     "traps": [
      {
       "jp": "子{こ}どもが 歌{うた}うことを 聞{き}きました。",
       "why": "Con verbos de percepción se usa の."
      },
      {
       "jp": "子{こ}どもが 歌{うた}うのを 見{み}ました。",
       "why": "見{み}ました es «vi»."
      },
      {
       "jp": "子{こ}どもが 歌{うた}うのが 聞{き}きました。",
       "why": "El objeto de 聞{き}く va con を."
      }
     ]
    }
   ]
  }
 ]
}
