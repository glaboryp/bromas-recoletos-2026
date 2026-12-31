export const versosDe = (letra: string) => letra.split("\n").filter((linea) => linea.trim());

export const versoActual = (tiempos: number[], segundo: number) => tiempos.findLastIndex((t) => t <= segundo);
