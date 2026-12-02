"use client";

import { useState } from "react";
import Image from "next/image";
import { isExternalImage } from "@/lib/catalog-images";

function Frame({ src, alt, priority }: { src: string; alt: string; priority?: boolean }) {
  if (isExternalImage(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className="aspect-[4/3] w-full object-cover" />
    );
  }
  return (
    <div className="relative aspect-[4/3] w-full">
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        priority={priority}
        sizes="(max-width:1024px) 100vw, 50vw"
      />
    </div>
  );
}

export function ProductGallery({
  images,
  alt,
  sold,
}: {
  images: string[];
  alt: string;
  sold: boolean;
}) {
  const [active, setActive] = useState(0);
  const safeIndex = active >= 0 && active < images.length ? active : 0;
  const src = images[safeIndex] ?? images[0];

  return (
    <div>
      <div className="relative overflow-hidden rounded-xl border border-[#1f1f1f] bg-[#0f0f0f]">
        <Frame src={src} alt={alt} priority />
        {sold ? (
          <span className="absolute right-3 top-3 rotate-[-8deg] rounded border-2 border-white bg-[#e50914] px-3 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-md">
            Vendido
          </span>
        ) : (
          <span className="absolute left-3 top-3 rounded bg-[#e50914] px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
            Venta
          </span>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Foto ${index + 1} de ${images.length}`}
              aria-current={index === safeIndex ? "true" : undefined}
              className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-md border ${
                index === safeIndex ? "border-[#e50914]" : "border-[#2a2a2a]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
