export type Cancion = {
  slug: string;
  titulo: string;
  para: string;
  letra: string;
  caratulaUrl: string;
  audioUrl: string | null;
  creadaEn: string;
};

export type DatosCancion = Pick<Cancion, "titulo" | "para" | "letra"> & { caratulaUrl?: string; audioUrl?: string };

export function crearSlug(titulo: string, ocupados: string[]): string {
  const base =
    titulo
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-/, "")
      .slice(0, 60)
      .replace(/-$/, "") || "cancion";
  let slug = base;
  for (let n = 2; ocupados.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
}

export function normalizarLetra(letra: string): string {
  return letra
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\n]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^\n+|\n+$/g, "");
}

function esArchivo(valor: unknown, extension: RegExp): valor is string {
  if (typeof valor !== "string" || !URL.canParse(valor)) return false;
  const url = new URL(valor);
  return url.protocol === "https:" && url.host.endsWith(".public.blob.vercel-storage.com") && extension.test(url.pathname);
}

export function validarDatos(entrada: unknown, esNueva: boolean): { ok: true; datos: DatosCancion } | { ok: false; error: string } {
  const e = (entrada ?? {}) as Record<string, unknown>;
  const texto = (v: unknown) => (typeof v === "string" ? v.normalize("NFC") : "");
  const titulo = texto(e.titulo).trim();
  const para = texto(e.para).trim();
  const letra = normalizarLetra(texto(e.letra));
  const { caratulaUrl, audioUrl } = e;

  if (!titulo) return { ok: false, error: "Falta el título." };
  if (titulo.length > 80) return { ok: false, error: "El título no puede pasar de 80 caracteres." };
  if (!para) return { ok: false, error: "Falta para quién es la canción." };
  if (para.length > 60) return { ok: false, error: "«Para quién» no puede pasar de 60 caracteres." };
  if (!letra) return { ok: false, error: "Falta la letra." };
  if (letra.length > 10_000) return { ok: false, error: "La letra es demasiado larga." };
  if (caratulaUrl === undefined && esNueva) return { ok: false, error: "Falta la carátula." };
  if (caratulaUrl !== undefined && !esArchivo(caratulaUrl, /\.jpg$/)) return { ok: false, error: "La carátula no es válida." };
  if (audioUrl !== undefined && !esArchivo(audioUrl, /\.(mp3|m4a)$/)) return { ok: false, error: "El audio no es válido." };

  return { ok: true, datos: { titulo, para, letra, caratulaUrl, audioUrl } };
}

export function ultimasVersiones(pathnames: string[]): { vigentes: Record<string, string>; obsoletas: string[] } {
  const version = (p: string) => Number(p.match(/\/(\d+)\.json$/)?.[1]);
  const vigentes: Record<string, string> = {};
  for (const p of pathnames) {
    const slug = p.split("/").at(-2)!;
    if (!vigentes[slug] || version(p) > version(vigentes[slug])) vigentes[slug] = p;
  }
  return { vigentes, obsoletas: pathnames.filter((p) => !Object.values(vigentes).includes(p)) };
}
