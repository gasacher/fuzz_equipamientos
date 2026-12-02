"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CategoryFields } from "@/components/CategoryFields";
import { ProductPhotosField, slotsFromSources, type PhotoSlot } from "@/components/ProductPhotosField";
import {
  defaultTraceabilityFields,
  InstrumentTraceabilityFields,
  traceabilityFieldsFromPublished,
  type TraceabilityFieldValues,
} from "@/components/demo/InstrumentTraceabilityFields";
import { receiptDownloadPath } from "@/lib/receipt-file";
import type { InstrumentTaxonomy } from "@/lib/taxonomy";
import {
  publishedNetworksFromFields,
  publishedNetworksToDb,
  validatePublishedNetworks,
} from "@/lib/published-networks";

type Props = {
  taxonomy: InstrumentTaxonomy;
  demoMode?: boolean;
  listHref?: string;
  showTraceability?: boolean;
  initial?: {
    id: string;
    categoria: string;
    subcategoria: string | null;
    titulo: string;
    valorUsd: number | null;
    valorArg: number | null;
    contacto: string | null;
    marca: string | null;
    anio: string | null;
    origen: string | null;
    ig: string | null;
    fb?: boolean;
    ml?: boolean;
    imageUrl: string | null;
    photos?: string[];
    descripcion: string | null;
    visibleInCatalog: boolean;
    featured?: boolean;
    status?: string;
    location?: string | null;
    buyer?: string | null;
    receiptName?: string | null;
    receiptPath?: string | null;
  };
};

