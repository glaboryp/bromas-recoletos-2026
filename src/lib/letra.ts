export type Medir = (texto: string, pt: number) => number;
export type Ajuste = { pt: number; columnas: string[][] };

export const INTERLINEADO = 1.3;
export const SEPARACION = 17;

export function partirLineas(texto: string, ancho: number, pt: number, medir: Medir): string[] | null {
  const lineas: string[] = [];
  for (const parrafo of texto.split("\n")) {
    let linea = "";
    for (const palabra of parrafo.split(/\s+/)) {
      if (medir(palabra, pt) > ancho) return null;
      const junta = linea ? `${linea} ${palabra}` : palabra;
      if (medir(junta, pt) <= ancho) linea = junta;
      else {
        lineas.push(linea);
        linea = palabra;
      }
    }
    lineas.push(linea);
  }
  return lineas;
}

function llenar(lineas: string[], alto: number, estrofasEnteras: boolean): string[][] {
  const columnas: string[][] = [[]];
  lineas.forEach((linea, i) => {
    const fin = lineas.indexOf("", i);
    const bloque = estrofasEnteras && lineas[i - 1] === "" ? (fin < 0 ? lineas.length : fin) - i : 1;
    if (columnas.at(-1)!.length + bloque > alto) columnas.push([]);
    const columna = columnas.at(-1)!;
    if (linea || columna.length) columna.push(linea);
  });
  return columnas.map((c) => c.slice(0, c.findLastIndex((l) => l !== "") + 1)).filter((c) => c.length);
}

function repartir(lineas: string[], maximo: number, columnas: number): string[][] | null {
  if (lineas.filter(Boolean).length > maximo * columnas) return null;
  for (const estrofasEnteras of [true, false]) {
    for (let alto = Math.min(maximo, Math.ceil(lineas.length / columnas) - 1) || 1; alto <= maximo; alto++) {
      const reparto = llenar(lineas, alto, estrofasEnteras);
      if (reparto.length <= columnas && reparto.every((c) => c.length <= alto)) return reparto;
    }
  }
  return null;
}

export function ajustarLetra(letra: string, caja: { ancho: number; alto: number }, medir: Medir): Ajuste | null {
  for (let pt = 12; pt >= 7; pt -= 0.5) {
    const maximo = Math.floor(caja.alto / (pt * INTERLINEADO));
    for (let n = 1; n <= 3; n++) {
      const lineas = partirLineas(letra, (caja.ancho - SEPARACION * (n - 1)) / n, pt, medir);
      const columnas = lineas && repartir(lineas, maximo, n);
      if (columnas) return { pt, columnas };
    }
  }
  return null;
}
