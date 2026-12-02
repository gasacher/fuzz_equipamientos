import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import Database from "better-sqlite3";

const MAX_NEW_PHOTOS = 6;
const MAX_BYTES = 8 * 1024 * 1024;

const ALLOWED = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

export type PhotoPlanStep =
  | { kind: "keep"; src: string }
  | { kind: "new" };

function db() {
  return new Database(path.join(process.cwd(), "dev.db"));
}

function parseGallery(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  } catch {
    return [];
  }
}

export function readInstrumentPhotos(id: string): string[] {
  const database = db();
  try {
    const row = database
      .prepare("SELECT imageUrl, gallery FROM Instrument WHERE id = ?")
      .get(id) as { imageUrl: string | null; gallery: string | null } | undefined;
    if (!row) return [];
    const photos: string[] = [];
    const card = row.imageUrl?.trim();
    if (card) photos.push(card);
    for (const src of parseGallery(row.gallery)) {
      if (!photos.includes(src)) photos.push(src);
    }
    return photos;
  } finally {
    database.close();
  }
}

function isAllowedKeep(src: string, current: string[]): boolean {
  if (!current.includes(src)) return false;
  if (src.startsWith("/assets/") && !src.includes("..")) return true;
  return /^https?:\/\//i.test(src);
}

export async function saveInstrumentPhotos(
  id: string,
  plan: PhotoPlanStep[],
  files: File[],
): Promise<{ photos: string[] } | { error: string }> {
  const current = readInstrumentPhotos(id);
  const limit = Math.max(MAX_NEW_PHOTOS, current.length);
  if (plan.length > limit) {
    return { error: `Máximo ${MAX_NEW_PHOTOS} fotos por producto` };
  }

  let fileIndex = 0;
  const photos: string[] = [];

  for (const step of plan) {
    if (step.kind === "keep") {
      const src = step.src?.trim() ?? "";
      if (!isAllowedKeep(src, current)) {
        return { error: "Una de las fotos ya no pertenece a este producto" };
      }
      if (!photos.includes(src)) photos.push(src);
      continue;
    }

    const file = files[fileIndex];
    fileIndex += 1;
    if (!(file instanceof File)) {
      return { error: "Falta una de las fotos nuevas" };
    }
    const ext = ALLOWED.get(file.type);
    if (!ext) {
      return { error: "Las fotos tienen que ser JPG, PNG o WebP" };
    }
    if (file.size > MAX_BYTES) {
      return { error: "Cada foto puede pesar hasta 8 MB" };
    }

    const dir = path.join(process.cwd(), "public", "assets", "uploads", id);
    await mkdir(dir, { recursive: true });
    const name = `${Date.now()}-${randomBytes(4).toString("hex")}${ext}`;
    await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    photos.push(`/assets/uploads/${id}/${name}`);
  }

  if (fileIndex !== files.length) {
    return { error: "Sobran archivos en la carga" };
  }

  const imageUrl = photos[0] ?? null;
  const gallery = photos.length > 1 ? JSON.stringify(photos.slice(1)) : null;
  const database = db();
  try {
    database
      .prepare("UPDATE Instrument SET imageUrl = ?, gallery = ? WHERE id = ?")
      .run(imageUrl, gallery, id);
  } finally {
    database.close();
  }

  return { photos };
}
