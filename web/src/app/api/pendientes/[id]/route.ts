import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { deleteManualPending } from "@/lib/manual-pending";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Params) {
  const session = await requireSession("ADMIN");
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await params;
  deleteManualPending(id);
  return NextResponse.json({ ok: true });
}
