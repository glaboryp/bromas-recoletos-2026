import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { listarCanciones, listarPantallas } from "@/lib/almacen";
import { quienFalta } from "@/lib/pantallas";
import { haySesion } from "@/lib/sesion";
import estilos from "../panel.module.css";
import { ListaPantallas } from "./ListaPantallas";

export const metadata: Metadata = { title: "Panel del Wrapped" };

export default async function PanelWrapped() {
  if (!(await haySesion())) redirect("/panel/entrar");
  const [canciones, pantallas] = await Promise.all([listarCanciones(), listarPantallas()]);
  const faltan = quienFalta(canciones, pantallas);
  return (
    <main className="pagina">
      <Logo />
      <h1 className={estilos.titulo}>Panel del Wrapped</h1>
      <div className={estilos.acciones}>
        <Link href="/panel/wrapped/nueva" className="boton">
          Añadir pantalla
        </Link>
        {pantallas.length > 0 && <Link href="/wrapped">Ver el Wrapped</Link>}
        <Link href="/panel">Volver a las canciones</Link>
      </div>
      {faltan.length > 0 && (
        <p className={estilos.imprimir}>
          Sin pantalla ({faltan.length}): {faltan.join(", ")}.
        </p>
      )}
      {pantallas.length === 0 && <p className={estilos.hoja}>Todavía no hay pantallas. Añade la primera.</p>}
      <ListaPantallas pantallas={pantallas} />
    </main>
  );
}
