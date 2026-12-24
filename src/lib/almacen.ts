import { del, head, list, put } from "@vercel/blob";
import { type Cancion, type DatosCancion, crearSlug, ultimasVersiones } from "./canciones";
import { type DatosPantalla, mover, ordenar, type Pantalla } from "./pantallas";

export const RAIZ = process.env.VERCEL_ENV === "production" ? "" : "dev/";
const CANCIONES = `${RAIZ}canciones/`;
const WRAPPED = `${RAIZ}wrapped/`;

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

async function leer<T>(url: string): Promise<T> {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`No se pudo leer ${url}: ${respuesta.status}`);
  return respuesta.json();
}

async function comprobarArchivos(urls: (string | null | undefined)[]) {
  for (const url of urls) {
    if (!url) continue;
    const archivo = await head(url);
    if (archivo.url !== url || !archivo.pathname.startsWith(`${RAIZ}archivos/`)) throw new Error("Archivo ajeno al almacén");
  }
}

async function leerVigentes<T>(prefix: string): Promise<T[]> {
  const urls = await versiones(prefix);
  const { vigentes } = ultimasVersiones([...urls.keys()]);
  return Promise.all(Object.values(vigentes).map((p) => leer<T>(urls.get(p)!)));
}

const escribir = (carpeta: string, contenido: Cancion | Pantalla) =>
  put(`${carpeta}${Date.now()}.json`, JSON.stringify(contenido), { access: "public", contentType: "application/json" });

async function limpiar(urls: string[]) {
  try {
    if (urls.length) await del(urls);
  } catch (error) {
    console.error("Se guardó, pero no se pudo limpiar la versión anterior", error);
  }
}

export async function listarCanciones(): Promise<Cancion[]> {
  const canciones = await leerVigentes<Cancion>(CANCIONES);
  return canciones.sort((a, b) => a.creadaEn.localeCompare(b.creadaEn));
}

export async function obtenerCancion(slug: string): Promise<Cancion | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  return (await leerVigentes<Cancion>(`${CANCIONES}${slug}/`))[0] ?? null;
}

export async function crearCancion(datos: DatosCancion): Promise<Cancion> {
  const { titulo = "", para = "", letra = "" } = datos;
  const canciones = await listarCanciones();
  const repetida = canciones.find((c) => c.caratulaUrl === datos.caratulaUrl || c.audioUrl === datos.audioUrl);
  if (repetida) return editarCancion(repetida.slug, datos);

  await comprobarArchivos([datos.caratulaUrl, datos.audioUrl]);
  const cancion: Cancion = {
    titulo,
    para,
    letra,
    caratulaUrl: datos.caratulaUrl ?? null,
    audioUrl: datos.audioUrl ?? null,
    slug: crearSlug(para, canciones.map((c) => c.slug)),
    creadaEn: new Date().toISOString(),
  };
  await escribir(`${CANCIONES}${cancion.slug}/`, cancion);
  return cancion;
}

export async function editarCancion(slug: string, datos: DatosCancion): Promise<Cancion> {
  const antes = await obtenerCancion(slug);
  if (!antes) throw new Error(`No existe la canción ${slug}`);
  const cancion: Cancion = {
    ...antes,
    titulo: datos.titulo ?? antes.titulo,
    para: datos.para ?? antes.para,
    letra: datos.letra ?? antes.letra,
    caratulaUrl: datos.caratulaUrl ?? antes.caratulaUrl,
    audioUrl: datos.audioUrl ?? antes.audioUrl,
  };
  const nuevos = [cancion.caratulaUrl, cancion.audioUrl];
  const viejos = [antes.caratulaUrl, antes.audioUrl];
  await comprobarArchivos(nuevos.filter((url) => !viejos.includes(url)));

  const anteriores = [...(await versiones(`${CANCIONES}${slug}/`)).values()];
  await escribir(`${CANCIONES}${slug}/`, cancion);
  await limpiar([...anteriores, ...viejos.filter((url) => url !== null && !nuevos.includes(url))] as string[]);
  return cancion;
}

export async function borrarCancion(slug: string): Promise<void> {
  const cancion = await obtenerCancion(slug);
  if (!cancion) return;
  const urls = [...(await versiones(`${CANCIONES}${slug}/`)).values()];
  await del([...urls, cancion.caratulaUrl, cancion.audioUrl].filter((url) => url !== null));
}

const carpetaPantalla = (id: string) => {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) throw new Error(`Identificador no válido: ${id}`);
  return `${WRAPPED}${id}/`;
};

async function escribirPantalla(pantalla: Pantalla) {
  const carpeta = carpetaPantalla(pantalla.id);
  const anteriores = [...(await versiones(carpeta)).values()];
  await escribir(carpeta, pantalla);
  await limpiar(anteriores);
}

export const listarPantallas = async () => ordenar(await leerVigentes<Pantalla>(WRAPPED));

export const hayPantallas = async () => (await versiones(WRAPPED)).size > 0;

export async function obtenerPantalla(id: string): Promise<Pantalla | null> {
  return (await listarPantallas()).find((p) => p.id === id) ?? null;
}

export async function guardarPantalla(id: string, datos: DatosPantalla, esNueva: boolean): Promise<Pantalla | null> {
  carpetaPantalla(id);
  const pantallas = await listarPantallas();
  const antes = pantallas.find((p) => p.id === id);
  if (!antes && !esNueva) return null;
  const pantalla: Pantalla = { ...datos, id, orden: antes?.orden ?? (pantallas.at(-1)?.orden ?? 0) + 1 };
  await escribirPantalla(pantalla);
  return pantalla;
}

export async function moverPantalla(id: string, paso: -1 | 1): Promise<void> {
  await Promise.all(mover(await listarPantallas(), id, paso).map(escribirPantalla));
}

export async function borrarPantalla(id: string): Promise<void> {
  const urls = [...(await versiones(carpetaPantalla(id))).values()];
  if (urls.length) await del(urls);
}
