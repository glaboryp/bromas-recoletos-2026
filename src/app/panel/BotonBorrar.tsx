"use client";

import { useState, useTransition } from "react";

type Props = { nombre: string; aviso?: string; accion: () => Promise<{ ok: true } | { ok: false; error: string }> };

export function BotonBorrar({ nombre, aviso = "", accion }: Props) {
  const [error, setError] = useState("");
  const [borrando, empezar] = useTransition();
  const alPulsar = () => {
    if (!confirm(`¿Borrar «${nombre}»? ${aviso}`.trim())) return;
    empezar(async () => {
      const resultado = await accion();
      setError(resultado.ok ? "" : resultado.error);
    });
  };
  return (
    <>
      <button type="button" className="enlace" onClick={alPulsar} disabled={borrando} aria-label={`Borrar ${nombre}`}>
        {borrando ? "Borrando…" : "Borrar"}
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
