"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import estilos from "@/app/panel/panel.module.css";
import { guardarEnWrapped } from "@/app/panel/wrapped/acciones";
import { type DatosPantalla, type Dibujo, FONDOS, type Fondo, type Icono, ICONOS, type Pantalla } from "@/lib/pantallas";
import { Escena } from "./wrapped/Escena";

const DIBUJOS: Record<Dibujo["tipo"], string> = {
  roscon: "Roscón (sin dato)",
  monton: "Montón: un icono repetido",
  bufandas: "Bufandas: una clasificación",
  discos: "Discos: un top 3",
  punto: "Punto que se deshace",
  colchon: "Colchón que se desinfla",
  contador: "Contador: una cifra que sube",
  libros: "Torre de libros",
  tele: "En la tele y en la radio",
  acreditacion: "Acreditación que cambia de puesto",
  copas: "Copas que se jubilan",
  coche: "Al volante",
  premio: "Trofeo con gafas de sol",
  obras: "Obras del vecino",
  metaverso: "Metaverso",
  coro: "Coro casi vacío",
  guitarra: "Guitarra",
  papamovil: "Papamóvil",
  camiseta: "Camiseta con dos estrellas",
  tartas: "Tres tartas de 50 años",
  castillo: "Castillo de flores",
  humo: "Tres deportes y bomba de humo",
  bici: "Bici estática delante de la tele",
  calles: "Calles que se desenrollan",
  aparcar: "Aparcar como en una peli de espías",
  prenda: "Manos a por la última prenda",
};
const COLORES: Record<Fondo, string> = { verde: "Verde", blanco: "Blanco", guinda: "Guinda", naranja: "Naranja", tinta: "Oscuro" };
const NOMBRES_ICONO: Record<Icono, string> = {
  pez: "Pez", carne: "Carne", pera: "Pera", luna: "Luna", libro: "Libro",
  guitarra: "Guitarra", volante: "Volante", flexo: "Flexo", nota: "Nota musical", ovillo: "Ovillo",
  vaso: "Vaso", gafas: "Gafas de sol", silla: "Silla", microfono: "Micrófono", taladro: "Taladro", mitra: "Mitra", estrella: "Estrella",
};

// Keeps what was typed for every drawing, so switching between them loses nothing.
function borradorDe(pantalla?: Pantalla) {
  const d = pantalla?.dibujo;
  const filas = d?.tipo === "bufandas" ? d.filas : [];
  return {
    frase: pantalla?.frase ?? "",
    giro: pantalla?.giro ?? "",
    remate: pantalla?.remate ?? "",
    personas: pantalla?.personas ?? [],
    fondo: pantalla?.fondo ?? ("verde" as Fondo),
    tipo: d?.tipo ?? ("monton" as Dibujo["tipo"]),
    icono: d?.tipo === "monton" ? d.icono : ICONOS[0],
    cantidad: d?.tipo === "monton" || d?.tipo === "libros" || d?.tipo === "acreditacion" ? String(d.cantidad) : "",
    hasta: d?.tipo === "contador" ? String(d.hasta) : "",
    unidad: d?.tipo === "contador" ? d.unidad : "",
    rotulo: d?.tipo === "tele" ? d.rotulo : d?.tipo === "acreditacion" ? d.nombre : "",
    noches: d?.tipo === "colchon" ? String(d.noches) : "",
    filas: Array.from({ length: 5 }, (_, i) => filas[i] ?? { nombre: "", cifra: "" }),
    discos: d?.tipo === "discos" ? d.discos : ICONOS.slice(0, 3).map((icono) => ({ icono, nombre: "" })),
  };
}
type Borrador = ReturnType<typeof borradorDe>;

const entero = (valor: string) => (/^\d+$/.test(valor.trim()) ? Number(valor) : NaN);

function datosDe(b: Borrador): DatosPantalla {
  const dibujos: Partial<Record<Dibujo["tipo"], Dibujo>> = {
    monton: { tipo: "monton", icono: b.icono, cantidad: entero(b.cantidad) },
    bufandas: { tipo: "bufandas", filas: b.filas.filter((f) => f.nombre.trim() || f.cifra.trim()) },
    discos: { tipo: "discos", discos: b.discos },
    colchon: { tipo: "colchon", noches: entero(b.noches) },
    libros: { tipo: "libros", cantidad: entero(b.cantidad) },
    contador: { tipo: "contador", hasta: entero(b.hasta), unidad: b.unidad },
    tele: { tipo: "tele", rotulo: b.rotulo },
    acreditacion: { tipo: "acreditacion", nombre: b.rotulo, cantidad: entero(b.cantidad) },
  };
  return { frase: b.frase, giro: b.giro, remate: b.remate, personas: b.personas, fondo: b.fondo, dibujo: dibujos[b.tipo] ?? ({ tipo: b.tipo } as Dibujo) };
}

