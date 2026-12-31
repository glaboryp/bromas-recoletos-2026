import { beforeEach, expect, test, vi } from "vitest";

const HOST = "https://abc.public.blob.vercel-storage.com/";
const { nube, llamadas, fallos, consultas } = vi.hoisted(() => ({
  nube: new Map<string, string>(),
  llamadas: [] as string[],
  fallos: { put: false, del: false },
  consultas: { list: 0 },
}));

vi.mock("@vercel/blob", () => ({
  put: async (pathname: string, cuerpo: string) => {
    if (fallos.put) throw new Error("sin red");
    llamadas.push(`put ${pathname}`);
    nube.set(pathname, cuerpo);
    return { url: HOST + pathname, pathname };
  },
  del: async (urls: string[]) => {
    if (fallos.del) throw new Error("sin red");
    for (const url of urls) {
      llamadas.push(`del ${url.replace(HOST, "")}`);
      nube.delete(url.replace(HOST, ""));
    }
  },
  head: async (url: string) => {
    const pathname = url.replace(HOST, "");
    if (!nube.has(pathname)) throw new Error("no existe");
    return { url, pathname };
  },
  list: async ({ prefix, cursor }: { prefix: string; cursor?: string }) => {
    consultas.list++;
    const todas = [...nube.keys()].filter((p) => p.startsWith(prefix)).sort();
    const i = Number(cursor ?? 0);
    return {
      blobs: todas.slice(i, i + 2).map((pathname) => ({ pathname, url: HOST + pathname })),
      hasMore: i + 2 < todas.length,
      cursor: String(i + 2),
    };
  },
}));

import {
  borrarCancion,
  borrarPantalla,
  crearCancion,
  editarCancion,
  guardarPantalla,
  hayPantallas,
  listarCanciones,
  listarPantallas,
  moverPantalla,
  obtenerCancion,
  obtenerPantalla,
} from "./almacen";
import type { DatosPantalla } from "./pantallas";

const archivo = (nombre: string) => {
  nube.set(`dev/archivos/${nombre}`, "x");
  return `${HOST}dev/archivos/${nombre}`;
};
const datos = (n = "1") => ({
  titulo: "Siete alarmas",
  para: "Lucía",
  letra: "Suena",
  caratulaUrl: archivo(`${n}.jpg`),
  audioUrl: archivo(`${n}.mp3`),
});

beforeEach(() => {
  nube.clear();
  llamadas.length = 0;
  fallos.put = fallos.del = false;
  vi.useFakeTimers({ now: 1000 });
  vi.stubGlobal("fetch", async (url: string) => new Response(nube.get(url.replace(HOST, ""))));
});

test("crear y listar, en orden de creación y con varias páginas de resultados", async () => {
  for (const n of ["1", "2", "3"]) {
    await crearCancion({ ...datos(n), para: `Persona ${4 - Number(n)}` });
    vi.advanceTimersByTime(10);
  }
  expect((await listarCanciones()).map((c) => c.slug)).toEqual(["persona-3", "persona-2", "persona-1"]);
});

test("dos canciones para el mismo nombre no se pisan", async () => {
  await crearCancion(datos("1"));
  expect((await crearCancion(datos("2"))).slug).toBe("lucia-2");
  expect(await listarCanciones()).toHaveLength(2);
});

test("editar conserva slug y fecha aunque cambien el título y el nombre", async () => {
  const antes = await crearCancion(datos());
  vi.advanceTimersByTime(10);
  await editarCancion(antes.slug, { ...datos(), titulo: "Otro", para: "Otra" });
  expect(await obtenerCancion(antes.slug)).toEqual({ ...antes, titulo: "Otro", para: "Otra" });
});

test("editar escribe la versión nueva antes de borrar la anterior y respeta los archivos", async () => {
  const { slug } = await crearCancion(datos());
  llamadas.length = 0;
  vi.advanceTimersByTime(10);
  await editarCancion(slug, datos());
  expect(llamadas).toEqual([`put dev/canciones/${slug}/1010.json`, `del dev/canciones/${slug}/1000.json`]);
});

