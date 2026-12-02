"use client";

import { useState, type FormEvent } from "react";

export function ProfilePasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSaved(false);
    try {
      const response = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current, next, confirm }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error || "No se pudo cambiar la contraseña");
        return;
      }
      setCurrent("");
      setNext("");
      setConfirm("");
      setSaved(true);
    } catch {
      setError("No se pudo cambiar la contraseña");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block text-sm text-[#cfcfcf]">
        Contraseña actual
        <input
          type="password"
          autoComplete="current-password"
          required
          value={current}
          onChange={(event) => setCurrent(event.target.value)}
          className="fuzz-input mt-1"
        />
      </label>
      <label className="block text-sm text-[#cfcfcf]">
        Nueva contraseña
        <input
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={next}
          onChange={(event) => setNext(event.target.value)}
          className="fuzz-input mt-1"
        />
      </label>
      <label className="block text-sm text-[#cfcfcf]">
        Repetir la nueva
        <input
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          className="fuzz-input mt-1"
        />
      </label>
      <p className="text-xs text-[#9c9c9c]">Mínimo 8 caracteres. Seguís adentro después de cambiarla.</p>
      {error && <p className="text-sm text-[#e50914]">{error}</p>}
      {saved && (
        <p className="text-sm text-[#6fcf97]">Listo. La próxima vez entrá con la nueva contraseña.</p>
      )}
      <button type="submit" className="btn-fuzz" disabled={pending}>
        {pending ? "Guardando…" : "Cambiar contraseña"}
      </button>
    </form>
  );
}
