# Bromas de Reyes 2026 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Una web con las canciones de Reyes, un panel para subirlas y la funda de cada una en PDF con su QR.

**Architecture:** Next.js (App Router) en Vercel. Un almacén público de Vercel Blob guarda audios, carátulas y un JSON inmutable por versión de canción; no hay base de datos. Las páginas públicas son estáticas y se renuevan al guardar. El PDF se genera en el navegador.

**Tech Stack:** Next.js 16, React 19, TypeScript, CSS Modules, `@vercel/blob` 3, `pdf-lib` + `@pdf-lib/fontkit`, `qrcode`, Vitest, pnpm.

**Spec:** `docs/superpowers/specs/2026-12-24-bromas-reyes-design.md`

## Global Constraints

- Gestor de paquetes: pnpm. Las únicas dependencias añadidas a la plantilla son las del Tech Stack.
- `SITIO = 'https://bromas-recoletos-2026.vercel.app'`, constante en el código. El QR usa siempre `${SITIO}/canciones/<slug>`.
- El slug se crea una vez y no cambia nunca.
- Interfaz en español. Nombres de dominio en español (`Cancion`, `letra`, `caratulaUrl`).
- Casi sin comentarios en el código. Si hace falta un docblock de clase, en inglés.
- Commits en inglés, Conventional Commits, sin `Co-authored-by`. Solo con el permiso de la usuaria.
- Móvil primero. Contraste AA, uso con teclado, `prefers-reduced-motion`.
- `noindex` en todo el sitio. La letra nunca se inserta como HTML.
- Audio: MP3 o M4A, 20 MB. Carátula: JPEG cuadrado de 2400 px como máximo; aviso por debajo de 1200 px.
- No tocar los almacenes `roma-recoletos-fotos` y `wish-list-reco-blob`, que son de otros proyectos.
- Ningún secreto en git: `.env*` y `.vercel` ignorados.

## Review Focus

1. Letra pegada desde WhatsApp o Word (CRLF, espacios finales, comillas curvas, emojis): se normaliza, y si la fuente del PDF no tiene un carácter el panel dice cuál. Tareas 3 y 7.
2. Sesión caducada con el formulario a medias: aparece un aviso y no se pierde lo escrito. Tarea 5.
3. Archivos de móvil no admitidos (HEIC que el navegador no abre, nota de voz `.opus`): mensaje claro antes de subir nada. Tarea 5.
4. M4A con tipo `audio/x-m4a` o `audio/mp4` según el navegador: ambos se aceptan. Tarea 4.
5. Título sin letras (`💃`): slug `cancion`, no una URL vacía. Tarea 3.

## Archivos

| Archivo | Responsabilidad |
|---|---|
| `src/lib/sitio.ts` | `SITIO`, `urlCancion(slug)` |
| `src/lib/canciones.ts` | Tipos y lógica pura: slug, validación, versiones |
| `src/lib/almacen.ts` | Lectura y escritura en Blob (solo servidor) |
| `src/lib/sesion.ts` | Contraseña y cookie firmada |
| `src/lib/letra.ts` | Ajuste de la letra a la caja |
| `src/lib/funda.ts` | PDF de las fundas |
| `src/lib/qr.ts` | PNG del QR |
| `src/lib/archivos.ts` | Comprobar audio y preparar carátula en el navegador |
| `src/app/page.tsx` | Todas las canciones |
| `src/app/canciones/[slug]/page.tsx` | Una canción |
| `src/app/panel/` | Acceso, lista, formulario y `acciones.ts` |
| `src/app/api/subida/route.ts` | Autoriza subidas directas |
| `src/components/` | `Logo`, `Reproductor`, `FormularioCancion`, `Descargas` |

---

### Task 1: Esqueleto publicado y audio probado en iPhone

**Files:** Create: plantilla de Next, `src/lib/sitio.ts`, `vitest.config.ts`; Modify: `.gitignore`, `next.config.ts`

**Interfaces:**
- Produces: `SITIO: string`, `urlCancion(slug: string): string`; proyecto de Vercel `bromas-recoletos-2026` con su almacén.

