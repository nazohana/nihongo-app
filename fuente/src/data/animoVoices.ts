import type { Animo, TestAnimo } from './animos'
import { voiceOf, type Voice } from './spiritVoices'
import type { SpiritArt } from './spirits'

/**
 * Lo que dice cada espíritu en una pausa o un resultado, según su estado de ánimo: solo un titular, corto y con sus propias bromas, y el botón para seguir (GO).
 * Los malos nunca riñen a quien estudia: se quejan de lo suyo, y el botón anima.
 */
type Lines = Record<TestAnimo, readonly string[]>
const LINES: Record<SpiritArt, Lines> = {
  neko: {
    euforico: ['¡Miaugnífico!', '¡Purrfecto!', '¡Miauravilloso!'], animado: ['¡Qué meoooow cuentas!', '¡Meowncanta!'], contento: ['¡Esto me ronronea!', '¡Ñam, qué racha!'],
    triste: ['Miau… casi', 'Se me cae el bigote'], enfadado: ['¡Fffff!', '¡Adiós, taza!'], agotado: ['Cinco minutitos…', 'Me duermo en el kanji'],
  },
  carpa: {
    euforico: ['¡Me vuelvo dragón!', '¡Cascada arriba!'], animado: ['¡Nadamos a favor!', '¡Menudo chapuzón!'], contento: ['Como pez en el agua', 'Todo fluye'],
    triste: ['Nos lleva la corriente', 'Glup…'], enfadado: ['¡Agua turbia!', '¡Esto me escama!'], agotado: ['Floto boca arriba', 'Necesito una charca'],
  },
  daruma: {
    euforico: ['¡Propósito cumplido!', '¡Ocho veces en pie!'], animado: ['¡No hay quien nos tumbe!', '¡Rodamos de maravilla!'], contento: ['Vamos rodados', 'Firmes y redondos'],
    triste: ['Me tambaleo un poco', 'Caída número uno'], enfadado: ['¡Me arden las cejas!', '¡Se me riza el bigote!'], agotado: ['Hoy ruedo a la cama', 'Siete caídas ya…'],
  },
  kasa: {
    euforico: ['¡Se me sale el ojo!', '¡Llueven aciertos!'], animado: ['¡A la pata coja y ganando!', '¡Te he echado el ojo!'], contento: ['Ni una gota fuera', 'Cielo despejado'],
    triste: ['Tengo goteras', 'Se nubla…'], enfadado: ['¡Tormenta a la vista!', '¡Me doy la vuelta!'], agotado: ['Cerrado por lluvia', 'Se me cierra el ojo'],
  },
  tambor: {
    euforico: ['¡Retumba el templo!', '¡BUM! ¡Perfecto!'], animado: ['¡Don, don, don!', '¡Que se oiga lejos!'], contento: ['Buen compás', 'Llevas el ritmo'],
    triste: ['Perdimos el compás', 'Suena a hueco'], enfadado: ['¡Eso ha desafinado!', '¡Redoble y otra vez!'], agotado: ['Pum… pum…', 'Me quedo sin baquetas'],
  },
  taza: {
    euforico: ['¡Té de emperador!', '¡Rebosas talento!'], animado: ['¡Estás que hierves!', '¡Sírveme otra!'], contento: ['En su punto', 'Sorbito y seguimos'],
    triste: ['Se enfría el té', 'Se ha derramado un poco'], enfadado: ['¡Me hierve el té!', '¡Echo humo!'], agotado: ['Solo quedan posos', 'Necesito más teína'],
  },
  abanico: {
    euforico: ['¡Aplausos, aplausos!', '¡Qué final tan bonito!'], animado: ['¡Qué arte tienes!', '¡Esto es bailar!'], contento: ['Con mucha gracia', 'Viento a favor'],
    triste: ['Se me pliega el alma', 'Un mal aire'], enfadado: ['¡Qué sofoco!', '¡Me pliego y me voy!'], agotado: ['Me quedo sin aire', 'Ya no doy ni brisa'],
  },
  sandalia: {
    euforico: ['¡Pisando fuerte!', '¡Paso de ninja!'], animado: ['¡A buen paso!', '¡Nadie nos pisa!'], contento: ['Paso firme', 'Buen camino'],
    triste: ['Un tropezón', 'Piedra en la suela'], enfadado: ['¡Pisotón!', '¿Quién puso esa piedra?'], agotado: ['Suela gastada', 'Ni un paso más…'],
  },
  kotatsu: {
    euforico: ['¡Mandarinas para todos!', '¡Estás que ardes!'], animado: ['¡Entramos en calor!', '¡Qué calorcito!'], contento: ['Calentito y feliz', 'Así da gusto'],
    triste: ['Se cuela el frío', 'Sin mandarinas…'], enfadado: ['¡Echo chispas!', '¡Quién abre la puerta!'], agotado: ['De aquí no salgo', 'Siesta bajo la manta'],
  },
  piedra: {
    euforico: ['¡Has movido montañas!', '¡Roca y roll!'], animado: ['¡Rodando sin frenos!', '¡Hasta florezco!'], contento: ['Base sólida', 'Paz y musgo'],
    triste: ['Me pesa un poco', 'Piedra, papel… ay'], enfadado: ['¡Estoy que me agrieto!', '¡Me has rayado!'], agotado: ['Me quedo de piedra', 'Duermo mil años'],
  },
  peonza: {
    euforico: ['¡Vueltas de campeón!', '¡Toma giro!'], animado: ['¡No paro, no paro!', '¡Qué marcha llevas!'], contento: ['Girando fino', 'Sin perder el eje'],
    triste: ['Ay, qué mareo', 'Pierdo el equilibrio'], enfadado: ['¡Me ha bailado esa!', '¡Quiero la revancha!'], agotado: ['Se acabó la cuerda', 'Última vuelta…'],
  },
  kokeshi: {
    euforico: ['¡Qué requetebién!', '¡Yupi, yupi!'], animado: ['¡Qué ilusión!', '¡Te bailo una!'], contento: ['¡Así, así!', 'Qué bien vas'],
    triste: ['Se me escapa un puchero', 'Ay, mis florecitas'], enfadado: ['¡Jopetas!', '¡Mira qué mofletes!'], agotado: ['Se me cae la cabeza', 'Zzz… ¿eh?'],
  },
  espejo: {
    euforico: ['¡Reflejo perfecto!', '¡Lo he visto todo!'], animado: ['¡Qué buena pinta!', '¡Brillas mucho!'], contento: ['Lo veo claro', 'Buen reflejo'],
    triste: ['Lo veo borroso', 'Me empaño…'], enfadado: ['¡Eso no lo quiero ver!', '¡Vaya careto se me queda!'], agotado: ['Ya no enfoco', 'Me falta un pulido'],
  },
  pincel: {
    euforico: ['¡Trazo maestro!', '¡Obra de museo!'], animado: ['¡Qué soltura de muñeca!', '¡Corre la tinta!'], contento: ['Buen trazo', 'Sin un borrón'],
    triste: ['Un borrón…', 'Me quedo sin tinta'], enfadado: ['¡Me sube la tinta!', '¡Esto es un tachón!'], agotado: ['Pelos de punta', 'Pincel seco'],
  },
  cojin: {
    euforico: ['¡Asiento de honor!', '¡Qué bote he pegado!'], animado: ['¡Boing, qué bien!', '¡Me tienes mullido!'], contento: ['Cómodo, cómodo', 'Muy bien sentado'],
    triste: ['Me han aplastado', 'Se me sale el relleno'], enfadado: ['¡Que me descoso!', '¡Guerra de cojines!'], agotado: ['Planchado estoy', 'Siéntate tú, yo no puedo'],
  },
  pergamino: {
    euforico: ['¡Lo dejo por escrito!', '¡Digno de colgar!'], animado: ['¡Me desenrollo solo!', '¡Vaya rollazo del bueno!'], contento: ['Buena pinta', 'Todo en su marco'],
    triste: ['Se me moja el papel', 'Lloro por un ojo'], enfadado: ['¡Menudo rollo!', '¡Me estoy arrugando!'], agotado: ['Me enrollo y a dormir', 'Se me cierra el ojo'],
  },
  abaco: {
    euforico: ['¡Cuenta redonda!', '¡Me salen las cuentas!'], animado: ['¡Suma y sigue!', '¡Clac, clac, clac!'], contento: ['Cuadra todo', 'Voy sumando'],
    triste: ['Me llevo una… pena', 'Aquí falta algo'], enfadado: ['¡No me cuadra!', '¡Quién movió las bolas!'], agotado: ['He perdido la cuenta', 'Cierro la caja'],
  },
  bento: {
    euforico: ['¡Menú completo!', '¡Para chuparse los palillos!'], animado: ['¡Qué ricura!', '¡Salto de tapa!'], contento: ['Bien servido', 'Todo en su sitio'],
    triste: ['Se me ha volcado', 'Falta la tortilla…'], enfadado: ['¡Se me va la tapa!', '¿Quién ha picado?'], agotado: ['Caja vacía', 'Ni un grano de arroz'],
  },
  temari: {
    euforico: ['¡Bordado, bordado!', '¡Qué puntada!'], animado: ['¡Bota, bota!', '¡Rueda que te rueda!'], contento: ['Vas hilando fino', 'Qué bien tejido'],
    triste: ['Se me va el hilo', 'Un nudo en la garganta'], enfadado: ['¡Me he enredado!', '¡Esto me deshilacha!'], agotado: ['Me quedo sin hilo', 'Ya no boto…'],
  },
  campanilla: {
    euforico: ['¡Tilín, tilín, TILÍN!', '¡Suena a gloria!'], animado: ['¡Qué bien suena!', '¡Sopla, viento!'], contento: ['Tilín', 'Brisa agradable'],
    triste: ['Ni una brisa…', 'Tilín… snif'], enfadado: ['¡Vaya campanazo!', '¡Que me rompo!'], agotado: ['Sin viento, sin mí', 'Cuélgame un rato'],
  },
  kendama: {
    euforico: ['¡Ensartada a la primera!', '¡Truco imposible!'], animado: ['¡Otra, otra!', '¡Qué puntería!'], contento: ['Bola controlada', 'Buen tiro'],
    triste: ['Se me cayó la bola', 'Casi entra…'], enfadado: ['¡Esa entraba!', '¡La bola hace trampas!'], agotado: ['Se me enreda el hilo', 'Paso palabra… y bola'],
  },
  furoshiki: {
    euforico: ['¡Menudo regalazo!', '¡Lo tenemos en el saco!'], animado: ['¡Carga y a correr!', '¡Vámonos de viaje!'], contento: ['Bien atado', 'Todo en el hatillo'],
    triste: ['Se me afloja el nudo', 'Paquete perdido'], enfadado: ['¡Tengo un nudo aquí!', '¡Que lo lleve otro!'], agotado: ['Me deshago el nudo', 'Hatillo vacío'],
  },
  tetera: {
    euforico: ['¡Magia de tanuki!', '¡Silbo de alegría!'], animado: ['¡Pon, poko, pon!', '¡Qué bien suena!'], contento: ['Barriga contenta', 'A fuego lento'],
    triste: ['Se me apaga el fuego', 'Ni un silbido…'], enfadado: ['¡Me salta la tapa!', '¡Estoy que silbo!'], agotado: ['Fuera de servicio', 'Me hago una bolita'],
  },
  zorro: {
    euforico: ['¡Digno de Inari!', '¡Corte perfecto!'], animado: ['¡Qué astucia!', '¡Colmillos fuera!'], contento: ['Nada, nada mal', 'Mi cola aprueba'],
    triste: ['Orejas abajo', 'Aquí nadie ha visto nada'], enfadado: ['¡Grrr!', '¡Esa me la guardo!'], agotado: ['Me tapo con la cola', 'Ni un truco más…'],
  },
  farolillo: {
    euforico: ['¡Se hizo la luz!', '¡Qué iluminación!'], animado: ['¡Estás que brillas!', '¡Arriba esa luz!'], contento: ['Vas con chispa', 'Luz verde'],
    triste: ['Parpadeo un poco', 'Se va la luz…'], enfadado: ['¡Estoy al rojo!', '¡Se me cruzan los cables!'], agotado: ['Modo ahorro', 'Apaga y vámonos'],
  },
  armadura: {
    euforico: ['¡Victoria total!', '¡Me inclino ante ti!'], animado: ['¡A la carga!', '¡Que tiemblen!'], contento: ['Buena defensa', 'Territorio ganado'],
    triste: ['Una abolladura', 'Herida de honor'], enfadado: ['¡Esto es la guerra!', '¡Exijo revancha!'], agotado: ['Me pesa el casco', 'Retirada… y siesta'],
  },
  mortero: {
    euforico: ['¡Golpe maestro!', '¡Mochi para todos!'], animado: ['¡Qué salto!', '¡Vas a brincos!'], contento: ['Buena masa', 'Blandito y bien'],
    triste: ['Se me chafa el mochi', 'Orejas caídas'], enfadado: ['¡Vaya mazazo!', '¡Qué mala masa!'], agotado: ['Hecho puré', 'Mochi dormido'],
  },
}

