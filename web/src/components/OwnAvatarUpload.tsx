"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";

export function OwnAvatarUpload({ prominent = false }: { prominent?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setPending(true);
    setError(null);
    const body = new FormData();
    body.set("file", file);
    try {
      const response = await fetch("/api/account/avatar", { method: "POST", body });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error || "No se pudo guardar la foto");
        return;
      }
      router.refresh();
    } catch {
      setError("No se pudo guardar la foto");
    } finally {
      setPending(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start">
      <label
        className={
          prominent
            ? "btn-fuzz-outline cursor-pointer text-xs"
            : "cursor-pointer text-xs text-[#9c9c9c] underline-offset-2 hover:text-white hover:underline"
        }
      >
        {pending ? "Subiendo…" : "Cambiar foto"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label="Subir foto de perfil"
          disabled={pending}
          onChange={onChange}
        />
      </label>
      {error && <span className="mt-1 max-w-[12rem] text-xs text-[#e50914]">{error}</span>}
    </span>
  );
}