- [ ] **Step 1:** Renombrar la rama a `main`. Generar la plantilla en la raíz: `pnpm create next-app@16 . --ts --app --src-dir --eslint --no-tailwind --empty --use-pnpm --disable-git --yes`. Añadir `@vercel/blob pdf-lib @pdf-lib/fontkit qrcode` y, en desarrollo, `vitest @types/qrcode`. Script `test`: `vitest run`.
- [ ] **Step 2:** Test `src/lib/sitio.test.ts`: `expect(urlCancion('la-de-clara')).toBe('https://bromas-recoletos-2026.vercel.app/canciones/la-de-clara')`. Verlo fallar, implementar, verlo pasar.
- [ ] **Step 3:** `noindex` por metadatos en `layout.tsx` y cabecera `X-Robots-Tag: noindex` para todas las rutas en `next.config.ts`. `lang="es"`.
- [ ] **Step 4:** `pnpm test && pnpm lint && pnpm build`. Expected: todo correcto.
- [ ] **Step 5:** Commit `chore: scaffold next app` y push a `origin/main`.
- [ ] **Step 6:** Crear y vincular el proyecto de Vercel `bromas-recoletos-2026`, y conectarlo al repo con `vercel git connect`. Desplegar a producción. **Si el dominio asignado no es exactamente `bromas-recoletos-2026.vercel.app`, parar y preguntar.**
- [ ] **Step 7:** `vercel blob create-store bromas-recoletos-2026 --access public --region fra1`, conectado a los tres entornos. `vercel env pull .env.local` y anotar qué variables aparecen (`BLOB_READ_WRITE_TOKEN` o solo `BLOB_STORE_ID`): decide la Tarea 4.
- [ ] **Step 8:** Generar con `ffmpeg` un MP3 de 60 s, subirlo a `pruebas/audio.mp3` y ejecutar `curl -s -D- -o /dev/null -H 'Range: bytes=0-99' <url>`. Expected: `206`, `content-range` y `access-control-allow-origin: *` (este último lo necesita la Tarea 7).
- [ ] **Step 9:** La usuaria abre esa URL en un iPhone, la reproduce y mueve la posición. Si falla el 206 o el iPhone, servir el audio desde una ruta propia con soporte de `Range` y ajustar la Tarea 6. Borrar el archivo de prueba.

### Task 2: Propuesta visual (requiere visto bueno)

**Files:** Create: `DESIGN.md`, `docs/diseno/` (capturas), `src/components/Logo.tsx`, `public/fuentes/*.ttf`, tokens en `src/app/globals.css`

**Interfaces:**
- Produces: `Logo(props: { className?: string })` en SVG; `public/fuentes/titulo.ttf` y `public/fuentes/texto.ttf`, estáticas (no variables) y con licencia libre, usadas en la web con `next/font/local` y en el PDF; tokens CSS de color, tipografía y espacio.

- [ ] **Step 1:** Invocar `impeccable:impeccable`, `design-taste-frontend` y `ui-ux-pro-max:ui-ux-pro-max` con el apartado "Aspecto" de la spec y `docs/logo/`.
- [ ] **Step 2:** Maquetar con datos inventados, en móvil: todas las canciones, una canción, y la contraportada impresa. Carátulas de muestra propias, sin fotos de personas.
- [ ] **Step 3:** Redibujar el icono en SVG y compararlo superpuesto con `docs/logo/icono.png`.
- [ ] **Step 4:** Enseñar las capturas a la usuaria. **No seguir con las pantallas hasta que las apruebe.**
- [ ] **Step 5:** Fijar lo aprobado en `DESIGN.md` y en los tokens. Commit `feat: add visual direction and design tokens`.

### Task 3: Canciones y almacén

**Files:** Create: `src/lib/canciones.ts`, `src/lib/almacen.ts`; Test: `src/lib/canciones.test.ts`, `src/lib/almacen.test.ts`

**Interfaces:**
- Produces:

```ts
type Cancion = { slug: string; titulo: string; para: string; letra: string; caratulaUrl: string; audioUrl: string | null; creadaEn: string }
type DatosCancion = Omit<Cancion, 'slug' | 'creadaEn'>
crearSlug(titulo: string, ocupados: string[]): string
normalizarLetra(letra: string): string
validarDatos(entrada: unknown): { ok: true; datos: DatosCancion } | { ok: false; error: string }
ultimasVersiones(pathnames: string[]): { vigentes: Record<string, string>; obsoletas: string[] }
// almacen.ts
listarCanciones(): Promise<Cancion[]>            // por creadaEn ascendente
obtenerCancion(slug: string): Promise<Cancion | null>
crearCancion(datos: DatosCancion): Promise<Cancion>
editarCancion(slug: string, datos: DatosCancion): Promise<Cancion>
borrarCancion(slug: string): Promise<void>
RAIZ: '' | 'dev/'                                // '' solo si VERCEL_ENV === 'production'
```

