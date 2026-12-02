/** Categorías del Excel FUZZEQUIPAMIENTOS - FINAL. */
export const CANONICAL_CATEGORIES = [
  "Guitarras",
  "Bajos",
  "Amplificadores de guitarra",
  "Amplificadores de bajo",
  "Pedales y efectos",
  "Baterías y percusión",
  "Teclados y sintetizadores",
  "Audio profesional",
  "Audio Hi-Fi",
  "Accesorios",
  "Vientos",
] as const;

export type CanonicalCategory = (typeof CANONICAL_CATEGORIES)[number];

export const PUBLIC_CATEGORIES = [
  "Guitarras",
  "Bajos",
  "Amplificadores",
  "Pedales",
  "Baterías",
  "Teclados",
  "Audio",
  "Accesorios",
  "Vientos",
] as const;

export type PublicCategory = (typeof PUBLIC_CATEGORIES)[number];

const ALIASES: Record<string, CanonicalCategory> = {
  guitarra: "Guitarras",
  guitarras: "Guitarras",
  bajo: "Bajos",
  bajos: "Bajos",
  amp: "Amplificadores de guitarra",
  amps: "Amplificadores de guitarra",
  amplificador: "Amplificadores de guitarra",
  amplificadores: "Amplificadores de guitarra",
  "amplificadores de guitarra": "Amplificadores de guitarra",
  "amplificadores de bajo": "Amplificadores de bajo",
  "amps de bajo": "Amplificadores de bajo",
  pedal: "Pedales y efectos",
  pedales: "Pedales y efectos",
  "pedales y efectos": "Pedales y efectos",
  pedaleras: "Pedales y efectos",
  patchera: "Pedales y efectos",
  bateria: "Baterías y percusión",
  baterias: "Baterías y percusión",
  baterías: "Baterías y percusión",
  "baterias y percusion": "Baterías y percusión",
  "baterías y percusión": "Baterías y percusión",
  estudio: "Audio profesional",
  "audio profesional": "Audio profesional",
  audio: "Audio profesional",
  "audio hi-fi": "Audio Hi-Fi",
  "audio hifi": "Audio Hi-Fi",
  teclas: "Teclados y sintetizadores",
  teclado: "Teclados y sintetizadores",
  teclados: "Teclados y sintetizadores",
  piano: "Teclados y sintetizadores",
  "teclados y sintetizadores": "Teclados y sintetizadores",
  accesorios: "Accesorios",
  vientos: "Vientos",
  saxo: "Vientos",
};

function key(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

export function toCanonicalCategory(categoria: string): CanonicalCategory | string {
  const trimmed = categoria.trim();
  if (!trimmed) return trimmed;
  const mapped = ALIASES[key(trimmed)];
  if (mapped) return mapped;
  const exact = CANONICAL_CATEGORIES.find((c) => key(c) === key(trimmed));
  return exact ?? trimmed;
}

export function isCanonicalCategory(value: string): value is CanonicalCategory {
  return (CANONICAL_CATEGORIES as readonly string[]).includes(value);
}

export function specificsForFamily(family: string): readonly string[] {
  if (!family) return CANONICAL_CATEGORIES;
  const fam = toPublicCategory(family);
  return CANONICAL_CATEGORIES.filter((name) => toPublicCategory(name) === fam);
}

export function toPublicCategory(categoria: string): string {
  const name = String(toCanonicalCategory(categoria));
  if (
    name === "Amplificadores de guitarra" ||
    name === "Amplificadores de bajo" ||
    name === "Amplificadores"
  ) {
    return "Amplificadores";
  }
  if (name === "Audio profesional" || name === "Audio Hi-Fi" || name === "Audio") {
    return "Audio";
  }
  if (name === "Pedales y efectos") return "Pedales";
  if (name === "Baterías y percusión") return "Baterías";
  if (name === "Teclados y sintetizadores") return "Teclados";
  return name;
}

export function mergeCanonicalCategories(existing: string[]): string[] {
  const extras = existing
    .map((c) => c.trim())
    .filter(Boolean)
    .filter((c) => toCanonicalCategory(c) === c && !isCanonicalCategory(c));
  const unique = [...new Set(extras)].sort((a, b) => a.localeCompare(b, "es"));
  return [...CANONICAL_CATEGORIES, ...unique];
}
