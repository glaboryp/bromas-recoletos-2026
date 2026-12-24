import { readFileSync, writeFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { expect, test } from "vitest";
import type { Cancion } from "./canciones";
import { caracteresSinFuente, crearFundas, LetraNoCabe, letraCabe } from "./funda";

const leer = (ruta: string) => new Uint8Array(readFileSync(ruta));
const recursos = {
  titulo: leer("public/fuentes/titulo.ttf"),
  texto: leer("public/fuentes/texto.ttf"),
  roscon: leer("public/roscon.png"),
  logo: leer("public/logo-impreso.png"),
};
const caratula = leer("src/lib/caratula-prueba.jpg");
const cancion = (cambios: Partial<Cancion> = {}): Cancion => ({
  slug: "siete-alarmas",
  titulo: "¡Siete alarmas de Íñigo!",
  para: "Lucía",
  letra: "Suena la primera, ¿son las seis y media?\nLucía ni pestañea.\n\n«Cinco más», dice — y el año se le queda pequeño…",
  caratulaUrl: "",
  audioUrl: null,
  creadaEn: "",
  ...cambios,
});

test("dos páginas A4 por canción, en orden", async () => {
  const larga = Array.from({ length: 14 }, (_, i) => `Verso primero de la estrofa ${i}\nVerso segundo, algo más largo que el otro\nVerso tercero`).join("\n\n");
  const pdf = await crearFundas(
    [
      { cancion: cancion(), caratula },
      { cancion: cancion({ titulo: "Un título larguísimo que no cabe en una sola línea ni aunque lo intente mucho", letra: larga }), caratula },
    ],
    recursos,
  );
  if (process.env.GUARDAR_PDF) writeFileSync(process.env.GUARDAR_PDF, pdf);
  const paginas = (await PDFDocument.load(pdf)).getPages();
  expect(paginas).toHaveLength(4);
  for (const pagina of paginas) {
    expect(pagina.getWidth()).toBeCloseTo(595.28, 1);
    expect(pagina.getHeight()).toBeCloseTo(841.89, 1);
  }
});

test("si una letra no cabe, dice cuál", async () => {
  const enorme = cancion({ titulo: "Enorme", letra: "verso\n".repeat(1000) });
  await expect(crearFundas([{ cancion: enorme, caratula }], recursos)).rejects.toEqual(new LetraNoCabe("Enorme"));
  expect(await letraCabe(enorme.letra, recursos.texto)).toBe(false);
  expect(await letraCabe("corta", recursos.texto)).toBe(true);
});

test("comprobar una letra larga pero real no congela el formulario", async () => {
  const letra = Array.from({ length: 90 }, (_, i) => (i % 5 === 4 ? "" : `Este es el verso número ${i} y tiene unas cuantas palabras`)).join("\n");
  const inicio = performance.now();
  await letraCabe(letra, recursos.texto);
  expect(performance.now() - inicio).toBeLessThan(1000);
});

test("detecta los caracteres que la fuente no tiene", async () => {
  expect(await caracteresSinFuente("Año ¿qué? «sí»… 💃 ❤️ 💃", recursos.texto)).toEqual(["💃", "❤"]);
  expect(await caracteresSinFuente("1️⃣", recursos.texto)).toEqual(["\u20E3"]);
  expect(await caracteresSinFuente("canción".normalize("NFD"), recursos.texto)).toEqual([]);
});

test("un emoji en el título o la letra no rompe el PDF", async () => {
  const pdf = await crearFundas([{ cancion: cancion({ titulo: "Baila 💃", letra: "💃\nHola" }), caratula }], recursos);
  expect(pdf.length).toBeGreaterThan(1000);
});
