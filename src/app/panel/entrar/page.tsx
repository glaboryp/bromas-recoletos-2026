"use client";

import { useActionState } from "react";
import { Logo } from "@/components/Logo";
import { entrarEnPanel } from "../acciones";
import estilos from "../panel.module.css";

export default function Entrar() {
  const [error, accion, entrando] = useActionState(entrarEnPanel, null);
  return (
    <main className="pagina">
      <Logo />
      <h1 className={estilos.titulo}>Panel de canciones</h1>
      <form action={accion} className={`${estilos.hoja} ${estilos.formulario}`}>
        <div className={estilos.campo}>
          <label htmlFor="clave">Contraseña</label>
          <input id="clave" name="clave" type="password" autoComplete="current-password" required aria-describedby="error" />
          <p id="error" className="error" role="alert">
            {error}
          </p>
        </div>
        <div>
          <button className="boton" disabled={entrando}>
            {entrando ? "Entrando…" : "Entrar"}
          </button>
        </div>
      </form>
    </main>
  );
}