Rutas en Blob: `${RAIZ}canciones/<slug>/<timestamp>.json` y `${RAIZ}archivos/<uuid>.<mp3|m4a|jpg>`.

- [ ] **Step 1: Tests de lógica pura**

```ts
expect(crearSlug('¡La Canción de Íñigo!', [])).toBe('la-cancion-de-inigo')
expect(crearSlug('Hola', ['hola', 'hola-2'])).toBe('hola-3')
expect(crearSlug('💃', [])).toBe('cancion')
expect(crearSlug('a'.repeat(200), []).length).toBeLessThanOrEqual(60)
expect(normalizarLetra('\n uno  \r\n\r\n\r\n\r\ndos\n\n')).toBe(' uno\n\ndos')
expect(validarDatos({ ...buenos, titulo: '  ' }).ok).toBe(false)
expect(validarDatos({ ...buenos, audioUrl: null }).ok).toBe(true)
expect(validarDatos({ ...buenos, caratulaUrl: 'https://malo.com/x.jpg' }).ok).toBe(false)
expect(ultimasVersiones(['canciones/a/1.json', 'canciones/a/3.json', 'canciones/a/2.json', 'canciones/b/1.json']))
  .toEqual({ vigentes: { a: 'canciones/a/3.json', b: 'canciones/b/1.json' }, obsoletas: ['canciones/a/1.json', 'canciones/a/2.json'] })
```

- [ ] **Step 2:** Verlos fallar, implementar `canciones.ts`, verlos pasar. Las URL válidas son `https:` con host `*.public.blob.vercel-storage.com`.
- [ ] **Step 3: Tests del almacén**, con `@vercel/blob` sustituido por un doble en memoria que registra el orden de llamadas:
  - `editar conserva slug y creadaEn aunque cambie el título`
  - `editar escribe la versión nueva antes de borrar la anterior`
  - `editar sin cambiar archivos no borra ni el audio ni la carátula`
  - `editar con carátula nueva borra solo la antigua`
  - `si falla la escritura no se borra nada`
  - `borrar elimina todas las versiones y sus archivos`
  - `rechaza una URL de Blob que no es de este almacén` (`head` falla)
- [ ] **Step 4:** Verlos fallar, implementar `almacen.ts` (con paginación en `list`), verlos pasar.
- [ ] **Step 5:** Commit `feat: add song storage`.

### Task 4: Acceso al panel y permiso de subida

**Files:** Create: `src/lib/sesion.ts`, `src/app/panel/entrar/page.tsx`, `src/app/panel/acciones.ts`, `src/app/api/subida/route.ts`; Test: `src/lib/sesion.test.ts`, `src/app/api/subida/route.test.ts`

**Interfaces:**
- Produces: `crearFirma(caduca: number, clave: string): string`, `firmaValida(cookie: string | undefined, clave: string, ahora: number): boolean`, `haySesion(): Promise<boolean>`, `entrar(clave: string): Promise<boolean>`, `salir(): Promise<void>`; `POST /api/subida`.

Cookie `panel` = `<caduca>.<HMAC-SHA256>` con `PANEL_PASSWORD` como clave: 30 días, `httpOnly`, `secure` en producción, `sameSite=lax`. Cambiar la contraseña cierra todas las sesiones.

- [ ] **Step 1:** Tests de sesión: firma correcta aceptada; caducada, manipulada, vacía o firmada con otra clave, rechazadas; sin `PANEL_PASSWORD` definida no entra nadie.
- [ ] **Step 2:** Tests de subida: sin sesión, `401`; con sesión, solo rutas `${RAIZ}archivos/<uuid>.(mp3|m4a|jpg)`; tipos de audio `audio/mpeg`, `audio/mp3`, `audio/mp4`, `audio/x-m4a` con 20 MB; `image/jpeg` con 10 MB; `allowOverwrite: false`.
- [ ] **Step 3:** Verlos fallar, implementar, verlos pasar. Si la Tarea 1 dejó `BLOB_READ_WRITE_TOKEN`: `handleUpload` en el servidor y `upload` en el cliente. Si solo hay `BLOB_STORE_ID`: `handleUploadPresigned` y `uploadPresigned`. Sin `onUploadCompleted`.
- [ ] **Step 4:** La usuaria ejecuta `vercel env add PANEL_PASSWORD` para los tres entornos, con una contraseña larga que no pasa por el chat.
- [ ] **Step 5:** Commit `feat: add panel login and upload authorization`.

