"use server";

import { revalidatePath } from "next/cache";
import { borrarPantalla, guardarPantalla, moverPantalla } from "@/lib/almacen";
import { type DatosPantalla, validarPantalla } from "@/lib/pantallas";
import { haySesion } from "@/lib/sesion";

export type ResultadoPantalla = { ok: true } | { ok: false; error: string };

async function cambiar(tarea: () => Promise<string | void>): Promise<ResultadoPantalla> {
  if (!(await haySesion())) return { ok: false, error: "La sesión ha caducado. Entra de nuevo en otra pestaña y vuelve a guardar." };
  try {
    const error = await tarea();
    if (error) return { ok: false, error };
    revalidatePath("/");
    revalidatePath("/wrapped");
    return { ok: true };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "No se ha podido guardar el cambio. Prueba otra vez en un momento." };
  }
}

export async function guardarEnWrapped(id: string, entrada: DatosPantalla, esNueva: boolean): Promise<ResultadoPantalla> {
  return cambiar(async () => {
    const validada = validarPantalla(entrada);
    if (!validada.ok) return validada.error;
    if (!(await guardarPantalla(id, validada.datos, esNueva))) return "Esta pantalla ya no existe: alguien la ha borrado. Copia el texto y añade una nueva.";
  });
}

export async function moverEnWrapped(id: string, paso: -1 | 1): Promise<ResultadoPantalla> {
  return cambiar(async () => {
    if (paso !== 1 && paso !== -1) return "Ese movimiento no es válido.";
    await moverPantalla(id, paso);
  });
}

export async function borrarDeWrapped(id: string): Promise<ResultadoPantalla> {
  return cambiar(() => borrarPantalla(id));
}
