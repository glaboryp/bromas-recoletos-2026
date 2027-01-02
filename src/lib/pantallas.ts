import type { Cancion } from "./canciones";

export const FONDOS = {
  verde: { fondo: "#00b597", texto: "#04302a", acento: "#04302a" },
  blanco: { fondo: "#ffffff", texto: "#04302a", acento: "#c81d33" },
  guinda: { fondo: "#c81d33", texto: "#ffffff", acento: "#ffffff" },
  naranja: { fondo: "#ff9d2e", texto: "#04302a", acento: "#04302a" },
  tinta: { fondo: "#04302a", texto: "#ffffff", acento: "#ffcf6b" },
};
export const ICONOS = ["pez", "carne", "pera", "luna", "libro", "guitarra", "volante", "flexo", "nota", "ovillo", "vaso", "gafas", "silla", "microfono", "taladro", "mitra", "estrella"] as const;

// Drawings with nothing to fill in.
export const SIN_DATOS = ["roscon", "punto", "copas", "coche", "premio", "obras", "metaverso", "coro", "guitarra", "papamovil", "camiseta", "tartas", "castillo", "humo", "bici", "calles", "aparcar", "prenda"] as const;

export type Fondo = keyof typeof FONDOS;
export type Icono = (typeof ICONOS)[number];
export type Dibujo =
  | { tipo: (typeof SIN_DATOS)[number] }
  | { tipo: "monton"; icono: Icono; cantidad: number }
  | { tipo: "bufandas"; filas: { nombre: string; cifra: string }[] }
  | { tipo: "discos"; discos: { icono: Icono; nombre: string }[] }
  | { tipo: "colchon"; noches: number }
  | { tipo: "libros"; cantidad: number }
  | { tipo: "contador"; hasta: number; unidad: string }
  | { tipo: "tele"; rotulo: string }
  | { tipo: "acreditacion"; nombre: string; cantidad: number };
export type DatosPantalla = { frase: string; giro: string; remate: string; personas: string[]; fondo: Fondo; dibujo: Dibujo };
export type Pantalla = DatosPantalla & { id: string; creada: number };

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

const FUNDAS = [
  { funda: "#00b597", icono: "#ffffff", detalle: "#04302a" },
  { funda: "#ffd9df", icono: "#c81d33", detalle: "#ffffff" },
  { funda: "#04302a", icono: "#b7d84b", detalle: "#04302a" },
];
const FUNDA_DE_REPUESTO = { funda: "#ff9d2e", icono: "#04302a", detalle: "#ff9d2e" };

export const coloresFunda = (fondo: Fondo) => FUNDAS.map((f) => (f.funda === FONDOS[fondo].fondo ? FUNDA_DE_REPUESTO : f));

const texto = (v: unknown) => (typeof v === "string" ? v.normalize("NFC").trim() : "");
const objeto = (v: unknown) => (v ?? {}) as Record<string, unknown>;
const lista = (v: unknown) => (Array.isArray(v) ? v.map(objeto) : []);
const esIcono = (v: unknown): v is Icono => ICONOS.includes(v as Icono);
const delUnoAl = (tope: number, v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= tope;
const delUnoAlCien = (v: unknown): v is number => delUnoAl(100, v);
const pegaNumero = (tope: number) => `que ser un número entero del 1 al ${tope}, sin puntos ni comas.`;

function validarDibujo(entrada: unknown): Dibujo | string {
  const d = objeto(entrada);
  const sinDatos = SIN_DATOS.find((tipo) => tipo === d.tipo);
  if (sinDatos) return { tipo: sinDatos };
  switch (d.tipo) {
    case "monton":
      if (!esIcono(d.icono)) return "Elige un icono.";
      if (!delUnoAlCien(d.cantidad)) return `La cantidad tiene ${pegaNumero(100)}`;
      return { tipo: "monton", icono: d.icono, cantidad: d.cantidad };
    case "colchon":
      if (!delUnoAlCien(d.noches)) return `Las noches tienen ${pegaNumero(100)}`;
      return { tipo: "colchon", noches: d.noches };
    case "libros":
      if (!delUnoAlCien(d.cantidad)) return `Los libros tienen ${pegaNumero(100)}`;
      return { tipo: "libros", cantidad: d.cantidad };
    case "contador": {
      const unidad = texto(d.unidad);
      if (!delUnoAl(999999, d.hasta)) return `La cifra tiene ${pegaNumero(999999)}`;
      if (unidad.length > 20) return "En la unidad caben 20 caracteres.";
      return { tipo: "contador", hasta: d.hasta, unidad };
    }
    case "tele": {
      const rotulo = texto(d.rotulo);
      if (!rotulo) return "A la tele le falta el rótulo.";
      if (rotulo.length > 20) return "En el rótulo caben 20 caracteres.";
      return { tipo: "tele", rotulo };
    }
    case "acreditacion": {
      const nombre = texto(d.nombre);
      if (!nombre) return "A la acreditación le falta el nombre.";
      if (nombre.length > 20) return "En la acreditación caben 20 caracteres.";
      if (!delUnoAlCien(d.cantidad)) return `Las bajas tienen ${pegaNumero(100)}`;
      return { tipo: "acreditacion", nombre, cantidad: d.cantidad };
    }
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

export function ordenar(pantallas: Pantalla[], ids: string[]): Pantalla[] {
  const puesto = (p: Pantalla) => (ids.includes(p.id) ? ids.indexOf(p.id) : ids.length);
  return pantallas.toSorted((a, b) => puesto(a) - puesto(b) || a.creada - b.creada || (a.id < b.id ? -1 : 1));
}

export function colocar(pantallas: Pantalla[], id: string, puesto: number): Pantalla[] {
  const pantalla = pantallas.find((p) => p.id === id);
  return pantalla ? pantallas.filter((p) => p !== pantalla).toSpliced(puesto - 1, 0, pantalla) : pantallas;
}

export function escalaTitular(frase: string, giro: string): number {
  const largo = frase.length + giro.length;
  const palabra = Math.max(...`${frase} ${giro}`.split(/\s+/).map((p) => p.length));
  if (palabra > 18) return 0.42;
  if (palabra > 14 || largo > 90) return 0.62;
  return palabra > 11 || largo > 50 ? 0.8 : 1;
}

export function quienFalta(canciones: Cancion[], pantallas: Pantalla[]): string[] {
  const salen = new Set(pantallas.flatMap((p) => p.personas));
  return canciones.filter((c) => !salen.has(c.slug)).map((c) => c.para);
}
