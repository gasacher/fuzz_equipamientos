export const FEATURED_COUNT = 4;
export const FEATURED_MAX = 6;

export type FeaturedSource = {
  id: string;
  featured?: boolean;
  valorUsd?: number | null;
  status?: string | null;
};

export function isSoldStatus(status?: string | null) {
  return status === "vendido" || status === "entregado";
}

/** A mano primero (pisa el ranking). Completa con mayor USD hasta 4; tope 6. */
export function pickFeaturedItems<T extends FeaturedSource>(items: T[]): T[] {
  const available = items.filter((item) => !isSoldStatus(item.status));
  const manual = available.filter((item) => item.featured);
  if (manual.length >= FEATURED_COUNT) {
    return manual.slice(0, FEATURED_MAX);
  }

  const manualIds = new Set(manual.map((item) => item.id));
  const AUTO_USD_CAP = 100_000;
  const auto = available
    .filter(
      (item) =>
        !manualIds.has(item.id) &&
        item.valorUsd != null &&
        item.valorUsd > 0 &&
        item.valorUsd < AUTO_USD_CAP,
    )
    .sort((a, b) => (b.valorUsd ?? 0) - (a.valorUsd ?? 0));

  return [...manual, ...auto].slice(0, FEATURED_COUNT);
}
