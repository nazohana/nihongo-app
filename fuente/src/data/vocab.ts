import type { VocabWord } from '../lib/types'

// Vocabulario N5 por categorías. Fuentes: Minna no Nihongo I (MN + lección), Marugoto A1 (M + lección), lista N5 de Hanabira.
export const VOCAB_CATS: { id: string; title: string }[] = [
 {
  "id": "paises",
  "title": "Países, idiomas y nacionalidades"
 },
 {
  "id": "profesiones",
  "title": "Profesiones y trabajo"
 },
 {
  "id": "familia",
  "title": "Familia"
 },
 {
  "id": "personas",
  "title": "Personas y pronombres"
 },
 {
  "id": "numeros",
  "title": "Números y contadores"
 },
 {
  "id": "tiempo",
  "title": "Horas, días y fechas"
 },
 {
  "id": "comida",
  "title": "Comida y bebida"
 },
 {
  "id": "casa",
  "title": "Casa y objetos"
 },
 {
  "id": "ciudad",
  "title": "Lugares de la ciudad"
 },
 {
  "id": "transporte",
  "title": "Transporte y direcciones"
 },
 {
  "id": "compras",
  "title": "Ropa, colores y compras"
 },
 {
  "id": "aficiones",
  "title": "Aficiones y ocio"
 },
 {
  "id": "clima",
  "title": "Tiempo y estaciones"
 },
 {
  "id": "cuerpo",
  "title": "Cuerpo: cara y partes del cuerpo"
 },
 {
  "id": "salud",
  "title": "Órganos y salud"
 },
 {
  "id": "verbos",
  "title": "Verbos básicos"
 },
 {
  "id": "adjI",
  "title": "Adjetivos い"
 },
 {
  "id": "adjNa",
  "title": "Adjetivos な"
 },
 {
  "id": "expresiones",
  "title": "Saludos y expresiones"
 }
]

