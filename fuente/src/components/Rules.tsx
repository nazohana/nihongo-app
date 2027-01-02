import { REEL_START, REEL_STEPS, reelGoal, UP } from '../lib/pace'
import { PILL_XP, REEL_XP, RUN, RUN_XP } from '../lib/pill'
import type { ReactNode } from 'react'
import { TORII_LENGTH, TORII_PCT } from '../lib/torii'
import { DAILY_PEARLS, DEAL_OFF } from '../data/deals'
import { EXPERIENCES, EXPERIENCES_OPEN, FOODS, LEVEL_AVATARS, PRICES } from '../data/shop'
import { BAD_EXAM, GOOD_STREAK, GREAT_STREAK, HUNGER_MAX } from '../lib/spirits'
import { PIECES, YEAR_DAYS } from '../lib/badges'
import { DUEL_DECLINED, DUEL_DRAW, DUEL_HOURS, DUEL_LOSS, DUEL_WIN, WEEK_CALLS } from '../lib/duels'
import { DIRECT_IN, DIRECT_PEARLS, INSTEAD_PEARLS, RICH_PEARLS, SHARE } from '../lib/levels'
import { PRACTICES } from '../lib/missions'
import { WEEKLY_TIMES, EXAM_CHANCE, LEVEL_PEARLS, OMAMORI, PEARL_PCT, PIECE_CHANCE, SAVE_DAYS, X2_CHANCE, type OmamoriColor } from '../lib/pearls'
import { INVITE_MAX, INVITE_PEARLS } from '../lib/invite'
import { JLPT_LENGTH, JLPT_MIN } from '../lib/jlpt'
import { STEPS } from '../lib/pace'
import { FIRST_TOPICS, GOLD_EVERY, n5Levels, SPIRIT_EVERY } from '../lib/modules'
import { STAGE_TOPICS } from '../lib/mission'
import { PRACTICE_LENGTH } from '../lib/mix'
import { KEEP_DAYS } from '../lib/unfinished'
import { PRIZES } from '../lib/ranking'
import { COLOR } from './Omamori'
import { EXAM_PASS, levelXp, XP_HIT, XP_MIN, XP_PERFECT } from '../lib/store'
import { Xp } from './ui'
import { Price } from './Pearls'

const pct = (n: number) => `${Math.round(n * 100)}%`
const range = ([a, b]: readonly [number, number]) => `${a} a ${b}`
/** Lo que queda para el premio normal, y cuántos omamoris de nivel se reparten a la vez */
const NORMAL = 1 - X2_CHANCE - EXAM_CHANCE, IN_OMAMORI = SHARE.pieza + SHARE.omamori + SHARE.perlas
const LEVELS = [2, 3, 5, 10, 15, 20, 30]

const Rows = ({ head, rows }: { head: [string, string]; rows: [ReactNode, ReactNode][] }) => (
  <table>
    <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.map(([a, b], i) => <tr key={i}><td>{a}</td><td>{b}</td></tr>)}</tbody>
  </table>
)

const GIFT = { mensaje: 'Solo un omikuji, con un mensaje de suerte', x2: 'X2 en experiencia', x3: 'X3 en experiencia', protector: 'Protector de racha', pieza: 'Pieza mística', avatar: 'Espíritu exclusivo', examen: 'Examen JLPT gratis' }
/** Lo que trae un omamori de ese color */
const Omamoris = ({ color }: { color: OmamoriColor }) => {
  const { share, pearls, next } = OMAMORI[color]
  return <Rows head={['Premio', 'Probabilidad']} rows={(Object.keys(share) as (keyof typeof share)[]).map((k) => [k === 'perlas' ? `${range(pearls)} perlas` : k === 'sube' ? `Se vuelve ${next === 'oro' ? 'dorado' : next}` : GIFT[k], `${share[k]}%`])} />
}

