"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  PUBLIC_CATEGORIES,
  specificsForFamily,
  toCanonicalCategory,
  toPublicCategory,
} from "@/lib/catalog-categories";
import { isSoldStatus, pickFeaturedItems } from "@/lib/catalog-featured";
import { CategoryIcon } from "@/components/catalog/CategoryIcon";
import { getInstrumentImage, isExternalImage } from "@/lib/catalog-images";
import { formatCatalogPrice } from "@/lib/format-price";
import { inferBrand } from "@/lib/catalog-brands";
import { appPath } from "@/lib/site-path";

export type CatalogItem = {
  id: string;
  titulo: string;
  categoria: string;
  subcategoria: string | null;
  marca: string | null;
  anio: string | null;
  imageUrl: string | null;
  valorUsd: number | null;
  featured?: boolean;
  status?: string | null;
};

type Props = {
  items: CatalogItem[];
  /** Ruta base para fichas de producto, ej. /equipo */
  basePath?: string;
  showFeatured?: boolean;
};

function ProductPhoto({
  imageUrl,
  categoria,
  alt,
}: {
  imageUrl: string | null;
  categoria: string;
  alt: string;
}) {
  const photo = imageUrl?.trim();
  if (photo) return <CatalogImage src={photo} alt={alt} />;
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#0a0a0a] px-3 text-center">
      <span className="block w-16 md:w-20">
        <CategoryIcon name={categoria} />
      </span>
      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9c9c9c]">
        Foto en el local
      </span>
    </div>
  );
}

