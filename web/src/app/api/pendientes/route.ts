import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { recordInitialTrace } from "@/lib/instrument-trace";
import { addManualPending } from "@/lib/manual-pending";
import { isPendingActionTag, type PendingActionTag } from "@/lib/pending-tags";
import { prisma } from "@/lib/prisma";

function statusForPendingTag(tag: PendingActionTag) {
  switch (tag) {
    case "falta_foto":
      return "pendiente_foto";
    case "pendiente_publicar":
      return "foteado";
    case "showroom":
      return "en_showroom";
    case "consignacion":
      return "con_cliente";
    default:
      return "ingresado";
  }
}

export async function POST(request: Request) {
  const session = await requireSession("ADMIN");
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as {
    instrumentId?: unknown;
    titulo?: unknown;
    tag?: unknown;
    note?: unknown;
  } | null;
  const instrumentId = typeof body?.instrumentId === "string" ? body.instrumentId.trim() : "";
  const titulo = typeof body?.titulo === "string" ? body.titulo.trim() : "";
  const tag = typeof body?.tag === "string" ? body.tag.trim() : "";
  const note = typeof body?.note === "string" ? body.note.trim() : "";

  if (!isPendingActionTag(tag)) {
    return NextResponse.json({ error: "Elegí una etiqueta" }, { status: 400 });
  }
  if (!note) {
    return NextResponse.json({ error: "Escribí qué hay que hacer" }, { status: 400 });
  }

  let savedInstrumentId = "";
  let savedTitulo = titulo;
  if (instrumentId) {
    const instrument = await prisma.instrument.findUnique({
      where: { id: instrumentId },
      select: { id: true, titulo: true },
    });
    if (!instrument) {
      return NextResponse.json({ error: "Ese equipo no está" }, { status: 400 });
    }
    savedInstrumentId = instrument.id;
    savedTitulo = instrument.titulo;
  } else if (!titulo) {
    return NextResponse.json({ error: "Elegí un equipo o escribí el nombre" }, { status: 400 });
  } else {
    const status = statusForPendingTag(tag);
    const createdInstrument = await prisma.instrument.create({
      data: {
        titulo,
        categoria: "Pendiente",
        location: "Local",
        origen: "alta-pendiente",
        visibleInCatalog: false,
        valorUsd: null,
        imageUrl: null,
        status,
      },
      select: { id: true, titulo: true },
    });
    await recordInitialTrace(
      prisma,
      createdInstrument.id,
      { status, location: "Local", titulo: createdInstrument.titulo, note },
      { id: session.id, name: session.name },
    );
    savedInstrumentId = createdInstrument.id;
    savedTitulo = createdInstrument.titulo;
  }

  const created = addManualPending({
    instrumentId: savedInstrumentId,
    titulo: savedTitulo,
    tag,
    note,
  });
  return NextResponse.json(created);
}
