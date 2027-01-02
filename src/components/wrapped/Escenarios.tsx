import type { CSSProperties, ReactNode } from "react";
import estilos from "./Escenarios.module.css";

const variables = (v: Record<string, string | number>) => v as CSSProperties;

const TINTA = "#04302a";
const GUINDA = "#c81d33";
const NARANJA = "#ff9d2e";
const VERDE = "#00b597";
const ORO = "#ffcf6b";
const ROSA = "#ffd9df";
const AZUL = "#5aa9e6";
const PELO_NEGRO = "#15110f";
const PIELES = ["#f4c9a4", "#d99a6c", "#8f5a3c"];

/* Wide scenes, always as tall as their space. Phones only see the middle 100 units, so what matters goes there; very wide windows see from -200 to 600. */
const Escenario = ({ children }: { children: ReactNode }) => (
  <svg className={estilos.escenario} viewBox="0 0 400 130" aria-hidden="true">
    {children}
  </svg>
);

const Lateral = ({ children }: { children: ReactNode }) => (
  <svg className={estilos.lateral} viewBox="0 0 320 300" preserveAspectRatio="xMidYMid" aria-hidden="true">
    {children}
  </svg>
);

const Estrella = ({ x, y, lado, ...resto }: { x: number; y: number; lado: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${lado / 100}) translate(-50 -50)`} d="M50 6 62 36 94 38 69 58 77 89 50 72 23 89 31 58 6 38 38 36Z" strokeLinejoin="round" {...resto} />
);

const Copa = ({ x, jubilada }: { x: number; jubilada?: boolean }) => (
  <g transform={`translate(${x} 122)`}>
    <g className={estilos.cojear} style={variables({ "--a": `${(x % 7) * -0.13}s` })}>
      <path d="M-21 -84H21Q23 -40 3 -36V-6Q18 -5 18 0H-18Q-18 -5 -3 -6V-36Q-23 -40 -21 -84Z" fill="#dff3f7" stroke={TINTA} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M-20 -70H20Q18 -43 0 -42 -18 -43 -20 -70Z" fill={AZUL} opacity="0.55" />
      <g fill="none" stroke={TINTA} strokeWidth="2" strokeLinecap="round">
        <circle cx="-7" cy="-62" r="5.5" fill="#ffffff" />
        <circle cx="7" cy="-62" r="5.5" fill="#ffffff" />
        <path d="M-1.5 -62H1.5M-5 -51q5 4 10 0" />
        <path d="M-21 -56q-9 6 -8 20M-29 -36V0M-29 -36q0 -6 -6 -6" strokeWidth="2.6" />
      </g>
      <path d="M-8.5 -62h3M5.5 -62h3" stroke={TINTA} strokeWidth="3.4" strokeLinecap="round" />
      {jubilada && (
        <g>
          <path d="M20 -56q10 6 9 24" fill="none" stroke={TINTA} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M24 -26v-5h9v5" fill="none" stroke={TINTA} strokeWidth="2.4" />
          <rect x="17" y="-26" width="24" height="18" rx="2.5" fill={GUINDA} stroke={TINTA} strokeWidth="2.4" />
          <path d="M23 -26v18M35 -26v18" stroke={TINTA} strokeWidth="1.8" />
        </g>
      )}
    </g>
  </g>
);

const Vaso = ({ x, color, a }: { x: number; color: string; a: number }) => (
  <g className={estilos.llegarSaltando} style={variables({ "--a": `${a}s` })}>
    <g transform={`translate(${x} 122)`}>
      <path d="M-18 -52H18L14 0H-14Z" fill="#ffffff" stroke={TINTA} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M-16.6 -38H16.6L13.2 -1.5H-13.2Z" fill={color} />
      <path d="M-6 -28v3M6 -28v3" stroke={TINTA} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M-6 -18q6 7 12 0Z" fill={TINTA} stroke={TINTA} strokeWidth="1.6" strokeLinejoin="round" />
    </g>
  </g>
);

const BANDERINES = [GUINDA, NARANJA, VERDE, ORO, AZUL];

export const Copas = () => (
  <Escenario>
    <path d="M-400 12Q-200 40 0 12Q200 40 400 12Q600 40 800 12" fill="none" stroke={TINTA} strokeWidth="1.4" />
    {Array.from({ length: 51 }, (_, i) => {
      const x = -200 + i * 16;
      const tramo = (((x % 400) + 400) % 400) / 400;
      const y = 12 + 56 * tramo * (1 - tramo);
      return <path key={i} d={`M${x - 5.5} ${y}h11l-5.5 12Z`} fill={BANDERINES[i % 5]} />;
    })}
    <path d="M-200 122H600V140H-200Z" fill={NARANJA} />
    <g className={estilos.marcharse}>
      {[-188, -136, -84, -32, 20, 72, 122].map((x) => (
        <Copa key={x} x={x} />
      ))}
      <Copa x={180} jubilada />
    </g>
    {[246, 292, 336, 380, 424, 468, 512, 556].map((x, i) => (
      <Vaso key={x} x={x} color={[VERDE, NARANJA, GUINDA, AZUL][i % 4]} a={2.3 + i * 0.16} />
    ))}
  </Escenario>
);

/* Each copy is the same shape, larger by a fixed ratio, so growing by that ratio loops without a jump. */
const haciaTi = (pieza: (escala: number, i: number) => ReactNode) => Array.from({ length: 11 }, (_, i) => pieza(1.6 ** (i - 6), i));

export const Coche = () => (
  <Escenario>
    <path d="M-200 44Q-160 30 -110 42T-10 46Q40 26 90 42T200 40 300 40T410 42Q500 24 600 44V140H-200Z" fill={VERDE} />
    <circle cx="240" cy="25" r="11" fill={ORO} />
    <path d="M200 40 -200 140H600Z" fill={TINTA} />
    <g className={estilos.carretera}>
      {haciaTi((s, i) => (
        <path key={i} d={`M${200 - s * 1.1} ${40 + s * 9}h${s * 2.2}l${s * 0.7} ${s * 3.4}h${-s * 3.6}Z`} fill="#ffffff" />
      ))}
    </g>
    <g className={estilos.cono}>
      <path d="M-6 0 -1.6 -15H1.6L6 0Z" fill={GUINDA} />
      <path d="M-4.4 -5.5 -3 -10H3L4.4 -5.5Z" fill="#ffffff" />
      <path d="M-9 0H9V3H-9Z" fill={GUINDA} />
    </g>
    <path d="M-200 -2H600V6Q200 -1 -200 6Z" fill="#0b4a41" />
    <g className={estilos.colgante}>
      <path d="M200 0V12" stroke={ORO} strokeWidth="1.4" />
      <rect x="182" y="10" width="36" height="11" rx="5.5" fill="#0b4a41" stroke="#ffffff" strokeWidth="1.4" />
    </g>
    <path d="M-200 116Q0 92 200 92T600 116V140H-200Z" fill="#0b4a41" />
    <rect x="222" y="56" width="22" height="22" rx="2" fill={VERDE} stroke="#ffffff" strokeWidth="1.6" />
    <path d="M229 61v12h8" fill="none" stroke="#ffffff" strokeWidth="3.4" />
    <g className={estilos.volantazo}>
      <circle cx="200" cy="124" r="37" fill="none" stroke="#0a1f1c" strokeWidth="8.5" />
      <circle cx="200" cy="124" r="37" fill="none" stroke="#ffffff" strokeWidth="0.8" strokeDasharray="2 3" />
      <path d="M165 122H235M200 124V160" stroke="#0a1f1c" strokeWidth="8" />
      <circle cx="200" cy="124" r="12" fill={GUINDA} />
      <g fill={PIELES[0]} stroke={TINTA} strokeWidth="1.6">
        <rect x="158" y="96" width="16" height="22" rx="7" transform="rotate(38 166 107)" />
        <rect x="226" y="96" width="16" height="22" rx="7" transform="rotate(-38 234 107)" />
      </g>
      <path d="M161 105l8 5M164 100l8 5M239 105l-8 5M236 100l-8 5" stroke={TINTA} strokeWidth="1.4" />
    </g>
    <g className={estilos.sudor} fill={AZUL}>
      <path d="M150 74q5 7 0 9.5q-5 -2.5 0 -9.5ZM158 62q4 6 0 8q-4 -2 0 -8ZM249 66q4 6 0 8q-4 -2 0 -8Z" />
    </g>
  </Escenario>
);

const Fotografo = ({ x, a }: { x: number; a: number }) => (
  <g>
    <path d={`M${x - 24} 140Q${x - 22} 114 ${x} 112Q${x + 22} 114 ${x + 24} 140Z`} fill={TINTA} />
    <circle cx={x} cy="103" r="11" fill={TINTA} />
    <rect x={x - 11} y="82" width="22" height="14" rx="3" fill={TINTA} stroke="#ffffff" strokeWidth="1.2" />
    <circle cx={x} cy="89" r="4" fill="#ffffff" />
    <g className={estilos.flash} style={variables({ "--a": `${a}s` })}>
      <path d={`M${x} 62l3 14 14 3 -14 3 -3 14 -3 -14 -14 -3 14 -3Z`} fill="#ffffff" />
    </g>
  </g>
);

export const Premio = () => (
  <Escenario>
    <g className={estilos.foco}>
      <path d="M60 -150 176 130H258Z" fill="#ffffff" opacity="0.14" />
    </g>
    <g className={`${estilos.foco} ${estilos.focoDos}`}>
      <path d="M340 -150 142 130H224Z" fill="#ffffff" opacity="0.14" />
    </g>
    <path d="M160 106H240V140H160Z" fill="#ffffff" />
    <path d="M154 100H246V108H154Z" fill={ROSA} />
    <text x="200" y="124" textAnchor="middle" className={estilos.rotulo} fontSize="13" fill={GUINDA}>
      2026
    </text>
    <g className={estilos.trofeo}>
      <g stroke={TINTA} strokeWidth="2.4" strokeLinejoin="round">
        <path d="M174 34H160Q158 62 180 64M226 34H240Q242 62 220 64" fill="none" stroke={TINTA} strokeWidth="9" />
        <path d="M174 34H160Q158 62 180 64M226 34H240Q242 62 220 64" fill="none" stroke={ORO} strokeWidth="4.4" />
        <path d="M172 22H228Q230 74 206 80V90H218V100H182V90H194V80Q170 74 172 22Z" fill={ORO} />
        <ellipse cx="200" cy="22" rx="28" ry="5" fill={NARANJA} />
      </g>
      <path d="M190 60q10 8 20 0" fill="none" stroke={TINTA} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M181 34q-3 14 2 26" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
    </g>
    <g className={estilos.gafas}>
      <path d="M168 40H232" stroke={TINTA} strokeWidth="3" />
      <path d="M176 38H198V46Q196 56 187 56T176 46ZM202 38H224V46Q222 56 213 56T202 46Z" fill={TINTA} />
      <path d="M180 42l6 0M206 42l6 0" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    </g>
    {[-178, -130, -82, -34, 14, 62, 110, 156, 244, 290, 338, 386, 434, 482, 530, 578].map((x, i) => (
      <Fotografo key={x} x={x} a={2 + ((i * 5) % 8) * 0.23} />
    ))}
  </Escenario>
);

export const Metaverso = () => (
  <Escenario>
    <defs>
      <clipPath id="sol">
        <path d="M140 -20H260V28H140ZM140 31H260V36H140ZM140 39H260V43H140ZM140 47H260V50H140Z" />
      </clipPath>
    </defs>
    <circle cx="200" cy="50" r="48" fill={GUINDA} clipPath="url(#sol)" />
    <path d="M-200 52H600V140H-200Z" fill="#06433a" />
    <g stroke={VERDE} strokeWidth="1.1">
      {Array.from({ length: 73 }, (_, i) => (
        <path key={i} d={`M${200 + (i - 36) * 11} 52L${200 + (i - 36) * 62} 140`} />
      ))}
      <path d="M-200 52H600" strokeWidth="1.8" />
    </g>
    <g className={estilos.rejilla}>
      {haciaTi((s, i) => (
        <path key={i} d={`M-200 ${52 + s * 5}H600V${52 + s * 5.28}H-200Z`} fill={VERDE} />
      ))}
    </g>
    <g stroke={ORO} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M214 62V122M214 92H242V122M206 98V126M206 98H234V126M214 92 206 98M242 92 234 98" />
      <path d="M214 62H214M206 66 214 62V80L206 84Z" fill={ORO} />
    </g>
    <g className={estilos.sentarse}>
      <g stroke={TINTA} strokeWidth="1.8" strokeLinejoin="round">
        <path d="M-15 8Q-16 34 -10 38H10Q16 34 15 8Q0 0 -15 8Z" fill={NARANJA} />
        <circle cy="-8" r="15" fill={PIELES[0]} />
        <path d="M-15 -11Q-14 -27 0 -27T15 -11Q8 -19 -15 -11Z" fill={GUINDA} />
        <rect x="-16" y="-14" width="32" height="13" rx="5" fill="#ffffff" />
        <circle cx="-23" cy="20" r="5" fill={PIELES[0]} />
        <circle cx="23" cy="20" r="5" fill={PIELES[0]} />
      </g>
      <path d="M-10 -7.5H10" stroke={VERDE} strokeWidth="3" strokeLinecap="round" />
      <ellipse cy="4" rx="4" ry="2.8" fill={TINTA} />
    </g>
    <g className={estilos.aviso} transform="translate(5 0)">
      <rect x="150" y="8" width="88" height="38" rx="3" fill="#ffffff" stroke={TINTA} strokeWidth="1.6" />
      <path d="M150 11a3 3 0 0 1 3 -3h82a3 3 0 0 1 3 3v7H150Z" fill={NARANJA} />
      <path d="M229 10.5l5 5M234 10.5l-5 5" stroke={TINTA} strokeWidth="1.8" strokeLinecap="round" />
      <text x="194" y="29" textAnchor="middle" className={estilos.rotulo} fontSize="8.5" fill={TINTA}>
        Error al sentarse
      </text>
      <rect x="172" y="32.5" width="44" height="10" rx="5" fill={VERDE} />
      <text x="194" y="40" textAnchor="middle" fontSize="6.5" fontWeight="700" fill={TINTA}>
        Reintentar
      </text>
    </g>
  </Escenario>
);

const Hueco = ({ x, y, fondo }: { x: number; y: number; fondo: string }) => (
  <path
    d={`M${x - 11} ${y}V${y - 12}Q${x - 11} ${y - 21} ${x} ${y - 21}T${x + 11} ${y - 12}V${y}M${x + 7.5} ${y - 30}a7.5 7.5 0 1 1 -15 0a7.5 7.5 0 1 1 15 0`}
    fill={fondo}
    stroke={TINTA}
    strokeWidth="1.6"
    strokeDasharray="3 2.6"
  />
);
const NOTA = "M0 0a4.5 3.5 0 1 1 -1 -2.5V-20l11 -3v5l-8.5 2.4V0Z";

const GRADAS = [
  { y: 54, detras: NARANJA, delante: "#ffb35c", sitios: Array.from({ length: 29 }, (_, i) => -192 + i * 28) },
  { y: 84, detras: "#ffb35c", delante: "#ffca8c", sitios: Array.from({ length: 28 }, (_, i) => -178 + i * 28) },
  { y: 114, detras: "#ffca8c", delante: "#ffffff", sitios: Array.from({ length: 29 }, (_, i) => -192 + i * 28).filter((x) => x < 150 || x > 250) },
];

export const Coro = () => (
  <Escenario>
    {GRADAS.map(({ y, detras, delante, sitios }) => (
      <g key={y}>
        {sitios.map((x) => (
          <Hueco key={x} x={x} y={y} fondo={detras} />
        ))}
        <path d={`M-200 ${y}H600V140H-200Z`} fill={delante} />
      </g>
    ))}
    <g className={estilos.cantar}>
      <path d="M212 114V98Q212 86 226 86T240 98V114Z" fill={GUINDA} />
      <path d="M216 114V106H236V114Z" fill="#ffffff" stroke={TINTA} strokeWidth="1.4" />
      <path d="M214 82Q210 60 226 60T238 82Z" fill={TINTA} />
      <circle cx="226" cy="75" r="10" fill={PIELES[0]} />
      <path d="M216 73Q218 63 226 64T236 73Q228 70 216 73Z" fill={TINTA} />
      <path d="M222 74v1.5M230 74v1.5" stroke={TINTA} strokeWidth="2.2" strokeLinecap="round" />
      <ellipse className={estilos.boca} cx="226" cy="80" rx="3" ry="3.2" fill={GUINDA} />
    </g>
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${[243, 208, 236][i]} ${[62, 52, 34][i]})`}>
        <path d={NOTA} fill={GUINDA} className={estilos.nota} style={variables({ "--a": `${1 + i * 0.6}s` })} />
      </g>
    ))}
    <g>
      <path d="M158 140V122Q158 104 176 104T194 122V140Z" fill={TINTA} />
      <path d="M165 96Q163 78 176 78T187 96Q184 102 176 102T165 96Z" fill="#6b3a1e" />
      <g className={estilos.batuta}>
        <path d="M190 114 205 100" stroke={TINTA} strokeWidth="8" strokeLinecap="round" />
        <path d="M206 99 217 80" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
        <circle cx="206" cy="99" r="4.2" fill={PIELES[0]} />
      </g>
      <g className={`${estilos.batuta} ${estilos.otroBrazo}`}>
        <path d="M162 114 147 100" stroke={TINTA} strokeWidth="8" strokeLinecap="round" />
        <circle cx="146" cy="99" r="4.2" fill={PIELES[0]} />
      </g>
    </g>
  </Escenario>
);

