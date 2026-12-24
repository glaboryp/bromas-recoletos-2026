"use client";

import { useEffect, useEffectEvent, useRef, useSyncExternalStore } from "react";
import { sintetizar } from "@/lib/ritmo";

const CLAVE = "wrapped-silencio";
const VOLUMEN = 0.35;
const HERCIOS = 24000;
let enMemoria = false;
let muestras: Float32Array<ArrayBuffer> | undefined;
const preparar = () => (muestras ??= sintetizar(HERCIOS));

function leerSilencio() {
  try {
    return localStorage.getItem(CLAVE) === "si";
  } catch {
    return enMemoria;
  }
}

function guardarSilencio(silencio: boolean) {
  enMemoria = silencio;
  try {
    localStorage.setItem(CLAVE, silencio ? "si" : "no");
  } catch {}
  window.dispatchEvent(new Event(CLAVE));
}

const alCambiarSilencio = (avisar: () => void) => {
  window.addEventListener(CLAVE, avisar);
  return () => window.removeEventListener(CLAVE, avisar);
};

function encender() {
  const contexto = new AudioContext();
  const bucle = contexto.createBuffer(1, preparar().length, HERCIOS);
  bucle.copyToChannel(preparar(), 0);
  const volumen = new GainNode(contexto, { gain: 0 });
  const fuente = new AudioBufferSourceNode(contexto, { buffer: bucle, loop: true });
  fuente.connect(volumen).connect(contexto.destination);
  fuente.start();
  return { contexto, volumen: volumen.gain };
}

export function Musica({ sonando }: { sonando: boolean }) {
  const equipo = useRef<ReturnType<typeof encender> | null>(null);
  const silencio = useSyncExternalStore(alCambiarSilencio, leerSilencio, () => false);
  const hayAudio = useSyncExternalStore(alCambiarSilencio, () => "AudioContext" in window, () => true);

  const ajustar = useEffectEvent(() => {
    const { contexto, volumen } = equipo.current ?? {};
    volumen?.setTargetAtTime(sonando && !silencio ? VOLUMEN : 0, contexto!.currentTime, sonando && !silencio ? 0.5 : 0.08);
  });

  // Browsers, iPhone above all, only allow sound to start inside a tap or key press.
  const despertar = useEffectEvent(() => {
    if (leerSilencio() || !hayAudio) return;
    equipo.current ??= encender();
    equipo.current.contexto.resume().catch(() => {});
    ajustar();
  });

  useEffect(() => {
    const alPulsar = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "m" && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) guardarSilencio(!leerSilencio());
      despertar();
    };
    const alTocar = () => despertar();
    const alOcultar = () => {
      const contexto = equipo.current?.contexto;
      (document.hidden ? contexto?.suspend() : contexto?.resume())?.catch(() => {});
    };
    const espera = setTimeout(preparar, 500);
    window.addEventListener("click", alTocar);
    window.addEventListener("keydown", alPulsar);
    document.addEventListener("visibilitychange", alOcultar);
    return () => {
      clearTimeout(espera);
      window.removeEventListener("click", alTocar);
      window.removeEventListener("keydown", alPulsar);
      document.removeEventListener("visibilitychange", alOcultar);
      equipo.current?.contexto.close();
      equipo.current = null;
    };
  }, []);

  useEffect(() => ajustar(), [sonando, silencio]);

  if (!hayAudio) return null;
  return (
    <button type="button" onClick={() => guardarSilencio(!silencio)} aria-label={silencio ? "Poner la música" : "Quitar la música"}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6.5 9H3v6h3.5L11 19Z" fill="currentColor" />
        <path d={silencio ? "M16 9.5l5 5M21 9.5l-5 5" : "M15.5 9a4.2 4.2 0 0 1 0 6M18.5 6a8.5 8.5 0 0 1 0 12"} />
      </svg>
    </button>
  );
}
