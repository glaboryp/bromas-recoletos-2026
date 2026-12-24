"use client";

import { useEffect, useEffectEvent, useRef, useSyncExternalStore } from "react";
import { MUSICAS, sintetizar } from "@/lib/ritmo";

const CLAVE = "wrapped-silencio";
const VOLUMEN = 0.35;
const HERCIOS = 24000;
let enMemoria = false;
const muestras: Float32Array<ArrayBuffer>[] = [];
const preparar = (cual: number) => (muestras[cual] ??= sintetizar(HERCIOS, cual));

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
  const volumen = new GainNode(contexto, { gain: 0 });
  volumen.connect(contexto.destination);
  return { contexto, volumen, pista: null as Pista | null };
}

type Pista = { cual: number; nivel: GainNode; fuente: AudioBufferSourceNode };
type Equipo = ReturnType<typeof encender>;

function poner(equipo: Equipo, cual: number) {
  const { contexto, volumen, pista } = equipo;
  if (pista?.cual === cual) return;
  const ahora = contexto.currentTime;
  if (pista) {
    pista.nivel.gain.setTargetAtTime(0, ahora, 0.4);
    pista.fuente.stop(ahora + 3);
  }
  const buffer = contexto.createBuffer(1, preparar(cual).length, HERCIOS);
  buffer.copyToChannel(preparar(cual), 0);
  const nivel = new GainNode(contexto, { gain: pista ? 0 : 1 });
  nivel.gain.setTargetAtTime(1, ahora, 0.4);
  const fuente = new AudioBufferSourceNode(contexto, { buffer, loop: true });
  fuente.connect(nivel).connect(volumen);
  fuente.start();
  equipo.pista = { cual, nivel, fuente };
}

export function Musica({ sonando, cual }: { sonando: boolean; cual: number }) {
  const equipo = useRef<Equipo | null>(null);
  const silencio = useSyncExternalStore(alCambiarSilencio, leerSilencio, () => false);
  const hayAudio = useSyncExternalStore(alCambiarSilencio, () => "AudioContext" in window, () => true);

  const ajustar = useEffectEvent(() => {
    if (!equipo.current) return;
    const { contexto, volumen } = equipo.current;
    poner(equipo.current, cual);
    volumen.gain.setTargetAtTime(sonando && !silencio ? VOLUMEN : 0, contexto.currentTime, sonando && !silencio ? 0.5 : 0.08);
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
    window.addEventListener("click", alTocar);
    window.addEventListener("keydown", alPulsar);
    document.addEventListener("visibilitychange", alOcultar);
    return () => {
      window.removeEventListener("click", alTocar);
      window.removeEventListener("keydown", alPulsar);
      document.removeEventListener("visibilitychange", alOcultar);
      equipo.current?.contexto.close();
      equipo.current = null;
    };
  }, []);

  useEffect(() => ajustar(), [sonando, silencio, cual]);

  // Synthesizing takes a moment: have this one ready before the first tap and the next one before its turn.
  useEffect(() => {
    const esperas = [setTimeout(preparar, 500, cual), setTimeout(preparar, 5000, (cual + 1) % MUSICAS.length)];
    return () => esperas.forEach(clearTimeout);
  }, [cual]);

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
