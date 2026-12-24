import { expect, test } from "vitest";
import { crearSlug, normalizarLetra, ultimasVersiones, validarDatos } from "./canciones";

const blob = "https://abc.public.blob.vercel-storage.com/archivos/";
const buenos = { titulo: "Siete alarmas", para: "Lucía", letra: "Suena", caratulaUrl: `${blob}a.jpg`, audioUrl: `${blob}a.mp3` };

test("el slug quita tildes y signos", () => {
  expect(crearSlug("¡La Canción de Íñigo!", [])).toBe("la-cancion-de-inigo");
});

test("el slug repetido busca el siguiente número libre", () => {
  expect(crearSlug("Hola", ["hola", "hola-2"])).toBe("hola-3");
});

test("un título sin letras tiene un slug válido", () => {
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

test("la carátula es obligatoria al crear y opcional al editar", () => {
  const sinArchivos = { titulo: "a", para: "b", letra: "c" };
  expect(validarDatos(sinArchivos, true)).toEqual({ ok: false, error: "Falta la carátula." });
  expect(validarDatos(sinArchivos, false).ok).toBe(true);
});

test("junta las tildes sueltas que copian algunos programas", () => {
  const suelta = (t: string) => t.normalize("NFD");
  const resultado = validarDatos({ ...buenos, titulo: suelta("Canción"), para: suelta("Íñigo"), letra: suelta("niña") }, true);
  expect(resultado).toMatchObject({ datos: { titulo: "Canción", para: "Íñigo", letra: "niña" } });
});

test.each([
  ["título vacío", { titulo: "  " }],
  ["destinataria vacía", { para: "" }],
  ["letra vacía", { letra: "\n" }],
  ["título que no es texto", { titulo: 3 }],
  ["título larguísimo", { titulo: "a".repeat(81) }],
  ["carátula de otro sitio", { caratulaUrl: "https://malo.com/x.jpg" }],
  ["host parecido", { caratulaUrl: "https://public.blob.vercel-storage.com.malo.com/x.jpg" }],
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
