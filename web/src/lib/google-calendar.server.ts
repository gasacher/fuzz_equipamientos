import "server-only";

import {
  APPOINTMENT_STATUSES,
  SHOWROOM_TIMEZONE,
  VISIT_TYPES,
  type VisitType,
} from "@/lib/showroom-schedule";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const FREE_BUSY_URL = "https://www.googleapis.com/calendar/v3/freeBusy";

export class GoogleCalendarError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GoogleCalendarError";
  }
}

export type CalendarAppointment = {
  id: string;
  visitorName: string;
  phone: string;
  email: string | null;
  visitType: string;
  interestNote: string | null;
  scheduledAt: Date;
  status: string;
  googleEventId: string | null;
};

type TokenCache = { accessToken: string; expiresAt: number };

let tokenCache: TokenCache | null = null;

function oauthEnv() {
  return {
    clientId: process.env.GOOGLE_CLIENT_ID?.trim() ?? "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "",
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN?.trim() ?? "",
    calendarId: process.env.GOOGLE_CALENDAR_ID?.trim() || "primary",
  };
}

/** "off" si no hay credenciales, "incomplete" si falta alguna, "ready" si se puede sincronizar. */
export function googleCalendarStatus(): "off" | "incomplete" | "ready" {
  const { clientId, clientSecret, refreshToken } = oauthEnv();
  const present = [clientId, clientSecret, refreshToken].filter(Boolean).length;
  if (present === 0) return "off";
  if (present < 3) return "incomplete";
  return "ready";
}

export function isGoogleCalendarConfigured(): boolean {
  return googleCalendarStatus() === "ready";
}

function assertReady(): { calendarId: string } {
  const status = googleCalendarStatus();
  if (status === "incomplete") {
    throw new GoogleCalendarError("La configuración de Google Calendar está incompleta");
  }
  if (status === "off") {
    throw new GoogleCalendarError("Google Calendar no está configurado");
  }
  return { calendarId: oauthEnv().calendarId };
}

async function readGoogleError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string; error_description?: string };
    return data.error_description || data.error || `HTTP ${res.status}`;
  } catch {
    return `HTTP ${res.status}`;
  }
}

async function getAccessToken(): Promise<string> {
  const now = Date.now();
  if (tokenCache && tokenCache.expiresAt > now + 30_000) return tokenCache.accessToken;

  const { clientId, clientSecret, refreshToken } = oauthEnv();
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await readGoogleError(res);
    console.error("[google-calendar:token]", res.status, detail);
    throw new GoogleCalendarError("No se pudo autenticar con Google Calendar");
  }

  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) {
    throw new GoogleCalendarError("Google no devolvió un access token");
  }

  tokenCache = {
    accessToken: data.access_token,
    expiresAt: now + (data.expires_in ?? 3600) * 1000,
  };
  return data.access_token;
}

async function calendarFetch(url: string, init: RequestInit, retry = true): Promise<Response> {
  const token = await getAccessToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, { ...init, headers, cache: "no-store" });
  if (res.status === 401 && retry) {
    tokenCache = null;
    return calendarFetch(url, init, false);
  }
  return res;
}

