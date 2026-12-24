import { expect, test } from "vitest";
import { pantallaDeHash, pasoDeTecla } from "./pasos";

test.each([
  ["", 0],
  ["#1", 0],
  ["#3", 2],
  ["#5", 4],
  ["#99", 4],
  ["#0", 0],
  ["#-2", 0],
  ["#hola", 0],
])("%s lleva a la pantalla %i de cinco", (hash, indice) => {
  expect(pantallaDeHash(hash, 5)).toBe(indice);
});

test.each([
  ["ArrowRight", 1],
  ["ArrowDown", 1],
  ["PageDown", 1],
  [" ", 1],
  ["ArrowLeft", -1],
  ["ArrowUp", -1],
  ["PageUp", -1],
  ["a", 0],
  ["Enter", 0],
])("la tecla «%s» mueve %i", (tecla, paso) => {
  expect(pasoDeTecla(tecla)).toBe(paso);
});
