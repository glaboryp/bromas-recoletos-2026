import { expect, test } from "vitest";
import { comprobarAudio } from "./archivos";

const MB = 1024 * 1024;

test.each([
  ["cancion.mp3", "audio/mpeg"],
  ["cancion.MP3", "audio/mp3"],
  ["cancion.m4a", "audio/x-m4a"],
  ["cancion.m4a", "audio/mp4"],
  ["cancion.m4a", ""],
])("acepta %s de tipo «%s»", (name, type) => {
  expect(comprobarAudio({ name, type, size: 20 * MB })).toBeNull();
});

test.each([["nota.opus"], ["cancion.wav"], ["mp3"]])("rechaza %s y dice qué formatos valen", (name) => {
  expect(comprobarAudio({ name, type: "audio/ogg", size: MB })).toBe("El audio tiene que ser MP3 o M4A.");
});

test("rechaza un audio de más de 20 MB", () => {
  expect(comprobarAudio({ name: "a.mp3", type: "", size: 21 * MB })).toBe("El audio no puede pasar de 20 MB.");
});
