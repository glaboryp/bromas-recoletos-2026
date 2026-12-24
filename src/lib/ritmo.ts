export const COMPASES = 8;
export const PULSO = 100;

const NEGRA = 60 / PULSO;
const COMPAS = NEGRA * 4;
// Swung eighth notes: the second one of each pair comes slightly late.
const corchea = (n: number) => (Math.floor(n / 2) + (n % 2 ? 0.56 : 0)) * NEGRA;
const hercios = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

const ACORDES = [
  { bajo: 41, notas: [65, 69, 72, 77] }, // F
  { bajo: 38, notas: [65, 69, 74, 77] }, // Dm
  { bajo: 43, notas: [65, 70, 74, 79] }, // Gm7
  { bajo: 36, notas: [64, 67, 72, 76] }, // C
];
// [eighth note, chord note]
const ARPEGIOS = [
  [[0, 0], [2, 2], [3, 1], [5, 2], [6, 3]],
  [[0, 1], [1, 2], [3, 3], [5, 2], [7, 1]],
];

function ruido() {
  let semilla = 2026;
  return () => {
    semilla = (semilla * 16807) % 2147483647;
    return (semilla / 2147483647) * 2 - 1;
  };
}

export function sintetizar(frecuencia: number): Float32Array<ArrayBuffer> {
  const mezcla = new Float32Array(Math.round(COMPASES * COMPAS * frecuencia));

  // Notes wrap around the end, so the loop has no seam.
  const sumar = (inicio: number, duracion: number, onda: (t: number) => number) => {
    const desde = Math.round(inicio * frecuencia);
    const total = Math.round(duracion * frecuencia);
    for (let i = 0; i < total; i++) {
      const t = i / frecuencia;
      const bordes = Math.min(1, t / 0.004, (duracion - t) / 0.02);
      mezcla[(desde + i) % mezcla.length] += onda(t) * bordes;
    }
  };
  const seno = (hz: number, t: number) => Math.sin(2 * Math.PI * hz * t);

  const marimba = (inicio: number, midi: number) => {
    const hz = hercios(midi);
    sumar(inicio, 0.9, (t) => 0.2 * (seno(hz, t) * Math.exp(-t * 6) + 0.22 * seno(hz * 4, t) * Math.exp(-t * 22)));
  };
  const bajo = (inicio: number, midi: number) => {
    const hz = hercios(midi);
    sumar(inicio, 0.5, (t) => 0.34 * (seno(hz, t) + 0.35 * seno(hz * 2, t)) * Math.exp(-t * 5));
  };
  const bombo = (inicio: number) => sumar(inicio, 0.25, (t) => 0.42 * Math.sin(2 * Math.PI * (48 * t + 2.2 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 14));
  const azar = ruido();
  const pandereta = (inicio: number, fuerza: number, caida: number) => {
    let antes = 0;
    sumar(inicio, 0.2, (t) => {
      const ahora = azar();
      const agudo = ahora - antes;
      antes = ahora;
      return fuerza * agudo * Math.exp(-t * caida);
    });
  };

  for (let c = 0; c < COMPASES; c++) {
    const inicio = c * COMPAS;
    const { bajo: grave, notas } = ACORDES[c % 4];
    for (const [cuando, cual] of ARPEGIOS[c % 2]) marimba(inicio + corchea(cuando), notas[cual]);
    for (const cuando of [0, 3, 4]) bajo(inicio + corchea(cuando), cuando === 3 ? grave + 7 : grave);
    for (const cuando of [0, 4]) bombo(inicio + corchea(cuando));
    for (const cuando of [2, 6]) pandereta(inicio + corchea(cuando), 0.07, 22);
    for (const cuando of [1, 3, 5, 7]) pandereta(inicio + corchea(cuando), 0.03, 45);
  }

  const pico = mezcla.reduce((max, x) => Math.max(max, Math.abs(x)), 0);
  return mezcla.map((x) => (x * 0.7) / pico);
}
