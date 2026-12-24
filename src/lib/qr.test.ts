import { expect, test } from "vitest";
import { qrPng } from "./qr";

test("genera un PNG de 1024 px", async () => {
  const png = await qrPng("siete-alarmas");
  expect([...png.slice(1, 4)]).toEqual([80, 78, 71]);
  const vista = new DataView(png.buffer, png.byteOffset);
  expect(Math.abs(vista.getUint32(16) - 1024)).toBeLessThan(40);
});
