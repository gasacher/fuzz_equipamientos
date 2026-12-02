import type { Instrument } from "@/generated/prisma/client";
import type { CatalogItem } from "@/components/catalog/CatalogGrid";
import type { ProductData } from "@/components/catalog/CatalogProduct";
import { inferBrand } from "@/lib/catalog-brands";
import { cleanStoredCaption } from "@/lib/caption-clean";
import { isFeaturedInstrument } from "@/lib/featured-ids";

export function toCatalogItems(items: Instrument[]): CatalogItem[] {
  return items.map((i) => ({
    id: i.id,
    titulo: i.titulo,
    categoria: i.categoria,
    subcategoria: i.subcategoria,
    marca: inferBrand(i.titulo, i.marca),
    anio: i.anio,
    imageUrl: i.imageUrl,
    valorUsd: i.valorUsd,
    featured: isFeaturedInstrument(i.id) || Boolean((i as { featured?: boolean }).featured),
    status: i.status,
  }));
}

export function toProductData(item: Instrument): ProductData {
  return {
    id: item.id,
    titulo: item.titulo,
    categoria: item.categoria,
    subcategoria: item.subcategoria,
    marca: inferBrand(item.titulo, item.marca),
    anio: item.anio,
    origen: item.origen,
    descripcion: cleanStoredCaption(item.descripcion),
    imageUrl: item.imageUrl,
    ig: item.ig,
    valorUsd: item.valorUsd,
    featured: isFeaturedInstrument(item.id) || Boolean((item as { featured?: boolean }).featured),
    status: item.status,
  };
}
