// Generado por scripts/vinetas.py: no editar a mano.
export interface MangaPanel { id: string; /** Obligatorio en las de otros autores. Sale en los términos (components/Terms.tsx), no en el ejercicio */ credit?: string; who: string; alt: string; jp: string; es: string; wrong: { es: string; why: string }[]; note: string; words: { jp: string; es: string }[] }

export const MANGA: MangaPanel[] = [
 {
  "id": "01",
  "credit": "Pepper&Carrot, episodio 3, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper, una joven bruja, tiende una bolsa al tendero",
  "jp": "店主{てんしゅ}さん、おはようございます。星{ほし}かぼちゃを 8個{はちこ} お願{ねが}いできますか？",
  "es": "Buenos días, señor. ¿Me pone 8 calabazas estrella?",
  "wrong": [
   {
    "es": "Buenas noches, señor. ¿Me pone 8 calabazas estrella?",
    "why": "おはようございます es «buenos días»; «buenas noches» al llegar es こんばんは."
   },
   {
    "es": "Buenos días, señor. ¿Me pone 4 calabazas estrella?",
    "why": "8個 (はちこ) son ocho; cuatro sería 4個 (よんこ)."
   },
   {
    "es": "Buenos días, señor. ¿Cuánto cuestan las 8 calabazas estrella?",
    "why": "お願いできますか sirve para pedir algo; el precio se pregunta con いくらですか."
   }
  ],
  "note": "〜個 (こ) cuenta objetos pequeños, y お願いできますか es una forma educada de pedir.",
  "words": [
   {
    "jp": "かぼちゃ",
    "es": "calabaza"
   },
   {
    "jp": "お願{ねが}いします",
    "es": "pedir; por favor"
   }
  ]
 },
 {
  "id": "02",
  "credit": "Pepper&Carrot, episodio 3, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "el tendero",
  "alt": "Unas manos sostienen una bolsa llena de calabazas",
  "jp": "はい どうぞ、60{ろくじゅう}Koに なります。",
  "es": "Aquí tiene, son 60 Ko.",
  "wrong": [
   {
    "es": "Lo siento, no me quedan.",
    "why": "はい どうぞ se dice al entregar algo: sí quedan."
   },
   {
    "es": "Aquí tiene, son 16 Ko.",
    "why": "60 es ろくじゅう; 16 sería じゅうろく."
   },
   {
    "es": "Gracias, vuelva mañana.",
    "why": "No dice ありがとう ni あした."
   }
  ],
  "note": "どうぞ acompaña al gesto de dar algo, y 〜になります es la forma en que un dependiente dice el precio.",
  "words": [
   {
    "jp": "どうぞ",
    "es": "aquí tiene; adelante"
   }
  ]
 },
 {
  "id": "03",
  "credit": "Pepper&Carrot, episodio 3, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper, apurada, habla con el tendero en su puesto de verduras",
  "jp": "ごめんなさい、4個{よんこ}だけで いいです…",
  "es": "Lo siento, con solo 4 me vale…",
  "wrong": [
   {
    "es": "Lo siento, quiero 4 más…",
    "why": "だけ es «solo»; «4 más» sería あと4個 o もう4個."
   },
   {
    "es": "Gracias, estas 4 están muy buenas…",
    "why": "ごめんなさい es una disculpa, y いいです aquí significa «está bien así»."
   },
   {
    "es": "Lo siento, solo tengo 14…",
    "why": "4個 (よんこ) son cuatro."
   }
  ],
  "note": "〜だけで いいです = «con solo… es suficiente».",
  "words": [
   {
    "jp": "ごめんなさい",
    "es": "lo siento"
   },
   {
    "jp": "だけ",
    "es": "solo, solamente"
   }
  ]
 },
 {
  "id": "04",
  "credit": "Pepper&Carrot, episodio 3, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "la bruja pelirroja",
  "alt": "Saffron, una bruja pelirroja, sonríe con malicia",
  "jp": "あなたは 明日{あした}の 魔法薬{まほうやく}コンテストの 材料{ざいりょう}を 集{あつ}めてる、そうでしょう？",
  "es": "Estás reuniendo ingredientes para el concurso de pociones de mañana, ¿verdad?",
  "wrong": [
   {
    "es": "Ayer reuniste ingredientes para el concurso de pociones, ¿verdad?",
    "why": "明日 (あした) es mañana, y 集めてる es una acción en curso."
   },
   {
    "es": "Vas a ganar el concurso de pociones de mañana, ¿verdad?",
    "why": "集める es «reunir», no «ganar» (優勝する)."
   },
   {
    "es": "¿Me das tus ingredientes para el concurso de mañana?",
    "why": "そうでしょう？ busca confirmación: «¿a que sí?». No pide nada."
   }
  ],
  "note": "集めてる es la forma hablada de 集めている: «estar reuniendo».",
  "words": [
   {
    "jp": "材料{ざいりょう}",
    "es": "ingredientes, material"
   },
   {
    "jp": "集{あつ}めます",
    "es": "reunir, juntar"
   }
  ]
 },
 {
  "id": "05",
  "credit": "Pepper&Carrot, episodio 3, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Carrot, el gato, se hace el dormido",
  "jp": "キャロット！ 準備{じゅんび}して、一緒{いっしょ}に 材料集{ざいりょうあつ}めに 行{い}くんだから。",
  "es": "¡Carrot! Prepárate, que vamos juntos a buscar ingredientes.",
  "wrong": [
   {
    "es": "¡Carrot! Quédate en casa, que voy sola a por ingredientes.",
    "why": "一緒に es «juntos»."
   },
   {
    "es": "¡Carrot! Despierta, que ya hemos reunido los ingredientes.",
    "why": "集めに行く es «ir a reunir»: todavía no lo han hecho."
   },
   {
    "es": "¡Carrot! Prepara la comida, que tengo hambre.",
    "why": "準備して es «prepárate»; no habla de comer."
   }
  ],
  "note": "Raíz del verbo + に 行く = «ir a hacer algo».",
  "words": [
   {
    "jp": "準備{じゅんび}します",
    "es": "preparar(se)"
   },
   {
    "jp": "一緒{いっしょ}に",
    "es": "juntos"
   }
  ]
 },
 {
  "id": "06",
  "credit": "Pepper&Carrot, episodio 3, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper bebe de una taza en un sillón",
  "jp": "今{いま}までで、最高{さいこう}の コーヒー！",
  "es": "¡El mejor café de mi vida!",
  "wrong": [
   {
    "es": "¡Ahora quiero un café!",
    "why": "No aparece ほしい ni 〜たい: está valorando el que bebe."
   },
   {
    "es": "¡El café de hoy está muy caliente!",
    "why": "最高 es «lo mejor»; caliente es 熱い."
   },
   {
    "es": "¡Otra vez café, qué horror!",
    "why": "最高 es muy positivo; lo contrario es 最低."
   }
  ],
  "note": "今までで = «de todos hasta ahora»; 最高の + nombre = «el mejor…».",
  "words": [
   {
    "jp": "最高{さいこう}",
    "es": "lo mejor, genial"
   },
   {
    "jp": "コーヒー",
    "es": "café"
   }
  ]
 },
 {
  "id": "07",
  "credit": "Pepper&Carrot, episodio 4, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper busca debajo de la cama",
  "jp": "珍{めずら}しい！ ベッドの 下{した}に いないなんて？",
  "es": "¡Qué raro! ¿No está debajo de la cama?",
  "wrong": [
   {
    "es": "¡Qué raro! ¿No está encima de la cama?",
    "why": "下 (した) es «debajo»; «encima» es 上 (うえ)."
   },
   {
    "es": "¡Qué sucio! ¿Cuándo limpié debajo de la cama?",
    "why": "珍しい es «raro, poco común»; sucio es 汚い."
   },
   {
    "es": "¡Qué bien! Estaba debajo de la cama.",
    "why": "いない es «no está»."
   }
  ],
  "note": "いる / いない se usa con seres vivos. 〜なんて añade sorpresa.",
  "words": [
   {
    "jp": "珍{めずら}しい",
    "es": "raro, poco común"
   },
   {
    "jp": "下{した}",
    "es": "debajo"
   }
  ]
 },
 {
  "id": "08",
  "credit": "Pepper&Carrot, episodio 4, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper presenta al gato una poción azul",
  "jp": "さて、私{わたし}の 最新{さいしん}の 傑作{けっさく}を お見{み}せしましょう。天才{てんさい}の 魔法薬{まほうやく}です！",
  "es": "Bueno, voy a enseñarte mi última obra maestra. ¡La poción del genio!",
  "wrong": [
   {
    "es": "Bueno, enséñame tu última obra maestra. ¡La poción del genio!",
    "why": "お見せしましょう es ella quien ofrece enseñar, y es 私の: suya."
   },
   {
    "es": "Bueno, bébete mi última obra maestra. ¡La poción del sueño!",
    "why": "見せる es «enseñar», no «beber», y 天才 es «genio»."
   },
   {
    "es": "Bueno, he perdido mi última obra maestra. ¡La poción del genio!",
    "why": "見せる es «enseñar»; «perder» es なくす."
   }
  ],
  "note": "お + raíz + します es una forma humilde: «voy a enseñarle».",
  "words": [
   {
    "jp": "見{み}せます",
    "es": "enseñar, mostrar"
   },
   {
    "jp": "天才{てんさい}",
    "es": "genio"
   }
  ]
 },
 {
  "id": "09",
  "credit": "Pepper&Carrot, episodio 4, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "El gato escribe en una pizarra y Pepper se lleva las manos a la cabeza",
  "jp": "字{じ}を… 書{か}けるの？",
  "es": "¿Sabes… escribir?",
  "wrong": [
   {
    "es": "¿Quieres… escribir?",
    "why": "«Querer escribir» sería 書きたい."
   },
   {
    "es": "¿Has escrito… tú esto?",
    "why": "«Has escrito» sería 書いた."
   },
   {
    "es": "¿Sabes… leer?",
    "why": "書く es «escribir»; leer es 読む."
   }
  ],
  "note": "書ける es la forma potencial de 書く: «poder / saber escribir».",
  "words": [
   {
    "jp": "字{じ}",
    "es": "letra, escritura"
   },
   {
    "jp": "書{か}きます",
    "es": "escribir"
   }
  ]
 },
 {
  "id": "10",
  "credit": "Pepper&Carrot, episodio 4, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper protesta ante una pizarra donde pone E=MC²",
  "jp": "本当{ほんとう}に 全然{ぜんぜん} これが 何{なん}なのか 意味{いみ}が わからない！",
  "es": "¡De verdad que no entiendo nada de lo que es esto!",
  "wrong": [
   {
    "es": "¡De verdad que ahora lo entiendo todo!",
    "why": "わからない es negativo, y 全然 refuerza la negación: «nada»."
   },
   {
    "es": "¡De verdad que no quiero hacer esto!",
    "why": "わからない es «no entender», no «no querer»."
   },
   {
    "es": "¿De verdad has entendido lo que es esto?",
    "why": "Habla de sí misma y en negativo."
   }
  ],
  "note": "全然 + negativo = «nada en absoluto».",
  "words": [
   {
    "jp": "意味{いみ}",
    "es": "significado"
   },
   {
    "jp": "全然{ぜんぜん}",
    "es": "(no) en absoluto"
   }
  ]
 },
 {
  "id": "11",
  "credit": "Pepper&Carrot, episodio 4, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Es de noche; las hormigas piensan en fórmulas junto a la poción derramada",
  "jp": "おやすみなさい、キャロット。",
  "es": "Buenas noches, Carrot.",
  "wrong": [
   {
    "es": "Buenos días, Carrot.",
    "why": "«Buenos días» es おはようございます."
   },
   {
    "es": "Bienvenido a casa, Carrot.",
    "why": "«Bienvenido a casa» es おかえりなさい."
   },
   {
    "es": "Hasta mañana en el concurso, Carrot.",
    "why": "No nombra ni あした ni el concurso."
   }
  ],
  "note": "おやすみなさい se dice al ir a dormir; こんばんは es el saludo al encontrarse.",
  "words": [
   {
    "jp": "おやすみなさい",
    "es": "buenas noches (al acostarse)"
   }
  ]
 },
 {
  "id": "12",
  "credit": "Pepper&Carrot, episodio 7, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper sonríe al ver algo",
  "jp": "見{み}つけた！",
  "es": "¡Te encontré!",
  "wrong": [
   {
    "es": "¡Te he perdido!",
    "why": "Lo contrario: 見つける es «encontrar»."
   },
   {
    "es": "¡Espérame!",
    "why": "«Espera» sería 待って."
   },
   {
    "es": "¡Mírame!",
    "why": "«Mira» sería 見て."
   }
  ],
  "note": "見つける (encontrar) se parece a 見る (mirar), pero es otro verbo.",
  "words": [
   {
    "jp": "見{み}つけます",
    "es": "encontrar"
   }
  ]
 },
 {
  "id": "13",
  "credit": "Pepper&Carrot, episodio 7, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper se inclina hacia el gato, que duerme en la hierba",
  "jp": "ねえ 起{お}きて、お昼寝{ひるね}は おしまい。家{いえ}に 帰{かえ}りましょう！",
  "es": "Eh, despierta, se acabó la siesta. ¡Volvamos a casa!",
  "wrong": [
   {
    "es": "Eh, duerme un poco más. ¡Luego volvemos a casa!",
    "why": "起きて es «despierta»."
   },
   {
    "es": "Eh, despierta, es hora de comer. ¡Entremos en casa!",
    "why": "昼寝 es «siesta»; la comida de mediodía es 昼ご飯."
   },
   {
    "es": "Eh, despierta, se acabó la siesta. ¡Salgamos de casa!",
    "why": "帰る es «volver»; «salir» es 出る."
   }
  ],
  "note": "起きて es una petición en forma て, y 〜ましょう propone hacer algo juntos.",
  "words": [
   {
    "jp": "起{お}きます",
    "es": "despertarse, levantarse"
   },
   {
    "jp": "昼寝{ひるね}",
    "es": "siesta"
   },
   {
    "jp": "帰{かえ}ります",
    "es": "volver (a casa)"
   }
  ]
 },
 {
  "id": "14",
  "credit": "Pepper&Carrot, episodio 8, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper, triste, con el gato a la espalda",
  "jp": "もうすぐ 誕生日{たんじょうび}なのに、祝{いわ}ってくれる 友達{ともだち}が 誰{だれ}も いない…",
  "es": "Pronto es mi cumpleaños, pero no tengo ningún amigo que lo celebre conmigo…",
  "wrong": [
   {
    "es": "Ayer fue mi cumpleaños y no vino ningún amigo…",
    "why": "もうすぐ es «dentro de poco»: aún no ha llegado."
   },
   {
    "es": "Pronto es mi cumpleaños y vendrán todos mis amigos…",
    "why": "誰もいない es «no hay nadie»."
   },
   {
    "es": "Pronto es el cumpleaños de un amigo y no tengo regalo…",
    "why": "友達 es quien lo celebraría (祝ってくれる), no quien cumple años."
   }
  ],
  "note": "〜のに = «aunque, y sin embargo». 誰も + negativo = «nadie».",
  "words": [
   {
    "jp": "誕生日{たんじょうび}",
    "es": "cumpleaños"
   },
   {
    "jp": "友達{ともだち}",
    "es": "amigo"
   },
   {
    "jp": "祝{いわ}います",
    "es": "celebrar, felicitar"
   }
  ]
 },
 {
  "id": "15",
  "credit": "Pepper&Carrot, episodio 8, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper, ilusionada, habla con el gato",
  "jp": "魔法薬{まほうやく}コンテストで 会{あ}った 他{ほか}の 魔女{まじょ}を 招待{しょうたい}する？",
  "es": "¿Invitar a las otras brujas que conocí en el concurso de pociones?",
  "wrong": [
   {
    "es": "¿Me han invitado las brujas del concurso de pociones?",
    "why": "招待する es «invitar»; «ser invitado» sería 招待される."
   },
   {
    "es": "¿Volver a participar en el concurso de pociones?",
    "why": "招待する es «invitar», no «participar»."
   },
   {
    "es": "¿Invitar a las brujas que van a ir al concurso?",
    "why": "会った está en pasado: ya las conoció."
   }
  ],
  "note": "Verbo en pasado + nombre: 会った 魔女 = «las brujas que conocí».",
  "words": [
   {
    "jp": "魔女{まじょ}",
    "es": "bruja"
   },
   {
    "jp": "招待{しょうたい}します",
    "es": "invitar"
   },
   {
    "jp": "会{あ}います",
    "es": "encontrarse, conocer"
   }
  ]
 },
 {
  "id": "16",
  "credit": "Pepper&Carrot, episodio 8, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper levanta los brazos ante una mesa con té y pasteles",
  "jp": "準備{じゅんび}は 完了{かんりょう}、あとは 招待{しょうたい}した みんなが 来{く}るのを 待{ま}つだけ。",
  "es": "Todo listo, ya solo queda esperar a que vengan los invitados.",
  "wrong": [
   {
    "es": "Aún no está listo, y los invitados ya están aquí.",
    "why": "完了 es «terminado», y todavía los espera (待つ)."
   },
   {
    "es": "Todo listo, ya solo queda ir a buscar a los invitados.",
    "why": "待つ es «esperar», no «ir a buscar»."
   },
   {
    "es": "Todo listo, ya solo queda comer sola.",
    "why": "みんなが来る: van a venir todos."
   }
  ],
  "note": "あとは 〜だけ = «ya solo queda…». 来るの を 待つ = «esperar a que venga».",
  "words": [
   {
    "jp": "待{ま}ちます",
    "es": "esperar"
   },
   {
    "jp": "来{き}ます",
    "es": "venir"
   },
   {
    "jp": "みんな",
    "es": "todos"
   }
  ]
 },
 {
  "id": "17",
  "credit": "Pepper&Carrot, episodio 9, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper habla con una bruja atrapada por un gigante de piedra",
  "jp": "みんな 来{き}てくれて とても うれしい！ そういえば、昨日{きのう}の 夜{よる}は どうだった？",
  "es": "¡Qué contenta estoy de que hayáis venido! Por cierto, ¿qué tal anoche?",
  "wrong": [
   {
    "es": "¡Qué contenta estoy de que hayáis venido! Por cierto, ¿qué hacéis esta noche?",
    "why": "昨日の夜 es «anoche»; «esta noche» es 今夜."
   },
   {
    "es": "¡Qué pena que no vinierais! ¿Qué pasó anoche?",
    "why": "来てくれて うれしい: sí vinieron y se alegra."
   },
   {
    "es": "¡Qué contenta estoy de haber venido! ¿Qué tal ayer por la mañana?",
    "why": "Vinieron los demás (みんな), y 夜 es «noche»."
   }
  ],
  "note": "〜てくれて うれしい = «me alegra que hagas algo por mí». どうだった？ es el pasado de どう？",
  "words": [
   {
    "jp": "昨日{きのう}",
    "es": "ayer"
   },
   {
    "jp": "夜{よる}",
    "es": "noche"
   },
   {
    "jp": "うれしい",
    "es": "contento"
   }
  ]
 },
 {
  "id": "18",
  "credit": "Pepper&Carrot, episodio 9, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "la bruja del sombrero de pico",
  "alt": "Cuatro brujas corren al atardecer con sus animales en brazos",
  "jp": "工房{こうぼう}へ 運{はこ}びましょう！",
  "es": "¡Llevémoslos al taller!",
  "wrong": [
   {
    "es": "¡Traigámoslos del taller!",
    "why": "へ marca hacia dónde van; «desde» sería から."
   },
   {
    "es": "¡Dejémoslos aquí!",
    "why": "運ぶ es «transportar, llevar»."
   },
   {
    "es": "¡No los llevéis al taller!",
    "why": "〜ましょう propone hacerlo; no es una prohibición."
   }
  ],
  "note": "へ indica dirección, y 〜ましょう = «hagamos…».",
  "words": [
   {
    "jp": "運{はこ}びます",
    "es": "llevar, transportar"
   },
   {
    "jp": "工房{こうぼう}",
    "es": "taller"
   }
  ]
 },
 {
  "id": "19",
  "credit": "Pepper&Carrot, episodio 9, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "la bruja rubia",
  "alt": "Dos brujas hablan a los animales, metidos en la cama",
  "jp": "心配{しんぱい}しないで。… すぐに 元{もと}に 戻{もど}るから。",
  "es": "No os preocupéis, que enseguida volveréis a la normalidad.",
  "wrong": [
   {
    "es": "Preocupaos, porque no volveréis a la normalidad.",
    "why": "〜ないで pide que NO se haga algo."
   },
   {
    "es": "No os mováis, que enseguida vuelvo.",
    "why": "心配する es «preocuparse», y 元に戻る es «volver al estado anterior»."
   },
   {
    "es": "No os preocupéis, que mañana volveréis a casa.",
    "why": "元に戻る es «volver a como estaba», y すぐに es «enseguida»."
   }
  ],
  "note": "〜ないで = «no hagas…». から al final da la razón.",
  "words": [
   {
    "jp": "心配{しんぱい}します",
    "es": "preocuparse"
   },
   {
    "jp": "すぐに",
    "es": "enseguida"
   },
   {
    "jp": "戻{もど}ります",
    "es": "volver, regresar"
   }
  ]
 },
 {
  "id": "20",
  "credit": "Pepper&Carrot, episodio 6, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper, en la cama, mira a un dragón pato que vuela a su lado",
  "jp": "でも？ どこに いるの？!",
  "es": "Pero… ¿dónde estoy?",
  "wrong": [
   {
    "es": "Pero… ¿quién eres?",
    "why": "«Quién» es だれ."
   },
   {
    "es": "Pero… ¿adónde vas?",
    "why": "«Ir» es 行く; いる es «estar»."
   },
   {
    "es": "Pero… ¿cuándo has llegado?",
    "why": "«Cuándo» es いつ."
   }
  ],
  "note": "に + いる dice dónde está alguien. El の final suaviza la pregunta.",
  "words": [
   {
    "jp": "どこ",
    "es": "dónde"
   },
   {
    "jp": "います",
    "es": "estar, haber (seres vivos)"
   }
  ]
 },
 {
  "id": "21",
  "credit": "Pepper&Carrot, episodio 13, de David Revoy (peppercarrot.com). Versión japonesa: colaboradores de Pepper&Carrot. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper sonríe con los ojos cerrados",
  "jp": "ほら、この クエスト すっごく 簡単{かんたん}だと 思{おも}わない？",
  "es": "A ver, ¿no te parece que esta misión es facilísima?",
  "wrong": [
   {
    "es": "A ver, ¿no te parece que esta misión es dificilísima?",
    "why": "簡単 es «fácil»; difícil es 難しい."
   },
   {
    "es": "A ver, ¿te acuerdas de esta misión tan fácil?",
    "why": "思う es «pensar, creer»; recordar es 覚える o 思い出す."
   },
   {
    "es": "A ver, esta misión no me parece nada fácil.",
    "why": "思わない？ con entonación de pregunta es «¿no crees que…?»."
   }
  ],
  "note": "〜と 思う = «creo que…». すっごく es すごく con énfasis.",
  "words": [
   {
    "jp": "簡単{かんたん}",
    "es": "fácil, sencillo"
   },
   {
    "jp": "思{おも}います",
    "es": "pensar, creer"
   }
  ]
 },
 {
  "id": "22",
  "credit": "Pepper&Carrot, episodio 13, de David Revoy (peppercarrot.com). Versión japonesa: colaboradores de Pepper&Carrot. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper, la de la derecha",
  "alt": "Un gato gigante muerde a un caballero oscuro",
  "jp": "キャロット！ それ 離{はな}して！ 今{いま}すぐ！",
  "es": "¡Carrot! ¡Suelta eso! ¡Ahora mismo!",
  "wrong": [
   {
    "es": "¡Carrot! ¡Habla de eso! ¡Ahora mismo!",
    "why": "離す (soltar) y 話す (hablar) suenan igual, はなす: lo aclaran el kanji y el dibujo."
   },
   {
    "es": "¡Carrot! ¡Cómete eso! ¡Ahora mismo!",
    "why": "Comer es 食べる."
   },
   {
    "es": "¡Carrot! ¡Suelta eso! ¡Luego, luego!",
    "why": "今すぐ es «ahora mismo»; luego es あとで."
   }
  ],
  "note": "離して es la forma て de 離す usada como orden.",
  "words": [
   {
    "jp": "離{はな}します",
    "es": "soltar"
   },
   {
    "jp": "今{いま}",
    "es": "ahora"
   }
  ]
 },
 {
  "id": "23",
  "credit": "Pepper&Carrot, episodio 1, de David Revoy (peppercarrot.com). Traducción al japonés: guruguru. CC BY 4.0. Viñeta recortada.",
  "who": "Pepper",
  "alt": "Pepper regaña al gato junto al caldero",
  "jp": "ダメ！ そんな ことしちゃ だめなんだから。",
  "es": "¡No! Eso no se hace.",
  "wrong": [
   {
    "es": "¡Bien! Hazlo otra vez.",
    "why": "だめ es «no puede ser, está mal»."
   },
   {
    "es": "¡No! Eso no es mío.",
    "why": "こと + する habla de hacer; no de a quién pertenece."
   },
   {
    "es": "¡No! Eso no lo sé hacer.",
    "why": "〜しちゃだめ es una prohibición, no falta de habilidad."
   }
  ],
  "note": "しちゃ だめ es la forma hablada de しては だめ: «no se puede hacer».",
  "words": [
   {
    "jp": "だめ",
    "es": "mal, no se puede"
   },
   {
    "jp": "します",
    "es": "hacer"
   }
  ]
 }
]