function CatalogImage({ src, alt }: { src: string; alt: string }) {
  if (isExternalImage(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        loading="lazy"
      />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      className="object-cover transition duration-300 group-hover:scale-105"
      sizes="(max-width:768px) 100vw, 50vw"
    />
  );
}

function SoldStamp() {
  return (
    <span className="absolute right-2 top-2 rotate-[-8deg] rounded border-2 border-white bg-[#e50914] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-md md:px-2.5 md:text-xs">
      Vendido
    </span>
  );
}

function ProductCard({
  item,
  href,
  featured = false,
}: {
  item: CatalogItem;
  href: string;
  featured?: boolean;
}) {
  const category = toCanonicalCategory(item.categoria);
  const sold = isSoldStatus(item.status);

  return (
    <article
      className={`group flex flex-col overflow-hidden border bg-[#111] transition hover:border-[#e50914] ${
        featured
          ? "rounded-2xl border-[#2a2a2a] shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
          : "rounded-xl border-[#1c1c1c]"
      }`}
    >
      <Link
        href={href}
        className={`relative overflow-hidden bg-[#0f0f0f] ${
          featured ? "aspect-[4/3] min-h-[200px] md:min-h-[260px]" : "aspect-[4/3]"
        }`}
      >
        <ProductPhoto imageUrl={item.imageUrl} categoria={item.categoria} alt={item.titulo} />
        <span
          className={`absolute left-2 top-2 rounded bg-black/75 font-semibold uppercase tracking-wide text-white ${
            featured ? "px-2.5 py-1 text-[11px]" : "px-2 py-0.5 text-[10px]"
          }`}
        >
          {category}
        </span>
        {sold && <SoldStamp />}
        <span
          className={`absolute inset-x-0 bottom-0 bg-black/80 font-medium text-white opacity-0 transition group-hover:opacity-100 ${
            featured ? "px-4 py-3.5 text-sm" : "px-3 py-3 text-xs"
          }`}
        >
          Ver equipo →
        </span>
      </Link>
      <div className={`flex flex-1 flex-col ${featured ? "p-4 md:p-5" : "p-3"}`}>
        <h2
          className={`line-clamp-2 font-semibold leading-snug text-white ${
            featured ? "text-base md:text-lg" : "text-sm"
          }`}
        >
          <Link href={href} className="hover:text-[#e50914]">
            {item.titulo}
          </Link>
        </h2>
        <p className={`mt-1 text-[#9c9c9c] ${featured ? "text-sm" : "text-xs"}`}>
          {item.marca ?? item.subcategoria ?? "Consultar detalle"}
          {item.anio ? ` · ${item.anio}` : ""}
        </p>
        <p
          className={`mt-auto font-semibold ${
            sold ? "text-[#9c9c9c] line-through" : "text-[#e50914]"
          } ${featured ? "mt-4 text-xl md:text-2xl" : "mt-3 text-base"}`}
        >
          {formatCatalogPrice(item.valorUsd)}
        </p>
      </div>
    </article>
  );
}

export function CatalogGrid({
  items,
  basePath = appPath("/equipo"),
  showFeatured = true,
}: Props) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [tipo, setTipo] = useState("");
  const [marca, setMarca] = useState("");

  const normalized = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        marca: inferBrand(item.titulo, item.marca),
        publicCategory: toPublicCategory(item.categoria),
        canonicalCategory: String(toCanonicalCategory(item.categoria)),
      })),
    [items],
  );

  const qNorm = q.trim().toLowerCase();

  const matches = (
    item: (typeof normalized)[number],
    skip: { cat?: boolean; tipo?: boolean; marca?: boolean; q?: boolean } = {},
  ) => {
    if (!skip.tipo && tipo && item.canonicalCategory !== tipo) return false;
    if (!skip.cat && cat && item.publicCategory !== cat) return false;
    if (!skip.marca && marca && item.marca !== marca) return false;
    if (!skip.q && qNorm) {
      const hay =
        `${item.titulo} ${item.marca ?? ""} ${item.subcategoria ?? ""} ${item.canonicalCategory}`.toLowerCase();
      if (!hay.includes(qNorm)) return false;
    }
    return true;
  };

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of normalized) {
      if (!matches(item, { cat: true })) continue;
      counts.set(item.publicCategory, (counts.get(item.publicCategory) ?? 0) + 1);
    }
    const ordered = PUBLIC_CATEGORIES.filter((name) => counts.has(name)).map(
      (name) => [name, counts.get(name) ?? 0] as [string, number],
    );
    const extras = [...counts.entries()].filter(
      ([name]) => !(PUBLIC_CATEGORIES as readonly string[]).includes(name),
    );
    return [...ordered, ...extras];
  }, [normalized, qNorm, tipo, marca]);

  const tipoOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of normalized) {
      if (!matches(item, { tipo: true })) continue;
      counts.set(item.canonicalCategory, (counts.get(item.canonicalCategory) ?? 0) + 1);
    }
    const family = specificsForFamily(cat);
    const ordered = family.filter((name) => counts.has(name));
    const extras = [...counts.keys()].filter((name) => !family.includes(name));
    return [...ordered, ...extras].map((name) => [name, counts.get(name) ?? 0] as [string, number]);
  }, [normalized, qNorm, cat, marca]);

  const tipoAllCount = useMemo(
    () => normalized.filter((item) => matches(item, { tipo: true })).length,
    [normalized, qNorm, cat, marca],
  );

  const marcas = useMemo(
    () =>
      [
        ...new Set(
          normalized
            .filter((item) => matches(item, { marca: true }) && item.marca)
            .map((item) => item.marca as string),
        ),
      ].sort((a, b) => a.localeCompare(b, "es")),
    [normalized, qNorm, cat, tipo],
  );

  useEffect(() => {
    if (tipo && !tipoOptions.some(([name]) => name === tipo)) setTipo("");
  }, [tipo, tipoOptions]);

  useEffect(() => {
    if (marca && !marcas.includes(marca)) setMarca("");
  }, [marca, marcas]);

  const featured = useMemo(() => {
    if (!showFeatured) return [];
    return pickFeaturedItems(items);
  }, [items, showFeatured]);

  const filtered = useMemo(() => {
    const result = normalized.filter((item) => matches(item));
    return result.sort((a, b) => {
      const soldA = isSoldStatus(a.status) ? 1 : 0;
      const soldB = isSoldStatus(b.status) ? 1 : 0;
      if (soldA !== soldB) return soldA - soldB;
      return a.titulo.localeCompare(b.titulo, "es");
    });
  }, [normalized, q, cat, tipo, marca]);

  const browsingAll = !q && !cat && !tipo && !marca;
  const highlight = cat || (tipo ? toPublicCategory(tipo) : "");

  return (
    <div className="space-y-12">
      {categories.length > 0 && (
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e50914]">
            Categorías
          </p>
          <h2 className="fuzz-title mt-1 text-2xl text-white">Elegí qué ver</h2>
          <div className="cat-grid mt-5">
            {categories.map(([name]) => {
              const active = highlight === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    setTipo("");
                    setCat(active && !tipo ? "" : name);
                  }}
                  className={`cat-tile ${active ? "on" : ""}`}
                >
                  <CategoryIcon name={name} />
                  <span className={active ? "text-white" : "text-[#cfcfcf]"}>{name}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {browsingAll && featured.length > 0 && (
        <section className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e50914]">
              En el showroom
            </p>
            <h2 className="fuzz-title mt-1 text-3xl text-white md:text-4xl">Destacados</h2>
            <p className="mt-2 max-w-xl text-sm text-[#9c9c9c]">
              Piezas con gancho: valor o rareza. El resto del stock está abajo para buscar.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6">
            {featured.map((item) => (
              <ProductCard
                key={`feat-${item.id}`}
                item={item}
                href={`${basePath}?id=${item.id}`}
                featured
              />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-6">
        {browsingAll && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e50914]">
              Catálogo
            </p>
            <h2 className="fuzz-title mt-1 text-2xl text-white">Todo el stock visible</h2>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block space-y-1 lg:col-span-2">
            <span className="text-xs text-[#9c9c9c]">Buscar</span>
            <input
              className="fuzz-input"
              placeholder="Modelo, marca, categoría…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[#9c9c9c]">Tipo</span>
            <select className="fuzz-input" value={tipo} onChange={(e) => setTipo(e.target.value)}>
              <option value="">Todos · {tipoAllCount}</option>
              {tipoOptions.map(([name, count]) => (
                <option key={name} value={name}>
                  {name} · {count}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[#9c9c9c]">Marca</span>
            <select className="fuzz-input" value={marca} onChange={(e) => setMarca(e.target.value)}>
              <option value="">Todas</option>
              {marcas.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="text-sm text-[#9c9c9c]">
          {filtered.length} de {items.length} equipos
        </p>

        {filtered.length === 0 ? (
          <p className="py-12 text-center text-[#9c9c9c]">No hay resultados con esos filtros.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {filtered.map((item) => (
              <ProductCard key={item.id} item={item} href={`${basePath}?id=${item.id}`} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
