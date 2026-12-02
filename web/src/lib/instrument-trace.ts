import type { PrismaClient } from "@/generated/prisma/client";
import { getStatusLabel } from "@/lib/instrument-status";
import {
  formatPublishedNetworksDetail,
  publishedNetworksEqual,
  type PublishedNetworksSource,
} from "@/lib/published-networks";

type TraceInput = {
  status: string;
  location?: string | null;
  buyer?: string | null;
  receiptName?: string | null;
  note?: string | null;
  titulo?: string;
  ig?: string | null;
  fb?: boolean;
  ml?: boolean;
};

export type TraceActor = {
  id: string;
  name: string;
};

const statusTitles: Record<string, string> = {
  ingresado: "Estado: ingresado",
  pendiente_foto: "Estado: pendiente de foto",
  foteado: "Estado: foteado",
  publicado: "Estado: publicado",
  en_showroom: "Estado: en showroom",
  con_cliente: "Estado: con el cliente",
  vendido: "Estado: vendido",
  entregado: "Estado: entregado",
};

export async function recordInstrumentEvent(
  prisma: PrismaClient,
  instrumentId: string,
  data: { type: string; title: string; detail?: string | null },
  actor?: TraceActor | null,
) {
  return prisma.instrumentEvent.create({
    data: {
      instrumentId,
      type: data.type,
      title: data.title,
      detail: data.detail ?? null,
      userId: actor?.id ?? null,
      actorName: actor?.name?.trim() || null,
    },
  });
}

export async function recordInitialTrace(
  prisma: PrismaClient,
  instrumentId: string,
  input: TraceInput,
  actor?: TraceActor | null,
) {
  const note = input.note?.trim();
  const location = input.location?.trim() || null;
  const titulo = input.titulo ?? "Producto";

  await recordInstrumentEvent(prisma, instrumentId, {
    type: "ingreso",
    title: "Ingreso al sistema",
    detail: note || `Producto ingresado: ${titulo}`,
  }, actor);

  await recordInstrumentEvent(prisma, instrumentId, {
    type: "estado",
    title: statusTitles[input.status] ?? `Estado: ${getStatusLabel(input.status)}`,
    detail: note || "Estado inicial al ingreso.",
  }, actor);

  if (location) {
    await recordInstrumentEvent(prisma, instrumentId, {
      type: "ubicacion",
      title: "Ubicación inicial",
      detail: location,
    }, actor);
  }

  if (input.status === "vendido" && input.buyer?.trim()) {
    const receipt = input.receiptName?.trim();
    await recordInstrumentEvent(prisma, instrumentId, {
      type: "venta",
      title: "Vendido",
      detail: `Comprador: ${input.buyer.trim()}${receipt ? `. Recibo: ${receipt}` : ""}`,
    }, actor);
  }

  if (input.status === "publicado") {
    await recordInstrumentEvent(prisma, instrumentId, {
      type: "publicacion",
      title: "Publicado en redes",
      detail: formatPublishedNetworksDetail({
        ig: input.ig,
        fb: input.fb,
        ml: input.ml,
      }),
    }, actor);
  }
}

export async function recordTraceChanges(
  prisma: PrismaClient,
  instrumentId: string,
  before: {
    status: string;
    location: string | null;
    buyer: string | null;
    receiptName: string | null;
    ig: string | null;
    fb: boolean;
    ml: boolean;
    valorUsd?: number | null;
    descripcion?: string | null;
  },
  after: TraceInput & { valorUsd?: number | null; descripcion?: string | null },
  actor?: TraceActor | null,
) {
  const note = after.note?.trim();
  const location = after.location?.trim() || null;
  const afterPublished: PublishedNetworksSource = {
    ig: after.ig ?? null,
    fb: after.fb ?? false,
    ml: after.ml ?? false,
  };
  const beforePublished: PublishedNetworksSource = {
    ig: before.ig,
    fb: before.fb,
    ml: before.ml,
  };

  if (after.status !== before.status) {
    await recordInstrumentEvent(prisma, instrumentId, {
      type: "estado",
      title: statusTitles[after.status] ?? `Estado: ${getStatusLabel(after.status)}`,
      detail: note || "Cambio de estado registrado.",
    }, actor);
  }

  if (location !== (before.location?.trim() || null)) {
    await recordInstrumentEvent(prisma, instrumentId, {
      type: "ubicacion",
      title: "Ubicación actualizada",
      detail: location ?? "Sin ubicación",
    }, actor);
  }

  if (
    after.valorUsd !== undefined &&
    (after.valorUsd ?? null) !== (before.valorUsd ?? null)
  ) {
    const from = before.valorUsd == null ? "sin precio" : `USD ${before.valorUsd}`;
    const to = after.valorUsd == null ? "sin precio" : `USD ${after.valorUsd}`;
    await recordInstrumentEvent(prisma, instrumentId, {
      type: "nota",
      title: "Precio actualizado",
      detail: `${from} → ${to}`,
    }, actor);
  }

  if (
    after.descripcion !== undefined &&
    (after.descripcion ?? null) !== (before.descripcion ?? null)
  ) {
    await recordInstrumentEvent(prisma, instrumentId, {
      type: "nota",
      title: "Copy actualizado",
      detail: note || "Se modificó el texto de la ficha.",
    }, actor);
  }

  if (
    after.status === "publicado" &&
    (after.status !== before.status || !publishedNetworksEqual(beforePublished, afterPublished))
  ) {
    await recordInstrumentEvent(prisma, instrumentId, {
      type: "publicacion",
      title: "Publicado en redes",
      detail: formatPublishedNetworksDetail(afterPublished),
    }, actor);
  }

  if (
    after.status === "vendido" &&
    after.buyer?.trim() &&
    (after.buyer !== before.buyer || after.receiptName !== before.receiptName)
  ) {
    const receipt = after.receiptName?.trim();
    await recordInstrumentEvent(prisma, instrumentId, {
      type: "venta",
      title: "Vendido",
      detail: `Comprador: ${after.buyer.trim()}${receipt ? `. Recibo: ${receipt}` : ""}`,
    }, actor);
  }
}

export function mapInstrumentEvents(
  events: {
    type: string;
    title: string;
    detail: string | null;
    createdAt: Date;
    actorName?: string | null;
    userId?: string | null;
  }[],
) {
  return events.map((e) => ({
    at: e.createdAt.toISOString(),
    type: e.type,
    title: e.title,
    detail: e.detail ?? "",
    actor: e.actorName ?? null,
    userId: e.userId ?? null,
  }));
}
