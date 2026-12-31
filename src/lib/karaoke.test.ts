import { expect, test } from "vitest";
import { escribirTiempos, leerTiempos, versoActual, versosDe } from "./karaoke";

const letra = "Uno\nDos\n\n  Tres";

test("las líneas en blanco no son versos", () => {
  expect(versosDe(letra)).toEqual(["Uno", "Dos", "  Tres"]);
  expect(versosDe("")).toEqual([]);
});

test("cada verso sale en su momento y no antes", () => {
  const tiempos = [5, 8.5, 60];
  expect([0, 4.9, 5, 8.5, 59, 300].map((s) => versoActual(tiempos, s))).toEqual([-1, -1, 0, 1, 1, 2]);
});

test("los tiempos se escriben junto a su verso y se leen igual", () => {
  const tiempos = [5, 59.9, 125.4];
  expect(escribirTiempos(tiempos, letra)).toBe("0:05,0 Uno\n0:59,9 Dos\n2:05,4   Tres");
  expect(leerTiempos(escribirTiempos(tiempos, letra), letra)).toEqual({ ok: true, tiempos });
});

test("el redondeo no escribe sesenta segundos", () => {
  expect(escribirTiempos([59.97], "Uno")).toBe("1:00,0 Uno");
});

test("vacío quita el karaoke", () => {
  expect(leerTiempos(" \n", letra)).toEqual({ ok: true, tiempos: [] });
});

test.each([
  ["falta uno", "0:01\n0:02", "Hay 2 tiempos y 3 versos"],
  ["desorden", "0:05\n0:02\n0:09", "va antes que la anterior"],
  ["sin momento", "0:05\nDos\n0:09", "no empieza por un momento"],
  ["segundos imposibles", "0:05\n0:75\n0:99", "no empieza por un momento"],
])("explica el error: %s", (_, texto, error) => {
  expect(leerTiempos(texto, letra)).toEqual({ ok: false, error: expect.stringContaining(error) });
});
