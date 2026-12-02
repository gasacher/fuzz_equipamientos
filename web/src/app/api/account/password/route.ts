import { NextResponse } from "next/server";
import { hashPassword, requireSession, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MIN_LENGTH = 8;

export async function POST(request: Request) {
  const session = await requireSession("ADMIN");
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as {
    current?: unknown;
    next?: unknown;
    confirm?: unknown;
  } | null;

  const current = typeof body?.current === "string" ? body.current : "";
  const next = typeof body?.next === "string" ? body.next : "";
  const confirm = typeof body?.confirm === "string" ? body.confirm : "";

  if (!current || !next) {
    return NextResponse.json({ error: "Completá la contraseña actual y la nueva" }, { status: 400 });
  }
  if (next.length < MIN_LENGTH) {
    return NextResponse.json(
      { error: "La nueva contraseña tiene que tener al menos 8 caracteres" },
      { status: 400 },
    );
  }
  if (next !== confirm) {
    return NextResponse.json({ error: "La confirmación no coincide" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user || !(await verifyPassword(current, user.passwordHash))) {
    return NextResponse.json({ error: "La contraseña actual no es correcta" }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: session.id },
    data: { passwordHash: await hashPassword(next) },
  });

  return NextResponse.json({ ok: true });
}
