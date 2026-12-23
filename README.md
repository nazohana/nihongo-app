# Nihongo N5/N4

App web offline para estudiar japonés (JLPT N5 y N4) en español. Se instala en el iPad o en el móvil desde Safari con «Añadir a pantalla de inicio».

- La raíz del repositorio es la app compilada que sirve GitHub Pages.
- `fuente/` tiene el código (React + Vite). Para recompilar: `cd fuente && npm install && npm run build`, y copiar `fuente/dist/` a la raíz.
- El progreso se guarda en el dispositivo y, si se entra en una cuenta desde Perfil (Google o correo y contraseña), se sincroniza con Firebase. Lo anterior, un Gist privado con token, solo sigue en los dispositivos que ya lo usaban, y pasa a la cuenta al entrar.

## Cuentas (Firebase)

- `fuente/src/lib/cloudConfig.ts`: configuración web del proyecto. Es pública; aquí nunca va una clave privada. Sin ella (`null`), la app funciona sin cuentas.
- `fuente/firestore.rules`: reglas que impiden leer o escribir los datos de otra persona. Se publican a mano en la consola de Firebase, en Firestore > Reglas; si cambian aquí, hay que volver a pegarlas allí.
- `fuente/src/lib/account.ts` (acceso y sincronización), `google.ts` (acceso con Google en la misma ventana) y `merge.ts` (fusión entre dispositivos). La dirección de la app tiene que estar en las URI de redirección del cliente web de Google Cloud.
- Para probar sin tocar datos reales: `firebase emulators:start --project demo-nihongo` (auth en 9099 y firestore en 8080) y `VITE_EMULATOR=1 npm run dev`.

## Contenido que se puede editar sin tocar código

- `fuente/content/vocab_temas.txt`: vocabulario de cada tema. Bajo `@tNN`, una palabra por línea: `categoría|japonés{lectura}|español|fuente|grupo` (grupo 1, 2 o 3 solo en verbos; `-` si no expresa voluntad; 0 si no se conjuga). Las líneas `+` reutilizan palabras de otros temas. Con esto se crea el subtema «Vocabulario de la lección».
- `fuente/content/practica.txt`: frases para conjugar, por subtema (`@tNNsM forma…`), con `[verbo:forma]|traducción|formas incorrectas|pista`. Añade las frases nuevas siempre al final de su subtema, porque Repaso las recuerda por su posición.
- Manga: `fuente/scripts/vinetas_mantra.py` (OpenMantra, CC BY-NC 4.0: **la app no puede tener uso comercial** mientras lleve estas viñetas) y `fuente/scripts/vinetas.py` (Pepper&Carrot, CC BY 4.0). Si cambia el número de viñetas, ajústalo en `MANGA`, en `fuente/public/sw.js`.
- Tests: `fuente/src/lib/mix.ts` monta los de temas, subtemas, vocabulario y exámenes, con al menos una actividad de cada tipo y sin repetir preguntas. Para añadir un tipo nuevo, ponlo ahí. Si `fuente/src/data` crece (manga, canciones, historietas), lo nuevo entra solo en los tests.
- Canciones: `fuente/scripts/canciones/` (letras de dominio público; voces VOICEVOX:四国めたん y VOICEVOX:波音リツ, alternadas, que hay que acreditar).
- `fuente/src/data/scenes.ts`: historietas, secuencias y qué viñeta le toca a cada palabra o kanji. Las viñetas están en `fuente/public/scenes/` y se recortan de las láminas con `fuente/scripts/cut_scenes.py`. Si añades una, ponla también en la lista `SCENES` de `fuente/public/sw.js` para que funcione sin conexión.
- Badges mensuales: `fuente/src/data/badges.ts` (tema y nombres de cada mes) y `fuente/public/badges/AAAA-MM/01.webp … 31.webp`. Se ganan en orden, uno por día estudiado en el mes, sean seguidos o no. Los marcos se reparten a partes iguales entre madera, bronce, plata, oro y diamante (`TIERS`, en `fuente/src/lib/badges.ts`), y dentro de cada material el relieve va de sencillo a complejo (`madera-1.webp … madera-7.webp`). Cada mes tiene un único personaje, siempre con la misma forma: `fuente/scripts/componer_badges.py` lo recolorea y lo monta sobre 31 fondos. Para añadir un mes hacen falta su entrada en `badges.ts` y su id en `BADGE_MONTHS`, en `fuente/public/sw.js`.
- Icono de la app: es la foto de perfil elegida (`fuente/src/lib/appIcon.ts`). Al añadir badges, ejecuta `python3 scripts/iconos_app.py` desde `fuente/` para crear sus iconos en `fuente/public/iconos/`; si falta alguno, el build se para. En iPad y iPhone el icono se fija al añadir la app a la pantalla de inicio.
- Perlas y tienda: `fuente/src/lib/pearls.ts` (premio de cada test, compras y qué cuenta como día cumplido) y `fuente/src/data/shop.ts` (precios, avatares exclusivos y oraciones del omamori). El omamori de cada semana es `fuente/public/badges/AAAA-MM-DD/omamori.webp` y lo crea `componer_badges.py semana` junto con los badges. Los avatares nuevos van en `fuente/public/avatar/`, en `AVATARS` de `sw.js` y necesitan `scripts/iconos_app.py`.
- Omamoris de nivel (`giveLevelOmamoris` en `pearls.ts`): uno normal en cada nivel del mes y uno de metal en cada marco (`FRAMES` en `badges.ts`: nivel y perlas). El dibujo base es `fuente/public/shop/omamori-oro.webp`; los demás metales salen de él con `python3 scripts/omamoris_marco.py`. Si cambia, revisa la posición de los remaches (`RIVETS`) en `Omamori.tsx`.
- Resumen del año (wrapped): `fuente/src/lib/year.ts` (cifras y leyenda anual), `fuente/src/components/Wrapped.tsx` (los pasos y el módulo de Perfil, visible del 1 al 7 de enero) y `fuente/src/lib/shareCard.ts` (imagen para compartir). Las cifras salen de `State.log`, un resumen por día, porque `State.tests` solo guarda los últimos 500. El nivel vuelve a empezar cada 1 de enero: sale de la XP del año (`yearXp`, en `store.ts`), no de `State.xp`, que es el total.
