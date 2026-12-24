import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "No encontrada" };

export default function NoEncontrada() {
  return (
    <main className="pagina">
      <Logo />
      <h1 style={{ margin: "48px 0 16px", fontSize: "3rem" }}>Esta canción no está</h1>
      <p style={{ marginBottom: 24 }}>Puede que la dirección esté mal o que la hayan quitado.</p>
      <Link href="/" className="boton">
        Ver todas las canciones
      </Link>
    </main>
  );
}
