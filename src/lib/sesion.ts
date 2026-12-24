import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "panel";
const DURACION = 30 * 24 * 60 * 60;

const clavePanel = () => process.env.PANEL_PASSWORD ?? "";
const iguales = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export const crearFirma = (caduca: number, clave: string) =>
  `${caduca}.${createHmac("sha256", clave).update(String(caduca)).digest("hex")}`;

export function firmaValida(cookie: string | undefined, clave: string, ahora: number): boolean {
  if (!cookie || !clave) return false;
  const caduca = Number(cookie.split(".")[0]);
  return caduca > ahora && iguales(cookie, crearFirma(caduca, clave));
}

export async function haySesion(): Promise<boolean> {
  return firmaValida((await cookies()).get(COOKIE)?.value, clavePanel(), Date.now());
}

export async function entrar(clave: string): Promise<boolean> {
  if (!clavePanel() || !iguales(clave, clavePanel())) return false;
  (await cookies()).set(COOKIE, crearFirma(Date.now() + DURACION * 1000, clavePanel()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: DURACION,
    path: "/",
  });
  return true;
}

export async function salir(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
