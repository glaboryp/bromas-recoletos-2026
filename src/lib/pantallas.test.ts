import { expect, test } from "vitest";
import type { Cancion } from "./canciones";
import { coloresBufanda, type Fondo, FONDOS, mover, ordenar, type Pantalla, quienFalta, validarPantalla } from "./pantallas";

const buena = {
  frase: "Lucía ha leído 94 libros",
  giro: "",
  remate: "",
  personas: ["lucia"],
  fondo: "verde",
  dibujo: { tipo: "monton", icono: "libro", cantidad: 94 },
};
const conDibujo = (dibujo: unknown) => validarPantalla({ ...buena, dibujo });
const fila = { nombre: "Lucía", cifra: "1.312 h" };
const disco = { icono: "pez", nombre: "El pescadero" };
const pantalla = (id: string, orden: number, personas: string[] = []) => ({ ...buena, id, orden, personas }) as Pantalla;

test("acepta una pantalla completa y la devuelve igual", () => {
  expect(validarPantalla(buena)).toEqual({ ok: true, datos: buena });
});

test("limpia los textos", () => {
  const sucia = { ...buena, frase: "  Íñigo canta ".normalize("NFD"), dibujo: { tipo: "discos", discos: [disco, disco, { ...disco, nombre: " Año ".normalize("NFD") }] } };
  expect(validarPantalla(sucia)).toMatchObject({ datos: { frase: "Íñigo canta", dibujo: { discos: [disco, disco, { nombre: "Año" }] } } });
});

test("se queda solo con los campos conocidos", () => {
  const resultado = validarPantalla({ ...buena, otro: 1, dibujo: { tipo: "punto", cantidad: 3 } });
  expect(resultado).toEqual({ ok: true, datos: { ...buena, dibujo: { tipo: "punto" } } });
});

test("acepta los seis dibujos y una pantalla de grupo sin protagonista", () => {
  for (const dibujo of [
    { tipo: "roscon" },
    { tipo: "monton", icono: "luna", cantidad: 1 },
    { tipo: "bufandas", filas: [fila, fila] },
    { tipo: "discos", discos: [disco, disco, disco] },
    { tipo: "punto" },
    { tipo: "colchon", noches: 100 },
  ])
    expect(conDibujo(dibujo)).toMatchObject({ ok: true, datos: { dibujo } });
  expect(validarPantalla({ ...buena, personas: [] }).ok).toBe(true);
});

test.each([
  ["frase vacía", { frase: "  " }],
  ["frase larga", { frase: "a".repeat(91) }],
  ["giro largo", { giro: "a".repeat(61) }],
  ["remate largo", { remate: "a".repeat(111) }],
  ["fondo desconocido", { fondo: "rosa" }],
  ["fondo heredado de Object", { fondo: "toString" }],
  ["personas que no es una lista", { personas: "lucia" }],
  ["personas que no son textos", { personas: [3] }],
  ["sin dibujo", { dibujo: undefined }],
  ["dibujo desconocido", { dibujo: { tipo: "otro" } }],
  ["icono desconocido", { dibujo: { tipo: "monton", icono: "gato", cantidad: 3 } }],
  ["una sola bufanda", { dibujo: { tipo: "bufandas", filas: [fila] } }],
  ["seis bufandas", { dibujo: { tipo: "bufandas", filas: Array(6).fill(fila) } }],
  ["bufanda sin nombre", { dibujo: { tipo: "bufandas", filas: [fila, { ...fila, nombre: "" }] } }],
  ["bufanda con nombre largo", { dibujo: { tipo: "bufandas", filas: [fila, { ...fila, nombre: "a".repeat(21) }] } }],
  ["bufanda con cifra larga", { dibujo: { tipo: "bufandas", filas: [fila, { ...fila, cifra: "1".repeat(13) }] } }],
  ["dos discos", { dibujo: { tipo: "discos", discos: [disco, disco] } }],
  ["disco sin nombre", { dibujo: { tipo: "discos", discos: [disco, disco, { ...disco, nombre: "" }] } }],
])("rechaza %s", (_, cambio) => {
  expect(validarPantalla({ ...buena, ...cambio }).ok).toBe(false);
});

