import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { sessionOptions } from "@/libs/session";

export async function POST() {
  try {
    const session = await getIronSession(await cookies(), sessionOptions);
    session.destroy();

    return NextResponse.json({ mensaje: "Sesión cerrada correctamente" });
  } catch (error) {
    console.error("Error al cerrar sesión:", error);
    return NextResponse.json(
      { error: "No se pudo cerrar la sesión" },
      { status: 500 },
    );
  }
}
