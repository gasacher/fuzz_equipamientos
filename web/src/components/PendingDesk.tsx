"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TagBadge } from "@/components/demo/TagBadge";
import { PENDING_ACTION_TAGS, type PendingActionTag } from "@/lib/pending-tags";

const UNLISTED = "__otro__";

type InstrumentOption = { id: string; titulo: string };
type PendingRow = {
  id: string;
  instrumentId: string;
  titulo: string;
  tag: string;
  note: string;
  createdAt: string;
};

function formatDay(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("es-AR");
}

export function PendingDesk({
  instruments,
  items,
}: {
  instruments: InstrumentOption[];
  items: PendingRow[];
}) {
  const router = useRouter();
  const [instrumentId, setInstrumentId] = useState(instruments[0]?.id ?? UNLISTED);
  const [customTitle, setCustomTitle] = useState("");
  const [tag, setTag] = useState<PendingActionTag | "">("");
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const unlisted = instrumentId === UNLISTED;

  async function add() {
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/pendientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          unlisted
            ? { titulo: customTitle, tag, note }
            : { instrumentId, tag, note },
        ),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error || "No se pudo agregar");
        return;
      }
      setNote("");
      setCustomTitle("");
      router.refresh();
    } catch {
      setError("No se pudo agregar");
    } finally {
      setPending(false);
    }
  }

  async function remove(id: string) {
    setError(null);
    const response = await fetch(`/api/pendientes/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("No se pudo quitar");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form
        className="fuzz-card space-y-4 p-5"
        onSubmit={(event) => {
          event.preventDefault();
          void add();
        }}
      >
        <h2 className="text-lg font-medium text-white">Agregar pendiente</h2>
        <label className="block text-sm text-[#cfcfcf]">
          Equipo
          <select
            className="fuzz-input mt-1"
            value={instrumentId}
            onChange={(event) => setInstrumentId(event.target.value)}
            required
          >
            <option value={UNLISTED}>No está en la lista</option>
            {instruments.map((item) => (
              <option key={item.id} value={item.id}>
                {item.titulo}
              </option>
            ))}
          </select>
        </label>
        {unlisted && (
          <label className="block text-sm text-[#cfcfcf]">
            Nombre del equipo
            <input
              className="fuzz-input mt-1"
              value={customTitle}
              onChange={(event) => setCustomTitle(event.target.value)}
              placeholder="Modelo y marca"
              required
            />
          </label>
        )}
        <fieldset className="space-y-2">
          <legend className="text-sm text-[#cfcfcf]">Etiqueta</legend>
          <div className="flex flex-wrap gap-2">
            {PENDING_ACTION_TAGS.map((option) => {
              const selected = tag === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setTag(option)}
                  className={`rounded-full ${selected ? "ring-2 ring-[#c9a84c] ring-offset-2 ring-offset-[#0a0a0a]" : "opacity-70 hover:opacity-100"}`}
                >
                  <TagBadge tag={option} />
                </button>
              );
            })}
          </div>
        </fieldset>
        <label className="block text-sm text-[#cfcfcf]">
          Qué hay que hacer
          <input
            className="fuzz-input mt-1"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Falta foto, revisar precio, publicar…"
            required
          />
        </label>
        {error && <p className="text-sm text-[#e50914]">{error}</p>}
        <button
          type="submit"
          className="btn-fuzz"
          disabled={pending || !tag || (unlisted ? !customTitle.trim() : !instrumentId)}
        >
          {pending ? "Guardando…" : "Agregar"}
        </button>
      </form>

      {items.length === 0 ? (
        <div className="fuzz-card p-8 text-center text-sm text-[#9c9c9c]">
          No hay pendientes. El primero se carga con el formulario de arriba.
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="fuzz-card flex items-start justify-between gap-4 p-4">
              <div className="min-w-0">
                {item.instrumentId ? (
                  <Link
                    href={`/admin/inventario/${item.instrumentId}`}
                    className="font-medium text-white hover:text-[#e50914]"
                  >
                    {item.titulo}
                  </Link>
                ) : (
                  <p className="font-medium text-white">{item.titulo}</p>
                )}
                <div className="mt-2">
                  <TagBadge tag={item.tag} />
                </div>
                <p className="mt-2 text-sm text-[#cfcfcf]">{item.note}</p>
                <p className="mt-1 text-xs text-[#9c9c9c]">{formatDay(item.createdAt)}</p>
              </div>
              <button type="button" className="btn-fuzz-outline shrink-0 text-xs" onClick={() => void remove(item.id)}>
                Listo
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