const CUERDAS = [50, 58, 66, 74, 82, 90];

export const Guitarra = () => (
  <Escenario>
    <path d="M118 34C140 8 186 8 206 20 224 29 238 26 262 18 320 -2 372 22 372 70S320 146 262 122C238 114 224 111 206 120 186 132 140 132 118 106Z" fill={NARANJA} stroke={TINTA} strokeWidth="3" />
    <path d="M-210 44H150V96H-210Z" fill="#7a3d1c" stroke={TINTA} strokeWidth="3" />
    <path d="M-174 44V96M-136 44V96M-100 44V96M-64 44V96M-30 44V96M6 44V96M42 44V96M76 44V96M108 44V96M138 44V96" stroke={ORO} strokeWidth="2.2" />
    <g fill="#ffffff">
      <circle cx="59" cy="70" r="3.5" />
      <circle cx="123" cy="62" r="3" />
      <circle cx="123" cy="78" r="3" />
    </g>
    <circle cx="200" cy="70" r="39" fill={GUINDA} />
    <circle cx="200" cy="70" r="35" fill={ORO} />
    <circle cx="200" cy="70" r="30" fill={TINTA} />
    <path d="M300 40H316V100H300Z" fill="#7a3d1c" stroke={TINTA} strokeWidth="2.4" />
    {CUERDAS.map((y, i) => (
      <path key={y} className={estilos.cuerda} style={variables({ "--a": `${0.7 + i * 0.09}s`, transformOrigin: `0 ${y}px` })} d={`M-210 ${y}Q150 ${y} 308 ${y}`} stroke="#ffffff" strokeWidth={2.4 - i * 0.25} fill="none" />
    ))}
    {CUERDAS.map((y, i) => (
      <path key={y} className={estilos.onda} style={variables({ "--a": `${0.7 + i * 0.09}s`, transformOrigin: `0 ${y}px` })} d={`M-210 ${y}H138Q222 ${y + 13} 308 ${y}`} stroke="#ffffff" strokeWidth={2.4 - i * 0.25} fill="none" />
    ))}
    <g className={estilos.pua}>
      <path d="M230 82Q216 100 220 108T244 108 230 82Z" transform="rotate(180 231 97)" fill={VERDE} stroke={TINTA} strokeWidth="2.4" strokeLinejoin="round" />
    </g>
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${[176, 214, 252, 150][i]} ${[34, 26, 40, 24][i]}) scale(1.1)`}>
        <path d={NOTA} fill={[TINTA, GUINDA, TINTA, TINTA][i]} className={estilos.nota} style={variables({ "--a": `${1.1 + i * 0.5}s` })} />
      </g>
    ))}
  </Escenario>
);

const Bandera = ({ x, y, a }: { x: number; y: number; a: number }) => (
  <g className={estilos.ondear} style={variables({ "--a": `${a}s`, transformOrigin: `${x}px ${y}px` })}>
    <path d={`M${x} ${y}V${y - 34}`} stroke={TINTA} strokeWidth="1.6" strokeLinecap="round" />
    <path d={`M${x + 0.8} ${y - 34}h9v14h-9Z`} fill={ORO} />
    <path d={`M${x + 9.8} ${y - 34}h9v14h-9Z`} fill="#ffffff" />
  </g>
);

export const Papamovil = () => (
  <Escenario>
    {[-400, 0, 400].map((x) => (
      <g key={x} fill="#038f78" transform={`translate(${x} 0)`}>
        <path d="M-10 92V70H14V52H22V70H40V46H52V92ZM52 92V62H66V18L72 10 78 18V62H92V92Z" />
        <path d="M262 92V20H276V92ZM284 92V12L298 8V92ZM306 92V16H320V92ZM328 92V8Q335 2 342 8V92ZM350 92V60H372V74H410V92Z" />
        <path d="M96 92V56H112V50H128V44H150V50H166V56H182V92H172V74A6.5 6.5 0 0 0 159 74V92H150V72A9 9 0 0 0 130 72V92H120V74A6.5 6.5 0 0 0 107 74V92Z" />
      </g>
    ))}
    <path d="M-200 92H600V140H-200Z" fill={TINTA} />
    <path d="M-200 104H600" stroke="#ffffff" strokeWidth="1.6" strokeDasharray="12 9" />
    <g className={estilos.llegar}>
      <g className={estilos.traqueteo}>
        <path d="M184 66V28Q184 22 190 22H232Q238 22 239 28L243 66Z" fill="#dff3f7" stroke={TINTA} strokeWidth="2" />
        <path d="M197 68V50Q197 41 209 41T221 50V68Z" fill="#ffffff" stroke={TINTA} strokeWidth="1.6" />
        <path d="M209 46v12M205 50h8" stroke={ORO} strokeWidth="2" />
        <circle cx="209" cy="34" r="7.5" fill={PIELES[0]} stroke={TINTA} strokeWidth="1.4" />
        <path d="M202 31Q203 25.5 209 25.5T216 31Z" fill="#ffffff" stroke={TINTA} strokeWidth="1.2" />
        <path d="M206.5 34v0.8M211.5 34v0.8M206 37.5q3 2.5 6 0" fill="none" stroke={TINTA} strokeWidth="1.4" strokeLinecap="round" />
        <g className={estilos.saludar}>
          <path d="M219 52 230 40" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
          <circle cx="231" cy="38" r="3.2" fill={PIELES[0]} />
        </g>
        <path d="M148 94V74Q148 66 158 66H246L262 76Q268 78 268 84V94Z" fill="#ffffff" stroke={TINTA} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M148 82H268" stroke={ORO} strokeWidth="2.4" />
        <path d="M262 80h6" stroke={ORO} strokeWidth="4" />
        {[170, 246].map((x) => (
          <g key={x}>
            <circle cx={x} cy="95" r="10" fill={TINTA} stroke="#ffffff" strokeWidth="1.6" />
            <circle cx={x} cy="95" r="4" fill="#ffffff" />
          </g>
        ))}
      </g>
    </g>
    {Array.from({ length: 33 }, (_, i) => {
      const x = -192 + i * 24.5;
      const voluntaria = i === 15 || i === 17;
      return (
        <g key={i}>
          {i % 2 === 1 && Math.abs(x - 202) > 60 && <Bandera x={x + 9} y={122} a={-0.17 * i} />}
          <path d={`M${x - 12} 142V130Q${x - 12} 122 ${x} 122T${x + 12} 130V142Z`} fill={voluntaria ? NARANJA : [GUINDA, "#ffffff", AZUL, ROSA][i % 4]} />
          <circle cx={x} cy="114" r="8.5" fill={["#6b3a1e", "#c98232", "#0a1f1c"][i % 3]} />
          {voluntaria && (
            <>
              <path d={`M${x - 9} 112Q${x - 8} 104 ${x} 104T${x + 9} 112Z`} fill={ORO} />
              <path d={`M${x - 11.5} 133H${x + 11.5}`} stroke="#ffffff" strokeWidth="4" />
            </>
          )}
        </g>
      );
    })}
  </Escenario>
);

export const Obras = () => (
  <Lateral>
    <g className={estilos.temblor}>
      <path className={estilos.soloTele} d="M-27 -200H720V-30H-27Z" fill="#ffffff" />
      <path d="M-27 -40H720V34H-27Z" fill="#ffffff" />
      <path d="M-27 34H720V44H-27Z" fill={GUINDA} />
      <path d="M84 44l-9 13 8 9 -10 14M84 44l12 10 -4 12" fill="none" stroke={TINTA} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <g className={estilos.broca}>
      <path className={estilos.soloTele} d="M72 -200H96V-30H72Z" fill={TINTA} />
      <path d="M72 -40H96V6H72Z" fill={TINTA} />
      <path d="M78 6H90V60L84 74 78 60Z" fill={AZUL} stroke={TINTA} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M78 18l12 8M78 32l12 8M78 46l12 8" stroke={TINTA} strokeWidth="2.6" />
    </g>
    {[58, 74, 92, 104, 118, 46].map((x, i) => (
      <rect key={x} x={x} y="60" width={5 + (i % 3) * 3} height={5 + (i % 3) * 3} fill="#ffffff" className={estilos.cascote} style={variables({ "--a": `${i * 0.37}s` })} />
    ))}
    <path d="M206 44V74" stroke={TINTA} strokeWidth="3" />
    <g className={estilos.temblor}>
      <path d="M126 104 206 70 286 104" fill="none" stroke={TINTA} strokeWidth="3" />
      <rect x="112" y="104" width="188" height="172" fill="#ffffff" stroke={TINTA} strokeWidth="3" />
      <text x="206" y="222" textAnchor="middle" className={estilos.rotulo} fontSize="66" fill={GUINDA}>
        2027
      </text>
      <text x="206" y="256" textAnchor="middle" className={estilos.rotulo} fontSize="25" fill={TINTA}>
        ¿ahora sí?
      </text>
      {[2026, 2025, 2024, 2023].map((anio, i) => (
        <g key={anio} className={estilos.hoja} style={variables({ "--a": `${3.4 - i * 0.8}s` })}>
          <rect x="112" y="104" width="188" height="172" fill="#ffffff" stroke={TINTA} strokeWidth="3" />
          <text x="206" y="222" textAnchor="middle" className={estilos.rotulo} fontSize="66" fill={TINTA}>
            {anio}
          </text>
          <text x="206" y="256" textAnchor="middle" className={estilos.rotulo} fontSize="25" fill={TINTA}>
            obras
          </text>
        </g>
      ))}
      <path d="M112 104H300V146H112Z" fill={GUINDA} stroke={TINTA} strokeWidth="3" />
      <path d="M140 96V116M184 96V116M228 96V116M272 96V116" stroke={TINTA} strokeWidth="6" strokeLinecap="round" />
    </g>
  </Lateral>
);

const LOMOS = [GUINDA, VERDE, NARANJA, TINTA, AZUL, ROSA, ORO];
const GRUESO = 25;

export const Libros = ({ cantidad }: { cantidad: number }) => (
  <Lateral>
    <clipPath id="bajoElAsiento">
      <path d="M-100 118H420V900H-100Z" />
    </clipPath>
    <g clipPath="url(#bajoElAsiento)">
      <g className={estilos.subir} style={variables({ "--desde": `${-(cantidad - 1) * GRUESO}px` })}>
        {Array.from({ length: cantidad }, (_, i) => {
          const numero = cantidad - i;
          const [ancho, corrido] = [150 + ((numero * 37) % 60), ((numero * 23) % 31) - 15];
          const color = LOMOS[numero % LOMOS.length];
          const x = 160 - ancho / 2 + corrido;
          const y = 118 + i * GRUESO;
          return (
            <g key={numero}>
              <rect x={x} y={y + 1} width={ancho} height={GRUESO - 2} rx="4" fill={color} stroke={TINTA} strokeWidth="2.4" />
              <path d={`M${x + 14} ${y + 1}v${GRUESO - 2}M${x + 20} ${y + 1}v${GRUESO - 2}`} stroke={color === TINTA ? "#ffffff" : TINTA} strokeWidth="2" />
              {(i === 0 || numero % 10 === 0 || numero === 1) && (
                <text x={160 + corrido} y={y + 19} textAnchor="middle" className={estilos.rotulo} fontSize="18" fill={color === TINTA || color === GUINDA ? "#ffffff" : TINTA}>
                  {numero}
                </text>
              )}
            </g>
          );
        })}
      </g>
    </g>
    <g className={estilos.botar}>
      <g stroke={TINTA} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
        <path d="M134 84Q124 64 132 34Q136 6 162 6T189 36Q196 64 186 84Q160 92 134 84Z" fill="#6b3a1e" />
        <path d="M128 118Q126 74 150 72H170Q194 74 192 118Z" fill={NARANJA} />
        <path d="M152 56H168V72Q160 80 152 72Z" fill="#e3b48c" />
        <path d="M124 118Q122 98 150 98H172Q200 98 198 118Z" fill={TINTA} />
        <path d="M139 34Q139 65 160 65T181 34Q179 15 160 15T139 34Z" fill={PIELES[0]} />
        <path d="M170 27Q158 38 137 46Q130 9 161 7T185 47Q176 40 170 27Z" fill="#6b3a1e" stroke="none" />
        <path d="M152 47q3 2.5 6 0M164 47q3 2.5 6 0" fill="none" />
        <path d="M157 55q4 2.5 7 0" fill="none" />
        <path d="M160 82Q142 72 122 78V106Q142 100 160 110 178 100 198 106V78Q178 72 160 82Z" fill={GUINDA} />
        <path d="M160 82V110" />
      </g>
      <circle cx="122" cy="94" r="6.5" fill={PIELES[0]} stroke={TINTA} strokeWidth="2.4" />
      <circle cx="198" cy="94" r="6.5" fill={PIELES[0]} stroke={TINTA} strokeWidth="2.4" />
    </g>
  </Lateral>
);

export const Tele = ({ rotulo }: { rotulo: string }) => (
  <Lateral>
    <path d="M160 40 104 2M160 40 222 -4" stroke={TINTA} strokeWidth="5" strokeLinecap="round" />
    <circle cx="104" cy="2" r="6" fill={GUINDA} />
    <circle cx="222" cy="-4" r="6" fill={GUINDA} />
    <rect x="14" y="34" width="292" height="186" rx="22" fill={NARANJA} stroke={TINTA} strokeWidth="5" />
    <clipPath id="cristal">
      <rect x="30" y="50" width="260" height="154" rx="12" />
    </clipPath>
    <g clipPath="url(#cristal)">
      <rect x="30" y="50" width="260" height="154" fill={TINTA} />
      <g className={estilos.encender}>
        <rect x="30" y="50" width="260" height="154" fill={AZUL} />
        <path d="M30 150V104H52V84H72V112H92V70H110V120H214V92H232V76H252V108H272V96H290V150Z" fill="#3d86c4" />
        <path d="M133 140Q124 120 131 92Q134 62 162 62T190 94Q195 120 187 140Q160 150 133 140Z" fill={PELO_NEGRO} />
        <path d="M112 178Q112 134 146 130H174Q208 134 208 178V204H112Z" fill={GUINDA} />
        <path d="M151 112H169V131L160 144 151 131Z" fill="#e3b48c" />
        <path d="M146 130 160 146 174 130 180 133 162 158H158L140 133Z" fill="#ffffff" />
        <path d="M139 90Q139 120 160 120T181 90Q179 70 160 70T139 90Z" fill={PIELES[0]} />
        <path d="M169 75Q155 85 137 93Q131 66 161 63T185 98Q175 89 169 75Z" fill={PELO_NEGRO} />
        <path d="M136 92Q130 120 141 140Q132 142 127 136Q125 110 136 92ZM184 92Q190 120 179 140Q188 142 193 136Q195 110 184 92Z" fill={PELO_NEGRO} />
        <path d="M149 93q3 -1.5 6 -0.5M166 92.5q3 -1 6 0.5" fill="none" stroke={PELO_NEGRO} strokeWidth="2" strokeLinecap="round" />
        <path d="M151 96v2.5M169 96v2.5" stroke={TINTA} strokeWidth="4" strokeLinecap="round" />
        <path className={estilos.boca} d="M152 107q8 9 16 0Z" fill={TINTA} />
        <path d="M206 156 190 134" stroke={GUINDA} strokeWidth="14" strokeLinecap="round" />
        <path d="M190 138V120" stroke={TINTA} strokeWidth="6" />
        <circle cx="190" cy="114" r="9" fill={TINTA} />
        <circle cx="191" cy="134" r="7" fill={PIELES[0]} />
        <g className={estilos.directo}>
          <rect x="40" y="60" width="90" height="17" rx="3" fill={GUINDA} />
          <circle cx="49" cy="68.5" r="3.5" fill="#ffffff" />
          <text x="91" y="73" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#ffffff">
            EN DIRECTO
          </text>
        </g>
        <g className={estilos.cartela}>
          <rect x="30" y="158" width="222" height="26" fill="#ffffff" />
          <text x="42" y="177" className={estilos.rotulo} fontSize="17" fill={TINTA}>
            {rotulo}
          </text>
        </g>
        <rect x="30" y="184" width="260" height="20" fill={TINTA} />
        <text x="42" y="198" fontSize="12" fontWeight="700" fill={ORO} className={estilos.teletipo}>
          {"ÚLTIMA HORA: toda la casa está pegada a la pantalla · ".repeat(3)}
        </text>
      </g>
    </g>
    <g stroke={TINTA} strokeWidth="4">
      <rect x="60" y="228" width="200" height="66" rx="12" fill="#ffffff" />
      <circle cx="96" cy="261" r="21" fill={GUINDA} />
      <circle cx="96" cy="261" r="8" fill={TINTA} />
      <path d="M134 250H242" />
      <path d="M200 243V257" stroke={GUINDA} strokeWidth="6" />
    </g>
    <circle cx="150" cy="274" r="7" fill={NARANJA} stroke={TINTA} strokeWidth="3" />
    <circle cx="176" cy="274" r="7" fill={NARANJA} stroke={TINTA} strokeWidth="3" />
    <text x="222" y="280" textAnchor="middle" className={estilos.rotulo} fontSize="16" fill={TINTA}>
      FM
    </text>
    {[0, 1, 2].map((i) => (
      <g key={i} fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" className={estilos.emitir} style={variables({ "--a": `${i * 0.25}s` })}>
        <path d={`M${46 - i * 14} ${246 - i * 7}q${-8 - i * 2} ${15 + i * 7} 0 ${30 + i * 14}`} />
        <path d={`M${274 + i * 14} ${246 - i * 7}q${8 + i * 2} ${15 + i * 7} 0 ${30 + i * 14}`} />
      </g>
    ))}
  </Lateral>
);

// Confetti, except over the stars and the numbers.
const PUESTOS = ["Matemáticas", "Lengua", "Música", "Inglés", "Gimnasia", "Recepción", "Comedor", "TODO"];
const CHUPETES = [
  { x: 24, y: 112, giro: -20, color: VERDE },
  { x: 298, y: 150, giro: 25, color: ORO },
  { x: 20, y: 204, giro: 15, color: AZUL },
  { x: 302, y: 244, giro: -15, color: NARANJA },
  { x: 298, y: 60, giro: -30, color: ROSA },
  { x: 26, y: 286, giro: -35, color: ORO },
  { x: 64, y: 44, giro: 30, color: NARANJA },
  { x: 238, y: 26, giro: 10, color: VERDE },
];

export const Acreditacion = ({ nombre, cantidad }: { nombre: string; cantidad: number }) => (
  <Lateral>
    {CHUPETES.map(({ x, y, giro, color }, i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${giro})`}>
        <g className={estilos.brotar} style={variables({ "--a": `${1.6 + i * 0.5}s` })} stroke={TINTA} strokeWidth="2.6">
          <circle cy="13" r="9" fill="none" stroke={TINTA} strokeWidth="8" />
          <circle cy="13" r="9" fill="none" stroke={color} strokeWidth="3.4" />
          <path d="M-5 -4Q-9 -20 0 -21T5 -4Z" fill="#f6dcae" />
          <path d="M-19 -5Q0 -10 19 -5 21 5 10 7 0 3 -10 7 -21 5 -19 -5Z" fill={color} strokeLinejoin="round" />
        </g>
      </g>
    ))}
    <g className={estilos.pendulo}>
      <path d="M160 4 138 74M160 4 182 74" stroke={TINTA} strokeWidth="15" strokeLinecap="round" />
      <path d="M160 4 138 74M160 4 182 74" stroke={VERDE} strokeWidth="9" strokeLinecap="round" />
      <rect x="46" y="76" width="228" height="220" rx="16" fill="#ffffff" stroke={TINTA} strokeWidth="5" />
      <path d="M48.5 106V92Q48.5 78.5 62 78.5H258Q271.5 78.5 271.5 92V106Z" fill={VERDE} />
      <rect x="132" y="66" width="56" height="18" rx="6" fill={ORO} stroke={TINTA} strokeWidth="4" />
      <clipPath id="foto">
        <rect x="62" y="118" width="74" height="84" rx="8" />
      </clipPath>
      <g clipPath="url(#foto)">
        <rect x="62" y="118" width="74" height="84" fill={AZUL} />
        <path d="M76 190Q72 164 78 150 78 126 99 126T120 150Q126 164 122 190Z" fill="#6b3a1e" />
        <path d="M66 206Q66 184 90 182H108Q132 184 132 206Z" fill={NARANJA} />
        <path d="M91 168H107V184Q99 192 91 184Z" fill="#e3b48c" />
        <path d="M82 152Q82 177 99 177T116 152Q115 134 99 134T82 152Z" fill={PIELES[0]} />
        <path d="M106 138Q96 147 81 154 77 129 100 127T119 157Q110 149 106 138Z" fill="#6b3a1e" />
        <path d="M91 155v2.5M107 155v2.5" stroke={TINTA} strokeWidth="3.6" strokeLinecap="round" />
        <path d="M91 164q8 8 16 0Z" fill={TINTA} />
      </g>
      <rect x="62" y="118" width="74" height="84" rx="8" fill="none" stroke={TINTA} strokeWidth="3" />
      <text x="148" y="152" className={estilos.rotulo} fontSize={Math.min(38, 190 / nombre.length)} fill={TINTA}>
        {nombre}
      </text>
      <text x="148" y="174" fontSize="13" fontWeight="700" fill={TINTA}>
        Baja n.º
      </text>
      <rect x="62" y="214" width="196" height="50" rx="7" fill={TINTA} />
      {PUESTOS.map((puesto, i) => {
        const ultimo = i === PUESTOS.length - 1;
        return (
          <g key={puesto} className={ultimo ? estilos.puestoFinal : estilos.puesto} style={variables({ "--a": `${1.6 + i * 0.5}s` })}>
            <text x="160" y={ultimo ? 253 : 249} textAnchor="middle" className={estilos.rotulo} fontSize={ultimo ? 40 : 27} fill={ultimo ? ORO : "#ffffff"}>
              {puesto}
            </text>
            <text x="148" y="201" className={estilos.rotulo} fontSize="28" fill={GUINDA}>
              {Math.ceil((cantidad * (i + 1)) / PUESTOS.length)}
            </text>
          </g>
        );
      })}
      <path d="M62 239H258" stroke="#ffffff" strokeWidth="1.5" opacity="0.25" />
      <path d="M66 273v14M72 273v14M82 273v14M87 273v14M98 273v14M108 273v14M112 273v14M124 273v14M134 273v14M140 273v14M150 273v14M156 273v14M168 273v14M173 273v14M184 273v14M194 273v14M200 273v14M210 273v14M216 273v14M228 273v14M233 273v14M244 273v14M254 273v14" stroke={TINTA} strokeWidth="3" />
    </g>
  </Lateral>
);

