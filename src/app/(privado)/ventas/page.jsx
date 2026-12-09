"use client";

import { useEffect, useState } from "react";
import estilos from "./page.module.css";
import Cargar_ventas from "@/components/Cargar_ventas";
import VentaModal from "@/components/VentaModal";
import { useVentas } from "@/context/VentasContext";

export default function Ventas() {
  const { ventas, cargandoVentas, errorVentas } =
    useVentas();
  const [ventaSeleccionada, setVentaSeleccionada] = useState(null);
  const [ordenarPorProductos, setOrdenarPorProductos] = useState(false);
  const [cargando, setcargando] = useState(false);
  const [cajeros, setCajeros] = useState([]);
  const [error, setError] = useState("");
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("");

  async function cargarUsuarios() {
    setcargando(true);
    setError("");

    try {
      const respuesta = await fetch("/api/auth/usuario");

      const datos = await respuesta.json();
      console.log(datos);

      if (!respuesta.ok) {
        throw new Error(datos.error ?? "No se pudieron cargar los cajeros");
      }

      setCajeros(datos);
    } catch (error) {
      setError(error.message);
    } finally {
      setcargando(false);
    }
  }

  useEffect(() => {
    cargarUsuarios();
  }, []);


  let ventas_categoria = [];

if (categoriaSeleccionada) {
  ventas_categoria = ventas.filter(
    (venta) => venta.cajero === categoriaSeleccionada
  );
} else {
  ventas_categoria = ventas;
}

const ventasOrdenadas = ordenarPorProductos
  ? [...ventas_categoria].sort(
      (a, b) =>
        Number(b.cantidad_de_productos) - Number(a.cantidad_de_productos)
    )
  : ventas_categoria;
  return (
    <div className={estilos.contenedor}>
      <div className={estilos.contenedor_titulo}>
        <h2 className={estilos.titulo}>ventas</h2>
      </div>
      <div className={estilos.contenedor_inputs}>
        <button
          className={estilos.boton_ordenar}
          type="button"
          aria-pressed={ordenarPorProductos}
          onClick={() => setOrdenarPorProductos((actual) => !actual)}
        >
          <i className="fi fi-rr-chart-histogram" aria-hidden="true"></i>
          mayor a menor
        </button>
        <select
          className={estilos.select}
          value={categoriaSeleccionada}
          onChange={(e) => setCategoriaSeleccionada(e.target.value)}
        >
          <option value="">Todos los cajeros</option>
          {cajeros.map((cajero) => (
            <option key={cajero.id} value={cajero.nombre}>
              {cajero.nombre}
            </option>
          ))}
        </select>
      </div>
      <div className={estilos.contenedor_ventas}>
        <div className={estilos.contenedor_indicadores}>
          <span>#Folio</span>
          <span>Fecha y hora</span>
          <span>Cajero</span>
          <span>Productos</span>
          <span>Total</span>
          <span>Acciones</span>
        </div>
        <Cargar_ventas
          ventas={ventasOrdenadas}
          cargando={cargandoVentas}
          error={errorVentas}
          onVerDetalle={setVentaSeleccionada}
        />
      </div>
      {ventaSeleccionada && (
        <VentaModal
          venta={ventaSeleccionada}
          onCerrar={() => setVentaSeleccionada(null)}
        />
      )}
    </div>
  );
}
