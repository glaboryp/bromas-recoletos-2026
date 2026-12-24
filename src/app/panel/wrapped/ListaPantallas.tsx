"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Escena } from "@/components/wrapped/Escena";
import type { Pantalla } from "@/lib/pantallas";
import { BotonBorrar } from "../BotonBorrar";
import estilos from "../panel.module.css";
import { borrarDeWrapped, moverEnWrapped } from "./acciones";

export function ListaPantallas({ pantallas }: { pantallas: Pantalla[] }) {
  const [error, setError] = useState("");
  const [moviendo, empezar] = useTransition();
  const mover = (id: string, paso: -1 | 1) =>
    empezar(async () => {
      const resultado = await moverEnWrapped(id, paso);
      setError(resultado.ok ? "" : resultado.error);
    });

  return (
    <>
      {error && <p className="error" role="alert">{error}</p>}
      <ol className={estilos.lista}>
        {pantallas.map((pantalla, i) => (
          <li key={pantalla.id} className={estilos.pantalla}>
            <div className={estilos.muestra} aria-hidden="true">
              <Escena pantalla={pantalla} quieta />
            </div>
            <h2>
              {pantalla.frase} {pantalla.giro}
            </h2>
            <div className={estilos.acciones}>
              {i > 0 && (
                <button type="button" className="enlace" disabled={moviendo} onClick={() => mover(pantalla.id, -1)} aria-label={`Subir ${pantalla.frase}`}>
                  Subir
                </button>
              )}
              {i < pantallas.length - 1 && (
                <button type="button" className="enlace" disabled={moviendo} onClick={() => mover(pantalla.id, 1)} aria-label={`Bajar ${pantalla.frase}`}>
                  Bajar
                </button>
              )}
              <Link href={`/panel/wrapped/${pantalla.id}`}>Editar</Link>
              <BotonBorrar nombre={pantalla.frase} accion={borrarDeWrapped.bind(null, pantalla.id)} />
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