const PAPELILLOS = Array.from({ length: 60 }, (_, i) => ({
  x: -4 + ((i * 97) % 336),
  y: ((i * 61) % 330) - 20,
  color: [ORO, "#ffffff", AZUL, VERDE, NARANJA][i % 5],
  giro: (i * 47) % 180,
  a: 2 + (i % 11) * 0.12,
})).filter(({ x, y }) => x < 76 || x > 240 || y < 70 || y > 285);

export const Camiseta = () => (
  <Lateral>
    <g stroke={ORO} strokeWidth="5" strokeLinejoin="round">
      <path d="M108 26 34 62 2 142 58 164 74 134V320H246V134L262 164 318 142 286 62 212 26Q160 64 108 26Z" fill={GUINDA} />
      <path d="M108 26Q160 64 212 26L200 20Q160 48 120 20Z" fill={ORO} />
      <path d="M8 128 64 150M312 128 256 150" fill="none" strokeWidth="9" />
    </g>
    <Estrella x={122} y={118} lado={64} fill={ORO} />
    <text x="122" y="172" textAnchor="middle" className={estilos.rotulo} fontSize="22" fill="#ffffff">
      2010
    </text>
    <g className={estilos.estampar}>
      <Estrella x={200} y={118} lado={64} fill={ORO} />
    </g>
    <text x="200" y="172" textAnchor="middle" className={`${estilos.rotulo} ${estilos.fecha}`} fontSize="22" fill="#ffffff">
      2026
    </text>
    <text x="160" y="272" textAnchor="middle" className={estilos.rotulo} fontSize="92" fill={ORO}>
      26
    </text>
    {PAPELILLOS.map(({ x, y, color, giro, a }, i) => (
      <rect key={i} x={x} y={y} width="8" height="13" fill={color} className={estilos.papelillo} style={variables({ "--a": `${a}s`, rotate: `${giro}deg` })} />
    ))}
  </Lateral>
);

