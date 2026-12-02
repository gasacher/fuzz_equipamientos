import { randomBytes } from "node:crypto";
import { mkdir, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import Database from "better-sqlite3";

const MAX_BYTES = 2 * 1024 * 1024;

const ALLOWED = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

function dbPath() {
  return path.join(process.cwd(), "dev.db");
}

function openDb() {
  const database = new Database(dbPath());
  const cols = database.prepare("PRAGMA table_info(User)").all() as { name: string }[];
  if (!cols.some((col) => col.name === "avatarUrl")) {
    database.exec("ALTER TABLE User ADD COLUMN avatarUrl TEXT");
  }
  return database;
}

function assertUserId(userId: string) {
  if (!/^[a-zA-Z0-9_-]+$/.test(userId)) {
    throw new Error("Usuario inválido");
  }
}

export function readUserProfile(userId: string): { name: string; avatarUrl: string | null } | null {
  assertUserId(userId);
  const database = openDb();
  try {
    const row = database
      .prepare("SELECT name, avatarUrl FROM User WHERE id = ?")
      .get(userId) as { name: string; avatarUrl: string | null } | undefined;
    if (!row) return null;
    return { name: row.name, avatarUrl: row.avatarUrl?.trim() || null };
  } finally {
    database.close();
  }
}

export function readUserAvatars(userIds: string[]): Map<string, string | null> {
  const ids = [...new Set(userIds.filter((id) => /^[a-zA-Z0-9_-]+$/.test(id)))];
  const avatars = new Map<string, string | null>();
  if (ids.length === 0) return avatars;

  const database = openDb();
  try {
    const placeholders = ids.map(() => "?").join(", ");
    const rows = database
      .prepare(`SELECT id, avatarUrl FROM User WHERE id IN (${placeholders})`)
      .all(...ids) as { id: string; avatarUrl: string | null }[];
    for (const row of rows) {
      avatars.set(row.id, row.avatarUrl?.trim() || null);
    }
    return avatars;
  } finally {
    database.close();
  }
}

export async function saveUserAvatar(
  userId: string,
  file: File,
): Promise<{ avatarUrl: string } | { error: string }> {
  assertUserId(userId);
  const ext = ALLOWED.get(file.type);
  if (!ext) return { error: "La foto tiene que ser JPG, PNG o WebP" };
  if (file.size <= 0) return { error: "El archivo está vacío" };
  if (file.size > MAX_BYTES) return { error: "La foto puede pesar hasta 2 MB" };

  const database = openDb();
  try {
    const existing = database.prepare("SELECT id FROM User WHERE id = ?").get(userId);
    if (!existing) return { error: "Usuario no encontrado" };
  } finally {
    database.close();
  }

  const dir = path.join(process.cwd(), "public", "assets", "uploads", "avatars", userId);
  await mkdir(dir, { recursive: true });
  const filename = `avatar-${Date.now()}-${randomBytes(4).toString("hex")}${ext}`;
  await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));

  const previous = await readdir(dir).catch(() => [] as string[]);
  await Promise.all(
    previous
      .filter((name) => name !== filename)
      .map((name) => unlink(path.join(dir, name)).catch(() => undefined)),
  );

  const avatarUrl = `/assets/uploads/avatars/${userId}/${filename}`;
  const writeDb = openDb();
  try {
    writeDb.prepare("UPDATE User SET avatarUrl = ? WHERE id = ?").run(avatarUrl, userId);
  } finally {
    writeDb.close();
  }

  return { avatarUrl };
}
