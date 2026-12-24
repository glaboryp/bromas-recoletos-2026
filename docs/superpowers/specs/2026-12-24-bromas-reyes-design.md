# Bromas de Reyes 2026: diseño

Fecha: 2026-12-24. Fecha límite: 6 de enero de 2027.

## Intención

Un grupo de amigas (Recoletos) se regala cada 6 de enero una broma personalizada sobre algo que le pasó a cada una ese año. Este año son canciones. Cada una recibe una funda falsa de vinilo, con la portada delante y la letra y un QR detrás. La imprimen ellas en A4 y hay dos formas de montarla, que el mismo PDF debe permitir: dos folios pegados a las dos caras de un cartón, o una sola hoja de papel grueso a doble cara. Al escanear el QR se abre su canción en la web, y desde ahí puede volver atrás y ver las de todas.

El momento que importa es el del 6 de enero: todas juntas, móvil en mano, escaneando. La web se diseña primero para móvil.

## Objetivos

- Página con todas las canciones y sus carátulas.
- Página por canción, con URL propia y permanente: carátula, audio y letra.
- Panel para añadir, editar y borrar canciones sin tocar código.
- PDF imprimible de cada funda, y otro con todas.
- Alojamiento y dominio gratuitos.

## Fuera de alcance

- **Wrapped Recoletos 2026.** Segunda fase, con su propio diseño. Aquí no se construye nada para él.
- Ocultar canciones hasta el día 6. Descartado por la usuaria: las demás no tendrán la URL.
- Cuentas de usuario, comentarios, "me gusta", reproductor persistente entre páginas y listas de reproducción.

## Lo que lo haría fracasar

- Un QR impreso que deje de funcionar.
- Que el audio no suene en un iPhone.
- Una letra cortada o ilegible en el papel.
- Que delante y detrás no coincidan al imprimir a doble cara.

## Alternativas

| | Ventaja | Inconveniente |
|---|---|---|
| **A. Next.js + Vercel Blob (elegida)** | Una sola cuenta; el navegador sube los archivos directamente | 1 GB y 10 GB de tráfico al mes; si se superan, Blob se bloquea 30 días |
| B. Astro + Cloudflare R2 + D1 | 10 GB y tráfico gratuito | Más piezas, y alta en R2 con "checkout" |
| C. Astro + Netlify Blobs | Sencilla | Cada publicación gasta 15 de los 300 créditos mensuales |

La usuaria delegó la elección técnica. Se eligió A porque el límite sobra para un grupo de amigas (unas 250 canciones de 4 MB, unas 2.500 escuchas al mes) y tiene menos piezas.

## Páginas

### `/`: todas las canciones

Rejilla de carátulas con el título y para quién es cada una. Orden: por fecha de creación. Sin canciones, muestra un estado vacío.

### `/canciones/<slug>`: una canción

```
┌──────────────────────┐
│ ← Todas las canciones│
│  ┌────────────────┐  │
│  │    carátula    │  │
│  └────────────────┘  │
│  Título              │
│  Para Clara          │
│  ▶ ━━━━●───── 1:12   │
│                      │
│  Letra de la canción │
│  ...                 │
└──────────────────────┘
```

- Reproducir, pausar y mover la posición. No arranca sola, porque los navegadores lo bloquean.
- La letra conserva los saltos de línea y las estrofas tal como se escribieron.
- Si aún no hay audio, lo dice en lugar de mostrar el reproductor.
- Al compartir el enlace, la vista previa muestra título y carátula.
- Un slug que no existe da un 404 con enlace a todas las canciones.

### `/panel`: zona de edición

- Se entra con una contraseña compartida.
- Lista de canciones con editar, borrar, descargar QR (PNG) y descargar PDF. Arriba, "Añadir canción" y "Descargar todas en PDF".
- Formulario: título, para quién, carátula, letra y audio. Para guardar solo es obligatorio «para quién»; el resto se completa después y el panel dice qué falta. La funda se puede descargar cuando hay título, carátula y letra. Sin título, la dirección sale de «para quién».
- Borrar pide confirmación y avisa de que el QR impreso dejará de funcionar.
- Muestra el progreso de subida. Si falla, lo dice y conserva lo escrito.

## Funda en PDF

Un PDF real que se descarga, no el diálogo de impresión del navegador. Dos páginas A4 verticales por canción: portada y contraportada. El de todas alterna portada, contraportada, portada, contraportada.

```
 Página 1 (A4)            Página 2 (A4)
┌──────────────┐        ┌──────────────┐
│   (margen)   │ 43,5mm │   (margen)   │
├──────────────┤        ├──────────────┤
│              │        │ Título       │
│   portada    │ 210 x  │ Para Clara   │
│  a sangre    │ 210 mm │ letra  letra │
│              │        │ logo    [QR] │
├──────────────┤        ├──────────────┤
│   (margen)   │ 43,5mm │   (margen)   │
└──────────────┘        └──────────────┘
```

