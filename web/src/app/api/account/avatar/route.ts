import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { saveUserAvatar } from "@/lib/user-avatar";

export async function POST(request: Request) {
  const session = await requireSession("ADMIN");
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Elegí una foto" }, { status: 400 });
  }

  const saved = await saveUserAvatar(session.id, file);
  if ("error" in saved) return NextResponse.json({ error: saved.error }, { status: 400 });
  return NextResponse.json(saved);
}
