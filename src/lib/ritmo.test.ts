import { describe, expect, test } from "vitest";
import { COMPASES, MUSICAS, musicaDe, sintetizar } from "./ritmo";

const HZ = 22050;
const volumen = (trozo: Float32Array) => Math.sqrt(trozo.reduce((suma, x) => suma + x * x, 0) / trozo.length);
const bucles = MUSICAS.map((_, i) => sintetizar(HZ, i));

test("hay cuatro músicas distintas", () => {
  expect(MUSICAS).toHaveLength(4);
  expect(new Set(MUSICAS.map((m) => m.pulso)).size).toBe(4);
  expect(new Set(MUSICAS.map((m) => JSON.stringify(m.acordes))).size).toBe(4);
});

test("todas son para bailar: más de 118 pulsos, bombo en cada negra y palmas en todos los compases", () => {
  for (const { pulso, bombos, palmas } of MUSICAS) {
    expect(pulso).toBeGreaterThan(118);
    expect(bombos).toEqual(expect.arrayContaining([0, 2, 4, 6]));
    expect(palmas.every((compas) => compas.length > 0)).toBe(true);
  }
});

test("cambia cada cuatro pantallas, y al acabarse vuelve a la primera", () => {
  expect([0, 1, 4, 5, 8, 9, 13, 16, 17, 21].map(musicaDe)).toEqual([0, 0, 0, 1, 1, 2, 3, 3, 0, 1]);
});

describe.each(MUSICAS.map((m, i) => [i + 1, m.pulso, bucles[i]] as const))("música %i, a %i pulsos", (_, pulso, muestras) => {
  test("dura ocho compases", () => {
    expect(muestras.length).toBe(Math.round(((COMPASES * 4 * 60) / pulso) * HZ));
  });

  test("ni satura ni se queda en nada", () => {
    const pico = muestras.reduce((max, x) => Math.max(max, Math.abs(x)), 0);
    expect(muestras.every(Number.isFinite)).toBe(true);
    expect(pico).toBeGreaterThan(0.3);
    expect(pico).toBeLessThan(0.95);
    expect(Math.abs(muestras.reduce((a, b) => a + b, 0) / muestras.length)).toBeLessThan(0.01);
  });

  test("al repetirse no da un salto", () => {
    let mayor = 0;
    for (let i = 1; i < muestras.length; i++) mayor = Math.max(mayor, Math.abs(muestras[i] - muestras[i - 1]));
    expect(Math.abs(muestras[0] - muestras.at(-1)!)).toBeLessThanOrEqual(mayor);
  });

  test("las notas del final siguen sonando al volver a empezar", () => {
    expect(volumen(muestras.subarray(0, 40))).toBeGreaterThan(0.001);
  });

  test("el volumen es constante de un compás a otro", () => {
    const largo = muestras.length / COMPASES;
    const media = volumen(muestras);
    for (let i = 0; i < COMPASES; i++) {
      const compas = volumen(muestras.subarray(i * largo, (i + 1) * largo));
      expect(compas).toBeGreaterThan(media / 2);
      expect(compas).toBeLessThan(media * 2);
    }
  });

  test("suena igual de fuerte que la primera", () => {
    expect(volumen(muestras) / volumen(bucles[0])).toBeGreaterThan(0.7);
    expect(volumen(muestras) / volumen(bucles[0])).toBeLessThan(1.4);
  });
});

test("siempre suena igual", () => {
  expect(sintetizar(HZ, 0)).toEqual(bucles[0]);
});
