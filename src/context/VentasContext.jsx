"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
async function consultar(url, mensajeError) {
  const respuesta = await fetch(url);
  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(datos.error ?? mensajeError);
  }

  return datos;
}

const VentasContext = createContext(null);

export function VentasProvider({ children }) {
  const [ventas, setVentas] = useState([]);
  const [cargandoVentas, setCargandoVentas] = useState(true);
  const [errorVentas, setErrorVentas] = useState("");

  const actualizarDatos = useCallback(async () => {
    setCargandoVentas(true);
    setErrorVentas("");

    try {
      setVentas(await consultar("/api/venta", "No se pudieron cargar las ventas"));
    } catch (error) {
      setErrorVentas(error.message);
    }

    setCargandoVentas(false);
  }, []);

  useEffect(() => {
    actualizarDatos();
  }, [actualizarDatos]);

  return (
    <VentasContext.Provider
      value={{
        ventas,
        cargandoVentas,
        errorVentas,
        actualizarDatos,
      }}
    >
      {children}
    </VentasContext.Provider>
  );
}

export function useVentas() {
  return useContext(VentasContext);
}
