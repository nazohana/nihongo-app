import type { Topic } from '../../lib/types'

export const t01: Topic = {
  id: 't01',
  title: 'Presentarse',
  jp: 'わたし',
  intro: `En este tema aprendes a decir quién eres, de dónde vienes y a qué te dedicas. Es la base de casi todas las frases japonesas.

## La idea clave
La estructura **A は B です** equivale a «A es B». **は** (se pronuncia «wa») marca el tema del que hablas y **です** cierra la frase de forma educada.

> 私{わたし}は スペイン人{じん}です。 | Soy español/a.
> ホセさんは 学生{がくせい}じゃ ありません。 | José no es estudiante.

## Qué verás
- Afirmar, negar y preguntar con です
- Las partículas **も** (también) y **の** (de)
- Países, idiomas y profesiones; decir qué idiomas hablas con **〜が できます**
- Saludos de presentación`,
  subtopics: [
    {
      id: 't01s1',
      title: '1.1 A は B です / じゃ ありません / ですか',
      theory: `## Afirmar: A は B です
**は** marca el tema (se escribe は pero se lee «wa»). **です** es el verbo «ser» en registro educado. No cambia con la persona: «soy», «eres» y «es» son todos です.

> 私{わたし}は 学生{がくせい}です。 | Soy estudiante.
> ミラーさんは 会社員{かいしゃいん}です。 | El Sr. Miller es empleado de empresa.

## Negar: じゃ ありません
Para negar, cambia です por **じゃ ありません** (en textos formales, ではありません).

> 私{わたし}は 先生{せんせい}じゃ ありません。 | No soy profesor/a.

## Preguntar: か
Añade **か** al final. En japonés no hace falta el signo «?». Se responde con **はい** (sí) o **いいえ** (no).

> ワンさんは 医者{いしゃ}ですか。 | ¿El Sr. Wang es médico?
> はい、医者{いしゃ}です。 | Sí, es médico.
> いいえ、医者{いしゃ}じゃ ありません。 | No, no es médico.

## 〜さん
Se añade **さん** al nombre de otras personas por respeto, pero **nunca al propio**.`,
      items: [
        { id: 'g0101', jp: '私{わたし}[は] 学生{がくせい}です。', es: 'Soy estudiante.',
          blank: [{ t: 'を', why: 'を marca el objeto directo de un verbo de acción; aquí necesitas marcar el tema: は.' }, { t: 'が', why: 'が marca el sujeto en otras estructuras (〜が すきです…). Para presentarte usa は.' }, { t: 'の', why: 'の une dos sustantivos («de»). Aquí no une nada: hace falta は.' }],
          traps: [{ jp: '私{わたし}は 学生{がくせい}じゃ ありません。', why: 'Esta es la forma negativa: «No soy estudiante».' }, { jp: '私{わたし}は 先生{せんせい}です。', why: '先生{せんせい} es «profesor/a», no «estudiante».' }, { jp: '私{わたし}は 学生{がくせい}ですか。', why: 'Con か al final es una pregunta: «¿Soy estudiante?».' }] },
        { id: 'g0102', jp: '私{わたし}は 先生{せんせい}[じゃ ありません]。', es: 'No soy profesor/a.',
          blank: [{ t: 'です', why: 'です es afirmativo: «Soy profesor/a». Para negar usa じゃ ありません.' }, { t: 'ですか', why: 'ですか convierte la frase en pregunta.' }, { t: 'じゃ ありませんか', why: 'Añadir か lo convierte en pregunta negativa, no en una negación.' }],
          traps: [{ jp: '私{わたし}は 先生{せんせい}です。', why: 'Es afirmativa: «Soy profesor/a».' }, { jp: 'あなたは 先生{せんせい}じゃ ありません。', why: 'あなた es «tú/usted», no «yo».' }, { jp: '私{わたし}は 学生{がくせい}じゃ ありません。', why: 'Dice «No soy estudiante».' }] },
        { id: 'g0103', jp: 'ワンさんは 医者{いしゃ}です[か]。', es: '¿El Sr. Wang es médico?',
          blank: [{ t: 'ね', why: 'ね pide confirmación («¿verdad?»), no es una pregunta abierta.' }, { t: 'よ', why: 'よ aporta información nueva al oyente, no pregunta.' }, { t: 'の', why: 'の no sirve para preguntar en estilo educado.' }],
          esTraps: [{ es: 'El Sr. Wang es médico.', why: 'Falta la pregunta: か al final indica pregunta.' }, { es: '¿El Sr. Wang no es médico?', why: 'No hay negación (じゃ ありません) en la frase.' }, { es: '¿El Sr. Wang es profesor?', why: '医者{いしゃ} es «médico».' }] },
        { id: 'g0104', jp: 'ミラーさんは 会社員{かいしゃいん}です。', es: 'El Sr. Miller es empleado de empresa.',
          esTraps: [{ es: 'El Sr. Miller no es empleado de empresa.', why: 'です es afirmativo; la negación sería じゃ ありません.' }, { es: 'El Sr. Miller es empleado de banco.', why: 'Empleado de banco sería 銀行員{ぎんこういん}.' }, { es: '¿El Sr. Miller es empleado de empresa?', why: 'No termina en か, así que no es pregunta.' }] },
        { id: 'g0105', jp: 'いいえ、エンジニア[じゃ ありません]。', es: 'No, no soy ingeniero/a.',
          blank: [{ t: 'です', why: 'Después de いいえ la respuesta lógica es negativa.' }, { t: 'じゃ', why: 'じゃ solo no basta: necesita ありません.' }, { t: 'ありません', why: 'Falta じゃ delante: じゃ ありません.' }] },
        { id: 'g0106', jp: 'はい、学生{がくせい}です。', es: 'Sí, soy estudiante.',
          traps: [{ jp: 'いいえ、学生{がくせい}です。', why: 'いいえ significa «no»; no encaja con una afirmación.' }, { jp: 'はい、学生{がくせい}じゃ ありません。', why: 'Dice «sí, no soy estudiante», que es contradictorio.' }, { jp: 'はい、先生{せんせい}です。', why: '先生{せんせい} es «profesor/a».' }] },
        { id: 'g0107', jp: 'あの方{かた}は どなたですか。', es: '¿Quién es aquella persona?',
          esTraps: [{ es: '¿Quién eres tú?', why: 'あの方{かた} es «aquella persona» (cortés), no «tú».' }, { es: '¿Aquella persona es profesora?', why: 'どなた es «quién», no «profesora».' }, { es: '¿Dónde está aquella persona?', why: '«Dónde» sería どこ.' }] },
        { id: 'g0108', jp: 'サントスさんは ブラジル人{じん}です。', es: 'El Sr. Santos es brasileño.',
          traps: [{ jp: 'サントスさんは ブラジルです。', why: 'Falta 人{じん}: ブラジル es el país, ブラジル人{じん} la persona.' }, { jp: 'サントスさんは ブラジル語{ご}です。', why: '〜語{ご} es el idioma, no la nacionalidad.' }, { jp: 'サントスさんは ブラジル人{じん}じゃ ありません。', why: 'Es negativa.' }] },
      ],
    },
    {
      id: 't01s2',
      title: '1.2 も y の',
      theory: `## も: «también»
**も** sustituye a は cuando lo que dices también se aplica a otra persona o cosa.

> ミラーさんは 会社員{かいしゃいん}です。 | El Sr. Miller es empleado de empresa.
> グプタさんも 会社員{かいしゃいん}です。 | La Sra. Gupta también es empleada de empresa.

En negativo, も significa «tampoco»:
> 私{わたし}も 学生{がくせい}じゃ ありません。 | Yo tampoco soy estudiante.

## の: «de»
**の** une dos sustantivos. El primero describe o posee al segundo. Ojo: el orden es el **contrario** al español.

> IMCの 社員{しゃいん} | empleado de IMC
> 日本語{にほんご}の 先生{せんせい} | profesor de japonés
> 私{わたし}の 本{ほん} | mi libro (el libro de mí)`,
      items: [
        { id: 'g0201', jp: 'カリナさん[も] 学生{がくせい}です。', es: 'Karina también es estudiante.',
          blank: [{ t: 'は', why: 'は solo marca el tema; para decir «también» necesitas も.' }, { t: 'の', why: 'の une dos sustantivos («de»), no significa «también».' }, { t: 'が', why: 'が no significa «también».' }],
          traps: [{ jp: 'カリナさんは 学生{がくせい}です。', why: 'Sin も no dice «también».' }, { jp: 'カリナさんの 学生{がくせい}です。', why: 'の significa «de»: «es estudiante de Karina».' }, { jp: 'カリナさんも 先生{せんせい}です。', why: '先生{せんせい} es «profesora».' }] },
        { id: 'g0202', jp: '日本語{にほんご}[の] 先生{せんせい}です。', es: 'Es profesor de japonés.',
          blank: [{ t: 'は', why: 'は marca el tema; para unir «japonés» y «profesor» necesitas の.' }, { t: 'も', why: 'も significa «también».' }, { t: 'を', why: 'を marca el objeto de un verbo; aquí no hay verbo de acción.' }],
          esTraps: [{ es: 'Es japonés y profesor.', why: 'の no significa «y»: indica que el primer sustantivo describe al segundo.' }, { es: 'Es profesor de español.', why: '日本語{にほんご} es japonés.' }, { es: 'El japonés es el profesor.', why: 'El orden con の es «describe + describido»: profesor de japonés.' }] },
        { id: 'g0203', jp: 'これは 私{わたし}[の] 本{ほん}です。', es: 'Este es mi libro.',
          blank: [{ t: 'は', why: 'Ya hay un は en la frase; para «mi libro» se usa の.' }, { t: 'も', why: '«También libro» no tiene sentido aquí.' }, { t: 'が', why: 'が no indica posesión.' }],
          traps: [{ jp: 'これは 本{ほん}の 私{わたし}です。', why: 'El orden está invertido: «soy yo del libro».' }, { jp: 'これは 私{わたし}も 本{ほん}です。', why: 'も no indica posesión.' }, { jp: 'それは 私{わたし}の 本{ほん}です。', why: 'それ es «eso», no «esto».' }] },
        { id: 'g0204', jp: '私{わたし}[も] 学生{がくせい}じゃ ありません。', es: 'Yo tampoco soy estudiante.',
          blank: [{ t: 'は', why: 'Con は sería simplemente «no soy estudiante»; «tampoco» necesita も.' }, { t: 'の', why: 'の no funciona como «tampoco».' }, { t: 'か', why: 'か va al final y marca pregunta.' }],
          esTraps: [{ es: 'Yo también soy estudiante.', why: 'La frase es negativa (じゃ ありません): «tampoco».' }, { es: 'Yo no soy estudiante.', why: 'Falta el matiz de も: «tampoco».' }, { es: '¿Tú tampoco eres estudiante?', why: '私{わたし} es «yo» y no hay か.' }] },
        { id: 'g0205', jp: 'ミラーさんは IMCの 社員{しゃいん}です。', es: 'El Sr. Miller es empleado de IMC.',
          esTraps: [{ es: 'El Sr. Miller es el presidente de IMC.', why: '社員{しゃいん} es «empleado».' }, { es: 'El Sr. Miller también es empleado de IMC.', why: 'Para «también» haría falta も.' }, { es: 'IMC es la empresa del Sr. Miller.', why: 'El orden con の es: IMC describe a 社員{しゃいん}.' }] },
        { id: 'g0206', jp: 'テレーザちゃんは 九歳{きゅうさい}です。', es: 'Teresa tiene nueve años.',
          esTraps: [{ es: 'Teresa tiene siete años.', why: '九{きゅう} es nueve; siete es 七{なな}.' }, { es: 'Teresa tiene diecinueve años.', why: 'Diecinueve sería 十九歳{じゅうきゅうさい}.' }, { es: '¿Cuántos años tiene Teresa?', why: 'No es pregunta; sería 何歳{なんさい}ですか.' }] },
      ],
    },
    {
      id: 't01s3',
      title: '1.3 Países, idiomas, profesiones y 〜が できます',
      theory: `## Nacionalidad e idioma
- País + **人{じん}** = persona de ese país: スペイン人{じん} (español/a)
- País + **語{ご}** = idioma: スペイン語{ご} (español)
- Excepción frecuente: inglés es **英語{えいご}**, no «イギリス語».

## 〜が できます: «sé / puedo»
Para decir qué idiomas hablas (o qué sabes hacer) se usa **[cosa] が できます**. La partícula es **が**, no を.

> 私{わたし}は 日本語{にほんご}が できます。 | Sé (hablar) japonés.
> 英語{えいご}が 少{すこ}し できます。 | Hablo un poco de inglés.
> 中国語{ちゅうごくご}は できません。 | No sé chino.

## Profesiones
> 私{わたし}は エンジニアです。 | Soy ingeniero/a.
> お仕事{しごと}は？ | ¿A qué te dedicas?`,
      vocab: ['paises-日本人', 'paises-スペイン語', 'paises-英語', 'profesiones-先生', 'profesiones-会社員'],
      items: [
        { id: 'g0301', jp: '私{わたし}は 日本語{にほんご}[が] できます。', es: 'Sé (hablar) japonés.',
          blank: [{ t: 'を', why: 'できます no lleva を: lo que se sabe hacer se marca con が.' }, { t: 'の', why: 'の une sustantivos; aquí necesitas が antes de できます.' }, { t: 'も', why: 'Con も sería «también japonés», no es lo que dice la frase.' }],
          traps: [{ jp: '私{わたし}は 日本人{にほんじん}が できます。', why: '日本人{にほんじん} es «japonés (persona)», no el idioma.' }, { jp: '私{わたし}は 日本語{にほんご}が できません。', why: 'できません es negativo: «no sé japonés».' }, { jp: '私{わたし}は 日本語{にほんご}です。', why: 'Significaría «yo soy el idioma japonés».' }] },
        { id: 'g0302', jp: 'カーラさんは スペイン[人{じん}]です。', es: 'Carla es española.',
          blank: [{ t: '語{ご}', why: 'スペイン語{ご} es el idioma; una persona es スペイン人{じん}.' }, { t: 'の', why: 'スペインの sería «de España» seguido de un sustantivo.' }, { t: '国{くに}', why: '国{くに} significa «país».' }] },
        { id: 'g0303', jp: '[英語{えいご}]が 少{すこ}し できます。', es: 'Hablo un poco de inglés.',
          blank: [{ t: 'イギリス語{ご}', why: 'No se dice イギリス語: inglés es 英語{えいご}.' }, { t: 'アメリカ語{ご}', why: 'No existe アメリカ語: inglés es 英語{えいご}.' }, { t: 'イギリス人{じん}', why: 'イギリス人{じん} es una persona británica.' }] },
        { id: 'g0304', jp: '中国語{ちゅうごくご}は できません。', es: 'No sé chino.',
          esTraps: [{ es: 'Sé chino.', why: 'できません es la forma negativa.' }, { es: 'No soy chino.', why: 'Sería 中国人{ちゅうごくじん}じゃ ありません.' }, { es: 'No sé coreano.', why: 'Coreano es 韓国語{かんこくご}.' }] },
        { id: 'g0305', jp: '私{わたし}は 医者{いしゃ}です。', es: 'Soy médico/a.',
          traps: [{ jp: '私{わたし}は 病院{びょういん}です。', why: '病院{びょういん} es «hospital».' }, { jp: '私{わたし}は 医者{いしゃ}じゃ ありません。', why: 'Es negativa.' }, { jp: '私{わたし}の 医者{いしゃ}です。', why: 'Significa «es mi médico».' }] },
        { id: 'g0306', jp: 'ホセさんは 日本語{にほんご}も 英語{えいご}も できます。', es: 'José sabe japonés y también inglés.',
          esTraps: [{ es: 'José no sabe ni japonés ni inglés.', why: 'できます es afirmativo.' }, { es: 'José sabe japonés, pero no inglés.', why: '〜も〜も significa «tanto … como …».' }, { es: 'José es japonés e inglés.', why: '〜語{ご} son idiomas, no nacionalidades.' }] },
      ],
    },
    {
      id: 't01s4',
      title: '1.4 Saludos y presentación',
      theory: `## Presentarse
Una presentación típica tiene tres partes:

> はじめまして。 | Encantado/a (primera vez que nos vemos).
> カーラです。スペインから 来{き}ました。 | Soy Carla. Vengo de España.
> どうぞ よろしく お願{ねが}いします。 | Un placer (cuento contigo).

## Saludos del día
- おはようございます: buenos días (hasta media mañana)
- こんにちは: hola, buenas tardes
- こんばんは: buenas noches (al llegar)
- おやすみなさい: buenas noches (al irse a dormir)
- さようなら: adiós

## Cortesía
- ありがとうございます: muchas gracias
- すみません: perdone / lo siento / gracias (por la molestia)`,
      items: [
        { id: 'g0401', jp: 'はじめまして。', es: 'Encantado/a de conocerle (primera vez).',
          esTraps: [{ es: 'Hasta luego.', why: 'はじめまして solo se dice la primera vez que conoces a alguien.' }, { es: 'Buenos días.', why: 'Buenos días es おはようございます.' }, { es: 'Muchas gracias.', why: 'Muchas gracias es ありがとうございます.' }] },
        { id: 'g0402', jp: 'スペイン[から] 来{き}ました。', es: 'Vengo de España.',
          blank: [{ t: 'まで', why: 'まで significa «hasta».' }, { t: 'に', why: 'に marca destino; el origen se marca con から.' }, { t: 'の', why: 'の une sustantivos; el origen es から.' }] },
        { id: 'g0403', jp: 'どうぞ よろしく お願{ねが}いします。', es: 'Un placer (encantado/a, cuento con usted).',
          esTraps: [{ es: 'Adelante, por favor.', why: 'Juntas, estas palabras forman la fórmula de presentación.' }, { es: 'Lo siento mucho.', why: 'Lo siento es すみません.' }, { es: 'Buenas noches.', why: 'Buenas noches es こんばんは u おやすみなさい.' }] },
        { id: 'g0404', jp: 'おはようございます。', es: 'Buenos días.',
          traps: [{ jp: 'おやすみなさい。', why: 'Se dice antes de ir a dormir.' }, { jp: 'こんばんは。', why: 'Es el saludo de la noche.' }, { jp: 'ありがとうございます。', why: 'Significa «muchas gracias».' }] },
        { id: 'g0405', jp: 'おやすみなさい。', es: 'Buenas noches (al irse a dormir).',
          traps: [{ jp: 'こんばんは。', why: 'こんばんは es el saludo al encontrarse de noche, no al irse a dormir.' }, { jp: 'おはようございます。', why: 'Es «buenos días».' }, { jp: 'さようなら。', why: 'Es «adiós».' }] },
        { id: 'g0406', jp: 'カーラ[です]。', es: 'Soy Carla.',
          blank: [{ t: 'さん', why: 'さん nunca se usa con el propio nombre.' }, { t: 'か', why: 'か convierte la frase en pregunta.' }, { t: 'の', why: 'の necesita otro sustantivo detrás.' }] },
      ],
    },
  ],
}
