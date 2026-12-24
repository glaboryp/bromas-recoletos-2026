import type { ReactNode } from "react";
import type { Icono } from "@/lib/pantallas";

const fino = { fill: "none", stroke: "var(--detalle)", strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const grueso = { fill: "none", stroke: "currentColor", strokeWidth: 9, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const TRAZOS: Record<Icono, ReactNode> = {
  pez: (
    <>
      <path d="M8 50C24 22 56 22 71 46L92 29V71L71 54C56 78 24 78 8 50Z" />
      <circle cx="27" cy="45" r="4.5" fill="var(--detalle)" />
      <path d="M41 36q8 14 0 28M55 37q7 13 0 26" {...fino} />
    </>
  ),
  carne: (
    <>
      <path d="M15 37C24 12 68 10 84 33 97 55 79 87 55 89 39 90 41 73 30 66 16 60 9 51 15 37Z" />
      <circle cx="62" cy="40" r="9" fill="var(--detalle)" />
      <path d="M31 42q9 14 25 21" {...fino} />
    </>
  ),
  pera: (
    <>
      <path d="M48 25C62 25 61 43 68 53 80 69 70 92 48 92S16 69 28 53C35 43 34 25 48 25Z" />
      <path d="M48 27q0 -10 7 -17" {...grueso} strokeWidth={6} />
      <path d="M58 20q11 -13 26 -5 -10 14 -26 5Z" />
      <path d="M32 66q0 11 9 15" {...fino} />
    </>
  ),
  luna: <path d="M66 10A42 42 0 1 0 90 68 36 36 0 0 1 66 10Z" />,
  libro: (
    <>
      <path d="M50 24C38 14 22 13 8 17V80C22 76 38 77 50 87 62 77 78 76 92 80V17C78 13 62 14 50 24Z" />
      <path d="M50 26V83M20 33q10 -1 19 4M20 48q10 -1 19 4M80 33q-10 -1 -19 4M80 48q-10 -1 -19 4" {...fino} />
    </>
  ),
  guitarra: (
    <>
      <path d="M57 43C49 35 38 37 34 45 31 51 27 52 21 54 5 59 4 77 14 86S41 95 46 79C48 73 49 69 55 66 63 62 65 51 57 43Z" />
      <path d="M50 50 82 18" {...grueso} />
      <path d="M77 13 87 23" {...grueso} strokeWidth={13} />
      <circle cx="41" cy="59" r="7" fill="var(--detalle)" />
      <path d="M22 71 29 78" {...fino} strokeWidth={5} />
    </>
  ),
  volante: (
    <>
      <circle cx="50" cy="50" r="38" {...grueso} strokeWidth={10} />
      <path d="M14 47H86M50 52V86" {...grueso} strokeWidth={10} />
      <circle cx="50" cy="50" r="14" />
      <circle cx="50" cy="50" r="5" fill="var(--detalle)" />
    </>
  ),
  flexo: (
    <>
      <path d="M41 86 26 52 55 27" {...grueso} strokeWidth={8} />
      <path d="M18 93C18 82 29 80 41 80S64 82 64 93Z" />
      <path d="M50 14 71 38C80 34 90 38 92 46L49 60C44 53 44 45 50 40L41 24Z" />
      <circle cx="26" cy="52" r="4" fill="var(--detalle)" />
    </>
  ),
  nota: (
    <>
      <path d="M37 76V22L84 12V66" {...grueso} />
      <path d="M37 33 84 23" {...grueso} strokeWidth={12} />
      <ellipse cx="25" cy="78" rx="17" ry="13" transform="rotate(-18 25 78)" />
      <ellipse cx="72" cy="68" rx="17" ry="13" transform="rotate(-18 72 68)" />
    </>
  ),
  ovillo: (
    <>
      <circle cx="47" cy="45" r="37" />
      <path d="M17 34q30 -18 60 -1M12 50q33 -20 70 -1M17 65q27 -17 60 -2M35 12q-20 32 -3 66" {...fino} />
      <path d="M66 76q-6 15 7 15t18 -5" {...grueso} strokeWidth={6} />
    </>
  ),
  vaso: (
    <>
      <path d="M17 9H83L75 87Q74 93 68 93H32Q26 93 25 87Z" />
      <path d="M29 36q10 -8 21 0t21 0M35 54 37 78" {...fino} />
    </>
  ),
  gafas: (
    <>
      <path d="M44 40Q50 34 56 40M8 36 3 30M92 36 97 30" {...grueso} strokeWidth={6} />
      <rect x="6" y="30" width="39" height="38" rx="15" />
      <rect x="55" y="30" width="39" height="38" rx="15" />
      <path d="M16 48q1 -8 9 -9M65 48q1 -8 9 -9" {...fino} />
    </>
  ),
  silla: (
    <>
      <path d="M28 10V92M74 60V92M28 74H74" {...grueso} strokeWidth={8} />
      <path d="M24 14Q38 12 38 24V44H24ZM24 48H72Q80 48 80 56V62H24Z" />
    </>
  ),
  microfono: (
    <>
      <rect x="33" y="6" width="34" height="56" rx="17" />
      <path d="M19 44v3a31 31 0 0 0 62 0v-3M50 78V92M31 92H69" {...grueso} strokeWidth={8} />
      <path d="M42 23H58M42 34H58M42 45H58" {...fino} />
    </>
  ),
  taladro: (
    <>
      <path d="M14 18H64V52H46L42 80H48V92H14V80H18L22 52H14Q8 52 8 46V24Q8 18 14 18Z" />
      <path d="M67 24H78V46H67Z" />
      <path d="M78 35H96" {...grueso} strokeWidth={6} />
      <path d="M20 29V41M29 29V41M38 29V41" {...fino} />
    </>
  ),
  mitra: (
    <>
      <path d="M50 5C68 20 82 40 80 62L77 92H23L20 62C18 40 32 20 50 5Z" />
      <path d="M50 27V64M37 42H63M24 77H76" {...fino} strokeWidth={5} />
    </>
  ),
  estrella: <path d="M50 6 62 36 94 38 69 58 77 89 50 72 23 89 31 58 6 38 38 36Z" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />,
};

export const IconoWrapped = ({ icono }: { icono: Icono }) => (
  <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
    {TRAZOS[icono]}
  </svg>
);
