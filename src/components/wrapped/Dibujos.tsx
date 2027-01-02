import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { coloresBufanda, coloresFunda, type Dibujo as DatosDibujo, type Fondo } from "@/lib/pantallas";
import { Contador } from "./Contador";
import estilos from "./Dibujos.module.css";
import { Acreditacion, Aparcar, Bici, Calles, Camiseta, Castillo, Coche, Copas, Coro, Guitarra, Humo, Libros, Metaverso, Obras, Papamovil, Premio, Prenda, Tartas, Tele } from "./Escenarios";
import { IconoWrapped } from "./Iconos";

type De<T extends DatosDibujo["tipo"]> = Extract<DatosDibujo, { tipo: T }>;

const variables = (v: Record<string, string | number>) => v as CSSProperties;
const Roscon = ({ className }: { className: string }) => <Image src="/roscon.svg" alt="" width={600} height={600} unoptimized className={className} />;

const encendidos = (cuantos: number, icono: ReactNode) =>
  Array.from({ length: cuantos }, (_, i) => (
    <span key={i} style={variables({ "--a": `${0.2 + (i * 2.8) / cuantos}s` })}>
      {icono}
    </span>
  ));

function Monton({ icono, cantidad }: De<"monton">) {
  const columnas = Math.ceil(Math.sqrt(cantidad));
  return (
    <div className={estilos.monton} style={variables({ "--columnas": columnas, "--vacias": columnas - Math.ceil(cantidad / columnas) })} aria-hidden="true">
      {encendidos(cantidad, <IconoWrapped icono={icono} />)}
    </div>
  );
}

const ANCHOS = [112, 85, 76, 69, 60];
const ANCHOS_LARGOS = [112, 92, 85, 79, 73];

function Bufandas({ filas, fondo }: De<"bufandas"> & { fondo: Fondo }) {
  const colores = coloresBufanda(fondo);
  const largas = filas.some(({ nombre, cifra }) => nombre.length + cifra.length > 16);
  return (
    <ol className={estilos.bufandas} data-largas={largas}>
      {filas.map(({ nombre, cifra }, i) => (
        <li
          key={i}
          style={variables({
            "--ancho": `${(largas ? ANCHOS_LARGOS : ANCHOS)[i]}%`,
            "--lana": colores[i].fondo,
            "--letra": colores[i].texto,
            "--a": `${(filas.length - i) * 0.22 + (i ? 0 : 0.35)}s`,
          })}
        >
          <b>{nombre}</b> <span>{cifra}</span>
        </li>
      ))}
    </ol>
  );
}

const Discos = ({ discos, fondo }: De<"discos"> & { fondo: Fondo }) => (
  <ol className={estilos.discos}>
    {coloresFunda(fondo).map(({ funda, icono: tinta, detalle }, i) => (
      <li key={i} style={variables({ "--funda": funda, "--icono": tinta, "--detalle": detalle, "--a": `${0.1 + (2 - i) * 0.55}s` })}>
        <div className={estilos.funda}>
          <Roscon className={estilos.disco} />
          <div>
            <IconoWrapped icono={discos[i].icono} />
          </div>
        </div>
        <p>
          <b>{i + 1}</b> {discos[i].nombre}
        </p>
      </li>
    ))}
  </ol>
);

const [COLUMNAS, VUELTAS, ANCHO, ALTO] = [12, 10, 22, 17];
const SUELO = 40 + (VUELTAS - 1) * ALTO;

const Punto = () => (
  <svg className={estilos.punto} viewBox="0 0 320 290" preserveAspectRatio="xMidYMin" aria-hidden="true">
    {Array.from({ length: COLUMNAS * VUELTAS }, (_, n) => {
      const vuelta = Math.floor(n / COLUMNAS);
      const columna = vuelta % 2 ? COLUMNAS - 1 - (n % COLUMNAS) : n % COLUMNAS;
      const [x, y] = [20 + columna * ANCHO, SUELO - vuelta * ALTO];
      return (
        <path
          key={n}
          className={vuelta ? estilos.deshecho : estilos.tejido}
          style={variables({ "--a": `${0.2 + n * 0.013}s`, "--b": `${2.9 + (COLUMNAS * VUELTAS - 1 - n) * 0.012}s` })}
          d={`M${x + 11} ${y + 17}c-8 -3 -12 -11 -9 -21c7 4 10 12 9 21Zc8 -3 12 -11 9 -21c-7 4 -10 12 -9 21Z`}
        />
      );
    })}
    <path
      className={estilos.hilo}
      pathLength="1"
      d={`M${20 + COLUMNAS * ANCHO} ${SUELO + 4}c26 -2 34 18 16 26s-42 4 -60 -2 -40 22 -14 28 74 -2 66 14 -62 16 -88 4 -58 -26 -78 -8 6 34 34 28 34 -34 6 -40 -70 2 -84 18 14 26 30 20`}
    />
    <g className={estilos.aguja}>
      <path d={`M2 ${SUELO - 2}H304`} />
      <circle cx="306" cy={SUELO - 2} r="7" />
    </g>
  </svg>
);

const Colchon = ({ noches }: De<"colchon">) => (
  <div className={estilos.noche} aria-hidden="true">
    <div className={estilos.lunas} style={variables({ "--filas": Math.ceil(noches / 12), "--filas-tele": Math.ceil(noches / 16) })}>{encendidos(noches, <IconoWrapped icono="luna" />)}</div>
    <svg viewBox="0 0 400 100" className={estilos.colchon}>
      <g className={estilos.aire}>
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={18 + i * 44} y="22" width="46" height="62" rx="21" />
        ))}
        <rect x="14" y="60" width="364" height="34" rx="17" className={estilos.base} />
        <rect x="26" y="4" width="78" height="30" rx="15" className={estilos.almohada} />
      </g>
      <path d="M380 84h12v-9" className={estilos.valvula} />
    </svg>
  </div>
);

export function Dibujo({ dibujo, fondo, quieta }: { dibujo: DatosDibujo; fondo: Fondo; quieta: boolean }) {
  switch (dibujo.tipo) {
    case "roscon":
      return <Roscon className={estilos.roscon} />;
    case "monton":
      return <Monton {...dibujo} />;
    case "bufandas":
      return <Bufandas {...dibujo} fondo={fondo} />;
    case "discos":
      return <Discos {...dibujo} fondo={fondo} />;
    case "punto":
      return <Punto />;
    case "colchon":
      return <Colchon {...dibujo} />;
    case "contador":
      return <Contador {...dibujo} quieta={quieta} />;
    case "libros":
      return <Libros {...dibujo} />;
    case "tele":
      return <Tele {...dibujo} />;
    case "acreditacion":
      return <Acreditacion {...dibujo} />;
    case "copas":
      return <Copas />;
    case "coche":
      return <Coche />;
    case "premio":
      return <Premio />;
    case "obras":
      return <Obras />;
    case "metaverso":
      return <Metaverso />;
    case "coro":
      return <Coro />;
    case "guitarra":
      return <Guitarra />;
    case "papamovil":
      return <Papamovil />;
    case "camiseta":
      return <Camiseta />;
    case "tartas":
      return <Tartas />;
    case "castillo":
      return <Castillo />;
    case "humo":
      return <Humo />;
    case "bici":
      return <Bici />;
    case "calles":
      return <Calles />;
    case "aparcar":
      return <Aparcar />;
    case "prenda":
      return <Prenda />;
  }
}