export function InstrumentForm({
  taxonomy,
  initial,
  demoMode,
  listHref,
  showTraceability,
}: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [igUrl, setIgUrl] = useState(initial?.ig ?? "");
  const [photos, setPhotos] = useState<PhotoSlot[]>(() =>
    slotsFromSources(initial?.photos?.length ? initial.photos : initial?.imageUrl ? [initial.imageUrl] : []),
  );
  const [traceFields, setTraceFields] = useState<TraceabilityFieldValues>(() => {
    if (initial?.status) {
      return {
        status: initial.status,
        location: initial.location ?? "",
        note: "",
        buyer: initial.buyer ?? "",
        receiptName: initial.receiptName ?? "",
        receiptFile: null,
        receiptUrl: initial.receiptPath ? receiptDownloadPath(initial.id) : null,
        ...traceabilityFieldsFromPublished({
          ig: initial.ig,
          fb: initial.fb,
          ml: initial.ml,
        }),
      };
    }
    return defaultTraceabilityFields();
  });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const fd = new FormData(e.currentTarget);
    const categoria = String(fd.get("categoria") || "").trim();
    const subcategoria = String(fd.get("subcategoria") || "").trim() || null;
    if (!categoria) {
      setError("Elegí o creá una categoría");
      setLoading(false);
      return;
    }

    if (showTraceability && !traceFields.location.trim()) {
      setError("Indicá la ubicación del producto");
      setLoading(false);
      return;
    }

    if (showTraceability && traceFields.receiptError) {
      setError(traceFields.receiptError);
      setLoading(false);
      return;
    }

    if (showTraceability) {
      const publishedError = validatePublishedNetworks(
        traceFields.status,
        publishedNetworksFromFields(traceFields),
      );
      if (publishedError) {
        setError(publishedError);
        setLoading(false);
        return;
      }
    }

    if (demoMode) {
      setLoading(false);
      router.push(listHref ?? "/admin/inventario");
      return;
    }

    const igLink = igUrl.trim();
    if (igLink && !/^https?:\/\//i.test(igLink)) {
      setError("El link de Instagram tiene que empezar con https://");
      setLoading(false);
      return;
    }

    const published = showTraceability
      ? publishedNetworksToDb(traceFields.status, publishedNetworksFromFields(traceFields))
      : { ig: igLink || null, fb: false, ml: false };

    const body = {
      categoria,
      subcategoria,
      titulo: String(fd.get("titulo")),
      valorUsd: fd.get("valorUsd") ? Number(fd.get("valorUsd")) : null,
      valorArg: fd.get("valorArg") ? Number(fd.get("valorArg")) : null,
      contacto: String(fd.get("contacto") || "") || null,
      marca: String(fd.get("marca") || "") || null,
      anio: String(fd.get("anio") || "") || null,
      origen: String(fd.get("origen") || "") || null,
      ig: igLink || null,
      fb: published.fb,
      ml: published.ml,
      imageUrl: initial?.imageUrl ?? null,
      descripcion: String(fd.get("descripcion") || "") || null,
      visibleInCatalog: fd.get("visibleInCatalog") === "on",
      featured: fd.get("featured") === "on",
      ...(showTraceability
        ? {
            status: traceFields.status,
            location: traceFields.location,
            buyer: traceFields.status === "vendido" ? traceFields.buyer : null,
            receiptName: traceFields.status === "vendido" ? traceFields.receiptName : null,
            traceNote: traceFields.note || null,
          }
        : {}),
    };

    const url = initial ? `/api/instruments/${initial.id}` : "/api/instruments";
    const method = initial ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      setLoading(false);
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo guardar");
      return;
    }
    const data = await res.json();
    const instrumentId = initial?.id ?? data.id;

    const initialPhotos = initial?.photos?.length
      ? initial.photos
      : initial?.imageUrl
        ? [initial.imageUrl]
        : [];
    const photosChanged =
      photos.some((slot) => slot.file) ||
      photos.length !== initialPhotos.length ||
      photos.some((slot, index) => slot.src !== initialPhotos[index]);

    if (photosChanged) {
      const uploadFd = new FormData();
      uploadFd.set(
        "plan",
        JSON.stringify(
          photos.map((slot) =>
            slot.file ? { kind: "new" } : { kind: "keep", src: slot.src ?? "" },
          ),
        ),
      );
      for (const slot of photos) {
        if (slot.file) uploadFd.append("files", slot.file);
      }
      const up = await fetch(`/api/instruments/${instrumentId}/photos`, {
        method: "POST",
        body: uploadFd,
      });
      if (!up.ok) {
        const upData = await up.json().catch(() => ({}));
        setError((upData.error as string) ?? "Producto guardado, pero no se pudieron subir las fotos.");
        setLoading(false);
        return;
      }
    }

    if (
      showTraceability &&
      traceFields.status === "vendido" &&
      traceFields.receiptFile
    ) {
      const uploadFd = new FormData();
      uploadFd.append("file", traceFields.receiptFile);
      const up = await fetch(`/api/instruments/${instrumentId}/receipt`, {
        method: "POST",
        body: uploadFd,
      });
      if (!up.ok) {
        const upData = await up.json().catch(() => ({}));
        setError(
          (upData.error as string) ??
            "Producto guardado, pero no se pudo adjuntar el recibo.",
        );
        setLoading(false);
        return;
      }
    }

    setLoading(false);
    router.push(
      initial ? `/admin/inventario/${instrumentId}` : `/admin/inventario/${instrumentId}`,
    );
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-6">
      {showTraceability && (
        <div className="fuzz-card space-y-4 p-6">
          <InstrumentTraceabilityFields
            {...traceFields}
            hideInstagramUrl
            heading={initial ? "Estado y ubicación" : "Estado al ingreso"}
            onChange={(patch) => setTraceFields((f) => ({ ...f, ...patch }))}
          />
        </div>
      )}

      <div className="fuzz-card space-y-4 p-6">
        <h2 className="fuzz-title text-xl">
          {initial ? "Datos del producto" : "Nuevo instrumento"}
        </h2>
        <p className="text-xs text-[#9c9c9c]">
          Al guardar, el catálogo web se actualiza automáticamente (mismo stock).
        </p>
        {error && <p className="text-sm text-[#e50914]">{error}</p>}

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#1c1c1c] bg-[#0f0f0f] p-4">
          <input
            type="checkbox"
            name="visibleInCatalog"
            defaultChecked={initial?.visibleInCatalog ?? true}
            className="mt-1 h-4 w-4 accent-[#e50914]"
          />
          <span>
            <span className="block font-medium text-white">Visible en catálogo web</span>
            <span className="block text-xs text-[#9c9c9c]">
              Desactivado = queda en inventario pero no lo ven los clientes (borrador).
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#1c1c1c] bg-[#0f0f0f] p-4">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={initial?.featured ?? false}
            className="mt-1 h-4 w-4 accent-[#e50914]"
          />
          <span>
            <span className="block font-medium text-white">Destacado en la vidriera</span>
            <span className="block text-xs text-[#9c9c9c]">
              Pisa el ranking por precio. Máximo 6; lo ideal son 4 piezas caras o raras.
            </span>
          </span>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <CategoryFields
            taxonomy={taxonomy}
            initialCategoria={initial?.categoria}
            initialSubcategoria={initial?.subcategoria}
          />
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs text-[#9c9c9c]">Título *</span>
            <input name="titulo" required defaultValue={initial?.titulo} className="fuzz-input" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[#9c9c9c]">Valor USD</span>
            <input
              name="valorUsd"
              type="number"
              step="0.01"
              defaultValue={initial?.valorUsd ?? ""}
              className="fuzz-input"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[#9c9c9c]">Valor ARG</span>
            <input
              name="valorArg"
              type="number"
              step="0.01"
              defaultValue={initial?.valorArg ?? ""}
              className="fuzz-input"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[#9c9c9c]">Marca</span>
            <input name="marca" defaultValue={initial?.marca ?? ""} className="fuzz-input" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[#9c9c9c]">Año</span>
            <input name="anio" defaultValue={initial?.anio ?? ""} className="fuzz-input" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[#9c9c9c]">Contacto (interno)</span>
            <input name="contacto" defaultValue={initial?.contacto ?? ""} className="fuzz-input" />
          </label>
          <div className="space-y-4 border-t border-[#1c1c1c] pt-4 sm:col-span-2">
            <ProductPhotosField slots={photos} onChange={setPhotos} />
            <label className="block space-y-1">
              <span className="text-sm font-medium text-white">Copy</span>
              <span className="block text-xs text-[#9c9c9c]">
                El texto que ve el cliente en la ficha. El precio del catálogo es el de arriba.
              </span>
              <textarea
                name="descripcion"
                rows={8}
                defaultValue={initial?.descripcion ?? ""}
                className="fuzz-input"
                placeholder="Pegá acá el texto de la publicación, sin el precio ni la firma del local."
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium text-white">Link de Instagram</span>
              <span className="block text-xs text-[#9c9c9c]">
                El enlace de la publicación. En la ficha se muestra como «Ver en Instagram».
              </span>
              <input
                name="igLink"
                type="url"
                value={igUrl}
                placeholder="https://www.instagram.com/p/…"
                className="fuzz-input"
                onChange={(e) => {
                  const value = e.target.value;
                  setIgUrl(value);
                  setTraceFields((fields) => ({ ...fields, instagramUrl: value }));
                }}
              />
            </label>
          </div>
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs text-[#9c9c9c]">Origen</span>
            <input name="origen" defaultValue={initial?.origen ?? ""} className="fuzz-input" />
          </label>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-fuzz" disabled={loading}>
            {loading ? "Guardando..." : "Guardar"}
          </button>
          <button type="button" className="btn-fuzz-outline" onClick={() => router.back()}>
            Cancelar
          </button>
        </div>
      </div>
    </form>
  );
}
