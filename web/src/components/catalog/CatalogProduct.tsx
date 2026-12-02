import Link from "next/link";
import { toCanonicalCategory } from "@/lib/catalog-categories";
import { isSoldStatus } from "@/lib/catalog-featured";
import { getInstrumentImage } from "@/lib/catalog-images";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import { formatCatalogPrice, formatUsd } from "@/lib/format-price";
import { appPath } from "@/lib/site-path";
import { isHttpUrl } from "@/lib/http-url";
import { cleanStoredCaption } from "@/lib/caption-clean";
import { WhatsAppButton } from "./WhatsAppButton";

export type ProductData = {
  id: string;
  titulo: string;
  categoria: string;
  subcategoria: string | null;
  marca: string | null;
  anio: string | null;
  origen: string | null;
  descripcion: string | null;
  imageUrl: string | null;
  gallery?: string[];
  ig: string | null;
  valorUsd: number | null;
  featured?: boolean;
  status?: string | null;
};

export function CatalogProduct({
  product,
  catalogBasePath = "/",
}: {
  product: ProductData;
  catalogBasePath?: string;
}) {
  const category = toCanonicalCategory(product.categoria);
  const sold = isSoldStatus(product.status);
  const imageSrc = getInstrumentImage(product.categoria, product.imageUrl);
  const card = product.imageUrl?.trim();
  const extras = (product.gallery ?? []).filter((src) => src && src !== card);
  const images = card ? [card, ...extras] : [imageSrc];
  const tags = [category, product.subcategoria, product.marca, product.anio].filter(Boolean);

  const specs: [string, string][] = [];
  if (product.marca) specs.push(["Marca", product.marca]);
  if (product.anio) specs.push(["Año", product.anio]);
  if (product.origen) specs.push(["Origen", product.origen]);
  if (product.subcategoria) specs.push(["Tipo", product.subcategoria]);
  if (product.valorUsd != null) specs.push(["Precio", formatUsd(product.valorUsd) ?? "—"]);

  const priceLabel = formatCatalogPrice(product.valorUsd);
  const descripcion = cleanStoredCaption(product.descripcion);

  return (
    <div className="space-y-8">
      <nav className="text-sm text-[#9c9c9c]">
        <Link href={catalogBasePath} className="hover:text-white">
          Catálogo
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[#f2f2f2]">{product.titulo}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <ProductGallery images={images} alt={product.titulo} sold={sold} />
          <p className="mt-2 text-xs text-[#9c9c9c]">
            {product.imageUrl
              ? images.length > 1
                ? "Fotos del equipo. Confirmá estado y accesorios al consultar."
                : "Foto del equipo. Confirmá estado y accesorios al consultar."
              : "Imagen de referencia por categoría. Consultá fotos reales y disponibilidad."}
          </p>
        </div>

        <div>
          <h1 className="fuzz-title text-2xl leading-tight text-white md:text-3xl">{product.titulo}</h1>
          <p className={`mt-2 text-2xl font-semibold ${sold ? "text-[#9c9c9c] line-through" : "text-[#e50914]"}`}>
            {priceLabel}
          </p>
          {sold && (
            <p className="mt-2 text-sm text-[#e50914]">
              Ya se vendió. Si buscás algo parecido, escribinos.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((t) => (
              <span
                key={t}
                className="rounded border border-[#2a2a2a] bg-[#141414] px-2 py-0.5 text-xs text-[#bdbdbd]"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="mt-4">
            <h2 className="text-sm font-semibold text-white">Descripción</h2>
            <p className="mt-2 whitespace-pre-line text-[#f2f2f2] leading-relaxed">
              {descripcion ??
                `${category} en venta. Precio de referencia en USD. Coordinamos por WhatsApp o en el showroom (lun–vie, 11 a 19 h).`}
            </p>
            {isHttpUrl(product.ig) && (
              <a
                href={product.ig!.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-sm font-semibold text-[#e50914] hover:underline"
              >
                Ver en Instagram
              </a>
            )}
          </div>

          {specs.length > 0 && (
            <table className="mt-6 w-full text-sm">
              <tbody>
                {specs.map(([k, v]) => (
                  <tr key={k} className="border-b border-[#1c1c1c]">
                    <th className="py-2 pr-4 text-left font-medium text-[#9c9c9c]">{k}</th>
                    <td className="py-2 text-white">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <WhatsAppButton
              titulo={sold ? `similares a ${product.titulo}` : product.titulo}
              precio={sold ? undefined : priceLabel}
              label={sold ? "Consultar similares" : undefined}
            />
            {!sold && (
              <Link
                href={`${appPath("/showroom")}?interes=${encodeURIComponent(product.titulo)}`}
                className="btn-fuzz-outline inline-flex items-center justify-center px-6 py-3 text-center text-base font-semibold"
              >
                Agendar visita al showroom
              </Link>
            )}
          </div>

          <p className="mt-3 text-xs text-[#9c9c9c]">
            Precios del inventario. Lun–vie 11–19 h podés ver equipos en el local.
          </p>
        </div>
      </div>
    </div>
  );
}
