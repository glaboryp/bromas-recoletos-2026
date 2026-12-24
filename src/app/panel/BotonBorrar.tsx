"use client";

import { useState, useTransition } from "react";
import { borrar } from "./acciones";

export function BotonBorrar({ slug, titulo }: { slug: string; titulo: string }) {
  const [error, setError] = useState("");
  const [borrando, empezar] = useTransition();
  const alPulsar = () => {
    if (!confirm(`¿Borrar «${titulo}»? El QR impreso de esta canción dejará de funcionar.`)) return;
    empezar(async () => {
      const resultado = await borrar(slug);
      setError(resultado.ok ? "" : resultado.error);
    });
  };
  return (
    <>
      <button type="button" className="enlace" onClick={alPulsar} disabled={borrando} aria-label={`Borrar ${titulo}`}>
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
