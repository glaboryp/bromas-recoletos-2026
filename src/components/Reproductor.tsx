"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { type Cancion, tituloVisible } from "@/lib/canciones";
import { versoActual, versosDe } from "@/lib/karaoke";
import estilos from "./Reproductor.module.css";

const reloj = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const hablado = (s: number) => `${Math.floor(s / 60)} minutos y ${Math.floor(s % 60)} segundos`;

export function Reproductor({ cancion }: { cancion: Cancion }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [sonando, setSonando] = useState(false);
  const [segundo, setSegundo] = useState(0);
  const [total, setTotal] = useState(0);
  const [fallo, setFallo] = useState(false);
  const [letraEntera, setLetraEntera] = useState(false);

  const versos = versosDe(cancion.letra);
  const tiempos = cancion.tiempos ?? [];
  const hayKaraoke = cancion.audioUrl !== null && tiempos.length > 0 && tiempos.length === versos.length;
  const actual = versoActual(tiempos, segundo);

  // The audio can load before hydration, and then its events are already gone.
  useEffect(() => {
    const cargado = audio.current;
    if (cargado?.readyState) cargado.dispatchEvent(new Event("durationchange"));
    if (cargado?.error) cargado.dispatchEvent(new Event("error"));
    // Browsers block this unless the visitor has already tapped something; then the play button is there.
    cargado?.play().catch(() => {});
  }, []);

  useEffect(() => {
    if (!sonando || !("wakeLock" in navigator)) return;
    let bloqueo: Promise<WakeLockSentinel | void> | undefined;
    // The browser drops the lock whenever the page is hidden, so ask again on return.
    const pedir = () => {
      if (!document.hidden) bloqueo = navigator.wakeLock.request("screen").catch(() => {});
    };
    pedir();
    document.addEventListener("visibilitychange", pedir);
    return () => {
      document.removeEventListener("visibilitychange", pedir);
      bloqueo?.then((b) => b?.release());
    };
  }, [sonando]);

  const alternar = () => {
    if (sonando) audio.current?.pause();
    else audio.current?.play().catch((e) => e.name !== "AbortError" && setFallo(true));
  };
  const reintentar = () => {
    setFallo(false);
    audio.current?.load();
  };

  return (
    <>
      <div className={hayKaraoke && !letraEntera ? estilos.compacto : undefined}>
        <div className={estilos.funda}>
          <Image src="/roscon.svg" alt="" width={600} height={600} unoptimized priority className={estilos.roscon} data-sonando={sonando} />
          <Image src={cancion.caratulaUrl ?? "/sin-caratula.svg"} alt={cancion.caratulaUrl ? `Carátula de ${tituloVisible(cancion)}` : ""} width={900} height={900} sizes="(min-width: 900px) 420px, 78vw" priority className={estilos.caratula} />
        </div>
        <h1 className={estilos.titulo}>{tituloVisible(cancion)}</h1>
        {cancion.titulo && <p className={estilos.para}>Para {cancion.para}</p>}

        {!cancion.audioUrl && <p className={estilos.aviso}>La canción llega muy pronto.</p>}
        {cancion.audioUrl && (
          <>
            <audio
              ref={audio}
              src={cancion.audioUrl}
              preload="metadata"
              onLoadedMetadata={(e) => setTotal(e.currentTarget.duration)}
              onDurationChange={(e) => setTotal(e.currentTarget.duration)}
              onTimeUpdate={(e) => setSegundo(e.currentTarget.currentTime)}
              onPlay={() => setSonando(true)}
              onPause={() => setSonando(false)}
              onEnded={() => setSonando(false)}
              onError={() => {
                setSonando(false);
                setFallo(true);
              }}
            />
            {fallo ? (
              <div className={estilos.aviso} role="alert">
                <p>No se ha podido cargar la canción.</p>
                <button type="button" className="boton" onClick={reintentar}>
                  Reintentar
                </button>
              </div>
            ) : (
              <div className={estilos.mandos}>
                <button type="button" className={estilos.play} onClick={alternar} aria-label={sonando ? "Pausar" : "Reproducir"}>
                  <svg viewBox="0 0 30 30" width="32" height="32" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" aria-hidden="true">
                    <path d={sonando ? "M8 7h4v16H8zM18 7h4v16h-4z" : "M10 6 24 15 10 24Z"} />
                  </svg>
                </button>
                <div className={estilos.barra}>
                  <input
                    type="range"
                    min={0}
                    max={Number.isFinite(total) ? total : 0}
                    step={0.1}
                    value={segundo}
                    onChange={(e) => {
                      const destino = Number(e.target.value);
                      setSegundo(destino);
                      if (audio.current) audio.current.currentTime = destino;
                    }}
                    aria-label="Posición en la canción"
                    aria-valuetext={hablado(segundo)}
                    style={{ "--avance": `${total ? (segundo / total) * 100 : 0}%` } as React.CSSProperties}
                  />
                  <p className={estilos.tiempos}>
                    <span>{reloj(segundo)}</span>
                    <span>{Number.isFinite(total) && total > 0 ? reloj(total) : "–:––"}</span>
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <section aria-label="Letra">
        {!cancion.letra && <p className={estilos.hoja}>La letra llega muy pronto.</p>}
        {cancion.letra && letraEntera && <p className={estilos.hoja} tabIndex={0}>{cancion.letra}</p>}
        {hayKaraoke && !letraEntera && (
          <div className={estilos.karaoke}>
            <div key={actual} className={estilos.versos}>
              {actual < 0 && <p>[Música]</p>}
              {versos.slice(Math.max(0, actual - 3), actual + 1).map((verso, i) => (
                <p key={i}>{verso}</p>
              ))}
            </div>
          </div>
        )}
        {cancion.letra && (
          <button type="button" className={`boton ${estilos.cambiar}`} onClick={() => setLetraEntera(!letraEntera)}>
            {letraEntera ? "Ocultar la letra" : "Ver letra completa"}
          </button>
        )}
      </section>
    </>
  );
}
