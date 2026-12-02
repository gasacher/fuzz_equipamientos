"use client";

import { useEffect, useState } from "react";
import adminDemo from "@/data/admin-demo.json";
import type { InstrumentRow } from "@/components/InstrumentTable";
import { isFeaturedInstrument } from "@/lib/featured-ids";
import { getDemoNewInstrument } from "@/lib/demo-inventory-storage";

function withFeatured(item: InstrumentRow | null): InstrumentRow | null {
  if (!item) return item;
  return { ...item, featured: item.featured ?? isFeaturedInstrument(item.id) };
}

export function useDemoInstrument(id: string): InstrumentRow | null {
  const [item, setItem] = useState<InstrumentRow | null>(() => {
    const fromJson = adminDemo.instruments.find((i) => i.id === id);
    if (fromJson) return withFeatured(fromJson);
    return withFeatured(getDemoNewInstrument(id));
  });

  useEffect(() => {
    const fromJson = adminDemo.instruments.find((i) => i.id === id);
    setItem(withFeatured(fromJson ?? getDemoNewInstrument(id)));
  }, [id]);

  return item;
}
