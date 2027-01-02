# Wrapped Recoletos 2026: diseño

Fecha: 2026-12-24. Fecha límite: 6 de enero de 2027. Segunda fase de [Bromas de Reyes 2026](2026-12-24-bromas-reyes-design.md).

El repositorio es público: aquí, en el código y en los tests no van nombres reales ni anécdotas. Los ejemplos son inventados.

## Intención

Un repaso del año de la casa, al estilo del Wrapped de Spotify: 25 personas, cada una con un dato gracioso sobre algo que le ha pasado o que hace mucho. Las cifras son inventadas y exageradas a propósito.

Se ve dos veces. El 6 de enero, todas juntas en la tele, con un PC conectado por HDMI. Después, cada una en su móvil cuando quiera.

## Objetivos

- Una sola versión que se vea bien en una tele (16:9, leída desde el sofá) y en un móvil vertical.
- Que salgan las 25, y que el panel avise de quién falta.
- Corregir un texto o una cifra hasta el último momento, desde el panel y sin tocar código.
- Que el dibujo cuente el dato: no es un adorno al lado de un número.

## Fuera de alcance

- Vídeo y compartir en redes. Subir canciones propias como fondo del Wrapped.
- Avance automático. Cada pantalla dura lo que duren las risas.
- Un Wrapped distinto para cada persona.
- Datos calculados de verdad. Se escriben a mano.
- Subir imágenes o fotos para las pantallas.
- Crear dibujos nuevos desde el panel: se eligen de un catálogo hecho en código.

## Lo que lo haría fracasar

- Que alguien no salga.
- Que una broma siente mal. Nada se publica sin que la usuaria apruebe el texto.
- Que no se lea desde el sofá o que un texto se corte.
- Que en la tele se pierda el sitio al recargar o al cerrar por error.

## Alternativas

Formato:

| | Ventaja | Inconveniente |
|---|---|---|
| **1. Pantallas tipo historias en la web (elegida por la usuaria)** | Una versión para tele y móvil; se corrige hasta el final | Alguien tiene que ir pasando |
| 2. Vídeo | Solo hay que darle al play | Cada cambio obliga a rehacerlo; o es horizontal o es vertical |
| 3. Página larga | Lo más sencillo | En la tele se pierde la sorpresa |

Contenido (decisión del constructor):

| | Ventaja | Inconveniente |
|---|---|---|
| **A. Textos en el almacén, editables en el panel (elegida)** | Corregir desde el móvil el mismo día 6; nada personal en el repositorio | Hay que hacer un formulario |
| B. Textos en el código | Menos trabajo | Publica nombres y anécdotas en un repositorio público |
| C. Un dibujo a medida para cada persona | Lo más vistoso | 25 dibujos antes del día 6, y ninguno se puede cambiar desde el panel |

## La página `/wrapped`

Pantallas en este orden: portada, las del panel y cierre. La portada y el cierre son fijas.

- **Portada:** «Wrapped Recoletos 2026», «Lo que de verdad ha pasado este año.» y el roscón.
- **Cierre:** «Feliz día de Reyes», el roscón y un enlace a todas las canciones.

**Pasar de pantalla**

- Tocar o pulsar con el ratón: el tercio izquierdo vuelve, el resto avanza.
- Teclado y mando de presentaciones: flechas, espacio, AvPág y RePág. En la portada y en el cierre no da la vuelta. Mantener una tecla pulsada avanza una sola pantalla.
- `F` y un botón visible en pantallas anchas: pantalla completa. Si el navegador no lo permite, como en iPhone, el botón no sale.
- Unas rayas arriba indican por dónde se va. Con 27 pantallas en un móvil de 320 px siguen viéndose separadas.
- La dirección recuerda la pantalla (`/wrapped#7`): al recargar se sigue en el mismo sitio. No llena el historial: «atrás» sale del Wrapped.

**Movimiento:** al entrar en una pantalla su dibujo se anima una vez, en menos de 5 segundos, y se queda quieto en su estado final. Se puede avanzar sin esperar. Al volver atrás se repite. Las excepciones son el roscón, que gira despacio sin parar, para que la portada no esté muerta mientras la gente se sienta, y los gestos pequeños de las escenas (el volante, los flashes, las banderas), que siguen hasta pasar de pantalla. Con `prefers-reduced-motion` no se mueve nada y aparece directamente el estado final.

**Música:** cuatro ritmos bailables de fondo, de 122 a 134 pulsos, con bombo en cada negra y palmas, sintetizados en código, sin archivos ni derechos de terceros. Lo pidió la usuaria al aprobar el plan; los primeros, más lentos, no le convencieron.

- Empieza al pasar de la portada, porque los navegadores no dejan sonar nada antes de un toque o una tecla. Entra poco a poco.
- Un botón con un altavoz, siempre visible, la quita y la pone; en el teclado, la `M`. El dispositivo recuerda la elección.
- Cambia cada cuatro pantallas, con un fundido, y después de la cuarta vuelve a la primera. Todas suenan igual de fuerte.
- Cada una se repite sin corte audible. Se para al salir de la página o al dejar la pestaña en segundo plano.
- Si el navegador no puede sonar, el Wrapped funciona igual en silencio.