const Llama = ({ x, y, lado, a }: { x: number; y: number; lado: number; a: number }) => (
  <g transform={`translate(${x} ${y}) scale(${lado})`}>
    <g className={estilos.llama} style={variables({ "--a": `${a}s` })}>
      <path d="M0 0Q-6 -4 -4 -9 -2 -11 0 -17 5 -10 4.5 -5 4 -1 0 0Z" fill={NARANJA} />
      <path d="M0 -1Q-3 -3 -2 -6L0 -10Q3 -6 2.5 -4 2 -1 0 -1Z" fill={ORO} />
    </g>
  </g>
);

const Tarta = ({ x, escala, bizcocho, crema, a }: { x: number; escala: number; bizcocho: string; crema: string; a: number }) => (
  <g transform={`translate(${x} 122) scale(${escala})`}>
    <g className={estilos.brotar} style={variables({ "--a": `${a}s` })}>
      <text y="-63.5" textAnchor="middle" className={estilos.rotulo} fontSize="31" fill={ORO}>
        50
      </text>
      <Llama x={-8.5} y={-84.5} lado={1} a={0} />
      <Llama x={9} y={-84.5} lado={1} a={-0.2} />
      <path d="M-19 -60H19V-34H-19Z" fill={bizcocho} />
      <path d="M-20 -60Q-20 -64 -16 -64H16Q20 -64 20 -60V-53a4 4 0 0 1 -8 0a4 4 0 0 1 -8 2a4 4 0 0 1 -8 -2a4 4 0 0 1 -8 2a4 4 0 0 1 -8 -2Z" fill={crema} />
      <path d="M-27 -34H27V0H-27Z" fill={bizcocho} />
      <path d="M-28 -34Q-28 -38 -24 -38H24Q28 -38 28 -34V-28a4 4 0 0 1 -8 0a4 4 0 0 1 -8 2a4 4 0 0 1 -8 -2a4 4 0 0 1 -8 2a4 4 0 0 1 -8 -2a4 4 0 0 1 -8 2a4 4 0 0 1 -8 -2Z" fill={crema} />
      <path d="M-8 -17v2.5M8 -17v2.5" stroke={TINTA} strokeWidth="3.6" strokeLinecap="round" />
      <path d="M-6 -9.5q6 6 12 0Z" fill={TINTA} stroke={TINTA} strokeWidth="1.6" strokeLinejoin="round" />
    </g>
  </g>
);

