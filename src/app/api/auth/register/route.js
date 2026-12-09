import { NextResponse } from "next/server";
import { pool } from "@/libs/db";
import bcrypt from "bcrypt";

export async function POST(request) {
  try {
    const usuario = await request.json();
    
    const { contraseña, nombre } = usuario;

    if ( nombre === "") {
      return NextResponse.json(
        { mensaje: "*nombre vacio*" },
        { status: 400 }
      );
    }
     if ( contraseña === "") {
      return NextResponse.json(
        { mensaje: "*contraseña vacia*" },
        { status: 400 }
      );
    }
    const resultado1 = await pool.query(
      `SELECT * FROM usuarios 
      WHERE nombre = $1`,
      [nombre]
    );

    if (resultado1.rows.length > 0) {
      return NextResponse.json(
        { mensaje: "*Este nombre ya esta registrado*" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(contraseña, 10);


    const resultado = await pool.query(
      `INSERT INTO usuarios(nombre, contraseña)
   VALUES ($1, $2)
   RETURNING id`,
      [nombre, passwordHash],
    );
    return NextResponse.json({
      mensaje: "cajero registrado",
      id: resultado.rows[0].id,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { mensaje: "Error al registrar cajero" },

      { status: 500 },
    );
  }
}

