import path from "node:path";
import Database from "better-sqlite3";
import type { CatalogItem } from "@/components/catalog/CatalogGrid";
import type { ProductData } from "@/components/catalog/CatalogProduct";
import catalogData from "@/data/catalog.json";
import { inferBrand } from "@/lib/catalog-brands";
import { isFeaturedInstrument } from "@/lib/featured-ids";

function readInstrumentGallery(id: string): string[] {
  const dbPath = path.join(process.cwd(), "dev.db");
  const db = new Database(dbPath, { readonly: true, fileMustExist: true });
  try {
    const row = db.prepare("SELECT gallery FROM Instrument WHERE id = ?").get(id) as
      | { gallery: string | null }
      | undefined;
    if (!row?.gallery) return [];
    const parsed: unknown = JSON.parse(row.gallery);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string" && item.startsWith("/assets/"));
  } catch {
    return [];
  } finally {
    db.close();
  }
}

type StaticCatalogItem = (typeof catalogData.items)[number] & {
  featured?: boolean;
  status?: string | null;
};

function fromJson(): CatalogItem[] {
  return (catalogData.items as StaticCatalogItem[]).map((item) => ({
    id: item.id,
    titulo: item.titulo,
    categoria: item.categoria,
    subcategoria: item.subcategoria,
    marca: inferBrand(item.titulo, item.marca),
    anio: item.anio,
    imageUrl: item.imageUrl,
    valorUsd: item.valorUsd,
    featured: item.featured === true || isFeaturedInstrument(item.id),
    status: item.status ?? null,
  }));
}

function productFromJson(id: string): ProductData | null {
  const item = (catalogData.items as StaticCatalogItem[]).find((row) => row.id === id);
  if (!item) return null;
  return {
    ...item,
    marca: inferBrand(item.titulo, item.marca),
    featured: item.featured === true || isFeaturedInstrument(item.id),
    status: item.status ?? null,
  };
}

/** GitHub Pages: solo HTML estático. App completa (local/Railway): base de datos. */
function useStaticCatalog() {
  return process.env.GITHUB_PAGES === "true";
}

export async function fetchCatalogItems(): Promise<CatalogItem[]> {
  if (useStaticCatalog()) {
    return fromJson();
  }

  const { prisma } = await import("@/lib/prisma");
  const { catalogWhere } = await import("@/lib/catalog-visibility");
  const { toCatalogItems } = await import("@/lib/catalog");

  const items = await prisma.instrument.findMany({
    where: catalogWhere,
    orderBy: { titulo: "asc" },
  });

  return toCatalogItems(items);
}

export async function fetchCatalogProduct(id: string): Promise<ProductData | null> {
  if (useStaticCatalog()) {
    return productFromJson(id);
  }

  const { prisma } = await import("@/lib/prisma");
  const { catalogWhere } = await import("@/lib/catalog-visibility");
  const { toProductData } = await import("@/lib/catalog");

  const item = await prisma.instrument.findFirst({
    where: { id, ...catalogWhere },
  });

  if (!item) return null;
  const product = toProductData(item);
  const card = product.imageUrl?.trim();
  product.gallery = readInstrumentGallery(id).filter((src) => src !== card);
  return product;
}
