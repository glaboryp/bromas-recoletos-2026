# Letra tipo karaoke: diseño

Fecha: 2026-12-31. Aprobado por la usuaria en conversación. Amplía [Bromas de Reyes 2026](2026-12-24-bromas-reyes-design.md).

El repositorio es público: aquí, en el código y en los tests no van nombres reales ni letras.

**Intención:** que nadie lea la letra antes de escuchar la canción ni vaya por delante mientras suena.

**Qué hace la página de una canción**

- De primeras es un reproductor. Cada verso aparece cuando se canta; los anteriores quedan encima, apagados, y los siguientes no se ven.
- «Ver letra completa» enseña la hoja de siempre sin cortar la canción, y se puede volver. La dirección y los QR no cambian.
- Al entrar intenta empezar sola. Si el navegador no lo permite, espera al botón de reproducir sin dar error.
- Sin tiempos, o si no hay tantos como versos, salen el reproductor y el botón de la letra, sin karaoke.

**Tiempos:** cada canción guarda `tiempos`, el segundo en que empieza cada verso. No cuentan las líneas en blanco. No se tocan desde el panel: se escriben en el almacén con un script. Corregir una palabra de la letra no les afecta; añadir o quitar versos apaga el karaoke hasta rehacerlos. Al cambiar el audio se borran.

**Alternativas**

| | Ventaja | Inconveniente |
|---|---|---|
| **1. Reconocimiento de voz en el ordenador (elegida por la usuaria)** | No hay que escuchar las 25 canciones; el audio no sale del ordenador | Hay que repetirlo con cada canción nueva y puede fallar algún verso |
| 2. Marcar cada verso pulsando en el panel | Muy preciso | Hay que escuchar enteras las 25 |
| 3. Repartir los versos según la duración | Inmediato | Se descuadra con las intros |

**Fuera de alcance:** iluminar palabra a palabra y calcular los tiempos desde la web.
