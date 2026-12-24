export const COMPASES = 8;

// Times are eighth notes within the bar; halves are sixteenths.
type Musica = {
  pulso: number;
  // Where the second eighth note of each pair falls: 0.5 is straight, more is swung.
  columpio: number;
  acordes: { bajo: number; notas: number[] }[];
  // One list per bar: [time, chord note]
  arpegios: number[][][];
  // [time, semitones above the chord's bass]
  bajos: number[][];
  bombos: number[];
  // One list per bar.
  palmas: number[][];
  // [time, strength, decay]
  panderetas: number[][];
  // Lead sound: how much of each overtone, from the note itself up, and how fast it dies away.
  timbre: { armonicos: number[]; caida: number };
};

const TODAS = [0, 1, 2, 3, 4, 5, 6, 7];
const acorde = (...cuando: number[]) => cuando.flatMap((t) => [0, 1, 2, 3].map((nota) => [t, nota]));
const shaker = (fuerte: number, flojo: number) => TODAS.flatMap((n) => [[n, n % 2 ? fuerte : flojo, n % 2 ? 24 : 50], [n + 0.5, flojo, 60]]);

export const MUSICAS: Musica[] = [
  {
    // Disco: octave bass and chopped chords.
    pulso: 122,
    columpio: 0.5,
    acordes: [
      { bajo: 41, notas: [69, 72, 76, 81] }, // Fmaj7
      { bajo: 43, notas: [67, 71, 74, 79] }, // G
      { bajo: 40, notas: [67, 71, 74, 76] }, // Em7
      { bajo: 45, notas: [69, 72, 76, 79] }, // Am7
    ],
    arpegios: [acorde(0, 1.5, 3, 5), [...acorde(0, 1.5, 3), [5, 3], [5.5, 2], [6, 3], [7, 1]]],
    bajos: TODAS.map((n) => [n, n % 2 ? 12 : 0]),
    bombos: [0, 2, 4, 6],
    palmas: [[2, 6], [2, 6, 7.5]],
    panderetas: shaker(0.13, 0.03),
    timbre: { armonicos: [1, 0.5, 0.3, 0.2], caida: 11 },
  },
  {
    // Latin piano over a clave.
    pulso: 126,
    columpio: 0.5,
    acordes: [
      { bajo: 36, notas: [64, 67, 72, 76] }, // C
      { bajo: 41, notas: [65, 69, 72, 77] }, // F
      { bajo: 43, notas: [65, 71, 74, 79] }, // G7
      { bajo: 41, notas: [65, 69, 72, 77] }, // F
    ],
    arpegios: [
      [[0, 0], [0, 3], [1, 1], [1.5, 2], [2.5, 0], [2.5, 3], [3.5, 1], [4, 2], [5, 0], [5, 3], [6, 1], [6.5, 2], [7.5, 0], [7.5, 3]],
      [[1, 1], [1, 3], [2, 2], [3, 0], [3, 3], [4, 1], [4.5, 2], [5.5, 0], [5.5, 3], [6.5, 1], [7, 2], [7, 3]],
    ],
    bajos: [[0, 0], [1.5, 7], [3, 12], [4, 0], [5.5, 7], [7, 12]],
    bombos: [0, 2, 4, 6],
    palmas: [[0, 1.5, 3], [2, 4]],
    panderetas: shaker(0.09, 0.05),
    timbre: { armonicos: [1, 0.6, 0.15, 0.25], caida: 8 },
  },
  {
    // Synth pop: hollow sixteenth-note arpeggios.
    pulso: 130,
    columpio: 0.5,
    acordes: [
      { bajo: 45, notas: [69, 72, 76, 81] }, // Am
      { bajo: 41, notas: [69, 72, 77, 81] }, // F
      { bajo: 36, notas: [67, 72, 76, 79] }, // C
      { bajo: 43, notas: [67, 71, 74, 79] }, // G
    ],
    arpegios: [
      [[0, 3], [0.5, 2], [1, 1], [1.5, 3], [2, 2], [2.5, 1], [3, 3], [4, 3], [4.5, 2], [5, 1], [5.5, 3], [6, 2], [7, 3]],
      [[0, 0], [0.5, 1], [1, 2], [1.5, 3], [2.5, 3], [3, 2], [4, 0], [4.5, 1], [5, 2], [5.5, 3], [6, 3], [6.5, 2], [7, 1], [7.5, 2]],
    ],
    bajos: [[0, 0], [1, 0], [1.5, 0], [2.5, 0], [3, 12], [4, 0], [5, 0], [5.5, 0], [6.5, 7], [7, 12]],
    bombos: [0, 2, 4, 6],
    palmas: [[2, 6], [2, 6], [2, 6], [2, 5.5, 6, 7, 7.5]],
    panderetas: shaker(0.12, 0.025),
    timbre: { armonicos: [1, 0, 0.45, 0, 0.25], caida: 9 },
  },
  {
    // Electro swing: walking bass and off-beat chops.
    pulso: 134,
    columpio: 0.64,
    acordes: [
      { bajo: 45, notas: [64, 69, 72, 76] }, // Am
      { bajo: 38, notas: [65, 69, 74, 77] }, // Dm
      { bajo: 40, notas: [64, 68, 74, 76] }, // E7
      { bajo: 45, notas: [64, 69, 72, 76] }, // Am
    ],
    arpegios: [
      [...acorde(1, 5), [2, 3], [3, 2], [4, 3], [6, 1], [7, 2]],
      [...acorde(1, 5), [2, 1], [3, 3], [6, 3], [7, 3]],
    ],
    bajos: [[0, 0], [2, 7], [4, 12], [6, 7], [7, 5]],
    bombos: [0, 2, 4, 6],
    palmas: [[2, 6], [2, 6, 7]],
    panderetas: [[1, 0.06, 40], [2, 0.12, 20], [3, 0.08, 35], [5, 0.06, 40], [6, 0.12, 20], [7, 0.08, 35]],
    timbre: { armonicos: [1, 0.35, 0.4, 0.1], caida: 12 },
  },
];