- Cuadrado de 210 x 210 mm, a todo el ancho y centrado en vertical en las dos páginas. Al ser simétrico, ambas caras coinciden a doble cara. Solo se recorta arriba y abajo.
- Líneas de corte finas en los márgenes superior e inferior.
- Muchas impresoras dejan unos milímetros blancos a los lados. Por eso el contenido de la contraportada queda a 10 mm o más del borde.
- La portada es solo la carátula subida, sin texto añadido.
- La letra va como texto con fuentes incrustadas (tildes, ñ, ¿, ¡). Se ajusta sola: de 1 a 3 columnas, de 12 a 7 pt. Si a 7 pt no cabe, no se genera el PDF y el panel pide acortarla. Nunca se corta en silencio.
- QR de 30 mm o más, oscuro sobre claro, con su margen blanco.
- El panel indica cómo imprimir: tamaño real (100 %) y, a doble cara, girar por el borde largo.

## Datos

Un almacén público de Vercel Blob, sin base de datos.

- Por canción: `slug`, `titulo`, `para`, `letra`, `caratulaUrl`, `audioUrl` (o nulo), `creadaEn`.
- Vercel recomienda tratar los blobs como inmutables, porque al sobrescribir puede servirse contenido antiguo. Cada guardado crea un JSON nuevo, `canciones/<slug>/<timestamp>.json`; vale el más reciente y después se borran los anteriores y los archivos sustituidos. Primero se escribe lo nuevo, luego se borra lo viejo.
- Las páginas públicas se guardan en caché y se renuevan al guardar o borrar, para gastar pocas operaciones.
- **Slug:** se genera del título al crear la canción (sin tildes, con sufijo `-2` si se repite) y no cambia nunca.
- **Base de la URL del QR:** siempre el dominio de producción, aunque el panel se abra desde una vista previa o en local.

### Archivos

- Subida directa del navegador a Blob, porque las funciones de Vercel admiten 4,5 MB como máximo. El servidor solo autoriza la subida tras comprobar la sesión.
- **Audio:** MP3 o M4A, hasta 20 MB.
- **Carátula:** JPG, PNG o WebP. El navegador la recorta al cuadrado central y la guarda en JPEG, con un máximo de 2400 px. Por debajo de 1200 px avisa de que saldrá borrosa en papel, sin impedirlo.

## Seguridad y privacidad

- Contraseña en una variable de entorno, comparación en tiempo constante y cookie firmada `httpOnly`, `secure`, `sameSite`.
- Todas las acciones de escritura comprueban la sesión en el servidor, incluida la autorización de subidas, y validan los datos. Las URL de archivos deben ser del almacén propio.
- La letra se muestra siempre como texto, nunca como HTML.
- `noindex` en todo el sitio. Es pública para quien tenga el enlace.
- Sin límite de intentos de acceso: se compensa con una contraseña larga.

## Aspecto

Decisión delegada. Se define en la fase de diseño con las skills que pidió la usuaria: `impeccable`, `design-taste-frontend` y `ui-ux-pro-max`. Condiciones:

- Mundo del vinilo y tono de broma entre amigas, sin parecer una plantilla.
- El logo de texto de Recoletos (`docs/logo/texto.webp`) aparece en la web y en la contraportada. El icono cuadrado de la casa no se usa en ningún sitio (decisión de la usuaria). Dirección aprobada en `DESIGN.md`.
- La web y la funda impresa comparten tipografía y estilo.
- Las carátulas son las protagonistas: el resto no compite con ellas.
- Contraste AA, uso con teclado y respeto a `prefers-reduced-motion`.
- La usuaria ve una propuesta visual antes de construir las pantallas.

## Verificación

- **Pruebas automáticas:** slug y repetidos, elección de la versión más reciente, ajuste de la letra, y rechazo de escrituras sin sesión.
- **Lo primero, ya publicado:** un MP3 en Blob suena y permite mover la posición en un iPhone. La documentación consultada no confirma las peticiones por rangos que Safari necesita. Si falla, el audio se sirve desde una ruta propia.
- **Antes de imprimir todas:** una funda de prueba a doble cara, medida, con el QR leído por un iPhone y un Android.

## Orden de construcción

1. Publicar una versión mínima, fijar el dominio y probar el audio en un iPhone.
2. Propuesta visual y visto bueno de la usuaria.
3. Panel, página de canción y PDF con QR: es lo que hace falta para imprimir.
4. Página con todas las canciones y acabado.
5. Funda de prueba, impresión de todas y montaje.

El audio puede llegar después de imprimir.

## A cargo de quien construye

Bibliotecas de PDF y QR, estructura del código, estilos y textos de la interfaz. Gestor de paquetes: pnpm.

## Necesario de la usuaria

- Una cuenta gratuita de Vercel e iniciar sesión.
- La contraseña del panel.
- Dominio decidido: `bromas-recoletos-2026.vercel.app` (falta comprobar que esté libre).
- Repositorio: `git@github.com:glaboryp/bromas-recoletos-2026.git`, vinculado a Vercel.
