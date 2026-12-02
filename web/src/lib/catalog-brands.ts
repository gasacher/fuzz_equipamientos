import brands from "@/data/catalog-brands.json";

const ALIASES: Record<string, string> = Object.fromEntries(
  Object.entries(brands.aliases).map(([alias, name]) => [normalizeBrand(alias), name]),
);

export function normalizeBrand(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function inferBrand(title: string, marca?: string | null): string | null {
  const stored = marca?.trim() ?? "";
  if (stored) {
    return ALIASES[normalizeBrand(stored)] ?? stored;
  }

  const hay = ` ${normalizeBrand(title)} `;
  if (hay.trim() === "") {
    return null;
  }

  let bestPos: number | null = null;
  let bestLen = -1;
  let best: string | null = null;
  for (const [alias, name] of Object.entries(ALIASES)) {
    const pos = hay.indexOf(` ${alias} `);
    if (pos < 0) {
      continue;
    }
    if (bestPos === null || pos < bestPos || (pos === bestPos && alias.length > bestLen)) {
      bestPos = pos;
      bestLen = alias.length;
      best = name;
    }
  }

  return best;
}
