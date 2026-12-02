import featuredIds from "@/data/featured-ids.json";

const ids = new Set<string>(featuredIds);

export function isFeaturedInstrument(id: string) {
  return ids.has(id);
}

export function listFeaturedInstrumentIds() {
  return [...ids];
}

export function rememberFeaturedInstrument(id: string, featured: boolean) {
  if (featured) ids.add(id);
  else ids.delete(id);
}