test("rechaza lo que no es un objeto", () => {
  expect(validarPantalla(null)).toEqual({ ok: false, error: "Falta la frase." });
});

test.each([0, 101, 3.5, NaN, "94"])("no acepta %s como cantidad ni como noches", (n) => {
  const pega = "que ser un número entero del 1 al 100, sin puntos ni comas.";
  expect(conDibujo({ tipo: "monton", icono: "luna", cantidad: n })).toEqual({ ok: false, error: `La cantidad tiene ${pega}` });
  expect(conDibujo({ tipo: "colchon", noches: n })).toEqual({ ok: false, error: `Las noches tienen ${pega}` });
});

test("ordena por número y, si empatan, por identificador", () => {
  expect(ordenar([pantalla("b", 2), pantalla("c", 1), pantalla("a", 2)]).map((p) => p.id)).toEqual(["c", "a", "b"]);
});

const aplicar = (antes: Pantalla[], cambios: Pantalla[]) => ordenar(antes.map((p) => cambios.find((c) => c.id === p.id) ?? p));

test("mover intercambia dos vecinas y no toca las demás", () => {
  const tres = [pantalla("a", 1), pantalla("b", 2), pantalla("c", 5)];
  const cambios = mover(tres, "c", -1);
  expect(cambios.map((p) => [p.id, p.orden]).sort()).toEqual([["b", 5], ["c", 2]]);
  expect(aplicar(tres, cambios).map((p) => p.id)).toEqual(["a", "c", "b"]);
});

test("en los extremos o con un identificador desconocido no se mueve nada", () => {
  const dos = [pantalla("a", 1), pantalla("b", 2)];
  expect(mover(dos, "a", -1)).toEqual([]);
  expect(mover(dos, "b", 1)).toEqual([]);
  expect(mover(dos, "z", 1)).toEqual([]);
});

test("mover deshace los empates", () => {
  const empate = [pantalla("a", 1), pantalla("b", 1), pantalla("c", 2)];
  const despues = aplicar(empate, mover(empate, "a", 1));
  expect(despues.map((p) => p.id)).toEqual(["b", "a", "c"]);
  expect(new Set(despues.map((p) => p.orden)).size).toBe(3);
});

test("dice quién falta e ignora a quien ya no tiene canción", () => {
  const canciones = [{ slug: "lucia", para: "Lucía" }, { slug: "inigo", para: "Íñigo" }] as Cancion[];
  expect(quienFalta(canciones, [pantalla("a", 1, ["lucia", "borrada"])])).toEqual(["Íñigo"]);
  expect(quienFalta(canciones, [])).toEqual(["Lucía", "Íñigo"]);
});

const luz = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a: string, b: string) => (Math.max(luz(a), luz(b)) + 0.05) / (Math.min(luz(a), luz(b)) + 0.05);

test.each(Object.keys(FONDOS) as Fondo[])("sobre %s se lee el texto y se distinguen los dibujos", (nombre) => {
  const { fondo, texto, acento } = FONDOS[nombre];
  expect(contraste(fondo, texto)).toBeGreaterThanOrEqual(4.5);
  expect(contraste(fondo, acento)).toBeGreaterThanOrEqual(3);
  const bufandas = coloresBufanda(nombre);
  expect(new Set(bufandas.map((b) => b.fondo)).size).toBe(5);
  for (const b of bufandas) {
    expect(contraste(b.fondo, b.texto)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(b.fondo, fondo)).toBeGreaterThanOrEqual(1.25);
  }
});

test("sobre guinda la primera bufanda es blanca", () => {
  expect(coloresBufanda("guinda")[0].fondo).toBe("#ffffff");
});
