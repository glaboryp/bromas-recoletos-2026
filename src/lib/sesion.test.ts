import { beforeEach, expect, test, vi } from "vitest";

const { galletas } = vi.hoisted(() => ({ galletas: new Map<string, string>() }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (galletas.has(n) ? { value: galletas.get(n) } : undefined),
    set: (n: string, v: string) => galletas.set(n, v),
    delete: (n: string) => galletas.delete(n),
  }),
}));

import { crearFirma, entrar, firmaValida, haySesion, salir } from "./sesion";

beforeEach(() => {
  galletas.clear();
  vi.stubEnv("PANEL_PASSWORD", "una clave larga");
});

test("acepta una firma vigente", () => {
  expect(firmaValida(crearFirma(2000, "clave"), "clave", 1000)).toBe(true);
});

test.each([
  ["caducada", crearFirma(1000, "clave")],
  ["de otra clave", crearFirma(2000, "otra")],
  ["con la fecha cambiada", crearFirma(2000, "clave").replace("2000", "9000")],
  ["recortada", crearFirma(2000, "clave").slice(0, -2)],
  ["vacía", ""],
  ["ausente", undefined],
])("rechaza una firma %s", (_, cookie) => {
  expect(firmaValida(cookie, "clave", 1000)).toBe(false);
});

test("entrar con la contraseña abre sesión y salir la cierra", async () => {
  expect(await entrar("mala")).toBe(false);
  expect(await haySesion()).toBe(false);
  expect(await entrar("una clave larga")).toBe(true);
  expect(await haySesion()).toBe(true);
  await salir();
  expect(await haySesion()).toBe(false);
});

test("sin contraseña configurada no entra nadie", async () => {
  vi.stubEnv("PANEL_PASSWORD", "");
  galletas.set("panel", crearFirma(Date.now() + 1000, ""));
  expect(await entrar("")).toBe(false);
  expect(await haySesion()).toBe(false);
});
