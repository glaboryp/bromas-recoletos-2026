import Image from "next/image";
import type { Dibujo as DatosDibujo, Fondo } from "@/lib/pantallas";
import estilos from "./Dibujos.module.css";

const Roscon = ({ className }: { className: string }) => <Image src="/roscon.svg" alt="" width={600} height={600} unoptimized className={className} />;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Dibujo({ dibujo, fondo }: { dibujo: DatosDibujo; fondo: Fondo }) {
  return <Roscon className={estilos.roscon} />;
}
