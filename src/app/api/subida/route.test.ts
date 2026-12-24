import { beforeEach, expect, test, vi } from "vitest";

const { sesion } = vi.hoisted(() => ({ sesion: { abierta: true } }));
vi.mock("@/lib/sesion", () => ({ haySesion: async () => sesion.abierta }));

import { getPayloadFromClientToken } from "@vercel/blob/client";
import { POST } from "./route";

const uuid = "123e4567-e89b-42d3-a456-426614174000";
const pedir = (pathname: string) =>
  POST(
    new Request("http://localhost/api/subida", {
      method: "POST",
      body: JSON.stringify({ type: "blob.generate-client-token", payload: { pathname, clientPayload: null, multipart: false } }),
    }),
  );

beforeEach(() => {
  sesion.abierta = true;
  vi.stubEnv("BLOB_READ_WRITE_TOKEN", "vercel_blob_rw_abc_secreto");
});

test("sin sesión no autoriza", async () => {
  sesion.abierta = false;
  expect((await pedir(`dev/archivos/${uuid}.mp3`)).status).toBe(401);
});

test.each([
  ["mp3", "audio/mpeg", 20],
  ["m4a", "audio/mp4", 20],
  ["jpg", "image/jpeg", 10],
])("autoriza %s con su tipo y su límite", async (ext, tipo, megas) => {
  const respuesta = await pedir(`dev/archivos/${uuid}.${ext}`);
  expect(respuesta.status).toBe(200);
  const { clientToken } = await respuesta.json();
  expect(getPayloadFromClientToken(clientToken)).toMatchObject({
    allowedContentTypes: [tipo],
    maximumSizeInBytes: megas * 1024 * 1024,
    allowOverwrite: false,
  });
});

test.each([`dev/archivos/${uuid}.html`, `archivos/${uuid}.mp3`, "dev/canciones/a/1.json", `dev/archivos/../${uuid}.mp3`])(
  "no autoriza %s",
  async (pathname) => {
    expect((await pedir(pathname)).status).toBe(400);
  },
);
