"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import estilos from "./nav_izquierdo.module.css";

const opciones = [
  { nombre: "Home", icono: "shopping-cart" },
  { nombre: "Ventas", icono: "receipt" },
  { nombre: "Inventario", icono: "boxes" },
  { nombre: "Reportes", icono: "chart-histogram" },
];

function Nav_izquierdo() {
  const pathname = usePathname();
  const router = useRouter();
  const [activo, setActivo] = useState("Punto de venta");
  const [contraido, setContraido] = useState(false);
  const [cerrandoSesion, setCerrandoSesion] = useState(false);
  const [confirmarCierre, setConfirmarCierre] = useState(false);
  const [errorSesion, setErrorSesion] = useState("");
  const apartadoActivo =
    pathname === "/inventario" ? "Inventario" : activo;

  async function cerrarSesion() {
    if (cerrandoSesion) return;
    setCerrandoSesion(true);
    setErrorSesion("");

    try {
      const respuesta = await fetch("/api/auth/logout", { method: "POST" });

      if (!respuesta.ok) {
        throw new Error("No se pudo cerrar la sesión. Inténtalo de nuevo.");
      }

      window.location.replace("/login");
    } catch (error) {
      setErrorSesion(error.message || "No se pudo cerrar la sesión.");
      setCerrandoSesion(false);
    }
  }

  return (
    <aside
      id="menu-principal"
      className={`${estilos.contenedor_navs} ${contraido ? estilos.contraido : ""}`}
    >
      <div className={estilos.cabecera}>
        <button
          type="button"
          className={estilos.alternar}
          aria-label={
            contraido ? "Expandir barra lateral" : "Contraer barra lateral"
          }
          aria-expanded={!contraido}
          aria-controls="menu-principal"
          title={contraido ? "Expandir menú" : "Contraer menú"}
          onClick={() => setContraido((valor) => !valor)}
        >
          <i
            className={`fi fi-rr-angle-${contraido ? "right" : "left"}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <nav className={estilos.navegacion} aria-label="Navegación principal">
        {opciones.map(({ nombre, icono }, indice) => (
          <button
            key={nombre}
            style={{ "--retraso-opcion": `${(indice + 1) * 0.06}s` }}
            type="button"
            className={`${estilos.boton} ${
              apartadoActivo === nombre ? estilos.activo : ""
            }`}
            aria-pressed={apartadoActivo === nombre}
            aria-label={nombre}
            title={contraido ? nombre : undefined}
            onClick={() => {
              setActivo(nombre);

              if (nombre === "Inventario") {
                router.push("/inventario");
              }
              if (nombre === "Home") {
                router.push("/");
              }
              if (nombre === "Ventas") {
                router.push("/ventas");
              }
              if (nombre === "Reportes") {
                router.push("/reportes");
              }
            }}
          >
            <i className={`fi fi-rr-${icono}`} aria-hidden="true" />
            <span>{nombre}</span>
          </button>
        ))}
        <button
          type="button"
          className={`${estilos.boton} ${estilos.cerrarSesion}`}
          aria-label={cerrandoSesion ? "Cerrando sesión" : "Cerrar sesión"}
          title={contraido ? "Cerrar sesión" : undefined}
          disabled={cerrandoSesion}
          onClick={() => setConfirmarCierre(true)}
        >
          <i className="fi fi-rr-sign-out-alt" aria-hidden="true" />
          <span>{cerrandoSesion ? "Cerrando sesión…" : "Cerrar sesión"}</span>
        </button>
      </nav>

      {confirmarCierre && (
        <div
          className={estilos.modalFondo}
          onMouseDown={(evento) => {
            if (evento.target === evento.currentTarget) {
              setConfirmarCierre(false);
            }
          }}
        >
          <section
            className={estilos.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-confirmar-cierre"
            onKeyDown={(evento) => {
              if (evento.key === "Escape") setConfirmarCierre(false);
            }}
          >
            <h2 id="titulo-confirmar-cierre">¿Quieres cerrar sesión?</h2>
            <p>Se cerrará tu sesión actual.</p>
            <div className={estilos.accionesModal}>
              <button
                type="button"
                className={estilos.cancelarModal}
                autoFocus
                onClick={() => setConfirmarCierre(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className={estilos.confirmarModal}
                onClick={() => {
                  setConfirmarCierre(false);
                  cerrarSesion();
                }}
              >
                Sí, cerrar sesión
              </button>
            </div>
          </section>
        </div>
      )}

      {errorSesion && (
        <p className={estilos.errorSesion} role="alert">
          {errorSesion}
        </p>
      )}

      <div className={estilos.pie}>
        <span className={estilos.avatar} aria-hidden="true">
          AD
        </span>
        <div>
          <p className={estilos.usuario}>Administración</p>
          <p className={estilos.subtitulo}>Punto de venta</p>
        </div>
      </div>
    </aside>
  );
}
export default Nav_izquierdo;
