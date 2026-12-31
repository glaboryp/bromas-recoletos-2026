import { expect, test } from "vitest";
import { versoActual, versosDe } from "./karaoke";

const letra = "Uno\nDos\n\n  Tres";

test("las líneas en blanco no son versos", () => {
  expect(versosDe(letra)).toEqual(["Uno", "Dos", "  Tres"]);
  expect(versosDe("")).toEqual([]);
});

test("cada verso sale en su momento y no antes", () => {
  const tiempos = [5, 8.5, 60];
  expect([0, 4.9, 5, 8.5, 59, 300].map((s) => versoActual(tiempos, s))).toEqual([-1, -1, 0, 1, 1, 2]);
});