### Task 5: Panel: añadir, editar y borrar

**Files:** Create: `src/lib/archivos.ts`, `src/app/panel/page.tsx`, `src/app/panel/nueva/page.tsx`, `src/app/panel/[slug]/page.tsx`, `src/components/FormularioCancion.tsx`; Modify: `src/app/panel/acciones.ts`; Test: `src/lib/archivos.test.ts`, `src/app/panel/acciones.test.ts`

**Interfaces:**
- Consumes: `almacen.ts`, `haySesion()`, `POST /api/subida`.
- Produces:

```ts
comprobarAudio(archivo: { name: string; type: string; size: number }): string | null   // mensaje de error
prepararCaratula(archivo: File): Promise<{ jpeg: Blob; lado: number }>                  // lado = tamaño original recortado
type Resultado = { ok: true; slug: string } | { ok: false; error: string }
guardar(slug: string | null, datos: DatosCancion): Promise<Resultado>
borrar(slug: string): Promise<Resultado>
```

- [ ] **Step 1:** Tests: `comprobarAudio` acepta `.mp3` y `.m4a` con cualquiera de los tipos de la Tarea 4 o tipo vacío, y rechaza `.opus`, `.wav` y 21 MB. `guardar` y `borrar` sin sesión devuelven `{ ok: false, error: 'La sesión ha caducado. Entra de nuevo en otra pestaña y vuelve a guardar.' }` y no llaman al almacén.
- [ ] **Step 2:** Verlos fallar, implementar, verlos pasar. Tras guardar o borrar: `revalidatePath('/', 'layout')`.
- [ ] **Step 3:** Formulario según la spec, con progreso de subida. Los errores salen junto al campo y lo escrito se conserva. `prepararCaratula` usa `createImageBitmap` y `canvas`; si no puede abrir la imagen: "No se puede abrir esta imagen. Prueba con un JPG o PNG."
- [ ] **Step 4:** Borrar pide confirmación: "El QR impreso de esta canción dejará de funcionar."
- [ ] **Step 5:** Comprobar en un navegador: crear sin audio, editar para añadirlo, cambiar el título (el slug no cambia), subir una foto vertical de móvil, guardar con la cookie borrada y borrar la canción.
- [ ] **Step 6:** Commit `feat: add song management panel`.

### Task 6: Página de canción

**Files:** Create: `src/app/canciones/[slug]/page.tsx`, `src/components/Reproductor.tsx`, `src/app/not-found.tsx`

**Interfaces:**
- Consumes: `obtenerCancion`, `Logo`, tokens.
- Produces: `Reproductor(props: { src: string; titulo: string })`.

- [ ] **Step 1:** Página estática bajo demanda (`generateStaticParams` devuelve `[]`), con `notFound()` si no existe. `generateMetadata` con título, "Para …" y la carátula en Open Graph.
- [ ] **Step 2:** `Reproductor` sobre `<audio preload="metadata">`: botón de reproducir y pausar, `<input type="range">` para la posición con `aria-valuetext` en minutos y segundos, y tiempo actual y total. Si falla la carga: "No se ha podido cargar la canción" y un botón para reintentar.
- [ ] **Step 3:** Letra con `white-space: pre-wrap`. Sin audio: "La canción llega muy pronto". 404 con enlace a todas las canciones.
- [ ] **Step 4:** Comprobar en un navegador a 375 px: reproducir, mover la posición, solo teclado, letra con `<b>hola</b>` mostrada tal cual, slug inexistente. Desplegar y comprobar que una edición se ve al recargar y que `list` no se queda en la caché de Next; si se queda, forzar `cache: 'no-store'` en esa lectura.
- [ ] **Step 5:** Commit `feat: add song page with player`.

### Task 7: Funda en PDF y QR

**Files:** Create: `src/lib/letra.ts`, `src/lib/qr.ts`, `src/lib/funda.ts`, `src/components/Descargas.tsx`; Modify: `src/app/panel/page.tsx`, `src/components/FormularioCancion.tsx`; Test: `src/lib/letra.test.ts`, `src/lib/funda.test.ts`

**Interfaces:**
- Consumes: `Cancion`, `urlCancion`, `public/fuentes/*.ttf`.
- Produces:

