import { handleUpload } from "@vercel/blob/client";
import { RAIZ } from "@/lib/almacen";
import { haySesion } from "@/lib/sesion";

const MB = 1024 * 1024;
const TIPOS: Record<string, { tipo: string; maximo: number }> = {
  mp3: { tipo: "audio/mpeg", maximo: 20 * MB },
  m4a: { tipo: "audio/mp4", maximo: 20 * MB },
  jpg: { tipo: "image/jpeg", maximo: 10 * MB },
};
const RUTA = new RegExp(`^${RAIZ}archivos/[0-9a-f-]{36}\\.(mp3|m4a|jpg)$`);

export async function POST(request: Request) {
  if (!(await haySesion())) return Response.json({ error: "La sesión ha caducado." }, { status: 401 });
  try {
    const respuesta = await handleUpload({
      request,
      body: await request.json(),
      onBeforeGenerateToken: async (pathname) => {
        const extension = pathname.match(RUTA)?.[1];
        if (!extension) throw new Error("Archivo no admitido.");
        const { tipo, maximo } = TIPOS[extension];
        return { allowedContentTypes: [tipo], maximumSizeInBytes: maximo, allowOverwrite: false };
      },
    });
    return Response.json(respuesta);
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 });
  }
}