const GLOBOS = [
  [-170, 44, GUINDA], [-120, 22, ORO], [-70, 50, VERDE], [-20, 26, AZUL], [30, 48, NARANJA], [76, 22, GUINDA], [122, 40, ORO],
  [160, 26, AZUL], [242, 24, GUINDA], [276, 34, NARANJA], [350, 24, VERDE], [396, 48, ORO], [440, 24, GUINDA], [490, 46, AZUL], [540, 26, NARANJA], [585, 50, VERDE],
] as const;

export const Tartas = () => (
  <Escenario>
    {GLOBOS.map(([x, y, color], i) => (
      <g key={x} className={estilos.globo} style={variables({ "--a": `${0.2 + (i % 5) * 0.25}s` })}>
        <path d={`M${x} ${y + 15}q-5 16 1 30t-1 34`} fill="none" stroke="#ffffff" strokeWidth="1" />
        <path d={`M${x - 3} ${y + 17}l3 -5 3 5Z`} fill={color} />
        <ellipse cx={x} cy={y} rx="11" ry="14" fill={color} />
        <path d={`M${x - 6} ${y - 2}q0 -7 5 -8`} fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      </g>
    ))}
    <path d="M-200 122H600V140H-200Z" fill={VERDE} />
    {[[62, NARANJA, GUINDA], [104, ROSA, VERDE], [-60, AZUL, ORO], [-130, ORO, GUINDA], [400, ROSA, GUINDA], [470, NARANJA, VERDE], [550, AZUL, GUINDA]].map(([x, caja, lazo]) => (
      <g key={x} transform={`translate(${x} 122)`}>
        <path d="M-14 -22H14V0H-14Z" fill={caja as string} />
        <path d="M-3 -22H3V0H-3ZM-16 -27H16V-20H-16Z" fill={lazo as string} />
        <path d="M0 -27q-12 -12 -13 -4t13 4q12 -12 13 -4t-13 4" fill="none" stroke={lazo as string} strokeWidth="3" />
      </g>
    ))}
    <Tarta x={200} escala={0.96} bizcocho={ROSA} crema="#ffffff" a={0.3} />
    <Tarta x={159} escala={0.5} bizcocho={ORO} crema={GUINDA} a={1.5} />
    <Tarta x={241} escala={0.5} bizcocho={AZUL} crema="#ffffff" a={1.8} />
    <g transform="translate(312 122)">
      <g className={estilos.temblor}>
        <path d="M5 -51q20 -2 19 20v14" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
        <path d="M20 -18h8l3 10H17Z" fill="#ffffff" />
        <path d="M-6 -56H6V-46H-6ZM-6 -56 -14 -60" fill="#ffffff" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
        <path d="M-14 -34Q-14 -47 0 -47T14 -34V0H-14Z" fill={GUINDA} />
        <circle cx="-5" cy="-30" r="4" fill="#ffffff" />
        <circle cx="6" cy="-30" r="4" fill="#ffffff" />
        <circle cx="-6.2" cy="-30.5" r="1.8" fill={TINTA} />
        <circle cx="4.8" cy="-30.5" r="1.8" fill={TINTA} />
        <path d="M-5 -18q2.5 -3 5 0t5 0" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      </g>
    </g>
  </Escenario>
);

const PETALOS = "M0 0C-5 -3 -3.5 -7 0 -6.5 3.5 -7 5 -3 0 0ZM0 0C1.3 -5.7 5.6 -5.5 6.2 -2 7.8 1.2 4.4 3.8 0 0ZM0 0C5.8 .6 6.3 4.8 3.8 6 1.3 8.4 -2.2 5.6 0 0ZM0 0C2.2 5.6 -1.3 8.4 -3.8 6 -6.3 4.8 -5.8 .6 0 0ZM0 0C-4.4 3.8 -7.8 1.2 -6.2 -2 -5.6 -5.5 -1.3 -5.7 0 0Z";
const FLORES = [GUINDA, ROSA, NARANJA, "#ffffff", AZUL, ORO, "#e8679a"];
const PASO = 8.4;
const ALTURAS = [10, 10, 7, 6, 12, 12, 6, 7, 10, 10];

const Flor = ({ x, y, color, lado = 1, a }: { x: number; y: number; color: string; lado?: number; a: number }) => (
  <g transform={`translate(${x} ${y}) scale(${lado})`}>
    <g className={estilos.brotar} style={variables({ "--a": `${a.toFixed(2)}s` })}>
      <path d={PETALOS} fill={color} />
      <circle r="2" fill={color === ORO || color === NARANJA ? GUINDA : ORO} />
    </g>
  </g>
);

const Banderola = ({ x, y, color }: { x: number; y: number; color: string }) => (
  <g className={estilos.brotar} style={variables({ "--a": "3.6s", transformOrigin: `${x}px ${y}px` })}>
    <path d={`M${x} ${y}v-21`} stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
    <path d={`M${x + 0.9} ${y - 21}l12 4 -12 4Z`} fill={color} />
  </g>
);

