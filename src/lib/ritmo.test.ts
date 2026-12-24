import { expect, test } from "vitest";
import { COMPASES, PULSO, sintetizar } from "./ritmo";

const HZ = 22050;
const muestras = sintetizar(HZ);
const volumen = (trozo: Float32Array) => Math.sqrt(trozo.reduce((suma, x) => suma + x * x, 0) / trozo.length);

test("dura ocho compases exactos", () => {
  expect([COMPASES, PULSO]).toEqual([8, 100]);
  expect(muestras.length).toBe(19.2 * HZ);
});

test("ni satura ni se queda en nada", () => {
  const pico = muestras.reduce((max, x) => Math.max(max, Math.abs(x)), 0);
  expect(muestras.every(Number.isFinite)).toBe(true);
  expect(pico).toBeGreaterThan(0.3);
  expect(pico).toBeLessThan(0.9);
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

test("siempre suena igual", () => {
  expect(sintetizar(HZ)).toEqual(muestras);
});
