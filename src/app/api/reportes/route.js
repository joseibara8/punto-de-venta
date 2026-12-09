import { NextResponse } from "next/server";
import { pool } from "@/libs/db";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const dias = Number(searchParams.get("dias"));

    const consulta = await pool.query(
      `
      SELECT
    TO_CHAR(DATE(fecha_venta), 'DD/MM') AS fecha,
    SUM(total) AS ventas_totales,
    SUM(cantidad_de_productos) AS productos_vendidos,
    SUM(ganancias) AS ganancias_totales,
    COUNT(*) AS numero_ventas
FROM ventas
WHERE fecha_venta >= NOW() - (INTERVAL '1 day' * $1)
GROUP BY DATE(fecha_venta)
ORDER BY DATE(fecha_venta);
      `,
      [dias],
    );

    return NextResponse.json(consulta.rows);
  } catch (error) {
    console.error("Error al consultar reportes:", error);

    return NextResponse.json(
      { error: "Error al obtener los reportes" },
      { status: 500 },
    );
  }
}
