export const versosDe = (letra: string) => letra.split("\n").filter((linea) => linea.trim());

export const versoActual = (tiempos: number[], segundo: number) => tiempos.findLastIndex((t) => t <= segundo);

export const escribirTiempos = (tiempos: number[], letra: string) => {
  const versos = versosDe(letra);
  return tiempos
    .map((t, i) => {
      const decimas = Math.round(t * 10);
      const segundos = String(Math.floor(decimas / 10) % 60).padStart(2, "0");
      return `${Math.floor(decimas / 600)}:${segundos},${decimas % 10} ${versos[i] ?? ""}`.trimEnd();
    })
    .join("\n");
};

export function leerTiempos(texto: string, letra: string): { ok: true; tiempos: number[] } | { ok: false; error: string } {
  const lineas = versosDe(texto);
  const versos = versosDe(letra).length;
  const tiempos: number[] = [];
  for (const linea of lineas) {
    const marca = linea.match(/^\s*(\d+):([0-5]\d)(?:[.,](\d+))?(?=\s|$)/);
    if (!marca) return { ok: false, error: `En los tiempos, esta línea no empieza por un momento como 1:02,5: «${linea.trim()}».` };
    const tiempo = Number(marca[1]) * 60 + Number(`${marca[2]}.${marca[3] ?? 0}`);
    if (tiempo < (tiempos.at(-1) ?? 0)) return { ok: false, error: `En los tiempos, esta línea va antes que la anterior: «${linea.trim()}».` };
    tiempos.push(tiempo);
  }
  if (tiempos.length && tiempos.length !== versos) return { ok: false, error: `Hay ${tiempos.length} tiempos y ${versos} versos. Tiene que haber uno por verso.` };
  return { ok: true, tiempos };
}
