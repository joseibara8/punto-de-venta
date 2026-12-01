import { pool } from "@/libs/db";
import { sessionOptions } from "@/libs/session";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const result = await pool.query(`SELECT *
FROM productos
ORDER BY nombre ASC`);
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("Error al cargar productos:", error);

    return NextResponse.json(
      { error: "*No se pudieron cargar los productos*" },
      { status: 500 },
    );
  }
}

export async function PUT(request) {
  try {
    const producto = await request.json();
    const id = producto?.id;
    const cantidad = producto.cantidad;
    const precio = producto.precio;
    const costo = producto.costo;
    const nombre = producto?.nombre?.trim();
    const categoria = producto?.categoria?.trim();
    if (
      producto === "" ||
      id === 0 ||
      cantidad === 0 ||
      costo === 0 ||
      precio === 0 ||
      nombre === "" ||
      categoria === ""
    ) {
      return NextResponse.json(
        { error: "*rellena todos los campos*" },
        { status: 400 },
      );
    }
    if (![cantidad, precio, costo].every((dato) => typeof dato === "number")) {
     return NextResponse.json(
        { error: "datos incorrectos " },
        { status: 400 },
      );
    }

    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !nombre ||
      !categoria ||
      !Number.isFinite(cantidad) ||
      cantidad < 0 ||
      !Number.isFinite(precio) ||
      precio < 0 ||
      !Number.isFinite(costo) ||
      costo < 0
    ) {
      return NextResponse.json(
        { error: "*Los datos del producto no son válidos*" },
        { status: 400 },
      );
    }

    const result = await pool.query(
      `UPDATE productos
       SET nombre = $1, categoria = $2, cantidad = $3, precio = $4, costo = $5
       WHERE id = $6
       RETURNING *`,
      [nombre, categoria, cantidad, precio, costo, id],
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "Producto no encontrado" },
        { status: 404 },
      );
    }

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar el producto" },
      { status: 500 },
    );
  }
}

export async function DELETE(request) {
  try {
    const session = await getIronSession(await cookies(), sessionOptions);

    if (!session.user?.id) {
      return NextResponse.json(
        { error: "Inicia sesión para eliminar productos" },
        { status: 401 },
      );
    }

    let producto;
    try {
      producto = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Los datos del producto no son válidos" },
        { status: 400 },
      );
    }

    const id = Number(producto?.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "El ID del producto no es válido" },
        { status: 400 },
      );
    }

    const result = await pool.query(
      "DELETE FROM productos WHERE id = $1 RETURNING id",
      [id],
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: "Producto no encontrado" },
        { status: 404 },
      );
    }

    return NextResponse.json({ mensaje: "Producto eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    if (error.code === "23503") {
      return NextResponse.json(
        {
          error:
            "No se puede eliminar el producto porque tiene registros asociados",
        },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "No se pudo eliminar el producto" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const producto = await request.json();

    const nombre = producto?.nombre?.trim();
    const categoria = producto?.categoria?.trim();

    if (
      !nombre ||
      !categoria ||
      [producto.cantidad, producto.precio, producto.costo].some(
        dato => dato == null || String(dato).trim() === ""
      )
    ) {
      return NextResponse.json(
        { error: "*rellena todos los campos*" },
        { status: 400 },
      );
    }

    const cantidad = Number(producto.cantidad);
    const precio = Number(producto.precio);
    const costo = Number(producto.costo);

    if (![cantidad, precio, costo].every(Number.isFinite)) {
      return NextResponse.json(
        { error: "*Los datos deben ser números válidos*" },
        { status: 400 },
      );
    }

    if (
      !Number.isInteger(cantidad) ||
      cantidad < 0 ||
      precio < 0 ||
      costo < 0
    ) {
      return NextResponse.json(
        { error: "Los valores ingresados no son válidos" },
        { status: 400 },
      );
    }

    if (costo > precio) {
      return NextResponse.json(
        { error: "El costo no puede ser mayor al precio" },
        { status: 400 },
      );
    }

    const resultado = await pool.query(
      `INSERT INTO productos (nombre, categoria, cantidad, precio, costo)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [nombre, categoria, cantidad, precio, costo],
    );

    return NextResponse.json(
      {
        mensaje: "*Producto creado correctamente*",
        producto: resultado.rows[0],
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: "*Ocurrió un error al crear el producto*" },
      { status: 500 },
    );
  }
}