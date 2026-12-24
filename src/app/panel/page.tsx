import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DescargarTodas, DescargarUna } from "@/components/Descargas";
import { Logo } from "@/components/Logo";
import { listarCanciones } from "@/lib/almacen";
import { haySesion } from "@/lib/sesion";
import { salirDelPanel } from "./acciones";
import { BotonBorrar } from "./BotonBorrar";
import estilos from "./panel.module.css";

export const metadata: Metadata = { title: "Panel" };

export default async function Panel() {
  if (!(await haySesion())) redirect("/panel/entrar");
  const canciones = await listarCanciones();
  return (
    <main className="pagina">
      <div className={estilos.cabecera}>
        <Logo />
        <form action={salirDelPanel}>
          <button className="enlace">Salir</button>
        </form>
      </div>
      <h1 className={estilos.titulo}>Panel de canciones</h1>
      <div className={estilos.acciones}>
        <Link href="/panel/nueva" className="boton">
          Añadir canción
        </Link>
        {canciones.length > 0 && <DescargarTodas canciones={canciones} />}
      </div>
      {canciones.length > 0 && (
        <p className={estilos.imprimir}>
          Imprime a tamaño real (100 %). Si lo haces a doble cara, elige girar por el borde largo.
        </p>
      )}
      {canciones.length === 0 && <p className={estilos.hoja}>Todavía no hay canciones. Añade la primera.</p>}
      <ul className={estilos.lista}>
        {canciones.map((cancion) => (
          <li key={cancion.slug} className={estilos.cancion}>
            <Image src={cancion.caratulaUrl} alt="" width={96} height={96} />
            <div>
              <h2>{cancion.titulo}</h2>
              <p>
                Para {cancion.para}
                {!cancion.audioUrl && ". Falta el audio."}
              </p>
            </div>
            <div className={estilos.acciones}>
              <Link href={`/panel/${cancion.slug}`}>Editar</Link>
              <Link href={`/canciones/${cancion.slug}`}>Ver</Link>
              <DescargarUna cancion={cancion} />
              <BotonBorrar slug={cancion.slug} titulo={cancion.titulo} />
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
