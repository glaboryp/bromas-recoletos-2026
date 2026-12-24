import type { CSSProperties } from "react";
import { type DatosPantalla, FONDOS } from "@/lib/pantallas";
import { Dibujo } from "./Dibujos";
import estilos from "./Escena.module.css";

export function Escena({ pantalla, quieta = false }: { pantalla: DatosPantalla; quieta?: boolean }) {
  const { frase, giro, remate, fondo, dibujo } = pantalla;
  const colores = FONDOS[fondo];
  const largo = frase.length + giro.length;
  const palabraEnorme = /\S{21}/.test(`${frase} ${giro}`);
  const escala = palabraEnorme ? 0.42 : largo <= 50 ? 1 : largo <= 90 ? 0.8 : 0.62;
  return (
    <div className={estilos.marco} data-quieta={quieta}>
      <div
        className={estilos.escena}
        data-dibujo={dibujo.tipo}
        style={{ "--fondo": colores.fondo, "--texto": colores.texto, "--acento": colores.acento, "--escala": escala } as CSSProperties}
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
