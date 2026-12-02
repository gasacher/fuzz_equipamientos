/**
 * Saca del caption de Instagram el precio del post, la política de permutas
 * y la firma del local. El mismo criterio está en InstagramSync::cleanCaption.
 * Llamarlo al guardar `descripcion` desde un caption.
 */

const EMOJI = /\p{Extended_Pictographic}/gu;
const VARIATION = /[\uFE0F\u200D\uFE0E]/g;

function meaningful(line: string): string {
  return line
    .replace(/[\u00A0\u202F]/g, " ")
    .replace(EMOJI, "")
    .replace(VARIATION, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function wordsOf(line: string): string[] {
  return meaningful(line)
    .toLowerCase()
    .replace(/fuzzequipamientos/g, "fuzz equipamientos")
    .replace(/fuzzequipamiento(?!s)/g, "fuzz equipamiento")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Línea que es solo el precio del post, no una oración que menciona un precio. */
export function isPriceOnlyLine(line: string): boolean {
  let s = meaningful(line);
  if (!s) return false;
  s = s.replace(/^precio\s*[:：\-–—]?\s*/i, "").trim();
  s = s.replace(/[\s.,;:!\-–—]+$/g, "").trim();
  if (!s) return false;
  const currency = "(?:u\\$s|us\\$|u\\$d|usd|\\$)";
  const amount = "(?:\\d{1,3}(?:[.\\s]\\d{3})*(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)";
  return new RegExp(`^(?:${currency}\\s*${amount}|${amount}\\s*${currency})$`, "i").test(s);
}

/** Línea que es solo “No permutas ni parte de pago” (o la variante con barra). */
export function isNoTradeLine(line: string): boolean {
  const words = wordsOf(line);
  if (words.length === 0) return false;
  const allowed = new Set(["no", "permutas", "permuta", "ni", "parte", "de", "pago", "y", "o", "sin"]);
  if (!words.every((word) => allowed.has(word))) return false;
  return words.some((word) => word.startsWith("permuta")) && words.includes("pago");
}

/** Firma del local, no una oración que nombra el barrio de paso. */
export function isShopSignatureLine(line: string): boolean {
  const words = wordsOf(line);
  if (words.length === 0) return false;
  const allowed = new Set([
    "fuzz",
    "equipamientos",
    "equipamiento",
    "la",
    "el",
    "paternal",
    "city",
    "caba",
    "showroom",
  ]);
  if (!words.every((word) => allowed.has(word))) return false;
  const hasFuzz = words.includes("fuzz");
  const hasShop = words.includes("equipamientos") || words.includes("equipamiento");
  const hasPlace = words.includes("paternal");
  if (hasFuzz && hasShop) return true;
  if (hasFuzz && hasPlace) return true;
  if (!hasPlace) return false;
  const place = new Set(["la", "el", "paternal", "city", "caba"]);
  return words.every((word) => place.has(word));
}

export function cleanInstagramCaption(caption: string): string {
  const text = caption.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const kept = text.split("\n").filter(
    (line) => !isPriceOnlyLine(line) && !isNoTradeLine(line) && !isShopSignatureLine(line),
  );
  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function cleanStoredCaption(caption: string | null | undefined): string | null {
  if (caption == null) return null;
  const cleaned = cleanInstagramCaption(caption);
  return cleaned === "" ? null : cleaned;
}
