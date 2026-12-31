# Diseño

**Idea:** el disco es un roscón de Reyes. Asoma de cada funda y gira mientras suena la canción. Recoletos es el sello discográfico.

- **Color:** `--verde` #00b597 (fondo), `--tinta` #04302a (texto), `--azucar` #ffffff (hojas de letra y formularios), `--guinda` #c81d33 (reproducir y errores, nada más).
- **Tipografía:** Bagel Fat One para títulos, Gabarito para leer. Las mismas fuentes en la web y en el PDF (`public/fuentes`, licencia OFL).
- **Logo:** solo el de texto, "recoletos", sin "centro universitario". En tinta sobre la web y en su color sobre papel. El icono cuadrado de la casa no se usa.
- **Roscón:** agujero vacío, sin nada dentro.
- **Fundas:** cuadradas, esquinas rectas, sin sombras. La carátula manda y nada se le pone encima.
- **Papel:** contraportada blanca para gastar poca tinta.
- **Letra:** de primeras, tipo karaoke: el verso que suena, en Bagel Fat One sobre el verde, con los anteriores apagados encima. Los siguientes no se enseñan. La hoja blanca sale con «Ver letra completa».
- **Movimiento:** solo gira el roscón y suben los versos, y se para con `prefers-reduced-motion`.

## Wrapped

**Idea:** el dibujo es el dato. La labor se deshace hasta los puntos que quedan, hay una luna por noche, la bufanda más larga se sale de la pantalla.

- **Fondos:** cinco, sacados de la fruta escarchada: verde, blanco, guinda, naranja #ff9d2e y tinta. Cada uno trae su color de texto y de dibujo (`FONDOS` en `src/lib/pantallas.ts`). Aquí la guinda sí puede ser fondo.
- **Texto:** un titular grande en Bagel Fat One que ya lleva el nombre y la cifra. El número gigante se reserva para el contador, que es una pantalla entera, no una etiqueta.
- **Medidas:** todo en `--u`, el 1 % del ancho de la pantalla, para que tele, móvil y vista previa sean la misma pieza.
- **Variedad:** cada pantalla es una escena propia y no hay dos seguidas iguales. Tres composiciones: texto al lado, escena a todo el ancho y cifra centrada.
- **Ilustración:** formas planas con contorno tinta y los colores de la fruta escarchada. Las cosas tienen cara; las personas, tres rasgos.
- **Movimiento:** cada dibujo cuenta su historia en unos 5 segundos. Después solo siguen los gestos pequeños y el roscón.
- **Iconos:** silueta en un color con un detalle recortado.
