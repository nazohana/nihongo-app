"""Recorta las viñetas de Pepper&Carrot (David Revoy, CC BY 4.0) y genera src/data/manga.ts.
Uso: python vinetas.py <carpeta con las páginas low-res en japonés de peppercarrot.com>
Recorte = x0,y0,x1,y1 sobre la página escalada a 660 px de ancho.
opciones = la correcta primero; las demás llevan el porqué del error."""
import glob, json, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
P = 'Pepper'
V = [
 ('E03P01', (27, 560, 235, 886), P, 'Pepper, una joven bruja, tiende una bolsa al tendero', '店主{てんしゅ}さん、おはようございます。星{ほし}かぼちゃを 8個{はちこ} お願{ねが}いできますか？',
  'Buenos días, señor. ¿Me pone 8 calabazas estrella?',
  [('Buenas noches, señor. ¿Me pone 8 calabazas estrella?', 'おはようございます es «buenos días»; «buenas noches» al llegar es こんばんは.'),
   ('Buenos días, señor. ¿Me pone 4 calabazas estrella?', '8個 (はちこ) son ocho; cuatro sería 4個 (よんこ).'),
   ('Buenos días, señor. ¿Cuánto cuestan las 8 calabazas estrella?', 'お願いできますか sirve para pedir algo; el precio se pregunta con いくらですか.')],
  '〜個 (こ) cuenta objetos pequeños, y お願いできますか es una forma educada de pedir.', [('かぼちゃ', 'calabaza'), ('お願{ねが}いします', 'pedir; por favor')]),
 ('E03P01', (244, 560, 434, 886), 'el tendero', 'Unas manos sostienen una bolsa llena de calabazas', 'はい どうぞ、60{ろくじゅう}Koに なります。',
  'Aquí tiene, son 60 Ko.',
  [('Lo siento, no me quedan.', 'はい どうぞ se dice al entregar algo: sí quedan.'), ('Aquí tiene, son 16 Ko.', '60 es ろくじゅう; 16 sería じゅうろく.'), ('Gracias, vuelva mañana.', 'No dice ありがとう ni あした.')],
  'どうぞ acompaña al gesto de dar algo, y 〜になります es la forma en que un dependiente dice el precio.', [('どうぞ', 'aquí tiene; adelante')]),
 ('E03P02', (27, 9, 633, 271), P, 'Pepper, apurada, habla con el tendero en su puesto de verduras', 'ごめんなさい、4個{よんこ}だけで いいです…',
  'Lo siento, con solo 4 me vale…',
  [('Lo siento, quiero 4 más…', 'だけ es «solo»; «4 más» sería あと4個 o もう4個.'), ('Gracias, estas 4 están muy buenas…', 'ごめんなさい es una disculpa, y いいです aquí significa «está bien así».'), ('Lo siento, solo tengo 14…', '4個 (よんこ) son cuatro.')],
  '〜だけで いいです = «con solo… es suficiente».', [('ごめんなさい', 'lo siento'), ('だけ', 'solo, solamente')]),
 ('E03P02', (27, 742, 326, 886), 'la bruja pelirroja', 'Saffron, una bruja pelirroja, sonríe con malicia', 'あなたは 明日{あした}の 魔法薬{まほうやく}コンテストの 材料{ざいりょう}を 集{あつ}めてる、そうでしょう？',
  'Estás reuniendo ingredientes para el concurso de pociones de mañana, ¿verdad?',
  [('Ayer reuniste ingredientes para el concurso de pociones, ¿verdad?', '明日 (あした) es mañana, y 集めてる es una acción en curso.'), ('Vas a ganar el concurso de pociones de mañana, ¿verdad?', '集める es «reunir», no «ganar» (優勝する).'), ('¿Me das tus ingredientes para el concurso de mañana?', 'そうでしょう？ busca confirmación: «¿a que sí?». No pide nada.')],
  '集めてる es la forma hablada de 集めている: «estar reuniendo».', [('材料{ざいりょう}', 'ingredientes, material'), ('集{あつ}めます', 'reunir, juntar')]),
 ('E03P04', (434, 551, 633, 886), P, 'Carrot, el gato, se hace el dormido', 'キャロット！ 準備{じゅんび}して、一緒{いっしょ}に 材料集{ざいりょうあつ}めに 行{い}くんだから。',
  '¡Carrot! Prepárate, que vamos juntos a buscar ingredientes.',
  [('¡Carrot! Quédate en casa, que voy sola a por ingredientes.', '一緒に es «juntos».'), ('¡Carrot! Despierta, que ya hemos reunido los ingredientes.', '集めに行く es «ir a reunir»: todavía no lo han hecho.'), ('¡Carrot! Prepara la comida, que tengo hambre.', '準備して es «prepárate»; no habla de comer.')],
  'Raíz del verbo + に 行く = «ir a hacer algo».', [('準備{じゅんび}します', 'preparar(se)'), ('一緒{いっしょ}に', 'juntos')]),
 ('E03P07', (27, 533, 633, 886), P, 'Pepper bebe de una taza en un sillón', '今{いま}までで、最高{さいこう}の コーヒー！',
  '¡El mejor café de mi vida!',
  [('¡Ahora quiero un café!', 'No aparece ほしい ni 〜たい: está valorando el que bebe.'), ('¡El café de hoy está muy caliente!', '最高 es «lo mejor»; caliente es 熱い.'), ('¡Otra vez café, qué horror!', '最高 es muy positivo; lo contrario es 最低.')],
  '今までで = «de todos hasta ahora»; 最高の + nombre = «el mejor…».', [('最高{さいこう}', 'lo mejor, genial'), ('コーヒー', 'café')]),
 ('E04P02', (27, 9, 281, 244), P, 'Pepper busca debajo de la cama', '珍{めずら}しい！ ベッドの 下{した}に いないなんて？',
  '¡Qué raro! ¿No está debajo de la cama?',
  [('¡Qué raro! ¿No está encima de la cama?', '下 (した) es «debajo»; «encima» es 上 (うえ).'), ('¡Qué sucio! ¿Cuándo limpié debajo de la cama?', '珍しい es «raro, poco común»; sucio es 汚い.'), ('¡Qué bien! Estaba debajo de la cama.', 'いない es «no está».')],
  'いる / いない se usa con seres vivos. 〜なんて añade sorpresa.', [('珍{めずら}しい', 'raro, poco común'), ('下{した}', 'debajo')]),
 ('E04P03', (25, 200, 633, 588), P, 'Pepper presenta al gato una poción azul', 'さて、私{わたし}の 最新{さいしん}の 傑作{けっさく}を お見{み}せしましょう。天才{てんさい}の 魔法薬{まほうやく}です！',
  'Bueno, voy a enseñarte mi última obra maestra. ¡La poción del genio!',
  [('Bueno, enséñame tu última obra maestra. ¡La poción del genio!', 'お見せしましょう es ella quien ofrece enseñar, y es 私の: suya.'), ('Bueno, bébete mi última obra maestra. ¡La poción del sueño!', '見せる es «enseñar», no «beber», y 天才 es «genio».'), ('Bueno, he perdido mi última obra maestra. ¡La poción del genio!', '見せる es «enseñar»; «perder» es なくす.')],
  'お + raíz + します es una forma humilde: «voy a enseñarle».', [('見{み}せます', 'enseñar, mostrar'), ('天才{てんさい}', 'genio')]),
 ('E04P06', (27, 146, 633, 372), P, 'El gato escribe en una pizarra y Pepper se lleva las manos a la cabeza', '字{じ}を… 書{か}けるの？',
  '¿Sabes… escribir?',
  [('¿Quieres… escribir?', '«Querer escribir» sería 書きたい.'), ('¿Has escrito… tú esto?', '«Has escrito» sería 書いた.'), ('¿Sabes… leer?', '書く es «escribir»; leer es 読む.')],
  '書ける es la forma potencial de 書く: «poder / saber escribir».', [('字{じ}', 'letra, escritura'), ('書{か}きます', 'escribir')]),
 ('E04P07', (27, 9, 633, 343), P, 'Pepper protesta ante una pizarra donde pone E=MC²', '本当{ほんとう}に 全然{ぜんぜん} これが 何{なん}なのか 意味{いみ}が わからない！',
  '¡De verdad que no entiendo nada de lo que es esto!',
  [('¡De verdad que ahora lo entiendo todo!', 'わからない es negativo, y 全然 refuerza la negación: «nada».'), ('¡De verdad que no quiero hacer esto!', 'わからない es «no entender», no «no querer».'), ('¿De verdad has entendido lo que es esto?', 'Habla de sí misma y en negativo.')],
  '全然 + negativo = «nada en absoluto».', [('意味{いみ}', 'significado'), ('全然{ぜんぜん}', '(no) en absoluto')]),
 ('E04P07', (82, 768, 580, 886), P, 'Es de noche; las hormigas piensan en fórmulas junto a la poción derramada', 'おやすみなさい、キャロット。',
  'Buenas noches, Carrot.', [('Buenos días, Carrot.', '«Buenos días» es おはようございます.'), ('Bienvenido a casa, Carrot.', '«Bienvenido a casa» es おかえりなさい.'), ('Hasta mañana en el concurso, Carrot.', 'No nombra ni あした ni el concurso.')],
  'おやすみなさい se dice al ir a dormir; こんばんは es el saludo al encontrarse.', [('おやすみなさい', 'buenas noches (al acostarse)')]),
 ('E07P02', (27, 190, 633, 343), P, 'Pepper sonríe al ver algo', '見{み}つけた！',
  '¡Te encontré!', [('¡Te he perdido!', 'Lo contrario: 見つける es «encontrar».'), ('¡Espérame!', '«Espera» sería 待って.'), ('¡Mírame!', '«Mira» sería 見て.')],
  '見つける (encontrar) se parece a 見る (mirar), pero es otro verbo.', [('見{み}つけます', 'encontrar')]),
 ('E07P02', (27, 360, 633, 712), P, 'Pepper se inclina hacia el gato, que duerme en la hierba', 'ねえ 起{お}きて、お昼寝{ひるね}は おしまい。家{いえ}に 帰{かえ}りましょう！',
  'Eh, despierta, se acabó la siesta. ¡Volvamos a casa!',
  [('Eh, duerme un poco más. ¡Luego volvemos a casa!', '起きて es «despierta».'), ('Eh, despierta, es hora de comer. ¡Entremos en casa!', '昼寝 es «siesta»; la comida de mediodía es 昼ご飯.'), ('Eh, despierta, se acabó la siesta. ¡Salgamos de casa!', '帰る es «volver»; «salir» es 出る.')],
  '起きて es una petición en forma て, y 〜ましょう propone hacer algo juntos.', [('起{お}きます', 'despertarse, levantarse'), ('昼寝{ひるね}', 'siesta'), ('帰{かえ}ります', 'volver (a casa)')]),
 ('E08P01', (27, 401, 633, 509), P, 'Pepper, triste, con el gato a la espalda', 'もうすぐ 誕生日{たんじょうび}なのに、祝{いわ}ってくれる 友達{ともだち}が 誰{だれ}も いない…',
  'Pronto es mi cumpleaños, pero no tengo ningún amigo que lo celebre conmigo…',
  [('Ayer fue mi cumpleaños y no vino ningún amigo…', 'もうすぐ es «dentro de poco»: aún no ha llegado.'), ('Pronto es mi cumpleaños y vendrán todos mis amigos…', '誰もいない es «no hay nadie».'), ('Pronto es el cumpleaños de un amigo y no tengo regalo…', '友達 es quien lo celebraría (祝ってくれる), no quien cumple años.')],
  '〜のに = «aunque, y sin embargo». 誰も + negativo = «nadie».', [('誕生日{たんじょうび}', 'cumpleaños'), ('友達{ともだち}', 'amigo'), ('祝{いわ}います', 'celebrar, felicitar')]),
 ('E08P02', (27, 9, 633, 235), P, 'Pepper, ilusionada, habla con el gato', '魔法薬{まほうやく}コンテストで 会{あ}った 他{ほか}の 魔女{まじょ}を 招待{しょうたい}する？',
  '¿Invitar a las otras brujas que conocí en el concurso de pociones?',
  [('¿Me han invitado las brujas del concurso de pociones?', '招待する es «invitar»; «ser invitado» sería 招待される.'), ('¿Volver a participar en el concurso de pociones?', '招待する es «invitar», no «participar».'), ('¿Invitar a las brujas que van a ir al concurso?', '会った está en pasado: ya las conoció.')],
  'Verbo en pasado + nombre: 会った 魔女 = «las brujas que conocí».', [('魔女{まじょ}', 'bruja'), ('招待{しょうたい}します', 'invitar'), ('会{あ}います', 'encontrarse, conocer')]),
 ('E08P03', (27, 270, 633, 562), P, 'Pepper levanta los brazos ante una mesa con té y pasteles', '準備{じゅんび}は 完了{かんりょう}、あとは 招待{しょうたい}した みんなが 来{く}るのを 待{ま}つだけ。',
  'Todo listo, ya solo queda esperar a que vengan los invitados.',
  [('Aún no está listo, y los invitados ya están aquí.', '完了 es «terminado», y todavía los espera (待つ).'), ('Todo listo, ya solo queda ir a buscar a los invitados.', '待つ es «esperar», no «ir a buscar».'), ('Todo listo, ya solo queda comer sola.', 'みんなが来る: van a venir todos.')],
  'あとは 〜だけ = «ya solo queda…». 来るの を 待つ = «esperar a que venga».', [('待{ま}ちます', 'esperar'), ('来{き}ます', 'venir'), ('みんな', 'todos')]),
 ('E09P02', (27, 342, 633, 595), P, 'Pepper habla con una bruja atrapada por un gigante de piedra', 'みんな 来{き}てくれて とても うれしい！ そういえば、昨日{きのう}の 夜{よる}は どうだった？',
  '¡Qué contenta estoy de que hayáis venido! Por cierto, ¿qué tal anoche?',
  [('¡Qué contenta estoy de que hayáis venido! Por cierto, ¿qué hacéis esta noche?', '昨日の夜 es «anoche»; «esta noche» es 今夜.'), ('¡Qué pena que no vinierais! ¿Qué pasó anoche?', '来てくれて うれしい: sí vinieron y se alegra.'), ('¡Qué contenta estoy de haber venido! ¿Qué tal ayer por la mañana?', 'Vinieron los demás (みんな), y 夜 es «noche».')],
  '〜てくれて うれしい = «me alegra que hagas algo por mí». どうだった？ es el pasado de どう？', [('昨日{きのう}', 'ayer'), ('夜{よる}', 'noche'), ('うれしい', 'contento')]),
 ('E09P05', (27, 678, 633, 886), 'la bruja del sombrero de pico', 'Cuatro brujas corren al atardecer con sus animales en brazos', '工房{こうぼう}へ 運{はこ}びましょう！',
  '¡Llevémoslos al taller!', [('¡Traigámoslos del taller!', 'へ marca hacia dónde van; «desde» sería から.'), ('¡Dejémoslos aquí!', '運ぶ es «transportar, llevar».'), ('¡No los llevéis al taller!', '〜ましょう propone hacerlo; no es una prohibición.')],
  'へ indica dirección, y 〜ましょう = «hagamos…».', [('運{はこ}びます', 'llevar, transportar'), ('工房{こうぼう}', 'taller')]),
 ('E09P07', (27, 380, 633, 624), 'la bruja rubia', 'Dos brujas hablan a los animales, metidos en la cama', '心配{しんぱい}しないで。… すぐに 元{もと}に 戻{もど}るから。',
  'No os preocupéis, que enseguida volveréis a la normalidad.',
  [('Preocupaos, porque no volveréis a la normalidad.', '〜ないで pide que NO se haga algo.'), ('No os mováis, que enseguida vuelvo.', '心配する es «preocuparse», y 元に戻る es «volver al estado anterior».'), ('No os preocupéis, que mañana volveréis a casa.', '元に戻る es «volver a como estaba», y すぐに es «enseguida».')],
  '〜ないで = «no hagas…». から al final da la razón.', [('心配{しんぱい}します', 'preocuparse'), ('すぐに', 'enseguida'), ('戻{もど}ります', 'volver, regresar')]),
 ('E06P01', (27, 726, 633, 886), P, 'Pepper, en la cama, mira a un dragón pato que vuela a su lado', 'でも？ どこに いるの？!',
  'Pero… ¿dónde estoy?', [('Pero… ¿quién eres?', '«Quién» es だれ.'), ('Pero… ¿adónde vas?', '«Ir» es 行く; いる es «estar».'), ('Pero… ¿cuándo has llegado?', '«Cuándo» es いつ.')],
  'に + いる dice dónde está alguien. El の final suaviza la pregunta.', [('どこ', 'dónde'), ('います', 'estar, haber (seres vivos)')]),
 ('E13P04', (27, 362, 633, 530), P, 'Pepper sonríe con los ojos cerrados', 'ほら、この クエスト すっごく 簡単{かんたん}だと 思{おも}わない？',
  'A ver, ¿no te parece que esta misión es facilísima?',
  [('A ver, ¿no te parece que esta misión es dificilísima?', '簡単 es «fácil»; difícil es 難しい.'), ('A ver, ¿te acuerdas de esta misión tan fácil?', '思う es «pensar, creer»; recordar es 覚える o 思い出す.'), ('A ver, esta misión no me parece nada fácil.', '思わない？ con entonación de pregunta es «¿no crees que…?».')],
  '〜と 思う = «creo que…». すっごく es すごく con énfasis.', [('簡単{かんたん}', 'fácil, sencillo'), ('思{おも}います', 'pensar, creer')]),
 ('E13P05', (27, 570, 633, 886), 'Pepper, la de la derecha', 'Un gato gigante muerde a un caballero oscuro', 'キャロット！ それ 離{はな}して！ 今{いま}すぐ！',
  '¡Carrot! ¡Suelta eso! ¡Ahora mismo!', [('¡Carrot! ¡Habla de eso! ¡Ahora mismo!', '離す (soltar) y 話す (hablar) suenan igual, はなす: lo aclaran el kanji y el dibujo.'), ('¡Carrot! ¡Cómete eso! ¡Ahora mismo!', 'Comer es 食べる.'), ('¡Carrot! ¡Suelta eso! ¡Luego, luego!', '今すぐ es «ahora mismo»; luego es あとで.')],
  '離して es la forma て de 離す usada como orden.', [('離{はな}します', 'soltar'), ('今{いま}', 'ahora')]),
 ('E01P02', (27, 310, 633, 575), P, 'Pepper regaña al gato junto al caldero', 'ダメ！ そんな ことしちゃ だめなんだから。',
  '¡No! Eso no se hace.', [('¡Bien! Hazlo otra vez.', 'だめ es «no puede ser, está mal».'), ('¡No! Eso no es mío.', 'こと + する habla de hacer; no de a quién pertenece.'), ('¡No! Eso no lo sé hacer.', '〜しちゃだめ es una prohibición, no falta de habilidad.')],
  'しちゃ だめ es la forma hablada de しては だめ: «no se puede hacer».', [('だめ', 'mal, no se puede'), ('します', 'hacer')]),
]

