"use client";
import React, { useEffect, useState } from "react";
import estilos from "./reportes.module.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const formatearFecha = (fecha) => {
  const fechaLocal = new Date(`${fecha}T00:00:00`);

  if (Number.isNaN(fechaLocal.getTime())) {
    return fecha;
  }

  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
  }).format(fechaLocal);
};

const formatearMoneda = (valor) =>
  Number(valor).toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  });

function TooltipVentas({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className={estilos.tooltip_grafica}>
      <span className={estilos.tooltip_fecha}>{formatearFecha(label)}</span>
      <strong>{formatearMoneda(payload[0].value)}</strong>
      <small>Ventas del día</small>
    </div>
  );
}

export default function Reportes() {
  const [dias, setDias] = useState("7");
  const [cargando, setCargando] = useState(true);
  const [total, setTotal] = useState(0);
  const [ganancias, setGanancias] = useState(0);
  const [productosVendidos, setProductosVendidos] = useState(0);
  const [numeroVentas, setNumeroVentas] = useState(0);
  const [error, setError] = useState("");
  const [ventasPorDia, setVentasPorDia] = useState([]);

  useEffect(() => {
    async function obtenerReportes() {
      try {
        setCargando(true);
        setError("");

        const respuesta = await fetch(`/api/reportes?dias=${dias}`);

        if (!respuesta.ok) {
          throw new Error("Error al obtener los reportes");
        }

        const datos = await respuesta.json();
        setVentasPorDia(datos);

        console.log(datos);

        function acumulador(array) {
          let totalVentas = 0;
          let totalGanancias = 0;
          let totalProductosVendidos = 0;
          let totalNumeroVentas = 0;

          for (let i = 0; i < array.length; i++) {
            const element = array[i];
            totalVentas += Number(element.ventas_totales);
            totalGanancias += Number(element.ganancias_totales);
            totalProductosVendidos += Number(element.productos_vendidos);
            totalNumeroVentas += Number(element.numero_ventas);
          }
          setTotal(totalVentas);
          setGanancias(totalGanancias);
          setProductosVendidos(totalProductosVendidos);
          setNumeroVentas(totalNumeroVentas);
        }
        acumulador(datos);
      } catch (error) {
        setError(error.message);
      } finally {
        setCargando(false);
      }
    }

    obtenerReportes();
  }, [dias]);

  return (
    <div className={estilos.pagina}>
      <div className={estilos.contenedor_primero}>
        <div className={estilos.contenedor_titulo}>
          <div className={estilos.contenedor_icono_titulo}>
            <span>
              <i className={`fi fi-rr-chart-histogram`} aria-hidden="false" />
            </span>
          </div>
          <div className={estilos.contenedor_titulo_texto}>
            <h3>Reportes</h3>
            <p>Consulta el reporte de tus ventas</p>
          </div>
        </div>

        <div className={estilos.conteneodor_select_padre}>
          <div className={estilos.contenedor_select}>
            <i className="fi fi-rr-calendar-clock"></i>
            <select
              className={estilos.select}
              name=""
              id=""
              value={dias}
              onChange={(e) => setDias(e.target.value)}
            >
              <option value="2">ayer-hoy</option>
              <option value="7">Una semana</option>
              <option value="30">Un mes</option>
            </select>
          </div>
        </div>
      </div>
      <div className={estilos.contenedor_segundo}>
        <div className={estilos.contenedor_reportes}>
          <div className={estilos.contenedor_reporte_icono}>
            <span>
              <i className={`fi fi-rr-chart-histogram`} aria-hidden="false" />
            </span>
          </div>
          <div className={estilos.contenedor_reporte_texto}>
            <h3>Reporte de ventas</h3>
            <span>{cargando ? "..." : (total + " mxn" ?? 0)}</span>
          </div>
        </div>
        <div className={estilos.contenedor_reportes}>
          <div className={estilos.contenedor_reporte_icono}>
            <span>
              <i className={`fi fi-rr-chart-histogram`} aria-hidden="false" />
            </span>
          </div>
          <div className={estilos.contenedor_reporte_texto}>
            <h3>Ganancias</h3>
            <span>{cargando ? "..." : (ganancias + " mxn" ?? 0)}</span>
          </div>
        </div>
        <div className={estilos.contenedor_reportes}>
          <div className={estilos.contenedor_reporte_icono}>
            <span>
              <i className={`fi fi-rr-chart-histogram`} aria-hidden="false" />
            </span>
          </div>
          <div className={estilos.contenedor_reporte_texto}>
            <h3>Productos vendidos</h3>
            <span>{cargando ? "..." : (productosVendidos ?? 0)}</span>
          </div>
        </div>
        <div className={estilos.contenedor_reportes}>
          <div className={estilos.contenedor_reporte_icono}>
            <span>
              <i className={`fi fi-rr-chart-histogram`} aria-hidden="false" />
            </span>
          </div>
          <div className={estilos.contenedor_reporte_texto}>
            <h3>Numero de ventas</h3>
            <span>{cargando ? "..." : (numeroVentas ?? 0)}</span>
          </div>
        </div>
      </div>
      <div className={estilos.contenedor_tercero}>
        <div
          className={estilos.contenedor_grafica}
          style={{ width: "100%", height: 300 }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ventasPorDia}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="fecha"
                tick={
                  { fill: "var(--color-texto-pagina)", fontSize: 12 }
                }
                tickFormatter={formatearFecha}
              />

              <YAxis
                tick={{ fill: "var(--color-texto-pagina)", fontSize: 12 }}
              />

              <Tooltip
                content={<TooltipVentas />}
                cursor={{ fill: "var(--color-acento1)" }}
                wrapperStyle={{ outline: "none" }}
              />

              <Bar
                className={estilos.barra}
                dataKey="ventas_totales"
                fill="var(--color-acento)"
                radius={[12, 12, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