const PANTALLAS_POR_MUSICA = 4;
export const musicaDe = (pantalla: number) => Math.floor(Math.max(pantalla - 1, 0) / PANTALLAS_POR_MUSICA) % MUSICAS.length;

const hercios = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function ruido() {
  let semilla = 2026;
  return () => {
    semilla = (semilla * 16807) % 2147483647;
    return (semilla / 2147483647) * 2 - 1;
  };
}

export function sintetizar(frecuencia: number, cual: number): Float32Array<ArrayBuffer> {
  const { pulso, columpio, acordes, arpegios, bajos, bombos, palmas, panderetas, timbre } = MUSICAS[cual];
  const NEGRA = 60 / pulso;
  const COMPAS = NEGRA * 4;
  const corchea = (n: number) => {
    const resto = n % 2;
    return ((n - resto) / 2 + (resto < 1 ? resto * columpio : columpio + (resto - 1) * (1 - columpio))) * NEGRA;
  };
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

  const melodia = (inicio: number, midi: number) => {
    const hz = hercios(midi);
    sumar(inicio, 0.4, (t) => 0.13 * timbre.armonicos.reduce((suma, cuanto, i) => (cuanto ? suma + cuanto * seno(hz * (i + 1), t) * Math.exp(-t * i * 6) : suma), 0) * Math.exp(-t * timbre.caida));
  };
  const bajo = (inicio: number, midi: number) => {
    const hz = hercios(midi);
    sumar(inicio, 0.3, (t) => 0.24 * (seno(hz, t) + 0.5 * seno(hz * 2, t) + 0.25 * seno(hz * 3, t)) * Math.exp(-t * 8));
  };
  const bombo = (inicio: number) => sumar(inicio, 0.25, (t) => 0.62 * Math.sin(2 * Math.PI * (50 * t + 2.4 * (1 - Math.exp(-t * 34)))) * Math.exp(-t * 13));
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

  // Three quick bursts, like several hands that never land together.
  const palmada = (inicio: number) => {
    for (const [retraso, fuerza, caida] of [[0, 0.2, 160], [0.011, 0.2, 160], [0.022, 0.3, 26]]) pandereta(inicio + retraso, fuerza, caida);
  };

  for (let c = 0; c < COMPASES; c++) {
    const inicio = c * COMPAS;
    const { bajo: grave, notas } = acordes[c % acordes.length];
    for (const [cuando, nota] of arpegios[c % arpegios.length]) melodia(inicio + corchea(cuando), notas[nota]);
    for (const [cuando, salto] of bajos) bajo(inicio + corchea(cuando), grave + salto);
    for (const cuando of bombos) bombo(inicio + corchea(cuando));
    for (const cuando of palmas[c % palmas.length]) palmada(inicio + corchea(cuando));
    for (const [cuando, fuerza, caida] of panderetas) pandereta(inicio + corchea(cuando), fuerza, caida);
  }

  // Same average level for all, so changing from one to another is not a jump in volume.
  const media = Math.sqrt(mezcla.reduce((suma, x) => suma + x * x, 0) / mezcla.length);
  return mezcla.map((x) => (x * 0.09) / media);
}