if __name__ == '__main__':
    src = sys.argv[1]; out = []; n = 0
    (ROOT / 'public/manga').mkdir(exist_ok=True)
    for i, (page, box, who, alt, jp, es, wrong, note, words) in enumerate(V):
        im = Image.open(glob.glob(f'{src}/ja_*{page}.jpg')[0]).convert('RGB'); k = im.width / 660
        im = im.crop(tuple(round(v * k) for v in box))
        if im.width > 860: im = im.resize((860, round(im.height * 860 / im.width)), Image.LANCZOS)
        f = ROOT / f'public/manga/{i + 1:02d}.webp'; im.save(f, quality=72, method=6); n += f.stat().st_size
        out.append(dict(id=f'{i + 1:02d}', credit=f"Pepper&Carrot, episodio {int(page[1:3])}, de David Revoy (peppercarrot.com). {'Versión japonesa: colaboradores de Pepper&Carrot' if page[1:3] == '13' else 'Traducción al japonés: guruguru'}. CC BY 4.0. Viñeta recortada.", who=who, alt=alt, jp=jp, es=es, wrong=[dict(es=a, why=b) for a, b in wrong], note=note, words=[dict(jp=a, es=b) for a, b in words]))
    (ROOT / 'src/data/manga.ts').write_text('// Generado por scripts/vinetas.py: no editar a mano.\nexport interface MangaPanel { id: string; credit: string; who: string; alt: string; jp: string; es: string; wrong: { es: string; why: string }[]; note: string; words: { jp: string; es: string }[] }\n\nexport const MANGA: MangaPanel[] = ' + json.dumps(out, ensure_ascii=False, indent=1) + '\n')
    print(len(out), 'viñetas', n // 1024, 'KB')
