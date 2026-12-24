import type { Cancion } from "./canciones";

export const FONDOS = {
  verde: { fondo: "#00b597", texto: "#04302a", acento: "#04302a" },
  blanco: { fondo: "#ffffff", texto: "#04302a", acento: "#c81d33" },
  guinda: { fondo: "#c81d33", texto: "#ffffff", acento: "#ffffff" },
  naranja: { fondo: "#ff9d2e", texto: "#04302a", acento: "#04302a" },
  tinta: { fondo: "#04302a", texto: "#ffffff", acento: "#ffcf6b" },
};
export const ICONOS = ["pez", "carne", "pera", "luna", "libro", "guitarra", "volante", "flexo", "nota", "ovillo"] as const;

export type Fondo = keyof typeof FONDOS;
export type Icono = (typeof ICONOS)[number];
export type Dibujo =
  | { tipo: "roscon" }
  | { tipo: "monton"; icono: Icono; cantidad: number }
  | { tipo: "bufandas"; filas: { nombre: string; cifra: string }[] }
  | { tipo: "discos"; discos: { icono: Icono; nombre: string }[] }
  | { tipo: "punto" }
  | { tipo: "colchon"; noches: number };
export type DatosPantalla = { frase: string; giro: string; remate: string; personas: string[]; fondo: Fondo; dibujo: Dibujo };
export type Pantalla = DatosPantalla & { id: string; orden: number };

const BUFANDAS = [
  { fondo: "#ffffff", texto: "#c81d33" },
  { fondo: "#ffb24d", texto: "#04302a" },
  { fondo: "#00b597", texto: "#04302a" },
  { fondo: "#ffd9df", texto: "#04302a" },
  { fondo: "#04302a", texto: "#ffffff" },
  { fondo: "#c81d33", texto: "#ffffff" },
  { fondo: "#5aa9e6", texto: "#04302a" },
];
// Scarves that would blend into each background.
const SE_CONFUNDEN: Record<Fondo, string[]> = {
  verde: ["#00b597", "#5aa9e6"],
  blanco: ["#ffffff"],
  guinda: ["#c81d33"],
  naranja: ["#ffb24d", "#5aa9e6"],
  tinta: ["#04302a"],
};

export const coloresBufanda = (fondo: Fondo) => BUFANDAS.filter((b) => !SE_CONFUNDEN[fondo].includes(b.fondo)).slice(0, 5);

const texto = (v: unknown) => (typeof v === "string" ? v.normalize("NFC").trim() : "");
const objeto = (v: unknown) => (v ?? {}) as Record<string, unknown>;
const lista = (v: unknown) => (Array.isArray(v) ? v.map(objeto) : []);
const esIcono = (v: unknown): v is Icono => ICONOS.includes(v as Icono);
const delUnoAlCien = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 100;
const PEGA_NUMERO = "que ser un número entero del 1 al 100, sin puntos ni comas.";

function validarDibujo(entrada: unknown): Dibujo | string {
  const d = objeto(entrada);
  switch (d.tipo) {
    case "roscon":
    case "punto":
      return { tipo: d.tipo };
    case "monton":
      if (!esIcono(d.icono)) return "Elige un icono.";
      if (!delUnoAlCien(d.cantidad)) return `La cantidad tiene ${PEGA_NUMERO}`;
      return { tipo: "monton", icono: d.icono, cantidad: d.cantidad };
    case "colchon":
      if (!delUnoAlCien(d.noches)) return `Las noches tienen ${PEGA_NUMERO}`;
      return { tipo: "colchon", noches: d.noches };
    case "bufandas": {
      const filas = lista(d.filas).map((f) => ({ nombre: texto(f.nombre), cifra: texto(f.cifra) }));
      if (filas.length < 2 || filas.length > 5) return "Pon entre 2 y 5 bufandas.";
      if (filas.some((f) => !f.nombre)) return "A una bufanda le falta el nombre.";
      if (filas.some((f) => f.nombre.length > 20 || f.cifra.length > 12)) return "En cada bufanda caben 20 caracteres de nombre y 12 de cifra.";
      return { tipo: "bufandas", filas };
    }
    case "discos": {
      const discos = lista(d.discos).flatMap(({ icono, nombre }) => (esIcono(icono) ? [{ icono, nombre: texto(nombre) }] : []));
      if (discos.length !== 3 || discos.some((x) => !x.nombre)) return "El top 3 necesita tres nombres, cada uno con su icono.";
      if (discos.some((x) => x.nombre.length > 20)) return "En cada disco caben 20 caracteres.";
      return { tipo: "discos", discos };
    }
    default:
      return "Elige un dibujo.";
  }
}

export function validarPantalla(entrada: unknown): { ok: true; datos: DatosPantalla } | { ok: false; error: string } {
  const e = objeto(entrada);
  const [frase, giro, remate] = [e.frase, e.giro, e.remate].map(texto);
  const error = (error: string) => ({ ok: false as const, error });

  if (!frase) return error("Falta la frase.");
  if (frase.length > 90) return error("La frase no puede pasar de 90 caracteres.");
  if (giro.length > 60) return error("El giro no puede pasar de 60 caracteres.");
  if (remate.length > 110) return error("El remate no puede pasar de 110 caracteres.");
  if (!Array.isArray(e.personas) || !e.personas.every((p) => typeof p === "string")) return error("La lista de personas no es válida.");
  if (!Object.keys(FONDOS).includes(e.fondo as string)) return error("Elige un color de fondo.");
  const dibujo = validarDibujo(e.dibujo);
  if (typeof dibujo === "string") return error(dibujo);

  return { ok: true, datos: { frase, giro, remate, personas: e.personas, fondo: e.fondo as Fondo, dibujo } };
}

export const ordenar = (pantallas: Pantalla[]) => pantallas.toSorted((a, b) => a.orden - b.orden || (a.id < b.id ? -1 : 1));

export function mover(pantallas: Pantalla[], id: string, paso: -1 | 1): Pantalla[] {
  const orden = ordenar(pantallas);
  const i = orden.findIndex((p) => p.id === id);
  const [una, otra] = [orden[i], orden[i + paso]];
  if (!una || !otra) return [];
  if (una.orden !== otra.orden) return [{ ...una, orden: otra.orden }, { ...otra, orden: una.orden }];
  [orden[i], orden[i + paso]] = [otra, una];
  return orden.flatMap((p, j) => (p.orden === j + 1 ? [] : [{ ...p, orden: j + 1 }]));
}

export function quienFalta(canciones: Cancion[], pantallas: Pantalla[]): string[] {
  const salen = new Set(pantallas.flatMap((p) => p.personas));
  return canciones.filter((c) => !salen.has(c.slug)).map((c) => c.para);
}
