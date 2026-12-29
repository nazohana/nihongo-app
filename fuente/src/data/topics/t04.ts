import type { Topic } from '../../lib/types'

export const t04: Topic = {
  id: 't04',
  title: 'Comida',
  jp: 'たべもの',
  intro: `En esta ruta aprendes a hablar de lo que comes y bebes, de lo que te gusta y de dónde comes. Introduce los **verbos en forma ます** y dos partículas clave: **を** (objeto) y **で** (lugar de la acción).

> 朝{あさ}ご飯{はん}に パンを 食{た}べます。 | En el desayuno como pan.
> すしが 好{す}きです。 | Me gusta el sushi.

## Qué verás
- **好{す}きです / 好{す}きじゃ ありません** y **上手{じょうず}・下手{へた}**
- El objeto directo con **を**
- El lugar de una acción con **で**
- Frecuencia: **よく・ときどき・あまり・ぜんぜん**`,
  subtopics: [
    {
      id: 't04s1',
      title: '4.1 好{す}きです y 上手{じょうず}です',
      theory: `## 〜が 好{す}きです
Lo que gusta se marca con **が** (no con を). 好{す}き es un adjetivo な.

> 私{わたし}は 肉{にく}が 好{す}きです。 | Me gusta la carne.
> 野菜{やさい}は 好{す}きじゃ ありません。 | No me gustan las verduras.

En negativo se suele cambiar が por **は** para marcar el contraste.

## 〜が 上手{じょうず}です / 下手{へた}です
Igual que 好{す}き: ser hábil o torpe en algo se marca con **が**. 上手{じょうず} no se usa para uno mismo (suena presumido).

> マリアさんは 料理{りょうり}が 上手{じょうず}です。 | María cocina muy bien.

## Preguntar
> どんな 料理{りょうり}が 好{す}きですか。 | ¿Qué tipo de comida te gusta?
> 何{なに}が 好{す}きですか。 | ¿Qué te gusta?`,
      vocab: ['comida-肉', 'comida-魚', 'comida-野菜', 'comida-すし', 'adjNa-好き'],
      items: [
        { id: 'g1101', jp: '私{わたし}は 肉{にく}[が] 好{す}きです。', es: 'Me gusta la carne.',
          blank: [{ t: 'を', why: '好{す}き es un adjetivo, no un verbo de acción: lo que gusta se marca con が.' }, { t: 'で', why: 'で marca lugar o medio.' }, { t: 'に', why: 'に marca destino o tiempo.' }],
          traps: [{ jp: '私{わたし}は 肉{にく}を 好{す}きです。', why: '好{す}き pide が, no を.' }, { jp: '私{わたし}は 肉{にく}が 好{す}きじゃ ありません。', why: 'Es negativa: «no me gusta».' }, { jp: '私{わたし}は 魚{さかな}が 好{す}きです。', why: '魚{さかな} es «pescado».' }] },
        { id: 'g1102', jp: '野菜{やさい}は 好{す}き[じゃ ありません]。', es: 'No me gustan las verduras.',
          blank: [{ t: 'くないです', why: '〜くないです es la negación de adjetivos い. 好{す}き es な: じゃ ありません.' }, { t: 'です', why: 'です es afirmativo.' }, { t: 'ません', why: '〜ません es para verbos; 好{す}き es adjetivo.' }],
          esTraps: [{ es: 'Me gustan las verduras.', why: 'じゃ ありません es negativo.' }, { es: 'No me gusta la fruta.', why: '野菜{やさい} es «verdura»; fruta es 果物{くだもの}.' }, { es: 'No como verduras.', why: 'Habla de gustos (好{す}き), no de comer.' }] },
        { id: 'g1103', jp: 'マリアさんは 料理{りょうり}[が] 上手{じょうず}です。', es: 'María cocina muy bien.',
          blank: [{ t: 'を', why: '上手{じょうず} es un adjetivo: aquello en lo que se es hábil va con が.' }, { t: 'の', why: 'Con の sería «la comida de María».' }, { t: 'で', why: 'で no marca la habilidad.' }] },
        { id: 'g1104', jp: 'どんな 料理{りょうり}が 好{す}きですか。', es: '¿Qué tipo de comida te gusta?',
          esTraps: [{ es: '¿Qué comida estás cocinando?', why: '好{す}きですか pregunta por gustos.' }, { es: '¿Te gusta cocinar?', why: 'どんな pide el tipo: «¿qué tipo de…?».' }, { es: '¿Qué comida no te gusta?', why: 'No hay negación.' }] },
        { id: 'g1105', jp: '日本{にほん}の 料理{りょうり}が 大好{だいす}きです。', es: 'Me encanta la comida japonesa.',
          esTraps: [{ es: 'Me gusta un poco la comida japonesa.', why: '大好{だいす}き es «encantar», más fuerte que 好{す}き.' }, { es: 'Cocino muy bien comida japonesa.', why: 'Para «hábil» sería 上手{じょうず}.' }, { es: 'La comida japonesa es grande.', why: '大{だい} aquí intensifica 好{す}き.' }] },
      ],
    },
    {
      id: 't04s2',
      title: '4.2 Verbos ます y el objeto を',
      theory: `## La forma ます
Es la forma educada de los verbos. Sirve para presente habitual y futuro.

| afirmativo | negativo |
|---|---|
| 食{た}べます (como) | 食{た}べません (no como) |
| 飲{の}みます (bebo) | 飲{の}みません (no bebo) |

## を: el objeto directo
Lo que se come, bebe, lee o ve va con **を** (se pronuncia «o»).

> パンを 食{た}べます。 | Como pan.
> コーヒーを 飲{の}みます。 | Bebo café.
> 何{なに}を 食{た}べますか。 | ¿Qué comes?

## Comidas del día con に
> 朝{あさ}ご飯{はん}に パンを 食{た}べます。 | En el desayuno como pan.`,
      vocab: ['verbos-食べます', 'verbos-飲みます', 'comida-パン', 'comida-お茶', 'comida-卵'],
      items: [
        { id: 'g1201', jp: 'パン[を] 食{た}べます。', es: 'Como pan.',
          blank: [{ t: 'が', why: '食{た}べます es un verbo de acción: lo que se come va con を.' }, { t: 'で', why: 'で indica dónde o con qué; aquí falta el objeto.' }, { t: 'は', why: 'は marca el tema; el objeto de comer se marca con を.' }] },
        { id: 'g1202', jp: 'お酒{さけ}は [飲{の}みません]。', es: 'No bebo alcohol.',
          blank: [{ t: '飲{の}みます', why: 'Es afirmativo: «bebo».' }, { t: '飲{の}みませんか', why: 'Con か es una invitación: «¿bebemos?».' }, { t: '食{た}べません', why: 'El alcohol se bebe: 飲{の}みます.' }],
          esTraps: [{ es: 'Bebo alcohol.', why: '〜ません es negativo.' }, { es: 'No bebo té.', why: 'お酒{さけ} es «alcohol / sake».' }, { es: '¿No bebes alcohol?', why: 'No termina en か.' }] },
        { id: 'g1203', jp: '朝{あさ}ご飯{はん}に 卵{たまご}を 食{た}べます。', es: 'En el desayuno como huevos.',
          esTraps: [{ es: 'En la cena como huevos.', why: '朝{あさ}ご飯{はん} es el desayuno.' }, { es: 'Por la mañana compro huevos.', why: '食{た}べます es comer.' }, { es: 'En el desayuno no como huevos.', why: '食{た}べます es afirmativo.' }] },
        { id: 'g1204', jp: '何{なに}を 飲{の}みますか。', es: '¿Qué bebes?',
          traps: [{ jp: '何{なに}が 飲{の}みますか。', why: 'El objeto de 飲{の}みます va con を.' }, { jp: '何{なに}を 食{た}べますか。', why: 'Es «¿qué comes?».' }, { jp: '何{なに}を 飲{の}みませんか。', why: 'Es negativo/invitación.' }] },
        { id: 'g1205', jp: '毎朝{まいあさ} コーヒー[を] 飲{の}みます。', es: 'Cada mañana bebo café.',
          blank: [{ t: 'に', why: 'に no marca el objeto de beber.' }, { t: 'が', why: 'が no marca el objeto de un verbo de acción.' }, { t: 'の', why: 'の une sustantivos.' }] },
      ],
    },
    {
      id: 't04s3',
      title: '4.3 Lugar de la acción: で',
      theory: `## で: dónde ocurre la acción
**で** marca el lugar donde se **hace** algo. No confundir con **に**, que marca dónde **está** algo o adónde se va.

> レストランで 晩{ばん}ご飯{はん}を 食{た}べます。 | Ceno en un restaurante.
> どこで 昼{ひる}ご飯{はん}を 食{た}べますか。 | ¿Dónde comes a mediodía?

## Orden habitual
**[tiempo] [lugar]で [objeto]を [verbo]**

> 日曜日{にちようび}に 家{いえ}で ラーメンを 作{つく}ります。 | El domingo hago ramen en casa.`,
      items: [
        { id: 'g1301', jp: 'レストラン[で] 晩{ばん}ご飯{はん}を 食{た}べます。', es: 'Ceno en un restaurante.',
          blank: [{ t: 'に', why: 'に marca dónde está algo o adónde vas. Para el lugar de una acción (comer) se usa で.' }, { t: 'を', why: 'Ya hay un を para el objeto (晩{ばん}ご飯{はん}).' }, { t: 'へ', why: 'へ indica dirección de movimiento.' }],
          traps: [{ jp: 'レストランに 晩{ばん}ご飯{はん}を 食{た}べます。', why: 'El lugar de la acción va con で, no con に.' }, { jp: 'レストランで 昼{ひる}ご飯{はん}を 食{た}べます。', why: '昼{ひる}ご飯{はん} es la comida de mediodía.' }, { jp: 'レストランで 晩{ばん}ご飯{はん}を 食{た}べません。', why: 'Es negativo.' }] },
        { id: 'g1302', jp: '[どこ]で 昼{ひる}ご飯{はん}を 食{た}べますか。', es: '¿Dónde comes a mediodía?',
          blank: [{ t: 'だれ', why: 'だれで no tiene sentido; «dónde» es どこ.' }, { t: '何{なに}', why: '何{なに}で significa «¿con qué?/¿en qué?».' }, { t: 'いつ', why: 'いつ es «cuándo» y no lleva で.' }] },
        { id: 'g1303', jp: '家{いえ}で ラーメンを 作{つく}ります。', es: 'Hago ramen en casa.',
          esTraps: [{ es: 'Como ramen en casa.', why: '作{つく}ります es «hacer, preparar».' }, { es: 'Voy a casa a comer ramen.', why: 'No hay verbo de movimiento.' }, { es: 'Compro ramen en casa.', why: 'Comprar es 買{か}います.' }] },
        { id: 'g1304', jp: '駅{えき}の 店{みせ}で お茶{ちゃ}を 買{か}います。', es: 'Compro té en la tienda de la estación.',
          esTraps: [{ es: 'Bebo té en la tienda de la estación.', why: '買{か}います es comprar.' }, { es: 'Compro té en la estación y voy a la tienda.', why: '駅{えき}の 店{みせ} = «la tienda de la estación».' }, { es: 'Compro café en la tienda de la estación.', why: 'お茶{ちゃ} es té.' }] },
        { id: 'g1305', jp: '友{とも}だちと 喫茶店{きっさてん}で コーヒーを 飲{の}みます。', es: 'Tomo café con un amigo en una cafetería.',
          esTraps: [{ es: 'Tomo café con un amigo en un restaurante.', why: '喫茶店{きっさてん} es una cafetería.' }, { es: 'Mi amigo toma café en la cafetería.', why: '友{とも}だちと = «con un amigo»; el sujeto soy yo.' }, { es: 'Tomo té con un amigo en una cafetería.', why: 'コーヒー es café.' }] },
      ],
    },
    {
      id: 't04s4',
      title: '4.4 Frecuencia: よく・ときどき・あまり・ぜんぜん',
      theory: `## Adverbios de frecuencia
| adverbio | significado | verbo |
|---|---|---|
| いつも | siempre | afirmativo |
| よく | a menudo | afirmativo |
| ときどき | a veces | afirmativo |
| あまり | no mucho | **negativo** |
| ぜんぜん | nada, nunca | **negativo** |

**あまり** y **ぜんぜん** van siempre con el verbo en negativo.

> よく 魚{さかな}を 食{た}べます。 | Como pescado a menudo.
> お酒{さけ}は あまり 飲{の}みません。 | No bebo mucho alcohol.
> 肉{にく}は ぜんぜん 食{た}べません。 | No como nada de carne.

## Cantidad: たくさん・すこし
> 野菜{やさい}を たくさん 食{た}べます。 | Como muchas verduras.

**たくさん** va delante del verbo. Delante de un sustantivo lleva **の**:
> たくさんの 人{ひと}が います。 | Hay mucha gente.

**あまり** también sirve para el grado, no solo para la frecuencia:
> 魚{さかな}は あまり 好{す}きじゃ ありません。 | No me gusta mucho el pescado.`,
      items: [
        { id: 'g1401', jp: 'お酒{さけ}は [あまり] 飲{の}みません。', es: 'No bebo mucho alcohol.',
          blank: [{ t: 'よく', why: 'よく («a menudo») va con verbo afirmativo.' }, { t: 'ときどき', why: 'ときどき («a veces») va con verbo afirmativo.' }, { t: 'いつも', why: 'いつも («siempre») va con verbo afirmativo.' }] },
        { id: 'g1402', jp: '[よく] 魚{さかな}を 食{た}べます。', es: 'Como pescado a menudo.',
          blank: [{ t: 'あまり', why: 'あまり necesita el verbo en negativo.' }, { t: 'ぜんぜん', why: 'ぜんぜん necesita el verbo en negativo.' }, { t: 'たくさん', why: 'たくさん es «mucho» (cantidad), no frecuencia «a menudo».' }] },
        { id: 'g1403', jp: '肉{にく}は ぜんぜん 食{た}べません。', es: 'No como nada de carne.',
          esTraps: [{ es: 'No como mucha carne.', why: 'ぜんぜん es «nada»; «no mucho» sería あまり.' }, { es: 'A veces como carne.', why: 'Sería ときどき 食{た}べます.' }, { es: 'Como mucha carne.', why: 'El verbo es negativo.' }] },
        { id: 'g1404', jp: 'ときどき ラーメンを 食{た}べます。', es: 'A veces como ramen.',
          traps: [{ jp: 'ときどき ラーメンを 食{た}べません。', why: 'ときどき va con verbo afirmativo.' }, { jp: 'よく ラーメンを 食{た}べます。', why: 'よく es «a menudo».' }, { jp: 'あまり ラーメンを 食{た}べます。', why: 'あまり necesita negativo.' }] },
        { id: 'g1405', jp: '野菜{やさい}を たくさん 食{た}べます。', es: 'Como muchas verduras.',
          esTraps: [{ es: 'Como verduras a menudo.', why: 'たくさん indica cantidad, no frecuencia.' }, { es: 'Como un poco de verdura.', why: '«Un poco» sería すこし.' }, { es: 'Como mucha fruta.', why: '野菜{やさい} es verdura.' }] },
        { id: 'g1406', jp: 'レストランに [たくさんの] 人{ひと}が います。', es: 'En el restaurante hay mucha gente.',
          blank: [{ t: 'たくさんな', why: 'たくさん no es un adjetivo な: delante de un sustantivo lleva の.' }, { t: 'よくの', why: 'よく es «a menudo» y no lleva の.' }, { t: 'とても', why: 'とても es «muy»: va con adjetivos, no con sustantivos.' }] },
      ],
    },
  ],
}