/** Todas las reglas de premios: un apartado de los términos (Terms.tsx). Las cifras salen del código, así que no hay que copiarlas al cambiarlas. */
export function Rules() {
  return (
    <>
      <p>El día va de 0:00 a 24:00, con la hora de tu dispositivo.</p>

      <h4>Experiencia y nivel</h4>
      <ul>
        <li>Cada acierto da <Xp n={XP_HIT} />. Si no fallas ninguna, <Xp n={XP_PERFECT} /> más.</li>
        <li>Terminar un test da siempre al menos <Xp n={XP_MIN} />, aunque falles casi todo.</li>
        <li>Acertar en los Reels da <Xp n={REEL_XP} />, y por cada {RUN} aciertos seguidos, <Xp n={RUN_XP} /> más. La pregunta rápida de Temas da <Xp n={PILL_XP} />. Nada de esto se multiplica. En «Libre» también cuenta para tu carta de la Ruta lo que respondas de ella. Lo que ya te han dado los Reels se descuenta al terminar la carta.</li>
        <li>El nivel sale de toda la experiencia que has ganado y no se reinicia nunca.</li>
      </ul>
      <Rows head={['Nivel', 'XP en total']} rows={LEVELS.map((n) => [n, <Xp n={levelXp(n)} />])} />

      <h4>Omamoris</h4>
      <p>Hay tres tipos, y cada uno trae una sola cosa. Algunos cambian de color al tocarlos: se tocan otra vez y traen un premio del color nuevo.</p>

      <h4>Omamori azul</h4>
      <p>Lo dan los tests con menos del {PEARL_PCT}% de aciertos, las rutas, cada dos completadas, y el tercer puesto del ranking del mes.</p>
      <Omamoris color="azul" />

      <h4>Omamori verde</h4>
      <p>Lo dan los tests con {PEARL_PCT}% o más, cada torii de la Ruta la primera vez que lo cruzas, los duelos y el segundo puesto del ranking del mes.</p>
      <Omamoris color="verde" />

      <h4>Omamori dorado</h4>
      <p>Lo dan la lección de la Ruta que te propone Temas, si la haces desde ahí, y aprobar el Test JLPT, en lugar del omamori del test. También lo dan el primer puesto del ranking del mes y, en el camino de niveles, uno de cada {GOLD_EVERY} niveles.</p>
      <Omamoris color="oro" />

      <h4>Si no puedes recibir un premio</h4>
      <ul>
        <li>Si toca un X2 o un X3 y ya tienes uno activo, el omamori trae perlas de su color, y el dorado, las {OMAMORI.oro.pearls[1]}.</li>
        <li>Si toca una pieza mística y la piedra ya está completa, trae el máximo de perlas de su color: {OMAMORI.verde.pearls[1]} en el verde y {OMAMORI.oro.pearls[1]} en el dorado.</li>
        <li>El espíritu es siempre uno que no tienes: primero los del camino de niveles y después los que ya hayan salido en la tienda. Si los tienes todos, trae {OMAMORI.oro.pearls[1]} perlas.</li>
      </ul>
      <p>Si no apruebas el Test JLPT, recibes un omamori pequeño, azul o verde según tus aciertos.</p>

      <h4>Misiones semanales</h4>
      <ul>
        <li>Cada lunes hay tres en Temas, al azar entre siete: un test de alfabeto, {PRACTICES} prácticas de la Ruta, superar una ruta, ganar un duelo, el karaoke de la semana, su historieta y un test de vocabulario. La barra dice cuánto llevas.</li>
        <li>El test que completa una misión vale por {WEEKLY_TIMES} la experiencia de tus aciertos y trae un omamori dorado, aciertes lo que aciertes. Da igual que lo hagas desde la misión o desde su apartado. Si la repites, el premio es el de cualquier test.</li>
        <li>Para superar una ruta hay que aprobar su test, que lleva su número: Test ruta 1, Test ruta 2… En la de las {PRACTICES} prácticas cuenta cualquier test de la Ruta que termines esa semana.</li>
        <li>En la del duelo tienes que retar tú. Tu primer test de la semana contra un rival vale por {WEEKLY_TIMES}, y el omamori dorado llega al ganar. Si pierdes, o si no aceptan el reto, puedes retar a otro.</li>
        <li>El test de alfabeto es el primer grupo que aún no tienes completado: primero los de katakana y, al subir de nivel, los de kanji. El de vocabulario es la primera categoría sin completar.</li>
        <li>«Solo el …% acierta todo» es una estimación: sale de 50 partidas simuladas de esa misión y no cambia en toda la semana. También lo es el «acierto medio estimado» de los reels de Temas.</li>
        <li>Toca el título de las misiones en Temas para abrir su página. Ahí puedes desbloquear, una vez por semana, otras tres por {PRICES.missions} perlas. Se suman a las primeras, dan los mismos premios y tienen la misma duración: acaban el lunes, las desbloquees el día que las desbloquees. Solo cuenta lo que hagas desde ese momento.</li>
        <li>En las secciones de karaoke y de historietas están las de todo el mes, hasta cuatro. Las que faltan dicen qué lunes se abren. Una de otra semana la puedes hacer durante ese mes.</li>
      </ul>

      <h4>Conoce más de cada zona</h4>
      <ul>
        <li>Cada zona de la Ruta tiene, junto al camino, una actividad propia: un relato, una canción o una historieta. No hace falta para avanzar.</li>
        <li>Si es la que hay esa semana en Temas, cuenta en los dos sitios. El premio es el de cualquier test.</li>
        <li>Cada zona tiene también, fuera del camino, un torii: un test de {TORII_LENGTH} preguntas de todo lo estudiado hasta ahí. Con un {TORII_PCT}% o más lo cruzas y ganas un omamori verde; si no, puedes repetirlo. No hace falta para avanzar.</li>
        <li>Las lecciones de la Ruta se abren de una en una. Si no quieres esperar, puedes desbloquear cualquiera con perlas, y será tuya para siempre. El test de cada ruta (Test ruta 1, Test ruta 2…) es siempre gratis, aunque no hayas llegado a él, y al aprobarlo se abren todas sus lecciones.</li>
        <li>Lo que haces en la Ruta ya no vuelve a salir en Temas mientras quede algo nuevo.</li>
        <li>El japonés de los relatos se adapta a ti: frases muy cortas al empezar, todo el N5 cuando terminas {STAGE_TOPICS} rutas y textos más largos con el N4 abierto.</li>
      </ul>

      <h4>Karaoke e historietas</h4>
      <ul>
        <li>Cada lunes cambian la canción y la historieta de Temas.</li>
        <li>Al terminar una, su tarjeta queda en sepia con tu nota hasta el lunes. Puedes repetirla para mejorarla. En su sección están las del mes, como en la misión.</li>
        <li>Cada una da la experiencia y el omamori de cualquier test.</li>
        <li>En la tienda hay cada semana otras dos canciones y otras dos historietas. Las que compras se quedan para siempre en su sección, que se abre desde el header de Temas.</li>
      </ul>

      <h4>Premio de cada nivel</h4>
      <p>Cada nivel que subes tiene su premio, además del omamori del test. Los ves todos en el camino de niveles, tocando tu nivel:</p>
      <Rows head={['Niveles', 'Premio']} rows={[
        [`Cada ${SPIRIT_EVERY} (${[1, 2, 4, 5].map((n) => n * SPIRIT_EVERY).join(', ')}…)`, 'Un espíritu exclusivo'],
        [`Cada ${GOLD_EVERY} (${[1, 2, 3].map((n) => n * GOLD_EVERY).join(', ')}…)`, 'Un omamori dorado, en lugar del espíritu'],
        ['Los que desbloquean una ruta', 'Esa ruta'],
        [`${pct(1 / DIRECT_IN)} de los demás, al azar`, `${DIRECT_PEARLS} perlas directas, sin omamori`],
        ['El resto', 'Un omamori verde de nivel'],
      ]} />
      <ul>
        <li>Si ya tenías la ruta de un nivel, por ejemplo por hacer el Test JLPT, sale como obtenida y no hay otro premio.</li>
        <li>Si una ruta coincide con el nivel de un espíritu, sale en el nivel anterior; si coincide con el de un omamori dorado, en el siguiente.</li>
        <li>Hay {LEVEL_AVATARS.length} espíritus de nivel. Si uno de sus niveles ya te dio otro premio, el espíritu sale en el siguiente de {SPIRIT_EVERY} en {SPIRIT_EVERY}. Cuando los tienes todos, esos niveles dan un omamori verde de nivel.</li>
        <li>Los premios que ya has obtenido no cambian.</li>
      </ul>
      <p>Si tienes más de tres premios por obtener en el camino, abajo sale un botón para conseguirlos todos a la vez.</p>
      <p>Los omamoris verdes de nivel tienen sus propios premios:</p>
      <Rows head={['Premio', 'Probabilidad']} rows={[
        [`${range(LEVEL_PEARLS)} perlas`, pct(NORMAL * SHARE.omamori * (1 - PIECE_CHANCE) / IN_OMAMORI)],
        [`${range(RICH_PEARLS)} perlas`, pct(NORMAL * SHARE.perlas / IN_OMAMORI)],
        ['Pieza mística', pct(NORMAL * (SHARE.pieza + SHARE.omamori * PIECE_CHANCE) / IN_OMAMORI)],
        ['X2 en experiencia', pct(X2_CHANCE)],
        ['Examen JLPT gratis', pct(EXAM_CHANCE)],
      ]} />
      <ul>
        <li>Si ya tienes un X2 o un X3 activo, en lugar del X2 sale otro de los premios.</li>
        <li>Los omamoris de nivel no cambian de color.</li>
        <li>Cuando abres uno, el camino de niveles enseña lo que había dentro.</li>
        <li>Si te toca una pieza mística con la piedra ya completa, el omamori trae {INSTEAD_PEARLS} perlas en su lugar.</li>
        <li>Los espíritus y las perlas son tuyos para siempre.</li>
      </ul>

      <h4>X2 y X3 en experiencia</h4>
      <ul>
        <li>El X2 da el doble y sale en los omamoris azules y verdes. El X3 da el triple y sale en los verdes y dorados. Los dos se compran en la tienda.</li>
        <li>Empiezan en el momento en que los consigues, comprados o en un omamori, y duran 24 horas. No se acumulan: hasta que acaba uno, X2 o X3, no puedes conseguir otro.</li>
        <li>Cuentan para el nivel y para el ranking, y multiplican también el x{WEEKLY_TIMES} de las misiones semanales: por {WEEKLY_TIMES * 2} con un X2 y por {WEEKLY_TIMES * 3} con un X3.</li>
      </ul>

      <h4>La piedra de la semana</h4>
      <ul>
        <li>Cada lunes aparece una piedra sagrada que guarda a un espíritu. No se sabe quién es hasta que la completas.</li>
        <li>Se rompió en {PIECES} piezas místicas. El primer test de cada día da una, que sale después del resultado y de los demás premios. Si aún no has hecho ninguno, también la dan {reelGoal()} preguntas de los Reels o {RUN} aciertos seguidos en ellos. También salen en algunos omamoris y se venden en la tienda.</li>
        <li>Al juntarlas, la piedra se ilumina e invocas a su espíritu, que es tuyo para siempre. El lunes aparece otra.</li>
      </ul>

      <h4>Tu espíritu</h4>
      <ul>
        <li>Hay dos tipos: los kamis, que son divinos, y los yokais, que son traviesos.</li>
        <li>Cuidas del que te acompaña en tu foto. Se cambia tocando la foto en Perfil.</li>
        <li>Come cada día que terminas un test o que, en los Reels, respondes {reelGoal()} preguntas o aciertas {RUN} seguidas. Si un día no practicas, se come solo la comida que tengas guardada. Si no hay, pasa hambre, y cuantos más días seguidos sin practicar, peor cara pone. Como mucho acumula {HUNGER_MAX} días.</li>
        <li>Su cara y lo que te cuenta en Perfil cambian con el hambre, los exámenes y tu racha. En cuanto practicas vuelve a estar contento; con {GOOD_STREAK} días seguidos está muy contento y con {GREAT_STREAK}, entusiasmado. Mientras no practicas ese día, tiene hambre. Si tiene comida guardada te espera contento, o receloso si has cortado la racha muchas veces.</li>
        <li>Un examen con menos del {BAD_EXAM}% de aciertos lo deja magullado ese día. Se le pasa con una comida o al día siguiente.</li>
        <li>Con un solo día que practiques se le pasa toda el hambre. Cada onigiri o dango le quita un día. El onigiri es el favorito de los kamis y el dango, el de los yokais, pero los dos valen para cualquiera y alimentan un día. El día que se lo das está más feliz, aunque no practiques.</li>
        <li>Basta con comprar la comida: se la come solo. La que sobra se guarda y no caduca.</li>
        <li>Nunca se muere ni se va, por mucha hambre que tenga. Su comida no protege tu racha.</li>
        <li>Todos tus espíritus comparten el mismo estado. Si cambias de acompañante, el nuevo sigue con el hambre, la comida guardada y el ánimo del anterior: cambiar ni cura ni empeora.</li>
      </ul>

      <h4>Racha</h4>
      <ul>
        <li>Suma un día por cada día seguido con al menos un test terminado o, en los Reels, {reelGoal()} preguntas respondidas, aciertes o no, o {RUN} aciertos seguidos: lo que llegue antes. La cuenta de los Reels empieza de cero cada día.</li>
        <li>Las preguntas de los Reels dependen de tu constancia: empiezas con {REEL_START} y cada 7 días se revisan. Si has estudiado {UP.days} días o más, con {UP.run} seguidos, son 2 más. Si has estudiado poco, 2 menos. Siempre entre {REEL_STEPS[0]} y {REEL_STEPS[REEL_STEPS.length - 1]}.</li>
        <li>Un protector de racha la mantiene un día que no estudies. Se gasta solo, uno por cada día, y vale para rachas de 2 días o más. Los días protegidos no la cortan, pero tampoco suman.</li>
        <li>Si faltas más días que protectores tienes, la racha se corta y no se gasta ninguno. Tienes {SAVE_DAYS} días para conseguir los que faltan: en cuanto los tengas, se recupera sola.</li>
        <li>Cada mes que abres la app recibes un protector gratis, desde tu primer día de estudio. En la tienda puedes comprar más, y también salen en los omamoris verdes y dorados. Todos se guardan sin caducar.</li>
        <li>La llama de arriba está triste y congelada hasta que terminas el primer test del día o, en los Reels, las {reelGoal()} preguntas o {RUN} aciertos seguidos. Al tocarla se abre el calendario: punto naranja en los días de tu racha actual, punto azul en los que salvó un protector y punto verde en cada día de estudio.</li>
      </ul>

      <h4>Ranking del mes y marcos</h4>
      <p>Tu puesto depende de la experiencia que ganas en el mes. Si empatas con alguien, cuenta la mejor racha y después el nivel. Si acabas en uno de los tres primeros puestos, al empezar el mes siguiente recibes un marco para tu foto, un omamori y experiencia. El marco se pone solo y dura ese mes. Si no ganas ninguno, llevas el básico. Para elegir cuál llevar, toca tu foto en Perfil. La experiencia de ese premio sube tu nivel, pero no cuenta para el ranking ni se multiplica con un X2 o un X3.</p>
      <p>En el ranking salen todas las personas con cuenta: tú ves a otras y ellas te ven a ti. Tu ranking tiene diez puestos como mucho: primero van tus amigos, los que invitaste y quien te invitó, y después otros participantes. Tu puesto y los premios del mes salen de ese grupo. Se entra al crear la cuenta. Cada mes, quien aún no ha abierto la aplicación sale con 0 puntos, si quedan puestos libres.</p>
      <Rows head={['Puesto', 'Premio']} rows={PRIZES.map((f) => [`${f.place}.º`, <>Marco de {f.tier}, omamori {COLOR[f.omamori]} y {f.xp} puntos de experiencia</>])} />

      <h4>Amigos</h4>
      <ul>
        <li>Toca a alguien del ranking para ver su ficha e invitarle a ser tu amigo. Quien crea su cuenta tras entrar con tu enlace recibe también tu invitación. Hace falta una cuenta.</li>
        <li>Tus amigos están en Perfil. Ves cómo les va en el mes y sus tres últimos tests, y ellos los tuyos, y podéis enviaros un corazón, un aplauso o unas risas. Nada de esto da experiencia ni premios.</li>
      </ul>

      <h4>Duelos</h4>
      <ul>
        <li>Toca «Retar» al lado de un rival del ranking, o abre su ficha, para retarle. Solo se puede con los que lo llevan. Los rivales a los que superes también pueden retarte a ti: una vez por semana cada uno y {WEEK_CALLS} entre todos. El último de la clasificación puede hacerlo dos veces y, con esa segunda, son {WEEK_CALLS + 1} como máximo. Si no superas a nadie, nadie te reta.</li>
        <li>Cada uno hace un test de su nivel, con las rutas que ya ha empezado y el mismo número de preguntas. El de quien reta empieza al enviar el reto, sin esperar respuesta, y el del otro al aceptar. Si sales antes de acabarlo, te espera en Perfil: el plazo es de {DUEL_HOURS} horas desde que envías el reto o respondes al que recibes. El resultado sale en cuanto termináis los dos. Solo se puede acabar una vez: si sales a medias y lo guardas, sigues por la misma pregunta.</li>
        <li>Gana quien acierte más: se lleva <Xp n={DUEL_WIN} />, el triple de los <Xp n={DUEL_LOSS} /> que pierde el otro. Quien pierde nunca baja de cero en el mes, y el premio de quien gana no cambia por eso. Con el mismo resultado hay empate y os lleváis <Xp n={DUEL_DRAW} /> cada uno.</li>
        <li>Si a las {DUEL_HOURS} horas solo uno ha hecho el test, gana ese, sea quien sea. Si no lo ha hecho nadie, nadie gana ni pierde puntos.</li>
        <li>Quien rechaza un reto no pierde nada, pero quien lo envió gana <Xp n={DUEL_DECLINED} /> y un omamori, haya hecho ya su test o no.</li>
        <li>Si a un reto respondes «Ahora no», te espera en Perfil: tienes {DUEL_HOURS} horas desde ese momento para aceptarlo y hacer el test. Si no respondes, cuenta como rechazado.</li>
        <li>El test suma también su experiencia normal y cuenta como día de estudio. En lugar del omamori de un test, recibes el del duelo al terminar el duelo, ganes o pierdas. Si no haces el test, no hay omamori, salvo que rechacen tu reto. Es verde.</li>
        <li>Mientras estés en un duelo no puedes retar a nadie, pero otros rivales sí pueden retarte a ti, así que puedes tener varios a la vez, uno como máximo con cada rival. Cuando no estés en ninguno, puedes retar a cualquiera con el que no hayas tenido ya un duelo esa semana, y un reto tuyo rechazado también cuenta.</li>
        <li>Los puntos cuentan para el nivel y para el ranking del mes. Si bajas de nivel conservas sus premios, pero no se repiten al volver a subir.</li>
      </ul>

      <h4>Invitar a un amigo</h4>
      <ul>
        <li>Comparte tu enlace desde Perfil. Si tu amigo estrena Nekongo con él, recibe {INVITE_PEARLS} perlas al empezar: después de decir que empieza de cero, o de hacer o saltarse el test de nivel. No necesita una cuenta y, si la crea más tarde, las conserva. Cuando la crea, tú recibes otras {INVITE_PEARLS} en la tuya, sin hacer nada.</li>
        <li>Las perlas de bienvenida se dan una sola vez y solo a quien estrena la aplicación, como mucho en su primer día de estudio.</li>
        <li>Cada amigo cuenta una vez, cuando crea su cuenta, hasta un máximo de {INVITE_MAX} en total. A partir de ahí tu enlace sigue abriendo la aplicación, pero ya no da perlas a ninguno de los dos.</li>
        <li>No vale invitarse a uno mismo.</li>
      </ul>

      <h4>Marco del año</h4>
      <p>Se consigue practicando {YEAR_DAYS} días o más dentro del mismo año, aunque no sean seguidos. Llega con el resumen del año, a partir del 1 de enero, lleva el animal del zodiaco de ese año y es tuyo para siempre. Mientras lo llevas puesto, cada mes sale en el metal que te toca por el ranking del mes anterior: platino, diamante u oro para los tres primeros puestos y bronce para los demás.</p>

      <h4>Gangas de la tienda</h4>
      <ul>
        <li>Cada día puedes obtener {DAILY_PEARLS} perlas gratis en Temas. Si un día no las obtienes, no se guardan.</li>
        <li>Cada lunes hay tres productos rebajados, elegidos según tu constancia, tu piedra de la semana, tu puesto en el ranking y el hambre de tu espíritu. Lo que más falta te hace tiene más descuento: hasta un {Math.max(...Object.values(DEAL_OFF).map((o) => o.need))}%.</li>
        <li>Cada ganga se puede comprar una vez por semana, en Temas o en la tienda. Después vuelve a su precio normal.</li>
      </ul>

      <h4>Precios de la tienda</h4>
      <Rows head={['Producto', 'Precio']} rows={[
        ['X2 en experiencia durante 24 h', <Price n={PRICES.x2} />],
        ['X3 en experiencia durante 24 h', <Price n={PRICES.x3} />],
        ...FOODS.map((f): [string, ReactNode] => [`${f.name}, para tu espíritu`, <Price n={f.price} />]),
        ['Parte de piedra mística, una a la semana', <Price n={PRICES.firstPiece} />],
        ['Otra parte de piedra mística, una a la semana', <Price n={PRICES.nextPiece} />],
        ['Cada canción de la semana', <Price n={PRICES.song} />],
        ['Cada historieta de la semana', <Price n={PRICES.story} />],
        ['Lección a la que aún no has llegado, de tu ruta actual', <Price n={PRICES.lessonHere} />],
        ['Lección a la que aún no has llegado, de otra ruta', <Price n={PRICES.lesson} />],
        ['Protector de racha', <Price n={PRICES.streak} />],
        ['Espíritu exclusivo del mes o de otra semana', <Price n={PRICES.avatar} />],
        ...EXPERIENCES.flatMap((g) => g.items).map((e): [string, ReactNode] => [`${e.title}${EXPERIENCES_OPEN ? '' : ' (próximamente)'}`, <Price n={e.price} />]),
        ['Test JLPT N5: primer intento', 'Gratis'],
        ['Test JLPT N5: cada intento siguiente', <Price n={PRICES.jlpt.N5} />],
        ['Cada intento del Test JLPT N4', <Price n={PRICES.jlpt.N4} />],
      ]} />
      <p>Cada mes, el día 1, llegan a la tienda dos espíritus exclusivos y se van los del mes anterior. Los que compras son tuyos para siempre.</p>
      <p>Cada actividad gastronómica o cultural y la clase de japonés se pueden conseguir una vez al mes. El día 1 vuelven a estar disponibles.{!EXPERIENCES_OPEN && ' Todavía no están a la venta.'}</p>
      <p>Cada semana hay a la venta dos partes de la piedra mística, que puedes comprar en cualquier orden. El lunes se renuevan, junto con la piedra. Una pieza comprada o regalada no cuenta como día de estudio.</p>

      <h4>Rutas y exámenes</h4>
      <ul>
        <li>Los tests tienen entre {STEPS[0]} y {STEPS[STEPS.length - 1]} preguntas, según tu constancia. Cada 7 días se mira cuántos has estudiado y cuántos seguidos: con buen ritmo suben poco a poco y, si te cuesta mantenerlo, bajan. Los exámenes y las misiones semanales no cambian. En un duelo, los dos hacéis el mismo número de preguntas.</li>
        <li>La Ruta empieza por la ruta 0, con los dos alfabetos: primero el hiragana y luego el katakana, cada uno con su test. Si ya sabes leerlos, ve directamente a sus tests o empieza por la primera lección de la ruta 1. Si ya ibas por otra ruta, sigues donde estabas y puedes hacerla cuando quieras.</li>
        <li>Cada lección y cada test de las demás rutas llevan alguna actividad de hiragana, katakana o kanji, con letras de las palabras de esa ruta.</li>
        <li>Una ruta queda completada con una A o una B (un 80% o más) en su test: todas sus lecciones cuentan como hechas, sin nota, y en la Ruta pasas al punto siguiente. Puedes hacerlas igualmente cuando quieras. La prueba de nivel del principio te coloca en la zona de la Ruta que te toca. Puedes repetirla gratis cuando quieras tocando el aviso de la zona cerrada, en la Ruta: pregunta por las rutas que te faltan y nunca te hace retroceder.</li>
        <li>Del N5 ves al principio {FIRST_TOPICS.N5} rutas y, del N4, {FIRST_TOPICS.N4}. Las demás salen de una en una, después de la última, al subir de nivel: en los niveles {n5Levels().join(', ')}. Las del N4 llevan el mismo ritmo desde el nivel en que lo abres. Al aprobar el Test JLPT de un nivel, salen todas las suyas. Las que ya salieron no se vuelven a esconder.</li>
        <li>En el camino hay un omamori azul cada dos rutas, después de un test de ruta. Cuando apruebas ese test, tócalo para abrirlo y seguir. Se abre una sola vez.</li>
        <li>El N4 se desbloquea al aprobar el Test JLPT N5, con al menos un {EXAM_PASS}% de aciertos. El Test JLPT N4 se aprueba con {JLPT_MIN.total} puntos de 180 y un mínimo en cada prueba. Si al empezar dices que ya tienes un N3, lo tienes abierto desde el principio.</li>
        <li>«Practicar N5», con {PRACTICE_LENGTH.N5} actividades de la app, y «Practicar N4», con {PRACTICE_LENGTH.N4}, son gratis. Si en la del N5 sacas un {EXAM_PASS}% o más y dices que te ha parecido fácil, avanzas en la Ruta por las rutas en las que no hayas fallado nada. El Test JLPT N5 también te coloca en la Ruta, con cualquier resultado. Ninguno de los dos te hace retroceder. Si dejas una práctica a medias, puedes seguirla o repetirla durante {KEEP_DAYS} días y, mientras tanto, no se empieza otra. El Test JLPT tiene {JLPT_LENGTH} preguntas. En el N5, el primer intento es gratis y los siguientes cuestan {PRICES.jlpt.N5} perlas; en el N4, todos cuestan {PRICES.jlpt.N4}. También puedes usar un examen gratis de un omamori, que vale para N5 o N4 y no caduca. Los que compras en la tienda quedan guardados: primero se usan los gratis y después esos.</li>
        <li>Al cerrar un Test JLPT a medias, puedes guardarlo y seguir por la misma pregunta, o salir sin guardar: pierdes las respuestas, no el intento. En otro dispositivo se empieza de nuevo, sin pagar.</li>
        <li>Con las demás actividades es igual: al cerrarlas eliges si se guardan. Lo guardado dura {KEEP_DAYS} días, o hasta el lunes si es lo de esa semana; las lecciones y los tests de ruta no caducan. Se continúa o se repite desde su sección. En la Ruta, el marco de cada carta se llena de verde según las actividades que llevas hechas, bien o mal. En Temas, la burbuja de esa sección lleva un punto rojo hasta que lo terminas, y las que lo han tenido hace menos van primero.</li>
      </ul>
    </>
  )
}
