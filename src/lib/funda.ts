import fontkit from "@pdf-lib/fontkit";
import { clip, endPath, PDFDocument, type PDFFont, type PDFImage, type PDFPage, popGraphicsState, pushGraphicsState, rectangle, rgb } from "pdf-lib";
import type { Cancion } from "./canciones";
import { ajustarLetra, INTERLINEADO, partirLineas, SEPARACION } from "./letra";
import { qrPng } from "./qr";

export type DatosFunda = { cancion: Cancion; caratula: Uint8Array };
export type Recursos = { titulo: Uint8Array; texto: Uint8Array; roscon: Uint8Array; logo: Uint8Array };

export class LetraNoCabe extends Error {
  constructor(public titulo: string) {
    super(`La letra de «${titulo}» es demasiado larga para la funda. Acórtala un poco.`);
  }
}

const mm = (v: number) => (v * 72) / 25.4;
const A4: [number, number] = [mm(210), mm(297)];
const LADO = mm(210);
const BASE = mm(43.5);
const BORDE = mm(12);
const CAJA = { ancho: LADO - BORDE * 2, alto: mm(100) };
const TECHO_LETRA = BASE + LADO - mm(62);
const TINTA = rgb(0.016, 0.188, 0.165);
const CORTE = rgb(0.6, 0.6, 0.6);

export async function caracteresSinFuente(texto: string, fuente: Uint8Array): Promise<string[]> {
  const tabla = fontkit.create(fuente);
  const faltan = [...texto.normalize("NFC")].filter((c) => !/[\s\p{Cf}\uFE0F]/u.test(c) && !tabla.hasGlyphForCodePoint(c.codePointAt(0)!));
  return [...new Set(faltan)];
}

function medidor(fuente: PDFFont) {
  const anchos = new Map<string, number>();
  return (texto: string, pt: number) => {
    let ancho = anchos.get(texto);
    if (ancho === undefined) anchos.set(texto, (ancho = fuente.widthOfTextAtSize(texto, 1)));
    return ancho * pt;
  };
}

export async function letraCabe(letra: string, fuente: Uint8Array): Promise<boolean> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  return ajustarLetra(letra, CAJA, medidor(await pdf.embedFont(fuente))) !== null;
}

function lineasDeCorte(pagina: PDFPage) {
  for (const y of [BASE - 0.5, BASE + LADO + 0.5]) {
    pagina.drawLine({ start: { x: 0, y }, end: { x: LADO, y }, thickness: 0.5, color: CORTE });
  }
}

function dibujarTitulo(pagina: PDFPage, titulo: string, para: string, fuentes: { titulo: PDFFont; texto: PDFFont }) {
  const ancho = mm(126);
  for (let pt = 42; pt >= 14; pt -= 2) {
    const lineas = partirLineas(titulo, ancho, pt, medidor(fuentes.titulo));
    if (!lineas || (lineas.length * pt * 1.08 > mm(34) && pt > 14)) continue;
    let y = BASE + LADO - mm(13) - pt * 0.8;
    for (const linea of lineas) {
      pagina.drawText(linea, { x: BORDE, y, size: pt, font: fuentes.titulo, color: TINTA });
      y -= pt * 1.08;
    }
    pagina.drawText(para, { x: BORDE, y: y + pt * 1.08 - mm(9), size: 15, font: fuentes.texto, color: TINTA });
    return;
  }
}

function dibujarImagen(pagina: PDFPage, imagen: PDFImage, x: number, y: number, ancho: number) {
  pagina.drawImage(imagen, { x, y, width: ancho, height: (ancho * imagen.height) / imagen.width });
}

export async function crearFundas(fundas: DatosFunda[], recursos: Recursos): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const fuentes = { titulo: await pdf.embedFont(recursos.titulo), texto: await pdf.embedFont(recursos.texto) };
  const roscon = await pdf.embedPng(recursos.roscon);
  const logo = await pdf.embedPng(recursos.logo);
  const imprimible = async (texto: string, fuente: Uint8Array) => {
    const faltan = await caracteresSinFuente(texto, fuente);
    return [...texto.normalize("NFC")].filter((c) => !faltan.includes(c) && !/\p{Cf}|\uFE0F/u.test(c)).join("").trim();
  };

  for (const { cancion, caratula } of fundas) {
    const letra = await imprimible(cancion.letra, recursos.texto);
    const ajuste = ajustarLetra(letra, CAJA, medidor(fuentes.texto));
    if (!ajuste) throw new LetraNoCabe(cancion.titulo);

    const portada = pdf.addPage(A4);
    portada.drawImage(await pdf.embedJpg(caratula), { x: 0, y: BASE, width: LADO, height: LADO });
    lineasDeCorte(portada);

    const dorso = pdf.addPage(A4);
    dorso.pushOperators(pushGraphicsState(), rectangle(0, BASE, LADO, LADO), clip(), endPath());
    dibujarImagen(dorso, roscon, mm(148), BASE + LADO - mm(52), mm(104));
    dorso.pushOperators(popGraphicsState());

    const titulo = await imprimible(cancion.titulo, recursos.titulo);
    const para = await imprimible(`Para ${cancion.para}`, recursos.texto);
    dibujarTitulo(dorso, titulo, para, fuentes);

    const { pt, columnas } = ajuste;
    const anchoColumna = (CAJA.ancho - SEPARACION * (columnas.length - 1)) / columnas.length;
    columnas.forEach((columna, i) =>
      columna.forEach((linea, j) =>
        dorso.drawText(linea, {
          x: BORDE + i * (anchoColumna + SEPARACION),
          y: TECHO_LETRA - pt - j * pt * INTERLINEADO,
          size: pt,
          font: fuentes.texto,
          color: TINTA,
        }),
      ),
    );

    dibujarImagen(dorso, logo, BORDE, BASE + mm(13), mm(56));
    dibujarImagen(dorso, await pdf.embedPng(await qrPng(cancion.slug)), LADO - mm(46), BASE + mm(8), mm(38));
    lineasDeCorte(dorso);
  }
  return pdf.save();
}
