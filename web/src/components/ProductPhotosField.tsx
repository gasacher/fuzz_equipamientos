"use client";

import { useRef } from "react";

const MAX_PHOTOS = 6;

export type PhotoSlot = {
  key: string;
  src: string | null;
  file: File | null;
  preview: string | null;
};

export function slotsFromSources(sources: string[]): PhotoSlot[] {
  return sources.filter(Boolean).map((src) => ({
    key: src,
    src,
    file: null,
    preview: null,
  }));
}

export function ProductPhotosField({
  slots,
  onChange,
}: {
  slots: PhotoSlot[];
  onChange: (slots: PhotoSlot[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const limit = Math.max(MAX_PHOTOS, slots.length);

  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    const room = limit - slots.length;
    if (room <= 0) return;
    const picked = Array.from(list).slice(0, room);
    const added: PhotoSlot[] = picked.map((file) => ({
      key: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
      src: null,
      file,
      preview: URL.createObjectURL(file),
    }));
    onChange([...slots, ...added]);
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(slot: PhotoSlot) {
    if (slot.preview) URL.revokeObjectURL(slot.preview);
    onChange(slots.filter((item) => item.key !== slot.key));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= slots.length) return;
    const next = slots.slice();
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange(next);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-white">Fotos</p>
          <p className="mt-1 text-xs text-[#9c9c9c]">
            {limit > MAX_PHOTOS
              ? "Este equipo ya tiene más de 6 fotos. Podés reordenarlas o quitarlas. La primera es la del catálogo."
              : "Hasta 6 por producto. La primera es la que se ve en el catálogo."}
          </p>
        </div>
        <span className="text-xs text-[#9c9c9c]">
          {slots.length} de {limit}
        </span>
      </div>

      {slots.length > 0 && (
        <ul className="grid grid-cols-3 gap-3">
          {slots.map((slot, index) => (
            <li key={slot.key} className="space-y-2">
              <div className="relative aspect-square overflow-hidden rounded-lg border border-[#2a2a2a] bg-[#0f0f0f]">
                {slot.preview || slot.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={slot.preview ?? slot.src ?? ""} alt="" className="h-full w-full object-cover" />
                ) : null}
                {index === 0 && (
                  <span className="absolute left-1.5 top-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    Principal
                  </span>
                )}
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  className="btn-fuzz-outline flex-1 px-2 py-1 text-xs"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="btn-fuzz-outline flex-1 px-2 py-1 text-xs"
                  onClick={() => move(index, 1)}
                  disabled={index === slots.length - 1}
                >
                  →
                </button>
                <button
                  type="button"
                  className="btn-fuzz-outline px-2 py-1 text-xs text-[#e50914]"
                  onClick={() => remove(slot)}
                >
                  Quitar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />
      <button
        type="button"
        className="btn-fuzz-outline"
        disabled={slots.length >= limit}
        onClick={() => inputRef.current?.click()}
      >
        Subir fotos
      </button>
    </div>
  );
}
