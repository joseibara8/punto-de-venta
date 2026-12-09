import { NextResponse } from "next/server";
import { pool } from "@/libs/db";
import bcrypt from "bcrypt";

export async function POST(request) {
  try {
    const usuario = await request.json();

    const nombre = usuario.nombre.trim();
    const contraseña = usuario.contraseña.trim();

    if (!nombre || !contraseña) {
      return NextResponse.json(
        { mensaje: "Nombre y contraseña son obligatorios" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(contraseña, 10);

    const resultado = await pool.query(
      `INSERT INTO usuarios(nombre, contraseña)
       VALUES ($1, $2)
       RETURNING id`,
      [nombre, passwordHash]
    );

    return NextResponse.json({
      mensaje: "cajero registrado",
      id: resultado.rows[0].id,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { mensaje: "Error al registrar cajero" },
      { status: 500 }
    );
  }
}

