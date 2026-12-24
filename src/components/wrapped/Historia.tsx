"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { type DatosPantalla, FONDOS } from "@/lib/pantallas";
import { pantallaDeHash, pasoDeTecla } from "@/lib/pasos";
import { musicaDe } from "@/lib/ritmo";
import { Escena } from "./Escena";
import estilos from "./Historia.module.css";
import { Musica } from "./Musica";

const fija = (frase: string, remate = ""): DatosPantalla => ({ frase, giro: "", remate, personas: [], fondo: "verde", dibujo: { tipo: "roscon" } });
const PORTADA = fija("Wrapped Recoletos 2026", "Lo que de verdad ha pasado este año.");
const CIERRE = fija("Feliz día de Reyes");

const alCambiar = (evento: string) => (avisar: () => void) => {
  window.addEventListener(evento, avisar);
  return () => window.removeEventListener(evento, avisar);
};
const alCambiarHash = alCambiar("hashchange");
const alCambiarPantallaCompleta = alCambiar("fullscreenchange");

const ampliar = () => document.documentElement.requestFullscreen?.().catch(() => {});

export function Historia({ pantallas }: { pantallas: DatosPantalla[] }) {
  const todas = [PORTADA, ...pantallas, CIERRE];
  const total = todas.length;
  const hash = useSyncExternalStore(alCambiarHash, () => location.hash, () => "");
  const sePuedeAmpliar = useSyncExternalStore(alCambiarPantallaCompleta, () => document.fullscreenEnabled && !document.fullscreenElement, () => false);
  const actual = pantallaDeHash(hash, total);

  const ir = (paso: number) => {
    const destino = Math.min(Math.max(pantallaDeHash(location.hash, total) + paso, 0), total - 1);
    history.replaceState(null, "", `#${destino + 1}`);
    window.dispatchEvent(new Event("hashchange"));
  };

  useEffect(() => {
    const alPulsar = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.repeat) {
        if (e.key !== "Tab") e.preventDefault();
        return;
      }
      if (e.key === " " && (e.target as Element).closest("a, button")) return;
      if (e.key.toLowerCase() === "f" && !document.fullscreenElement) ampliar();
      const paso = pasoDeTecla(e.key);
      if (!paso) return;
      e.preventDefault();
      ir(paso);
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  });

  return (
    // Keeps clicks from focusing a button, which would then catch the space bar.
    <main className={estilos.historia} style={{ color: FONDOS[todas[actual].fondo].texto }} onMouseDown={(e) => e.preventDefault()}>
      <div aria-live="polite" className={estilos.escena}>
        <Escena key={actual} pantalla={todas[actual]} />
      </div>
      <div className={estilos.rayas} aria-hidden="true">
        {todas.map((_, i) => (
          <i key={i} data-vista={i <= actual} />
        ))}
      </div>
      <button type="button" className={estilos.anterior} onClick={() => ir(-1)} aria-label="Anterior" />
      <button type="button" className={estilos.siguiente} onClick={() => ir(1)} aria-label="Siguiente" />
      <div className={estilos.controles}>
        <Musica sonando={actual > 0} cual={musicaDe(actual)} />
        {sePuedeAmpliar && (
          <button type="button" className={estilos.ampliar} onClick={ampliar} aria-label="Pantalla completa">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
            </svg>
          </button>
        )}
      </div>
      {actual === total - 1 && (
        <Link href="/" className={`boton ${estilos.salida}`}>
          Ver todas las canciones
        </Link>
      )}
    </main>
  );
}
