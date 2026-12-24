import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Historia } from "@/components/wrapped/Historia";
import { listarPantallas } from "@/lib/almacen";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "Wrapped 2026" };

export default async function Wrapped() {
  const pantallas = await listarPantallas();
  if (pantallas.length) return <Historia pantallas={pantallas} />;
  return (
    <main className="pagina">
      <Logo />
      <h1 style={{ margin: "40px 0 24px", fontSize: "2.75rem" }}>Todavía no hay nada que contar.</h1>
      <Link href="/">Ver todas las canciones</Link>
    </main>
  );
}
