import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FormularioCancion } from "@/components/FormularioCancion";
import { Logo } from "@/components/Logo";
import { RAIZ } from "@/lib/almacen";
import { haySesion } from "@/lib/sesion";
import estilos from "../panel.module.css";

export const metadata: Metadata = { title: "Añadir canción" };

export default async function Nueva() {
  if (!(await haySesion())) redirect("/panel/entrar");
  return (
    <main className="pagina">
      <Logo />
      <h1 className={estilos.titulo}>Añadir canción</h1>
      <FormularioCancion raiz={RAIZ} />
    </main>
  );
}
