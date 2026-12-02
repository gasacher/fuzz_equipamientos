import fs from "node:fs";
import path from "node:path";
import { FEATURED_MAX } from "@/lib/catalog-featured";
import {
  isFeaturedInstrument,
  listFeaturedInstrumentIds,
  rememberFeaturedInstrument,
} from "@/lib/featured-ids";

const filePath = path.join(process.cwd(), "src/data/featured-ids.json");

export function persistFeaturedInstrument(id: string, featured: boolean) {
  rememberFeaturedInstrument(id, featured);
  let next = listFeaturedInstrumentIds();
  if (next.length > FEATURED_MAX) {
    next = [id, ...next.filter((itemId) => itemId !== id)].slice(0, FEATURED_MAX);
    for (const extra of listFeaturedInstrumentIds()) {
      if (!next.includes(extra)) rememberFeaturedInstrument(extra, false);
    }
  }
  fs.writeFileSync(filePath, `${JSON.stringify(next, null, 2)}\n`);
}

export { isFeaturedInstrument };
