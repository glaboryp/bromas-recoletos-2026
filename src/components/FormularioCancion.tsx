"use client";

import { upload } from "@vercel/blob/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useRef, useState } from "react";
import { guardar } from "@/app/panel/acciones";
import estilos from "@/app/panel/panel.module.css";
import { comprobarAudio, LADO_RECOMENDADO, prepararCaratula } from "@/lib/archivos";
import { type Cancion, normalizarLetra } from "@/lib/canciones";

type Errores = { caratula?: string; audio?: string; general?: string };

export function FormularioCancion({ raiz, cancion }: { raiz: string; cancion?: Cancion }) {
  const router = useRouter();
  const [errores, setErrores] = useState<Errores>({});
  const [caratula, setCaratula] = useState<{ jpeg: Blob; vista: string } | null>(null);
  const [avisoCaratula, setAvisoCaratula] = useState("");
  const [progreso, setProgreso] = useState<{ texto: string; valor: number } | null>(null);
  const [avisoLetra, setAvisoLetra] = useState("");
  const subidos = useRef(new Map<Blob, string>());

  async function elegirCaratula(archivo: File | undefined) {
    setErrores((e) => ({ ...e, caratula: undefined }));
    setAvisoCaratula("");
    setCaratula(null);
    if (!archivo) return;
    try {
      const { jpeg, lado } = await prepararCaratula(archivo);
      setCaratula({ jpeg, vista: URL.createObjectURL(jpeg) });
      if (lado < LADO_RECOMENDADO) setAvisoCaratula(`Mide ${lado} px y en papel puede verse borrosa. Mejor de ${LADO_RECOMENDADO} px o más.`);
    } catch (error) {
      setErrores((e) => ({ ...e, caratula: (error as Error).message }));
    }
  }

  async function revisarLetra(letra: string) {
    const { caracteresSinFuente, letraCabe } = await import("@/lib/funda");
    const fuente = new Uint8Array(await (await fetch("/fuentes/texto.ttf")).arrayBuffer());
    const faltan = await caracteresSinFuente(letra, fuente);
    const avisos = [];
    if (faltan.length) avisos.push(`En la funda impresa no saldrán estos caracteres: ${faltan.join(" ")}`);
    if (!(await letraCabe(normalizarLetra(letra), fuente))) avisos.push("La letra es demasiado larga para la funda impresa. En la web se verá entera.");
    setAvisoLetra(avisos.join(" "));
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
    if (errorAudio) return setErrores({ audio: errorAudio });
    if (!caratula && !cancion) return setErrores((e) => ({ caratula: e.caratula ?? "Elige una carátula." }));
    if (errores.caratula) return;

    setErrores({});
    setProgreso({ texto: "Guardando…", valor: 0 });
    try {
      const caratulaUrl = caratula ? await subir(caratula.jpeg, "jpg", "Subiendo la carátula…") : cancion!.caratulaUrl;
      const extension = audio.name.toLowerCase().endsWith(".m4a") ? "m4a" : "mp3";
      const audioUrl = hayAudio ? await subir(audio, extension, "Subiendo el audio…") : (cancion?.audioUrl ?? null);
      setProgreso({ texto: "Guardando…", valor: 100 });
      const resultado = await guardar(cancion?.slug ?? null, {
        titulo: String(campos.get("titulo")),
        para: String(campos.get("para")),
        letra: String(campos.get("letra")),
        caratulaUrl,
        audioUrl,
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
    <form onSubmit={alEnviar} className={`${estilos.hoja} ${estilos.formulario}`}>
      <div className={estilos.campo}>
        <label htmlFor="titulo">Título</label>
        <input id="titulo" name="titulo" required maxLength={80} defaultValue={cancion?.titulo} />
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
        <textarea id="letra" name="letra" required maxLength={10000} defaultValue={cancion?.letra} onBlur={(e) => revisarLetra(e.target.value).catch(() => {})} aria-describedby="letra-aviso" />
        <p id="letra-aviso" role="status">
          {avisoLetra}
        </p>
      </div>
      <div className={estilos.campo}>
        <label htmlFor="audio">Audio (opcional)</label>
        <input id="audio" name="audio" type="file" accept=".mp3,.m4a,audio/mpeg,audio/mp4" aria-describedby="audio-ayuda" />
        <p id="audio-ayuda" className={estilos.ayuda}>
          MP3 o M4A, hasta 20 MB. {cancion?.audioUrl ? "Ya hay un audio: elige otro solo si quieres cambiarlo." : "Puedes añadirlo más tarde."}
        </p>
        {errores.audio && <p className="error" role="alert">{errores.audio}</p>}
      </div>
      {errores.general && <p className="error" role="alert">{errores.general}</p>}
      {progreso && (
        <div role="status">
          <p>{progreso.texto}</p>
          <progress className={estilos.progreso} max={100} value={progreso.valor} />
        </div>
      )}
      <div className={estilos.acciones}>
        <button className="boton" disabled={progreso !== null}>
          Guardar canción
        </button>
        <Link href="/panel">Volver sin guardar</Link>
      </div>
    </form>
  );
}
