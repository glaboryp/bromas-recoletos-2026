export const COMPASES = 8;

type Musica = {
  pulso: number;
  // Where the second eighth note of each pair falls: 0.5 is straight, more is swung.
  columpio: number;
  acordes: { bajo: number; notas: number[] }[];
  // [eighth note, chord note]
  arpegios: number[][][];
  // [eighth note, semitones above the chord's bass]
  bajos: number[][];
  bombos: number[];
  // [eighth note, strength, decay]
  panderetas: number[][];
  // Lead sound: the overtone it adds, how much of it, and how fast both die away.
  timbre: { armonico: number; brillo: number; caida: number; caidaBrillo: number };
};

export const MUSICAS: Musica[] = [
  {
    pulso: 100,
    columpio: 0.56,
    acordes: [
      { bajo: 41, notas: [65, 69, 72, 77] }, // F
      { bajo: 38, notas: [65, 69, 74, 77] }, // Dm
      { bajo: 43, notas: [65, 70, 74, 79] }, // Gm7
      { bajo: 36, notas: [64, 67, 72, 76] }, // C
    ],
    arpegios: [
      [[0, 0], [2, 2], [3, 1], [5, 2], [6, 3]],
      [[0, 1], [1, 2], [3, 3], [5, 2], [7, 1]],
    ],
    bajos: [[0, 0], [3, 7], [4, 0]],
    bombos: [0, 4],
    panderetas: [[2, 0.07, 22], [6, 0.07, 22], [1, 0.03, 45], [3, 0.03, 45], [5, 0.03, 45], [7, 0.03, 45]],
    timbre: { armonico: 4, brillo: 0.22, caida: 6, caidaBrillo: 22 },
  },
  {
    // Slow bossa on an electric piano.
    pulso: 88,
    columpio: 0.5,
    acordes: [
      { bajo: 45, notas: [64, 67, 72, 76] }, // Am7
      { bajo: 38, notas: [66, 69, 72, 78] }, // D7
      { bajo: 43, notas: [66, 71, 74, 78] }, // Gmaj7
      { bajo: 36, notas: [64, 67, 71, 76] }, // Cmaj7
    ],
    arpegios: [
      [[0, 0], [0, 2], [3, 1], [3, 3], [6, 0], [6, 2]],
      [[1, 1], [1, 3], [4, 0], [4, 2], [7, 2]],
    ],
    bajos: [[0, 0], [3, 0], [4, 7], [7, 7]],
    bombos: [0, 4],
    panderetas: [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [n, n % 2 ? 0.025 : 0.04, 40]),
    timbre: { armonico: 2, brillo: 0.3, caida: 3.5, caidaBrillo: 7 },
  },
  {
    // Bright music box.
    pulso: 112,
    columpio: 0.5,
    acordes: [
      { bajo: 36, notas: [72, 76, 79, 84] }, // C
      { bajo: 45, notas: [72, 76, 81, 84] }, // Am
      { bajo: 41, notas: [72, 77, 81, 84] }, // F
      { bajo: 43, notas: [71, 74, 79, 83] }, // G
    ],
    arpegios: [
      [[0, 0], [1, 1], [2, 2], [4, 3], [6, 2]],
      [[0, 2], [2, 1], [3, 2], [4, 0], [6, 1]],
    ],
    bajos: [[0, 0], [4, 7]],
    bombos: [0],
    panderetas: [[2, 0.05, 30], [6, 0.05, 30]],
    timbre: { armonico: 3, brillo: 0.16, caida: 4.5, caidaBrillo: 12 },
  },
  {
    // Shuffled plucked strings.
    pulso: 106,
    columpio: 0.64,
    acordes: [
      { bajo: 38, notas: [62, 65, 69, 74] }, // Dm
      { bajo: 43, notas: [62, 67, 71, 74] }, // G
      { bajo: 36, notas: [60, 64, 67, 72] }, // C
      { bajo: 45, notas: [61, 64, 69, 73] }, // A
    ],
    arpegios: [
      [[1, 1], [2, 2], [3, 3], [5, 2], [6, 1], [7, 2]],
      [[1, 3], [2, 2], [4, 1], [5, 2], [7, 0]],
    ],
    bajos: [[0, 0], [2, 7], [4, 0], [6, 7]],
    bombos: [0, 3, 4],
    panderetas: [[2, 0.08, 18], [6, 0.08, 18], [7, 0.03, 45]],
    timbre: { armonico: 2, brillo: 0.5, caida: 10, caidaBrillo: 16 },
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
  const { pulso, columpio, acordes, arpegios, bajos, bombos, panderetas, timbre } = MUSICAS[cual];
  const NEGRA = 60 / pulso;
  const COMPAS = NEGRA * 4;
  const corchea = (n: number) => (Math.floor(n / 2) + (n % 2 ? columpio : 0)) * NEGRA;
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
    sumar(inicio, 0.9, (t) => 0.2 * (seno(hz, t) * Math.exp(-t * timbre.caida) + timbre.brillo * seno(hz * timbre.armonico, t) * Math.exp(-t * timbre.caidaBrillo)));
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
    const { bajo: grave, notas } = acordes[c % acordes.length];
    for (const [cuando, nota] of arpegios[c % arpegios.length]) melodia(inicio + corchea(cuando), notas[nota]);
    for (const [cuando, salto] of bajos) bajo(inicio + corchea(cuando), grave + salto);
    for (const cuando of bombos) bombo(inicio + corchea(cuando));
    for (const [cuando, fuerza, caida] of panderetas) pandereta(inicio + corchea(cuando), fuerza, caida);
  }

  // Same average level for all, so changing from one to another is not a jump in volume.
  const media = Math.sqrt(mezcla.reduce((suma, x) => suma + x * x, 0) / mezcla.length);
  return mezcla.map((x) => (x * 0.09) / media);
}