/** El botón para no esperar, según la voz del espíritu (spiritVoices.ts) */
const GO: Record<Voice, Record<TestAnimo, string>> = {
  dulce: { euforico: '¡Vivaaa!', animado: '¡Vamos, vamos!', contento: '¡Vamos!', triste: '¡Tú puedes!', enfadado: '¡Otra vez!', agotado: '¡Un poquito más!' },
  gamberro: { euforico: '¡Toma ya!', animado: '¡Dale caña!', contento: '¡Tira, tira!', triste: '¡Ni caso, seguimos!', enfadado: '¡Se van a enterar!', agotado: '¡Venga, arriba!' },
  temible: { euforico: '¡Victoria!', animado: '¡Al ataque!', contento: '¡Adelante!', triste: '¡En pie!', enfadado: '¡Revancha!', agotado: '¡Un último esfuerzo!' },
  sabio: { euforico: '¡A celebrarlo!', animado: '¡Que no pare!', contento: 'Sigamos', triste: 'Respira y sigue', enfadado: 'Con calma, vamos', agotado: 'Un paso más' },
  gato: { euforico: '¡Miauuu!', animado: '¡Miaúpa!', contento: '¡Vamos, miau!', triste: '¡Arriba el bigote!', enfadado: '¡Saca las uñas!', agotado: 'Estira y sigue' },
  kasa: { euforico: '¡Boing, boing!', animado: '¡A saltos!', contento: '¡Vamos!', triste: '¡Que escampe!', enfadado: '¡Contra viento!', agotado: '¡Ábrete, paraguas!' },
  daruma: { euforico: '¡Banzai!', animado: '¡A rodar!', contento: '¡Vamos!', triste: '¡En pie!', enfadado: '¡Otra ronda!', agotado: '¡Arriba otra vez!' },
}

export const animoLines = (art: SpiritArt, animo: TestAnimo) => LINES[art][animo]
/** Los de «Pensativo» no se usan: no sale en los tests */
export const goLabel = (art: SpiritArt, animo: Animo) => (animo === 'pensativo' ? 'Seguir' : GO[voiceOf(art)][animo])
