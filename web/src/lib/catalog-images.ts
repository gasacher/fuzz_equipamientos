import { toCanonicalCategory } from "@/lib/catalog-categories";
import { withBasePath } from "@/lib/site-path";

const CATEGORY_IMAGES: Record<string, string> = {
  amps: "/assets/catalog/amplificador.jpeg",
  amplificadores: "/assets/catalog/amplificador.jpeg",
  guitarra: "/assets/catalog/guitarra_negra.jpeg",
  guitarras: "/assets/catalog/guitarra_negra.jpeg",
  bajo: "/assets/catalog/bajo.jpeg",
  bajos: "/assets/catalog/bajo.jpeg",
  bateria: "/assets/catalog/bateria.jpeg",
  baterías: "/assets/catalog/bateria.jpeg",
  baterias: "/assets/catalog/bateria.jpeg",
  teclado: "/assets/catalog/piano.jpeg",
  teclados: "/assets/catalog/piano.jpeg",
  piano: "/assets/catalog/piano.jpeg",
  teclas: "/assets/catalog/piano.jpeg",
  pedales: "/assets/catalog/guitarra_roja.jpeg",
  efectos: "/assets/catalog/guitarra_roja.jpeg",
  estudio: "/assets/catalog/microfono.jpeg",
  "audio profesional": "/assets/catalog/microfono.jpeg",
  "audio hi-fi": "/assets/catalog/microfono.jpeg",
  hifi: "/assets/catalog/microfono.jpeg",
  vientos: "/assets/catalog/microfono.jpeg",
  percusion: "/assets/catalog/bateria.jpeg",
  audio: "/assets/catalog/microfono.jpeg",
  microfono: "/assets/catalog/microfono.jpeg",
  micrófonos: "/assets/catalog/microfono.jpeg",
  accesorios: "/assets/catalog/guitarra_roja.jpeg",
};

const DEFAULT_IMAGE = "/assets/catalog/amplificador.jpeg";

function normalizeCategory(categoria: string) {
  return categoria
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

export function getInstrumentImage(categoria: string, imageUrl?: string | null) {
  if (imageUrl?.trim()) return imageUrl.trim();
  const key = normalizeCategory(toCanonicalCategory(categoria));
  for (const [pattern, src] of Object.entries(CATEGORY_IMAGES)) {
    if (key.includes(pattern) || pattern.includes(key)) return withBasePath(src);
  }
  return withBasePath(DEFAULT_IMAGE);
}

export function isExternalImage(src: string) {
  return src.startsWith("http://") || src.startsWith("https://");
}
