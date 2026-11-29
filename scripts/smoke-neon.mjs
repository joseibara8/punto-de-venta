import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import nextEnv from "@next/env";
import pg from "pg";

nextEnv.loadEnvConfig(process.cwd());
const baseUrl = process.env.SMOKE_BASE_URL || "http://localhost:3100";
const url = new URL(process.env.DATABASE_URL);
if (url.hostname.endsWith(".neon.tech")) url.searchParams.set("sslmode", "verify-full");
const pool = new pg.Pool({ connectionString: url.toString() });
const nombre = `neon-smoke-${randomUUID()}`;
const password = randomUUID();
let productId;
let saleId;
let cookie = "";

async function request(path, method = "GET", body, status = 200) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "manual",
  });
  assert.equal(response.status, status, `${method} ${path}: HTTP ${response.status}`);
  console.log(`PASS ${method} ${path}: HTTP ${status}`);
  return response;
}

try {
  assert.match(url.hostname, /\.neon\.tech$/, "La prueba requiere una base de Neon");
  const connected = await pool.query("SELECT 1 AS connected");
  assert.equal(connected.rows[0].connected, 1);
  console.log("PASS conexión directa a Postgres de Neon");
  await request("/login");
  const caja = await (await request("/api/caja")).json();
  assert.equal(caja.length, 1, "Se requiere una sola caja para comprobar la venta");
  await request("/api/auth/register", "POST", { nombre, contraseña: password });
  const login = await request("/api/auth/login", "POST", { nombre, contraseña: password });
  cookie = login.headers.get("set-cookie")?.split(";")[0];
  assert.ok(cookie, "El login debe crear una sesión");
  await request("/");
  await request("/inventario");
  await request("/ventas");
  const product = { nombre, categoria: "prueba-neon", cantidad: 3, precio: 10, costo: 4 };
  const created = await (await request("/api/productos", "POST", product, 201)).json();
  productId = created.producto.id;
  await request("/api/productos", "PUT", { ...product, id: productId, cantidad: 4 });
  const products = await (await request("/api/productos")).json();
  assert.equal(products.find((p) => p.id === productId)?.cantidad, 4);
  const sold = await (await request("/api/venta", "POST", {
    cajero: nombre, carrito: [{ id: productId, unidades: 1 }],
  }, 201)).json();
  saleId = sold.id;
  assert.equal(Number(sold.venta.total), Number(caja[0].total) + 10);
  assert.equal(Number(sold.venta.ganancias), Number(caja[0].ganancias) + 6);
  const updatedCaja = await (await request("/api/caja")).json();
  assert.equal(updatedCaja[0].numero_venta, caja[0].numero_venta + 1);
  const sales = await (await request("/api/venta")).json();
  const sale = sales.find((s) => s.id === saleId);
  assert.equal(Number(sale.total), 10);
  assert.equal(Number(sale.ganancias), 6);
  assert.equal(sale.productos[0].unidades, 1);
  const stock = await pool.query("SELECT cantidad FROM productos WHERE id = $1", [productId]);
  assert.equal(stock.rows[0].cantidad, 3);
  await request("/api/venta", "POST", {
    cajero: nombre, carrito: [{ id: productId, unidades: 1 }, { id: productId, unidades: 100 }],
  }, 409);
  const rolledBack = await pool.query("SELECT cantidad FROM productos WHERE id = $1", [productId]);
  assert.equal(rolledBack.rows[0].cantidad, 3);
  console.log("PASS persistencia de producto, venta y rollback por stock insuficiente");
} finally {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Locate by unique fixture name even if an HTTP response failed after committing.
    const sales = await client.query("DELETE FROM ventas WHERE cajero = $1 RETURNING total, ganancias", [nombre]);
    for (const sale of sales.rows) {
      await client.query("UPDATE caja SET total = total - $1, ganancias = ganancias - $2, numero_venta = numero_venta - 1", [sale.total, sale.ganancias]);
    }
    await client.query("DELETE FROM productos WHERE nombre = $1", [nombre]);
    await client.query("DELETE FROM usuarios WHERE nombre = $1", [nombre]);
    await client.query("COMMIT");
    console.log("PASS limpieza de datos temporales y reversión del importe de prueba en caja");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}
console.log("PASS Neon end to end");
