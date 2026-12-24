import QRCode from "qrcode";
import { urlCancion } from "./sitio";

export async function qrPng(slug: string): Promise<Uint8Array> {
  const url = await QRCode.toDataURL(urlCancion(slug), {
    errorCorrectionLevel: "M",
    margin: 4,
    width: 1024,
    color: { dark: "#04302a", light: "#ffffff" },
  });
  return Uint8Array.from(atob(url.split(",")[1]), (c) => c.charCodeAt(0));
}
