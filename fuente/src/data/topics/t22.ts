import type { Topic } from '../../lib/types'

// Generado desde content/t22.txt con scripts/build_topics.py
export const t22: Topic = {
 "id": "t22",
 "title": "Dar y recibir con respeto",
 "jp": "いただきます・くださいます",
 "intro": "Minna 41. Los verbos de dar y recibir cambian según la **jerarquía** entre las personas. Aprendes las formas respetuosas y humildes para hacer y recibir favores.\n\n> 先生{せんせい}に 本{ほん}を いただきました。 | El profesor me dio un libro (recibí, humilde).\n> 社長{しゃちょう}が 地図{ちず}を かいて くださいました。 | El director me dibujó un mapa.\n\n## Qué verás\n- **いただきます / くださいます / やります**\n- **〜て いただきます / 〜て くださいます / 〜て やります**\n- **〜て くださいませんか**",
 "subtopics": [
  {
   "id": "t22s1",
   "title": "22.1 いただきます・くださいます・やります",
   "theory": "| neutro | hacia arriba (respeto) | hacia abajo |\n|---|---|---|\n| もらいます | **いただきます** (recibo de un superior) | — |\n| くれます | **くださいます** (un superior me da) | — |\n| あげます | さしあげます | **やります** (a animales, plantas, menores) |\n\n> 先生{せんせい}に 本{ほん}を いただきました。 | El profesor me dio un libro.\n> 部長{ぶちょう}が お土産{みやげ}を くださいました。 | El jefe me dio un recuerdo.\n> 毎朝{まいあさ} 花{はな}に 水{みず}を やります。 | Cada mañana riego las flores.",
   "items": [
    {
     "id": "g22101",
     "jp": "先生{せんせい}に 本{ほん}を [いただきました]。",
     "es": "El profesor me dio un libro.",
     "blank": [
      {
       "t": "あげました",
       "why": "あげました sería «yo le di un libro al profesor»."
      },
      {
       "t": "くださいました",
       "why": "くださいます lleva al superior como sujeto (が), no con に."
      },
      {
       "t": "やりました",
       "why": "やります es dar a inferiores."
      }
     ]
    },
    {
     "id": "g22102",
     "jp": "部長{ぶちょう}が お土産{みやげ}を [くださいました]。",
     "es": "El jefe me dio un recuerdo.",
     "blank": [
      {
       "t": "いただきました",
       "why": "Con el superior como sujeto (が) se usa くださいました."
      },
      {
       "t": "やりました",
       "why": "やります es dar a inferiores."
      },
      {
       "t": "さしあげました",
       "why": "さしあげます es dar yo a un superior."
      }
     ]
    },
    {
     "id": "g22103",
     "jp": "毎朝{まいあさ} 花{はな}に 水{みず}を [やります]。",
     "es": "Cada mañana riego las flores.",
     "blank": [
      {
       "t": "くださいます",
       "why": "くださいます es un superior dándome algo."
      },
      {
       "t": "いただきます",
       "why": "いただきます es recibir de un superior."
      },
      {
       "t": "くれます",
       "why": "くれます es alguien que me da a mí."
      }
     ]
    },
    {
     "id": "g22104",
     "jp": "犬{いぬ}に えさを やりました。",
     "es": "Le di de comer al perro.",
     "esTraps": [
      {
       "es": "El perro me dio comida.",
       "why": "やります: yo doy a un animal."
      },
      {
       "es": "Compré comida para el perro.",
       "why": "やる es dar."
      },
      {
       "es": "Le di de comer al gato.",
       "why": "犬{いぬ} es perro."
      }
     ]
    }
   ]
  },
  {
   "id": "t22s2",
   "title": "22.2 Favores con respeto",
   "theory": "## Con la forma て\n- 〜て いただきます: un superior me hace un favor (yo como sujeto)\n- 〜て くださいます: un superior me hace un favor (él como sujeto)\n- 〜て やります: hago algo por un inferior\n\n> 先生{せんせい}に 作文{さくぶん}を 直{なお}して いただきました。 | El profesor me corrigió la redacción.\n> 社長{しゃちょう}が 地図{ちず}を かいて くださいました。 | El director me dibujó un mapa.\n> 弟{おとうと}に 本{ほん}を 読{よ}んで やりました。 | Le leí un libro a mi hermano pequeño.\n\n## 〜て くださいませんか\nPetición muy cortés:\n> 駅{えき}への 行{い}き方{かた}を 教{おし}えて くださいませんか。 | ¿Podría indicarme cómo ir a la estación?",
   "items": [
    {
     "id": "g22201",
     "jp": "先生{せんせい}に 作文{さくぶん}を 直{なお}して [いただきました]。",
     "es": "El profesor me corrigió la redacción.",
     "blank": [
      {
       "t": "くださいました",
       "why": "Con el profesor marcado con に (yo como sujeto) se usa いただきました."
      },
      {
       "t": "やりました",
       "why": "やります es hacia inferiores."
      },
      {
       "t": "あげました",
       "why": "Sería yo haciendo el favor."
      }
     ]
    },
    {
     "id": "g22202",
     "jp": "社長{しゃちょう}が 地図{ちず}を かいて [くださいました]。",
     "es": "El director me dibujó un mapa.",
     "blank": [
      {
       "t": "いただきました",
       "why": "Con el superior como sujeto (が) se usa くださいました."
      },
      {
       "t": "やりました",
       "why": "やります es hacia inferiores."
      },
      {
       "t": "もらいました",
       "why": "もらいました lleva al receptor como sujeto."
      }
     ]
    },
    {
     "id": "g22203",
     "jp": "弟{おとうと}に 本{ほん}を 読{よ}んで やりました。",
     "es": "Le leí un libro a mi hermano pequeño.",
     "esTraps": [
      {
       "es": "Mi hermano me leyó un libro.",
       "why": "て やりました: yo hago el favor."
      },
      {
       "es": "Le di un libro a mi hermano.",
       "why": "読{よ}んで やる es leer para él."
      },
      {
       "es": "Le leí un libro a mi hermano mayor.",
       "why": "弟{おとうと} es hermano menor."
      }
     ]
    },
    {
     "id": "g22204",
     "jp": "駅{えき}への 行{い}き方{かた}を 教{おし}えて くださいませんか。",
     "es": "¿Podría indicarme cómo ir a la estación?",
     "traps": [
      {
       "jp": "駅{えき}への 行{い}き方{かた}を 教{おし}えて やりませんか。",
       "why": "やります es hacia inferiores: no sirve para pedir."
      },
      {
       "jp": "駅{えき}への 行{い}き方{かた}を 教{おし}えて いただきましたか。",
       "why": "Es una pregunta en pasado."
      },
      {
       "jp": "駅{えき}への 帰{かえ}り方{かた}を 教{おし}えて くださいませんか。",
       "why": "帰{かえ}り方{かた} es «cómo volver»."
      }
     ]
    }
   ]
  }
 ]
}