test("editar con carátula nueva borra solo la antigua", async () => {
  const { slug } = await crearCancion(datos());
  vi.advanceTimersByTime(10);
  await editarCancion(slug, { ...datos(), caratulaUrl: archivo("nueva.jpg") });
  expect([...nube.keys()].filter((p) => p.includes("archivos")).sort()).toEqual(["dev/archivos/1.mp3", "dev/archivos/nueva.jpg"]);
});

test("si falla la escritura no se borra nada", async () => {
  const antes = await crearCancion(datos());
  vi.advanceTimersByTime(10);
  fallos.put = true;
  await expect(editarCancion(antes.slug, { ...datos(), titulo: "Otro" })).rejects.toThrow();
  expect(await obtenerCancion(antes.slug)).toEqual(antes);
});

test("reintentar un guardado que sí llegó no duplica la canción", async () => {
  const datosUna = datos("1");
  const primera = await crearCancion(datosUna);
  vi.advanceTimersByTime(10);
  expect((await crearCancion({ ...datosUna, titulo: "Retocada" })).slug).toBe(primera.slug);
  expect((await listarCanciones()).map((c) => c.titulo)).toEqual(["Retocada"]);
});

test("guardar desde un formulario antiguo no borra el audio ni la carátula que puso otra", async () => {
  const { slug } = await crearCancion({ ...datos(), audioUrl: undefined });
  vi.advanceTimersByTime(10);
  await editarCancion(slug, { titulo: "A", para: "B", letra: "C", caratulaUrl: archivo("otra.jpg"), audioUrl: archivo("otra.mp3") });
  vi.advanceTimersByTime(10);
  await editarCancion(slug, { titulo: "Corregida", para: "B", letra: "C" });
  expect(await obtenerCancion(slug)).toMatchObject({
    titulo: "Corregida",
    caratulaUrl: `${HOST}dev/archivos/otra.jpg`,
    audioUrl: `${HOST}dev/archivos/otra.mp3`,
  });
  expect(nube.has("dev/archivos/otra.mp3")).toBe(true);
});

test("con solo para quién se guarda, y su dirección no cambia al completarla", async () => {
  const { slug } = await crearCancion({ para: "Lucía" });
  vi.advanceTimersByTime(10);
  await crearCancion({ para: "Lucía" });
  expect((await listarCanciones()).map((c) => c.slug)).toEqual(["lucia", "lucia-2"]);
  vi.advanceTimersByTime(10);
  await editarCancion(slug, { ...datos(), audioUrl: undefined });
  expect(await obtenerCancion(slug)).toMatchObject({ slug: "lucia", titulo: "Siete alarmas", audioUrl: null });
  await borrarCancion(slug);
  expect((await listarCanciones()).map((c) => c.slug)).toEqual(["lucia-2"]);
});

test("los tiempos se conservan al corregir la letra y se borran al cambiar el audio", async () => {
  const { slug } = await crearCancion(datos());
  vi.advanceTimersByTime(10);
  nube.set(`dev/canciones/${slug}/1005.json`, JSON.stringify({ ...(await obtenerCancion(slug)), tiempos: [1.5] }));
  await editarCancion(slug, { ...datos(), letra: "Sueña" });
  expect((await obtenerCancion(slug))?.tiempos).toEqual([1.5]);
  vi.advanceTimersByTime(10);
  await editarCancion(slug, { audioUrl: archivo("otro.mp3") });
  expect((await obtenerCancion(slug))?.tiempos).toBeUndefined();
});

test("dos personas pueden completar a la vez campos distintos", async () => {
  const { slug } = await crearCancion({ para: "Lucía" });
  vi.advanceTimersByTime(10);
  await editarCancion(slug, { letra: "Suena" });
  vi.advanceTimersByTime(10);
  await editarCancion(slug, { titulo: "Siete alarmas" });
  expect(await obtenerCancion(slug)).toMatchObject({ titulo: "Siete alarmas", para: "Lucía", letra: "Suena" });
});