export const VOCAB: VocabWord[] = [
{
"id": "paises-日本",
"jp": "日本{にほん}",
"es": "Japón",
"cat": "paises",
"src": "MN1"
},
{
"id": "paises-日本人",
"jp": "日本人{にほんじん}",
"es": "japonés/a (persona)",
"cat": "paises",
"src": "M3"
},
{
"id": "paises-日本語",
"jp": "日本語{にほんご}",
"es": "japonés (idioma)",
"cat": "paises",
"src": "M3"
},
{
"id": "paises-スペイン",
"jp": "スペイン",
"es": "España",
"cat": "paises",
"src": "MN1"
},
{
"id": "paises-スペイン人",
"jp": "スペイン人{じん}",
"es": "español/a (persona)",
"cat": "paises",
"src": "MN1"
},
{
"id": "paises-スペイン語",
"jp": "スペイン語{ご}",
"es": "español (idioma)",
"cat": "paises",
"src": "M3"
},
{
"id": "paises-アメリカ",
"jp": "アメリカ",
"es": "Estados Unidos",
"cat": "paises",
"src": "MN1"
},
{
"id": "paises-イギリス",
"jp": "イギリス",
"es": "Reino Unido",
"cat": "paises",
"src": "MN1"
},
{
"id": "paises-英語",
"jp": "英語{えいご}",
"es": "inglés (idioma)",
"cat": "paises",
"src": "MN2"
},
{
"id": "paises-中国",
"jp": "中国{ちゅうごく}",
"es": "China",
"cat": "paises",
"src": "MN1"
},
{
"id": "paises-中国語",
"jp": "中国語{ちゅうごくご}",
"es": "chino (idioma)",
"cat": "paises",
"src": "M3"
},
{
"id": "paises-韓国",
"jp": "韓国{かんこく}",
"es": "Corea del Sur",
"cat": "paises",
"src": "MN1"
},
{
"id": "paises-フランス",
"jp": "フランス",
"es": "Francia",
"cat": "paises",
"src": "MN1"
},
{
"id": "paises-ドイツ",
"jp": "ドイツ",
"es": "Alemania",
"cat": "paises",
"src": "MN1"
},
{
"id": "paises-メキシコ",
"jp": "メキシコ",
"es": "México",
"cat": "paises",
"src": "MN1"
},
{
"id": "paises-ブラジル",
"jp": "ブラジル",
"es": "Brasil",
"cat": "paises",
"src": "MN1"
},
{
"id": "paises-国",
"jp": "国{くに}",
"es": "país",
"cat": "paises",
"src": "M3"
},
{
"id": "paises-外国",
"jp": "外国{がいこく}",
"es": "país extranjero",
"cat": "paises",
"src": "M3"
},
{
"id": "paises-外国人",
"jp": "外国人{がいこくじん}",
"es": "extranjero/a (persona)",
"cat": "paises",
"src": "M3"
},
{
"id": "paises-ことば",
"jp": "ことば",
"es": "idioma; palabra",
"cat": "paises",
"src": "M3"
},
{
"id": "profesiones-先生",
"jp": "先生{せんせい}",
"es": "profesor/a",
"cat": "profesiones",
"src": "MN1"
},
{
"id": "profesiones-学生",
"jp": "学生{がくせい}",
"es": "estudiante",
"cat": "profesiones",
"src": "MN1"
},
{
"id": "profesiones-会社員",
"jp": "会社員{かいしゃいん}",
"es": "empleado/a de empresa",
"cat": "profesiones",
"src": "MN1"
},
{
"id": "profesiones-銀行員",
"jp": "銀行員{ぎんこういん}",
"es": "empleado/a de banco",
"cat": "profesiones",
"src": "MN1"
},
{
"id": "profesiones-医者",
"jp": "医者{いしゃ}",
"es": "médico/a",
"cat": "profesiones",
"src": "MN1"
},
{
"id": "profesiones-エンジニア",
"jp": "エンジニア",
"es": "ingeniero/a",
"cat": "profesiones",
"src": "MN1"
},
{
"id": "profesiones-研究者",
"jp": "研究者{けんきゅうしゃ}",
"es": "investigador/a",
"cat": "profesiones",
"src": "MN1"
},
{
"id": "profesiones-主婦",
"jp": "主婦{しゅふ}",
"es": "ama de casa",
"cat": "profesiones",
"src": "M3"
},
{
"id": "profesiones-留学生",
"jp": "留学生{りゅうがくせい}",
"es": "estudiante extranjero/a",
"cat": "profesiones",
"src": "M3"
},
{
"id": "profesiones-会社",
"jp": "会社{かいしゃ}",
"es": "empresa",
"cat": "profesiones",
"src": "MN2"
},
{
"id": "profesiones-仕事",
"jp": "仕事{しごと}",
"es": "trabajo",
"cat": "profesiones",
"src": "M3"
},
{
"id": "profesiones-大学",
"jp": "大学{だいがく}",
"es": "universidad",
"cat": "profesiones",
"src": "MN1"
},
{
"id": "profesiones-病院",
"jp": "病院{びょういん}",
"es": "hospital",
"cat": "profesiones",
"src": "MN1"
},
{
"id": "familia-家族",
"jp": "家族{かぞく}",
"es": "familia",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-父",
"jp": "父{ちち}",
"es": "(mi) padre",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-母",
"jp": "母{はは}",
"es": "(mi) madre",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-兄",
"jp": "兄{あに}",
"es": "(mi) hermano mayor",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-姉",
"jp": "姉{あね}",
"es": "(mi) hermana mayor",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-弟",
"jp": "弟{おとうと}",
"es": "hermano menor",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-妹",
"jp": "妹{いもうと}",
"es": "hermana menor",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-お父さん",
"jp": "お父{とう}さん",
"es": "padre (de otra persona)",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-お母さん",
"jp": "お母{かあ}さん",
"es": "madre (de otra persona)",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-お兄さん",
"jp": "お兄{にい}さん",
"es": "hermano mayor (de otra persona)",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-お姉さん",
"jp": "お姉{ねえ}さん",
"es": "hermana mayor (de otra persona)",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-両親",
"jp": "両親{りょうしん}",
"es": "padres",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-子ども",
"jp": "子{こ}ども",
"es": "hijo/a; niño/a",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-夫",
"jp": "夫{おっと}",
"es": "(mi) marido",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-妻",
"jp": "妻{つま}",
"es": "(mi) mujer; esposa",
"cat": "familia",
"src": "M4"
},
{
"id": "familia-兄弟",
"jp": "兄弟{きょうだい}",
"es": "hermanos",
"cat": "familia",
"src": "M4"
},
{
"id": "personas-私",
"jp": "私{わたし}",
"es": "yo",
"cat": "personas",
"src": "MN1"
},
{
"id": "personas-あなた",
"jp": "あなた",
"es": "tú; usted",
"cat": "personas",
"src": "MN1"
},
{
"id": "personas-あの人",
"jp": "あの人{ひと}",
"es": "aquella persona",
"cat": "personas",
"src": "MN1"
},
{
"id": "personas-あの方",
"jp": "あの方{かた}",
"es": "aquella persona (cortés)",
"cat": "personas",
"src": "MN1"
},
{
"id": "personas-だれ",
"jp": "だれ",
"es": "quién",
"cat": "personas",
"src": "MN1"
},
{
"id": "personas-どなた",
"jp": "どなた",
"es": "quién (cortés)",
"cat": "personas",
"src": "MN1"
},
{
"id": "personas-男の人",
"jp": "男{おとこ}の人{ひと}",
"es": "hombre",
"cat": "personas",
"src": "MN10"
},
{
"id": "personas-女の人",
"jp": "女{おんな}の人{ひと}",
"es": "mujer",
"cat": "personas",
"src": "MN10"
},
{
"id": "personas-男の子",
"jp": "男{おとこ}の子{こ}",
"es": "niño",
"cat": "personas",
"src": "MN10"
},
{
"id": "personas-女の子",
"jp": "女{おんな}の子{こ}",
"es": "niña",
"cat": "personas",
"src": "MN10"
},
{
"id": "personas-友だち",
"jp": "友{とも}だち",
"es": "amigo/a",
"cat": "personas",
"src": "MN5"
},
{
"id": "personas-みなさん",
"jp": "みなさん",
"es": "todos ustedes",
"cat": "personas",
"src": "MN1"
},
{
"id": "numeros-ゼロ",
"jp": "ゼロ",
"es": "cero",
"cat": "numeros",
"src": "MN4"
},
{
"id": "numeros-一",
"jp": "一{いち}",
"es": "uno",
"cat": "numeros",
"src": "MN1"
},
{
"id": "numeros-二",
"jp": "二{に}",
"es": "dos",
"cat": "numeros",
"src": "MN1"
},
{
"id": "numeros-三",
"jp": "三{さん}",
"es": "tres",
"cat": "numeros",
"src": "MN1"
},
{
"id": "numeros-四",
"jp": "四{よん}",
"es": "cuatro",
"cat": "numeros",
"src": "MN1"
},
{
"id": "numeros-五",
"jp": "五{ご}",
"es": "cinco",
"cat": "numeros",
"src": "MN1"
},
{
"id": "numeros-六",
"jp": "六{ろく}",
"es": "seis",
"cat": "numeros",
"src": "MN1"
},
{
"id": "numeros-七",
"jp": "七{なな}",
"es": "siete",
"cat": "numeros",
"src": "MN1"
},
{
"id": "numeros-八",
"jp": "八{はち}",
"es": "ocho",
"cat": "numeros",
"src": "MN1"
},
{
"id": "numeros-九",
"jp": "九{きゅう}",
"es": "nueve",
"cat": "numeros",
"src": "MN1"
},
{
"id": "numeros-十",
"jp": "十{じゅう}",
"es": "diez",
"cat": "numeros",
"src": "MN1"
},
{
"id": "numeros-百",
"jp": "百{ひゃく}",
"es": "cien",
"cat": "numeros",
"src": "MN3"
},
{
"id": "numeros-千",
"jp": "千{せん}",
"es": "mil",
"cat": "numeros",
"src": "MN3"
},
{
"id": "numeros-一万",
"jp": "一万{いちまん}",
"es": "diez mil",
"cat": "numeros",
"src": "MN3"
},
{
"id": "numeros-一つ",
"jp": "一{ひと}つ",
"es": "una (cosa)",
"cat": "numeros",
"src": "MN11"
},
{
"id": "numeros-二つ",
"jp": "二{ふた}つ",
"es": "dos (cosas)",
"cat": "numeros",
"src": "MN11"
},
{
"id": "numeros-三つ",
"jp": "三{みっ}つ",
"es": "tres (cosas)",
"cat": "numeros",
"src": "MN11"
},
{
"id": "numeros-一人",
"jp": "一人{ひとり}",
"es": "una persona",
"cat": "numeros",
"src": "MN11"
},
{
"id": "numeros-二人",
"jp": "二人{ふたり}",
"es": "dos personas",
"cat": "numeros",
"src": "MN11"
},
{
"id": "numeros-いくつ",
"jp": "いくつ",
"es": "cuántos (cosas); cuántos años",
"cat": "numeros",
"src": "MN11"
},
{
"id": "numeros-何歳",
"jp": "何歳{なんさい}",
"es": "cuántos años",
"cat": "numeros",
"src": "MN1"
},
{
"id": "numeros-いくら",
"jp": "いくら",
"es": "cuánto cuesta",
"cat": "numeros",
"src": "MN3"
},
{
"id": "tiempo-今",
"jp": "今{いま}",
"es": "ahora",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-〜時",
"jp": "〜時{じ}",
"es": "… en punto (hora)",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-〜分",
"jp": "〜分{ふん}",
"es": "… minutos",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-半",
"jp": "半{はん}",
"es": "y media",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-午前",
"jp": "午前{ごぜん}",
"es": "a.m.; por la mañana",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-午後",
"jp": "午後{ごご}",
"es": "p.m.; por la tarde",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-朝",
"jp": "朝{あさ}",
"es": "mañana (parte del día)",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-昼",
"jp": "昼{ひる}",
"es": "mediodía",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-晩",
"jp": "晩{ばん}",
"es": "noche",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-夜",
"jp": "夜{よる}",
"es": "noche",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-今日",
"jp": "今日{きょう}",
"es": "hoy",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-昨日",
"jp": "昨日{きのう}",
"es": "ayer",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-明日",
"jp": "明日{あした}",
"es": "mañana (día)",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-毎日",
"jp": "毎日{まいにち}",
"es": "todos los días",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-月曜日",
"jp": "月曜日{げつようび}",
"es": "lunes",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-火曜日",
"jp": "火曜日{かようび}",
"es": "martes",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-水曜日",
"jp": "水曜日{すいようび}",
"es": "miércoles",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-木曜日",
"jp": "木曜日{もくようび}",
"es": "jueves",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-金曜日",
"jp": "金曜日{きんようび}",
"es": "viernes",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-土曜日",
"jp": "土曜日{どようび}",
"es": "sábado",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-日曜日",
"jp": "日曜日{にちようび}",
"es": "domingo",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "tiempo-先週",
"jp": "先週{せんしゅう}",
"es": "la semana pasada",
"cat": "tiempo",
"src": "MN5"
},
{
"id": "tiempo-今週",
"jp": "今週{こんしゅう}",
"es": "esta semana",
"cat": "tiempo",
"src": "MN5"
},
{
"id": "tiempo-来週",
"jp": "来週{らいしゅう}",
"es": "la semana que viene",
"cat": "tiempo",
"src": "MN5"
},
{
"id": "tiempo-誕生日",
"jp": "誕生日{たんじょうび}",
"es": "cumpleaños",
"cat": "tiempo",
"src": "MN5"
},
{
"id": "tiempo-休み",
"jp": "休{やす}み",
"es": "descanso; vacaciones",
"cat": "tiempo",
"src": "MN4"
},
{
"id": "comida-ご飯",
"jp": "ご飯{はん}",
"es": "arroz cocido; comida",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-朝ご飯",
"jp": "朝{あさ}ご飯{はん}",
"es": "desayuno",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-昼ご飯",
"jp": "昼{ひる}ご飯{はん}",
"es": "almuerzo",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-晩ご飯",
"jp": "晩{ばん}ご飯{はん}",
"es": "cena",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-パン",
"jp": "パン",
"es": "pan",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-卵",
"jp": "卵{たまご}",
"es": "huevo",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-肉",
"jp": "肉{にく}",
"es": "carne",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-魚",
"jp": "魚{さかな}",
"es": "pescado",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-野菜",
"jp": "野菜{やさい}",
"es": "verdura",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-果物",
"jp": "果物{くだもの}",
"es": "fruta",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-水",
"jp": "水{みず}",
"es": "agua",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-お茶",
"jp": "お茶{ちゃ}",
"es": "té (japonés)",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-紅茶",
"jp": "紅茶{こうちゃ}",
"es": "té negro",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-牛乳",
"jp": "牛乳{ぎゅうにゅう}",
"es": "leche",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-コーヒー",
"jp": "コーヒー",
"es": "café",
"cat": "comida",
"src": "MN2"
},
{
"id": "comida-ジュース",
"jp": "ジュース",
"es": "zumo",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-ビール",
"jp": "ビール",
"es": "cerveza",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-お酒",
"jp": "お酒{さけ}",
"es": "sake; alcohol",
"cat": "comida",
"src": "MN6"
},
{
"id": "comida-すし",
"jp": "すし",
"es": "sushi",
"cat": "comida",
"src": "M5"
},
{
"id": "comida-ラーメン",
"jp": "ラーメン",
"es": "ramen",
"cat": "comida",
"src": "M6"
},
{
"id": "comida-カレー",
"jp": "カレー",
"es": "curry",
"cat": "comida",
"src": "M6"
},
{
"id": "comida-りんご",
"jp": "りんご",
"es": "manzana",
"cat": "comida",
"src": "MN11"
},
{
"id": "comida-みかん",
"jp": "みかん",
"es": "mandarina",
"cat": "comida",
"src": "MN11"
},
{
"id": "comida-食べ物",
"jp": "食{た}べ物{もの}",
"es": "comida",
"cat": "comida",
"src": "M5"
},
{
"id": "comida-飲み物",
"jp": "飲{の}み物{もの}",
"es": "bebida",
"cat": "comida",
"src": "M5"
},
{
"id": "comida-レストラン",
"jp": "レストラン",
"es": "restaurante",
"cat": "comida",
"src": "MN6"
},
{
"id": "casa-家",
"jp": "家{いえ}",
"es": "casa",
"cat": "casa",
"src": "M7"
},
{
"id": "casa-うち",
"jp": "うち",
"es": "casa; hogar",
"cat": "casa",
"src": "M7"
},
{
"id": "casa-部屋",
"jp": "部屋{へや}",
"es": "habitación",
"cat": "casa",
"src": "M8"
},
{
"id": "casa-アパート",
"jp": "アパート",
"es": "apartamento",
"cat": "casa",
"src": "M7"
},
{
"id": "casa-台所",
"jp": "台所{だいどころ}",
"es": "cocina",
"cat": "casa",
"src": "M7"
},
{
"id": "casa-トイレ",
"jp": "トイレ",
"es": "lavabo; aseo",
"cat": "casa",
"src": "MN3"
},
{
"id": "casa-おふろ",
"jp": "おふろ",
"es": "baño (bañera)",
"cat": "casa",
"src": "M7"
},
{
"id": "casa-窓",
"jp": "窓{まど}",
"es": "ventana",
"cat": "casa",
"src": "MN10"
},
{
"id": "casa-ドア",
"jp": "ドア",
"es": "puerta",
"cat": "casa",
"src": "MN10"
},
{
"id": "casa-机",
"jp": "机{つくえ}",
"es": "mesa de estudio; escritorio",
"cat": "casa",
"src": "MN2"
},
{
"id": "casa-いす",
"jp": "いす",
"es": "silla",
"cat": "casa",
"src": "MN2"
},
{
"id": "casa-ベッド",
"jp": "ベッド",
"es": "cama",
"cat": "casa",
"src": "M7"
},
{
"id": "casa-テレビ",
"jp": "テレビ",
"es": "televisión",
"cat": "casa",
"src": "MN2"
},
{
"id": "casa-冷蔵庫",
"jp": "冷蔵庫{れいぞうこ}",
"es": "nevera",
"cat": "casa",
"src": "MN10"
},
{
"id": "casa-エアコン",
"jp": "エアコン",
"es": "aire acondicionado",
"cat": "casa",
"src": "M7"
},
{
"id": "casa-本",
"jp": "本{ほん}",
"es": "libro",
"cat": "casa",
"src": "MN2"
},
{
"id": "casa-辞書",
"jp": "辞書{じしょ}",
"es": "diccionario",
"cat": "casa",
"src": "MN2"
},
{
"id": "casa-かばん",
"jp": "かばん",
"es": "bolso; cartera",
"cat": "casa",
"src": "MN2"
},
{
"id": "casa-かぎ",
"jp": "かぎ",
"es": "llave",
"cat": "casa",
"src": "MN2"
},
{
"id": "casa-時計",
"jp": "時計{とけい}",
"es": "reloj",
"cat": "casa",
"src": "MN2"
},
{
"id": "casa-かさ",
"jp": "かさ",
"es": "paraguas",
"cat": "casa",
"src": "MN2"
},
{
"id": "casa-鉛筆",
"jp": "鉛筆{えんぴつ}",
"es": "lápiz",
"cat": "casa",
"src": "MN2"
},
{
"id": "casa-ボールペン",
"jp": "ボールペン",
"es": "bolígrafo",
"cat": "casa",
"src": "MN2"
},
{
"id": "casa-ノート",
"jp": "ノート",
"es": "cuaderno",
"cat": "casa",
"src": "MN2"
},
{
"id": "casa-写真",
"jp": "写真{しゃしん}",
"es": "foto",
"cat": "casa",
"src": "MN10"
},
{
"id": "ciudad-駅",
"jp": "駅{えき}",
"es": "estación",
"cat": "ciudad",
"src": "MN3"
},
{
"id": "ciudad-銀行",
"jp": "銀行{ぎんこう}",
"es": "banco",
"cat": "ciudad",
"src": "MN3"
},
{
"id": "ciudad-郵便局",
"jp": "郵便局{ゆうびんきょく}",
"es": "oficina de correos",
"cat": "ciudad",
"src": "MN3"
},
{
"id": "ciudad-図書館",
"jp": "図書館{としょかん}",
"es": "biblioteca",
"cat": "ciudad",
"src": "MN3"
},
{
"id": "ciudad-デパート",
"jp": "デパート",
"es": "grandes almacenes",
"cat": "ciudad",
"src": "MN3"
},
{
"id": "ciudad-スーパー",
"jp": "スーパー",
"es": "supermercado",
"cat": "ciudad",
"src": "MN10"
},
{
"id": "ciudad-コンビニ",
"jp": "コンビニ",
"es": "tienda 24 horas",
"cat": "ciudad",
"src": "MN10"
},
{
"id": "ciudad-公園",
"jp": "公園{こうえん}",
"es": "parque",
"cat": "ciudad",
"src": "MN10"
},
{
"id": "ciudad-学校",
"jp": "学校{がっこう}",
"es": "escuela",
"cat": "ciudad",
"src": "MN5"
},
{
"id": "ciudad-病院",
"jp": "病院{びょういん}",
"es": "hospital",
"cat": "ciudad",
"src": "MN1"
},
{
"id": "ciudad-喫茶店",
"jp": "喫茶店{きっさてん}",
"es": "cafetería",
"cat": "ciudad",
"src": "M14"
},
{
"id": "ciudad-お寺",
"jp": "お寺{てら}",
"es": "templo budista",
"cat": "ciudad",
"src": "M14"
},
{
"id": "ciudad-神社",
"jp": "神社{じんじゃ}",
"es": "santuario sintoísta",
"cat": "ciudad",
"src": "M14"
},
{
"id": "ciudad-美術館",
"jp": "美術館{びじゅつかん}",
"es": "museo de arte",
"cat": "ciudad",
"src": "M12"
},
{
"id": "ciudad-映画館",
"jp": "映画館{えいがかん}",
"es": "cine",
"cat": "ciudad",
"src": "M12"
},
{
"id": "ciudad-ホテル",
"jp": "ホテル",
"es": "hotel",
"cat": "ciudad",
"src": "M14"
},
{
"id": "ciudad-店",
"jp": "店{みせ}",
"es": "tienda",
"cat": "ciudad",
"src": "M6"
},
{
"id": "ciudad-町",
"jp": "町{まち}",
"es": "ciudad; barrio",
"cat": "ciudad",
"src": "M14"
},
{
"id": "transporte-電車",
"jp": "電車{でんしゃ}",
"es": "tren",
"cat": "transporte",
"src": "MN5"
},
{
"id": "transporte-地下鉄",
"jp": "地下鉄{ちかてつ}",
"es": "metro",
"cat": "transporte",
"src": "MN5"
},
{
"id": "transporte-新幹線",
"jp": "新幹線{しんかんせん}",
"es": "tren bala",
"cat": "transporte",
"src": "MN5"
},
{
"id": "transporte-バス",
"jp": "バス",
"es": "autobús",
"cat": "transporte",
"src": "MN5"
},
{
"id": "transporte-タクシー",
"jp": "タクシー",
"es": "taxi",
"cat": "transporte",
"src": "MN5"
},
{
"id": "transporte-自転車",
"jp": "自転車{じてんしゃ}",
"es": "bicicleta",
"cat": "transporte",
"src": "MN5"
},
{
"id": "transporte-車",
"jp": "車{くるま}",
"es": "coche",
"cat": "transporte",
"src": "MN5"
},
{
"id": "transporte-飛行機",
"jp": "飛行機{ひこうき}",
"es": "avión",
"cat": "transporte",
"src": "MN5"
},
{
"id": "transporte-歩いて",
"jp": "歩{ある}いて",
"es": "a pie",
"cat": "transporte",
"src": "MN5"
},
{
"id": "transporte-空港",
"jp": "空港{くうこう}",
"es": "aeropuerto",
"cat": "transporte",
"src": "M13"
},
{
"id": "transporte-右",
"jp": "右{みぎ}",
"es": "derecha",
"cat": "transporte",
"src": "MN10"
},
{
"id": "transporte-左",
"jp": "左{ひだり}",
"es": "izquierda",
"cat": "transporte",
"src": "MN10"
},
{
"id": "transporte-前",
"jp": "前{まえ}",
"es": "delante",
"cat": "transporte",
"src": "MN10"
},
{
"id": "transporte-後ろ",
"jp": "後{うし}ろ",
"es": "detrás",
"cat": "transporte",
"src": "MN10"
},
{
"id": "transporte-となり",
"jp": "となり",
"es": "al lado",
"cat": "transporte",
"src": "MN10"
},
{
"id": "transporte-近く",
"jp": "近{ちか}く",
"es": "cerca",
"cat": "transporte",
"src": "MN10"
},
{
"id": "transporte-上",
"jp": "上{うえ}",
"es": "encima; arriba",
"cat": "transporte",
"src": "MN10"
},
{
"id": "transporte-下",
"jp": "下{した}",
"es": "debajo",
"cat": "transporte",
"src": "MN10"
},
{
"id": "transporte-中",
"jp": "中{なか}",
"es": "dentro",
"cat": "transporte",
"src": "MN10"
},
{
"id": "compras-服",
"jp": "服{ふく}",
"es": "ropa",
"cat": "compras",
"src": "M16"
},
{
"id": "compras-シャツ",
"jp": "シャツ",
"es": "camisa",
"cat": "compras",
"src": "M16"
},
{
"id": "compras-Ｔシャツ",
"jp": "Ｔシャツ",
"es": "camiseta",
"cat": "compras",
"src": "M16"
},
{
"id": "compras-くつ",
"jp": "くつ",
"es": "zapatos",
"cat": "compras",
"src": "MN3"
},
{
"id": "compras-ぼうし",
"jp": "ぼうし",
"es": "sombrero; gorra",
"cat": "compras",
"src": "M16"
},
{
"id": "compras-めがね",
"jp": "めがね",
"es": "gafas",
"cat": "compras",
"src": "MN14"
},
{
"id": "compras-赤い",
"jp": "赤{あか}い",
"es": "rojo",
"cat": "compras",
"src": "M16"
},
{
"id": "compras-青い",
"jp": "青{あお}い",
"es": "azul",
"cat": "compras",
"src": "M16"
},
{
"id": "compras-白い",
"jp": "白{しろ}い",
"es": "blanco",
"cat": "compras",
"src": "M16"
},
{
"id": "compras-黒い",
"jp": "黒{くろ}い",
"es": "negro",
"cat": "compras",
"src": "M16"
},
{
"id": "compras-黄色い",
"jp": "黄色{きいろ}い",
"es": "amarillo",
"cat": "compras",
"src": "M16"
},
{
"id": "compras-円",
"jp": "円{えん}",
"es": "yen",
"cat": "compras",
"src": "MN3"
},
{
"id": "compras-お土産",
"jp": "お土産{みやげ}",
"es": "recuerdo; regalo de viaje",
"cat": "compras",
"src": "M15"
},
{
"id": "compras-プレゼント",
"jp": "プレゼント",
"es": "regalo",
"cat": "compras",
"src": "MN7"
},
{
"id": "compras-買い物",
"jp": "買{か}い物{もの}",
"es": "compras",
"cat": "compras",
"src": "MN6"
},
{
"id": "compras-売り場",
"jp": "売{う}り場{ば}",
"es": "sección (de una tienda)",
"cat": "compras",
"src": "MN3"
},
{
"id": "aficiones-趣味",
"jp": "趣味{しゅみ}",
"es": "afición; hobby",
"cat": "aficiones",
"src": "M11"
},
{
"id": "aficiones-映画",
"jp": "映画{えいが}",
"es": "película",
"cat": "aficiones",
"src": "MN6"
},
{
"id": "aficiones-音楽",
"jp": "音楽{おんがく}",
"es": "música",
"cat": "aficiones",
"src": "MN6"
},
{
"id": "aficiones-歌",
"jp": "歌{うた}",
"es": "canción",
"cat": "aficiones",
"src": "MN9"
},
{
"id": "aficiones-スポーツ",
"jp": "スポーツ",
"es": "deporte",
"cat": "aficiones",
"src": "MN9"
},
{
"id": "aficiones-サッカー",
"jp": "サッカー",
"es": "fútbol",
"cat": "aficiones",
"src": "MN9"
},
{
"id": "aficiones-テニス",
"jp": "テニス",
"es": "tenis",
"cat": "aficiones",
"src": "MN6"
},
{
"id": "aficiones-水泳",
"jp": "水泳{すいえい}",
"es": "natación",
"cat": "aficiones",
"src": "M11"
},
{
"id": "aficiones-読書",
"jp": "読書{どくしょ}",
"es": "lectura",
"cat": "aficiones",
"src": "M11"
},
{
"id": "aficiones-料理",
"jp": "料理{りょうり}",
"es": "cocina; plato",
"cat": "aficiones",
"src": "M6"
},
{
"id": "aficiones-旅行",
"jp": "旅行{りょこう}",
"es": "viaje",
"cat": "aficiones",
"src": "M18"
},
{
"id": "aficiones-写真",
"jp": "写真{しゃしん}",
"es": "fotografía",
"cat": "aficiones",
"src": "M11"
},
{
"id": "aficiones-ギター",
"jp": "ギター",
"es": "guitarra",
"cat": "aficiones",
"src": "M11"
},
{
"id": "aficiones-ピアノ",
"jp": "ピアノ",
"es": "piano",
"cat": "aficiones",
"src": "M11"
},
{
"id": "aficiones-ゲーム",
"jp": "ゲーム",
"es": "videojuego",
"cat": "aficiones",
"src": "M11"
},
{
"id": "aficiones-コンサート",
"jp": "コンサート",
"es": "concierto",
"cat": "aficiones",
"src": "M12"
},
{
"id": "clima-天気",
"jp": "天気{てんき}",
"es": "tiempo (clima)",
"cat": "clima",
"src": "MN12"
},
{
"id": "clima-雨",
"jp": "雨{あめ}",
"es": "lluvia",
"cat": "clima",
"src": "MN12"
},
{
"id": "clima-雪",
"jp": "雪{ゆき}",
"es": "nieve",
"cat": "clima",
"src": "MN12"
},
{
"id": "clima-くもり",
"jp": "くもり",
"es": "nublado",
"cat": "clima",
"src": "MN12"
},
{
"id": "clima-春",
"jp": "春{はる}",
"es": "primavera",
"cat": "clima",
"src": "MN12"
},
{
"id": "clima-夏",
"jp": "夏{なつ}",
"es": "verano",
"cat": "clima",
"src": "MN12"
},
{
"id": "clima-秋",
"jp": "秋{あき}",
"es": "otoño",
"cat": "clima",
"src": "MN12"
},
{
"id": "clima-冬",
"jp": "冬{ふゆ}",
"es": "invierno",
"cat": "clima",
"src": "MN12"
},
{
"id": "clima-暑い",
"jp": "暑{あつ}い",
"es": "caluroso (tiempo)",
"cat": "clima",
"src": "MN8"
},
{
"id": "clima-寒い",
"jp": "寒{さむ}い",
"es": "frío (tiempo)",
"cat": "clima",
"src": "MN8"
},
{
"id": "clima-暖かい",
"jp": "暖{あたた}かい",
"es": "templado; cálido",
"cat": "clima",
"src": "MN12"
},
{
"id": "clima-涼しい",
"jp": "涼{すず}しい",
"es": "fresco",
"cat": "clima",
"src": "MN12"
},
{
"id": "cuerpo-頭",
"jp": "頭{あたま}",
"es": "cabeza",
"cat": "cuerpo",
"src": "MN16"
},
{
"id": "cuerpo-目",
"jp": "目{め}",
"es": "ojo",
"cat": "cuerpo",
"src": "MN16"
},
{
"id": "cuerpo-耳",
"jp": "耳{みみ}",
"es": "oreja; oído",
"cat": "cuerpo",
"src": "MN16"
},
{
"id": "cuerpo-口",
"jp": "口{くち}",
"es": "boca",
"cat": "cuerpo",
"src": "MN16"
},
{
"id": "cuerpo-手",
"jp": "手{て}",
"es": "mano",
"cat": "cuerpo",
"src": "MN16"
},
{
"id": "cuerpo-足",
"jp": "足{あし}",
"es": "pie; pierna",
"cat": "cuerpo",
"src": "MN16"
},
{
"id": "cuerpo-おなか",
"jp": "おなか",
"es": "barriga; estómago",
"cat": "cuerpo",
"src": "MN16"
},
{
"id": "cuerpo-かぜ",
"jp": "かぜ",
"es": "resfriado",
"cat": "salud",
"src": "MN17"
},
{
"id": "cuerpo-薬",
"jp": "薬{くすり}",
"es": "medicina",
"cat": "salud",
"src": "MN17"
},
{
"id": "cuerpo-元気",
"jp": "元気{げんき}",
"es": "con energía; bien de salud",
"cat": "salud",
"src": "MN8"
},
{
"id": "cuerpo-病気",
"jp": "病気{びょうき}",
"es": "enfermedad",
"cat": "salud",
"src": "MN17"
},
{
"id": "verbos-起きます",
"jp": "起{お}きます",
"es": "levantarse; despertarse",
"cat": "verbos",
"src": "MN4"
},
{
"id": "verbos-寝ます",
"jp": "寝{ね}ます",
"es": "dormir; acostarse",
"cat": "verbos",
"src": "MN4"
},
{
"id": "verbos-働きます",
"jp": "働{はたら}きます",
"es": "trabajar",
"cat": "verbos",
"src": "MN4"
},
{
"id": "verbos-勉強します",
"jp": "勉強{べんきょう}します",
"es": "estudiar",
"cat": "verbos",
"src": "MN4"
},
{
"id": "verbos-休みます",
"jp": "休{やす}みます",
"es": "descansar",
"cat": "verbos",
"src": "MN4"
},
{
"id": "verbos-行きます",
"jp": "行{い}きます",
"es": "ir",
"cat": "verbos",
"src": "MN5"
},
{
"id": "verbos-来ます",
"jp": "来{き}ます",
"es": "venir",
"cat": "verbos",
"src": "MN5"
},
{
"id": "verbos-帰ります",
"jp": "帰{かえ}ります",
"es": "volver (a casa)",
"cat": "verbos",
"src": "MN5"
},
{
"id": "verbos-食べます",
"jp": "食{た}べます",
"es": "comer",
"cat": "verbos",
"src": "MN6"
},
{
"id": "verbos-飲みます",
"jp": "飲{の}みます",
"es": "beber",
"cat": "verbos",
"src": "MN6"
},
{
"id": "verbos-見ます",
"jp": "見{み}ます",
"es": "ver; mirar",
"cat": "verbos",
"src": "MN6"
},
{
"id": "verbos-聞きます",
"jp": "聞{き}きます",
"es": "escuchar; preguntar",
"cat": "verbos",
"src": "MN6"
},
{
"id": "verbos-読みます",
"jp": "読{よ}みます",
"es": "leer",
"cat": "verbos",
"src": "MN6"
},
{
"id": "verbos-書きます",
"jp": "書{か}きます",
"es": "escribir",
"cat": "verbos",
"src": "MN6"
},
{
"id": "verbos-買います",
"jp": "買{か}います",
"es": "comprar",
"cat": "verbos",
"src": "MN6"
},
{
"id": "verbos-します",
"jp": "します",
"es": "hacer",
"cat": "verbos",
"src": "MN6"
},
{
"id": "verbos-会います",
"jp": "会{あ}います",
"es": "encontrarse con",
"cat": "verbos",
"src": "MN6"
},
{
"id": "verbos-あげます",
"jp": "あげます",
"es": "dar",
"cat": "verbos",
"src": "MN7"
},
{
"id": "verbos-もらいます",
"jp": "もらいます",
"es": "recibir",
"cat": "verbos",
"src": "MN7"
},
{
"id": "verbos-教えます",
"jp": "教{おし}えます",
"es": "enseñar",
"cat": "verbos",
"src": "MN7"
},
{
"id": "verbos-習います",
"jp": "習{なら}います",
"es": "aprender (de alguien)",
"cat": "verbos",
"src": "MN7"
},
{
"id": "verbos-わかります",
"jp": "わかります",
"es": "entender",
"cat": "verbos",
"src": "MN9"
},
{
"id": "verbos-あります",
"jp": "あります",
"es": "haber; tener (cosas)",
"cat": "verbos",
"src": "MN9"
},
{
"id": "verbos-います",
"jp": "います",
"es": "estar; haber (seres vivos)",
"cat": "verbos",
"src": "MN10"
},
{
"id": "verbos-待ちます",
"jp": "待{ま}ちます",
"es": "esperar",
"cat": "verbos",
"src": "MN14"
},
{
"id": "verbos-話します",
"jp": "話{はな}します",
"es": "hablar",
"cat": "verbos",
"src": "MN14"
},
{
"id": "verbos-住みます",
"jp": "住{す}みます",
"es": "vivir (residir)",
"cat": "verbos",
"src": "MN15"
},
{
"id": "verbos-知ります",
"jp": "知{し}ります",
"es": "conocer; saber",
"cat": "verbos",
"src": "MN15"
},
{
"id": "adjI-大きい",
"jp": "大{おお}きい",
"es": "grande",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-小さい",
"jp": "小{ちい}さい",
"es": "pequeño",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-新しい",
"jp": "新{あたら}しい",
"es": "nuevo",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-古い",
"jp": "古{ふる}い",
"es": "viejo (cosas)",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-いい",
"jp": "いい",
"es": "bueno",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-悪い",
"jp": "悪{わる}い",
"es": "malo",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-高い",
"jp": "高{たか}い",
"es": "caro; alto",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-安い",
"jp": "安{やす}い",
"es": "barato",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-低い",
"jp": "低{ひく}い",
"es": "bajo",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-おいしい",
"jp": "おいしい",
"es": "rico; sabroso",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-難しい",
"jp": "難{むずか}しい",
"es": "difícil",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-易しい",
"jp": "易{やさ}しい",
"es": "fácil",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-おもしろい",
"jp": "おもしろい",
"es": "interesante; divertido",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-楽しい",
"jp": "楽{たの}しい",
"es": "divertido; agradable",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-忙しい",
"jp": "忙{いそが}しい",
"es": "ocupado",
"cat": "adjI",
"src": "MN8"
},
{
"id": "adjI-広い",
"jp": "広{ひろ}い",
"es": "amplio; espacioso",
"cat": "adjI",
"src": "M7"
},
{
"id": "adjI-狭い",
"jp": "狭{せま}い",
"es": "estrecho; pequeño (espacio)",
"cat": "adjI",
"src": "M7"
},
{
"id": "adjI-近い",
"jp": "近{ちか}い",
"es": "cercano",
"cat": "adjI",
"src": "M7"
},
{
"id": "adjI-遠い",
"jp": "遠{とお}い",
"es": "lejano",
"cat": "adjI",
"src": "M7"
},
{
"id": "adjI-かわいい",
"jp": "かわいい",
"es": "mono; bonito",
"cat": "adjI",
"src": "M15"
},
{
"id": "adjI-多い",
"jp": "多{おお}い",
"es": "mucho; numeroso",
"cat": "adjI",
"src": "MN12"
},
{
"id": "adjI-少ない",
"jp": "少{すく}ない",
"es": "poco; escaso",
"cat": "adjI",
"src": "MN12"
},
{
"id": "adjNa-きれい",
"jp": "きれい",
"es": "bonito; limpio",
"cat": "adjNa",
"src": "MN8"
},
{
"id": "adjNa-静か",
"jp": "静{しず}か",
"es": "tranquilo; silencioso",
"cat": "adjNa",
"src": "MN8"
},
{
"id": "adjNa-にぎやか",
"jp": "にぎやか",
"es": "animado; bullicioso",
"cat": "adjNa",
"src": "MN8"
},
{
"id": "adjNa-有名",
"jp": "有名{ゆうめい}",
"es": "famoso",
"cat": "adjNa",
"src": "MN8"
},
{
"id": "adjNa-親切",
"jp": "親切{しんせつ}",
"es": "amable",
"cat": "adjNa",
"src": "MN8"
},
{
"id": "adjNa-元気",
"jp": "元気{げんき}",
"es": "enérgico; sano",
"cat": "adjNa",
"src": "MN8"
},
{
"id": "adjNa-暇",
"jp": "暇{ひま}",
"es": "libre; desocupado",
"cat": "adjNa",
"src": "MN8"
},
{
"id": "adjNa-便利",
"jp": "便利{べんり}",
"es": "práctico; cómodo",
"cat": "adjNa",
"src": "MN8"
},
{
"id": "adjNa-好き",
"jp": "好{す}き",
"es": "que gusta",
"cat": "adjNa",
"src": "MN9"
},
{
"id": "adjNa-嫌い",
"jp": "嫌{きら}い",
"es": "que no gusta; odiado",
"cat": "adjNa",
"src": "MN9"
},
{
"id": "adjNa-上手",
"jp": "上手{じょうず}",
"es": "hábil; bueno en",
"cat": "adjNa",
"src": "MN9"
},
{
"id": "adjNa-下手",
"jp": "下手{へた}",
"es": "torpe; malo en",
"cat": "adjNa",
"src": "MN9"
},
{
"id": "adjNa-大丈夫",
"jp": "大丈夫{だいじょうぶ}",
"es": "bien; no pasa nada",
"cat": "adjNa",
"src": "MN17"
},
{
"id": "adjNa-大切",
"jp": "大切{たいせつ}",
"es": "importante; querido",
"cat": "adjNa",
"src": "MN17"
},
{
"id": "adjNa-簡単",
"jp": "簡単{かんたん}",
"es": "sencillo",
"cat": "adjNa",
"src": "MN17"
},
{
"id": "expresiones-おはようございます",
"jp": "おはようございます",
"es": "buenos días",
"cat": "expresiones",
"src": "MN0"
},
{
"id": "expresiones-こんにちは",
"jp": "こんにちは",
"es": "hola; buenas tardes",
"cat": "expresiones",
"src": "MN0"
},
{
"id": "expresiones-こんばんは",
"jp": "こんばんは",
"es": "buenas noches (saludo)",
"cat": "expresiones",
"src": "MN0"
},
{
"id": "expresiones-おやすみなさい",
"jp": "おやすみなさい",
"es": "buenas noches (al acostarse)",
"cat": "expresiones",
"src": "MN0"
},
{
"id": "expresiones-さようなら",
"jp": "さようなら",
"es": "adiós",
"cat": "expresiones",
"src": "MN0"
},
{
"id": "expresiones-ありがとうございます",
"jp": "ありがとうございます",
"es": "muchas gracias",
"cat": "expresiones",
"src": "MN0"
},
{
"id": "expresiones-すみません",
"jp": "すみません",
"es": "perdone; lo siento",
"cat": "expresiones",
"src": "MN0"
},
{
"id": "expresiones-はじめまして",
"jp": "はじめまして",
"es": "encantado/a (al conocer)",
"cat": "expresiones",
"src": "MN1"
},
{
"id": "expresiones-どうぞ よろしく",
"jp": "どうぞ よろしく",
"es": "encantado; un placer",
"cat": "expresiones",
"src": "MN1"
},
{
"id": "expresiones-いただきます",
"jp": "いただきます",
"es": "que aproveche (antes de comer)",
"cat": "expresiones",
"src": "MN0"
},
{
"id": "expresiones-ごちそうさまでした",
"jp": "ごちそうさまでした",
"es": "gracias por la comida",
"cat": "expresiones",
"src": "MN0"
},
{
"id": "expresiones-いってきます",
"jp": "いってきます",
"es": "me voy (y vuelvo)",
"cat": "expresiones",
"src": "MN0"
},
{
"id": "expresiones-ただいま",
"jp": "ただいま",
"es": "ya estoy en casa",
"cat": "expresiones",
"src": "MN0"
},
{
"id": "expresiones-おねがいします",
"jp": "おねがいします",
"es": "por favor",
"cat": "expresiones",
"src": "MN0"
},
{
"id": "expresiones-どうぞ",
"jp": "どうぞ",
"es": "adelante; aquí tiene",
"cat": "expresiones",
"src": "MN2"
},
{
"id": "expresiones-そうですか",
"jp": "そうですか",
"es": "¿ah, sí?; ya veo",
"cat": "expresiones",
"src": "MN2"
},
{
"id": "cuerpo-顔",
"jp": "顔{かお}",
"es": "cara",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-髪",
"jp": "髪{かみ}",
"es": "pelo",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-額",
"jp": "額{ひたい}",
"es": "frente",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-眉",
"jp": "眉{まゆ}",
"es": "ceja",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-鼻",
"jp": "鼻{はな}",
"es": "nariz",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-歯",
"jp": "歯{は}",
"es": "diente",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-唇",
"jp": "唇{くちびる}",
"es": "labios",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-髭",
"jp": "髭{ひげ}",
"es": "barba; bigote",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-顎",
"jp": "顎{あご}",
"es": "barbilla; mandíbula",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-体",
"jp": "体{からだ}",
"es": "cuerpo",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-首",
"jp": "首{くび}",
"es": "cuello",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-肩",
"jp": "肩{かた}",
"es": "hombro",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-腕",
"jp": "腕{うで}",
"es": "brazo",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-肘",
"jp": "肘{ひじ}",
"es": "codo",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-指",
"jp": "指{ゆび}",
"es": "dedo",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-胸",
"jp": "胸{むね}",
"es": "pecho",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-太もも",
"jp": "太{ふと}もも",
"es": "muslo",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-膝",
"jp": "膝{ひざ}",
"es": "rodilla",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-足首",
"jp": "足首{あしくび}",
"es": "tobillo",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "cuerpo-足元",
"jp": "足元{あしもと}",
"es": "pies; donde pisas",
"cat": "cuerpo",
"src": "FICHA"
},
{
"id": "salud-健康",
"jp": "健康{けんこう}",
"es": "salud",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-器官",
"jp": "器官{きかん}",
"es": "órgano",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-脳",
"jp": "脳{のう}",
"es": "cerebro",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-肺",
"jp": "肺{はい}",
"es": "pulmones",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-心臓",
"jp": "心臓{しんぞう}",
"es": "corazón",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-腸",
"jp": "腸{ちょう}",
"es": "intestinos",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-腎臓",
"jp": "腎臓{じんぞう}",
"es": "riñones",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-肝臓",
"jp": "肝臓{かんぞう}",
"es": "hígado",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-胃",
"jp": "胃{い}",
"es": "estómago",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-血液",
"jp": "血液{けつえき}",
"es": "sangre",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-血管",
"jp": "血管{けっかん}",
"es": "vaso sanguíneo",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-動脈",
"jp": "動脈{どうみゃく}",
"es": "arteria",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-静脈",
"jp": "静脈{じょうみゃく}",
"es": "vena",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-神経系",
"jp": "神経系{しんけいけい}",
"es": "sistema nervioso",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-呼吸器系",
"jp": "呼吸器系{こきゅうきけい}",
"es": "sistema respiratorio",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-消化器系",
"jp": "消化器系{しょうかきけい}",
"es": "sistema digestivo",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-骨格系",
"jp": "骨格系{こっかくけい}",
"es": "sistema óseo",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-ガン",
"jp": "ガン",
"es": "cáncer",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-自分の体の部分をいくつ言えま",
"jp": "自分{じぶん}の 体{からだ}の 部分{ぶぶん}を いくつ 言{い}えますか。",
"es": "¿Cuántas partes de tu cuerpo puedes nombrar?",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-体の健康管理をどのようにして",
"jp": "体{からだ}の 健康管理{けんこうかんり}を どのように して いますか。",
"es": "¿Cómo cuidas de tu cuerpo?",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-喫煙は健康に悪いです。",
"jp": "喫煙{きつえん}は 健康{けんこう}に 悪{わる}いです。",
"es": "Fumar es malo para la salud.",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-食べ過ぎ、飲みすぎに注意しま",
"jp": "食{た}べ過{す}ぎ、飲{の}みすぎに 注意{ちゅうい}しましょう。",
"es": "Ten cuidado de no comer ni beber demasiado.",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-お菓子や甘いものを食べないで",
"jp": "お菓子{かし}や 甘{あま}い ものを 食{た}べないで ください。",
"es": "No comas golosinas ni cosas dulces.",
"cat": "salud",
"src": "FICHA"
},
{
"id": "salud-健康をたもつためには、毎日運",
"jp": "健康{けんこう}を たもつ ためには、毎日{まいにち} 運動{うんどう}を しなければ なりません。",
"es": "Para mantener la salud, hay que hacer ejercicio todos los días.",
"cat": "salud",
"src": "FICHA"
}
]