**Sin pantallas:** muestra «Todavía no hay nada que contar.» y la portada de la web no enlaza al Wrapped. En cuanto hay una, la portada enseña el enlace «Ver el Wrapped», sin ocultarlo hasta el día 6, igual que con las canciones.

## Las pantallas

Todas tienen:

- **Frase:** obligatoria, hasta 90 caracteres. Es el titular y lleva dentro el nombre y la cifra.
- **Giro:** opcional, hasta 60. Segunda parte del titular, aparece cuando el dibujo llega a su momento.
- **Remate:** opcional, hasta 110. Texto pequeño, aparece al final.
- **De quién es:** sus protagonistas, elegidas entre las canciones que existen. En las de grupo se deja vacío. Solo sirve para saber quién falta. No se enseña en la página. Aparecer en una clasificación no cuenta: cada persona tiene al menos una pantalla propia, y las de grupo son un extra.
- **Dibujo:** uno del catálogo.
- **Color de fondo:** uno de cinco: verde, blanco, guinda, naranja y tinta. El color del texto sale del fondo, siempre con contraste AA.

Catálogo de dibujos:

| Dibujo | Qué enseña | Datos propios |
|---|---|---|
| Roscón | El roscón girando, grande y cortado por el borde. Es el de reserva | Ninguno |
| Montón | Un icono repetido tantas veces como diga la cifra; se van encendiendo | Icono y cantidad, de 1 a 100 |
| Bufandas | Una clasificación en barras con forma de bufanda. La primera se sale de la pantalla | De 2 a 5 filas: nombre (20) y cifra (12) |
| Discos | Un top 3 con fundas de las que asoma el roscón | 3 filas: icono y nombre (20) |
| Punto | Una labor que se teje entera y se deshace hasta la última vuelta | Ninguno |
| Colchón | Un colchón inflable que pierde aire bajo una noche de lunas | Noches, de 1 a 100 |
| Contador | Una cifra enorme que sube desde 1, centrada entre aros de colores | Cifra, de 1 a 999999, y unidad (20) |
| Libros | Alguien lee sentado encima de una torre que crece bajo sus pies | Cantidad, de 1 a 100 |
| Tele | Sale en directo en la tele, sobre una radio encendida | Rótulo (20) |
| Acreditación | Una acreditación que cambia de puesto como un panel de aeropuerto, con un chupete por cambio | Nombre (20) y bajas, de 1 a 100 |
| Copas | Copas con bastón y maleta se van y dejan su sitio a los vasos | Ninguno |
| Coche | La carretera vista desde el volante, con la L y un cono atropellado | Ninguno |
| Premio | Un trofeo con gafas de sol entre focos y flashes | Ninguno |
| Obras | Un taladro atraviesa el techo y caen las hojas del calendario | Ninguno |
| Metaverso | Un avatar que no acierta a sentarse en una silla | Ninguno |
| Coro | Las gradas vacías, con las siluetas de quienes no han ido | Ninguno |
| Guitarra | Una guitarra a todo el ancho a la que le vibran las cuerdas | Ninguno |
| Papamóvil | El papamóvil llega entre banderas, con Madrid al fondo | Ninguno |
| Camiseta | Se estampa la segunda estrella y cae confeti | Ninguno |
| Tartas | Tres tartas que cumplen 50, con globos y un extintor preocupado | Ninguno |
| Castillo | Un castillo sonriente que crece flor a flor entre abejas | Ninguno |
| Humo | Una persona hace tres deportes a la misma hora, en tres recuadros, y desaparece de todos con una bomba de humo | Ninguno |
| Bici | Una persona pedalea entre monumentos; se abre el plano y era una bici estática delante de la tele | Ninguno |
| Calles | Alguien con chaleco y casco desenrolla la calle de noche; detrás brotan los edificios y sale el sol, con sueño | Ninguno |
| Aparcar | De noche, un coche baja colgado de un cable, entre láseres, hasta un hueco justísimo; un gato ni se despierta | Ninguno |
| Prenda | Un bosque de manos salta a por el último vestido del riel; se lo lleva alguien con botas y las demás se rinden | Ninguno |

La longitud de cada bufanda sale de su puesto, no de la cifra, porque la cifra es texto libre («1.312 h»).

**Iconos** para Montón y Discos: pez, carne, pera, luna, libro, guitarra, volante, flexo, nota musical, ovillo, vaso, gafas de sol, silla, micrófono, taladro, mitra y estrella. Se añaden más en código cuando el contenido lo pida.

Dos pantallas seguidas no repiten dibujo. A la usuaria le aburría el Montón repetido, así que una persona nueva lleva, siempre que se pueda, un dibujo propio, aunque desde el panel solo se le puedan cambiar los textos.

## El panel

