"use client";

import { useState } from "react";
import { type Cancion, esImprimible } from "@/lib/canciones";
import type { Recursos } from "@/lib/funda";

async function bytes(url: string): Promise<Uint8Array> {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`${url}: ${respuesta.status}`);
  return new Uint8Array(await respuesta.arrayBuffer());
}

function bajar(contenido: Uint8Array, nombre: string, type: string) {
  const url = URL.createObjectURL(new Blob([contenido as BlobPart], { type }));
  Object.assign(document.createElement("a"), { href: url, download: nombre }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

async function recursos(): Promise<Recursos> {
  const [titulo, texto, roscon, logo] = await Promise.all(
    ["/fuentes/titulo.ttf", "/fuentes/texto.ttf", "/roscon.png", "/logo-impreso.png"].map(bytes),
  );
  return { titulo, texto, roscon, logo };
}

function useDescarga() {
  const [estado, setEstado] = useState<{ ocupado: boolean; error: string }>({ ocupado: false, error: "" });
  const descargar = async (tarea: () => Promise<void>) => {
    setEstado({ ocupado: true, error: "" });
    try {
      await tarea();
      setEstado({ ocupado: false, error: "" });
    } catch (error) {
      const { LetraNoCabe } = await import("@/lib/funda");
      setEstado({
        ocupado: false,
        error: error instanceof LetraNoCabe ? error.message : "No se ha podido descargar. Revisa la conexión y prueba otra vez.",
      });
    }
  };
  return { ...estado, descargar };
}

async function pdfDe(canciones: Cancion[], nombre: string) {
  const { crearFundas } = await import("@/lib/funda");
  const imprimibles = canciones.filter(esImprimible);
  const [r, ...caratulas] = await Promise.all([recursos(), ...imprimibles.map((c) => bytes(c.caratulaUrl))]);
  const pdf = await crearFundas(imprimibles.map((cancion, i) => ({ cancion, caratula: caratulas[i] })), r);
  bajar(pdf, nombre, "application/pdf");
}

export function DescargarTodas({ canciones }: { canciones: Cancion[] }) {
  const { ocupado, error, descargar } = useDescarga();
  return (
    <>
      <button type="button" className="boton" disabled={ocupado} onClick={() => descargar(() => pdfDe(canciones, "fundas-recoletos-2026.pdf"))}>
        {ocupado ? "Preparando el PDF…" : "Descargar todas en PDF"}
      </button>
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}

export function DescargarUna({ cancion }: { cancion: Cancion }) {
  const { ocupado, error, descargar } = useDescarga();
  const qr = async () => {
    const { qrPng } = await import("@/lib/qr");
    bajar(await qrPng(cancion.slug), `qr-${cancion.slug}.png`, "image/png");
  };
  const audio = async (url: string) => {
    const m4a = url.endsWith(".m4a");
    bajar(await bytes(url), `${cancion.slug}.${m4a ? "m4a" : "mp3"}`, m4a ? "audio/mp4" : "audio/mpeg");
  };
  const { audioUrl } = cancion;
  return (
    <>
      {esImprimible(cancion) && (
        <button type="button" className="enlace" disabled={ocupado} onClick={() => descargar(() => pdfDe([cancion], `funda-${cancion.slug}.pdf`))}>
          {ocupado ? "Preparando…" : "Funda en PDF"}
        </button>
      )}
      <button type="button" className="enlace" disabled={ocupado} onClick={() => descargar(qr)}>
        QR
      </button>
      {audioUrl && (
        <button type="button" className="enlace" disabled={ocupado} onClick={() => descargar(() => audio(audioUrl))}>
          Audio
        </button>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}
