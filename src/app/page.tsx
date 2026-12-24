import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { hayPantallas, listarCanciones } from "@/lib/almacen";
import { tituloVisible } from "@/lib/canciones";
import estilos from "./inicio.module.css";

export const dynamic = "force-static";

export default async function Inicio() {
  const [canciones, hayWrapped] = await Promise.all([listarCanciones(), hayPantallas()]);
  return (
    <main className={`pagina ${estilos.inicio}`}>
      <Logo />
      <Image src="/roscon.svg" alt="" width={740} height={740} unoptimized priority className={estilos.roscon} />
      <div className={estilos.presentacion}>
        <h1>
          Bromas de <br />
          Reyes 2026
        </h1>
        <p>{canciones.length ? "Una canción para cada una. Elige una funda y dale al play." : "Todavía no hay canciones."}</p>
        {hayWrapped && (
          <Link href="/wrapped" className={`boton ${estilos.wrapped}`}>
            Ver el Wrapped
          </Link>
        )}
      </div>
      <ul className={estilos.fundas}>
        {canciones.map((cancion, i) => (
          <li key={cancion.slug}>
            <Link href={`/canciones/${cancion.slug}`}>
              <div className={estilos.funda}>
                <Image src="/roscon.svg" alt="" width={300} height={300} unoptimized className={estilos.disco} />
                <Image
                  src={cancion.caratulaUrl ?? "/sin-caratula.svg"}
                  alt={cancion.caratulaUrl ? `Carátula de ${tituloVisible(cancion)}` : ""}
                  width={600}
                  height={600}
                  sizes="(min-width: 900px) 270px, 45vw"
                  priority={i < 2}
                  className={estilos.caratula}
                />
              </div>
              <h2>{tituloVisible(cancion)}</h2>
              {cancion.titulo && <p>Para {cancion.para}</p>}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