const Abeja = ({ x, y, a }: { x: number; y: number; a: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className={estilos.zumbar} style={variables({ "--a": `${a}s` })}>
      <ellipse cx="-1" cy="-4.5" rx="2.6" ry="4" fill="#dff3f7" transform="rotate(-20)" />
      <ellipse rx="5.5" ry="3.8" fill={ORO} />
      <path d="M-1.5 -3.600V3.600M1.5 -3.600V3.6" stroke={TINTA} strokeWidth="1.5" />
      <circle cx="4" cy="-.8" r=".8" fill={TINTA} />
    </g>
  </g>
);

export const Castillo = () => (
  <Escenario>
    <path d="M-200 118Q0 108 200 116T600 116V140H-200Z" fill={VERDE} />
    {Array.from({ length: 46 }, (_, i) => {
      const x = -196 + i * 17.4;
      if (x > 138 && x < 262) return null;
      const alto = 24 + ((i * 29) % 46);
      return (
        <g key={i}>
          <path d={`M${x} 122V${122 - alto}M${x} ${122 - alto * 0.35}q7 -2 9 -9q-8 0 -9 9`} stroke={VERDE} strokeWidth="2" fill={VERDE} strokeLinecap="round" />
          <Flor x={x} y={122 - alto} lado={1.5} color={FLORES[(i * 3) % FLORES.length]} a={0.6 + ((i * 7) % 12) * 0.2} />
        </g>
      );
    })}
    <Banderola x={166.4} y={42} color={GUINDA} />
    <Banderola x={233.6} y={42} color={GUINDA} />
    <Banderola x={200} y={25} color={ORO} />
    {ALTURAS.flatMap((alto, i) =>
      Array.from({ length: alto }, (_, fila) => {
        const [x, y] = [162.2 + i * PASO, 117 - fila * PASO];
        return <Flor key={`${i}-${fila}`} x={x} y={y} lado={0.86} color={FLORES[(i * 2 + fila * 3 + ((i * fila) % 3)) % FLORES.length]} a={0.7 + fila * 0.24 + ((i * 5) % 7) * 0.05} />;
      }),
    )}
    <g className={estilos.brotar} style={variables({ "--a": "3.9s", transformOrigin: "200px 96px" })}>
      <path d="M183 95H217Q217 114 200 114T183 95Z" fill={TINTA} stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" />
      <path d="M190 109.500Q200 103 210 109.5 206 114 200 114T190 109.500Z" fill={GUINDA} />
      <path d="M184 86v-6a4.5 4.5 0 0 1 9 0v6ZM207 86v-6a4.5 4.5 0 0 1 9 0v6Z" fill={TINTA} stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" />
    </g>
    <Abeja x={154} y={52} a={0} />
    <Abeja x={244} y={18} a={-1.1} />
    <Abeja x={92} y={34} a={-0.5} />
    <Abeja x={322} y={42} a={-1.6} />
  </Escenario>
);

const PELO_CASTANO = "#4a2818";
const Miembro = ({ d, color, ancho = 9, ...resto }: { d: string; color: string; ancho?: number; className?: string; style?: CSSProperties }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round" {...resto}>
    <path d={d} stroke={TINTA} strokeWidth={ancho + 4.5} />
    <path d={d} stroke={color} strokeWidth={ancho} />
  </g>
);

const Cabeza = ({ x, y, pelo = PELO_CASTANO }: { x: number; y: number; pelo?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-9 -4Q-23 -8 -24 9 -15 7 -9 2Z" fill={pelo} stroke={TINTA} strokeWidth="2.2" strokeLinejoin="round" />
    <circle r="11.5" fill={PIELES[0]} stroke={TINTA} strokeWidth="2.2" />
    <path d="M9 -6.500Q0 -2 -5 -2 -6 4 -9.5 5.5 -13.5 -4 -7 -9.5 2 -14.5 9 -6.500Z" fill={pelo} />
    <path d="M1 -.5v2M7 -.5v2" stroke={TINTA} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M1.5 5q3 2.5 5.5 0" fill="none" stroke={TINTA} strokeWidth="1.8" strokeLinecap="round" />
  </g>
);

const NUBE = [[-32, 6, 17], [-17, -11, 19], [6, -17, 21], [27, -6, 18], [36, 9, 14], [12, 9, 21], [-13, 11, 19]];

const Sala = ({ y, fondo, a, x, resto, children }: { y: number; fondo: string; a: number; x: number; resto: ReactNode; children: ReactNode }) => (
  <g transform={`translate(8 ${y})`}>
    <rect width="304" height="92" rx="13" fill={fondo} stroke={TINTA} strokeWidth="4.5" />
    {resto}
    <g className={estilos.esfumarse} style={variables({ "--a": `${a + 0.12}s` })}>
      {children}
    </g>
    <g className={estilos.reloj}>
      <rect x="238" y="10" width="56" height="23" rx="6" fill={TINTA} />
      <text x="266" y="27.5" textAnchor="middle" className={estilos.rotulo} fontSize="17" fill={ORO}>
        19:00
      </text>
    </g>
    <g transform={`translate(${x} 48)`}>
      <g className={estilos.nubarron} style={variables({ "--a": `${a}s` })}>
        {[TINTA, "#ffffff"].map((color, i) => (
          <g key={color} fill={color}>
            {NUBE.map(([cx, cy, r]) => (
              <circle key={cx} cx={cx} cy={cy} r={r + 3 - i * 3} />
            ))}
          </g>
        ))}
        <text y="7" textAnchor="middle" className={estilos.rotulo} fontSize="22" fill={GUINDA}>
          ¡Puf!
        </text>
      </g>
    </g>
  </g>
);

export const Humo = () => (
  <Lateral>
    <Sala y={3} fondo={ROSA} a={3.1} x={140} resto={<rect x="52" y="76" width="176" height="8" rx="4" fill={VERDE} stroke={TINTA} strokeWidth="2.6" />}>
      <g className={estilos.mecerse}>
        <Miembro d="M138 67 194 33" color={TINTA} ancho={11} />
        <Miembro d="M194 33 201 29" color={PIELES[0]} ancho={7} />
        <Miembro d="M138 67 108 42" color={GUINDA} ancho={15} />
        <Miembro d="M112 46 156 44" color={PIELES[0]} ancho={6} />
        <Cabeza x={101} y={24} />
      </g>
    </Sala>
    <Sala
      y={104}
      fondo={AZUL}
      a={3.45}
      x={140}
      resto={
        <>
          <path d="M3 80H301" stroke={TINTA} strokeWidth="3" />
          <g className={estilos.soltar}>
            <path d="M66 42H214" stroke={TINTA} strokeWidth="5" strokeLinecap="round" />
            <g fill={GUINDA} stroke={TINTA} strokeWidth="2.6">
              <rect x="72" y="20" width="11" height="44" rx="4" />
              <rect x="86" y="27" width="8" height="30" rx="3.5" />
              <rect x="197" y="20" width="11" height="44" rx="4" />
              <rect x="186" y="27" width="8" height="30" rx="3.5" />
            </g>
          </g>
        </>
      }
    >
      <Miembro d="M137 58 124 68 126 78M143 58 156 68 154 78" color={TINTA} ancho={9} />
      <g className={estilos.levantar}>
        <Miembro d="M140 42V56" color={GUINDA} ancho={18} />
        <Miembro d="M130 40 117 50 118 42M150 40 163 50 162 42" color={PIELES[0]} ancho={6} />
        <Cabeza x={140} y={21} />
      </g>
    </Sala>
    <Sala
      y={205}
      fondo="#ffffff"
      a={3.8}
      x={140}
      resto={
        <>
          <path d="M2.5 78H301.500V79Q301.5 89.5 291 89.500H13Q2.5 89.5 2.5 79Z" fill={VERDE} />
          <clipPath id="pista">
            <rect x="4" y="4" width="296" height="84" rx="10" />
          </clipPath>
          <g clipPath="url(#pista)">
            <path className={estilos.pista} d="M-60 84H380" stroke="#ffffff" strokeWidth="3" strokeDasharray="22 18" />
            <path className={estilos.pista} d="M-60 24H380M-46 42H380M-30 60H380" stroke={ROSA} strokeWidth="3.5" strokeLinecap="round" strokeDasharray="34 86" />
          </g>
        </>
      }
    >
      <Miembro className={`${estilos.zancada} ${estilos.zancadaDos}`} d="M136 54 148 64 139 77" color={TINTA} ancho={8} />
      <Miembro className={`${estilos.brazada} ${estilos.zancadaDos}`} d="M142 38 132 47 142 51" color={PIELES[0]} ancho={5.5} />
      <Miembro d="M142 38 136 54" color={GUINDA} ancho={15} />
      <Miembro className={estilos.zancada} d="M136 54 148 64 139 77" color={TINTA} ancho={8} />
      <Miembro className={estilos.brazada} d="M142 38 132 47 142 51" color={PIELES[0]} ancho={5.5} />
      <Cabeza x={148} y={19} />
    </Sala>
  </Lateral>
);

const PIEDRA = "#fff3dc";

/* Television coordinates: the ground is at y 33. */
const Monumentos = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 33)`}>
    <path d="M0 -4Q18 -11 36 -5T74 -5 120 -4H121V3H0Z" fill={VERDE} />
    <path d="M10 0Q16 -7 17 -25H19Q20 -7 26 0H22Q18 -6 14 0ZM13 -8H23M15 -14H21" fill={GUINDA} stroke={GUINDA} strokeWidth="1.2" />
    <path d="M37 0 50 -17 63 0Z" fill={ORO} />
    <path d="M50 -17 63 0H54Z" fill={NARANJA} />
    <g transform="rotate(8 76 0)">
      <path d="M72 0V-22H80V0Z" fill={PIEDRA} />
      <path d="M71 -5H81M71 -10H81M71 -15H81M71 -20H81" stroke={TINTA} strokeWidth="0.9" />
    </g>
    <path d="M97 0 99 -15H105L107 0Z" fill="#ffffff" />
    <path d="M98 -15Q102 -21 106 -15Z" fill={GUINDA} />
    <path d="M94 -23 110 -7M110 -23 94 -7" stroke={TINTA} strokeWidth="1.6" strokeLinecap="round" />
  </g>
);

const Pierna = ({ otra }: { otra?: boolean }) => (
  <g transform="translate(185 74)">
    <g className={`${estilos.muslo} ${otra ? estilos.otraPierna : ""}`}>
      <path d="M0 0V21" stroke={TINTA} strokeWidth="12" strokeLinecap="round" />
      <g className={`${estilos.espinilla} ${otra ? estilos.otraPierna : ""}`}>
        <path d="M0 21V40" stroke={TINTA} strokeWidth="9.5" strokeLinecap="round" />
        <path d="M-4 39H4Q12 40 12 46H-4Z" fill="#ffffff" stroke={TINTA} strokeWidth="2.2" strokeLinejoin="round" />
      </g>
    </g>
  </g>
);

export const Bici = () => (
  <Escenario>
    <g className={estilos.alejarse}>
      <path d="M-400 -400H800V33H-400Z" fill={AZUL} />
      <path d="M-400 32.500H800V200H-400Z" fill={TINTA} />
      <g className={estilos.paisaje}>
        {[60, 180, 300, 420].map((x) => (
          <Monumentos key={x} x={x} />
        ))}
        <path d="M60 36.500H560" stroke="#ffffff" strokeWidth="0.9" strokeDasharray="6 4" />
      </g>
    </g>
    <g className={estilos.salon}>
      <path d="M-300 -400H700V160H-300ZM162 3V39H238V3Z" fill="var(--fondo)" fillRule="evenodd" />
      <rect x="160" y="1" width="80" height="40" rx="4" fill="none" stroke="#ffffff" strokeWidth="4.5" />
      <path d="M-300 111H700V160H-300Z" fill={NARANJA} />
      <path d="M-300 111H700" stroke="#ffffff" strokeWidth="3" />
      <ellipse cx="200" cy="123" rx="64" ry="6.5" fill={ROSA} />
      <g stroke={TINTA} strokeWidth="2.2" strokeLinejoin="round">
        <path d="M30 84Q30 68 44 68H104Q118 68 118 84V104H30Z" fill={GUINDA} />
        <path d="M20 90a8 8 0 0 1 16 0V100H112V90a8 8 0 0 1 16 0V118H20Z" fill={GUINDA} />
        <path d="M74 70V100" fill="none" />
        <path d="M34 46H114V50H34Z" fill={ORO} />
        {[44, 60, 76, 92].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 34H${x + 11}V46H${x}Z`} fill="#ffffff" />
            <path d={`M${x - 1} 30H${x + 12}V34H${x - 1}Z`} fill={[GUINDA, AZUL, NARANJA, ROSA][i]} />
          </g>
        ))}
        <path d="M312 120V38M300 122 312 114 324 122M312 44H338" fill="none" strokeWidth="4" strokeLinecap="round" />
        <path d="M338 44v5" fill="none" />
        <path d="M338 49 356 57 360 92H316L320 57Z" fill={TINTA} />
        <path d="M330 53 338 74 346 53Z" fill="#ffffff" />
        <path d="M338 56 332 52V60ZM338 56 344 52V60Z" fill={GUINDA} strokeWidth="1" />
        <path d="M-120 40H-50V84H-120Z" fill={PIEDRA} />
        <path d="M-114 78 -92 54 -80 68 -72 60 -56 78Z" fill={AZUL} />
        <path d="M450 40H520V84H450Z" fill={PIEDRA} />
        <circle cx="485" cy="62" r="13" fill={ORO} />
        {[-160, 560].map((x) => (
          <g key={x}>
            <path d={`M${x} 98Q${x - 30} 86 ${x - 26} 60 ${x - 4} 66 ${x} 98 ${x - 8} 60 ${x + 4} 42 ${x + 14} 66 ${x} 98 ${x + 8} 68 ${x + 28} 62 ${x + 28} 88 ${x} 98Z`} fill={VERDE} />
            <path d={`M${x - 14} 96H${x + 14}L${x + 10} 120H${x - 10}Z`} fill={ROSA} />
          </g>
        ))}
      </g>
    </g>
    <g transform="translate(200 122) scale(.84) translate(-207 -122)">
      <Pierna otra />
      <g stroke={TINTA} strokeLinejoin="round" strokeLinecap="round">
        <path d="M172 120H242M190 120 184 80M224 118 229 62" fill="none" strokeWidth="8" />
        <path d="M172 120H242M190 120 184 80M224 118 229 62" fill="none" stroke="#ffffff" strokeWidth="3.5" />
        <path d="M173 76Q184 73 197 78 192 84 180 83 173 82 173 76Z" fill={GUINDA} strokeWidth="2.2" />
        <path d="M186 100H224" strokeWidth="6" />
        <circle cx="224" cy="101" r="14" fill={NARANJA} strokeWidth="2.6" />
        <circle cx="224" cy="101" r="4" fill="#ffffff" strokeWidth="2.2" />
        <path d="M229 62 219 58" fill="none" strokeWidth="5" />
        <path d="M225 46H240V58H225Z" fill="#ffffff" strokeWidth="2.2" />
      </g>
      <g className={estilos.biela}>
        <path d="M204 93V107" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <Pierna />
      <Miembro d="M186 70 195 50" color={ORO} ancho={16} />
      <Miembro d="M196 50 205 63 219 58" color={PIELES[0]} ancho={6} />
      <g className={estilos.cantar}>
        <Cabeza x={203} y={30} pelo={PELO_NEGRO} />
        <path d="M192.5 25Q202 23 212 20" fill="none" stroke={GUINDA} strokeWidth="4.5" strokeLinecap="round" />
      </g>
      <path className={estilos.sudor} d="M184 34q5 7 0 9.500q-5 -2.5 0 -9.500Z" fill="#ffffff" stroke={TINTA} strokeWidth="1.2" />
    </g>
  </Escenario>
);