test("si falla la limpieza, el cambio queda guardado", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const { slug } = await crearCancion(datos());
  vi.advanceTimersByTime(10);
  fallos.del = true;
  await editarCancion(slug, { ...datos(), titulo: "Otro" });
  expect((await obtenerCancion(slug))?.titulo).toBe("Otro");
});

test("borrar elimina todas las versiones y sus archivos", async () => {
  const { slug } = await crearCancion(datos("1"));
  await crearCancion({ ...datos("2"), para: "Queda" });
  nube.set(`dev/canciones/${slug}/900.json`, "{}");
  await borrarCancion(slug);
  expect([...nube.keys()].sort()).toEqual(["dev/archivos/2.jpg", "dev/archivos/2.mp3", "dev/canciones/queda/1000.json"]);
});

test("rechaza archivos que no están en este almacén", async () => {
  await expect(crearCancion({ ...datos(), audioUrl: `${HOST}dev/archivos/no-esta.mp3` })).rejects.toThrow();
  nube.set("otra-cosa.jpg", "x");
  await expect(crearCancion({ ...datos(), caratulaUrl: `${HOST}otra-cosa.jpg` })).rejects.toThrow();
  expect(await listarCanciones()).toEqual([]);
});

test("un slug desconocido o con caracteres raros no encuentra nada", async () => {
  expect(await obtenerCancion("nada")).toBeNull();
  expect(await obtenerCancion("../archivos")).toBeNull();
});

const ID = ["11111111", "22222222", "33333333"].map((n) => `${n}-0000-4000-8000-000000000000`);
const escena = (frase: string): DatosPantalla => ({ frase, giro: "", remate: "", personas: [], fondo: "verde", dibujo: { tipo: "roscon" } });
const nueva = async (i: number) => {
  vi.advanceTimersByTime(10);
  return guardarPantalla(ID[i], escena(`Pantalla ${i}`), true);
};
const vistas = async () => (await listarPantallas()).map((p) => p.frase);

test("las pantallas nuevas van al final, también después de borrar", async () => {
  await nueva(0);
  await nueva(1);
  expect([...nube.keys()]).toEqual([`dev/wrapped/${ID[0]}/1010.json`, `dev/wrapped/${ID[1]}/1020.json`]);
  await borrarPantalla(ID[0]);
  await nueva(2);
  expect(await vistas()).toEqual(["Pantalla 1", "Pantalla 2"]);
});

test("reintentar una pantalla nueva que sí llegó no la duplica", async () => {
  await nueva(0);
  await nueva(1);
  await nueva(0);
  expect(await vistas()).toEqual(["Pantalla 0", "Pantalla 1"]);
});

test("editar una pantalla conserva su sitio y no toca las demás", async () => {
  await nueva(0);
  await nueva(1);
  llamadas.length = 0;
  vi.advanceTimersByTime(10);
  await guardarPantalla(ID[0], escena("Corregida"), false);
  expect(llamadas).toEqual([`put dev/wrapped/${ID[0]}/1030.json`, `del dev/wrapped/${ID[0]}/1010.json`]);
  expect(await vistas()).toEqual(["Corregida", "Pantalla 1"]);
});

test("editar una pantalla borrada no la resucita", async () => {
  await nueva(0);
  await borrarPantalla(ID[0]);
  llamadas.length = 0;
  expect(await guardarPantalla(ID[0], escena("Tarde"), false)).toBeNull();
  expect(llamadas).toEqual([]);
});

const mover = async (i: number, puesto: number) => {
  vi.advanceTimersByTime(10);
  await moverPantalla(ID[i], puesto);
};

test("mover guarda solo el orden, sin reescribir ninguna pantalla", async () => {
  for (const i of [0, 1, 2]) await nueva(i);
  llamadas.length = consultas.list = 0;
  await mover(2, 1);
  expect(llamadas).toEqual(["put dev/wrapped/orden/1040.json"]);
  expect(consultas.list).toBeLessThanOrEqual(2);
  expect(await vistas()).toEqual(["Pantalla 2", "Pantalla 0", "Pantalla 1"]);
  llamadas.length = 0;
  await mover(2, 2);
  expect(llamadas).toEqual(["put dev/wrapped/orden/1050.json", "del dev/wrapped/orden/1040.json"]);
  expect(await vistas()).toEqual(["Pantalla 0", "Pantalla 2", "Pantalla 1"]);
});

