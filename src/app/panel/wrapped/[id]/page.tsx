import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { FormularioPantalla } from "@/components/FormularioPantalla";
import { Logo } from "@/components/Logo";
import { listarCanciones, obtenerPantalla } from "@/lib/almacen";
import { haySesion } from "@/lib/sesion";
import estilos from "../../panel.module.css";

export const metadata: Metadata = { title: "Editar pantalla" };

export default async function EditarPantalla({ params }: PageProps<"/panel/wrapped/[id]">) {
  if (!(await haySesion())) redirect("/panel/entrar");
  const { id } = await params;
  const [pantalla, canciones] = await Promise.all([obtenerPantalla(id), listarCanciones()]);
  if (!pantalla) notFound();
  return (
    <main className="pagina">
      <Logo />
      <h1 className={estilos.titulo}>Editar pantalla</h1>
      <FormularioPantalla canciones={canciones.map(({ slug, para }) => ({ slug, para }))} pantalla={pantalla} />
    </main>
  );
}
