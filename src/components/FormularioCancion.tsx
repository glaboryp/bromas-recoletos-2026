"use client";

import { upload } from "@vercel/blob/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useRef, useState } from "react";
import { guardar } from "@/app/panel/acciones";
import estilos from "@/app/panel/panel.module.css";
import { comprobarAudio, LADO_RECOMENDADO, prepararCaratula } from "@/lib/archivos";
import { type Cancion, normalizarLetra } from "@/lib/canciones";
import { escribirTiempos, leerTiempos } from "@/lib/karaoke";

type Errores = { caratula?: string; audio?: string; general?: string };

export function FormularioCancion({ raiz, cancion }: { raiz: string; cancion?: Cancion }) {
  const router = useRouter();
  const [errores, setErrores] = useState<Errores>({});
  const [caratula, setCaratula] = useState<{ jpeg: Blob; vista: string } | null>(null);
  const [avisoCaratula, setAvisoCaratula] = useState("");
  const [progreso, setProgreso] = useState<{ texto: string; valor: number } | null>(null);
  const [preparando, setPreparando] = useState(false);
  const [avisoPapel, setAvisoPapel] = useState("");
  const [tiemposAntes] = useState(() => escribirTiempos(cancion?.tiempos ?? [], cancion?.letra ?? ""));
  const subidos = useRef(new Map<Blob, string>());

  async function elegirCaratula(archivo: File | undefined) {
    setErrores((e) => ({ ...e, caratula: undefined }));
    setAvisoCaratula("");
    setCaratula(null);
    if (!archivo) return;
    setPreparando(true);
    try {
      const { jpeg, lado } = await prepararCaratula(archivo);
      setCaratula({ jpeg, vista: URL.createObjectURL(jpeg) });
      if (lado < LADO_RECOMENDADO) setAvisoCaratula(`Mide ${lado} px y en papel puede verse borrosa. Mejor de ${LADO_RECOMENDADO} px o más.`);
    } catch (error) {
      setErrores((e) => ({ ...e, caratula: (error as Error).message }));
    }
    setPreparando(false);
  }

  async function revisarPapel(campos: FormData) {
    const { caracteresSinFuente, letraCabe } = await import("@/lib/funda");
    const [fuenteTitulo, fuente] = await Promise.all(
      ["titulo", "texto"].map(async (f) => new Uint8Array(await (await fetch(`/fuentes/${f}.ttf`)).arrayBuffer())),
    );
    const letra = String(campos.get("letra"));
    const faltan = new Set([
      ...(await caracteresSinFuente(String(campos.get("titulo")), fuenteTitulo)),
      ...(await caracteresSinFuente(`${campos.get("para")}${letra}`, fuente)),
    ]);
    const avisos = [];
    if (faltan.size) avisos.push(`En la funda impresa no saldrán estos caracteres: ${[...faltan].join(" ")}`);
    if (!(await letraCabe(normalizarLetra(letra), fuente))) avisos.push("La letra es demasiado larga para la funda impresa. En la web se verá entera.");
    setAvisoPapel(avisos.join(" "));
  }

  async function subir(archivo: Blob, extension: "jpg" | "mp3" | "m4a", texto: string) {
    const previo = subidos.current.get(archivo);
    if (previo) return previo;
    setProgreso({ texto, valor: 0 });
    const { url } = await upload(`${raiz}archivos/${crypto.randomUUID()}.${extension}`, archivo, {
      access: "public",
      handleUploadUrl: "/api/subida",
      contentType: { jpg: "image/jpeg", mp3: "audio/mpeg", m4a: "audio/mp4" }[extension],
      onUploadProgress: ({ percentage }) => setProgreso({ texto, valor: percentage }),
    }).catch(() => {
      throw new Error(
        "No se ha podido subir el archivo. Revisa la conexión o, si la sesión ha caducado, entra de nuevo en otra pestaña. Después vuelve a guardar: lo que has escrito sigue aquí.",
      );
    });
    subidos.current.set(archivo, url);
    return url;
  }

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const campos = new FormData(evento.currentTarget);
    const audio = campos.get("audio") as File;
    const hayAudio = audio.size > 0 || audio.name !== "";
    const errorAudio = hayAudio ? comprobarAudio(audio) : null;
    if (errorAudio) return setErrores((e) => ({ ...e, audio: errorAudio }));
    if (errores.caratula) return setErrores((e) => ({ ...e, audio: undefined, general: "Cambia la carátula antes de guardar: la que has elegido no se puede usar." }));

    // Unchanged texts are not sent, so a stale form cannot undo what somebody else saved.
    const cambiado = (campo: "titulo" | "para" | "letra") => {
      const valor = String(campos.get(campo));
      return cancion && normalizarLetra(valor) === normalizarLetra(cancion[campo]) ? undefined : valor;
    };

    const textoTiempos = normalizarLetra(String(campos.get("tiempos")));
    const leidos = textoTiempos === normalizarLetra(tiemposAntes) ? null : leerTiempos(textoTiempos, normalizarLetra(String(campos.get("letra"))));
    if (leidos && !leidos.ok) return setErrores({ general: leidos.error });

    setErrores({});
    setProgreso({ texto: "Guardando…", valor: 0 });
    try {
      const caratulaUrl = caratula ? await subir(caratula.jpeg, "jpg", "Subiendo la carátula…") : undefined;
      const extension = audio.name.toLowerCase().endsWith(".m4a") ? "m4a" : "mp3";
      const audioUrl = hayAudio ? await subir(audio, extension, "Subiendo el audio…") : undefined;
      setProgreso({ texto: "Guardando…", valor: 100 });
      const resultado = await guardar(cancion?.slug ?? null, {
        titulo: cambiado("titulo"),
        para: cambiado("para"),
        letra: cambiado("letra"),
        caratulaUrl,
        audioUrl,
        tiempos: leidos?.tiempos,
      });
      if (resultado.ok) return router.push("/panel");
      setErrores({ general: resultado.error });
    } catch (error) {
      setErrores({ general: error instanceof Error && error.message.startsWith("No se ha") ? error.message : "No se ha podido guardar. Revisa la conexión y prueba otra vez." });
    }
    setProgreso(null);
  }

  const vista = caratula?.vista ?? cancion?.caratulaUrl;
  return (
    <form
      onSubmit={alEnviar}
      onBlur={(e) => e.target.matches("#titulo, #para, #letra") && revisarPapel(new FormData(e.currentTarget)).catch(() => {})}
      className={`${estilos.hoja} ${estilos.formulario}`}>
      <p>Para guardar solo hace falta «Para quién». Lo demás se puede completar otro día.</p>
      <div className={estilos.campo}>
        <label htmlFor="titulo">Título</label>
        <input id="titulo" name="titulo" maxLength={80} defaultValue={cancion?.titulo} />
      </div>
      <div className={estilos.campo}>
        <label htmlFor="para">Para quién</label>
        <input id="para" name="para" required maxLength={60} defaultValue={cancion?.para} />
      </div>
      <div className={estilos.campo}>
        <label htmlFor="caratula">Carátula</label>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {vista && <img src={vista} alt="Vista previa de la carátula" />}
        <input id="caratula" type="file" accept="image/*" onChange={(e) => elegirCaratula(e.target.files?.[0])} aria-describedby="caratula-ayuda" />
        <p id="caratula-ayuda" className={estilos.ayuda}>
          Cuadrada, o se recortará por el centro. {avisoCaratula}
        </p>
        {errores.caratula && <p className="error" role="alert">{errores.caratula}</p>}
      </div>
      <div className={estilos.campo}>
        <label htmlFor="letra">Letra</label>
        <textarea id="letra" name="letra" maxLength={10000} defaultValue={cancion?.letra} />
      </div>
      <div className={estilos.campo}>
        <label htmlFor="audio">Audio</label>
        <input id="audio" name="audio" type="file" accept=".mp3,.m4a,audio/mpeg,audio/mp4" aria-describedby="audio-ayuda" />
        <p id="audio-ayuda" className={estilos.ayuda}>
          MP3 o M4A, hasta 20 MB. {cancion?.audioUrl ? "Ya hay un audio: elige otro solo si quieres cambiarlo." : "Puedes añadirlo más tarde."}
        </p>
        {errores.audio && <p className="error" role="alert">{errores.audio}</p>}
      </div>
      <div className={estilos.campo}>
        <label htmlFor="tiempos">Tiempos de la letra</label>
        <textarea id="tiempos" name="tiempos" defaultValue={tiemposAntes} aria-describedby="tiempos-ayuda" />
        <p id="tiempos-ayuda" className={estilos.ayuda}>
          Opcional. Un verso por línea, con el momento en que empieza: 1:02,5. El texto de al lado es solo una guía. Sin tiempos, o si no hay uno por verso, la letra no sale como karaoke.
        </p>
      </div>
      <p role="status">{avisoPapel}</p>
      {errores.general && <p className="error" role="alert">{errores.general}</p>}
      {progreso && (
        <div role="status">
          <p>{progreso.texto}</p>
          <progress className={estilos.progreso} max={100} value={progreso.valor} />
        </div>
      )}
      <div className={estilos.acciones}>
        <button className="boton" disabled={progreso !== null || preparando}>
          Guardar canción
        </button>
        <Link href="/panel">Volver sin guardar</Link>
      </div>
    </form>
  );
}
