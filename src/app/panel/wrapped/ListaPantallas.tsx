"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { Escena } from "@/components/wrapped/Escena";
import { colocar, type Pantalla } from "@/lib/pantallas";
import { BotonBorrar } from "../BotonBorrar";
import estilos from "../panel.module.css";
import { borrarDeWrapped, moverEnWrapped } from "./acciones";

export function ListaPantallas({ pantallas }: { pantallas: Pantalla[] }) {
  const [error, setError] = useState("");
  const [, empezar] = useTransition();
  const [orden, ponerOrden] = useOptimistic(pantallas);
  const mover = (id: string, puesto: number) =>
    empezar(async () => {
      ponerOrden((antes) => colocar(antes, id, puesto));
      const resultado = await moverEnWrapped(id, puesto);
      setError(resultado.ok ? "" : resultado.error);
    });

  return (
    <>
      {error && <p className="error" role="alert">{error}</p>}
      <ol className={estilos.lista}>
        {orden.map((pantalla, i) => (
          <li key={pantalla.id} className={estilos.pantalla}>
            <div className={estilos.muestra} aria-hidden="true">
              <Escena pantalla={pantalla} quieta />
            </div>
            <h2>
              {pantalla.frase} {pantalla.giro}
            </h2>
            <div className={estilos.acciones}>
              <label className={estilos.puesto}>
                Puesto
                <select value={i + 1} onChange={(e) => mover(pantalla.id, Number(e.target.value))} aria-label={`Puesto de ${pantalla.frase}`}>
                  {orden.map((p, j) => (
                    <option key={p.id}>{j + 1}</option>
                  ))}
                </select>
              </label>
              <Link href={`/panel/wrapped/${pantalla.id}`}>Editar</Link>
              <BotonBorrar nombre={pantalla.frase} accion={borrarDeWrapped.bind(null, pantalla.id)} />
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
