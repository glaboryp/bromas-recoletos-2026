import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { FormularioCancion } from "@/components/FormularioCancion";
import { Logo } from "@/components/Logo";
import { obtenerCancion, RAIZ } from "@/lib/almacen";
import { haySesion } from "@/lib/sesion";
import estilos from "../panel.module.css";

export const metadata: Metadata = { title: "Editar canción" };

export default async function Editar({ params }: PageProps<"/panel/[slug]">) {
  if (!(await haySesion())) redirect("/panel/entrar");
  const cancion = await obtenerCancion((await params).slug);
  if (!cancion) notFound();
  return (
    <main className="pagina">
      <Logo />
      <h1 className={estilos.titulo}>Editar canción</h1>
      <FormularioCancion raiz={RAIZ} cancion={cancion} />
    </main>
  );
}
