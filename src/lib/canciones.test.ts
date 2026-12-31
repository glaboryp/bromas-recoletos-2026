import { expect, test } from "vitest";
import { crearSlug, esImprimible, normalizarLetra, queFalta, ultimasVersiones, validarDatos } from "./canciones";

const blob = "https://abc.public.blob.vercel-storage.com/archivos/";
const buenos = { titulo: "Siete alarmas", para: "Lucía", letra: "Suena", caratulaUrl: `${blob}a.jpg`, audioUrl: `${blob}a.mp3` };

test("el slug quita tildes y signos", () => {
  expect(crearSlug("¡Íñigo Muñoz!", [])).toBe("inigo-munoz");
});

test("el slug repetido busca el siguiente número libre", () => {
  expect(crearSlug("Hola", ["hola", "hola-2"])).toBe("hola-3");
});

test("un nombre sin letras tiene un slug válido", () => {
  expect(crearSlug("💃", [])).toBe("cancion");
});

test("el slug no pasa de 60 caracteres ni acaba en guion", () => {
  const slug = crearSlug(`${"a".repeat(59)} ${"b".repeat(100)}`, []);
  expect(slug).toBe("a".repeat(59));
});

test("la letra pegada de otros programas se limpia sin perder las estrofas", () => {
  expect(normalizarLetra("\n uno  \r\n\r\n\r\n\r\ndos\n\n")).toBe(" uno\n\ndos");
});

test("acepta una canción completa y una sin audio", () => {
  expect(validarDatos(buenos, true)).toEqual({ ok: true, datos: buenos });
  expect(validarDatos({ ...buenos, audioUrl: undefined }, true).ok).toBe(true);
});

test("acepta los tiempos de la letra", () => {
  expect(validarDatos({ tiempos: [0, 1.5, 1.5] }, false)).toEqual({ ok: true, datos: { tiempos: [0, 1.5, 1.5] } });
});

test("para crear basta con para quién", () => {
  expect(validarDatos({ para: "Lucía" }, true)).toEqual({ ok: true, datos: { titulo: "", para: "Lucía", letra: "" } });
  expect(validarDatos({ titulo: "a", letra: "b" }, true)).toEqual({ ok: false, error: "Falta para quién es la canción." });
});

test("al editar, lo que no llega se distingue de lo que se vacía", () => {
  expect(validarDatos({ titulo: "" }, false)).toEqual({ ok: true, datos: { titulo: "" } });
  expect(validarDatos({ para: " " }, false).ok).toBe(false);
});

test("dice qué falta y solo se imprime con título, carátula y letra", () => {
  const cancion = { ...buenos, slug: "a", creadaEn: "" };
  const vacia = { ...cancion, titulo: "", letra: "", caratulaUrl: null, audioUrl: null };
  expect(queFalta(cancion)).toEqual([]);
  expect(queFalta(vacia)).toEqual(["título", "carátula", "letra", "audio"]);
  expect(esImprimible({ ...cancion, audioUrl: null })).toBe(true);
  expect(esImprimible({ ...cancion, letra: "" })).toBe(false);
});

test("junta las tildes sueltas que copian algunos programas", () => {
  const suelta = (t: string) => t.normalize("NFD");
  const resultado = validarDatos({ ...buenos, titulo: suelta("Canción"), para: suelta("Íñigo"), letra: suelta("niña") }, true);
  expect(resultado).toMatchObject({ datos: { titulo: "Canción", para: "Íñigo", letra: "niña" } });
});

test.each([
  ["destinataria vacía", { para: "" }],
  ["título larguísimo", { titulo: "a".repeat(81) }],
  ["carátula de otro sitio", { caratulaUrl: "https://malo.com/x.jpg" }],
  ["host parecido", { caratulaUrl: "https://public.blob.vercel-storage.com.malo.com/x.jpg" }],
  ["tiempos desordenados", { tiempos: [3, 1] }],
  ["tiempos que no son números", { tiempos: ["1"] }],
  ["audio que no es URL", { audioUrl: "javascript:alert(1)" }],
])("rechaza %s", (_, cambio) => {
  expect(validarDatos({ ...buenos, ...cambio }, true).ok).toBe(false);
});

test("rechaza lo que no es un objeto", () => {
  expect(validarDatos(null, true).ok).toBe(false);
});

test("se queda con la versión más reciente de cada canción", () => {
  expect(
    ultimasVersiones(["canciones/a/9.json", "canciones/a/30.json", "canciones/a/10.json", "dev/canciones/b/1.json"]),
  ).toEqual({
    vigentes: { a: "canciones/a/30.json", b: "dev/canciones/b/1.json" },
    obsoletas: ["canciones/a/9.json", "canciones/a/10.json"],
  });
});
