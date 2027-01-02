import type { CSSProperties } from "react";
import { type DatosPantalla, type Dibujo as DatosDibujo, escalaTitular, FONDOS } from "@/lib/pantallas";
import { Dibujo } from "./Dibujos";
import estilos from "./Escena.module.css";

// Where the drawing goes. By default, beside the text, or below it on a phone.
const COMPOSICION: Partial<Record<DatosDibujo["tipo"], "centro" | "ancha">> = {
  contador: "centro",
  copas: "ancha",
  coche: "ancha",
  premio: "ancha",
  metaverso: "ancha",
  coro: "ancha",
  guitarra: "ancha",
  papamovil: "ancha",
  tartas: "ancha",
  castillo: "ancha",
  bici: "ancha",
  calles: "ancha",
  aparcar: "ancha",
  prenda: "ancha",
};

export function Escena({ pantalla, quieta = false }: { pantalla: DatosPantalla; quieta?: boolean }) {
  const { frase, giro, remate, fondo, dibujo } = pantalla;
  const colores = FONDOS[fondo];
  return (
    <div className={estilos.marco} data-quieta={quieta}>
      <div
        className={estilos.escena}
        data-dibujo={dibujo.tipo}
        data-composicion={COMPOSICION[dibujo.tipo]}
        style={{ "--fondo": colores.fondo, "--texto": colores.texto, "--acento": colores.acento, "--escala": escalaTitular(frase, giro) } as CSSProperties}
      >
        <div className={estilos.textos}>
          <h1>
            {frase} {giro && <span className={estilos.giro}>{giro}</span>}
          </h1>
          {remate && <p className={estilos.remate}>{remate}</p>}
        </div>
        <div className={estilos.arte}>
          <Dibujo dibujo={dibujo} fondo={fondo} quieta={quieta} />
        </div>
      </div>
    </div>
  );
}
