import type { Topic } from '../../lib/types'

export const t03: Topic = {
  id: 't03',
  title: 'Familia y personas',
  jp: 'かぞく',
  intro: `Al hablar de la familia, japonés usa **dos juegos de palabras**: unos humildes para tu propia familia y otros respetuosos para la familia de los demás.

> 父{ちち}は 会社員{かいしゃいん}です。 | Mi padre es empleado de empresa.
> お父{とう}さんは お元気{げんき}ですか。 | ¿Cómo está tu padre?

## Qué verás
- Los nombres de los familiares (propios y ajenos)
- Contar personas y decir la edad
- Decir dónde vive alguien (**〜に すんでいます**) y enumerar con **と**`,
  subtopics: [
    {
      id: 't03s1',
      title: '3.1 Mi familia y la familia de otros',
      theory: `## Dos juegos de palabras
| | mi familia | familia de otro |
|---|---|---|
| padre | 父{ちち} | お父{とう}さん |
| madre | 母{はは} | お母{かあ}さん |
| hermano mayor | 兄{あに} | お兄{にい}さん |
| hermana mayor | 姉{あね} | お姉{ねえ}さん |
| hermano menor | 弟{おとうと} | 弟{おとうと}さん |
| hermana menor | 妹{いもうと} | 妹{いもうと}さん |
| abuelo | 祖父{そふ} | おじいさん |
| abuela | 祖母{そぼ} | おばあさん |
| marido | 夫{おっと}・主人{しゅじん} | ご主人{しゅじん} |
| mujer | 妻{つま} | 奥{おく}さん |
| hijo | 息子{むすこ} | 息子{むすこ}さん |
| hija | 娘{むすめ} | 娘{むすめ}さん |

Y de dos en dos: 両親{りょうしん} (padres), 祖父母{そふぼ} (abuelos), 夫婦{ふうふ} (matrimonio).

Dentro de casa, al **llamar** a tus padres o hermanos mayores también se usan las formas respetuosas (お母{かあ}さん！).

> 家族{かぞく}は 父{ちち}と 母{はは}と 私{わたし}です。 | Mi familia somos mi padre, mi madre y yo.`,
      vocab: ['familia-父', 'familia-母', 'familia-兄', 'familia-姉', 'familia-弟', 'familia-妹'],
      items: [
        { id: 'g0801', jp: '[父{ちち}]は 会社員{かいしゃいん}です。', es: 'Mi padre es empleado de empresa.',
          blank: [{ t: 'お父{とう}さん', why: 'Al hablar de tu propio padre a otra persona se usa 父{ちち}, la forma humilde.' }, { t: '母{はは}', why: '母{はは} es «mi madre».' }, { t: '兄{あに}', why: '兄{あに} es «mi hermano mayor».' }] },
        { id: 'g0802', jp: '[お母{かあ}さん]は お元気{げんき}ですか。', es: '¿Cómo está tu madre?',
          blank: [{ t: '母{はは}', why: 'Para la madre de otra persona se usa la forma respetuosa お母{かあ}さん.' }, { t: 'お父{とう}さん', why: 'お父{とう}さん es «padre».' }, { t: '妹{いもうと}', why: '妹{いもうと} es «mi hermana menor».' }] },
        { id: 'g0803', jp: '家族{かぞく}は 父{ちち}と 母{はは}と 私{わたし}です。', es: 'Mi familia somos mi padre, mi madre y yo.',
          esTraps: [{ es: 'Mi familia somos mi padre, mi hermana y yo.', why: '母{はは} es «mi madre».' }, { es: 'Mi padre y mi madre son mi familia.', why: 'Falta «yo»: 私{わたし}.' }, { es: 'Tu familia es tu padre, tu madre y tú.', why: 'Se usan las formas humildes: es la familia propia.' }] },
        { id: 'g0804', jp: '姉{あね}は 二人{ふたり} います。', es: 'Tengo dos hermanas mayores.',
          esTraps: [{ es: 'Tengo dos hermanas menores.', why: '姉{あね} es «hermana mayor»; menor es 妹{いもうと}.' }, { es: 'Tengo una hermana mayor.', why: '二人{ふたり} es «dos personas».' }, { es: 'Tengo dos hermanos mayores.', why: '兄{あに} sería «hermano mayor».' }] },
        { id: 'g0805', jp: '弟{おとうと}さんは 学生{がくせい}ですか。', es: '¿Tu hermano menor es estudiante?',
          traps: [{ jp: '弟{おとうと}は 学生{がくせい}ですか。', why: 'Para el hermano de otra persona se añade さん.' }, { jp: 'お兄{にい}さんは 学生{がくせい}ですか。', why: 'お兄{にい}さん es «hermano mayor».' }, { jp: '弟{おとうと}さんは 学生{がくせい}です。', why: 'Falta か: no es pregunta.' }] },
        { id: 'g0806', jp: '[祖母{そぼ}]は 八十歳{はちじゅっさい}です。', es: 'Mi abuela tiene ochenta años.',
          blank: [{ t: '祖父{そふ}', why: '祖父{そふ} es «mi abuelo».' }, { t: '奥{おく}さん', why: '奥{おく}さん es la mujer de otra persona.' }, { t: '娘{むすめ}', why: '娘{むすめ} es «mi hija».' }] },
        { id: 'g0807', jp: '娘{むすめ}さんは 何歳{なんさい}ですか。', es: '¿Cuántos años tiene tu hija?',
          traps: [{ jp: '娘{むすめ}は 何歳{なんさい}ですか。', why: 'Para la hija de otra persona se añade さん.' }, { jp: '息子{むすこ}さんは 何歳{なんさい}ですか。', why: '息子{むすこ}さん es «tu hijo».' }, { jp: '娘{むすめ}さんは 何人{なんにん}ですか。', why: '何人{なんにん} pregunta cuántas personas, no la edad.' }] },
      ],
    },
    {
      id: 't03s2',
      title: '3.2 Contar personas y la edad',
      theory: `## Personas: 〜人{にん}
**1 y 2 son irregulares**: 一人{ひとり}, 二人{ふたり}. Desde 3: 三人{さんにん}, 四人{よにん}, 五人{ごにん}…
- ¿Cuántas personas? **何人{なんにん}**

## Edad: 〜歳{さい}
一歳{いっさい}, 二歳{にさい}… 八歳{はっさい}, 十歳{じゅっさい}. **20 años** tiene forma especial: **二十歳{はたち}**.
- ¿Cuántos años? **何歳{なんさい}** o, más cortés, **おいくつ**.

> 何人{なんにん} 家族{かぞく}ですか。 | ¿Cuántos sois en tu familia?
> 四人{よにん} 家族{かぞく}です。 | Somos cuatro.
> 弟{おとうと}は 十五歳{じゅうごさい}です。 | Mi hermano menor tiene 15 años.`,
      items: [
        { id: 'g0901', jp: '[四人{よにん}] 家族{かぞく}です。', es: 'Somos una familia de cuatro.',
          blank: [{ t: '四人{よんにん}', why: 'Cuatro personas se lee よにん, no よんにん.' }, { t: '四{よっ}つ', why: '〜つ sirve para cosas, no para personas.' }, { t: '四歳{よんさい}', why: '〜歳{さい} es para la edad.' }] },
        { id: 'g0902', jp: '友{とも}だちが [一人{ひとり}] います。', es: 'Tengo un amigo.',
          blank: [{ t: '一人{いちにん}', why: '«Una persona» es irregular: ひとり.' }, { t: '一{ひと}つ', why: '〜つ no se usa para personas.' }, { t: '一歳{いっさい}', why: '一歳{いっさい} significa «un año de edad».' }] },
        { id: 'g0903', jp: '何人{なんにん} 家族{かぞく}ですか。', es: '¿Cuántos sois en tu familia?',
          esTraps: [{ es: '¿Quién es tu familia?', why: '何人{なんにん} pregunta por la cantidad de personas.' }, { es: '¿Cuántos años tiene tu familia?', why: 'La edad se pregunta con 何歳{なんさい}.' }, { es: '¿Tienes familia?', why: 'Pregunta «cuántas personas».' }] },
        { id: 'g0904', jp: '弟{おとうと}は 十五歳{じゅうごさい}です。', es: 'Mi hermano menor tiene 15 años.',
          esTraps: [{ es: 'Mi hermano menor tiene 5 años.', why: '十五{じゅうご} es 15.' }, { es: 'Mi hermano mayor tiene 15 años.', why: '弟{おとうと} es hermano menor.' }, { es: 'Somos 15 hermanos.', why: '〜歳{さい} indica edad.' }] },
        { id: 'g0905', jp: '[二十歳{はたち}]です。', es: 'Tengo 20 años.',
          blank: [{ t: '二{に}歳{さい}', why: '二歳{にさい} son dos años. Veinte años tiene la forma especial はたち.' }, { t: '二人{ふたり}', why: '二人{ふたり} son dos personas.' }, { t: '二十人{にじゅうにん}', why: 'Son veinte personas.' }] },
      ],
    },
    {
      id: 't03s3',
      title: '3.3 〜に すんでいます y と',
      theory: `## 〜に すんでいます: vivir en
Se usa la forma **〜ています** porque es un estado que continúa. El lugar se marca con **に**.

> 姉{あね}は 大阪{おおさか}に すんでいます。 | Mi hermana mayor vive en Osaka.

## と: «y» entre sustantivos
**と** une sustantivos en una lista cerrada (todos los elementos). No une verbos ni frases.

> 父{ちち}と 母{はは} | mi padre y mi madre

## の dentro de la familia
> 兄{あに}の 子{こ}どもは 四歳{よんさい}です。 | El hijo de mi hermano mayor tiene cuatro años.`,
      items: [
        { id: 'g1001', jp: '姉{あね}は 大阪{おおさか}[に] すんでいます。', es: 'Mi hermana mayor vive en Osaka.',
          blank: [{ t: 'で', why: 'すみます marca el lugar con に, no con で (で es para el lugar donde se realiza una acción).' }, { t: 'を', why: 'を marca el objeto directo.' }, { t: 'へ', why: 'へ indica dirección de movimiento.' }] },
        { id: 'g1002', jp: '父{ちち}[と] 母{はは}は 東京{とうきょう}に すんでいます。', es: 'Mi padre y mi madre viven en Tokio.',
          blank: [{ t: 'の', why: 'Con の sería «la madre de mi padre».' }, { t: 'も', why: 'も significa «también».' }, { t: 'や', why: 'や indica una lista incompleta («entre otros»); aquí son exactamente dos.' }] },
        { id: 'g1003', jp: '兄{あに}の 子{こ}どもは 四歳{よんさい}です。', es: 'El hijo de mi hermano mayor tiene cuatro años.',
          esTraps: [{ es: 'Mi hermano mayor tiene cuatro hijos.', why: '四歳{よんさい} es la edad: cuatro años.' }, { es: 'Mi hermano mayor tiene cuatro años.', why: 'El tema es «el hijo de mi hermano».' }, { es: 'El hijo de mi hermano menor tiene cuatro años.', why: '兄{あに} es hermano mayor.' }] },
        { id: 'g1004', jp: 'どこに すんでいますか。', es: '¿Dónde vives?',
          traps: [{ jp: 'どこで すんでいますか。', why: 'Con すむ el lugar va con に.' }, { jp: 'どこに いますか。', why: 'Significa «¿dónde estás?».' }, { jp: 'だれと すんでいますか。', why: 'Significa «¿con quién vives?».' }] },
        { id: 'g1005', jp: 'マドリードに 家族{かぞく}と すんでいます。', es: 'Vivo en Madrid con mi familia.',
          esTraps: [{ es: 'Mi familia vive en Madrid.', why: 'と aquí significa «con»: vivo con mi familia.' }, { es: 'Vivo solo en Madrid.', why: '家族{かぞく}と es «con mi familia».' }, { es: 'Trabajo en Madrid con mi familia.', why: 'すんでいます es «vivir».' }] },
      ],
    },
  ],
}
