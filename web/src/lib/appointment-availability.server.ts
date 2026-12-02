import "server-only";

import {
  GoogleCalendarError,
  googleBusyIntervals,
  syncAppointmentCalendar,
  type CalendarAppointment,
} from "@/lib/google-calendar.server";
import { prisma } from "@/lib/prisma";
import {
  dayRangeInShowroom,
  hourInShowroom,
  hoursOverlappingIntervals,
} from "@/lib/showroom-schedule";

export { GoogleCalendarError };

export const CALENDAR_UNAVAILABLE_MESSAGE =
  "No pudimos verificar el calendario. Probá de nuevo en un momento.";

/** Horas ocupadas por citas FUZZ activas y por eventos busy de Google Calendar. */
export async function occupiedHoursForDate(dateStr: string): Promise<number[]> {
  const { start, end } = dayRangeInShowroom(dateStr);
  const booked = await prisma.showroomAppointment.findMany({
    where: {
      scheduledAt: { gte: start, lte: end },
      status: { not: "cancelled" },
    },
    select: { scheduledAt: true },
  });
  const localHours = booked.map((row) => hourInShowroom(row.scheduledAt));

  let calendarHours: number[] = [];
  try {
    const intervals = await googleBusyIntervals(start, end);
    calendarHours = hoursOverlappingIntervals(dateStr, intervals);
  } catch (error) {
    if (error instanceof GoogleCalendarError) throw error;
    console.error("[google-calendar:freebusy]", error);
    throw new GoogleCalendarError(CALENDAR_UNAVAILABLE_MESSAGE);
  }

  return [...new Set([...localHours, ...calendarHours])].sort((a, b) => a - b);
}

async function readGoogleEventId(appointmentId: string): Promise<string | null> {
  const rows = await prisma.$queryRaw<{ googleEventId: string | null }[]>`
    SELECT googleEventId FROM ShowroomAppointment WHERE id = ${appointmentId}
  `;
  return rows[0]?.googleEventId ?? null;
}

/** Crea, actualiza o cancela el evento y guarda el id. Sin credenciales, no hace nada. */
export async function syncStoredAppointment(
  appointment: Omit<CalendarAppointment, "googleEventId">,
): Promise<void> {
  const googleEventId = await readGoogleEventId(appointment.id);
  const nextId = await syncAppointmentCalendar({ ...appointment, googleEventId });
  if (nextId === googleEventId) return;
  await prisma.$executeRaw`
    UPDATE ShowroomAppointment SET googleEventId = ${nextId} WHERE id = ${appointment.id}
  `;
}