function paraVista(datos: DatosPantalla): DatosPantalla {
  const cuantos = (n: number, tope = 100) => Math.min(Math.max(n || 1, 1), tope);
  const { dibujo } = datos;
  return {
    ...datos,
    frase: datos.frase || "Aquí va la frase",
    dibujo:
      dibujo.tipo === "monton" || dibujo.tipo === "libros" || dibujo.tipo === "acreditacion" ? { ...dibujo, cantidad: cuantos(dibujo.cantidad) }
      : dibujo.tipo === "colchon" ? { ...dibujo, noches: cuantos(dibujo.noches) }
      : dibujo.tipo === "contador" ? { ...dibujo, hasta: cuantos(dibujo.hasta, 999999) }
      : dibujo,
  };
}

export function FormularioPantalla({ canciones, pantalla }: { canciones: { slug: string; para: string }[]; pantalla?: Pantalla }) {
  const router = useRouter();
  const [id] = useState(() => pantalla?.id ?? crypto.randomUUID());
  const [borrador, setBorrador] = useState(() => borradorDe(pantalla));
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const cambiar = (cambio: Partial<Borrador>) => setBorrador((b) => ({ ...b, ...cambio }));
  const cambiarEn = <T,>(lista: T[], i: number, cambio: Partial<T>) => lista.map((x, j) => (i === j ? { ...x, ...cambio } : x));
  const datos = datosDe(borrador);

  async function alEnviar(evento: FormEvent) {
    evento.preventDefault();
    setError("");
    setGuardando(true);
    try {
      const resultado = await guardarEnWrapped(id, datos, !pantalla);
      if (resultado.ok) return router.push("/panel/wrapped");
      setError(resultado.error);
    } catch {
      setError("No se ha podido guardar. Revisa la conexión y prueba otra vez.");
    }
    setGuardando(false);
  }

  const texto = (campo: "frase" | "giro" | "remate", etiqueta: string, tope: number, ayuda: string) => (
    <div className={estilos.campo}>
      <label htmlFor={campo}>{etiqueta}</label>
      <input id={campo} maxLength={tope} required={campo === "frase"} value={borrador[campo]} onChange={(e) => cambiar({ [campo]: e.target.value })} aria-describedby={`${campo}-ayuda`} />
      <p id={`${campo}-ayuda`} className={estilos.ayuda}>
        {ayuda} {borrador[campo].length} de {tope}.
      </p>
    </div>
  );
  const campoSuelto = (campo: "unidad" | "rotulo", etiqueta: string) => (
    <div className={estilos.campo}>
      <label htmlFor={campo}>{etiqueta}</label>
      <input id={campo} maxLength={20} value={borrador[campo]} onChange={(e) => cambiar({ [campo]: e.target.value })} />
    </div>
  );
  const numero = (campo: "cantidad" | "noches" | "hasta", etiqueta: string, ayuda = "Del 1 al 100. Es lo que se dibuja: en la frase puedes poner la cifra que quieras.") => (
    <div className={estilos.campo}>
      <label htmlFor={campo}>{etiqueta}</label>
      <input id={campo} inputMode="numeric" value={borrador[campo]} onChange={(e) => cambiar({ [campo]: e.target.value })} aria-describedby={`${campo}-ayuda`} />
      <p id={`${campo}-ayuda`} className={estilos.ayuda}>
        {ayuda}
      </p>
    </div>
  );
  const iconos = (idCampo: string, etiqueta: string, valor: Icono, alCambiar: (icono: Icono) => void) => (
    <div className={estilos.campo}>
      <label htmlFor={idCampo}>{etiqueta}</label>
      <select id={idCampo} value={valor} onChange={(e) => alCambiar(e.target.value as Icono)}>
        {ICONOS.map((icono) => (
          <option key={icono} value={icono}>
            {NOMBRES_ICONO[icono]}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className={estilos.conVista}>
      <form onSubmit={alEnviar} className={`${estilos.hoja} ${estilos.formulario}`}>
        {texto("frase", "Frase", 90, "El titular, con el nombre y la cifra.")}
        {texto("giro", "Giro (opcional)", 60, "Aparece después, a mitad del dibujo.")}
        {texto("remate", "Remate (opcional)", 110, "En pequeño, al final.")}

        <fieldset className={estilos.grupo}>
          <legend>De quién es</legend>
          <p className={estilos.ayuda}>
            {canciones.length ? "Sirve para avisar de quién falta. Si es de toda la casa, no marques a nadie." : "Cuando haya canciones, aquí saldrán sus nombres."}
          </p>
          <div className={estilos.casillas}>
            {canciones.map(({ slug, para }) => (
              <label key={slug}>
                <input
                  type="checkbox"
                  checked={borrador.personas.includes(slug)}
                  onChange={(e) => cambiar({ personas: e.target.checked ? [...borrador.personas, slug] : borrador.personas.filter((p) => p !== slug) })}
                />
                {para}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={estilos.grupo}>
          <legend>Color de fondo</legend>
          <div className={estilos.casillas}>
            {(Object.keys(FONDOS) as Fondo[]).map((fondo) => (
              <label key={fondo}>
                <input type="radio" name="fondo" checked={borrador.fondo === fondo} onChange={() => cambiar({ fondo })} />
                <span className={estilos.muestraColor} style={{ background: FONDOS[fondo].fondo }} />
                {COLORES[fondo]}
              </label>
            ))}
          </div>
        </fieldset>

        <div className={estilos.campo}>
          <label htmlFor="dibujo">Dibujo</label>
          <select id="dibujo" value={borrador.tipo} onChange={(e) => cambiar({ tipo: e.target.value as Dibujo["tipo"] })}>
            {Object.entries(DIBUJOS).map(([tipo, nombre]) => (
              <option key={tipo} value={tipo}>
                {nombre}
              </option>
            ))}
          </select>
        </div>

        {borrador.tipo === "monton" && iconos("icono", "Icono", borrador.icono, (icono) => cambiar({ icono }))}
        {borrador.tipo === "monton" && numero("cantidad", "Cuántas veces se repite")}
        {borrador.tipo === "libros" && numero("cantidad", "Cuántos libros")}
        {borrador.tipo === "contador" && (
          <div className={estilos.fila}>
            {numero("hasta", "Hasta qué cifra sube", "Del 1 al 999999, sin puntos.")}
            {campoSuelto("unidad", "Qué se cuenta (opcional)")}
          </div>
        )}
        {borrador.tipo === "tele" && campoSuelto("rotulo", "Rótulo en la pantalla")}
        {borrador.tipo === "acreditacion" && (
          <div className={estilos.fila}>
            {campoSuelto("rotulo", "Nombre en la acreditación")}
            {numero("cantidad", "Cuántas bajas", "Del 1 al 100.")}
          </div>
        )}
        {borrador.tipo === "colchon" && numero("noches", "Cuántas lunas salen")}
        {borrador.tipo === "bufandas" && (
          <fieldset className={estilos.grupo}>
            <legend>Bufandas, de la primera a la última</legend>
            <p className={estilos.ayuda}>Entre 2 y 5. Deja vacías las que sobren.</p>
            {borrador.filas.map((fila, i) => (
              <div key={i} className={estilos.fila}>
                <input aria-label={`Nombre ${i + 1}`} placeholder="Nombre" maxLength={20} value={fila.nombre} onChange={(e) => cambiar({ filas: cambiarEn(borrador.filas, i, { nombre: e.target.value }) })} />
                <input aria-label={`Cifra ${i + 1}`} placeholder="Cifra" maxLength={12} value={fila.cifra} onChange={(e) => cambiar({ filas: cambiarEn(borrador.filas, i, { cifra: e.target.value }) })} />
              </div>
            ))}
          </fieldset>
        )}
        {borrador.tipo === "discos" &&
          borrador.discos.map((disco, i) => (
            <div key={i} className={estilos.fila}>
              <div className={estilos.campo}>
                <label htmlFor={`disco-${i}`}>Puesto {i + 1}</label>
                <input id={`disco-${i}`} maxLength={20} value={disco.nombre} onChange={(e) => cambiar({ discos: cambiarEn(borrador.discos, i, { nombre: e.target.value }) })} />
              </div>
              {iconos(`icono-${i}`, "Icono", disco.icono, (icono) => cambiar({ discos: cambiarEn(borrador.discos, i, { icono }) }))}
            </div>
          ))}

        {error && <p className="error" role="alert">{error}</p>}
        <div className={estilos.acciones}>
          <button className="boton" disabled={guardando}>
            {guardando ? "Guardando…" : "Guardar pantalla"}
          </button>
          <Link href="/panel/wrapped">Volver sin guardar</Link>
        </div>
      </form>

      <section className={estilos.vista} aria-label="Vista previa">
        <h2>Así se verá</h2>
        <div className={estilos.tele} aria-hidden="true">
          <Escena pantalla={paraVista(datos)} quieta />
        </div>
        <div className={estilos.movil} aria-hidden="true">
          <Escena pantalla={paraVista(datos)} quieta />
        </div>
      </section>
    </div>
  );
}
