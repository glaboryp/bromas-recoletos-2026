import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SITIO } from "@/lib/sitio";
import "./globals.css";

const titulo = localFont({ src: "../../public/fuentes/titulo.ttf", variable: "--titulo" });
const texto = localFont({ src: "../../public/fuentes/texto.ttf", variable: "--texto" });

export const metadata: Metadata = {
  metadataBase: new URL(SITIO),
  title: { default: "Bromas de Reyes 2026", template: "%s · Recoletos" },
  description: "Las canciones de Reyes de Recoletos.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${titulo.variable} ${texto.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
