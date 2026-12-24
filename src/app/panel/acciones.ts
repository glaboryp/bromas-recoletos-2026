"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { borrarCancion, crearCancion, editarCancion } from "@/lib/almacen";
import { type DatosCancion, validarDatos } from "@/lib/canciones";
import { entrar, haySesion, salir } from "@/lib/sesion";

export type Resultado = { ok: true; slug: string } | { ok: false; error: string };

const CADUCADA: Resultado = {
  ok: false,
  error: "La sesión ha caducado. Entra de nuevo en otra pestaña y vuelve a guardar.",
};

function renovar(slug: string) {
  revalidatePath("/");
  revalidatePath(`/canciones/${slug}`);
}

export async function guardar(slug: string | null, entrada: DatosCancion): Promise<Resultado> {
  if (!(await haySesion())) return CADUCADA;
  const validado = validarDatos(entrada, slug === null);
  if (!validado.ok) return validado;
  try {
    const cancion = slug === null ? await crearCancion(validado.datos) : await editarCancion(slug, validado.datos);
    renovar(cancion.slug);
    return { ok: true, slug: cancion.slug };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "No se ha podido guardar. Prueba otra vez en un momento." };
  }
}

export async function borrar(slug: string): Promise<Resultado> {
  if (!(await haySesion())) return CADUCADA;
  try {
    await borrarCancion(slug);
    renovar(slug);
    return { ok: true, slug };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "No se ha podido borrar. Prueba otra vez en un momento." };
  }
}

export async function entrarEnPanel(_: string | null, formulario: FormData): Promise<string | null> {
  if (await entrar(String(formulario.get("clave") ?? ""))) redirect("/panel");
  return "La contraseña no es correcta.";
}

export async function salirDelPanel() {
  await salir();
  redirect("/");
}
