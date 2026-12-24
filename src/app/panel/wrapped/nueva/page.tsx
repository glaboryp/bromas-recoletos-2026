import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FormularioPantalla } from "@/components/FormularioPantalla";
import { Logo } from "@/components/Logo";
import { listarCanciones } from "@/lib/almacen";
import { haySesion } from "@/lib/sesion";
import estilos from "../../panel.module.css";

export const metadata: Metadata = { title: "Añadir pantalla" };

export default async function NuevaPantalla() {
  if (!(await haySesion())) redirect("/panel/entrar");
  const canciones = (await listarCanciones()).map(({ slug, para }) => ({ slug, para }));
  return (
    <main className="pagina">
      <Logo />
      <h1 className={estilos.titulo}>Añadir pantalla</h1>
      <FormularioPantalla canciones={canciones} />
    </main>
  );
}
