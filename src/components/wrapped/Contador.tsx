"use client";

import { type CSSProperties, useLayoutEffect, useRef } from "react";
import estilos from "./Contador.module.css";

const SUBIDA = 3200;
const formato = new Intl.NumberFormat("es-ES", { useGrouping: "always" });

export function Contador({ hasta, unidad, quieta }: { hasta: number; unidad: string; quieta: boolean }) {
  const cifra = useRef<HTMLSpanElement>(null);
  const final = formato.format(hasta);

  useLayoutEffect(() => {
    const nodo = cifra.current;
    if (!nodo || quieta || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let turno = 0;
    const inicio = performance.now();
    const subir = (ahora: number) => {
      const falta = 1 - Math.min(Math.max((ahora - inicio) / SUBIDA, 0), 1);
      nodo.textContent = formato.format(Math.round(1 + (hasta - 1) * (1 - falta ** 3)));
      if (falta) turno = requestAnimationFrame(subir);
    };
    subir(inicio);
    return () => {
      cancelAnimationFrame(turno);
      nodo.textContent = formato.format(hasta);
    };
  }, [hasta, quieta]);

  return (
    <div style={{ "--cifras": final.length, "--letras": unidad.length || 1 } as CSSProperties}>
      <div className={estilos.aros} aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <i key={i} />
        ))}
      </div>
      <p className={estilos.cifra}>
        <span ref={cifra} aria-hidden="true">
          {final}
        </span>
        <span className={estilos.leida}>{final}</span>
      </p>
      {unidad && <p className={estilos.unidad}>{unidad}</p>}
    </div>
  );
}
