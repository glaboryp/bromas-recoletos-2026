import type { CSSProperties } from "react";
import { type DatosPantalla, escalaTitular, FONDOS } from "@/lib/pantallas";
import { Dibujo } from "./Dibujos";
import estilos from "./Escena.module.css";

export function Escena({ pantalla, quieta = false }: { pantalla: DatosPantalla; quieta?: boolean }) {
  const { frase, giro, remate, fondo, dibujo } = pantalla;
  const colores = FONDOS[fondo];
  return (
    <div className={estilos.marco} data-quieta={quieta}>
      <div
        className={estilos.escena}
        data-dibujo={dibujo.tipo}
        style={{ "--fondo": colores.fondo, "--texto": colores.texto, "--acento": colores.acento, "--escala": escalaTitular(frase, giro) } as CSSProperties}
      >
        <div className={estilos.textos}>
          <h1>
            {frase} {giro && <span className={estilos.giro}>{giro}</span>}
          </h1>
          {remate && <p className={estilos.remate}>{remate}</p>}
        </div>
        <div className={estilos.arte}>
          <Dibujo dibujo={dibujo} fondo={fondo} />
        </div>
      </div>
    </div>
  );
}
