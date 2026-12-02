import { NextResponse } from "next/server";
import {
  CALENDAR_UNAVAILABLE_MESSAGE,
  GoogleCalendarError,
  occupiedHoursForDate,
} from "@/lib/appointment-availability.server";
import {
  SHOWROOM_SLOT_HOURS,
  availableSlotsForDate,
  isBookableDate,
} from "@/lib/showroom-schedule";

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date")?.trim();
  if (!date || !isBookableDate(date)) {
    return NextResponse.json({ slots: [] });
  }

  let bookedHours: number[];
  try {
    bookedHours = await occupiedHoursForDate(date);
  } catch (error) {
    if (error instanceof GoogleCalendarError) {
      console.error("[google-calendar:availability]", error.message);
      return NextResponse.json({ error: CALENDAR_UNAVAILABLE_MESSAGE }, { status: 503 });
    }
    throw error;
  }
  const available = availableSlotsForDate(date, bookedHours);

  return NextResponse.json({
    date,
    slots: available.map((hour) => ({
      hour,
      label: `${String(hour).padStart(2, "0")}:00`,
    })),
    bookedHours,
    availableHours: available,
    allHours: SHOWROOM_SLOT_HOURS,
  });
}
