const LADO_MAXIMO = 2400;
export const LADO_RECOMENDADO = 1200;

export function comprobarAudio(archivo: { name: string; type: string; size: number }): string | null {
  if (!/\.(mp3|m4a)$/i.test(archivo.name)) return "El audio tiene que ser MP3 o M4A.";
  if (archivo.size > 20 * 1024 * 1024) return "El audio no puede pasar de 20 MB.";
  return null;
}

export async function prepararCaratula(archivo: File): Promise<{ jpeg: Blob; lado: number }> {
  const imagen = await createImageBitmap(archivo).catch(() => {
    throw new Error("No se puede abrir esta imagen. Prueba con un JPG o PNG.");
  });
  const lado = Math.min(imagen.width, imagen.height);
  const salida = Math.min(lado, LADO_MAXIMO);
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = salida;
  const ctx = lienzo.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, salida, salida);
  ctx.drawImage(imagen, (imagen.width - lado) / 2, (imagen.height - lado) / 2, lado, lado, 0, 0, salida, salida);
  const jpeg = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, "image/jpeg", 0.9));
  if (!jpeg) throw new Error("No se ha podido preparar la carátula. Prueba con otra imagen.");
  return { jpeg, lado };
}
