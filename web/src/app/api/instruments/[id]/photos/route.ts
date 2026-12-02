import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveInstrumentPhotos, type PhotoPlanStep } from "@/lib/instrument-photos";
import { recordInstrumentEvent } from "@/lib/instrument-trace";
import { revalidateClientCatalog } from "@/lib/revalidate-catalog";

type Params = { params: Promise<{ id: string }> };

function parsePlan(raw: FormDataEntryValue | null): PhotoPlanStep[] | null {
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const plan: PhotoPlanStep[] = [];
    for (const step of parsed) {
      if (!step || typeof step !== "object") return null;
      const kind = (step as { kind?: unknown }).kind;
      if (kind === "new") {
        plan.push({ kind: "new" });
        continue;
      }
      if (kind === "keep" && typeof (step as { src?: unknown }).src === "string") {
        plan.push({ kind: "keep", src: (step as { src: string }).src });
        continue;
      }
      return null;
    }
    return plan;
  } catch {
    return null;
  }
}

export async function POST(request: Request, { params }: Params) {
  const session = await requireSession("ADMIN");
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await params;
  const exists = await prisma.instrument.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

  const formData = await request.formData();
  const plan = parsePlan(formData.get("plan"));
  if (!plan) return NextResponse.json({ error: "El orden de las fotos no es válido" }, { status: 400 });

  const files = formData.getAll("files").filter((item): item is File => item instanceof File);
  const saved = await saveInstrumentPhotos(id, plan, files);
  if ("error" in saved) return NextResponse.json({ error: saved.error }, { status: 400 });

  await recordInstrumentEvent(
    prisma,
    id,
    {
      type: "foto",
      title: "Fotos actualizadas",
      detail: saved.photos.length
        ? `${saved.photos.length} foto${saved.photos.length === 1 ? "" : "s"} en la ficha.`
        : "Se quitaron las fotos del producto.",
    },
    { id: session.id, name: session.name },
  );

  revalidateClientCatalog(id);
  return NextResponse.json(saved);
}
