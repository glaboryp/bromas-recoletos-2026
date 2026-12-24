import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Logo } from "@/components/Logo";
import { Reproductor } from "@/components/Reproductor";
import { obtenerCancion } from "@/lib/almacen";
import { tituloVisible } from "@/lib/canciones";
import estilos from "./cancion.module.css";

export const dynamic = "force-static";

const leerCancion = cache(obtenerCancion);

export const generateStaticParams = () => [];

export async function generateMetadata({ params }: PageProps<"/canciones/[slug]">): Promise<Metadata> {
  const cancion = await leerCancion((await params).slug);
  if (!cancion) return {};
  const description = `Para ${cancion.para}`;
  const title = tituloVisible(cancion);
  return { title, description, openGraph: { title, description, images: cancion.caratulaUrl ?? [] } };
}

export default async function PaginaCancion({ params }: PageProps<"/canciones/[slug]">) {
  const cancion = await leerCancion((await params).slug);
  if (!cancion) notFound();
  return (
    <main className="pagina">
      <Logo />
      <Link href="/" className={estilos.volver}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M17 10H3M9 4 3 10l6 6" />
        </svg>
        Todas las canciones
      </Link>
      <div className={estilos.columnas}>
        <Reproductor cancion={cancion} />
        <section className={estilos.letra} aria-label="Letra">
          {cancion.letra || "La letra llega muy pronto."}
        </section>
      </div>
    </main>
  );
}