const ASFALTO = "#7d8f8b";
const TIERRA = "#6b3f22";
const alPasar = (x: number) => variables({ "--a": `${Math.max(0, 0.2 + (2.6 * (x + 40)) / 300).toFixed(2)}s` });

const Edificio = ({ x, ancho, alto, color }: { x: number; ancho: number; alto: number; color: string }) => (
  <g transform={`translate(${x} 104)`}>
    <g className={estilos.brotar} style={alPasar(x)}>
      <path d={`M${-ancho / 2} ${-alto}H${ancho / 2}V0H${-ancho / 2}Z`} fill={color} />
      <path d={`M${-ancho / 2 - 2} ${-alto - 4}H${ancho / 2 + 2}V${-alto}H${-ancho / 2 - 2}Z`} fill={PIEDRA} />
      {Array.from({ length: Math.floor((alto - 16) / 15) * 3 }, (_, i) => (
        <rect key={i} x={((i % 3) - 1) * ancho * 0.29 - 3.5} y={8 - alto + Math.floor(i / 3) * 15} width="7" height="9" rx="1" fill={(i * 7 + ancho) % 4 ? TINTA : ORO} />
      ))}
      <path d="M-4.5 0V-10a4.5 4.5 0 0 1 9 0V0Z" fill={TINTA} />
    </g>
  </g>
);

const Fase = ({ x, n }: { x: number; n: number }) => (
  <g transform={`translate(${x} 126)`}>
    <path d="M0 0V-22" stroke={PIEDRA} strokeWidth="3" />
    <rect x="-20" y="-38" width="40" height="17" rx="3" fill={ORO} />
    <text y="-25.5" textAnchor="middle" className={estilos.rotulo} fontSize="11" fill={TINTA}>
      Fase {n}
    </text>
  </g>
);

export const Calles = () => (
  <Escenario>
    {Array.from({ length: 40 }, (_, i) => (
      <circle key={i} cx={-196 + i * 20.4} cy={4 + ((i * 37) % 58)} r={0.8 + (i % 3) * 0.4} fill="#ffffff" />
    ))}
    <g className={estilos.luna}>
      <path d="M190 12a17 17 0 1 0 17 25a14 14 0 0 1 -17 -25Z" fill={ORO} />
    </g>
    <g className={estilos.amanecer}>
      <circle cx="184" cy="36" r="24" fill={NARANJA} />
      <circle cx="184" cy="36" r="19" fill={ORO} />
      <path d="M173 32q4 3 8 0M187 32q4 3 8 0" fill="none" stroke={TINTA} strokeWidth="2.2" strokeLinecap="round" />
      <ellipse className={estilos.bostezo} cx="184" cy="42" rx="4" ry="5" fill={TINTA} />
    </g>
    {[[-182, 40, 62, ROSA], [-138, 36, 78, AZUL], [-96, 40, 54, NARANJA], [-54, 36, 70, ROSA], [-14, 36, 58, AZUL], [26, 36, 80, GUINDA], [66, 36, 62, NARANJA], [108, 38, 74, ROSA]].map(([x, ancho, alto, color]) => (
      <Edificio key={x} x={x as number} ancho={ancho as number} alto={alto as number} color={color as string} />
    ))}
    <g transform="translate(184 104)">
      <g className={estilos.brotar} style={alPasar(184)}>
        <g fill={PIEDRA} stroke={TINTA} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M-14 -46H14V-38H-14ZM-14 -46 0 -54 14 -46Z" />
          <path d="M-39 -34H39V0H-39Z" />
          <path d="M-41 -38H41V-33H-41Z" />
        </g>
        <path d="M-35.5 0V-18H-27.500V0ZM27.5 0V-18H35.500V0ZM-22.5 0V-17a5.5 5.5 0 0 1 11 0V0ZM11.5 0V-17a5.5 5.5 0 0 1 11 0V0ZM-6.5 0V-19a6.5 6.5 0 0 1 13 0V0Z" fill={TINTA} />
        <path d="M-25 -31V0M-9 -31V0M9 -31V0M25 -31V0" stroke={NARANJA} strokeWidth="1.8" />
        <path d="M-37 -42a2.5 2.5 0 1 1 5 0v4h-5ZM-25 -42a2.5 2.5 0 1 1 5 0v4h-5ZM20 -42a2.5 2.5 0 1 1 5 0v4h-5ZM32 -42a2.5 2.5 0 1 1 5 0v4h-5Z" fill={PIEDRA} />
      </g>
    </g>
    {[[318, 40, 60], [372, 44, 78], [430, 40, 56], [486, 42, 72], [544, 42, 60], [594, 36, 74]].map(([x, ancho, alto]) => (
      <path key={x} d={`M${x - ancho / 2} 104V${104 - alto}H${x + ancho / 2}V104`} fill="none" stroke={ROSA} strokeWidth="1.8" strokeDasharray="5 4" />
    ))}
    <path d="M-200 104H600V140H-200Z" fill={ASFALTO} />
    <path d="M-200 105.500H600" stroke={PIEDRA} strokeWidth="3" />
    <path d="M-192 122H600" stroke="#ffffff" strokeWidth="3.5" strokeDasharray="18 12" />
    <g className={estilos.desenrollar}>
      <path d="M252 104H1000V140H240Z" fill={TIERRA} />
    </g>
    {Array.from({ length: 16 }, (_, i) => (
      <circle key={i} cx={282 + i * 21} cy={110 + ((i * 13) % 17)} r={1.2 + (i % 3) * 0.5} fill={ORO} opacity="0.5" />
    ))}
    <Fase x={330} n={2} />
    <Fase x={430} n={3} />
    <Fase x={530} n={4} />
    <g className={estilos.volcar} style={alPasar(174)}>
      <Fase x={204} n={1} />
    </g>
    <g className={estilos.desenrollar}>
      <g stroke={TINTA} strokeWidth="2.2" strokeLinejoin="round">
        <path d="M235 101 249 91A12 12 0 0 1 266 107L256 128Z" fill="#5c6d69" />
        <circle cx="244" cy="116" r="16.5" fill={ASFALTO} />
      </g>
      <g className={estilos.rollo}>
        <path d="M244 116q3 -4 6 0t-5 6 -10 -5 8 -12 14 9 -9 15" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <g transform="translate(212 101)">
        <g className={`${estilos.paso} ${estilos.otroPaso}`}>
          <Miembro d="M0 0V20H4" color={AZUL} ancho={7} />
        </g>
        <g className={estilos.paso}>
          <Miembro d="M0 0V20H4" color={AZUL} ancho={7} />
        </g>
        <Miembro d="M0 -2 8 -18" color={NARANJA} ancho={15} />
        <path d="M-7 -8 8 -1M-3 -16 11 -9" stroke={ORO} strokeWidth="3" />
        <Miembro d="M8 -17 13 -5 24 -3" color={PIELES[0]} ancho={5.5} />
        <Cabeza x={15} y={-34} />
        <path d="M2 -37Q2 -51 15 -51T28 -39L32 -38Q32 -35 29 -35.500L2 -35Z" fill="#ffffff" stroke={TINTA} strokeWidth="2" strokeLinejoin="round" />
        <path d="M15 -51V-42" stroke={TINTA} strokeWidth="1.8" />
      </g>
    </g>
  </Escenario>
);

const FACHADA = "#0b4a41";

/* 56 units long, with the ground at y 0. What goes inside shows through the windows. */
const Turismo = ({ x, color, children }: { x: number; color: string; children?: ReactNode }) => (
  <g transform={`translate(${x} 120)`} stroke={TINTA} strokeWidth="1.8" strokeLinejoin="round">
    <path d="M-20 -40H16V-20H-20Z" fill={children ? "#d8f1f7" : TINTA} stroke="none" />
    {children}
    <path d="M-28 -7V-19Q-28 -23 -23 -24L-18 -38Q-17 -42 -12 -42H8Q12 -42 14 -39L21 -24Q28 -23 28 -16V-7ZM-18 -24H-3V-38H-12Q-14 -38 -14.5 -36ZM0 -24H16L10.5 -36Q9.5 -38 7.5 -38H0Z" fill={color} fillRule="evenodd" />
    <path d="M-1.5 -23V-8M3 -19.5H7" fill="none" strokeLinecap="round" />
    <path d="M-28 -18H-25V-13H-28ZM28 -18H25V-13H28Z" fill={ORO} strokeWidth="1" />
    {[-16, 16].map((r) => (
      <g key={r}>
        <circle cx={r} cy="-6" r="6" fill={PELO_NEGRO} />
        <circle cx={r} cy="-6" r="2.4" fill="#ffffff" stroke="none" />
      </g>
    ))}
  </g>
);

