import "server-only";
import { Pool } from "pg";

const globalForPg = globalThis;

function createPool() {
    if (!process.env.DATABASE_URL) {
        throw new Error("Falta DATABASE_URL. Ejecuta neon deploy para descargar las variables de Postgres.");
    }

    const url = new URL(process.env.DATABASE_URL);
    if (url.hostname.endsWith(".neon.tech")) {
        url.searchParams.set("sslmode", "verify-full");
    }

    const databasePool = new Pool({
        connectionString: url.toString(),
        max: 10,
        connectionTimeoutMillis: 10000,
        idleTimeoutMillis: 30000,
    });
    databasePool.on("error", (error) => {
        console.error("Error en una conexión inactiva de Postgres:", error.code);
    });
    return databasePool;
}

export const pool =
    globalForPg.pgPool ??
    createPool();

if (process.env.NODE_ENV !== "production") {
    globalForPg.pgPool = pool;
}
