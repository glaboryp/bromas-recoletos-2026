import { expect, test } from "vitest";
import type { Cancion } from "./canciones";
import { colocar, coloresBufanda, coloresFunda, escalaTitular, type Fondo, FONDOS, ordenar, type Pantalla, quienFalta, SIN_DATOS, validarPantalla } from "./pantallas";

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
const pantalla = (id: string, creada: number, personas: string[] = []) => ({ ...buena, id, creada, personas }) as Pantalla;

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

test("acepta todos los dibujos y una pantalla de grupo sin protagonista", () => {
  for (const dibujo of [
    { tipo: "monton", icono: "luna", cantidad: 1 },
    { tipo: "bufandas", filas: [fila, fila] },
    { tipo: "discos", discos: [disco, disco, disco] },
    ...SIN_DATOS.map((tipo) => ({ tipo })),
    { tipo: "colchon", noches: 100 },
    { tipo: "libros", cantidad: 100 },
    { tipo: "contador", hasta: 999999, unidad: "horas" },
    { tipo: "contador", hasta: 1, unidad: "" },
    { tipo: "tele", rotulo: "Lucía Íñiguez" },
    { tipo: "acreditacion", nombre: "Lucía", cantidad: 23 },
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
  ["dibujo heredado de Object", { dibujo: { tipo: "toString" } }],
  ["contador con unidad larga", { dibujo: { tipo: "contador", hasta: 3, unidad: "a".repeat(21) } }],
  ["tele sin rótulo", { dibujo: { tipo: "tele", rotulo: " " } }],
  ["tele con rótulo largo", { dibujo: { tipo: "tele", rotulo: "a".repeat(21) } }],
  ["acreditación sin nombre", { dibujo: { tipo: "acreditacion", nombre: " ", cantidad: 3 } }],
  ["acreditación con nombre largo", { dibujo: { tipo: "acreditacion", nombre: "a".repeat(21), cantidad: 3 } }],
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
  expect(conDibujo({ tipo: "libros", cantidad: n })).toEqual({ ok: false, error: `Los libros tienen ${pega}` });
  expect(conDibujo({ tipo: "acreditacion", nombre: "Lucía", cantidad: n })).toEqual({ ok: false, error: `Las bajas tienen ${pega}` });
});

test.each([0, 1000000, 3.5, NaN, "94"])("no acepta %s como cifra del contador", (hasta) => {
  expect(conDibujo({ tipo: "contador", hasta, unidad: "" })).toEqual({ ok: false, error: "La cifra tiene que ser un número entero del 1 al 999999, sin puntos ni comas." });
});

const ids = (pantallas: Pantalla[]) => pantallas.map((p) => p.id);

test("ordena según la lista guardada; las que no están van al final, por antigüedad", () => {
  const cuatro = [pantalla("a", 4), pantalla("b", 3), pantalla("c", 1), pantalla("d", 3)];
  expect(ids(ordenar(cuatro, ["borrada", "a", "c"]))).toEqual(["a", "c", "b", "d"]);
  expect(ids(ordenar(cuatro, []))).toEqual(["c", "b", "d", "a"]);
});

test.each([
  ["c", 1, "cabd"],
  ["a", 3, "bcad"],
  ["b", 2, "abcd"],
  ["a", 99, "bcda"],
])("colocar %s en el puesto %i", (id, puesto, esperado) => {
  const cuatro = ["a", "b", "c", "d"].map((x, i) => pantalla(x, i));
  expect(ids(colocar(cuatro, id, puesto)).join("")).toBe(esperado);
});

test("colocar una que ya no existe no cambia nada", () => {
  const dos = [pantalla("a", 1), pantalla("b", 2)];
  expect(colocar(dos, "z", 1)).toEqual(dos);
});

test.each([
  ["Lucía ha leído 94 libros", "", 1],
  ["a ".repeat(26), "", 0.8],
  ["a ".repeat(45), "b", 0.62],
  ["Lucía", "guitarrista", 1],
  ["Lucía", "guitarristas", 0.8],
  ["constantinopla", "", 0.8],
  ["reconocimientos", "", 0.62],
  ["desafortunadamente", "", 0.62],
  ["extraordinariamente", "", 0.42],
  ["a ".repeat(45), "guitarristas", 0.62],
])("el titular «%s» «%s» va a escala %f", (frase, giro, escala) => {
  expect(escalaTitular(frase, giro)).toBe(escala);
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

test.each(Object.keys(FONDOS) as Fondo[])("sobre %s se ven las tres fundas, y el icono sobre cada una", (nombre) => {
  const fundas = coloresFunda(nombre);
  expect(new Set(fundas.map((f) => f.funda)).size).toBe(3);
  for (const { funda, icono } of fundas) {
    expect(contraste(funda, FONDOS[nombre].fondo)).toBeGreaterThanOrEqual(1.25);
    expect(contraste(funda, icono)).toBeGreaterThanOrEqual(2.5);
  }
});