const Laser = ({ d, a }: { d: string; a: number }) => (
  <g className={estilos.laser} style={variables({ "--a": `${a}s` })} fill="none">
    <path d={d} stroke={GUINDA} strokeWidth="3.2" />
    <path d={d} stroke={ROSA} strokeWidth="0.9" />
  </g>
);

export const Aparcar = () => (
  <Escenario>
    <path d="M-200 24H600V106H-200Z" fill={FACHADA} />
    <path d="M-200 20H600V25H-200Z" fill={VERDE} />
    {Array.from({ length: 11 }, (_, i) => -200 + i * 80).map((x, i) => (
      <g key={x} transform={`translate(${x} 0)`}>
        {[-40, x === 200 ? 40 : 0].map((v) => (
          <g key={v}>
            <path d={`M${v - 6} 52V37a6 6 0 0 1 12 0V52Z`} fill={(i + v) % 3 ? TINTA : ORO} />
            <path d={`M${v - 9} 52H${v + 9}M${v - 8} 46V52M${v - 4} 46V52M${v} 46V52M${v + 4} 46V52M${v + 8} 46V52M${v - 9} 46H${v + 9}`} stroke={VERDE} strokeWidth="1.1" />
          </g>
        ))}
        <path d="M-32 72H32V106H-32Z" fill={i % 2 ? ORO : TINTA} />
        {Array.from({ length: 8 }, (_, r) => (
          <path key={r} d={`M${r * 8 - 32} 62h8v9a4 4 0 0 1 -8 0Z`} fill={r % 2 ? "#ffffff" : [GUINDA, NARANJA, AZUL][i % 3]} />
        ))}
      </g>
    ))}
    <path d="M-200 104H600V112H-200Z" fill={ASFALTO} />
    <path d="M-200 112H600V160H-200Z" fill={TINTA} />
    <Laser d="M-200 20 600 64M-200 66 600 22" a={1.1} />
    <Laser d="M-200 50 600 90M-200 92 600 48" a={1.75} />
    <Laser d="M-200 84 600 110M-200 112 600 82" a={2.3} />
    <rect x="171" y="31" width="58" height="17" rx="2.5" fill="#ffffff" stroke={GUINDA} strokeWidth="2" />
    <text x="200" y="43" textAnchor="middle" className={estilos.rotulo} fontSize="9.5" fill={TINTA}>
      Completo
    </text>
    <g stroke={TINTA} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M204 30Q203 18 213 18 224 18 224 30Z" fill={NARANJA} />
      <path d="M223 28Q230 30 226 38" fill="none" strokeWidth="4.4" />
      <path d="M223 28Q230 30 226 38" fill="none" stroke={NARANJA} strokeWidth="2.2" />
      <path d="M197 29Q194.5 23 196 14L201 19.500H205L210 14Q211.5 23 209 29 203 32 197 29Z" fill={NARANJA} />
      <path d="M199 25q1.200 1.200 2.400 0M204.500 25q1.200 1.200 2.400 0" fill="none" strokeWidth="1" />
    </g>
    {[0, 1.2].map((a) => (
      <path key={a} className={estilos.nota} style={variables({ "--a": `${a}s` })} d="M186 9h6l-6 7h6" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    ))}
    {[-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].map((k) => (
      <Turismo key={k} x={200 + k * 60} color={[ROSA, AZUL, NARANJA, "#ffffff", GUINDA][(k + 10) % 5]} />
    ))}
    <g className={estilos.descolgar}>
      <path className={estilos.soltarCable} d="M200 -500V28" stroke="#8aa5a0" strokeWidth="1.2" />
      <g className={estilos.balanceo}>
        <g className={estilos.soltarCable} fill="none" stroke="#ffffff" strokeLinejoin="round">
          <path d="M174 101 200 28 226 101" strokeWidth="1.4" />
          <circle cx="200" cy="27" r="3" fill={ORO} stroke={TINTA} strokeWidth="1.2" />
        </g>
        <Turismo x={200} color={VERDE}>
          <g transform="translate(6 -29) scale(.56)">
            <Cabeza x={0} y={0} />
            <path d="M-8 -1.500H11V1Q10 4 7 4T3 1H2Q1 4 -2 4T-5 0Z" fill={PELO_NEGRO} stroke="none" />
          </g>
        </Turismo>
        <g className={estilos.intermitente} fill={NARANJA}>
          <circle cx="173" cy="104.500" r="4" />
          <circle cx="227" cy="104.500" r="4" />
        </g>
      </g>
    </g>
  </Escenario>
);

const ALMACEN = "#a81529";
const MANGAS = [AZUL, NARANJA, VERDE, "#ffffff", ROSA, ORO];

const Brazo = ({ x, alto, i, children }: { x: number; alto: number; i: number; children?: ReactNode }) => (
  <g transform={`translate(${x} 150)`}>
    <g className={estilos.agarrar} style={variables({ "--a": `${-((i * 0.37) % 1.3).toFixed(2)}s` })}>
      <Miembro d={`M0 0V${10 - alto}`} color={PIELES[(i * 2) % 3]} />
      <Miembro d={`M0 10V${38 - alto}`} color={MANGAS[i % 6]} ancho={12} />
      <g transform={`translate(0 ${-alto})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {[
          [TINTA, 6.4, 13.5],
          [PIELES[(i * 2) % 3], 3.2, 9.5],
        ].map(([color, dedo, palma]) => (
          <g key={color} stroke={color as string}>
            <path d="M-4 4-8 -7M-1.500 2-3 -10M1.500 2 3 -10M4 4 8 -6M5 8 12 3" strokeWidth={dedo} />
            <path d="M-1 6H1" strokeWidth={palma} />
          </g>
        ))}
      </g>
      {children}
    </g>
  </g>
);

const Bota = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 108)`} stroke={TINTA} strokeWidth="2" strokeLinejoin="round">
    <path d="M-5 -17H5V-10Q13 -9 13 -3H-5Z" fill={PELO_NEGRO} stroke="#ffffff" strokeWidth="1.2" />
    <path d="M-6.500 -4.500H14.500V0H-6.500Z" fill={ORO} strokeWidth="1.4" />
    <path d="M-6.500 -19H6.500V-15H-6.500Z" fill={ROSA} strokeWidth="1.4" />
  </g>
);

export const Prenda = () => (
  <Escenario>
    {Array.from({ length: 14 }, (_, i) => -200 + i * 62).map((x, i) => (
      <g key={x} transform={`translate(${x} 0)`}>
        <path d="M0 30V140M0 58H62M0 92H62" stroke={ALMACEN} strokeWidth="4" />
        <path d={i % 2 ? "M8 40H28V56H8ZM34 46H54V56H34ZM14 70H46V90H14Z" : "M10 44H42V56H10ZM8 74H26V90H8ZM32 68H54V90H32Z"} fill={ALMACEN} />
      </g>
    ))}
    <path d="M-200 9H600" stroke={TINTA} strokeWidth="6" />
    <path d="M-200 9H600" stroke="#ffffff" strokeWidth="2.6" />
    <g className={estilos.gentio}>
      {Array.from({ length: 33 }, (_, i) => (
        <Brazo key={i} x={-198 + i * 25} alto={78 + ((i * 17) % 23)} i={i} />
      ))}
    </g>
    <g className={estilos.saltar}>
      <g stroke={TINTA} strokeWidth="2.2" strokeLinejoin="round">
        <path d="M166 108H212V160H166Z" fill={NARANJA} />
        <path d="M184 108H194V160H184Z" fill={ORO} strokeWidth="1.2" />
      </g>
      <Miembro d="M184 76 180 92M194 76 199 92" color={AZUL} ancho={9} />
      <Bota x={178} />
      <Bota x={199} />
      <Miembro d="M180 56 168 66 178 75" color={VERDE} ancho={6.5} />
      <Miembro d="M189 57V73" color={VERDE} ancho={17} />
      <Miembro d="M196 56 209 42 228 20" color={PIELES[0]} ancho={6.5} />
      <Miembro d="M195 57 199 53" color={VERDE} ancho={7} />
      <path transform="translate(208 43.5) rotate(42) scale(1.1)" d="M0 3.500Q-5 -.5 -2.500 -2.500 -.5 -3.500 0 -1.200 .5 -3.500 2.500 -2.500 5 -.5 0 3.500Z" fill={GUINDA} />
      <Cabeza x={189} y={36} pelo="#7a4a22" />
    </g>
    <g className={estilos.ultima}>
      <g transform="translate(228 21)">
        <g className={estilos.percha}>
          <path d="M0 0Q0 -8 -4 -8M0 0V4L-11 10H11L0 4" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-11 9-5 8Q0 14 5 8L11 9 8 22 17 44Q12 48 8 44 4 48 0 44 -4 48 -8 44 -12 48 -17 44L-8 22Z" fill={ORO} stroke={TINTA} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M-8 22H8" stroke={TINTA} strokeWidth="2.6" />
          <path d="M-5 29h.01M4 30h.01M-9 37h.01M0 37h.01M9 38h.01M0 16h.01" stroke={NARANJA} strokeWidth="3.4" strokeLinecap="round" />
        </g>
      </g>
      <Miembro d="M225.500 20H230" color={PIELES[0]} ancho={5} className={estilos.agarrada} />
    </g>
    {[[246, 22, 9, 3.1], [208, 20, 7, 3.25], [247, 60, 7, 3.4]].map(([x, y, lado, a]) => (
      <g key={a} transform={`translate(${x} ${y})`}>
        <g className={estilos.brotar} style={variables({ "--a": `${a}s` })}>
          <Estrella x={0} y={0} lado={lado} fill="#ffffff" />
        </g>
      </g>
    ))}
    <g className={estilos.gentio}>
      {[-182, -130, -84, -28, 22, 74, 118, 152, 258, 296, 342, 398, 444, 500, 552].map((x, i) => (
        <Brazo key={x} x={x} alto={66 + ((i * 11) % 15)} i={i + 2}>
          {x === 152 && (
            <g className={estilos.brotar} style={variables({ "--a": "3.7s" })}>
              <g transform="translate(0 -96) scale(.75)">
                <path d="M-1 40V-26" stroke={TINTA} strokeWidth="2.6" strokeLinecap="round" />
                <path d="M0 -25Q8 -29 14 -25T27 -25V-9Q20 -5 14 -9T0 -9Z" fill="#ffffff" stroke={TINTA} strokeWidth="1.8" strokeLinejoin="round" />
              </g>
            </g>
          )}
        </Brazo>
      ))}
    </g>
  </Escenario>
);