En `/panel` hay un enlace a `/panel/wrapped`, con la misma sesión.

- Lista de pantallas en orden, cada una con un selector para elegir su puesto y botones para editar y borrar (borrar pide confirmación).
- Arriba, quién falta: «Sin pantalla: …», con las personas que tienen canción y no son protagonistas de ninguna. Cada persona tiene una sola canción. La lista sale de «Para quién», así que para que el aviso sirva hay que crear antes las 25 canciones, aunque estén vacías.
- «Añadir pantalla» y «Editar» abren un formulario. Al elegir un dibujo aparecen solo sus datos.
- El formulario enseña la pantalla en pequeño, en tele y en móvil, mientras se escribe.
- Una pantalla nueva va al final.
- Lo que se guarda se publica al momento, sin borradores, igual que las canciones. Quien tiene la contraseña del panel es de confianza.

## Datos

En el mismo almacén, un documento JSON por pantalla: `wrapped/<id>/<timestamp>.json`, con el prefijo `dev/` fuera de producción. Funciona igual que las canciones: cada guardado escribe una versión nueva, vale la más reciente y después se borran las anteriores.

- Dos personas pueden guardar pantallas distintas a la vez sin pisarse. Si guardan la misma, gana la última.
- El orden va aparte, en `wrapped/orden/<timestamp>.json`: la lista de identificadores. Mover una pantalla no reescribe ninguna, así que no puede deshacer lo que otra persona esté editando ni recuperar una borrada. Las que no están en la lista van al final, por antigüedad.
- Vercel regala 2.000 operaciones de escritura o listado al mes y, si se pasan, bloquea el almacén 30 días, canciones incluidas. Por eso cada guardado consulta solo lo suyo y las pruebas van contra un almacén simulado (`VERCEL_BLOB_API_URL`), nunca contra el real.
- Si al leer falta una versión porque otro guardado la acaba de sustituir, se vuelve a listar una vez.
- Si la pantalla que se edita ya no existe, se avisa y no se pierde lo escrito.
- Borrar una canción no borra pantallas. Una persona cuya canción ya no existe se ignora.
- Los datos se validan en el servidor. La página y la portada se renuevan al guardar, como con las canciones.

## Aspecto

Parte de `DESIGN.md` y del boceto que aprobó la usuaria: titular grande en Bagel Fat One y dibujo que cuenta el dato. En horizontal, texto a la izquierda y dibujo a la derecha; en vertical, texto arriba y dibujo debajo. Las escenas (copas, coche, premio, metaverso, coro, guitarra, papamóvil, tartas, castillo, bici, calles, aparcar y prenda) van siempre debajo del texto y a todo el ancho; en el móvil se ve su parte central. El contador va centrado. Los tamaños dependen de la pantalla, no de píxeles fijos.

Cambia dos reglas de `DESIGN.md`, solo dentro del Wrapped: se usan más colores que el verde (salen de la fruta escarchada del roscón) y se mueve algo más que el roscón. Hay que apuntarlo allí.

- Ninguna palabra corriente se parte: con palabras de 12 letras o más el titular baja de tamaño.
- El titular más largo permitido cabe sin cortarse a 1280×720, 1920×1080, 390×844 y 320×568. Si hace falta, baja de tamaño.
- En la tele el texto pequeño mide al menos el 4 % del alto de la pantalla.
- Se maneja entero con el teclado, el foco se ve y un lector de pantalla anuncia cada pantalla al cambiar.
- Fuentes propias, ya incluidas en la web.

## Contenido

Lo escribe el asistente y lo aprueba la usuaria, en este orden:

1. Con las ideas que va dando la usuaria.
2. Para quien no tenga idea, cuando estén las letras subidas: se leen y se propone un dato por persona.
3. La usuaria aprueba o cambia cada texto. Los borradores se guardan fuera del repositorio.
4. El asistente mete los textos, validados con las mismas reglas que el panel. Después se retocan allí.

Los textos del boceto son ejemplos y también tienen que aprobarse.

Tono: cariñoso, exagerado y concreto. La broma va sobre lo que hace cada una, nunca sobre su cuerpo, su dinero, su salud ni sus relaciones.

## Verificación

- **Automáticas:** validación de cada dibujo, guardar una pantalla sin tocar las demás, ordenar, borrar, quién falta, la música (dura lo previsto, no satura y no salta al repetirse), y rechazo de escrituras sin sesión.
- **En navegador:** cada dibujo, con los textos más largos, en los cuatro tamaños; teclado, toque y recarga a mitad; movimiento reducido.
- **Antes del día 6, la usuaria:** el Wrapped entero en la tele por HDMI y en un iPhone, con música.

## Orden de construcción

1. Datos, página `/wrapped` y los seis dibujos.
2. Panel.
3. Contenido aprobado, iconos que falten y ensayo en la tele.

## Decisiones que deja a quien lo construya

Cómo se dibuja y anima cada pieza, la estructura de componentes y si la vista previa del formulario reutiliza la página o solo la pantalla.
