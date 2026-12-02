"use client";

import { useEffect, useState } from "react";
import { getDemoBookedHours } from "@/lib/demo-appointments";
import { isStaticCatalogSite } from "@/lib/site-path";
import {
  SHOWROOM_SLOT_HOURS,
  formatDateShort,
  formatSlotLabel,
  isSlotInPast,
  listBookableDates,
  todayInShowroom,
} from "@/lib/showroom-schedule";

type Props = {
  date: string;
  hour: number | "";
  onDateChange: (date: string) => void;
  onHourChange: (hour: number | "") => void;
};

export function ShowroomSlotPicker({ date, hour, onDateChange, onHourChange }: Props) {
  const bookableDays = listBookableDates(14);
  const [bookedHours, setBookedHours] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!date) {
      setBookedHours([]);
      setLoadError("");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setLoadError("");
    if (isStaticCatalogSite()) {
      setBookedHours(getDemoBookedHours(date));
      setLoading(false);
      return;
    }
    fetch(`/api/appointments/slots?date=${encodeURIComponent(date)}`)
      .then(async (response) => {
        const data = (await response.json().catch(() => ({}))) as {
          bookedHours?: number[];
          error?: string;
        };
        if (!response.ok) {
          throw new Error(data.error || "No pudimos verificar la disponibilidad");
        }
        return data;
      })
      .then((data) => {
        if (cancelled) return;
        setBookedHours(data.bookedHours ?? []);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setBookedHours([]);
        onHourChange("");
        setLoadError(
          error instanceof Error && error.message
            ? error.message
            : "No pudimos verificar la disponibilidad. Recargá antes de reservar.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [date, onHourChange]);

  const availableHours = SHOWROOM_SLOT_HOURS.filter((h) => !bookedHours.includes(h));

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-xs text-[#9c9c9c]">Elegí día *</p>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {bookableDays.map((day) => {
            const selected = day === date;
            return (
              <button
                key={day}
                type="button"
                onClick={() => {
                  onDateChange(day);
                  onHourChange("");
                }}
                className={`shrink-0 rounded-lg border px-3 py-2 text-left text-xs transition ${
                  selected
                    ? "border-[#e50914] bg-[#1a0a0a] text-white"
                    : "border-[#1c1c1c] bg-[#0f0f0f] text-[#9c9c9c] hover:border-[#333]"
                }`}
              >
                <span className="block capitalize">{formatDateShort(day)}</span>
                {day === todayInShowroom() && (
                  <span className="text-[10px] text-[#e50914]">Hoy</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs text-[#9c9c9c]">Elegí horario * (lun–vie, 11 a 19 h)</p>
        {loading ? (
          <p className="text-sm text-[#9c9c9c]">Cargando disponibilidad…</p>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SHOWROOM_SLOT_HOURS.map((slotHour) => {
              const occupied = bookedHours.includes(slotHour) || isSlotInPast(date, slotHour);
              const unavailable = Boolean(loadError) || occupied;
              const selected = hour === slotHour;
              return (
                <button
                  key={slotHour}
                  type="button"
                  disabled={unavailable}
                  onClick={() => onHourChange(slotHour)}
                  className={`rounded-lg border px-2 py-3 text-sm transition ${
                    unavailable
                      ? "cursor-not-allowed border-[#333] bg-[#0a0a0a] text-[#555] line-through"
                      : selected
                        ? "border-[#e50914] bg-[#1a0a0a] text-white"
                        : "border-[#1c1c1c] bg-[#111] text-[#f2f2f2] hover:border-[#6fcf97]"
                  }`}
                >
                  {formatSlotLabel(slotHour)}
                  {occupied && !loadError && (
                    <span className="mt-1 block text-[10px] no-underline">Ocupado</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
        {loadError && <p className="mt-2 text-sm text-[#e50914]">{loadError}</p>}
        {!loading && !loadError && date && availableHours.length === 0 && (
          <p className="mt-2 text-sm text-[#ffb020]">Este día no tiene horarios libres.</p>
        )}
      </div>

      <div className="flex flex-wrap gap-3 text-[10px] text-[#9c9c9c]">
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded border border-[#6fcf97]" /> Libre
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded border border-[#333] bg-[#0a0a0a]" /> Ocupado
        </span>
      </div>
    </div>
  );
}