```ts
type Ajuste = { pt: number; columnas: string[][] }
ajustarLetra(letra: string, caja: { ancho: number; alto: number }, medir: (texto: string, pt: number) => number): Ajuste | null
qrPng(slug: string): Promise<Uint8Array>            // 1024 px, corrección M, margen de 4 módulos
type DatosFunda = { cancion: Cancion; caratula: Uint8Array }
crearFundas(fundas: DatosFunda[], fuentes: { titulo: Uint8Array; texto: Uint8Array }): Promise<Uint8Array>
caracteresSinFuente(texto: string, fuente: Uint8Array): Promise<string[]>
class LetraNoCabe extends Error { titulo: string }
```

`ajustarLetra` prueba de 12 a 7 pt en pasos de 0,5 y, en cada tamaño, 1, 2 y 3 columnas; devuelve la primera combinación que cabe. Interlineado 1,3, separación de 6 mm. Parte las líneas por palabras, conserva las líneas vacías entre estrofas y no empieza una columna con una vacía. Si una palabra no cabe en la columna, esa combinación no vale.

- [ ] **Step 1: Tests de ajuste**, con `medir = (t, pt) => t.length * pt * 0.5`: letra corta → 12 pt y 1 columna; letra media → más columnas antes que menos tamaño; letra enorme → `null`; ninguna palabra se pierde ni cambia de orden; ninguna columna empieza vacía.
- [ ] **Step 2: Tests del PDF**, con las fuentes reales y una carátula de prueba, leyendo el resultado con `PDFDocument.load`: 2 canciones → 4 páginas, todas de 595,28 × 841,89 pt; letra enorme → `LetraNoCabe` con su título; `caracteresSinFuente('Año ¿qué? 💃', …)` → `['💃']`.
- [ ] **Step 3:** Verlos fallar, implementar, verlos pasar. Medidas en mm: cuadrado de 210 desde `y = 43,5` en ambas páginas; contenido de la contraportada a 10 del borde; QR de 32; líneas de corte finas a ras del cuadrado, por fuera, arriba y abajo.
- [ ] **Step 4:** `Descargas`: QR en PNG, PDF por canción, y "Descargar todas en PDF" con portada y contraportada alternas. Si una letra no cabe, dice cuál y no descarga nada. Junto a los botones: "Imprime a tamaño real (100 %). Si lo haces a doble cara, elige girar por el borde largo."
- [ ] **Step 5:** El formulario avisa, sin impedir guardar, si la letra no cabe o contiene caracteres que no se podrán imprimir, y dice cuáles.
- [ ] **Step 6:** Convertir un PDF real con `pdftoppm -r 150 -png` y mirarlo: tildes, columnas, logo, QR y cuadrado a la misma altura en ambas páginas. Decodificar el QR de la imagen con una herramienta temporal fuera del repo. Expected: `https://bromas-recoletos-2026.vercel.app/canciones/<slug>`.
- [ ] **Step 7:** Commit `feat: add printable sleeve pdf and qr`.

### Task 8: Todas las canciones y acabado

**Files:** Modify: `src/app/page.tsx`, estilos; Create: icono y `src/app/opengraph-image.*` a partir del logo

**Interfaces:**
- Consumes: `listarCanciones`, `Logo`, tokens.

- [ ] **Step 1:** Rejilla según el diseño aprobado, con `next/image` sin optimizador de Vercel (`unoptimized`) para no gastar su cuota, y `alt` "Carátula de <título>". Vacía: "Todavía no hay canciones".
- [ ] **Step 2:** Revisar todas las pantallas con `impeccable` y con el inspector de `design-taste-frontend`, a 375, 768 y 1440 px. Corregir lo que salga.
- [ ] **Step 3:** Comprobar con 1, 2, 7 y 20 canciones, y con un título de 80 caracteres.
- [ ] **Step 4:** Commit `feat: add song gallery`.

### Task 9: Ensayo general

- [ ] **Step 1:** `pnpm test && pnpm lint && pnpm build`, y revisión final de todo el código.
- [ ] **Step 2:** En producción: sin sesión, `/panel` lleva al acceso y `POST /api/subida` da 401. `curl -sI` muestra `X-Robots-Tag: noindex`.
- [ ] **Step 3:** La usuaria sube una canción real, descarga su PDF, lo imprime a doble cara al 100 %, comprueba con una regla que el cuadrado mide 21 cm y que las caras coinciden, y lee el QR con un iPhone y un Android.
- [ ] **Step 4:** Corregir lo que falle antes de imprimir las demás.
