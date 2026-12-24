import { del, head, list, put } from "@vercel/blob";
import { type Cancion, type DatosCancion, crearSlug, ultimasVersiones } from "./canciones";

export const RAIZ = process.env.VERCEL_ENV === "production" ? "" : "dev/";
const CANCIONES = `${RAIZ}canciones/`;

async function versiones(prefix: string): Promise<Map<string, string>> {
  const urls = new Map<string, string>();
  let cursor: string | undefined;
  do {
    const pagina = await list({ prefix, cursor });
    for (const blob of pagina.blobs) urls.set(blob.pathname, blob.url);
    cursor = pagina.hasMore ? pagina.cursor : undefined;
  } while (cursor);
  return urls;
}

async function leer(url: string): Promise<Cancion> {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`No se pudo leer ${url}: ${respuesta.status}`);
  return respuesta.json();
}

async function comprobarArchivos(urls: (string | null)[]) {
  for (const url of urls) {
    if (!url) continue;
    const archivo = await head(url);
    if (archivo.url !== url || !archivo.pathname.startsWith(`${RAIZ}archivos/`)) throw new Error("Archivo ajeno al almacén");
  }
}

const escribir = (cancion: Cancion) =>
  put(`${CANCIONES}${cancion.slug}/${Date.now()}.json`, JSON.stringify(cancion), {
    access: "public",
    contentType: "application/json",
  });

export async function listarCanciones(): Promise<Cancion[]> {
  const urls = await versiones(CANCIONES);
  const { vigentes } = ultimasVersiones([...urls.keys()]);
  const canciones = await Promise.all(Object.values(vigentes).map((p) => leer(urls.get(p)!)));
  return canciones.sort((a, b) => a.creadaEn.localeCompare(b.creadaEn));
}

export async function obtenerCancion(slug: string): Promise<Cancion | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const urls = await versiones(`${CANCIONES}${slug}/`);
  const vigente = ultimasVersiones([...urls.keys()]).vigentes[slug];
  return vigente ? leer(urls.get(vigente)!) : null;
}

export async function crearCancion(datos: DatosCancion): Promise<Cancion> {
  await comprobarArchivos([datos.caratulaUrl, datos.audioUrl]);
  const ocupados = Object.keys(ultimasVersiones([...(await versiones(CANCIONES)).keys()]).vigentes);
  const cancion = { ...datos, slug: crearSlug(datos.titulo, ocupados), creadaEn: new Date().toISOString() };
  await escribir(cancion);
  return cancion;
}

export async function editarCancion(slug: string, datos: DatosCancion): Promise<Cancion> {
  const antes = await obtenerCancion(slug);
  if (!antes) throw new Error(`No existe la canción ${slug}`);
  const nuevos = [datos.caratulaUrl, datos.audioUrl];
  const viejos = [antes.caratulaUrl, antes.audioUrl];
  await comprobarArchivos(nuevos.filter((url) => !viejos.includes(url)));

  const anteriores = [...(await versiones(`${CANCIONES}${slug}/`)).values()];
  const cancion = { ...datos, slug, creadaEn: antes.creadaEn };
  await escribir(cancion);
  try {
    await del([...anteriores, ...viejos.filter((url) => url !== null && !nuevos.includes(url))] as string[]);
  } catch (error) {
    console.error("La canción se guardó, pero no se pudo limpiar la versión anterior", error);
  }
  return cancion;
}

export async function borrarCancion(slug: string): Promise<void> {
  const cancion = await obtenerCancion(slug);
  if (!cancion) return;
  const urls = [...(await versiones(`${CANCIONES}${slug}/`)).values()];
  await del([...urls, cancion.caratulaUrl, ...(cancion.audioUrl ? [cancion.audioUrl] : [])]);
}
