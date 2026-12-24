import { expect, test } from "vitest";
import { ajustarLetra, partirLineas } from "./letra";

const medir = (t: string, pt: number) => t.length * pt * 0.5;
const caja = { ancho: 500, alto: 280 };
const estrofas = (n: number) => Array.from({ length: n }, (_, i) => `verso uno ${i}\nverso dos ${i}\nverso tres ${i}`).join("\n\n");
const palabras = (t: string) => t.split(/\s+/).filter(Boolean);

test("parte por palabras sin pasarse del ancho", () => {
  expect(partirLineas("uno dos tres", 40, 10, medir)).toEqual(["uno dos", "tres"]);
});

test("una palabra que no cabe devuelve null", () => {
  expect(partirLineas("supercalifragilístico", 40, 10, medir)).toBeNull();
});

test("una letra corta va a 12 pt y en una columna", () => {
  expect(ajustarLetra("uno\ndos", caja, medir)).toEqual({ pt: 12, columnas: [["uno", "dos"]] });
});

test("prefiere más columnas antes que letra más pequeña", () => {
  const ajuste = ajustarLetra(estrofas(7), caja, medir)!;
  expect(ajuste.pt).toBe(12);
  expect(ajuste.columnas).toHaveLength(2);
});

test("una letra larga encoge, sin bajar de 7 pt ni pasar de 3 columnas", () => {
  const ajuste = ajustarLetra(estrofas(18), caja, medir)!;
  expect(ajuste.pt).toBeLessThan(12);
  expect(ajuste.pt).toBeGreaterThanOrEqual(7);
  expect(ajuste.columnas.length).toBeLessThanOrEqual(3);
});

test("una letra enorme no cabe", () => {
  expect(ajustarLetra(estrofas(200), caja, medir)).toBeNull();
});

test.each([1, 5, 7, 9, 12, 18])("con %i estrofas no se pierde nada, cabe y ninguna columna empieza vacía", (n) => {
  const letra = estrofas(n);
  const { pt, columnas } = ajustarLetra(letra, caja, medir)!;
  expect(palabras(columnas.flat().join("\n"))).toEqual(palabras(letra));
  for (const columna of columnas) {
    expect(columna[0]).not.toBe("");
    expect(columna.length * pt * 1.3).toBeLessThanOrEqual(caja.alto);
  }
});
