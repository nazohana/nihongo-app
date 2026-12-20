import type { Topic } from '../../lib/types'

// Generado desde content/t23.txt con scripts/build_topics.py
export const t23: Topic = {
 "id": "t23",
 "title": "Causativa y lenguaje honorífico",
 "jp": "しえき・けいご",
 "intro": "Minna 48 a 50. La **causativa** sirve para hacer o dejar que alguien haga algo. El **keigo** (lenguaje honorífico) eleva a la otra persona (尊敬語{そんけいご}) o te rebaja a ti (謙譲語{けんじょうご}).\n\n> 子{こ}どもに 野菜{やさい}を 食{た}べさせます。 | Hago que mi hijo coma verdura.\n> 社長{しゃちょう}は もう お帰{かえ}りに なりました。 | El director ya se ha ido.\n> 私{わたし}が ご案内{あんない}します。 | Yo le acompaño.\n\n## Qué verás\n- Causativa: **〜せます / 〜させます**\n- Respeto: **お〜に なります** y verbos especiales\n- Humildad: **お〜します** y verbos especiales",
 "subtopics": [
  {
   "id": "t23s1",
   "title": "23.1 Causativa",
   "theory": "## Cómo se forma\n- Grupo I: columna «a» + せる: 行{い}く → 行{い}か**せる**, 待{ま}つ → 待{ま}た**せる**\n- Grupo II: + させる: 食{た}べる → 食{た}べ**させる**\n- Grupo III: する → **させる**, 来{く}る → **来{こ}させる**\n\n## Obligar o permitir\n> 子{こ}どもに 野菜{やさい}を 食{た}べさせます。 | Hago que mi hijo coma verdura.\n> 息子{むすこ}を 留学{りゅうがく}させました。 | Dejé que mi hijo estudiara en el extranjero.\n\n## 〜させて いただけませんか: ¿me permitiría…?\n> 少{すこ}し 休{やす}ませて いただけませんか。 | ¿Me permitiría descansar un poco?",
   "items": [
    {
     "id": "g23101",
     "jp": "子{こ}どもに 野菜{やさい}を [食{た}べさせます]。",
     "es": "Hago que mi hijo coma verdura.",
     "blank": [
      {
       "t": "食{た}べられます",
       "why": "Es pasiva o potencial."
      },
      {
       "t": "食{た}べます",
       "why": "Sería «yo como»."
      },
      {
       "t": "食{た}べさます",
       "why": "La causativa de grupo II es させる."
      }
     ]
    },
    {
     "id": "g23102",
     "jp": "少{すこ}し [休{やす}ませて] いただけませんか。",
     "es": "¿Me permitiría descansar un poco?",
     "blank": [
      {
       "t": "休{やす}んで",
       "why": "Sería «¿podría usted descansar?»."
      },
      {
       "t": "休{やす}まれて",
       "why": "Es pasiva."
      },
      {
       "t": "休{やす}めて",
       "why": "Es potencial."
      }
     ]
    },
    {
     "id": "g23103",
     "jp": "部長{ぶちょう}は 部下{ぶか}を 出張{しゅっちょう}させました。",
     "es": "El jefe mandó a su subordinado de viaje de negocios.",
     "esTraps": [
      {
       "es": "El subordinado mandó al jefe de viaje.",
       "why": "部長{ぶちょう}は es quien manda."
      },
      {
       "es": "El jefe se fue de viaje de negocios.",
       "why": "Causativa: hizo que otro fuera."
      },
      {
       "es": "El jefe dejó que su subordinado descansara.",
       "why": "出張{しゅっちょう} es viaje de negocios."
      }
     ]
    },
    {
     "id": "g23104",
     "jp": "母{はは}は 私{わたし}を 買{か}い物{もの}に 行{い}かせました。",
     "es": "Mi madre me mandó a hacer la compra.",
     "traps": [
      {
       "jp": "母{はは}は 私{わたし}を 買{か}い物{もの}に 行{い}きました。",
       "why": "Sin causativa la frase no tiene sentido."
      },
      {
       "jp": "私{わたし}は 母{はは}を 買{か}い物{もの}に 行{い}かせました。",
       "why": "Está al revés: yo mandé a mi madre."
      },
      {
       "jp": "母{はは}は 私{わたし}を 買{か}い物{もの}に 行{い}かれました。",
       "why": "Es pasiva."
      }
     ]
    }
   ]
  },
  {
   "id": "t23s2",
   "title": "23.2 Respeto (尊敬語{そんけいご})",
   "theory": "## Elevar las acciones del otro\n**お + raíz + に なります**:\n> 社長{しゃちょう}は もう お帰{かえ}りに なりました。 | El director ya se ha ido.\n\n## Verbos especiales\n| normal | respeto |\n|---|---|\n| 行{い}く・来{く}る・いる | いらっしゃる |\n| 食{た}べる・飲{の}む | 召{め}し上{あ}がる |\n| 言{い}う | おっしゃる |\n| 見{み}る | ご覧{らん}に なる |\n| する | なさる |\n| 知{し}って いる | ご存{ぞん}じです |\n\n> 何{なに}を 召{め}し上{あ}がりますか。 | ¿Qué va a tomar?",
   "items": [
    {
     "id": "g23201",
     "jp": "社長{しゃちょう}は もう お帰{かえ}り[に] なりました。",
     "es": "El director ya se ha ido.",
     "blank": [
      {
       "t": "を",
       "why": "La estructura es お〜に なります."
      },
      {
       "t": "が",
       "why": "La estructura es お〜に なります."
      },
      {
       "t": "で",
       "why": "La estructura es お〜に なります."
      }
     ]
    },
    {
     "id": "g23202",
     "jp": "何{なに}を [召{め}し上{あ}がります]か。",
     "es": "¿Qué va a tomar?",
     "blank": [
      {
       "t": "いただきます",
       "why": "いただく es humilde (para uno mismo), no para el cliente."
      },
      {
       "t": "申{もう}します",
       "why": "申{もう}す es humilde de «decir»."
      },
      {
       "t": "いらっしゃいます",
       "why": "いらっしゃる es ir/venir/estar."
      }
     ]
    },
    {
     "id": "g23203",
     "jp": "先生{せんせい}は 明日{あした} 大阪{おおさか}へ [いらっしゃいます]。",
     "es": "El profesor va mañana a Osaka.",
     "blank": [
      {
       "t": "まいります",
       "why": "まいる es humilde (para uno mismo)."
      },
      {
       "t": "おります",
       "why": "おる es humilde."
      },
      {
       "t": "召{め}し上{あ}がります",
       "why": "召{め}し上{あ}がる es comer/beber."
      }
     ]
    },
    {
     "id": "g23204",
     "jp": "この 本{ほん}を ご存{ぞん}じですか。",
     "es": "¿Conoce usted este libro?",
     "esTraps": [
      {
       "es": "¿Ha leído este libro?",
       "why": "ご存{ぞん}じ es conocer."
      },
      {
       "es": "Conozco este libro.",
       "why": "Es una pregunta respetuosa al otro."
      },
      {
       "es": "¿Quiere este libro?",
       "why": "ご存{ぞん}じ es conocer."
      }
     ]
    }
   ]
  },
  {
   "id": "t23s3",
   "title": "23.3 Humildad (謙譲語{けんじょうご})",
   "theory": "## Rebajar tus propias acciones\n**お + raíz + します** (o ご + sustantivo + します):\n> 荷物{にもつ}を お持{も}ちします。 | Le llevo el equipaje.\n> 私{わたし}が ご案内{あんない}します。 | Yo le acompaño.\n\n## Verbos especiales\n| normal | humildad |\n|---|---|\n| 行{い}く・来{く}る | まいる |\n| いる | おる |\n| 言{い}う | 申{もう}す |\n| 食{た}べる・もらう | いただく |\n| 見{み}る | 拝見{はいけん}する |\n| する | いたす |\n\n> ミラーと 申{もう}します。 | Me llamo Miller.",
   "items": [
    {
     "id": "g23301",
     "jp": "荷物{にもつ}を [お持{も}ち]します。",
     "es": "Le llevo el equipaje.",
     "blank": [
      {
       "t": "お持{も}って",
       "why": "La estructura es お + raíz + します."
      },
      {
       "t": "持{も}ちお",
       "why": "El prefijo お va delante."
      },
      {
       "t": "お持{も}つ",
       "why": "Se usa la raíz de ます: 持{も}ち."
      }
     ]
    },
    {
     "id": "g23302",
     "jp": "ミラーと [申{もう}します]。",
     "es": "Me llamo Miller.",
     "blank": [
      {
       "t": "おっしゃいます",
       "why": "おっしゃる es respeto, para otros, no para uno mismo."
      },
      {
       "t": "言{い}われます",
       "why": "Es pasiva."
      },
      {
       "t": "いらっしゃいます",
       "why": "いらっしゃる es ir/venir/estar."
      }
     ]
    },
    {
     "id": "g23303",
     "jp": "明日{あした} 三時{さんじ}に [まいります]。",
     "es": "Mañana iré a las tres.",
     "blank": [
      {
       "t": "いらっしゃいます",
       "why": "Para uno mismo se usa la forma humilde まいります."
      },
      {
       "t": "召{め}し上{あ}がります",
       "why": "Es comer/beber."
      },
      {
       "t": "なさいます",
       "why": "なさる es «hacer» (respeto)."
      }
     ]
    },
    {
     "id": "g23304",
     "jp": "資料{しりょう}を 拝見{はいけん}しました。",
     "es": "He visto los documentos.",
     "esTraps": [
      {
       "es": "Usted vio los documentos.",
       "why": "拝見{はいけん} es humilde: lo hice yo."
      },
      {
       "es": "Le enseñé los documentos.",
       "why": "拝見{はいけん}する es ver."
      },
      {
       "es": "He escrito los documentos.",
       "why": "拝見{はいけん}する es ver."
      }
     ]
    }
   ]
  }
 ]
}
