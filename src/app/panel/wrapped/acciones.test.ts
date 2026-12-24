import { beforeEach, expect, test, vi } from "vitest";
import type { DatosPantalla } from "@/lib/pantallas";

const m = vi.hoisted(() => ({
  haySesion: vi.fn(),
  guardarPantalla: vi.fn(),
  moverPantalla: vi.fn(),
  borrarPantalla: vi.fn(),
  revalidatePath: vi.fn(),
}));
vi.mock("@/lib/sesion", () => ({ haySesion: m.haySesion }));
vi.mock("@/lib/almacen", () => ({ guardarPantalla: m.guardarPantalla, moverPantalla: m.moverPantalla, borrarPantalla: m.borrarPantalla }));
vi.mock("next/cache", () => ({ revalidatePath: m.revalidatePath }));

import { borrarDeWrapped, guardarEnWrapped, moverEnWrapped } from "./acciones";

const ID = "11111111-0000-4000-8000-000000000000";
const datos: DatosPantalla = { frase: "Lucía lee", giro: "", remate: "", personas: ["lucia"], fondo: "verde", dibujo: { tipo: "punto" } };

beforeEach(() => {
  vi.resetAllMocks();
  m.haySesion.mockResolvedValue(true);
  m.guardarPantalla.mockResolvedValue({ ...datos, id: ID, creada: 1 });
});

test("sin sesión no se guarda, ni se mueve, ni se borra", async () => {
  m.haySesion.mockResolvedValue(false);
  const caducada = { ok: false, error: "La sesión ha caducado. Entra de nuevo en otra pestaña y vuelve a guardar." };
  expect(await guardarEnWrapped(ID, datos, true)).toEqual(caducada);
  expect(await moverEnWrapped(ID, 1)).toEqual(caducada);
  expect(await borrarDeWrapped(ID)).toEqual(caducada);
  for (const f of [m.guardarPantalla, m.moverPantalla, m.borrarPantalla]) expect(f).not.toHaveBeenCalled();
});

test("los datos no válidos no llegan al almacén", async () => {
  expect(await guardarEnWrapped(ID, { ...datos, frase: "" }, true)).toEqual({ ok: false, error: "Falta la frase." });
  expect(m.guardarPantalla).not.toHaveBeenCalled();
});

test("guardar y borrar renuevan la portada y el Wrapped; mover, solo el Wrapped", async () => {
  expect(await guardarEnWrapped(ID, datos, true)).toEqual({ ok: true });
  expect(await moverEnWrapped(ID, 3)).toEqual({ ok: true });
  expect(await borrarDeWrapped(ID)).toEqual({ ok: true });
  expect(m.guardarPantalla).toHaveBeenCalledWith(ID, datos, true);
  expect(m.moverPantalla).toHaveBeenCalledWith(ID, 3);
  expect(m.borrarPantalla).toHaveBeenCalledWith(ID);
  const renovadas = [["/"], ["/wrapped"]];
  expect(m.revalidatePath.mock.calls).toEqual([...renovadas, ["/wrapped"], ...renovadas]);
});

test.each([0, -1, 1.5, NaN, "2"])("mover no admite %s como puesto", async (puesto) => {
  expect((await moverEnWrapped(ID, puesto as number)).ok).toBe(false);
  expect(m.moverPantalla).not.toHaveBeenCalled();
});

test("si alguien la ha borrado, lo dice", async () => {
  m.guardarPantalla.mockResolvedValue(null);
  expect(await guardarEnWrapped(ID, datos, false)).toEqual({
    ok: false,
    error: "Esta pantalla ya no existe: alguien la ha borrado. Copia el texto y añade una nueva.",
  });
});

test("un fallo del almacén se cuenta con palabras", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  for (const f of [m.guardarPantalla, m.moverPantalla, m.borrarPantalla]) f.mockRejectedValue(new Error("ECONNRESET"));
  const fallo = { ok: false, error: "No se ha podido guardar el cambio. Prueba otra vez en un momento." };
  expect(await guardarEnWrapped(ID, datos, true)).toEqual(fallo);
  expect(await moverEnWrapped(ID, 1)).toEqual(fallo);
  expect(await borrarDeWrapped(ID)).toEqual(fallo);
});
