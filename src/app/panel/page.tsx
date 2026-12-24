import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DescargarTodas, DescargarUna } from "@/components/Descargas";
import { Logo } from "@/components/Logo";
import { listarCanciones } from "@/lib/almacen";
import { esImprimible, queFalta, tituloVisible } from "@/lib/canciones";
import { haySesion } from "@/lib/sesion";
import { borrar, salirDelPanel } from "./acciones";
import { BotonBorrar } from "./BotonBorrar";
import estilos from "./panel.module.css";

export const metadata: Metadata = { title: "Panel" };

export default async function Panel() {
  if (!(await haySesion())) redirect("/panel/entrar");
  const canciones = await listarCanciones();
  const imprimibles = canciones.filter(esImprimible);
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
        {imprimibles.length > 0 && <DescargarTodas canciones={imprimibles} />}
        <Link href="/panel/wrapped">Wrapped</Link>
      </div>
      {canciones.length > 0 && (
        <p className={estilos.imprimir}>
          {imprimibles.length < canciones.length &&
            `Fundas listas para imprimir: ${imprimibles.length} de ${canciones.length}. Las demás necesitan título, carátula y letra. `}
          Imprime a tamaño real (100 %). Si lo haces a doble cara, elige girar por el borde largo.
        </p>
      )}
      {canciones.length === 0 && <p className={estilos.hoja}>Todavía no hay canciones. Añade la primera.</p>}
      <ul className={estilos.lista}>
        {canciones.map((cancion) => (
          <li key={cancion.slug} className={estilos.cancion}>
            <Image src={cancion.caratulaUrl ?? "/sin-caratula.svg"} alt="" width={96} height={96} />
            <div>
              <h2>{tituloVisible(cancion)}</h2>
              <p>
                Para {cancion.para}
                {queFalta(cancion).length > 0 && `. Falta: ${queFalta(cancion).join(", ")}.`}
              </p>
            </div>
            <div className={estilos.acciones}>
              <Link href={`/panel/${cancion.slug}`}>Editar</Link>
              <Link href={`/canciones/${cancion.slug}`}>Ver</Link>
              <DescargarUna cancion={cancion} />
              <BotonBorrar
                nombre={tituloVisible(cancion)}
                aviso="El QR impreso de esta canción dejará de funcionar."
                accion={borrar.bind(null, cancion.slug)}
              />
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
