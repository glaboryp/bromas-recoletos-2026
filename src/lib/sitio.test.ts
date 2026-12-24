import { expect, test } from "vitest";
import { urlCancion } from "./sitio";

test("la URL de una canción usa siempre el dominio de producción", () => {
  expect(urlCancion("la-de-clara")).toBe("https://bromas-recoletos-2026.vercel.app/canciones/la-de-clara");
});