test("mover mientras otra persona edita o borra no deshace su cambio", async () => {
  for (const i of [0, 1, 2]) await nueva(i);
  vi.advanceTimersByTime(10);
  const leer = globalThis.fetch;
  let hecho = false;
  vi.stubGlobal("fetch", async (url: string) => {
    const respuesta = await leer(url);
    if (!hecho) {
      hecho = true;
      nube.set(`dev/wrapped/${ID[0]}/1035.json`, JSON.stringify({ ...escena("Corregida"), id: ID[0], creada: 1010 }));
      nube.delete(`dev/wrapped/${ID[1]}/1020.json`);
    }
    return respuesta;
  });
  await moverPantalla(ID[2], 1);
  expect(await vistas()).toEqual(expect.arrayContaining(["Corregida", "Pantalla 2"]));
  expect(await vistas()).toHaveLength(2);
});

test("con un orden guardado, las nuevas siguen yendo al final y editar conserva el sitio", async () => {
  await nueva(0);
  await nueva(1);
  await mover(1, 1);
  await nueva(2);
  vi.advanceTimersByTime(10);
  await guardarPantalla(ID[0], escena("Corregida"), false);
  expect(await vistas()).toEqual(["Pantalla 1", "Corregida", "Pantalla 2"]);
  await borrarPantalla(ID[1]);
  expect(await vistas()).toEqual(["Corregida", "Pantalla 2"]);
});

test("leer mientras otro guardado borra la versión anterior no falla", async () => {
  await nueva(0);
  await crearCancion({ para: "Lucía" });
  const leer = globalThis.fetch;
  const cambiarAlLeer = (vieja: string, nuevaVersion: string) => {
    vi.stubGlobal("fetch", async (url: string) => {
      if (!nube.has(vieja)) return leer(url);
      nube.set(nuevaVersion, nube.get(vieja)!);
      nube.delete(vieja);
      return new Response(null, { status: 404 });
    });
  };
  cambiarAlLeer(`dev/wrapped/${ID[0]}/1010.json`, `dev/wrapped/${ID[0]}/2000.json`);
  expect(await vistas()).toEqual(["Pantalla 0"]);
  cambiarAlLeer("dev/canciones/lucia/1010.json", "dev/canciones/lucia/2000.json");
  expect(await listarCanciones()).toHaveLength(1);
});

test("mover una pantalla borrada no escribe nada", async () => {
  await nueva(0);
  llamadas.length = 0;
  await mover(1, 1);
  expect(llamadas).toEqual([]);
});

test("guardar una pantalla solo consulta la suya", async () => {
  await nueva(0);
  consultas.list = 0;
  vi.advanceTimersByTime(10);
  await guardarPantalla(ID[0], escena("Corregida"), false);
  expect(consultas.list).toBe(1);
});

test("saber si hay pantallas no las descarga", async () => {
  const leer = vi.fn();
  vi.stubGlobal("fetch", leer);
  expect(await hayPantallas()).toBe(false);
  nube.set("dev/wrapped/orden/1.json", "[]");
  expect(await hayPantallas()).toBe(false);
  nube.set(`dev/wrapped/${ID[0]}/1.json`, "{}");
  expect(await hayPantallas()).toBe(true);
  expect(leer).not.toHaveBeenCalled();
});

test("un identificador que no es un UUID no se lee ni se escribe", async () => {
  expect(await obtenerPantalla("../canciones")).toBeNull();
  expect(await obtenerPantalla("orden")).toBeNull();
  await expect(guardarPantalla("../canciones", escena("x"), true)).rejects.toThrow();
  expect(nube.size).toBe(0);
});

test("canciones y pantallas no se mezclan", async () => {
  await crearCancion({ para: "Lucía" });
  await nueva(0);
  expect((await listarCanciones()).map((c) => c.slug)).toEqual(["lucia"]);
  expect((await listarPantallas()).map((p) => p.id)).toEqual([ID[0]]);
});
