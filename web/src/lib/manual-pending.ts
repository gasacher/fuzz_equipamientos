import { randomBytes } from "node:crypto";
import path from "node:path";
import Database from "better-sqlite3";
import { isPendingActionTag, type PendingActionTag } from "@/lib/pending-tags";

export type ManualPending = {
  id: string;
  instrumentId: string;
  titulo: string;
  tag: string;
  note: string;
  createdAt: string;
};

function openDb() {
  const database = new Database(path.join(process.cwd(), "dev.db"));
  database.exec(`
    CREATE TABLE IF NOT EXISTS ManualPending (
      id TEXT PRIMARY KEY,
      instrumentId TEXT NOT NULL,
      titulo TEXT NOT NULL,
      note TEXT NOT NULL,
      tag TEXT NOT NULL DEFAULT 'seguimiento',
      createdAt TEXT NOT NULL
    )
  `);
  const columns = database.prepare("PRAGMA table_info(ManualPending)").all() as { name: string }[];
  if (!columns.some((column) => column.name === "tag")) {
    database.exec("ALTER TABLE ManualPending ADD COLUMN tag TEXT NOT NULL DEFAULT 'seguimiento'");
  }
  return database;
}

export function listManualPending(): ManualPending[] {
  const database = openDb();
  try {
    return database
      .prepare(
        "SELECT id, instrumentId, titulo, tag, note, createdAt FROM ManualPending ORDER BY createdAt DESC",
      )
      .all() as ManualPending[];
  } finally {
    database.close();
  }
}

export function countManualPending() {
  const database = openDb();
  try {
    const row = database.prepare("SELECT COUNT(*) AS n FROM ManualPending").get() as { n: number };
    return row.n;
  } finally {
    database.close();
  }
}

export function countUrgentManualPending() {
  const database = openDb();
  try {
    const row = database
      .prepare("SELECT COUNT(*) AS n FROM ManualPending WHERE tag = 'urgente'")
      .get() as { n: number };
    return row.n;
  } finally {
    database.close();
  }
}

export function addManualPending(input: {
  instrumentId: string;
  titulo: string;
  tag: PendingActionTag;
  note: string;
}) {
  if (!isPendingActionTag(input.tag)) {
    throw new Error("Etiqueta inválida");
  }
  const titulo = input.titulo.trim();
  if (!titulo) {
    throw new Error("Falta el nombre del equipo");
  }
  const database = openDb();
  try {
    const id = randomBytes(12).toString("hex");
    const createdAt = new Date().toISOString();
    database
      .prepare(
        "INSERT INTO ManualPending (id, instrumentId, titulo, tag, note, createdAt) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .run(id, input.instrumentId, titulo, input.tag, input.note, createdAt);
    return { id, ...input, titulo, createdAt };
  } finally {
    database.close();
  }
}

export function deleteManualPending(id: string) {
  if (!/^[a-f0-9]+$/.test(id)) return;
  const database = openDb();
  try {
    database.prepare("DELETE FROM ManualPending WHERE id = ?").run(id);
  } finally {
    database.close();
  }
}