function eventsUrl(eventId?: string): string {
  const { calendarId } = assertReady();
  const base = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`;
  const path = eventId ? `${base}/${encodeURIComponent(eventId)}` : base;
  return `${path}?sendUpdates=none`;
}

function eventPayload(appointment: CalendarAppointment) {
  const start = appointment.scheduledAt;
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const visitLabel =
    appointment.visitType in VISIT_TYPES
      ? VISIT_TYPES[appointment.visitType as VisitType]
      : appointment.visitType;
  const statusLabel =
    APPOINTMENT_STATUSES[appointment.status as keyof typeof APPOINTMENT_STATUSES] ??
    appointment.status;
  const lines = [
    `Visitante: ${appointment.visitorName}`,
    `Teléfono: ${appointment.phone}`,
    appointment.email ? `Email: ${appointment.email}` : null,
    `Tipo: ${visitLabel}`,
    appointment.interestNote ? `Interés: ${appointment.interestNote}` : null,
    `Estado en FUZZ: ${statusLabel}`,
  ].filter((line): line is string => Boolean(line));

  return {
    summary: `Showroom FUZZ — ${appointment.visitorName}`,
    description: lines.join("\n"),
    start: { dateTime: start.toISOString(), timeZone: SHOWROOM_TIMEZONE },
    end: { dateTime: end.toISOString(), timeZone: SHOWROOM_TIMEZONE },
    status: appointment.status === "cancelled" ? "cancelled" : "confirmed",
    transparency: "opaque",
    extendedProperties: {
      private: { fuzzAppointmentId: appointment.id },
    },
  };
}

export async function googleBusyIntervals(timeMin: Date, timeMax: Date): Promise<{ start: string; end: string }[]> {
  if (googleCalendarStatus() === "off") return [];
  const { calendarId } = assertReady();
  const res = await calendarFetch(FREE_BUSY_URL, {
    method: "POST",
    body: JSON.stringify({
      timeMin: timeMin.toISOString(),
      timeMax: timeMax.toISOString(),
      timeZone: SHOWROOM_TIMEZONE,
      items: [{ id: calendarId }],
    }),
  });

  if (!res.ok) {
    const detail = await readGoogleError(res);
    console.error("[google-calendar:freebusy]", res.status, detail);
    throw new GoogleCalendarError("No pudimos consultar la disponibilidad de Google Calendar");
  }

  const data = (await res.json()) as {
    calendars?: Record<string, { busy?: { start: string; end: string }[]; errors?: { reason?: string }[] }>;
  };
  const entry = data.calendars?.[calendarId] ?? Object.values(data.calendars ?? {})[0];
  if (entry?.errors?.length) {
    console.error("[google-calendar:freebusy]", entry.errors.map((error) => error.reason).join(", "));
    throw new GoogleCalendarError("El calendario de Google no está accesible");
  }
  return entry?.busy ?? [];
}

async function createAppointmentEvent(appointment: CalendarAppointment): Promise<string> {
  const res = await calendarFetch(eventsUrl(), {
    method: "POST",
    body: JSON.stringify(eventPayload(appointment)),
  });
  if (!res.ok) {
    const detail = await readGoogleError(res);
    console.error("[google-calendar:create]", res.status, detail);
    throw new GoogleCalendarError("No se pudo crear el evento en Google Calendar");
  }
  const data = (await res.json()) as { id?: string };
  if (!data.id) throw new GoogleCalendarError("Google Calendar no devolvió el id del evento");
  return data.id;
}

async function updateAppointmentEvent(appointment: CalendarAppointment): Promise<string> {
  const eventId = appointment.googleEventId;
  if (!eventId) return createAppointmentEvent(appointment);

  const res = await calendarFetch(eventsUrl(eventId), {
    method: "PATCH",
    body: JSON.stringify(eventPayload(appointment)),
  });
  if (res.status === 404 || res.status === 410) {
    if (appointment.status === "cancelled") return eventId;
    return createAppointmentEvent({ ...appointment, googleEventId: null });
  }
  if (!res.ok) {
    const detail = await readGoogleError(res);
    console.error("[google-calendar:update]", res.status, detail);
    throw new GoogleCalendarError("No se pudo actualizar el evento en Google Calendar");
  }
  const data = (await res.json()) as { id?: string };
  return data.id ?? eventId;
}

async function cancelAppointmentEvent(appointment: CalendarAppointment): Promise<string | null> {
  if (!appointment.googleEventId) return null;
  const res = await calendarFetch(eventsUrl(appointment.googleEventId), {
    method: "PATCH",
    body: JSON.stringify({ status: "cancelled" }),
  });
  if (res.status === 404 || res.status === 410) return appointment.googleEventId;
  if (!res.ok) {
    const detail = await readGoogleError(res);
    console.error("[google-calendar:cancel]", res.status, detail);
    throw new GoogleCalendarError("No se pudo cancelar el evento en Google Calendar");
  }
  return appointment.googleEventId;
}

/** Crea, actualiza o cancela el evento según el estado de la cita. Sin credenciales, no hace nada. */
export async function syncAppointmentCalendar(
  appointment: CalendarAppointment,
): Promise<string | null> {
  if (googleCalendarStatus() === "off") return appointment.googleEventId;
  assertReady();
  if (appointment.status === "cancelled") return cancelAppointmentEvent(appointment);
  if (appointment.googleEventId) return updateAppointmentEvent(appointment);
  return createAppointmentEvent(appointment);
}
