import { beforeEach, expect, test, vi } from "vitest";

const m = vi.hoisted(() => ({
  haySesion: vi.fn(),
  crearCancion: vi.fn(),
  editarCancion: vi.fn(),
  borrarCancion: vi.fn(),
  revalidatePath: vi.fn(),
}));
vi.mock("@/lib/sesion", () => ({ haySesion: m.haySesion, entrar: vi.fn(), salir: vi.fn() }));
vi.mock("@/lib/almacen", () => ({ crearCancion: m.crearCancion, editarCancion: m.editarCancion, borrarCancion: m.borrarCancion }));
vi.mock("next/cache", () => ({ revalidatePath: m.revalidatePath }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

import { borrar, guardar } from "./acciones";

const blob = "https://abc.public.blob.vercel-storage.com/archivos/";
const datos = { titulo: "Hola", para: "Ana", letra: "La", caratulaUrl: `${blob}a.jpg` };
const caducada = { ok: false, error: "La sesión ha caducado. Entra de nuevo en otra pestaña y vuelve a guardar." };

beforeEach(() => {
  vi.resetAllMocks();
  m.haySesion.mockResolvedValue(true);
});

test("sin sesión no guarda ni borra", async () => {
  m.haySesion.mockResolvedValue(false);
  expect(await guardar(null, datos)).toEqual(caducada);
  expect(await guardar("hola", datos)).toEqual(caducada);
  expect(await borrar("hola")).toEqual(caducada);
  expect(m.crearCancion).not.toHaveBeenCalled();
  expect(m.editarCancion).not.toHaveBeenCalled();
  expect(m.borrarCancion).not.toHaveBeenCalled();
});

test("los datos no válidos no llegan al almacén", async () => {
  expect(await guardar(null, { ...datos, para: "" })).toEqual({ ok: false, error: "Falta para quién es la canción." });
  expect(m.crearCancion).not.toHaveBeenCalled();
});

test("crea, edita y borra, y renueva solo la portada y esa canción", async () => {
  m.crearCancion.mockResolvedValue({ slug: "hola" });
  m.editarCancion.mockResolvedValue({ slug: "hola" });
  expect(await guardar(null, datos)).toEqual({ ok: true, slug: "hola" });
  expect(await guardar("hola", datos)).toEqual({ ok: true, slug: "hola" });
  expect(await borrar("hola")).toEqual({ ok: true, slug: "hola" });
  expect(m.editarCancion).toHaveBeenCalledWith("hola", datos);
  const renovadas = [["/"], ["/canciones/hola"]];
  expect(m.revalidatePath.mock.calls).toEqual([...renovadas, ...renovadas, ...renovadas]);
});

test("un fallo del almacén se cuenta con palabras y no se pierde", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  m.crearCancion.mockRejectedValue(new Error("ECONNRESET"));
  expect(await guardar(null, datos)).toEqual({ ok: false, error: "No se ha podido guardar. Prueba otra vez en un momento." });
});
