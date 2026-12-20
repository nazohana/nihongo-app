import type { Topic } from '../../lib/types'

export const t02: Topic = {
  id: 't02',
  title: 'Cosas y lugares cercanos',
  jp: 'これ・それ・あれ',
  intro: `Japonés distingue tres distancias: cerca de quien habla (**こ**), cerca de quien escucha (**そ**) y lejos de ambos (**あ**). Con la pregunta (**ど**) forman una familia que se repite en muchas palabras.

| | cerca de mí | cerca de ti | lejos | pregunta |
|---|---|---|---|---|
| cosa | これ | それ | あれ | どれ |
| + sustantivo | この | その | あの | どの |
| lugar | ここ | そこ | あそこ | どこ |
| cortés | こちら | そちら | あちら | どちら |

> これは 辞書{じしょ}です。 | Esto es un diccionario.
> トイレは あそこです。 | El lavabo está allí.`,
  subtopics: [
    {
      id: 't02s1',
      title: '2.1 これ・それ・あれ / この・その・あの',
      theory: `## これ・それ・あれ
Son **pronombres**: van solos y funcionan como sustantivo.

> これは 本{ほん}です。 | Esto es un libro.
> それは 私{わたし}の かさです。 | Eso es mi paraguas.

## この・その・あの + sustantivo
Necesitan un sustantivo detrás. Nunca se dice «この は».

> この 本{ほん}は 私{わたし}のです。 | Este libro es mío.
> あの 人{ひと}は だれですか。 | ¿Quién es aquella persona?

## Preguntas
- **何{なん}ですか**: ¿qué es?
- **〜ですか、〜ですか**: ¿es A o B? (pregunta de alternativas, sin はい/いいえ)`,
      vocab: ['casa-本', 'casa-辞書', 'casa-かさ', 'casa-かばん', 'casa-時計'],
      items: [
        { id: 'g0501', jp: '[これ]は 辞書{じしょ}です。', es: 'Esto es un diccionario.',
          blank: [{ t: 'この', why: 'この necesita un sustantivo detrás (この 辞書{じしょ}). Sola no puede ir con は.' }, { t: 'ここ', why: 'ここ es un lugar («aquí»), no una cosa.' }, { t: 'どれ', why: 'どれ es «¿cuál?», una pregunta.' }] },
        { id: 'g0502', jp: '[この] かばんは 私{わたし}のです。', es: 'Este bolso es mío.',
          blank: [{ t: 'これ', why: 'これ no puede ir delante de un sustantivo; delante de かばん se usa この.' }, { t: 'ここ', why: 'ここ es «aquí», un lugar.' }, { t: 'こちら', why: 'こちら es «por aquí / esta persona», no va delante de sustantivos.' }],
          traps: [{ jp: 'これ かばんは 私{わたし}のです。', why: 'これ no puede preceder a un sustantivo.' }, { jp: 'その かばんは 私{わたし}のです。', why: 'その es «ese», cerca del oyente.' }, { jp: 'この かばんは 私{わたし}じゃ ありません。', why: 'Dice «este bolso no soy yo».' }] },
        { id: 'g0503', jp: 'それは 何{なん}ですか。', es: '¿Qué es eso?',
          esTraps: [{ es: '¿Qué es esto?', why: '«Esto» sería これ.' }, { es: '¿Qué es aquello?', why: '«Aquello» sería あれ.' }, { es: '¿De quién es eso?', why: '«De quién» sería だれの.' }] },
        { id: 'g0504', jp: 'あの 人{ひと}は だれですか。', es: '¿Quién es aquella persona?',
          traps: [{ jp: 'あれ 人{ひと}は だれですか。', why: 'Delante de un sustantivo se usa あの, no あれ.' }, { jp: 'あの 人{ひと}は 何{なん}ですか。', why: 'Para personas se pregunta だれ, no 何{なん}.' }, { jp: 'この 人{ひと}は だれですか。', why: 'この es «este», no «aquel».' }] },
        { id: 'g0505', jp: 'これは「1」ですか、「7」ですか。', es: '¿Esto es un «1» o un «7»?',
          esTraps: [{ es: '¿Esto es un «1» y un «7»?', why: 'Dos preguntas seguidas con か ofrecen alternativas: «¿A o B?».' }, { es: 'Esto es un «1», no un «7».', why: 'Es una pregunta (か).' }, { es: '¿Eso es un «1» o un «7»?', why: 'これ es «esto».' }] },
        { id: 'g0506', jp: 'それは 私{わたし}の 時計{とけい}です。', es: 'Eso es mi reloj.',
          esTraps: [{ es: 'Esto es mi reloj.', why: 'それ es «eso».' }, { es: 'Eso es mi calendario.', why: '時計{とけい} es «reloj».' }, { es: 'Ese reloj es mío.', why: 'Sería その 時計{とけい}は 私{わたし}のです.' }] },
      ],
    },
    {
      id: 't02s2',
      title: '2.2 ここ・そこ・あそこ / どこ',
      theory: `## Lugares
- **ここ**: aquí · **そこ**: ahí · **あそこ**: allí · **どこ**: ¿dónde?

> トイレは あそこです。 | El lavabo está allí.
> 会議室{かいぎしつ}は どこですか。 | ¿Dónde está la sala de reuniones?

## Versión cortés: こちら・そちら・あちら・どちら
Se usan en tiendas, hoteles o con desconocidos. **どちら** también sirve para preguntar de qué país o empresa es alguien.

> お国{くに}は どちらですか。 | ¿De qué país es usted?

## 〜の [lugar]
> 時計{とけい}売{う}り場{ば}は 二階{にかい}です。 | La sección de relojes está en el segundo piso.`,
      items: [
        { id: 'g0601', jp: 'トイレは [あそこ]です。', es: 'El lavabo está allí.',
          blank: [{ t: 'あれ', why: 'あれ es «aquello» (cosa). Para un lugar se usa あそこ.' }, { t: 'あの', why: 'あの necesita un sustantivo detrás.' }, { t: 'どこ', why: 'どこ es «¿dónde?».' }] },
        { id: 'g0602', jp: '会議室{かいぎしつ}は [どこ]ですか。', es: '¿Dónde está la sala de reuniones?',
          blank: [{ t: 'どれ', why: 'どれ es «¿cuál?» entre cosas.' }, { t: 'だれ', why: 'だれ es «¿quién?».' }, { t: '何{なん}', why: '何{なん} es «¿qué?».' }] },
        { id: 'g0603', jp: 'お国{くに}は どちらですか。', es: '¿De qué país es usted?',
          esTraps: [{ es: '¿Dónde está su casa?', why: 'お国{くに} es «su país».' }, { es: '¿Cuál es su idioma?', why: 'Idioma sería ことば o 〜語{ご}.' }, { es: '¿Qué país es este?', why: 'お国{くに} se refiere al país de la otra persona.' }] },
        { id: 'g0604', jp: 'ここは 食堂{しょくどう}です。', es: 'Aquí es el comedor.',
          traps: [{ jp: 'これは 食堂{しょくどう}です。', why: 'これ es una cosa; para un lugar se usa ここ.' }, { jp: 'そこは 食堂{しょくどう}です。', why: 'そこ es «ahí».' }, { jp: 'ここは 食堂{しょくどう}ですか。', why: 'Es una pregunta.' }] },
        { id: 'g0605', jp: '時計{とけい}売{う}り場{ば}は 二階{にかい}です。', es: 'La sección de relojes está en el segundo piso.',
          esTraps: [{ es: 'La sección de relojes está en el primer piso.', why: '二{に} es «dos».' }, { es: 'Los relojes cuestan dos mil yenes.', why: '〜階{かい} es «piso, planta».' }, { es: '¿Dónde está la sección de relojes?', why: 'No hay どこ ni か.' }] },
      ],
    },
    {
      id: 't02s3',
      title: '2.3 だれの / なんの / そうです・ちがいます',
      theory: `## だれの: ¿de quién?
> これは だれの かばんですか。 | ¿De quién es este bolso?
> 私{わたし}のです。 | Es mío.

Si el sustantivo ya se sabe, se puede omitir: **私{わたし}の** = «el mío».

## なんの: ¿de qué (tipo)?
> これは 何{なん}の 本{ほん}ですか。 | ¿De qué es este libro?
> 日本語{にほんご}の 本{ほん}です。 | Es un libro de japonés.

## そうです / ちがいます
Para responder preguntas con sustantivo:
- **はい、そうです**: sí, así es
- **いいえ、ちがいます**: no, no es así`,
      items: [
        { id: 'g0701', jp: 'これは [だれ]の かばんですか。', es: '¿De quién es este bolso?',
          blank: [{ t: '何{なん}', why: '何{なん}の pregunta «de qué tipo», no «de quién».' }, { t: 'どこ', why: 'どこの pregunta «de dónde».' }, { t: 'どれ', why: 'どれ es «cuál» y no se combina así con の.' }] },
        { id: 'g0702', jp: 'これは 何{なん}の 本{ほん}ですか。', es: '¿De qué es este libro?',
          esTraps: [{ es: '¿De quién es este libro?', why: '«De quién» sería だれの.' }, { es: '¿Qué es esto?', why: 'Aquí se pregunta por el tipo de libro.' }, { es: '¿Dónde está el libro?', why: '«Dónde» sería どこ.' }] },
        { id: 'g0703', jp: 'いいえ、[ちがいます]。', es: 'No, no es así.',
          blank: [{ t: 'そうです', why: 'Después de いいえ no se dice そうです («así es»).' }, { t: 'できます', why: 'できます es «poder, saber hacer».' }, { t: 'あります', why: 'あります es «haber, tener».' }] },
        { id: 'g0704', jp: 'その かさは 私{わたし}のです。', es: 'Ese paraguas es mío.',
          traps: [{ jp: 'その かさは 私{わたし}です。', why: 'Sin の dice «ese paraguas soy yo».' }, { jp: 'それ かさは 私{わたし}のです。', why: 'それ no va delante de sustantivos.' }, { jp: 'この かさは 私{わたし}のです。', why: 'この es «este».' }] },
        { id: 'g0705', jp: 'はい、そうです。', es: 'Sí, así es.',
          traps: [{ jp: 'いいえ、そうです。', why: 'いいえ con そうです es contradictorio.' }, { jp: 'はい、ちがいます。', why: 'ちがいます significa «no es así».' }, { jp: 'そうですか。', why: 'そうですか significa «¿ah, sí?, ya veo».' }] },
      ],
    },
  ],
}
